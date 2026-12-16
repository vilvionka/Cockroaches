import React, { useState, useEffect, useRef } from 'react';
import { useGameStore, getShiftedLevelData, getMaxTowerLimit } from '../store/gameStore';
import { calculateNetworkGraph } from '../store/gameHelpers';
import { getEnemyIntelToast, getTutorialBattleTip, getPortalAlertToast } from '../store/storyData';
import { translate } from '../i18n';
import { RadioCommBox } from './RadioCommBox';
import styles from '../App.module.css';

export const BattleRadioToast = () => {
  const lang = useGameStore((state) => state.lang);
  const enemies = useGameStore((state) => state.enemies);
  const spawnQueue = useGameStore((state) => state.spawnQueue);
  const waveActive = useGameStore((state) => state.waveActive);
  const hasBossOnField = enemies.some((e) => e.type === 'boss');
  const currentLevel = useGameStore((state) => state.currentLevel);
  const waveNumber = useGameStore((state) => state.waveNumber);
  const levelWaveNumber = useGameStore((state) => state.levelWaveNumber);
  const boostsInventory = useGameStore((state) => state.boostsInventory);

  const towers = useGameStore((state) => state.towers);
  const towerTypes = useGameStore((state) => state.towerTypes);
  const bonusTowerLimits = useGameStore((state) => state.bonusTowerLimits);
  const selectedTowerType = useGameStore((state) => state.selectedTowerType);
  const buildPreview = useGameStore((state) => state.buildPreview);

  const [toastData, setToastData] = useState(null);
  const [isFlyingToHud, setIsFlyingToHud] = useState(false);

  const announcedWaveRef = useRef(null);
  const lastSlotWarnKeyRef = useRef(null);
  const fullNetWarnKeyRef = useRef(null);
  const seenEnemiesRunRef = useRef(new Set());
  const towerPickTipShownRef = useRef(false);
  const boostTipShownRef = useRef(false);
  const upgradeTipShownRef = useRef(false);
  const prevTotalBoostsRef = useRef(0);
  const timerRef = useRef(null);
  const flyTimerRef = useRef(null);
  const activeHoleIndex = useGameStore((state) => state.activeHoleIndex);
  const announcedHoleWaveRef = useRef(null);

  const clearTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (flyTimerRef.current) {
      clearTimeout(flyTimerRef.current);
      flyTimerRef.current = null;
    }
  };

  const showToast = (data, duration = 8500, flyToRadar = false) => {
    clearTimers();
    setIsFlyingToHud(false);
    setToastData(data);

    timerRef.current = setTimeout(() => {
      if (flyToRadar) {
        setIsFlyingToHud(true);
        setTimeout(() => {
          window.dispatchEvent(new Event('radar-intel-received'));
        }, 420);

        flyTimerRef.current = setTimeout(() => {
          setToastData(null);
          setIsFlyingToHud(false);
          flyTimerRef.current = null;
        }, 650);
      } else {
        setToastData(null);
      }
      timerRef.current = null;
    }, duration);
  };

  useEffect(() => {
    if (waveNumber === 0) {
      seenEnemiesRunRef.current.clear();
      announcedWaveRef.current = null;
      lastSlotWarnKeyRef.current = null;
      fullNetWarnKeyRef.current = null;
      towerPickTipShownRef.current = false;
      boostTipShownRef.current = false;
      upgradeTipShownRef.current = false;
      prevTotalBoostsRef.current = 0;
      announcedHoleWaveRef.current = null;
      clearTimers();
      setIsFlyingToHud(false);
      setToastData(null);
    }
  }, [currentLevel, waveNumber]);

  useEffect(() => {
    if (
      currentLevel !== 1 ||
      waveNumber > 1 ||
      towerPickTipShownRef.current ||
      towers.length > 0
    ) {
      return;
    }

    if (selectedTowerType && selectedTowerType !== 'silo') {
      towerPickTipShownRef.current = true;
      const tip = getTutorialBattleTip(lang, 'firstTowerPick');
      showToast(
        {
          speaker: 'ai',
          badge: tip.badge,
          text: tip.text,
          alertMode: false
        },
        8500,
        false
      );
    }
  }, [lang, currentLevel, waveNumber, selectedTowerType, towers.length]);

  useEffect(() => {
    if (!waveActive || activeHoleIndex === null || activeHoleIndex === undefined) return;

    const holeKey = `${currentLevel}_${waveNumber}`;
    if (announcedHoleWaveRef.current === holeKey) return;

    announcedHoleWaveRef.current = holeKey;
    const portalMsg = getPortalAlertToast(lang);
    showToast(
      {
        speaker: 'ai',
        badge: portalMsg.badge,
        text: portalMsg.text,
        alertMode: true
      },
      6500,
      false
    );
  }, [lang, waveActive, activeHoleIndex, currentLevel, waveNumber]);

  useEffect(() => {
    const totalBoosts =
      (boostsInventory?.damage || 0) +
      (boostsInventory?.fireRate || 0) +
      (boostsInventory?.range || 0);

    const prevBoosts = prevTotalBoostsRef.current;
    prevTotalBoostsRef.current = totalBoosts;

    if (currentLevel !== 1 || !waveActive || boostTipShownRef.current) {
      return;
    }

    if (totalBoosts > prevBoosts) {
      boostTipShownRef.current = true;
      const tip = getTutorialBattleTip(lang, 'firstBoost');
      showToast(
        {
          speaker: 'ai',
          badge: tip.badge,
          text: tip.text,
          alertMode: false
        },
        8500,
        false
      );
    }
  }, [lang, currentLevel, waveActive, boostsInventory]);
  useEffect(() => {
    if (
      currentLevel !== 1 ||
      !waveActive ||
      levelWaveNumber !== 5 ||
      upgradeTipShownRef.current
    ) {
      return;
    }

    if (spawnQueue.length > 0 && spawnQueue.length <= 14) {
      upgradeTipShownRef.current = true;
      const tip = getTutorialBattleTip(lang, 'upgradeWave5');
      showToast(
        {
          speaker: 'ai',
          badge: tip.badge,
          text: tip.text,
          alertMode: false
        },
        8500,
        false
      );
    }
  }, [lang, currentLevel, waveActive, levelWaveNumber, spawnQueue.length]);

  useEffect(() => {
    if (enemies.length === 0) return;

    if (currentLevel === 1) {
      if (!seenEnemiesRunRef.current.has('wave1_duo')) {
        const hasScoutOrAnt = enemies.some((e) => e.type === 'normal' || e.type === 'ant');
        if (hasScoutOrAnt) {
          seenEnemiesRunRef.current.add('wave1_duo');
          seenEnemiesRunRef.current.add('normal');
          seenEnemiesRunRef.current.add('ant');

          const intel = getEnemyIntelToast(lang, 'wave1_duo');
          showToast(
            {
              speaker: 'ai',
              badge: intel.badge,
              text: intel.text,
              alertMode: false
            },
            8500,
            true
          );
          return;
        }
      }

      const level1Types = ['beetle', 'fly', 'rhino'];
      for (const enemyType of level1Types) {
        if (!seenEnemiesRunRef.current.has(enemyType) && enemies.some((e) => e.type === enemyType)) {
          seenEnemiesRunRef.current.add(enemyType);
          const intel = getEnemyIntelToast(lang, enemyType);
          if (intel) {
            showToast(
              {
                speaker: 'ai',
                badge: intel.badge,
                text: intel.text,
                alertMode: false
              },
              5600,
              true
            );
          }
          break;
        }
      }
      return;
    }

    if (currentLevel === 6 && !seenEnemiesRunRef.current.has('goliaf')) {
      if (enemies.some((e) => e.type === 'goliaf')) {
        seenEnemiesRunRef.current.add('goliaf');
        const intel = getEnemyIntelToast(lang, 'goliaf');
        if (intel) {
          showToast(
            {
              speaker: 'ai',
              badge: intel.badge,
              text: intel.text,
              alertMode: true
            },
            7500,
            true
          );
        }
      }
    }
  }, [lang, currentLevel, enemies]);

  useEffect(() => {
    if (!hasBossOnField) return;

    const waveKey = `${currentLevel}_${waveNumber}`;
    if (announcedWaveRef.current === waveKey) return;

    announcedWaveRef.current = waveKey;
    const bossMsg = translate(lang, 'story.bossAlert');
    showToast(
      {
        speaker: 'ai',
        badge: bossMsg.badge,
        text: bossMsg.text,
        alertMode: true
      },
      5500,
      currentLevel === 1 || currentLevel === 6
    );
  }, [lang, hasBossOnField, currentLevel, waveNumber]);

  useEffect(() => {
    const activeType = buildPreview?.type || selectedTowerType;
    if (!activeType) return;

    const towerCfg = towerTypes[activeType];
    if (!towerCfg || towerCfg.isTactical || towerCfg.isRocketSilo || towerCfg.isHedgehog || towerCfg.isAirfield) {
      return;
    }

    const basePoint = getShiftedLevelData(currentLevel).basePoint;
    const graph = calculateNetworkGraph(towers, basePoint, towerTypes);

    let totalFreeSlots = 0;
    graph.forEach((node) => {
      if (node.isActive && (node.id === 'base' || node.isAntenna)) {
        totalFreeSlots += Math.max(0, node.maxConnections - node.connectedIds.length);
      }
    });

    const combatTypes = ['gun', 'bomb', 'frost', 'mlrs'];
    let remainingCombatLimit = 0;
    combatTypes.forEach((tKey) => {
      const maxLim = getMaxTowerLimit(tKey, currentLevel, bonusTowerLimits);
      const built = towers.filter((t) => t.type === tKey).length;
      remainingCombatLimit += Math.max(0, maxLim - built);
    });

    const antennasCount = towers.filter((t) => t.isAntenna).length;
    const networkStateKey = `${currentLevel}_ant_${antennasCount}`;

    if (
      totalFreeSlots === 1 &&
      !towerCfg.isAntenna &&
      remainingCombatLimit > 1 &&
      lastSlotWarnKeyRef.current !== networkStateKey
    ) {
      lastSlotWarnKeyRef.current = networkStateKey;
      const warnMsg = translate(lang, 'story.lastSlotWarn');
      showToast(
        {
          speaker: 'ai',
          badge: warnMsg.badge,
          text: warnMsg.text,
          alertMode: false
        },
        8500,
        false
      );
      return;
    }

    if (totalFreeSlots === 0 && fullNetWarnKeyRef.current !== networkStateKey) {
      fullNetWarnKeyRef.current = networkStateKey;
      const fullMsg = translate(lang, 'story.fullNetWarn');
      showToast(
        {
          speaker: 'ai',
          badge: fullMsg.badge,
          text: fullMsg.text,
          alertMode: true
        },
        6500,
        false
      );
    }
  }, [lang, selectedTowerType, buildPreview, towers, towerTypes, currentLevel, bonusTowerLimits]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  if (!toastData) return null;

  return (
    <div
      className={`${styles.battle_toast_wrap} ${isFlyingToHud ? styles.battle_toast_fly : ''}`}
    >
      <RadioCommBox
        speakerKey={toastData.speaker}
        badge={toastData.badge}
        text={toastData.text}
        alertMode={toastData.alertMode}
      />
    </div>
  );
};
