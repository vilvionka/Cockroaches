import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { showRewardedAd } from '../utils/yandexAds';
import { translate } from '../i18n';
import styles from '../App.module.css';

export const EmergencyStrikeModal = () => {
  const lang = useGameStore((state) => state.lang);
  const isOpen = useGameStore((state) => state.isEmergencyAdOpen);
  const triggerEmergencyRocket = useGameStore((state) => state.triggerEmergencyRocket);
  const declineEmergencyStrike = useGameStore((state) => state.declineEmergencyStrike);

  const [isLoadingAd, setIsLoadingAd] = useState(false);

  if (!isOpen) return null;

  const handleWatchAd = () => {
    if (isLoadingAd) return;
    setIsLoadingAd(true);

    showRewardedAd(
      () => {
        triggerEmergencyRocket();
        setIsLoadingAd(false);
      },
      () => {
        setIsLoadingAd(false);
        if (useGameStore.getState().isEmergencyAdOpen) {
          declineEmergencyStrike();
        }
      }
    );
  };


  return (
    <div className={styles.emergency_overlay}>
      <div className={styles.emergency_card}>
        <div className={styles.emergency_badge}>{translate(lang, 'modals.emergencyBadge')}</div>
        <h2 className={styles.emergency_title}>{translate(lang, 'modals.emergencyTitle')}</h2>
        <p className={styles.emergency_desc}>
          {translate(lang, 'modals.emergencyDesc')}
        </p>

        <div className={styles.emergency_specs}>
          <span>{translate(lang, 'modals.strikeDamage')} <b>10000 HP</b></span>
          <span>{translate(lang, 'modals.radius')} <b>65</b></span>
        </div>

        <div className={styles.emergency_actions}>
          <button
            type="button"
            disabled={isLoadingAd}
            onClick={handleWatchAd}
            className={styles.emergency_watch_btn}
          >
            {isLoadingAd ? translate(lang, 'modals.loadingStream') : translate(lang, 'modals.watchAdStrike')}
          </button>

          <button
            type="button"
            disabled={isLoadingAd}
            onClick={declineEmergencyStrike}
            className={styles.emergency_skip_btn}
          >
            {translate(lang, 'modals.decline')}
          </button>
        </div>
      </div>
    </div>
  );
};
