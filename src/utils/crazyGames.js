// src/utils/crazyGames.js
import { soundManager } from './soundManager';

class CrazyGamesAdapter {
  constructor() {
    this.isAvailable = false;
    this.sdk = null;
    this.wasMutedBeforeAd = false;
  }

  async init() {
    if (!window.CrazyGames) {
      await new Promise((resolve) => {
        const existing = document.querySelector('script[src*="crazygames-sdk-v3.js"]');
        if (existing) {
          existing.addEventListener('load', resolve, { once: true });
          existing.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 3000);
        } else {
          resolve();
        }
      });
    }

    if (window.CrazyGames && window.CrazyGames.SDK) {
      try {
        await window.CrazyGames.SDK.init();
        const env = window.CrazyGames.SDK.environment;

        // Активируем CrazyGames SDK только на портале CrazyGames или в его QA Tool
        if (env && env !== 'disabled') {
          this.sdk = window.CrazyGames.SDK;
          this.isAvailable = true;

          // Поддержка системного отключения звука от CrazyGames (muteAudio)
          const applySdkAudioSetting = (settings) => {
            if (settings && typeof settings.muteAudio === 'boolean') {
              if (settings.muteAudio && !soundManager.isMuted) {
                soundManager.toggleMute();
              } else if (!settings.muteAudio && soundManager.isMuted) {
                soundManager.toggleMute();
              }
            }
          };

          applySdkAudioSetting(this.sdk.game.settings);
          this.sdk.game.addSettingsChangeListener(applySdkAudioSetting);

          console.log('CrazyGames SDK v3 initialized, env:', env);
        } else {
          this.isAvailable = false;
          console.log('CrazyGames SDK disabled on external host');
        }
      } catch (err) {
        this.isAvailable = false;
        console.warn('CrazyGames SDK init skipped (local/other platform):', err);
      }
    }
    return this.isAvailable;
  }

  // Сигналы загрузки (LoadingAPI)
  loadingStart() {
    if (!this.isAvailable) return;
    try {
      this.sdk.game.sdkGameLoadingStart();
    } catch (e) { }
  }

  loadingStop() {
    if (!this.isAvailable) return;
    try {
      this.sdk.game.sdkGameLoadingStop();
    } catch (e) { }
  }

  // Сигналы активного геймплея (требование модерации CrazyGames)
  gameplayStart() {
    if (!this.isAvailable) return;
    try {
      this.sdk.game.gameplayStart();
    } catch (e) { }
  }

  gameplayStop() {
    if (!this.isAvailable) return;
    try {
      this.sdk.game.gameplayStop();
    } catch (e) { }
  }

  // Празднование победы (после прохождения уровня или всей игры)
  happytime() {
    if (!this.isAvailable) return;
    try {
      this.sdk.game.happytime();
    } catch (e) { }
  }

  // Внутренний помощник для выключения звука на время рекламы
  _onAdStarted() {
    this.gameplayStop();
    this.wasMutedBeforeAd = soundManager.isMuted;
    if (!this.wasMutedBeforeAd) {
      soundManager.pauseMusicBySystem();
      soundManager.stopAllSfx();
    }
  }

  _onAdFinished() {
    if (!this.wasMutedBeforeAd) {
      soundManager.resumeMusicBySystem();
    }
    this.gameplayStart();
  }

  // Показ межстраничной рекламы (Midgame)
  showMidgameAd(onComplete) {
    if (!this.isAvailable) {
      if (onComplete) onComplete();
      return;
    }

    const callbacks = {
      adStarted: () => this._onAdStarted(),
      adFinished: () => {
        this._onAdFinished();
        if (onComplete) onComplete();
      },
      adError: (error) => {
        console.warn('CrazyGames Midgame Ad error:', error);
        this._onAdFinished();
        if (onComplete) onComplete();
      }
    };

    try {
      this.sdk.ad.requestAd('midgame', callbacks);
    } catch (e) {
      if (onComplete) onComplete();
    }
  }

  // Показ рекламы за вознаграждение (Rewarded)
  showRewardedAd(onRewarded, onCloseOrError) {
    if (!this.isAvailable) {
      return false; // Сигнализируем, что нужно использовать фолбэк (VK/YaGames/Local)
    }

    let rewarded = false;

    const callbacks = {
      adStarted: () => this._onAdStarted(),
      adFinished: () => {
        rewarded = true;
        this._onAdFinished();
        if (onRewarded) onRewarded();
        if (onCloseOrError) onCloseOrError(true);
      },
      adError: (error) => {
        console.warn('CrazyGames Rewarded Ad error:', error);
        this._onAdFinished();
        if (onCloseOrError) onCloseOrError(rewarded);
      }
    };

    try {
      this.sdk.ad.requestAd('rewarded', callbacks);
      return true;
    } catch (e) {
      if (onCloseOrError) onCloseOrError(false);
      return true;
    }
  }

  // Сохранение данных в облако CrazyGames (Data module)
  saveData(key, valueStr) {
    if (!this.isAvailable || !this.sdk.data) return;
    try {
      this.sdk.data.setItem(key, valueStr);
    } catch (e) {
      console.warn('CrazyGames save error:', e);
    }
  }

  loadData(key) {
    if (!this.isAvailable || !this.sdk.data) return null;
    try {
      return this.sdk.data.getItem(key);
    } catch (e) {
      console.warn('CrazyGames load error:', e);
      return null;
    }
  }
}

export const crazyGames = new CrazyGamesAdapter();
