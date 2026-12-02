import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { RadioCommBox } from './RadioCommBox';
import { PILOT_SUPPLY_LINES } from '../store/storyData';
import styles from '../App.module.css';

const LOOT_POOL = [
  // Обычные (бирюзовые)
  {
    id: 'gold_100',
    rarity: 'common',
    rarityLabel: 'СТАНДАРТНЫЙ ГРУЗ',
    iconImg: './bio_energy.png',
    title: '+100 БИО-ЭНЕРГИИ',
    desc: 'Дополнительный энергоресурс сектора',
    reward: { type: 'gold', amount: 100 }
  },
  {
    id: 'boosts_df',
    rarity: 'common',
    rarityLabel: 'СТАНДАРТНЫЙ ГРУЗ',
    iconImgs: ['./boost_damage.png', './boost_firerate.png'],
    title: 'НАБОР УСИЛИТЕЛЕЙ',
    desc: '+1 Урон и +1 Скорострельность',
    reward: { type: 'boosts', damage: 1, fireRate: 1, range: 0 }
  },
  {
    id: 'base_hp_20',
    rarity: 'common',
    rarityLabel: 'СТАНДАРТНЫЙ ГРУЗ',
    iconImg: './base.png',
    title: '+20 ПРОЧНОСТИ БАЗЫ',
    desc: 'Усиление энергетического купола',
    reward: { type: 'baseHp', amount: 20 }
  },

  // Редкие (фиолетовые)
  {
    id: 'limit_gun',
    rarity: 'rare',
    rarityLabel: 'РЕДКИЙ КОНТРАКТ',
    iconImg: './tower_gun.png',
    title: '+1 ПУЛЕМЁТ И УСИЛИТЕЛИ',
    desc: '+1 к лимиту Пулемётов, +1 Урон и +1 Скорость',
    reward: { type: 'towerLimit', tower: 'gun', amount: 1, boosts: { damage: 1, fireRate: 1, range: 0 } }
  },
  {
    id: 'limit_frost',
    rarity: 'rare',
    rarityLabel: 'РЕДКИЙ КОНТРАКТ',
    iconImg: './tower_frost.png',
    title: '+1 ЗАМОРОЗКА И УСИЛИТЕЛИ',
    desc: '+1 к лимиту Заморозки, +1 Радиус и +1 Скорость',
    reward: { type: 'towerLimit', tower: 'frost', amount: 1, boosts: { damage: 0, fireRate: 1, range: 1 } }
  },
  {
    id: 'gold_200',
    rarity: 'rare',
    rarityLabel: 'РЕДКИЙ КОНТРАКТ',
    iconImg: './bio_energy.png',
    title: '+200 БИО-ЭНЕРГИИ И БУСТЫ',
    desc: 'Крупный заряд энергии + Урон и Радиус',
    reward: { type: 'gold', amount: 200, boosts: { damage: 1, fireRate: 0, range: 1 } }
  },
  {
    id: 'boosts_all',
    rarity: 'rare',
    rarityLabel: 'РЕДКИЙ КОНТРАКТ',
    iconImgs: ['./boost_damage.png', './boost_firerate.png', './boost_range.png'],
    title: 'ТРОЙНОЙ БОЕКОМПЛЕКТ',
    desc: 'По +2 усилителя каждого типа',
    reward: { type: 'boosts', damage: 2, fireRate: 2, range: 2 }
  },

  // Легендарные / Джекпот (золотые)
  {
    id: 'limit_bomb_gold',
    rarity: 'legendary',
    rarityLabel: 'ДЖЕКПОТ СНАБЖЕНИЯ',
    iconImg: './tower_bomb.png',
    title: '+1 БОМБАРДА, +100 ЭНЕРГИИ И БУСТЫ',
    desc: 'Доп. Бомбарда, 100 энергии и все 3 усилителя',
    reward: { type: 'comboBomb', tower: 'bomb', amount: 1, gold: 100, boosts: { damage: 1, fireRate: 1, range: 1 } }
  },
  {
    id: 'gold_350',
    rarity: 'legendary',
    rarityLabel: 'ДЖЕКПОТ СНАБЖЕНИЯ',
    iconImg: './bio_energy.png',
    title: '+350 БИО-ЭНЕРГИИ И МЕГА-БУСТЫ',
    desc: 'Максимальный запас энергии и по +2 всех усилителей',
    reward: { type: 'gold', amount: 350, boosts: { damage: 2, fireRate: 2, range: 2 } }
  }
];


