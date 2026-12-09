import React from 'react';
import { useGameStore, getMaxTowerLimit, getRemainingHedgehogs, getRemainingMines } from '../store/gameStore';
import styles from '../App.module.css';

export const TowerShop = () => {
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
      {/* ТАБЫ МАГАЗИНА */}
      <div className={styles.tabs_container}>
        {['weapons', 'network', 'rockets'].map((tab) => (
          <button
            key={tab}
            className={styles.tab_btn}
            data-active={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'weapons' ? 'ОРУЖИЕ' : tab === 'network' ? 'СВЯЗЬ' : 'ДОПЫ'}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '10px' }}></div>

      <div className={styles.bar_gun}>
        {activeTab === 'weapons' ? 'Доступное вооружение:' : activeTab === 'network' ? 'Модули связи:' : 'Супероружие:'}
      </div>

      {/* СЕТКА ТОВАРОВ */}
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
                        title={`Доступно построек: ${remainingCount} из ${maxAllowed}`}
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
                      alt={tower.name}
                      className={styles.tower_img}
                    />
                    <div className={styles.tower_info_block}>
                      <span className={styles.tower_name}>{tower.name}</span>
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
            ? 'ℹ️ Подтвердите установку (✓) на подсвеченной стройплощадке!'
            : selectedTowerType === 'airfield'
              ? 'ℹ️ Подтвердите размещение штурмовика (✓) на взлётной площадке!'
              : selectedTowerType === 'mine'
                ? 'ℹ️ Кликните по полотну дороги и подтвердите установку (✓). Подрыв выполняется вручную кнопкой возле базы!'
                : selectedTowerType === 'hedgehog'
                  ? 'ℹ️ Кликните по полотну дороги и подтвердите установку (✓), чтобы замедлить врагов на 40%!'
                  : 'ℹ️ Кликните рядом с дорогой, но не в плотную к соседней башне, чтобы установить пушку или антенну!'}
        </div>
      )}
    </>
  );
};
