import React from 'react';
import { useGameStore, getMaxTowerLimit, getRemainingHedgehogs, getRemainingMines } from '../store/gameStore';
import { translate } from '../i18n';
import styles from '../App.module.css';

export const TowerShop = () => {
  const lang = useGameStore((state) => state.lang);
  const gold = useGameStore((state) => state.gold);
  const gameOver = useGameStore((state) => state.gameOver);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const waveActive = useGameStore((state) => state.waveActive);
  const waveNumber = useGameStore((state) => state.waveNumber);
  const selectedTowerType = useGameStore((state) => state.selectedTowerType);
  const activeTab = useGameStore((state) => state.activeTab);
  const towerTypes = useGameStore((state) => state.towerTypes);

  const selectTowerToBuild = useGameStore((state) => state.selectTowerToBuild);
  const setActiveTab = useGameStore((state) => state.setActiveTab);

  const towers = useGameStore((state) => state.towers);
  const hasSilo = towers.some((t) => t.isRocketSilo);
  const bonusTowerLimits = useGameStore((state) => state.bonusTowerLimits);
  const hedgehogs = useGameStore((state) => state.hedgehogs || []);
  const hasAirfield = towers.some((t) => t.isAirfield);
  const activeMines = useGameStore((state) => state.activeMines || []);
  const minesBoughtThisWave = useGameStore((state) => state.minesBoughtThisWave || 0);
  const hedgehogsPlacedThisWave = useGameStore((state) => state.hedgehogsPlacedThisWave || 0);

  return (
    <>
      <div className={styles.tabs_container}>
        {['weapons', 'network', 'rockets'].map((tab) => (
          <button
            key={tab}
            className={styles.tab_btn}
            data-active={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'weapons'
              ? translate(lang, 'sidebar.tabWeapons')
              : tab === 'network'
                ? translate(lang, 'sidebar.tabNetwork')
                : translate(lang, 'sidebar.tabRockets')}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '10px' }}></div>

      <div className={styles.bar_gun}>
        {activeTab === 'weapons'
          ? translate(lang, 'sidebar.catWeapons')
          : activeTab === 'network'
            ? translate(lang, 'sidebar.catNetwork')
            : translate(lang, 'sidebar.catRockets')}
      </div>

      <div className={styles.bar_grid}>
        {Object.values(towerTypes)
          .filter((tower) => {
            if ((tower.unlockLevel || 1) > currentLevel) return false;
            if (activeTab === 'weapons') return !tower.isAntenna && !tower.isRocketSilo && !tower.isTactical;
            if (activeTab === 'network') return tower.isAntenna === true;
            if (activeTab === 'rockets') return tower.isRocketSilo === true || tower.isTactical === true;
            return false;
          })
          .map((tower) => {
            const nextGlobalWave = waveActive ? waveNumber : waveNumber + 1;
            const isLocked = currentLevel === 1 && nextGlobalWave < tower.unlockWave;
            const isSelected = selectedTowerType === tower.type;

            const hasLimit = tower.baseLimit !== undefined || tower.isMine;
            const maxAllowed = tower.isMine
              ? 2
              : hasLimit
                ? getMaxTowerLimit(tower.type, currentLevel, bonusTowerLimits)
                : Infinity;
            const remainingCount = hasLimit
              ? (tower.isHedgehog
                ? getRemainingHedgehogs({ currentLevel, bonusTowerLimits, hedgehogs, hedgehogsPlacedThisWave })
                : tower.isMine
                  ? getRemainingMines({ activeMines, minesBoughtThisWave })
                  : Math.max(0, maxAllowed - towers.filter((t) => t.type === tower.type).length))
              : null;
            const isLimitReached = hasLimit && remainingCount <= 0;
            const towerName = translate(lang, `towers.${tower.type}.name`) || tower.name;

            return (
              <button
                key={tower.type}
                onClick={() => selectTowerToBuild(tower.type)}
                disabled={
                  gold < tower.cost ||
                  gameOver ||
                  isLocked ||
                  isLimitReached ||
                  (tower.isRocketSilo && hasSilo) ||
                  (tower.isAirfield && hasAirfield)
                }
                className={styles.bar_button}
                data-selected={isSelected}
                data-locked={isLocked}
              >
                {isLocked ? (
                  <div className={styles.lock_layer}>
                    <span className={styles.lock_icon}>🔒</span>
                    <span className={styles.lock_text}>W{tower.unlockWave}</span>
                  </div>
                ) : (
                  <>
                    {hasLimit && (
                      <span
                        className={styles.limit_badge}
                        data-empty={isLimitReached}
                        title={translate(lang, 'sidebar.limitTooltip', { rem: remainingCount, max: maxAllowed })}
                      >
                        {remainingCount}
                      </span>
                    )}

                    <img
                      src={
                        tower.isAntenna
                          ? `./antenna-${tower.type.replace('an', '')}.png`
                          : tower.isRocketSilo
                            ? './tower_silo.png'
                            : tower.isAirfield
                              ? './napalm_plane.png'
                              : tower.isHedgehog
                                ? './hedgehog.png'
                                : tower.isMine
                                  ? './mine.png'
                                  : `./tower_${tower.type}.png`
                      }
                      alt={towerName}
                      className={styles.tower_img}
                    />
                    <div className={styles.tower_info_block}>
                      <span className={styles.tower_name}>{towerName}</span>
                      <span className={styles.bar_price}>{tower.cost}</span>
                    </div>
                  </>
                )}
              </button>
            );
          })}
      </div>

      {selectedTowerType && (
        <div className={styles.bar_info}>
          {selectedTowerType === 'silo'
            ? translate(lang, 'sidebar.hintSilo')
            : selectedTowerType === 'airfield'
              ? translate(lang, 'sidebar.hintAirfield')
              : selectedTowerType === 'mine'
                ? translate(lang, 'sidebar.hintMine')
                : selectedTowerType === 'hedgehog'
                  ? translate(lang, 'sidebar.hintHedgehog')
                  : translate(lang, 'sidebar.hintDefault')}
        </div>
      )}
    </>
  );
};
