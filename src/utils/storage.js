// src/utils/storage.js
import bridge from '@vkontakte/vk-bridge';
import { crazyGames } from './crazyGames';

const STORAGE_KEY = 'star_swarm_save_v1';

const isRunningInIframe = () => {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
};

const withTimeout = (promise, ms = 1500) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Storage timeout')), ms))
  ]);

export const initPlayerStorage = async () => {
  if (crazyGames.isAvailable || !isRunningInIframe()) return true;
  try {
    await withTimeout(bridge.send('VKWebAppInit'), 1500);
  } catch (err) {
    console.warn('VK storage init skipped:', err);
  }
  return true;
};

export const saveProgress = async (maxUnlockedLevel, highScore = 0) => {
  try {
    const prev = await loadProgress();
    const nextLevel = Math.max(prev.maxUnlockedLevel || 1, maxUnlockedLevel || 1);
    const nextScore = Math.max(prev.highScore || 0, highScore || 0);
    const payload = JSON.stringify({ maxUnlockedLevel: nextLevel, highScore: nextScore });

    localStorage.setItem(STORAGE_KEY, payload);

    // Облако CrazyGames
    if (crazyGames.isAvailable) {
      crazyGames.saveData(STORAGE_KEY, payload);
      return;
    }

    // Облако ВКонтакте (только если открыто внутри iframe)
    if (isRunningInIframe()) {
      await withTimeout(
        bridge.send('VKWebAppStorageSet', {
          key: STORAGE_KEY,
          value: payload
        }),
        1500
      );
    }
  } catch (err) {
    console.warn('Save progress warning:', err);
  }
};

export const loadProgress = async () => {
  let localData = { maxUnlockedLevel: 1, highScore: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) localData = JSON.parse(raw);
  } catch (e) { }

  // Загрузка из облака CrazyGames
  if (crazyGames.isAvailable) {
    try {
      const cgRaw = crazyGames.loadData(STORAGE_KEY);
      if (cgRaw) {
        const cgData = JSON.parse(cgRaw);
        return {
          maxUnlockedLevel: Math.max(localData.maxUnlockedLevel || 1, cgData.maxUnlockedLevel || 1),
          highScore: Math.max(localData.highScore || 0, cgData.highScore || 0)
        };
      }
    } catch (e) { }
    return localData;
  }

  // Загрузка из облака ВКонтакте (только внутри iframe)
  if (isRunningInIframe()) {
    try {
      const res = await withTimeout(
        bridge.send('VKWebAppStorageGet', {
          keys: [STORAGE_KEY]
        }),
        1500
      );

      const item = res?.keys?.find((k) => k.key === STORAGE_KEY);
      if (item && item.value) {
        const cloudData = JSON.parse(item.value);
        return {
          maxUnlockedLevel: Math.max(localData.maxUnlockedLevel || 1, cloudData.maxUnlockedLevel || 1),
          highScore: Math.max(localData.highScore || 0, cloudData.highScore || 0)
        };
      }
    } catch (err) {
      console.warn('Load progress warning:', err);
    }
  }

  return localData;
};
