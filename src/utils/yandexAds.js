import bridge from '@vkontakte/vk-bridge';

/**
 * Межстраничная реклама (при переходе между уровнями)
 */
export const showFullscreenAd = async (onClose) => {
  try {
    await bridge.send('VKWebAppShowNativeAds', {
      ad_format: 'interstitial'
    });
  } catch (err) {
    console.warn('VK Interstitial Ad error or skipped:', err);
  } finally {
    if (onClose) onClose();
  }
};

/**
 * Реклама с вознаграждением (Rewarded Video)
 */
export const showRewardedAd = async (onRewarded, onCloseOrError) => {
  try {
    const data = await bridge.send('VKWebAppShowNativeAds', {
      ad_format: 'reward'
    });

    if (data && data.result) {
      if (onRewarded) onRewarded();
    } else {
      if (onCloseOrError) onCloseOrError();
    }
  } catch (err) {
    console.warn('VK Rewarded Ad error or closed:', err);
    if (onCloseOrError) onCloseOrError();
  }
};