const rollOneItem = (excludeIds = []) => {
  const roll = Math.random();
  let targetRarity = 'common';
  if (roll > 0.85) targetRarity = 'legendary';
  else if (roll > 0.52) targetRarity = 'rare';

  const candidates = LOOT_POOL.filter(
    (item) => item.rarity === targetRarity && !excludeIds.includes(item.id)
  );
  const pool = candidates.length > 0 ? candidates : LOOT_POOL;
  return pool[Math.floor(Math.random() * pool.length)];
};

const generateThreeCases = () => {
  const result = [];
  const usedIds = [];
  for (let i = 0; i < 3; i++) {
    const item = rollOneItem(usedIds);
    usedIds.push(item.id);
    result.push(item);
  }
  return result;
};

export const SupplyDropModal = () => {
  const isOpen = useGameStore((state) => state.isSupplyDropOpen);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const claimSupplyDrop = useGameStore((state) => state.claimSupplyDrop);

  const [cases, setCases] = useState([]);
  const [pickedIndex, setPickedIndex] = useState(null);
  const [revealOthers, setRevealOthers] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCases(generateThreeCases());
      setPickedIndex(null);
      setRevealOthers(false);
    }
  }, [isOpen, currentLevel]);

  if (!isOpen || cases.length < 3) return null;

  const handlePickCase = (index) => {
    if (pickedIndex !== null) return;
    setPickedIndex(index);

    // Через 450 мс приоткрываем остальные кейсы, чтобы показать, что в них было
    setTimeout(() => {
      setRevealOthers(true);
    }, 450);
  };

  const handleConfirm = () => {
    if (pickedIndex === null) return;
    claimSupplyDrop(cases[pickedIndex].reward);
  };

  return (
    <div className={styles.supply_overlay}>
      <div className={styles.supply_modal} style={{ backgroundImage: "url('./drop.jpg')" }}>
        <RadioCommBox
          speakerKey="pilot"
          badge={`СЕКТОР ${currentLevel} // ОРБИТАЛЬНЫЙ СБРОС`}
          text={PILOT_SUPPLY_LINES[currentLevel] || PILOT_SUPPLY_LINES[1]}
        />




        <div className={styles.supply_grid}>
          {cases.map((item, idx) => {
            const isPicked = pickedIndex === idx;
            const isMissed = pickedIndex !== null && !isPicked && revealOthers;
            const isOpened = isPicked || isMissed;

            return (
              <button
                key={idx}
                type="button"
                disabled={pickedIndex !== null}
                onClick={() => handlePickCase(idx)}
                className={styles.supply_card}
                data-rarity={isOpened ? item.rarity : 'closed'}
                data-picked={isPicked}
                data-missed={isMissed}
              >
                {!isOpened ? (
                  <div className={styles.supply_closed_body}>
                    <img
                      src="./supply_box.png"
                      alt={`Капсула 0${idx + 1}`}
                      className={styles.supply_box_icon}
                    />
                    <div className={styles.supply_box_code}>КАПСУЛА 0{idx + 1}</div>
                    <div className={styles.supply_box_hint}>НАЖМИТЕ ДЛЯ ВСКРЫТИЯ</div>
                  </div>
                ) : (
                  <div className={styles.supply_opened_body}>
                    <span className={styles.supply_status_tag}>
                      {isPicked ? 'ПОЛУЧЕНО' : 'В ДРУГОЙ КАПСУЛЕ'}
                    </span>
                    <div className={styles.supply_rarity}>{item.rarityLabel}</div>
                    <div className={styles.supply_reward_icon_wrap}>
                      {item.iconImgs ? (
                        item.iconImgs.map((src, i) => (
                          <img
                            key={i}
                            src={src}
                            alt=""
                            className={styles.supply_reward_multi_img}
                          />
                        ))
                      ) : (
                        <img
                          src={item.iconImg}
                          alt={item.title}
                          className={styles.supply_reward_single_img}
                        />
                      )}
                    </div>

                    <div className={styles.supply_reward_title}>{item.title}</div>
                    <div className={styles.supply_reward_desc}>{item.desc}</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {pickedIndex !== null && (
          <button
            type="button"
            onClick={handleConfirm}
            className={styles.supply_claim_btn}
          >
            ЗАБРАТЬ И НАЧАТЬ ОБОРОНУ
          </button>
        )}
      </div>
    </div>
  );
};
