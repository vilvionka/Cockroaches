import React, { useEffect, useState } from 'react';
import { preloadAllAssets } from '../utils/assetLoader';
import { initPlayerStorage, loadProgress } from '../utils/storage';
import { useGameStore } from '../store/gameStore';
import { translate } from '../i18n';
import { soundManager } from '../utils/soundManager';
import styles from '../App.module.css';
import { crazyGames } from '../utils/crazyGames';


export const StartScreen = ({ onStartGame }) => {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);
  const [savedLevelNum, setSavedLevelNum] = useState(1);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const lang = useGameStore((state) => state.lang);
  const setLang = useGameStore((state) => state.setLang);

  useEffect(() => {
    let isMounted = true;

    const initGameAndAssets = async () => {
      await Promise.race([
        crazyGames.init(),
        new Promise((resolve) => setTimeout(resolve, 12000))
      ]);


      crazyGames.loadingStart();

      await preloadAllAssets((percent) => {
        if (isMounted) setProgress(percent);
      });

      crazyGames.loadingStop();

      if (window.YaGames) {
        try {
          const ysdk = await window.YaGames.init();
          window.ysdk = ysdk;
          await initPlayerStorage(ysdk);
          ysdk.features.LoadingAPI?.ready();

          if (!localStorage.getItem('star_swarm_lang')) {
            const sdkLang = ysdk.environment?.i18n?.lang;
            if (sdkLang) {
              setLang(sdkLang.startsWith('ru') ? 'ru' : 'en');
            }
          }
        } catch (err) {
          console.warn('YaGames SDK init skipped:', err);
        }
      }

      const saved = await loadProgress();
      const loadedLvl = saved.maxUnlockedLevel || saved.savedLevel || 1;
      const loadedScore = saved.highScore || saved.savedScore || 0;
      if (loadedLvl > 1) {
        useGameStore.getState().applySavedLevel(loadedLvl, loadedScore);
        if (isMounted) {
          setHasSavedProgress(true);
          setSavedLevelNum(loadedLvl);
        }
      }

      if (isMounted) {
        setIsReady(true);
      }
    };

    initGameAndAssets();

    return () => {
      isMounted = false;
    };
  }, [setLang]);


  const handlePlayClick = () => {
    crazyGames.gameplayStart();
    soundManager.play('ui_click');
    soundManager.musicStarted = true;
    window.ysdk?.features?.GameplayAPI?.start();
    onStartGame();
  };


  const handleConfirmNewGame = async () => {
    if (isResetting) return;
    setIsResetting(true);
    await useGameStore.getState().resetAllProgress();
    setIsResetting(false);
    setShowResetConfirm(false);
    window.ysdk?.features?.GameplayAPI?.start();
    soundManager.musicStarted = true;
    crazyGames.gameplayStart();
    onStartGame();
  };

  return (
    <div className={styles.start_overlay}>
      <div
        className={styles.start_poster_bg}
        style={{ backgroundImage: "url('./poster.jpg')" }}
      />
      <div className={styles.start_vignette} />

      {/* Переключатель языка RU / EN в правом верхнем углу */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '20px',
          zIndex: 10,
          display: 'flex',
          gap: '6px'
        }}
      >
        {['ru', 'en'].map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            style={{
              padding: '5px 10px',
              fontFamily: "'Orbitron', sans-serif",
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              borderRadius: '3px',
              textTransform: 'uppercase',
              background: lang === code ? 'rgba(0, 229, 255, 0.22)' : 'rgba(10, 19, 30, 0.75)',
              border: lang === code ? '1px solid #00e5ff' : '1px solid rgba(100, 124, 148, 0.35)',
              color: lang === code ? '#00e5ff' : '#8093a6',
              boxShadow: lang === code ? '0 0 10px rgba(0, 229, 255, 0.35)' : 'none'
            }}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>

      <div className={styles.start_content}>
        <div className={styles.start_badge}>{translate(lang, 'start.badge')}</div>
        <h1 className={styles.start_title}>{translate(lang, 'start.title')}</h1>

        {!isReady ? (
          <div className={styles.loader_box}>
            <div className={styles.loader_text}>
              {translate(lang, 'start.loading')} <span>{progress}%</span>
            </div>
            <div className={styles.loader_bar_bg}>
              <div
                className={styles.loader_bar_fill}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className={styles.start_actions_col}>
            <button onClick={handlePlayClick} className={styles.start_play_btn}>
              {hasSavedProgress
                ? translate(lang, 'start.continue', { level: savedLevelNum })
                : translate(lang, 'start.play')}
            </button>

            {hasSavedProgress && (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className={styles.start_new_game_btn}
              >
                {translate(lang, 'start.newGame')}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Окно подтверждения сброса прогресса */}
      {showResetConfirm && (
        <div className={styles.start_confirm_overlay}>
          <div className={styles.start_confirm_card}>
            <div className={styles.emergency_badge}>{translate(lang, 'start.resetBadge')}</div>
            <h2 className={styles.pause_title} style={{ fontSize: '18px', marginBottom: '8px' }}>
              {translate(lang, 'start.resetTitle')}
            </h2>
            <p className={styles.emergency_desc}>
              {translate(lang, 'start.resetDesc')}
            </p>
            <div className={styles.confirm_btn_row}>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmNewGame}
                className={styles.confirm_yes_btn}
              >
                {isResetting ? translate(lang, 'start.resetting') : translate(lang, 'start.resetYes')}
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetConfirm(false)}
                className={styles.confirm_no_btn}
              >
                {translate(lang, 'start.resetNo')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
