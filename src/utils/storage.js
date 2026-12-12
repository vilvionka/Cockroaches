import bridge from '@vkontakte/vk-bridge';

const STORAGE_KEY = 'star_swarm_save_v1';

export const initPlayerStorage = async () => {
  try {
    await bridge.send('VKWebAppInit');
  } catch (err) {
    console.warn('VK storage init:', err);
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

    await bridge.send('VKWebAppStorageSet', {
      key: STORAGE_KEY,
      value: payload
    });
  } catch (err) {
    console.warn('Ошибка сохранения прогресса VK:', err);
  }
};

export const loadProgress = async () => {
  let localData = { maxUnlockedLevel: 1, highScore: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) localData = JSON.parse(raw);
  } catch (e) {
    // ignore
  }

  try {
    const res = await bridge.send('VKWebAppStorageGet', {
      keys: [STORAGE_KEY]
    });

    const item = res?.keys?.find((k) => k.key === STORAGE_KEY);
    if (item && item.value) {
      const cloudData = JSON.parse(item.value);
      return {
        maxUnlockedLevel: Math.max(localData.maxUnlockedLevel || 1, cloudData.maxUnlockedLevel || 1),
        highScore: Math.max(localData.highScore || 0, cloudData.highScore || 0)
      };
    }
  } catch (err) {
    console.warn('Ошибка загрузки прогресса VK:', err);
  }

  return localData;
};
