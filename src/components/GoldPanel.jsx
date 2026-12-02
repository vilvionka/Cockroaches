import React from 'react';
import { useGameStore } from '../store/gameStore';
import styles from '../App.module.css';

export const GoldPanel = () => {
  const gold = useGameStore((state) => state.gold);
  const boostsInventory = useGameStore((state) => state.boostsInventory);
  const selectedTowerId = useGameStore((state) => state.selectedTowerId);

  if (selectedTowerId) return null;

  return (
    <div className={styles.bar_gold_panel}>
      <div className={styles.bar_gold_row}>
        <span className={styles.gold_label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <img src="./bio_energy.png" alt="Био-энергия" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          БИО-ЭНЕРГИЯ
        </span>
        <span className={styles.gold_value}>{gold}</span>
      </div>

      <div className={styles.boosts_info_bar}>
        <div className={styles.boost_info_item} title="Усилители урона">
          <img src="./boost_damage.png" alt="Урон" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.damage}</span>
        </div>
        <div className={styles.boost_info_item} title="Усилители скорострельности">
          <img src="./boost_firerate.png" alt="Скорость" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.fireRate}</span>
        </div>
        <div className={styles.boost_info_item} title="Усилители радиуса">
          <img src="./boost_range.png" alt="Радиус" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
          <span className={styles.boost_val}>x{boostsInventory.range}</span>
        </div>
      </div>
    </div>
  );
};
