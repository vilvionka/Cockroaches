import { useGameStore } from '../store/gameStore';
import { assets } from './assetLoader';
import { LEVELS_CONFIG } from './../store/gameStore';
import { translate } from '../i18n';


// Вспомогательный объект для сохранения углов поворота жуков
const anglesMap = {};

// --- КЕШ СТАТИЧНОЙ КАРТЫ (ФОН + ДОРОГА + ДЕКОРАЦИИ) ---
let mapCacheCanvas = null;
let cachedLevelKey = null;

export const invalidateMapCache = () => {
  cachedLevelKey = null;
};

export const drawCachedMap = (ctx, canvas, currentLevel, decorations) => {
  const decorReady = Boolean(assets.decor?.obj1?.loaded) + '_' + Boolean(assets.decor?.obj2?.loaded);
  const bgReady = Boolean(assets.bg?.loaded) + '_' + (assets.bg?.img?.src || '');
  const roadReady = Boolean(assets.roadStraight?.loaded);
  const cacheKey = `${currentLevel}_${bgReady}_${roadReady}_${decorReady}`;

  if (!mapCacheCanvas) {
    mapCacheCanvas = document.createElement('canvas');
    mapCacheCanvas.width = canvas.width;
    mapCacheCanvas.height = canvas.height;
  }

  if (cachedLevelKey !== cacheKey) {
    const offCtx = mapCacheCanvas.getContext('2d');
    offCtx.clearRect(0, 0, mapCacheCanvas.width, mapCacheCanvas.height);

    drawBackground(offCtx, mapCacheCanvas);
    drawRoad(offCtx, currentLevel);
    drawDecorations(offCtx, decorations);

    cachedLevelKey = cacheKey;
  }

  ctx.drawImage(mapCacheCanvas, 0, 0);
};


