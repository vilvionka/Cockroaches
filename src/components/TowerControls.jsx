import React from 'react';
import { useGameStore } from '../store/gameStore';
import { translate } from '../i18n';
import styles from '../App.module.css';

const getLocalizedTowerName = (lang, tower) => {
  if (!tower) return '';
  const specMap = {
    ap_ammo: 'towers.gun.specApName',
    fire_ammo: 'towers.gun.specFireName',
    big_splash: 'towers.bomb.specAoeName',
    heavy_target: 'towers.bomb.specHeavyName',
    frost_aoe: 'towers.frost.specAoeName',
    frost_perma: 'towers.frost.specPermaName',
    nuke: 'towers.silo.specNukeName',
    grad: 'towers.silo.specGradName',
    mlrs_aoe: 'towers.mlrs.specAoeName',
    mlrs_heavy: 'towers.mlrs.specHeavyName',
    napalm_inferno: 'towers.airfield.specInfernoName',
    napalm_carpet: 'towers.airfield.specCarpetName'
  };
  if (tower.specialization && specMap[tower.specialization]) {
    return translate(lang, specMap[tower.specialization]);
  }
  return translate(lang, `towers.${tower.type}.name`) || tower.name;
};

export const TowerControls = () => {
  const lang = useGameStore((state) => state.lang);
  const gold = useGameStore((state) => state.gold);
  const gameOver = useGameStore((state) => state.gameOver);
  const towers = useGameStore((state) => state.towers);
  const selectedTowerId = useGameStore((state) => state.selectedTowerId);
  const boostsInventory = useGameStore((state) => state.boostsInventory);

  const activeTower = towers.find((t) => t.id === selectedTowerId);
  if (!activeTower) return null;

  const currentLvl = activeTower.level || 1;
  const upgradePrice = Math.round(activeTower.cost * 0.5 * Math.pow(2, currentLvl - 1));
  const sellPrice = Math.round(activeTower.cost * 0.6);
  const canUpgrade = gold >= upgradePrice;

  const isRocket = activeTower.isRocketSilo || activeTower.type === 'silo';
  const isAirfield = activeTower.isAirfield || activeTower.type === 'airfield';
  const isAntenna = activeTower.isAntenna;
  const isMlrs = activeTower.type === 'mlrs';
  const isStandardGun = !isRocket && !isAirfield && !isAntenna;

  let napalmDps = Math.round(200 * Math.pow(1.18, currentLvl - 1));
  let napalmDuration = 20 + (currentLvl - 1);
  let napalmSquaresCount = 2;

  if (activeTower.specialization === 'napalm_inferno') {
    napalmDps = 650;
    napalmDuration = 28;
  } else if (activeTower.specialization === 'napalm_carpet') {
    napalmDps = 450;
    napalmDuration = 25;
    napalmSquaresCount = 4;
  }

  let rocketDamage = Math.round(2500 * Math.pow(1.2, currentLvl - 1));
  if (activeTower.specialization === 'nuke') {
    rocketDamage = Math.round(rocketDamage * 1.5);
  } else if (activeTower.specialization === 'grad') {
    rocketDamage = Math.round(2500 * Math.pow(1.2, 3));
  }

  const secUnit = translate(lang, 'hud.sec');

  return (
    <div className={styles.upgrade_panel}>
      <div className={styles.upgrade_header_row}>
        <div className={styles.bar_gun} style={{ marginBottom: 0 }}>
          {translate(lang, 'controls.header')}
        </div>
        <button
          type="button"
          onClick={() => useGameStore.getState().closeTowerMenu()}
          className={styles.close_panel_btn}
          title={translate(lang, 'controls.closeTooltip')}
        >
          ✕
        </button>
      </div>

      <div className={styles.panel_tower_name}>{getLocalizedTowerName(lang, activeTower)}</div>

      {!isAntenna && (
        <div className={styles.panel_tower_level}>
          {translate(lang, 'controls.modification')} <span className={styles.cyan_text}>LVL {currentLvl}</span>
        </div>
      )}

      {isRocket && (
        <div className={styles.specs_block}>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.damageExplosion')}</span>
            <span className={styles.gold_text}>
              {rocketDamage} {translate(lang, 'controls.unit')}
            </span>
          </div>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.coverageRadius')}</span>
            <span className={styles.cyan_text}>{translate(lang, 'controls.wholeMap')}</span>
          </div>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.systemStatus')}</span>
            <span className={activeTower.ammoReady > 0 ? styles.cyan_text : styles.gold_text}>
              {activeTower.ammoReady > 0
                ? translate(lang, 'controls.readyForBattle')
                : translate(lang, 'controls.charging')}
            </span>
          </div>
          {activeTower.ammoReady <= 0 && (
            <div className={styles.spec_row}>
              <span>{translate(lang, 'controls.reload')}</span>
              <span>
                {Math.ceil(activeTower.chargeTimer / 60)} {secUnit}
              </span>
            </div>
          )}
          <button
            disabled={activeTower.ammoReady <= 0 || activeTower.underConstruction}
            onClick={() => useGameStore.getState().enterRocketAimMode()}
            className={styles.launch_tactical_btn}
          >
            {translate(lang, 'controls.launchMissile')}
          </button>
        </div>
      )}

      {isAirfield && (
        <div className={styles.specs_block}>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.fireDamage')}</span>
            <span className={styles.gold_text}>
              {napalmDps} {translate(lang, 'controls.dps')}
            </span>
          </div>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.duration')}</span>
            <span className={styles.cyan_text}>
              {napalmDuration} {secUnit} ({napalmSquaresCount} {translate(lang, 'controls.squaresShort')})
            </span>
          </div>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.aircraftStatus')}</span>
            <span className={activeTower.ammoReady > 0 ? styles.cyan_text : styles.gold_text}>
              {activeTower.isAirborne
                ? translate(lang, 'controls.onMission')
                : activeTower.ammoReady > 0
                  ? translate(lang, 'controls.readyForTakeoff')
                  : translate(lang, 'controls.refueling')}
            </span>
          </div>
          {activeTower.ammoReady <= 0 && !activeTower.isAirborne && (
            <div className={styles.spec_row}>
              <span>{translate(lang, 'controls.preparation')}</span>
              <span>
                {Math.ceil(activeTower.chargeTimer / 60)} {secUnit}
              </span>
            </div>
          )}
          <button
            disabled={activeTower.ammoReady <= 0 || activeTower.underConstruction || activeTower.isAirborne}
            onClick={() => useGameStore.getState().enterNapalmAimMode()}
            className={styles.launch_tactical_btn}
          >
            {translate(lang, 'controls.napalmAirstrike')}
          </button>
        </div>
      )}

      {isStandardGun && (
        <div className={styles.specs_block}>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.damage')}</span>
            <span className={styles.gold_text}>
              {activeTower.minDamage !== undefined && activeTower.maxDamage !== undefined
                ? `${activeTower.minDamage} - ${activeTower.maxDamage}`
                : activeTower.damage}
              {activeTower.activeBoosts?.damage > 0 && ' 🔥 x2'}
            </span>
          </div>

          {activeTower.critChance !== undefined && (
            <>
              <div className={styles.spec_row}>
                <span>{translate(lang, 'controls.critChance')}</span>
                <span className={styles.cyan_text}>{Math.round(activeTower.critChance * 100)}%</span>
              </div>
              <div className={styles.spec_row}>
                <span>{translate(lang, 'controls.critDamage')}</span>
                <span className={styles.gold_text}>{Math.round(activeTower.critMultiplier * 100)}%</span>
              </div>
            </>
          )}

          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.distance')}</span>
            <span className={styles.gold_text}>
              {activeTower.activeBoosts?.range > 0 ? Math.round(activeTower.range * 1.5) : activeTower.range} px
            </span>
          </div>
          {activeTower.activeBoosts?.fireRate > 0 && (
            <div className={styles.spec_row}>
              <span className={styles.cyan_text}>{translate(lang, 'controls.fireRateLabel')}</span>
              <span className={styles.cyan_text}>{translate(lang, 'controls.doubled')}</span>
            </div>
          )}
        </div>
      )}
      {isAntenna && (
        <div className={styles.specs_block}>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.signalRadius')}</span>
            <span className={styles.cyan_text}>{activeTower.range} px</span>
          </div>
          <div className={styles.spec_row}>
            <span>{translate(lang, 'controls.maxConnections')}</span>
            <span className={styles.gold_text}>{activeTower.maxConnections}</span>
          </div>
        </div>
      )}

      {isStandardGun && !isMlrs && (
        <>
          <div className={styles.bar_gun}>{translate(lang, 'controls.activateBoost')}</div>
          <div className={styles.boosts_grid}>
            {['damage', 'fireRate', 'range'].map((type) => (
              <button
                key={type}
                disabled={boostsInventory[type] <= 0 || activeTower.activeBoosts?.[type] > 0}
                onClick={() => useGameStore.getState().applyBoostToTower(type)}
                className={styles.boost_btn}
                style={{
                  border: `1px solid ${type === 'damage' ? '#FF5252' : type === 'fireRate' ? '#FF9800' : '#00e5ff'
                    }`
                }}
              >
                <span
                  style={{
                    color: type === 'damage' ? '#FF5252' : type === 'fireRate' ? '#FF9800' : '#00e5ff'
                  }}
                >
                  {type === 'damage'
                    ? translate(lang, 'controls.boostDamage')
                    : type === 'fireRate'
                      ? translate(lang, 'controls.boostFireRate')
                      : translate(lang, 'controls.boostRange')}
                </span>
                <span className={styles.boost_count}>x{boostsInventory[type]}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {!isAntenna &&
        (currentLvl === 4 && !activeTower.underConstruction ? (
          <div className={styles.spec_choice_wrapper}>
            <div className={styles.bar_gun} style={{ color: '#FF9800' }}>
              {translate(lang, 'controls.chooseSpec', { cost: upgradePrice })}
            </div>

            {activeTower.type === 'gun' && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('ap_ammo')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                >
                  {translate(lang, 'towers.gun.specApTitle')}
                  <br />
                  <small>{translate(lang, 'towers.gun.specApDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('fire_ammo')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FF5252', color: '#FF5252' }}
                >
                  {translate(lang, 'towers.gun.specFireTitle')}
                  <br />
                  <small>{translate(lang, 'towers.gun.specFireDesc')}</small>
                </button>
              </div>
            )}

            {activeTower.type === 'bomb' && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('big_splash')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                >
                  {translate(lang, 'towers.bomb.specAoeTitle')}
                  <br />
                  <small>{translate(lang, 'towers.bomb.specAoeDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('heavy_target')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FFD700', color: '#FFD700' }}
                >
                  {translate(lang, 'towers.bomb.specHeavyTitle')}
                  <br />
                  <small>{translate(lang, 'towers.bomb.specHeavyDesc')}</small>
                </button>
              </div>
            )}

            {activeTower.type === 'frost' && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('frost_aoe')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                >
                  {translate(lang, 'towers.frost.specAoeTitle')}
                  <br />
                  <small>{translate(lang, 'towers.frost.specAoeDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('frost_perma')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#00E5FF', color: '#00E5FF' }}
                >
                  {translate(lang, 'towers.frost.specPermaTitle')}
                  <br />
                  <small>{translate(lang, 'towers.frost.specPermaDesc')}</small>
                </button>
              </div>
            )}

            {activeTower.type === 'mlrs' && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('mlrs_aoe')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                >
                  {translate(lang, 'towers.mlrs.specAoeTitle')}
                  <br />
                  <small>{translate(lang, 'towers.mlrs.specAoeDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('mlrs_heavy')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FFD700', color: '#FFD700' }}
                >
                  {translate(lang, 'towers.mlrs.specHeavyTitle')}
                  <br />
                  <small>{translate(lang, 'towers.mlrs.specHeavyDesc')}</small>
                </button>
              </div>
            )}

            {isRocket && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('nuke')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FF5252', color: '#FF5252' }}
                >
                  {translate(lang, 'towers.silo.specNukeTitle')}
                  <br />
                  <small>{translate(lang, 'towers.silo.specNukeDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('grad')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FFD700', color: '#FFD700' }}
                >
                  {translate(lang, 'towers.silo.specGradTitle')}
                  <br />
                  <small>{translate(lang, 'towers.silo.specGradDesc')}</small>
                </button>
              </div>
            )}

            {isAirfield && (
              <div className={styles.spec_buttons_row}>
                <button
                  onClick={() => useGameStore.getState().specializeTower('napalm_inferno')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FF5252', color: '#FF5252' }}
                >
                  {translate(lang, 'towers.airfield.specInfernoTitle')}
                  <br />
                  <small>{translate(lang, 'towers.airfield.specInfernoDesc')}</small>
                </button>
                <button
                  onClick={() => useGameStore.getState().specializeTower('napalm_carpet')}
                  disabled={gold < upgradePrice || gameOver}
                  className={styles.spec_select_btn}
                  style={{ borderColor: '#FFD700', color: '#FFD700' }}
                >
                  {translate(lang, 'towers.airfield.specCarpetTitle')}
                  <br />
                  <small>{translate(lang, 'towers.airfield.specCarpetDesc')}</small>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => useGameStore.getState().upgradeTower()}
            disabled={!canUpgrade || gameOver || activeTower.underConstruction || currentLvl >= 5}
            className={`${styles.action_btn} ${styles.btn_upgrade}`}
          >
            <span>
              {activeTower.underConstruction
                ? translate(lang, 'controls.upgrading')
                : currentLvl >= 5
                  ? translate(lang, 'controls.maxModification')
                  : translate(lang, 'controls.upgrade')}
            </span>
            <span className={styles.action_price}>{currentLvl >= 5 ? '' : upgradePrice}</span>
          </button>
        ))}

      <button
        onClick={() => useGameStore.getState().sellTower()}
        disabled={gameOver}
        className={`${styles.action_btn} ${styles.btn_sell}`}
      >
        <span>{translate(lang, 'controls.dismantle')}</span>
        <span className={styles.action_price}>+{sellPrice}</span>
      </button>
    </div>
  );
};
