// src/i18n/en.js (Part 1 of 3)
export const en = {
  // --- START SCREEN & SYSTEM ---
  start: {
    badge: 'TACTICAL SECTOR DEFENSE',
    title: 'Star Swarm',
    loading: 'SYNCHRONIZING SYSTEMS...',
    play: 'Play',
    continue: 'Continue (Lvl {level})',
    newGame: 'New Game',
    resetBadge: 'WARNING // DATA WIPE',
    resetTitle: 'START A NEW GAME?',
    resetDesc: 'Current level progress will be reset, and the campaign will restart from Sector 1.',
    resetYes: 'YES, RESET',
    resetNo: 'CANCEL',
    resetting: 'RESETTING...'
  },

  rotate: {
    badge: 'OPTIMAL VIEW MODE',
    title: 'ROTATE YOUR DEVICE',
    desc: 'Rotate your smartphone to landscape mode for tactical defense control'
  },

  // --- TOP HUD & RADAR ---
  hud: {
    wave: 'WAVE:',
    enemies: 'ENEMIES',
    enemiesTooltip: 'Show enemies in current wave',
    beforeWave: 'NEXT WAVE:',
    sec: 'sec',
    base: 'BASE:',
    pause: 'Pause',
    resume: 'Resume game',
    restart: 'Restart',
    intelHeader: 'CURRENT WAVE INTEL',
    hp: 'HP:',
    evasion: 'EVASION:',
    resetSectorBadge: 'SECTOR RESET',
    resetSectorTitle: 'RESTART MISSION?',
    resetYes: 'YES, RESET',
    resetNo: 'CANCEL'
  },

  // --- SIDEBAR (SHOP & WAVE STATUS) ---
  sidebar: {
    header: 'SUPPLY CENTER',
    bioEnergy: 'BIO-ENERGY',
    boostDamageTip: 'Damage Boosters',
    boostFireRateTip: 'Fire Rate Boosters',
    boostRangeTip: 'Range Boosters',
    tabWeapons: 'WEAPONS',
    tabNetwork: 'COMMS',
    tabRockets: 'SUPPORT',
    catWeapons: 'Available Weapons:',
    catNetwork: 'Relay Modules:',
    catRockets: 'Tactical & Superweapons:',
    limitTooltip: 'Available builds: {rem} of {max}',
    restartBtn: 'Restart',
    levelTitle: 'LEVEL {level}',
    sectorCleared: 'Sector Cleared',
    waveActive: 'Wave Active: {wave}',
    nextWave: 'Next Wave: {wave}',
    btnWait: 'Standby...',
    btnWaveActive: 'Wave Active...',
    btnToBattle: 'TO BATTLE!',
    hintSilo: 'ℹ️ Confirm placement (✓) on the highlighted launch pad!',
    hintAirfield: 'ℹ️ Confirm deployment (✓) on the highlighted airstrip!',
    hintMine: 'ℹ️ Click on the road and confirm (✓). Detonate manually via the button near the Base!',
    hintHedgehog: 'ℹ️ Click on the road and confirm (✓) to slow enemies by 40%!',
    hintDefault: 'ℹ️ Click along the road (away from other turrets) to deploy a weapon or relay!'
  },

  // --- TOWER CONTROLS (UPGRADE / SELL / BOOSTS) ---
  controls: {
    header: 'Module Control:',
    closeTooltip: 'Close and return to shop',
    modification: 'Modification:',
    damageExplosion: 'Blast Damage:',
    unit: 'pts',
    coverageRadius: 'Coverage:',
    wholeMap: 'Entire Map 🌍',
    systemStatus: 'System Status:',
    readyForBattle: 'READY TO FIRE',
    charging: 'CHARGING...',
    reload: 'Reload:',
    launchMissile: 'LAUNCH MISSILE',
    fireDamage: 'Burn Damage:',
    dps: 'dps',
    duration: 'Duration:',
    squaresShort: 'tiles',
    aircraftStatus: 'Aircraft Status:',
    onMission: 'ON MISSION...',
    readyForTakeoff: 'READY FOR TAKEOFF',
    refueling: 'REFUELING...',
    preparation: 'Prep Time:',
    napalmAirstrike: 'NAPALM AIRSTRIKE',
    damage: 'Damage:',
    critChance: 'Crit Chance:',
    critDamage: 'Crit Damage:',
    distance: 'Range:',
    fireRateLabel: 'FIRE RATE:',
    doubled: 'DOUBLED',
    signalRadius: 'Signal Range:',
    maxConnections: 'Max Links:',
    activateBoost: 'Activate Booster:',
    boostDamage: 'DAMAGE (D)',
    boostFireRate: 'SPEED (F)',
    boostRange: 'RANGE (R)',
    chooseSpec: 'CHOOSE SPECIALIZATION ({cost}):',
    upgrading: 'UPGRADING...',
    maxModification: 'MAX MODIFICATION',
    upgrade: 'UPGRADE',
    dismantle: 'DISMANTLE'
  },

  // --- MODALS (SUPPLY DROP, EMERGENCY STRIKE, GAME OVER, VICTORY) ---
  modals: {
    capsuleTitle: 'CAPSULE 0{num}',
    capsuleHint: 'CLICK TO OPEN',
    capsuleObtained: 'CLAIMED',
    capsuleMissed: 'IN OTHER CAPSULE',
    claimAndStart: 'CLAIM & START DEFENSE',
    next: 'CONTINUE',
    nextArrow: 'NEXT ➔',
    skip: 'SKIP',
    toDefense: 'TO DEFENSE ➔',
    startNewGame: 'START NEW GAME',

    sectorClearedBadge: 'SECTOR {level} CLEARED',
    levelPassedTitle: 'LEVEL COMPLETED',
    hqReportBadge: 'HQ REPORT',

    emergencyBadge: 'ALERT // PERIMETER BREACH IMMINENT',
    emergencyTitle: 'ENEMY AT THE GATES!',
    emergencyDesc: 'Orbital Command is ready to launch an emergency missile strike from the Base turret onto the nearest swarm cluster.',
    strikeDamage: 'STRIKE DAMAGE:',
    radius: 'RADIUS:',
    loadingStream: 'LOADING STREAM...',
    watchAdStrike: '▶ WATCH AD & LAUNCH STRIKE',
    decline: 'DECLINE',

    gameOverSub: 'DEFENSE PERIMETER BREACHED',
    gameOverBadge: 'EMERGENCY COMMS // BASE LOST',
    killedStatsHeader: 'ELIMINATED TARGETS REPORT',
    reviveWaveBtn: '▶ RESTORE WAVE {wave} ({watched}/{req} ADS)',
    restartDefenseBtn: 'RESTART DEFENSE (FROM WAVE 1)'
  },
  // --- TOWER NAMES & SPECIALIZATIONS ---
  towers: {
    gun: {
      name: 'Machine Gun',
      specApName: 'Machine Gun (AP)',
      specApTitle: 'ARMOR-PIERCING',
      specApDesc: 'Pierces Juggernauts (+30% damage)',
      specFireName: 'Machine Gun (Flurry)',
      specFireTitle: 'RAPID BARRAGE',
      specFireDesc: 'Fire rate +50%, damage +20%'
    },
    bomb: {
      name: 'Grenade Launcher',
      specAoeName: 'Launcher (AOE)',
      specAoeTitle: 'AOE BLAST',
      specAoeDesc: 'Explosion radius +60%',
      specHeavyName: 'Launcher (Sigma)',
      specHeavyTitle: 'SINGLE TARGET',
      specHeavyDesc: 'Direct hit damage x2.2'
    },
    frost: {
      name: 'Cryo Cannon',
      specAoeName: 'Cryo-Blaster',
      specAoeTitle: 'CRYO-BLAST',
      specAoeDesc: '25% chance for AOE freeze',
      specPermaName: 'Permafrost X',
      specPermaTitle: 'PERMAFROST',
      specPermaDesc: 'Slow duration +80%'
    },
    silo: {
      name: 'Missile Silo',
      specNukeName: 'ICBM "Nuclear Strike"',
      specNukeTitle: 'NUCLEAR STRIKE',
      specNukeDesc: 'Blast damage +50%',
      specGradName: 'MLRS "Hailstorm"',
      specGradTitle: 'HAILSTORM',
      specGradDesc: 'Blast radius +33%'
    },
    mlrs: {
      name: 'MLRS',
      specAoeName: 'MLRS (AOE Barrage)',
      specAoeTitle: 'AOE BARRAGE',
      specAoeDesc: 'Rocket blast radius +60%',
      specHeavyName: 'MLRS (Armor-Piercing)',
      specHeavyTitle: 'HEAVY WARHEADS',
      specHeavyDesc: 'Each rocket damage x2.2'
    },
    hedgehog: {
      name: 'Energy Barrier'
    },
    airfield: {
      name: 'Napalm',
      specInfernoName: 'Striker "Inferno"',
      specInfernoTitle: 'INFERNO',
      specInfernoDesc: '650 dps (28s) + 30% enemy slow',
      specCarpetName: 'Striker "Carpet"',
      specCarpetTitle: 'CARPET BOMBING',
      specCarpetDesc: '450 dps (25s) across 4 road tiles'
    },
    mine: {
      name: 'AT Mine'
    },
    an3: { name: 'RL-3' },
    an4: { name: 'RL-4' },
    an5: { name: 'RL-5' }
  },

  // --- NEW WEAPON UNLOCK CARDS (LEVELS 2-6) ---
  unlocks: {
    2: {
      name: 'MISSILE SILO',
      badge: 'NEW SUPERWEAPON UNLOCKED',
      stats: [
        { label: 'COST', value: '500 PTS' },
        { label: 'RANGE', value: 'ENTIRE MAP' },
        { label: 'STRIKE TYPE', value: 'PRECISION SALVO' }
      ],
      description: 'Stationary missile launcher. Built on a dedicated launch pad and lets you call down manual missile strikes anywhere on the road.'
    },
    3: {
      name: 'COMBAT MLRS',
      badge: 'NEW ARTILLERY SYSTEM',
      stats: [
        { label: 'COST', value: '450 PTS' },
        { label: 'FIRE ZONE', value: '300 – 400 PX' },
        { label: 'SALVO', value: '5 ROCKETS' }
      ],
      description: 'Long-range rocket artillery. Cannot fire at close range (300m dead zone), but blankets the road with a cascade of 5 rockets.'
    },
    4: {
      name: 'ENERGY BARRIER',
      badge: 'NEW TACTICAL OBSTACLE',
      stats: [
        { label: 'COST', value: '250 PTS' },
        { label: 'SLOW EFFECT', value: '-40% SPEED' },
        { label: 'LIMIT / DURABILITY', value: 'UP TO 3 (~20 ENEMIES)' }
      ],
      description: 'Heavy roadblock. Placed anywhere on the road without needing a network link and slows enemies by 40%. Can be rebuilt once destroyed.'
    },
    5: {
      name: 'ATTACK STRIKER',
      badge: 'NEW AIR SUPPORT',
      stats: [
        { label: 'COST', value: '650 PTS' },
        { label: 'BURN ZONE', value: '2 ROAD TILES' },
        { label: 'BURN DURATION', value: '20 SEC (200 DPS)' }
      ],
      description: 'Tactical napalm aircraft. Launches from the airstrip and engulfs the target tile and the adjacent road segment in a wall of fire.'
    },
    6: {
      name: 'ANTI-TANK MINE',
      badge: 'NEW TACTICAL ORDNANCE',
      stats: [
        { label: 'COST', value: '500 PTS' },
        { label: 'BLAST DAMAGE', value: '6000 PTS' },
        { label: 'LIMIT', value: '2 PER WAVE' }
      ],
      description: 'High-explosive charge. Placed directly on the road (up to 2 per wave). Detonated manually via the Base button by slots 1 and 2.'
    }
  },

  // --- ORBITAL CAPSULES (SUPPLY DROP) ---
  loot: {
    rarityCommon: 'STANDARD CARGO',
    rarityRare: 'RARE CONTRACT',
    rarityLegendary: 'SUPPLY JACKPOT',
    gold_100: { title: '+100 BIO-ENERGY', desc: 'Extra sector energy reserve' },
    boosts_df: { title: 'BOOSTER PACK', desc: '+1 Damage and +1 Fire Rate' },
    base_hp_20: { title: '+20 BASE INTEGRITY', desc: 'Energy dome reinforcement' },
    limit_gun: { title: '+1 MACHINE GUN & BOOSTS', desc: '+1 Machine Gun limit, +1 Damage & +1 Speed' },
    limit_frost: { title: '+1 CRYO CANNON & BOOSTS', desc: '+1 Cryo limit, +1 Range & +1 Speed' },
    gold_200: { title: '+200 BIO-ENERGY & BOOSTS', desc: 'Large energy charge + Damage & Range' },
    boosts_all: { title: 'TRIPLE AMMO SUPPLY', desc: '+2 boosters of every type' },
    limit_bomb_gold: { title: '+1 LAUNCHER, +100 ENERGY & BOOSTS', desc: 'Extra Launcher, 100 energy & all 3 boosts' },
    gold_350: { title: '+350 BIO-ENERGY & MEGA-BOOSTS', desc: 'Max energy reserve & +2 of all boosters' }
  },

  // --- CANVAS LABELS & ALERTS ---
  canvas: {
    ready: 'READY!',
    buildPad: 'LAUNCH PAD',
    airfieldPad: 'AIRSTRIP',
    aimBanner: 'TAP ROAD TO STRIKE | TAP SILO / RMB TO CANCEL',
    strikeAllowed: 'TARGET LOCKED',
    onlyOnRoad: 'ROAD ONLY',
    detonateBtn: 'BLAST',
    errLimitHedgehog: 'BARRIER LIMIT',
    errLimitTower: 'TURRET LIMIT',
    errLimitConnections: 'LINK LIMIT',
    errNoSignal: 'NO SIGNAL',
    errInvalidZone: 'INVALID ZONE',
    errNearHedgehog: 'BARRIER NEARBY',
    errNearMine: 'MINE NEARBY',
    errNearBase: 'TOO CLOSE TO BASE',
    errOnRoad: 'CANNOT BUILD ON ROAD',
    errNearTower: 'TURRET NEARBY',
    errOffRoad: 'OFF-ROAD TARGET',
    dropBioEnergy: '+{val} BIO-ENERGY',
    dropBoostDamage: '+1 DAMAGE ⚡',
    dropBoostFireRate: '+1 SPEED ⚡',
    dropBoostRange: '+1 RANGE ⚡'
  },

  // --- ENEMY BESTIARY ---
  enemies: {
    normal: {
      name: 'Xeno-Scout',
      description: 'Basic scout. Has a 3% chance to evade any bullets except Cryo Cannon ice projectiles.'
    },
    ant: {
      name: 'Cryo-Strider',
      description: 'Fast and small. Moves in packs with a 5% evasion chance against all weapon types.'
    },
    beetle: {
      name: 'Golden Carapace',
      description: 'Heavy armor with a high HP pool. Has a 7% chance to evade incoming fire.'
    },
    fly: {
      name: 'Pyro-Ranger',
      description: 'High movement speed. 6% evasion chance and takes 50% less explosion damage from Grenade Launchers and missiles.'
    },
    rhino: {
      name: 'Juggernaut',
      description: 'Heavy plating completely blocks standard Machine Gun bullets. Can only be pierced by AP rounds, Grenade Launchers, Cryo, or missiles.'
    },
    goliaf: {
      name: 'Goliath',
      description: 'Stealth predator (12% evasion). Cloaks every 3.5–5.5 sec, becoming untargetable by turrets. Vulnerable to splash, missiles, napalm, and Energy Barriers.'
    },
    boss: {
      name: 'Hive Queen',
      description: 'Massive wave boss. 8% bullet evasion chance. Spawns two fast bugs of her species upon death.',
      firstQueenDescription: 'Massive wave boss. Enhanced agility grants a 20% bullet evasion chance. Spawns two fast bugs of her species upon death.'
    }
  },

  // --- CHARACTERS & STORY / BATTLE COMMS ---
  story: {
    characters: {
      commander: { name: 'COMMANDER VANCE', role: 'DEFENSE HQ' },
      pilot: { name: 'PILOT KANE', role: 'ORBITAL TRANSPORT' },
      ai: { name: 'AI "ATHENA"', role: 'TACTICAL ASSISTANT' }
    },

    introSlides: [
      {
        badge: 'CONFLICT LOG // SECTOR RED MARS',
        text: 'The insectoid swarm has breached the outer colony perimeter and is advancing down the supply highways toward the main reactor. Hold the sector at all costs!'
      },
      {
        badge: 'BRIEFING // TURRET DEPLOYMENT',
        text: 'Defense turrets can only be placed along the roads. Select a module in the Supply Center, click a highlighted roadside zone, and confirm deployment (✓).'
      },
      {
        badge: 'BRIEFING // POWER GRID & RELAYS',
        text: 'The Main Base only has 3 signal slots (0/3). To cover distant road segments, build Relays in the "COMMS" tab to extend your control radius.'
      }
    ],

    pilotSupplyLines: {
      1: 'In low orbit, Commander! Dropped three supply capsules, but you only have time to crack one open — choose wisely!',
      2: 'Radars show two roads leading to the Base! Dropped fresh supplies — grab a container before the swarm attacks.',
      3: 'Bug AA fire is heavy, barely made it through! These capsules might hold modules for the new MLRS. Grab one fast!',
      4: 'The sector is crawling with bugs and orbit is burning! Pick a container — I am looping back for more ammo.',
      5: 'Approaching the swarm core, Commander! Dropped heavy siege gear — grab a capsule and burn them with napalm!',
      6: 'The main hive is dead ahead, Commander! Dropped the final orbital HQ reserve — take the supplies and end this swarm!'
    },

    commanderUnlockLines: {
      2: 'Great work in the first sector! Engineers have reactivated the orbital Missile Silo — you can now bombard crowds manually.',
      3: 'The swarm is marching in dense columns. Transferring long-range MLRS artillery to your command — keep your distance and blanket the road!',
      4: 'Enemies are pushing hard on all fronts! Energy Barriers are now unlocked in the "SUPPORT" tab — drop them on the road to slow the swarm under turret fire.',
      5: 'We are at the doorstep of the swarm core, Commander! A tactical Napalm Striker is now ready in "SUPPORT" — call airstrikes to incinerate enemy columns!',
      6: 'We have reached the main hive, Commander! Anti-Tank Mines are unlocked in "SUPPORT" — plant charges on the road and detonate them manually via the Base button!'
    },

    commanderVictoryLines: {
      1: 'First perimeter held! Intel reports the main swarm forces are already marching toward the next sector.',
      2: 'Both highways cleared. Excellent coordination of turrets and missile strikes, Commander!',
      3: 'Sector secured. Our artillery crews performed flawlessly.',
      4: 'Energy barriers and heavy fire stopped the breakthrough. Perimeter is clean!',
      5: 'Incredible resilience! One final push remains — straight into the main insectoid nest.'
    },

    outroSlides: [
      {
        badge: 'VICTORY // HIVE DESTROYED',
        text: 'The Goliath Queen has fallen and the main hive lies in ruins. The colony is saved — outstanding work!'
      },
      {
        badge: 'EVACUATION // DROPSHIP "VALKYRIE"',
        text: 'Skies are clear, Commander! Coming in for landing at the main reactor to bring the entire garrison home!'
      },
      {
        badge: 'SYSTEM REPORT // CAMPAIGN COMPLETE',
        text: 'All threats in Sector Red Mars have been neutralized. Thank you for your service, Commander.'
      }
    ],

    commanderGameOverLine:
      'Reactor critically damaged, perimeter breached... We have been defeated, Commander. Regroup our forces and strike back!',

    enemyIntelToasts: {
      wave1_duo: {
        badge: 'DATABASE // XENO-SCOUT & CRYO-STRIDER',
        text: 'First targets on the road: Xeno-Scout (3% evasion, though Cryo projectiles never miss) and fast Cryo-Strider (5% evasion against all fire). Saving intel to radar!'
      },
      beetle: {
        badge: 'NEW SPECIES // GOLDEN CARAPACE',
        text: 'Golden Carapace spotted! Heavy armor with a large HP pool and 7% evasion chance. Grenade Launchers recommended. Intel sent to radar.'
      },
      fly: {
        badge: 'NEW SPECIES // PYRO-RANGER',
        text: 'Alert: fast Pyro-Ranger! Evades 6% of shots and takes 50% less explosion damage. Machine Guns are most effective. Added to radar.'
      },
      rhino: {
        badge: 'NEW SPECIES // JUGGERNAUT',
        text: 'Juggernaut detected! Standard Machine Gun rounds bounce off its armor — use Grenade Launchers, Cryo, or AP ammo. Logged to radar.'
      },
      goliaf: {
        badge: 'NEW SPECIES // GOLIATH',
        text: 'Warning, Commander: Goliath detected! It periodically cloaks from turret targeting and has 12% evasion. Hit it with splash, missiles, napalm, and Energy Barriers! Saved to radar.'
      }
    },

    tutorialTips: {
      firstTowerPick: {
        badge: 'TUTORIAL // MODULE DEPLOYMENT',
        text: 'Click along the road inside the highlighted cyan zones to pick a spot, then press the green checkmark (✓) to deploy the turret.'
      },
      firstBoost: {
        badge: 'TUTORIAL // TACTICAL BOOSTERS',
        text: 'You picked up a booster (Damage, Speed, or Range)! Click any turret on the map and activate the module in its menu — lasts 10 seconds.'
      },
      upgradeWave5: {
        badge: 'TUTORIAL // TURRET UPGRADES',
        text: 'Commander, the waves are getting stronger! Click any deployed turret and select "UPGRADE" using Bio-Energy to boost its damage and range, unlocking a specialization at Level 5.'
      }
    },

    portalAlert: {
      badge: 'ANOMALY // SPATIAL PORTAL',
      text: 'Warning, Commander! A gravity vortex just opened on a road bend — the swarm is using it to teleport reinforcements past our front line!'
    },

    bossAlert: {
      badge: 'ALERT // BOSS BIOSIGNATURE',
      text: 'Warning, Commander! A Hive Queen has entered the highway! Concentrate all turret fire immediately!'
    },

    lastSlotWarn: {
      badge: 'WARNING // LAST NETWORK SLOT',
      text: 'Commander, that is your last free signal slot! Build a Relay from the "COMMS" tab to connect more turrets.'
    },

    fullNetWarn: {
      badge: 'GRID OVERLOADED // NO FREE SLOTS',
      text: 'All power grid slots are occupied (0 free)! Dismantle an outer turret and place a Relay from the "COMMS" tab in its spot.'
    }
  }
};