// Рисуем фон
export const drawBackground = (ctx, canvas) => {
  if (assets.bg.loaded) {
    ctx.drawImage(assets.bg.img, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
};

export const drawRoad = (ctx, currentLevel) => {
  const config = LEVELS_CONFIG[currentLevel];
  if (!config || !config.tileMap) return;

  const tileSize = 60;
  const offsetCols = 2; // Сдвиг на 2 плитки вправо (120 px)

  config.tileMap.forEach((row, rowIndex) => {
    // Если в самой левой колонке уровня (colIndex === 0) есть дорога — дорисовываем 2 входные плитки слева
    if (row[0]) {
      for (let extraCol = 0; extraCol < offsetCols; extraCol++) {
        const ex = extraCol * tileSize + tileSize / 2;
        const ey = rowIndex * tileSize + tileSize / 2;

        ctx.save();
        ctx.translate(ex, ey);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 12;
        if (assets.roadStraight && assets.roadStraight.loaded) {
          ctx.drawImage(assets.roadStraight.img, -tileSize / 2, -tileSize / 2, tileSize, tileSize);
        }
        ctx.restore();
      }
    }

    row.forEach((tile, colIndex) => {
      if (!tile) return;

      const x = (colIndex + offsetCols) * tileSize + tileSize / 2;
      const y = rowIndex * tileSize + tileSize / 2;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((tile.angle * Math.PI) / 180);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      let asset = null;
      if (tile.type === 'straight') asset = assets.roadStraight;
      if (tile.type === 'corner') asset = assets.roadCorner;
      if (tile.type === 't_junction') asset = assets.roadTJunction;

      if (asset && asset.loaded) {
        ctx.drawImage(asset.img, -tileSize / 2, -tileSize / 2, tileSize, tileSize);
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#37474F';
        ctx.fillRect(-tileSize / 2, -tileSize / 2, tileSize, tileSize);
      }

      ctx.restore();
    });
  });
};






export const drawCake = (ctx, cakePoint, cakeHp, maxCakeHp, assets, baseConnectionsCount = 0) => {
  if (!cakePoint) return;

  const baseWidth = 79;
  const baseHeight = 150;
  const drawX = cakePoint.x - baseWidth;
  const drawY = cakePoint.y - baseHeight / 2;

  // 2. База
  ctx.save();
  ctx.shadowColor = 'rgba(0, 229, 255, 0.85)';
  ctx.shadowBlur = 18;
  if (assets?.base?.loaded) {
    ctx.drawImage(assets.base.img, drawX, drawY, baseWidth, baseHeight);
  } else {
    ctx.fillStyle = '#E91E63';
    ctx.fillRect(cakePoint.x - 40, cakePoint.y - 50, 40, 100);
  }
  ctx.restore();
};





// --- ОТРЕНДЕР БАШЕН С УМНЫМ ПОЗИЦИОНИРОВАНИЕМ LVL И ТАЙМЕРАМИ УСИЛИТЕЛЕЙ ---
export const drawTowers = (ctx, towers) => {
  const safeTowers = towers || [];

  const storeState = useGameStore.getState();
  const selectedTowerId = storeState.selectedTowerId;
  const roadPaths = storeState.roadPaths || [];

  safeTowers.forEach((tower) => {
    if (tower.isAirfield && tower.isAirborne) return;
    const isFocused = tower.id === selectedTowerId;

    // 1. Если по башне тапнули — подсвечиваем её зону обстрела
    if (isFocused) {
      ctx.save();

      let visualRange = tower.range;
      if (tower.activeBoosts?.range > 0) {
        visualRange = Math.round(tower.range * 1.5);
      }

      if (tower.minRange) {
        // Для РСЗО: заливаем ТОЛЬКО рабочее кольцо между minRange и visualRange (правило evenodd)
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, visualRange, 0, Math.PI * 2, false);
        ctx.arc(tower.x, tower.y, tower.minRange, 0, Math.PI * 2, true);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
        ctx.fill('evenodd');

        // Чёткая внешняя граница зоны обстрела
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, visualRange, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Чёткая внутренняя граница зоны обстрела
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, tower.minRange, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        // Для остальных башен — обычный сплошной круг радиуса
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, visualRange, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.restore();
    }

    if (tower.minRange) {
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, tower.minRange, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 82, 82, 0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 82, 82, 0.45)';
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // --- 2. ЛЁГКАЯ ТЕНЬ ОТ БАШНИ ---
    ctx.save();
    ctx.beginPath();
    ctx.arc(tower.x + 1, tower.y + 1, tower.size / 2.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tower.x + 1, tower.y + 1, tower.size / 2.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fill();
    ctx.restore();

    // --- 3. РАСЧЕТ ОТДАЧИ И ОТРИСОВКА СПРАЙТА БАШНИ ---
    ctx.save();
    const recoil = tower.recoilOffset || 0;
    const recoilX = -Math.cos(tower.angle) * recoil;
    const recoilY = -Math.sin(tower.angle) * recoil;

    ctx.translate(tower.x + recoilX, tower.y + recoilY);
    ctx.rotate(tower.angle + Math.PI / 2);

    const towerAsset = assets.towers?.[tower.type];

    if (towerAsset?.loaded) {
      const offsetX = -tower.size / 2;
      const offsetY = (tower.isRocketSilo || tower.isAirfield) ? -tower.size / 2 : -tower.size * 0.58;
      ctx.drawImage(towerAsset.img, offsetX, offsetY, tower.size, tower.size);
    } else {
      ctx.fillStyle = tower.type === 'bomb' ? '#FF9800' : tower.type === 'frost' ? '#00BCD4' : '#1E88E5';
      ctx.fillRect(-tower.size / 2, -tower.size / 2, tower.size, tower.size);
    }
    ctx.restore();

    // Определяем, стоит ли башня НАД ближайшей дорогой или ПОД ней
    let isAboveRoad = false;
    let minRoadDist = Infinity;
    for (let path of roadPaths) {
      for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        const A = tower.x - p1.x;
        const B = tower.y - p1.y;
        const C = p2.x - p1.x;
        const D = p2.y - p1.y;
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        const param = lenSq !== 0 ? Math.max(0, Math.min(1, dot / lenSq)) : 0;
        const cx = p1.x + param * C;
        const cy = p1.y + param * D;
        const dist = Math.sqrt((tower.x - cx) ** 2 + (tower.y - cy) ** 2);
        if (dist < minRoadDist) {
          minRoadDist = dist;
          isAboveRoad = tower.y < cy;
        }
      }
    }

    // --- 4. ОТРИСОВКА МЕТКИ УРОВНЯ БАШНИ (Сверху если над дорогой, снизу если под дорогой) ---
    if (!tower.isAntenna) {
      ctx.save();
      const currentLevel = tower.level || 1;
      const isMaxLevel = currentLevel >= 5;

      ctx.font = 'bold 9px "Orbitron", Arial';
      ctx.textAlign = 'center';

      // На 5-м уровне цвет янтарно-оранжевый (#FF9800), как у антенн при полном комплекте подключений
      if (isMaxLevel) {
        ctx.fillStyle = '#FF9800';
      } else if (isFocused) {
        ctx.fillStyle = '#00e5ff';
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      }

      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;

      // Если башня над дорогой — пишем сверху; если под дорогой — пишем снизу
      const labelY = isAboveRoad
        ? tower.y - tower.size / 2 - 5
        : tower.y + tower.size / 2 + 11;

      ctx.strokeText(`LVL ${currentLevel}`, tower.x, labelY);
      ctx.fillText(`LVL ${currentLevel}`, tower.x, labelY);
      ctx.restore();
    }

    // --- 5. ОТРИСОВКА ИНДИКАТОРА СТРОИТЕЛЬСТВА / АПГРЕЙДА ---
    if (tower.underConstruction && tower.constructionTimer > 0) {
      ctx.save();
      const barW = 44;
      const barH = 5;
      const barX = tower.x - barW / 2;
      const barY = isAboveRoad
        ? tower.y - tower.size / 2 - 19
        : tower.y - tower.size / 2 - 12;

      ctx.fillStyle = 'rgba(20, 30, 40, 0.75)';
      ctx.fillRect(barX, barY, barW, barH);

      const progress = 1 - (tower.constructionTimer / tower.maxConstructionTime);
      ctx.fillStyle = tower.constructionType === 'upgrade' ? '#FF9800' : '#00e5ff';
      ctx.fillRect(barX, barY, barW * progress, barH);

      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);
      ctx.restore();
    }

    // --- 6. ИНДИКАТОРЫ АКТИВНЫХ УСИЛИТЕЛЕЙ (БУСТОВ) С КРУГОВЫМ ТАЙМЕРОМ ---
    if (tower.activeBoosts) {
      const boostConfigs = [
        { key: 'damage', letter: 'D', color: '#FF5252' },
        { key: 'fireRate', letter: 'F', color: '#FF9800' },
        { key: 'range', letter: 'R', color: '#00E5FF' }
      ];

      const activeList = boostConfigs.filter((b) => (tower.activeBoosts[b.key] || 0) > 0);

      if (activeList.length > 0) {
        ctx.save();
        const badgeRadius = 7.5;
        const spacing = 18;
        const totalWidth = (activeList.length - 1) * spacing;
        const startX = tower.x - totalWidth / 2;

        // Размещаем значки бустов с противоположной от текста LVL стороны (дальше от дороги)
        const badgesY = isAboveRoad
          ? tower.y - tower.size / 2 - 20
          : tower.y + tower.size / 2 + 22;

        activeList.forEach((b, idx) => {
          const timeLeft = tower.activeBoosts[b.key];
          const ratio = Math.max(0, Math.min(1, timeLeft / 600)); // 600 кадров = 10 сек
          const bx = startX + idx * spacing;

          // Тёмная подложка значка
          ctx.beginPath();
          ctx.arc(bx, badgesY, badgeRadius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
          ctx.fill();

          // Тусклый фоновый ободок
          ctx.beginPath();
          ctx.arc(bx, badgesY, badgeRadius, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Яркая дуга оставшегося времени (убывает по часовой стрелке)
          ctx.beginPath();
          ctx.arc(
            bx,
            badgesY,
            badgeRadius,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * ratio
          );
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2;
          ctx.stroke();

          // Буква усилителя в центре (D, F или R)
          ctx.font = 'bold 8px "Orbitron", Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = b.color;
          ctx.fillText(b.letter, bx, badgesY + 0.5);
        });

        ctx.restore();
      }
    }

    // --- 7. ИНДИКАТОР ЗАРЯДКИ РАКЕТНОЙ ШАХТЫ НАД БАШНЕЙ ---
    if ((tower.isRocketSilo || tower.isAirfield) && !tower.underConstruction) {
      ctx.save();
      const markerY = tower.y - tower.size / 2 - 24;
      const isReady = (tower.ammoReady || 0) > 0;

      if (isReady) {
        const readyLabel = translate(storeState.lang, 'canvas.ready');
        const pulse = 0.8 + Math.sin(Date.now() / 180) * 0.2;
        ctx.globalAlpha = pulse;
        ctx.font = 'bold 10px "Orbitron", Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(readyLabel, tower.x, markerY);
        ctx.fillStyle = '#00e5ff';
        ctx.fillText(readyLabel, tower.x, markerY);
      } else {
        const maxCharge = 1500;
        const chargeLeft = tower.chargeTimer ?? maxCharge;
        const progress = Math.min(1, Math.max(0, 1 - chargeLeft / maxCharge));
        const radius = 9;

        ctx.beginPath();
        ctx.arc(tower.x, markerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(6, 12, 20, 0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (progress > 0) {
          ctx.beginPath();
          ctx.moveTo(tower.x, markerY);
          ctx.arc(
            tower.x,
            markerY,
            radius - 1,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * progress
          );
          ctx.closePath();
          ctx.fillStyle = '#FF9800';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(
          tower.x,
          markerY,
          radius,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * progress
        );
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }
  });
};




// --- ИСПРАВЛЕННАЯ ОТРИСОВКА ВРАГОВ С БЕЗОПАСНЫМИ ТЕНЯМИ И Z-СОРТИРОВКОЙ ---
export const drawEnemies = (ctx, enemies, roadPaths) => {
  const safeEnemies = enemies || [];
  const safePaths = roadPaths || [];

  // Сортируем жуков по размеру от меньшего к большему:
  // мелкие рисуются первыми (внизу), крупные — поверх них (сверху)
  const sortedEnemies = [...safeEnemies].sort((a, b) => (a.size || 0) - (b.size || 0));

  sortedEnemies.forEach((enemy) => {
    const currentPath = safePaths[enemy.assignedPathIndex || 0] || [];
    const targetIndex = enemy.currentPointIndex + 1;
    let currentAngle = anglesMap[enemy.id] || 0;

    if (currentPath && targetIndex < currentPath.length) {
      const target = currentPath[targetIndex];
      const dx = target.x - enemy.x;
      const dy = target.y - enemy.y;
      if (dx !== 0 || dy !== 0) {
        currentAngle = Math.atan2(dy, dx);
        anglesMap[enemy.id] = currentAngle;
      }
    }

    const assetKey = enemy.type === 'boss' ? `queen_${enemy.bossSpeciesSource}` : enemy.type;
    const rawAsset = assets.sprites?.[assetKey];
    const spriteAsset = rawAsset?.loaded
      ? rawAsset
      : enemy.type === 'boss'
        ? (assets.sprites?.queen_cockroach?.loaded ? assets.sprites.queen_cockroach : assets.sprites?.queen_ant)
        : rawAsset;


    // --- 1. БЫСТРАЯ ТЕНЬ ЖУКА ОВАЛОМ (БЕЗ ctx.filter) ---
    ctx.save();
    if (enemy.isInvisible) {
      ctx.globalAlpha = 0.28;
    }
    ctx.translate(enemy.x + 1, enemy.y + 2);
    ctx.rotate(currentAngle + Math.PI / 2);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 0, enemy.size * 0.19, enemy.size * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 0, enemy.size * 0.22, enemy.size * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();


    // --- 2. ОТРИСОВКА САМОГО ЖУКА (ПОВЕРХ ТЕНИ) ---
    ctx.save();
    if (enemy.isInvisible) {
      ctx.globalAlpha = 0.28;
    }
    ctx.translate(enemy.x, enemy.y);

    const frameAngleOffset = enemy.frameAngles ? (enemy.frameAngles[enemy.currentFrame] || 0) : 0;
    ctx.rotate(currentAngle + Math.PI / 2 + frameAngleOffset);


    const offsetX = enemy.frameOffsetsX ? enemy.frameOffsetsX[enemy.currentFrame] : 0;

    if (spriteAsset?.loaded) {
      const frameWidth = enemy.imgWidth / enemy.cols;
      const frameHeight = enemy.imgHeight / enemy.rows;
      const colIndex = enemy.currentFrame % enemy.cols;
      const rowIndex = Math.floor(enemy.currentFrame / enemy.cols);

      ctx.drawImage(
        spriteAsset.img,
        colIndex * frameWidth, rowIndex * frameHeight, frameWidth, frameHeight,
        (-enemy.size / 2) + offsetX, -enemy.size / 2, enemy.size, enemy.size
      );
    } else {
      ctx.fillStyle = enemy.type === 'ant' ? '#795548' : enemy.type === 'beetle' ? '#3F51B5' : '#A1613A';
      ctx.fillRect(-enemy.size / 2, -enemy.size / 4, enemy.size, enemy.size / 2);
    }

    if (enemy.slowTimer > 0) {
      ctx.fillStyle = 'rgba(0, 188, 212, 0.35)';
      ctx.beginPath(); ctx.arc(0, 0, enemy.size / 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. Здоровье жука над ним
    if (enemy.hp < enemy.maxHp) {
      ctx.save();
      if (enemy.isInvisible) {
        ctx.globalAlpha = 0.28;
      }
      ctx.fillStyle = 'red';
      ctx.fillRect(enemy.x - 15, enemy.y - enemy.size / 2 - 5, 30, 4);
      ctx.fillStyle = 'green';
      ctx.fillRect(enemy.x - 15, enemy.y - enemy.size / 2 - 5, (enemy.hp / enemy.maxHp) * 30, 4);
      ctx.restore();
    }

  });
};




// Рисуем пули
export const drawBullets = (ctx, bullets) => {

  bullets.forEach((bullet) => {
    if (bullet.launchDelay > 0) return;
    ctx.fillStyle = bullet.bulletType === 'frost' ? '#00E5FF' : '#FFEB3B'; // Ледяная пуля — голубая неон, обычная — желтая
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2); // Снаряд фроста сделаем чуть крупнее (3px вместо 2px)
    ctx.fill();
  });
};


// Рисуем взрывы и плавно вращающуюся цельную черную дыру
export const drawExplosions = (ctx, explosions) => {
  explosions.forEach((exp) => {
    const expAsset = assets.explosions[exp.type];

    if (expAsset?.loaded && expAsset.img.naturalWidth > 0) {
      // === 1. ВАРИАНТ ДЛЯ ЦЕЛЬНОГО ФОТО ЧЕРНОЙ ДЫРЫ (Идеально ровный центр) ===
      // === 1. ВАРИАНТ ДЛЯ ЦЕЛЬНОГО ФОТО ЧЕРНОЙ ДЫРЫ (Защита от перекосов) ===
      if (exp.type === 'hole_loop') {
        ctx.save();

        // 🪛 ЖЕСТКИЙ СБРОС МАТРИЦЫ: убирает любые перекосы плоскости от предыдущих элементов
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        // Переносим координаты вручную на чистую 2D сетку
        ctx.translate(Math.round(exp.x), Math.round(exp.y));
        ctx.rotate(exp.angle);

        ctx.drawImage(
          expAsset.img,
          -exp.size / 2, // Строго по центру X
          -exp.size / 2, // Строго по центру Y
          exp.size,
          exp.size
        );

        ctx.restore();
      }

      // === 2. ВАРИАНТ ДЛЯ ВСЕХ ОСТАЛЬНЫХ СПРАЙТ-ЛИСТОВ (hole_spawn, бомбарды, жуки) ===
      else {
        ctx.save();
        ctx.translate(Math.round(exp.x), Math.round(exp.y));
        ctx.rotate(exp.angle);

        const expFrameWidth = expAsset.img.naturalWidth / (exp.cols || 1);
        const expFrameHeight = expAsset.img.naturalHeight / (exp.rows || 1);
        const colIndex = exp.currentFrame % (exp.cols || 1);
        const rowIndex = Math.floor(exp.currentFrame / (exp.cols || 1));

        // Доворот на 90 градусов нужен ТОЛЬКО для спрайтов смертей жуков, но НЕ для спавна дыры
        if (exp.type !== 'hole_spawn') {
          ctx.rotate(Math.PI / 2);
        }

        if (exp.currentFrame >= 5 && exp.type !== 'hole_spawn') {
          ctx.globalAlpha = Math.max(0.1, 1 - ((exp.currentFrame - 4) / 4));
        }

        ctx.drawImage(
          expAsset.img,
          colIndex * expFrameWidth, rowIndex * expFrameHeight, expFrameWidth, expFrameHeight,
          -exp.size / 2, -exp.size / 2, exp.size, exp.size
        );
        ctx.restore();
      }
    } else {
      // Цветная заглушка-круг, если картинка потерялась
      ctx.save();
      ctx.translate(exp.x, exp.y);
      const color = exp.type.includes('hole') ? '33, 21, 18' : '255, 152, 0';
      ctx.fillStyle = `rgba(${color}, 0.7)`;
      ctx.beginPath();
      ctx.arc(0, 0, exp.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
};


// Рисуем интерфейс (таймер и Game Over)
export const drawUI = (ctx, canvas, waveActive, waveTimer, gameOver) => {
  // Экран Game Over теперь рендерится как полноценный Sci-Fi оверлей поверх всего интерфейса
};

// Рисуем провал дороги (ЗАЩИЩЕНО ОТ UNDEFINED)
export const drawRoadHole = (ctx, activeHoleIndex, roadPaths, activeHolePathIndex) => {
  if (activeHoleIndex === null || !roadPaths) return;

  const currentPath = roadPaths[activeHolePathIndex || 0];
  if (!currentPath || !currentPath[activeHoleIndex]) return;

  const holePoint = currentPath[activeHoleIndex];

  ctx.save();
  ctx.translate(holePoint.x, holePoint.y);

  const pulse = Math.sin(Date.now() / 150) * 3;
  const radius = 28 + pulse;

  ctx.fillStyle = 'rgba(62, 39, 35, 0.4)';
  ctx.beginPath(); ctx.arc(0, 0, radius + 8, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#211512';
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(radius - 5, 0); ctx.lineTo(radius + 15, 5 - Math.random() * 10); ctx.stroke();
  }

  ctx.restore();
};



// --- ОТРИСОВКА МОБИЛЬНОГО ПРИЗРАКА БАШНИ И РАДИУСА ---
export const drawBuildPreview = (ctx, preview, assets) => {
  if (!preview) return;

  const previewConfig = useGameStore.getState().towerTypes?.[preview.type];
  const minRange = previewConfig?.minRange || 0;

  // 1. Рисуем зону обстрела призрака башни
  ctx.save();
  if (minRange > 0) {
    // Для РСЗО: подсвечиваем только кольцо между внутренним и внешним радиусом
    ctx.beginPath();
    ctx.arc(preview.x, preview.y, preview.range, 0, Math.PI * 2, false);
    ctx.arc(preview.x, preview.y, minRange, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
    ctx.fill('evenodd');

    // Чёткие границы кольца обстрела
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.7)';
    ctx.lineWidth = 1.6;

    ctx.beginPath();
    ctx.arc(preview.x, preview.y, preview.range, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(preview.x, preview.y, minRange, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(preview.x, preview.y, preview.range, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
  }
  ctx.restore();



  // 1. Рисуем бирюзовый круг радиуса действия башни
  ctx.save();
  ctx.beginPath();
  ctx.arc(preview.x, preview.y, preview.range, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 229, 255, 0.08)'; // Очень нежная заливка
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)'; // Неоновый пунктир или тонкая линия
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]); // Пунктирная линия в Sci-Fi стиле
  ctx.stroke();
  ctx.restore();

  // 2. Рисуем полупрозрачный спрайт самой башни
  // 2. Рисуем полупрозрачный спрайт самой башни или дорожного ежа
  ctx.save();
  ctx.translate(preview.x, preview.y);
  ctx.globalAlpha = 0.65;

  if (preview.type === 'hedgehog' || preview.type === 'mine') {
    const itemAsset = preview.type === 'mine' ? assets.mine : assets.hedgehog;
    if (itemAsset?.loaded && itemAsset.img.naturalWidth > 0) {
      ctx.drawImage(
        itemAsset.img,
        -preview.size / 2,
        -preview.size / 2,
        preview.size,
        preview.size
      );
    } else {
      ctx.fillStyle = preview.type === 'mine' ? '#FF5252' : '#FF9800';
      ctx.fillRect(-preview.size / 2, -preview.size / 2, preview.size, preview.size);
    }
  } else {

    const towerAsset = assets.towers?.[preview.type];
    if (towerAsset?.loaded) {
      ctx.drawImage(
        towerAsset.img,
        -preview.size / 2,
        -preview.size / 2,
        preview.size,
        preview.size
      );
    } else {
      ctx.fillStyle = preview.type === 'bomb' ? '#FF9800' : preview.type === 'frost' ? '#00BCD4' : '#1E88E5';
      ctx.fillRect(-preview.size / 2, -preview.size / 2, preview.size, preview.size);
    }
  }
  ctx.restore();


  // 3. Маленькие мобильные интерфейсные кнопки подтверждения ПРЯМО НА КАНВАСЕ рядом с башней
  // Рисуем круги-подложки под кнопки (Зеленый "ОК" справа-вверху, Красный "Х" слева-вверху)
  const btnRadius = 14;
  const btnOffsetY = preview.type === 'airfield' ? -44 : -30;

  // Кнопка подтверждения (Галочка)
  ctx.save();
  ctx.beginPath();
  ctx.arc(preview.x + 30, preview.y + btnOffsetY, btnRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#4CAF50';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✓', preview.x + 30, preview.y + btnOffsetY);
  ctx.restore();

  // Кнопка отмены (Крестик)
  ctx.save();
  ctx.beginPath();
  ctx.arc(preview.x - 30, preview.y + btnOffsetY, btnRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#FF5252';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✕', preview.x - 30, preview.y + btnOffsetY);
  ctx.restore();

};

export const drawDamageTexts = (ctx, damageTexts) => {
  if (!damageTexts) return;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  damageTexts.forEach((txt) => {
    ctx.globalAlpha = Math.max(0, txt.alpha);
    ctx.fillStyle = txt.color;

    if (txt.isAlert) {
      ctx.font = 'bold 13px "Orbitron", Arial';
    } else if (txt.isCrit) {
      ctx.font = 'bold 20px "Montserrat", Arial';
    } else if (txt.isMiss) {
      ctx.font = 'bold 12px "Orbitron", Arial';
    } else {
      ctx.font = '13px "Montserrat", Arial';
    }

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = txt.isAlert || txt.isCrit ? 4 : 3;
    ctx.strokeText(txt.text, txt.x, txt.y);

    ctx.fillText(txt.text, txt.x, txt.y);
  });


  ctx.restore();
};



// --- ОТРИСОВКА ВЫПАВШИХ ПРЕДМЕТОВ (БИО-ЭНЕРГИЯ И БУСТЫ) ---
export const drawDroppedItems = (ctx, droppedItems) => {
  if (!droppedItems) return;

  droppedItems.forEach((item) => {
    ctx.save();

    // Мигание в последнюю секунду перед исчезновением
    let alpha = 1;
    if (item.timer < 60) {
      alpha = Math.sin(Date.now() / 80) * 0.4 + 0.6;
    }
    ctx.globalAlpha = alpha;

    // Лёгкая плавная пульсация масштаба для заметности на дороге
    const pulseScale = 1 + Math.sin(Date.now() / 220 + item.id) * 0.06;
    const iconSize = 30 * pulseScale;

    const itemAsset = assets.items?.[item.boostType];

    if (itemAsset?.loaded && itemAsset.img.naturalWidth > 0) {
      ctx.shadowColor =
        item.boostType === 'gold'
          ? 'rgba(179, 136, 255, 0.85)'
          : item.boostType === 'damage'
            ? 'rgba(255, 152, 0, 0.85)'
            : item.boostType === 'fireRate'
              ? 'rgba(0, 229, 255, 0.85)'
              : 'rgba(118, 255, 3, 0.85)';
      ctx.shadowBlur = 10;

      ctx.drawImage(
        itemAsset.img,
        item.x - iconSize / 2,
        item.y - iconSize / 2,
        iconSize,
        iconSize
      );
    } else {
      // Фолбэк на случай если файл ещё не загружен
      ctx.beginPath();
      ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = item.boostType === 'gold' ? '#B388FF' : '#00E5FF';
      ctx.fill();
    }

    ctx.restore();
  });
};


// --- КИБЕРПАНК СИСТЕМА ОТРИСОВКИ ЧАСТИЦ (ВСПЫШКИ, ГИЛЬЗЫ, ИНОПЛАНЕТНАЯ КРОВЬ) ---
export const drawParticles = (ctx, particles) => {
  if (!particles) return;

  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = p.alpha || 1; // Учитываем плавное затухание

    if (p.type === 'blood') {
      // 1. Отрисовка инопланетной жижи жуков
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;

      // Добавляем неоновый ореол брызгам для Sci-Fi стиля
      ctx.fill();
    }
    else if (p.type === 'shell') {
      // 2. Отрисовка летящих и кувыркающихся пулеметных гильз
      ctx.save();
      ctx.translate(p.x, p.y); // Переносим центр координат в гильзу
      ctx.rotate(p.angle);    // Поворачиваем холст на её текущий угол вращения

      ctx.strokeStyle = '#ffd700'; // Золотой Sci-Fi цвет гильзы
      ctx.lineWidth = 1;           // Сделаем её чуть толще для лучшей видимости
      ctx.lineCap = 'round';

      ctx.beginPath();
      // Рисуем маленькую палочку гильзы длиной 5 пикселей прямо по центру вращения
      ctx.moveTo(-2.5, 0);
      ctx.lineTo(2.5, 0);
      ctx.stroke();

      // Добавим легкий неоновый отблеск горячей гильзе
      ctx.strokeStyle = 'rgba(255, 152, 0, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    else if (p.type === 'flash') {
      // 3. Вспышка дульного пламени в момент выстрела
      // ИСПРАВЛЕНИЕ: Жесткая проверка на валидность чисел (защита от NaN и Infinite)
      if (Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.size) && p.size > 0) {
        ctx.globalCompositeOperation = 'screen'; // Эффект свечения огня

        let gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);

        if (p.bulletType === 'frost') {
          gradient.addColorStop(0, '#ffffff');
          gradient.addColorStop(0.3, 'rgba(0, 229, 255, 0.8)');
          gradient.addColorStop(1, 'rgba(0, 60, 75, 0)');
        } else {
          gradient.addColorStop(0, '#ffffff');
          gradient.addColorStop(0.3, 'rgba(255, 152, 0, 0.8)'); // Оранжевое пламя
          gradient.addColorStop(1, 'rgba(180, 70, 0, 0)');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  });
};


// --- ОТРИСОВКА НЕОНОВЫХ ЛИНИЙ СВЯЗИ И ЗАМЕТНЫХ ЗОН ПОКРЫТИЯ ---
export const drawNetworkLines = (ctx, networkGraph, buildPreview, selectedTowerType = null) => {
  if (!networkGraph) return;

  // 1. Лазерные линии соединений между узлами (оставляем без изменений)
  networkGraph.forEach(node => {
    if (node.parentId) {
      const parent = networkGraph.find(n => n.id === node.parentId);
      if (parent) {
        ctx.save();
        ctx.lineWidth = 4;
        if (node.isActive) {
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
          ctx.shadowColor = '#00E5FF';
        } else {
          ctx.strokeStyle = 'rgba(255, 82, 82, 0.2)';
          ctx.shadowColor = '#FF5252';
        }
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(parent.x, parent.y);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = node.isActive ? '#FFFFFF' : '#FF8A80';
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -Math.floor(Date.now() / 50) % 10;
        ctx.beginPath();
        ctx.moveTo(parent.x, parent.y);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  });

  // 2. Показываем зоны покрытия сразу при выборе башни в магазине ИЛИ при перемещении призрака
  const activeCfg = useGameStore.getState().towerTypes?.[buildPreview?.type || selectedTowerType];
  const showNetworkZones = Boolean(
    activeCfg && !activeCfg.isTactical && !activeCfg.isRocketSilo && !activeCfg.isHedgehog && !activeCfg.isAirfield
  );


  if (showNetworkZones) {
    ctx.save();
    networkGraph.forEach(node => {
      // Показываем зоны только от активных узлов (Базы и запитанных антенн)
      if (node.isActive && (node.id === 'base' || node.isAntenna)) {
        const hasFreeSlots = node.connectedIds.length < node.maxConnections;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.range, 0, Math.PI * 2);

        if (hasFreeSlots) {
          // Свободные слоты есть: яркая бирюзовая зона с четким контуром и легким свечением
          ctx.fillStyle = 'rgba(0, 229, 255, 0.11)';
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
          ctx.shadowColor = 'rgba(0, 229, 255, 0.6)';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 6]); // Крупный четкий пунктир
        } else {
          // Слоты заполнены: заметная янтарно-оранжевая зона
          ctx.fillStyle = 'rgba(255, 152, 0, 0.08)';
          ctx.strokeStyle = 'rgba(255, 152, 0, 0.55)';
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 5]);
        }

        ctx.fill();
        ctx.stroke();
      }
    });
    ctx.restore();
  }
};



// Отрисовка площадки под супероружие + целеуказатель при выборе в магазине
export const drawRocketPad = (ctx, currentLevel, isSiloSelected = false) => {
  const config = LEVELS_CONFIG[currentLevel];
  if (!config || !config.rocketPad) return;

  const pad = { x: config.rocketPad.x + 120, y: config.rocketPad.y };

  const padSize = 70; // Размер картинки площадки в пикселях (можете подстроить под свой спрайт)

  // 1. Отрисовка картинки стройплощадки с неоновой подсветкой как у Базы
  if (assets.rocketPad?.loaded) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 229, 255, 0.85)';
    ctx.shadowBlur = 18;
    ctx.drawImage(
      assets.rocketPad.img,
      pad.x - padSize / 2,
      pad.y - padSize / 2,
      padSize,
      padSize
    );
    ctx.restore();
  }


  // 2. ЯРКИЙ УКАЗАТЕЛЬ И ПУЛЬСАЦИЯ, КОГДА ВЫБРАНА РАКЕТНАЯ ШАХТА В МАГАЗИНЕ
  if (isSiloSelected) {
    ctx.save();

    const pulse = Math.sin(Date.now() / 160); // Плавная синусоида от -1 до 1
    const ringRadius = 36 + pulse * 4;
    const bounceY = pulse * 5; // Амплитуда подпрыгивания стрелки (5 px)

    // Пульсирующее неоновое кольцо вокруг площадки
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#00E5FF';
    ctx.shadowBlur = 14;
    ctx.setLineDash([8, 4]);
    ctx.stroke();

    // Подпрыгивающая стрелка-указатель над площадкой
    const arrowTipY = pad.y - 46 + bounceY;
    const arrowTopY = arrowTipY - 18;

    ctx.setLineDash([]);
    ctx.fillStyle = '#00E5FF';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;

    // Рисуем стрелку вниз (хвостовик + треугольный наконечник)
    ctx.beginPath();
    ctx.moveTo(pad.x - 5, arrowTopY);
    ctx.lineTo(pad.x + 5, arrowTopY);
    ctx.lineTo(pad.x + 5, arrowTipY - 8);
    ctx.lineTo(pad.x + 12, arrowTipY - 8);
    ctx.lineTo(pad.x, arrowTipY);
    ctx.lineTo(pad.x - 12, arrowTipY - 8);
    ctx.lineTo(pad.x - 5, arrowTipY - 8);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    // Подпись над стрелкой
    const padLabel = translate(useGameStore.getState().lang, 'canvas.buildPad');
    ctx.font = 'bold 10px "Orbitron", Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 3;
    ctx.strokeText(padLabel, pad.x, arrowTopY - 4);
    ctx.fillText(padLabel, pad.x, arrowTopY - 4);


    ctx.restore();
  }
};



export const drawFlyingRockets = (ctx, flyingRockets) => {
  if (!flyingRockets) return;

  flyingRockets.forEach(r => {
    ctx.save();
    // Рисуем точку падения (красный мигающий маркер прицела на дороге)
    const pulse = Math.sin(Date.now() / 80) * 4 + 10;
    ctx.strokeStyle = '#FF3D00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(r.targetX, r.targetY, pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Рисуем саму ракету (неоновый треугольник или кружок с огненным шлейфом)
    ctx.translate(r.currentX, r.currentY);

    // Хвост ракеты
    let gradient = ctx.createRadialGradient(0, 0, 1, -5, 0, 12);
    gradient.addColorStop(0, '#FFD700');
    gradient.addColorStop(1, 'rgba(230, 81, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();

    // 👈 ОТРИСОВКА КАРТИНКИ РАКЕТЫ
    if (assets.silo_rocket?.loaded) {
      const size = r.spec === 'nuke' ? 32 : 24; // Ядерная МБР чуть крупнее обычной
      ctx.drawImage(
        assets.silo_rocket.img,
        -size / 2, // Центрируем по оси X
        -size / 2, // Центрируем по оси Y
        size,
        size
      );
    } else {
      // Заглушка, если картинка не загрузилась
      ctx.fillStyle = r.spec === 'nuke' ? '#FF3D00' : '#ECEFF1';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  });
};

export const drawDecorations = (ctx, decorations) => {
  if (!decorations) return;

  decorations.forEach((dec) => {
    const asset = assets.decor?.[dec.type];

    if (asset && asset.loaded && asset.img.naturalWidth > 0) {
      ctx.save();
      ctx.translate(dec.x, dec.y);

      // Рисуем цельное изображение без нарезки
      ctx.drawImage(
        asset.img,
        -dec.size / 2,
        -dec.size / 2,
        dec.size,
        dec.size
      );

      ctx.restore();
    } else {
      // Заглушка, если файл не найден
      ctx.save();
      ctx.fillStyle = 'rgba(150, 150, 150, 0.4)';
      ctx.fillRect(dec.x - dec.size / 2, dec.y - dec.size / 2, dec.size, dec.size);
      ctx.restore();
    }
  });
};

export const drawScorches = (ctx, scorches) => {
  if (!scorches) return;

  scorches.forEach((s) => {
    const asset = assets.scorchCrater;

    if (asset && asset.loaded && asset.img.naturalWidth > 0) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      // Эффект плавного растворения: в последние 5 секунд след начинает плавно таять
      if (s.timer < 300) {
        ctx.globalAlpha = s.timer / 300;
      } else {
        ctx.globalAlpha = 0.9; // Слегка приглушим прозрачность, чтобы сквозь края была видна дорога
      }

      ctx.drawImage(asset.img, -s.size / 2, -s.size / 2, s.size, s.size);
      ctx.restore();
    }
  });
};

export const drawSlimeTrails = (ctx, slimeTrails) => {
  if (!slimeTrails || slimeTrails.length === 0) return;

  ctx.save();
  slimeTrails.forEach((trail) => {
    ctx.globalAlpha = (trail.timer / trail.maxTimer) * 0.5;
    ctx.fillStyle = trail.color;
    ctx.beginPath();
    ctx.arc(trail.x, trail.y, trail.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
};


// --- ОТРИСОВКА МЕРЦАЮЩЕГО БИОПОЛЯ БАЗЫ (КОРРЕКЦИЯ ЦВЕТА И СДВИГА) ---
export const drawBaseShield = (ctx, cakePoint, shieldFlashTimer) => {
  if (!cakePoint) return;

  // Уменьшаем радиус до 95 и двигаем центр вправо (+15 вместо -30), чтобы купол идеально облегал круглую базу
  const shieldRadius = 95;
  const flashFramesMax = 30;

  // ⚡ ШТАТНЫЙ ЦВЕТ: Едва заметное, мягкое бирюзово-голубое свечение в тон иллюминаторам базы
  let alpha = 0.04;
  let shieldColor = '0, 229, 255';

  // 💥 ЦВЕТ ПРИ УДАРЕ: Контрастный неоновый янтарно-красный (противоположный голубому на цветовом круге)
  if (shieldFlashTimer > 0) {
    const flashRatio = shieldFlashTimer / flashFramesMax;
    alpha = 0.04 + flashRatio * 0.5; // Делаем вспышку насыщенной
    shieldColor = '255, 87, 34';    // Точный Sci-Fi янтарно-оранжево-красный оттенок (RGB)
  }

  ctx.save();

  // Смещаем центр полусферы ближе к телу базы (+15 пикселей по X от точки входа)
  const shieldX = cakePoint.x + 15;
  const shieldY = cakePoint.y;

  ctx.beginPath();
  ctx.arc(shieldX, shieldY, shieldRadius, -Math.PI / 2, Math.PI / 2, true);

  // 1. Объемный внутренний градиент
  let gradient = ctx.createRadialGradient(
    shieldX, shieldY, 10,
    shieldX, shieldY, shieldRadius
  );
  gradient.addColorStop(0, `rgba(${shieldColor}, 0)`);
  gradient.addColorStop(0.75, `rgba(${shieldColor}, ${alpha * 0.25})`);
  gradient.addColorStop(1, `rgba(${shieldColor}, ${alpha})`);

  ctx.fillStyle = gradient;
  ctx.fill();

  // 2. Внешняя силовая кромка поля с неоновым отсветом
  ctx.strokeStyle = `rgba(${shieldColor}, ${alpha * 1.6})`;
  ctx.lineWidth = shieldFlashTimer > 0 ? 3.5 : 1.2;
  ctx.shadowColor = `rgba(${shieldColor}, 1)`;
  ctx.shadowBlur = shieldFlashTimer > 0 ? 16 : 3;
  ctx.stroke();

  ctx.shadowBlur = 0; // Сброс тени для оптимизации сетки

  // 3. Энергетическая векторная сетка
  ctx.strokeStyle = `rgba(${shieldColor}, ${alpha * 0.35})`;
  ctx.lineWidth = 1;

  // Концентрические дуги силового поля
  for (let r = 25; r < shieldRadius; r += 22) {
    ctx.beginPath();
    ctx.arc(shieldX, shieldY, r, -Math.PI / 2, Math.PI / 2, true);
    ctx.stroke();
  }

  // Разомкнутые силовые лучи
  const rayCount = 8;
  for (let i = 0; i <= rayCount; i++) {
    const angle = -Math.PI / 2 + (Math.PI / rayCount) * i;
    const startX = shieldX;
    const startY = shieldY;
    const endX = startX + Math.cos(angle) * shieldRadius;
    const endY = startY + Math.sin(angle) * shieldRadius;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }

  ctx.restore();
};

// --- ОТРИСОВКА ИНДИКАТОРОВ ПОДКЛЮЧЕНИЙ С ВЕКТОРНЫМ ЗНАЧКОМ WI-FI ---
export const drawNetworkConnectionsHud = (ctx, networkGraph) => {
  if (!networkGraph || networkGraph.length === 0) return;

  networkGraph.forEach((node) => {
    // Нас интересуют только База и Модули связи (антенны)
    const isBase = node.id === 'base';
    if (!isBase && !node.isAntenna) return;

    ctx.save();

    // Смещаем координаты НАВЕРХ (выше макушек построек)
    // База высокая (150px), поэтому поднимаем маркер на -85px. Антенны — на -35px.
    const x = isBase ? node.x - 15 : node.x;
    const y = isBase ? node.y - 85 : node.y - 35;

    const currentConnections = node.connectedIds ? node.connectedIds.length : 0;
    const maxConnections = node.maxConnections || 3;
    const isFull = currentConnections >= maxConnections;

    // Бирюзовый неон по умолчанию, оранжевый — если все слоты заняты
    const hudColor = isFull ? '#FF9800' : '#00e5ff';

    // Черная обводка для лазерной четкости элементов на любом фоне
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;

    // ====================================================
    // 📶 ЧАСТЬ 1: РИСУЕМ КАСТOМНЫЙ ВЕКТОРНЫЙ ЗНАЧОК WI-FI
    // ====================================================
    // Сдвигаем центр рисования иконки чуть левее от центра текста
    const iconX = x - 14;
    const iconY = y + 2; // Небольшая балансировка по вертикали

    // Включаем сглаживание линий и круглые наконечники
    ctx.lineCap = 'round';

    // 1. Отрисовка центральной точки-передатчика
    ctx.beginPath();
    ctx.arc(iconX, iconY, 1.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hudColor;
    ctx.fill();

    // 2. Отрисовка трёх концентрических дуг (волн сигнала)
    // Рисуем дуги сверху вниз: от угла -135 градусов (-Math.PI * 0.75) до -45 градусов (-Math.PI * 0.25)
    const angleStart = -Math.PI * 0.75;
    const angleEnd = -Math.PI * 0.25;

    // Радиусы для 3-х волн сигнала
    const radii = [4.5, 8, 11.5];

    radii.forEach((r) => {
      ctx.beginPath();
      ctx.arc(iconX, iconY, r, angleStart, angleEnd, false);

      // Сначала делаем черную подложку-обводку
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Накладываем цветной неоновый слой
      ctx.strokeStyle = hudColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // ====================================================
    // 📊 ЧАСТЬ 2: ВЫВОДИМ ЦИФРОВОЙ СЧЕТЧИК (например, 1/3)
    // ====================================================
    ctx.font = 'bold 10px "Orbitron", Arial';
    ctx.textAlign = 'left'; // Выравнивание по левому краю, так как иконка стоит слева
    ctx.textBaseline = 'middle';

    const textX = x + 2; // Сдвигаем цифры вправо, чтобы они не наезжали на иконку
    const labelText = `${currentConnections}/${maxConnections}`;

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.strokeText(labelText, textX, y);

    ctx.fillStyle = hudColor;
    ctx.fillText(labelText, textX, y);

    ctx.restore();
  });
};

// --- ОТРИСОВКА ТАКТИЧЕСКОГО ПРИЦЕЛА ДЛЯ РАКЕТНОЙ ШАХТЫ ---
// --- ОТРИСОВКА ТАКТИЧЕСКОГО ПРИЦЕЛА И ПЛАШКИ НАВЕДЕНИЯ ДЛЯ РАКЕТНОЙ ШАХТЫ ---
export const drawRocketAim = (ctx, aimPos, isValidTarget, blastRadius = 65) => {
  ctx.save();

  // 1. ВЕРХНЯЯ ТАКТИЧЕСКАЯ ПЛАШКА-ПОДСКАЗКА (видна и на ПК, и на мобильных)
  const bannerW = 340;
  const bannerH = 28;
  const bannerX = (920 - bannerW) / 2;
  const bannerY = 62; // Сразу под верхним HUD

  const pulseAlpha = 0.75 + Math.sin(Date.now() / 180) * 0.25;

  ctx.fillStyle = 'rgba(6, 14, 24, 0.92)';
  ctx.fillRect(bannerX, bannerY, bannerW, bannerH);

  ctx.strokeStyle = `rgba(0, 229, 255, ${pulseAlpha})`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bannerX, bannerY, bannerW, bannerH);

  const lang = useGameStore.getState().lang;
  ctx.font = 'bold 11px "Orbitron", Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#00E5FF';
  ctx.fillText(translate(lang, 'canvas.aimBanner'), 460, bannerY + bannerH / 2);



  // 2. САМ ПРИЦЕЛ ПОД КУРСОРОМ (рисуется на ПК при движении мыши)
  if (aimPos) {
    const { x, y } = aimPos;
    const color = isValidTarget ? '#00E5FF' : '#FF5252';
    const fillBg = isValidTarget ? 'rgba(0, 229, 255, 0.12)' : 'rgba(255, 82, 82, 0.14)';

    ctx.translate(x, y);

    // Зона будущего поражения (радиус взрыва)
    ctx.beginPath();
    ctx.arc(0, 0, blastRadius, 0, Math.PI * 2);
    ctx.fillStyle = fillBg;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Вращающееся внутреннее кольцо прицела
    const rot = (Date.now() / 600) % (Math.PI * 2);
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(24, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Перекрестие или знак запрета в центре
    if (isValidTarget) {
      ctx.fillStyle = '#FF3D00';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, -12);
      ctx.lineTo(12, 12);
      ctx.strokeStyle = '#FF5252';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Подпись под прицелом
    ctx.font = 'bold 10px "Orbitron", Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000000';
    const label = isValidTarget
      ? translate(lang, 'canvas.strikeAllowed')
      : translate(lang, 'canvas.onlyOnRoad');
    ctx.strokeText(label, 0, 28);
    ctx.fillStyle = color;
    ctx.fillText(label, 0, 28);

  }

  ctx.restore();
};

// --- ПОДСВЕТКА ДОСТУПНЫХ ПОСАДОЧНЫХ ЗОН ВДОЛЬ ДОРОГИ И НА ВНЕШНИХ ИЗГИБАХ ---
export const drawBuildZones = (ctx, roadPaths, networkGraph, towers, selectedTowerType, buildPreview) => {
  const activeType = buildPreview?.type || selectedTowerType;
  if (!activeType || activeType === 'silo' || activeType === 'hedgehog' || activeType === 'mine' || !roadPaths || !networkGraph) return;



  const availableNodes = networkGraph.filter(
    (node) => node.isActive && (node.id === 'base' || node.isAntenna) && node.connectedIds.length < node.maxConnections
  );
  if (availableNodes.length === 0) return;

  const firstPath = roadPaths || [];
  const cakePoint = firstPath[firstPath.length - 1] || { x: 920, y: 270 };
  const targetOffset = 53;
  const step = 12;

  const validSpots = [];

  // Общая проверка точки на доступность для строительства
  const tryAddSpot = (sx, sy, angle) => {
    if (sx < 28 || sx > 892 || sy < 28 || sy > 572) return;


    const inNetwork = availableNodes.some(
      (n) => Math.hypot(sx - n.x, sy - n.y) <= n.range
    );
    if (!inNetwork) return;

    if (
      sx >= cakePoint.x - 85 &&
      sy >= cakePoint.y - 85 &&
      sy <= cakePoint.y + 85
    ) {
      return;
    }

    for (let checkPath of roadPaths) {
      for (let j = 0; j < checkPath.length - 1; j++) {
        const cp1 = checkPath[j];
        const cp2 = checkPath[j + 1];
        const cA = sx - cp1.x;
        const cB = sy - cp1.y;
        const cC = cp2.x - cp1.x;
        const cD = cp2.y - cp1.y;
        const lenSq = cC * cC + cD * cD;
        const param = lenSq !== 0 ? Math.max(0, Math.min(1, (cA * cC + cB * cD) / lenSq)) : 0;
        const cx = cp1.x + param * cC;
        const cy = cp1.y + param * cD;
        if (Math.hypot(sx - cx, sy - cy) < 40) return;
      }
    }

    const nearTower = (towers || []).some(
      (t) => Math.hypot(sx - t.x, sy - t.y) < 53
    );
    if (nearTower) return;

    validSpots.push({ x: sx, y: sy, angle });
  };

  roadPaths.forEach((path) => {
    // 1. Прямые участки вдоль обеих обочин
    for (let i = 0; i < path.length - 1; i++) {
      const p1 = path[i];
      const p2 = path[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const segLen = Math.sqrt(dx * dx + dy * dy);
      if (segLen === 0) continue;

      const ux = dx / segLen;
      const uy = dy / segLen;
      const nx = -uy;
      const ny = ux;

      for (let d = 6; d <= segLen - 6; d += step) {
        const rx = p1.x + ux * d;
        const ry = p1.y + uy * d;
        const segAngle = Math.atan2(uy, ux);

        tryAddSpot(rx + nx * targetOffset, ry + ny * targetOffset, segAngle);
        tryAddSpot(rx - nx * targetOffset, ry - ny * targetOffset, segAngle);
      }
    }

    // 2. Внешние изгибы (дуга радиусом 53 px вокруг каждой точки поворота)
    for (let i = 1; i < path.length - 1; i++) {
      const corner = path[i];
      const arcSteps = 16;
      for (let k = 0; k < arcSteps; k++) {
        const theta = (k / arcSteps) * Math.PI * 2;
        const sx = corner.x + Math.cos(theta) * targetOffset;
        const sy = corner.y + Math.sin(theta) * targetOffset;
        // Касательный угол к дуге поворота
        tryAddSpot(sx, sy, theta + Math.PI / 2);
      }
    }
  });

  if (validSpots.length === 0) return;

  const pulse = 0.72 + Math.sin(Date.now() / 220) * 0.28;

  ctx.save();

  validSpots.forEach((spot) => {
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(spot.angle);
    ctx.fillStyle = `rgba(0, 229, 255, ${0.14 * pulse})`;
    ctx.fillRect(-8, -11, 16, 22);
    ctx.restore();
  });

  validSpots.forEach((spot) => {
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(spot.angle);
    ctx.fillStyle = `rgba(0, 229, 255, ${0.55 * pulse})`;
    ctx.fillRect(-3, -1.5, 6, 3);
    ctx.restore();
  });

  ctx.restore();
};


export const drawHedgehogs = (ctx, hedgehogs) => {
  if (!hedgehogs || hedgehogs.length === 0) return;

  hedgehogs.forEach((h) => {
    ctx.save();

    // Тень под ежом
    ctx.beginPath();
    ctx.arc(h.x + 1, h.y + 2, h.size * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();

    // Сам спрайт ежа
    if (assets.hedgehog?.loaded && assets.hedgehog.img.naturalWidth > 0) {
      ctx.drawImage(
        assets.hedgehog.img,
        h.x - h.size / 2,
        h.y - h.size / 2,
        h.size,
        h.size
      );
    } else {
      ctx.strokeStyle = '#FF9800';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(h.x - 16, h.y - 16);
      ctx.lineTo(h.x + 16, h.y + 16);
      ctx.moveTo(h.x + 16, h.y - 16);
      ctx.lineTo(h.x - 16, h.y + 16);
      ctx.stroke();
    }

    // Полоска прочности (ресурса касаний) над ежом
    const barW = 36;
    const barH = 4;
    const barX = h.x - barW / 2;
    const barY = h.y - h.size / 2 - 8;
    const ratio = Math.max(0, Math.min(1, h.hp / h.maxHp));

    ctx.fillStyle = 'rgba(4, 10, 18, 0.85)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);

    ctx.fillStyle = ratio > 0.5 ? '#00E5FF' : ratio > 0.25 ? '#FF9800' : '#FF5252';
    ctx.fillRect(barX, barY, barW * ratio, barH);

    ctx.restore();
  });
};


// --- ОТРИСОВКА ПОСАДОЧНОЙ ПЛОЩАДКИ ШТУРМОВИКА ---
export const drawNapalmPad = (ctx, currentLevel, isAirfieldSelected = false) => {
  const config = LEVELS_CONFIG[currentLevel];
  if (!config || !config.napalmPad) return;

  const pad = { x: config.napalmPad.x + 120, y: config.napalmPad.y };
  const padSize = 72;

  if (assets.napalmPad?.loaded) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 229, 255, 0.85)';
    ctx.shadowBlur = 18;
    ctx.drawImage(
      assets.napalmPad.img,
      pad.x - padSize / 2,
      pad.y - padSize / 2,
      padSize,
      padSize
    );
    ctx.restore();
  }


  if (isAirfieldSelected) {
    ctx.save();
    const pulse = Math.sin(Date.now() / 160);
    const ringRadius = 38 + pulse * 4;
    const bounceY = pulse * 5;

    ctx.beginPath();
    ctx.arc(pad.x, pad.y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 152, 0, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#FF9800';
    ctx.shadowBlur = 14;
    ctx.setLineDash([8, 4]);
    ctx.stroke();

    const arrowTipY = pad.y - 46 + bounceY;
    const arrowTopY = arrowTipY - 18;

    ctx.setLineDash([]);
    ctx.fillStyle = '#FF9800';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(pad.x - 5, arrowTopY);
    ctx.lineTo(pad.x + 5, arrowTopY);
    ctx.lineTo(pad.x + 5, arrowTipY - 8);
    ctx.lineTo(pad.x + 12, arrowTipY - 8);
    ctx.lineTo(pad.x, arrowTipY);
    ctx.lineTo(pad.x - 12, arrowTipY - 8);
    ctx.lineTo(pad.x - 5, arrowTipY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const airPadLabel = translate(useGameStore.getState().lang, 'canvas.airfieldPad');
    ctx.font = 'bold 10px "Orbitron", Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 3;
    ctx.strokeText(airPadLabel, pad.x, arrowTopY - 4);
    ctx.fillText(airPadLabel, pad.x, arrowTopY - 4);
    ctx.restore();
  }
};

// --- ОТРИСОВКА ГОРЯЩИХ КВАДРАТОВ НАПАЛМА (ХАОТИЧНЫЕ МИНИ-ОЧАГИ) ---
export const drawNapalmZones = (ctx, napalmZones) => {
  if (!napalmZones || napalmZones.length === 0) return;

  const fireAsset = assets.explosions?.napalm_fire;
  const nowTick = Math.floor(Date.now() / 16);

  napalmZones.forEach((zone) => {
    ctx.save();
    const fadeOut = zone.timer < 90 ? zone.timer / 90 : 1;

    // Лёгкая тлеющая подложка квадрата 60x60
    ctx.fillStyle = `rgba(255, 87, 34, ${0.18 * fadeOut})`;
    ctx.fillRect(zone.x - zone.size / 2, zone.y - zone.size / 2, zone.size, zone.size);

    // Хаотичные мини-спрайты пламени (плавно горят, затухают и снова разгораются)
    (zone.subFires || []).forEach((sf) => {
      const cycle = (nowTick + sf.cycleOffset) % 135; // Плавный цикл ~2.25 сек
      // Первые 90 кадров очаг плавно горит, затем на 45 кадров тухнет и вспыхивает снова
      if (cycle > 90) return;

      const lifeRatio = cycle / 90;
      const localAlpha = Math.sin(lifeRatio * Math.PI) * fadeOut;
      if (localAlpha <= 0.05) return;


      const fx = zone.x + sf.ox;
      const fy = zone.y + sf.oy;

      ctx.save();
      ctx.globalAlpha = Math.min(1, localAlpha * 1.15);

      if (fireAsset?.loaded && fireAsset.img.naturalWidth > 0) {
        const cols = 4;
        const rows = 2;
        const frameW = fireAsset.img.naturalWidth / cols;
        const frameH = fireAsset.img.naturalHeight / rows;
        const frameIdx = (Math.floor(cycle / sf.animSpeed) + sf.frameOffset) % 8;
        const col = frameIdx % cols;
        const row = Math.floor(frameIdx / cols);

        ctx.drawImage(
          fireAsset.img,
          col * frameW,
          row * frameH,
          frameW,
          frameH,
          fx - sf.size / 2,
          fy - sf.size / 2,
          sf.size,
          sf.size
        );
      } else {
        ctx.fillStyle = 'rgba(255, 111, 0, 0.85)';
        ctx.beginPath();
        ctx.arc(fx, fy, sf.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.restore();
  });
};

// --- ОТРИСОВКА ЛЕТЯЩЕГО ШТУРМОВИКА ---
export const drawNapalmStrikes = (ctx, napalmStrikes) => {
  if (!napalmStrikes || napalmStrikes.length === 0) return;

  const planeAsset = assets.towers?.airfield;

  napalmStrikes.forEach((s) => {
    ctx.save();

    // Тень самолёта на земле (смещается в зависимости от высоты/масштаба)
    const altitudeOffset = ((s.scale || 1) - 1) * 90;
    ctx.save();
    ctx.translate(s.x + altitudeOffset, s.y + altitudeOffset + 10);
    ctx.rotate(s.angle);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Сам штурмовик
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    const drawSize = 68 * (s.scale || 1);

    if (planeAsset?.loaded && planeAsset.img.naturalWidth > 0) {
      ctx.drawImage(planeAsset.img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    } else {
      ctx.fillStyle = '#ECEFF1';
      ctx.beginPath();
      ctx.moveTo(25, 0);
      ctx.lineTo(-20, -18);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-20, 18);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  });
};

// --- ОТРИСОВКА УСТАНОВЛЕННЫХ ПРОТИВОТАНКОВЫХ МИН (1 И 2) ---
export const drawActiveMines = (ctx, activeMines) => {
  if (!activeMines || activeMines.length === 0) return;

  activeMines.forEach((mine) => {
    ctx.save();

    // Пунктирный контур зоны поражения
    ctx.beginPath();
    ctx.arc(mine.x, mine.y, mine.blastRadius || 75, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 82, 82, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 82, 82, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Тень
    ctx.beginPath();
    ctx.arc(mine.x + 1, mine.y + 2, mine.size * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fill();

    // Спрайт мины
    if (assets.mine?.loaded && assets.mine.img.naturalWidth > 0) {
      ctx.drawImage(
        assets.mine.img,
        mine.x - mine.size / 2,
        mine.y - mine.size / 2,
        mine.size,
        mine.size
      );
    } else {
      ctx.fillStyle = '#37474F';
      ctx.beginPath();
      ctx.arc(mine.x, mine.y, mine.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Номер мины (1 или 2) прямо в центре на фоне красного маячка
    const pulse = 0.65 + Math.sin(Date.now() / 150) * 0.35;
    ctx.beginPath();
    ctx.arc(mine.x, mine.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(183, 28, 28, ${pulse})`;
    ctx.shadowColor = '#FF1744';
    ctx.shadowBlur = 8;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.font = 'bold 10px "Orbitron", Arial';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(mine.slot || 1), mine.x, mine.y + 0.5);

    ctx.restore();
  });
};

// --- ГЕОМЕТРИЯ КНОПКИ ПОДРЫВА (КРУГ ДЛЯ 1 МИНЫ, ОВАЛ 1|2 ДЛЯ 2 МИН) ---
export const getMineDetonateBtnBounds = (cakePoint, activeMines = []) => {
  if (!cakePoint || !activeMines || activeMines.length === 0) return null;

  const isDual = activeMines.length >= 2;
  const width = isDual ? 86 : 48;
  const height = isDual ? 42 : 48;
  // Прижимаем вплотную к правому краю холста (920 px)
  const rightEdge = cakePoint.x - 8;
  const x = rightEdge - width;
  const cy = cakePoint.y + 108;
  const y = cy - height / 2;

  return { x, y, width, height, cx: x + width / 2, cy, isDual };
};

export const drawMineDetonateButton = (ctx, activeMines, cakePoint) => {
  if (!activeMines || activeMines.length === 0 || !cakePoint) return;

  const btn = getMineDetonateBtnBounds(cakePoint, activeMines);
  if (!btn) return;

  const { x, y, width, height, cx, cy, isDual } = btn;
  const r = height / 2;
  const pulse = 0.75 + Math.sin(Date.now() / 160) * 0.25;

  ctx.save();

  // Внешнее пульсирующее свечение по контуру капсулы/круга
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, width + 6, height + 6, r + 3);
  ctx.strokeStyle = `rgba(255, 82, 82, ${0.45 * pulse})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Тёмный металлический корпус
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y - 1.5, width + 3, height + 3, r + 1.5);
  ctx.fillStyle = '#121820';
  ctx.fill();

  // Объёмный красный градиент
  const grad = ctx.createLinearGradient(x, y, x, y + height);
  grad.addColorStop(0, '#FF5252');
  grad.addColorStop(0.45, '#D50000');
  grad.addColorStop(1, '#7F0000');

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, r);
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(255, 23, 68, 0.85)';
  ctx.shadowBlur = 14 * pulse;
  ctx.fill();

  ctx.shadowBlur = 0;

  if (isDual) {
    // Вертикальная разделительная перегородка по центру овала
    ctx.beginPath();
    ctx.moveTo(cx, y + 4);
    ctx.lineTo(cx, y + height - 4);
    ctx.strokeStyle = 'rgba(18, 24, 32, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 1.5, y + 5);
    ctx.lineTo(cx + 1.5, y + height - 5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Подписи «1» в левой половине и «2» в правой
    ctx.font = 'bold 14px "Orbitron", Arial';
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const leftCenterX = x + width * 0.25;
    const rightCenterX = x + width * 0.75;

    ctx.strokeText('1', leftCenterX, cy + 0.5);
    ctx.fillText('1', leftCenterX, cy + 0.5);

    ctx.strokeText('2', rightCenterX, cy + 0.5);
    ctx.fillText('2', rightCenterX, cy + 0.5);
  } else {
    // Одна мина: круглая кнопка с надписью «ВЗРЫВ»
    const blastLabel = translate(useGameStore.getState().lang, 'canvas.detonateBtn');
    ctx.font = 'bold 8px "Orbitron", Arial';
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(blastLabel, cx, cy + 0.5);
    ctx.fillText(blastLabel, cx, cy + 0.5);

  }

  ctx.restore();
};






