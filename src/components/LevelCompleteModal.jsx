import React, { useState } from 'react';
import { useGameStore, LEVELS_CONFIG } from '../store/gameStore';
import { showFullscreenAd } from '../utils/yandexAds';
import { getCommanderVictoryLine, getOutroSlides } from '../store/storyData';
import { translate } from '../i18n';
import { RadioCommBox } from './RadioCommBox';
import styles from '../App.module.css';

export const LevelCompleteModal = () => {
  const lang = useGameStore((state) => state.lang);
  const levelTransition = useGameStore((state) => state.levelTransition);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const nextIncomingLevel = useGameStore((state) => state.nextIncomingLevel);
  const nextLevel = useGameStore((state) => state.nextLevel);

  const [outroStep, setOutroStep] = useState(0);

  if (!levelTransition) return null;

  const isGameCompleted = !LEVELS_CONFIG[nextIncomingLevel];

  const handleNextClick = () => {
    if (isGameCompleted) {
      setOutroStep(0);
      nextLevel();
      return;
    }
    showFullscreenAd(() => {
      nextLevel();
    });
  };

  if (isGameCompleted) {
    const outroSlides = getOutroSlides(lang);
    const slide = outroSlides[outroStep] || outroSlides[0];
    const isLastSlide = outroStep >= outroSlides.length - 1;

    return (
      <div className={styles.story_poster_overlay} style={{ zIndex: 75 }}>
        <div
          className={styles.story_poster_bg}
          style={{ backgroundImage: "url('./story_outro.jpg')" }}
        />
        <div className={styles.story_poster_vignette} />

        <div className={styles.story_bottom_panel}>
          <RadioCommBox
            speakerKey={slide.speaker}
            badge={slide.badge}
            text={slide.text}
          />

          <div className={styles.story_controls_row}>
            <div className={styles.tutorial_dots} style={{ marginBottom: 0 }}>
              {outroSlides.map((_, i) => (
                <span
                  key={i}
                  className={styles.tutorial_dot}
                  data-active={i === outroStep}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => (isLastSlide ? handleNextClick() : setOutroStep((p) => p + 1))}
              className={styles.supply_claim_btn}
              style={{ padding: '10px 22px' }}
            >
              {isLastSlide ? translate(lang, 'modals.startNewGame') : translate(lang, 'modals.nextArrow')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.lvl_complete_overlay}>
      <div className={styles.lvl_complete_card} style={{ width: '480px' }}>
        <div className={styles.lvl_complete_badge}>
          {translate(lang, 'modals.sectorClearedBadge', { level: currentLevel })}
        </div>

        <h2 className={styles.lvl_complete_title}>{translate(lang, 'modals.levelPassedTitle')}</h2>

        <RadioCommBox
          speakerKey="commander"
          badge={translate(lang, 'modals.hqReportBadge')}
          text={getCommanderVictoryLine(lang, currentLevel)}
        />

        <button
          type="button"
          onClick={handleNextClick}
          className={styles.supply_claim_btn}
          style={{ width: '100%', marginTop: '14px' }}
        >
          {translate(lang, 'modals.next')}
        </button>
      </div>
    </div>
  );
};
