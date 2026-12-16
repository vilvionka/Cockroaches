import React from 'react';
import { useGameStore } from '../store/gameStore';
import { translate } from '../i18n';
import styles from '../App.module.css';

export const GoldPanel = () => {
  const gold = useGameStore((state) => state.gold);
  const boostsInventory = useGameStore((state) => state.boostsInventory);
  const selectedTowerId = useGameStore((state) => state.selectedTowerId);
  const lang = useGameStore((state) => state.lang);

  if (selectedTowerId) return null;

  return (
    <div className={styles.bar_gold_panel}>
      <div className={styles.bar_gold_row}>
        <span className={styles.gold_label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <img src="./bio_energy.png" alt={translate(lang, 'sidebar.bioEnergy')} style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          {translate(lang, 'sidebar.bioEnergy')}
        </span>
        <span className={styles.gold_value}>{gold}</span>
      </div>

      <div className={styles.boosts_info_bar}>
        <div className={styles.boost_info_item} title={translate(lang, 'sidebar.boostDamageTip')}>
          <img src="./boost_damage.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.damage}</span>
        </div>
        <div className={styles.boost_info_item} title={translate(lang, 'sidebar.boostFireRateTip')}>
          <img src="./boost_firerate.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.fireRate}</span>
        </div>
        <div className={styles.boost_info_item} title={translate(lang, 'sidebar.boostRangeTip')}>
          <img src="./boost_range.png" alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.range}</span>
        </div>
      </div>
    </div>
  );
};
