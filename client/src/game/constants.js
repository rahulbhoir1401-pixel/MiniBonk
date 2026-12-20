// Shared tuning constants, selectable character definitions, and enemy archetypes
// for MiniBonk 2D: Cartoon Survivor.

export const PALETTE = {
  outline: '#1e1b2e',
  grassBase: '#7ed957',
  grassStripe: '#72cb4c',
  grassDot: '#9ae675',
  arenaBorder: '#50a635',

  hurtTint: '#ff4d4d',
  xpGem: '#38bdf8',
  xpGemHighlight: '#e0f2fe',
  hammerHead: '#94a3b8',
  hammerHandle: '#b45309',
  shockwave: '#22d3ee',
};

export const WORLD = {
  width: 2200,
  height: 1600,
  padding: 40,
};

export const CHARACTERS = {
  fox: {
    id: 'fox',
    name: 'Wizard Fox',
    weapon: 'Arcane Magic Wand',
    quirk: '+15% Crit • Sparkle Orbs',
    accent: '#f97316',
    cardBg: '#ffedd5',
    badgeColor: '#3a86ff',
    trailColor: 'rgba(56, 189, 248, 0.5)',
    projectileType: 'orb',
    stats: {
      maxHp: 100,
      moveSpeed: 270,
      damage: 19,
      fireRate: 2.7,
      knockback: 255,
      critChance: 0.15,
    },
  },
  monkey: {
    id: 'monkey',
    name: 'Banana Monkey',
    weapon: 'Spinning Bananas',
    quirk: '+18% Speed • Bouncy Arcs',
    accent: '#92400e',
    cardBg: '#fef9c3',
    badgeColor: '#eab308',
    trailColor: 'rgba(250, 204, 21, 0.55)',
    projectileType: 'banana',
    stats: {
      maxHp: 105,
      moveSpeed: 300,
      damage: 17,
      fireRate: 2.9,
      knockback: 295,
      critChance: 0.1,
    },
  },
  modiji: {
    id: 'modiji',
    name: 'Modiji',
    weapon: 'Speech Bubbles',
    quirk: '+20% HP • Heavy Knockback',
    accent: '#ea580c',
    cardBg: '#ffe4e6',
    badgeColor: '#f97316',
    trailColor: 'rgba(251, 146, 60, 0.55)',
    projectileType: 'bubble',
    stats: {
      maxHp: 120,
      moveSpeed: 255,
      damage: 21,
      fireRate: 2.45,
      knockback: 340,
      critChance: 0.12,
    },
  },
};

export const CHARACTER_LIST = [CHARACTERS.fox, CHARACTERS.monkey, CHARACTERS.modiji];

export const SPEECH_BUBBLE_LABELS = ['JUMBLA!', '15 LAKH', 'FAKE!', 'LIE'];

export const PLAYER_DEFAULTS = {
  radius: 23,
  maxHp: 100,
  moveSpeed: 265,
  damage: 18,
  fireRate: 2.6,
  projectileSpeed: 650,
  projectileRadius: 10,
  knockback: 260,
  critChance: 0.1,
  xpMagnetRadius: 125,
  dashSpeed: 780,
  dashDuration: 0.2,
  dashCooldown: 2.1,
  invulnAfterHit: 0.55,
};

export const ENEMY_TYPES = {
  slime: {
    name: 'Slime Cube',
    radius: 20,
    hp: 36,
    speed: 104,
    damage: 10,
    xp: 13,
    score: 25,
    knockbackResist: 0.0,
    color: '#22d3ee',
    shade: '#0891b2',
  },
  snake: {
    name: 'Venom Snake',
    radius: 17,
    hp: 26,
    speed: 158,
    damage: 9,
    xp: 17,
    score: 40,
    knockbackResist: -0.05,
    color: '#4ade80',
    shade: '#15803d',
  },
  bat: {
    name: 'Flying Bat',
    radius: 18,
    hp: 28,
    speed: 172,
    damage: 11,
    xp: 20,
    score: 50,
    knockbackResist: -0.18,
    color: '#6366f1',
    shade: '#312e81',
  },
  skeleton: {
    name: 'Skeleton Boss',
    radius: 46,
    hp: 620,
    speed: 88,
    damage: 26,
    xp: 160,
    score: 500,
    knockbackResist: 0.8,
    color: '#f8fafc',
    shade: '#cbd5e1',
  },
};

export const TIMING = {
  maxDt: 0.05, // Clamp delta time so tab switching never causes teleporting
  hudSnapshotInterval: 0.08, // Push HUD updates to React ~12.5 times/sec
  waveIntervalSec: 30,
  bossIntervalSec: 60,
  bossBuffDurationSec: 10,
};

export const FALLBACK_UPGRADES = [
  {
    _id: 'fallback-1',
    name: 'Mega Bonk Glove',
    description: '+25% damage across all character projectiles & weapons.',
    statKey: 'damage',
    multiplier: 1.25,
    rarity: 'common',
    icon: '💥',
  },
  {
    _id: 'fallback-2',
    name: 'Turbo Trigger',
    description: '+22% attack speed across auto-fire attacks.',
    statKey: 'fireRate',
    multiplier: 1.22,
    rarity: 'common',
    icon: '⚡',
  },
  {
    _id: 'fallback-3',
    name: 'Cartoon Spring',
    description: '+35% knockback force to send enemies flying.',
    statKey: 'knockback',
    multiplier: 1.35,
    rarity: 'common',
    icon: '🌀',
  },
  {
    _id: 'fallback-4',
    name: 'Zoomie Sneakers',
    description: '+15% movement speed and snappier dodge flow.',
    statKey: 'moveSpeed',
    multiplier: 1.15,
    rarity: 'common',
    icon: '👟',
  },
  {
    _id: 'fallback-5',
    name: 'Orbiting Hammer',
    description: 'Summons +1 spinning cartoon hammer around you.',
    statKey: 'orbitHammer',
    multiplier: 1,
    rarity: 'rare',
    icon: '🔨',
  },
  {
    _id: 'fallback-6',
    name: 'Thick Outline Shield',
    description: '+30 Max HP and restores 30 HP immediately.',
    statKey: 'maxHp',
    multiplier: 30,
    rarity: 'common',
    icon: '❤️',
  },
  {
    _id: 'fallback-7',
    name: 'Super XP Magnet',
    description: '+45% XP gem pickup radius with stronger pull.',
    statKey: 'xpMagnet',
    multiplier: 1.45,
    rarity: 'rare',
    icon: '🧲',
  },
  {
    _id: 'fallback-8',
    name: 'Boom Shockwave',
    description: 'Unlocks or upgrades the pulsing cartoon shockwave ring.',
    statKey: 'shockwave',
    multiplier: 1,
    rarity: 'epic',
    icon: '📡',
  },
  {
    _id: 'fallback-9',
    name: 'Comedic Crit Hat',
    description: '+12% chance to land massive CRIT! hits (2x dmg).',
    statKey: 'critChance',
    multiplier: 0.12,
    rarity: 'rare',
    icon: '🎩',
  },
];
