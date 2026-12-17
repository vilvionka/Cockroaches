import { crazyGames } from './crazyGames';
import bridge from '@vkontakte/vk-bridge';

const isRunningInIframe = () => {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
};

const isTestHost = () => {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('github.io');
};

const withTimeout = (promise, ms = 3000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Ad timeout')), ms))
  ]);

/**
 * Межстраничная реклама (при переходе между уровнями)
 */
export const showFullscreenAd = async (onClose) => {
  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    if (onClose) onClose();
  };

  if (crazyGames.isAvailable) {
    crazyGames.showMidgameAd(onClose);
    return;
  }

  if (isTestHost()) {
    finish();
    return;
  }

  try {
    if (window.ysdk?.adv?.showFullscreenAdv) {
      window.ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: finish,
          onError: finish
        }
      });
      return;
    }

    if (isRunningInIframe()) {
      await withTimeout(
        bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' }),
        3000
      );
    }
  } catch (err) {
    console.warn('Interstitial Ad skipped or unavailable:', err);
  }

  finish();
};

/**
 * Реклама с вознаграждением (Rewarded Video)
 * Поддерживает вызов как (onRewarded, onClose), так и ({ onRewarded, onClose })
 */
export const showRewardedAd = async (arg1, arg2) => {
  const onRewarded = typeof arg1 === 'function' ? arg1 : arg1?.onRewarded;
  const onClose = typeof arg2 === 'function' ? arg2 : arg1?.onClose;

  if (crazyGames.isAvailable) {
    crazyGames.showRewardedAd(onRewarded, onClose);
    return;
  }

  let rewarded = false;
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    if (onClose) onClose(rewarded);
  };

  // Локальный режим или тестовый стенд на GitHub Pages: выдаём награду для проверки механик
  if ((!isRunningInIframe() || isTestHost()) && !window.ysdk?.adv?.showRewardedVideo) {
    setTimeout(() => {
      rewarded = true;
      if (onRewarded) onRewarded();
      finish();
    }, 300);
    return;
  }

  try {
    if (window.ysdk?.adv?.showRewardedVideo) {
      window.ysdk.adv.showRewardedVideo({
        callbacks: {
          onRewarded: () => {
            rewarded = true;
            if (onRewarded) onRewarded();
          },
          onClose: finish,
          onError: finish
        }
      });
      return;
    }

    const data = await withTimeout(
      bridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' }),
      3000
    );

    if (data && data.result) {
      rewarded = true;
      if (onRewarded) onRewarded();
    }
  } catch (err) {
    console.warn('Rewarded Ad skipped or unavailable:', err);
  }

  finish();
};
