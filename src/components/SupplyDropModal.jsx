import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { RadioCommBox } from './RadioCommBox';
import { getPilotSupplyLine } from '../store/storyData';
import { translate } from '../i18n';
import styles from '../App.module.css';
import { soundManager } from '../utils/soundManager';

const LOOT_POOL = [
  {
    id: 'gold_100',
    rarity: 'common',
    rarityKey: 'loot.rarityCommon',
    iconImg: './bio_energy.png',
    reward: { type: 'gold', amount: 100 }
  },
  {
    id: 'boosts_df',
    rarity: 'common',
    rarityKey: 'loot.rarityCommon',
    iconImgs: ['./boost_damage.png', './boost_firerate.png'],
    reward: { type: 'boosts', damage: 1, fireRate: 1, range: 0 }
  },
  {
    id: 'base_hp_20',
    rarity: 'common',
    rarityKey: 'loot.rarityCommon',
    iconImg: './base.png',
    reward: { type: 'baseHp', amount: 20 }
  },
  {
    id: 'limit_gun',
    rarity: 'rare',
    rarityKey: 'loot.rarityRare',
    iconImg: './tower_gun.png',
    reward: { type: 'towerLimit', tower: 'gun', amount: 1, boosts: { damage: 1, fireRate: 1, range: 0 } }
  },
  {
    id: 'limit_frost',
    rarity: 'rare',
    rarityKey: 'loot.rarityRare',
    iconImg: './tower_frost.png',
    reward: { type: 'towerLimit', tower: 'frost', amount: 1, boosts: { damage: 0, fireRate: 1, range: 1 } }
  },
  {
    id: 'gold_200',
    rarity: 'rare',
    rarityKey: 'loot.rarityRare',
    iconImg: './bio_energy.png',
    reward: { type: 'gold', amount: 200, boosts: { damage: 1, fireRate: 0, range: 1 } }
  },
  {
    id: 'boosts_all',
    rarity: 'rare',
    rarityKey: 'loot.rarityRare',
    iconImgs: ['./boost_damage.png', './boost_firerate.png', './boost_range.png'],
    reward: { type: 'boosts', damage: 2, fireRate: 2, range: 2 }
  },
  {
    id: 'limit_bomb_gold',
    rarity: 'legendary',
    rarityKey: 'loot.rarityLegendary',
    iconImg: './tower_bomb.png',
    reward: { type: 'comboBomb', tower: 'bomb', amount: 1, gold: 100, boosts: { damage: 1, fireRate: 1, range: 1 } }
  },
  {
    id: 'gold_350',
    rarity: 'legendary',
    rarityKey: 'loot.rarityLegendary',
    iconImg: './bio_energy.png',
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
  const lang = useGameStore((state) => state.lang);
  const isOpen = useGameStore((state) => state.isSupplyDropOpen);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const claimSupplyDrop = useGameStore((state) => state.claimSupplyDrop);

  const [cases, setCases] = useState([]);
  const [pickedIndex, setPickedIndex] = useState(null);
  const [revealOthers, setRevealOthers] = useState(false);

  const isSupplyDropOpen = useGameStore((state) => state.isSupplyDropOpen);
  const isStoryPaused = useGameStore((state) => state.isStoryPaused);

  useEffect(() => {
    if (isSupplyDropOpen) {
      setCases(generateThreeCases());
      setPickedIndex(null);
      setRevealOthers(false);
    }
  }, [isSupplyDropOpen, currentLevel]);

  if (!isSupplyDropOpen || isStoryPaused || cases.length < 3) return null;


  if (!isOpen || cases.length < 3) return null;

  const handlePickCase = (index) => {
    if (pickedIndex !== null) return;
    soundManager.play('capsule_open');
    setPickedIndex(index);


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
          badge={`SECTOR ${currentLevel} // ORBITAL DROP`}
          text={getPilotSupplyLine(lang, currentLevel)}
        />

        <div className={styles.supply_grid}>
          {cases.map((item, idx) => {
            const isPicked = pickedIndex === idx;
            const isMissed = pickedIndex !== null && !isPicked && revealOthers;
            const isOpened = isPicked || isMissed;
            const titleText = translate(lang, `loot.${item.id}.title`);
            const descText = translate(lang, `loot.${item.id}.desc`);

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
                      alt={translate(lang, 'modals.capsuleTitle', { num: idx + 1 })}
                      className={styles.supply_box_icon}
                    />
                    <div className={styles.supply_box_code}>
                      {translate(lang, 'modals.capsuleTitle', { num: idx + 1 })}
                    </div>
                    <div className={styles.supply_box_hint}>{translate(lang, 'modals.capsuleHint')}</div>
                  </div>
                ) : (
                  <div className={styles.supply_opened_body}>
                    <span className={styles.supply_status_tag}>
                      {isPicked ? translate(lang, 'modals.capsuleObtained') : translate(lang, 'modals.capsuleMissed')}
                    </span>
                    <div className={styles.supply_rarity}>{translate(lang, item.rarityKey)}</div>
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
                          alt={titleText}
                          className={styles.supply_reward_single_img}
                        />
                      )}
                    </div>

                    <div className={styles.supply_reward_title}>{titleText}</div>
                    <div className={styles.supply_reward_desc}>{descText}</div>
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
            {translate(lang, 'modals.claimAndStart')}
          </button>
        )}
      </div>
    </div>
  );
};
