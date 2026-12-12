import bridge from '@vkontakte/vk-bridge';

/**
 * Показ рекламы с вознаграждением (Rewarded Video) во ВКонтакте
 * @param {Function} onRewarded - коллбэк, вызываемый после успешного просмотра рекламы
 * @param {Function} onCloseOrError - коллбэк при закрытии без награды или ошибке
 */
export const showRewardedAd = async (onRewarded, onCloseOrError) => {
  try {
    // Проверяем и показываем видеорекламу за вознаграждение VK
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
