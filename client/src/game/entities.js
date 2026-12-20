import {
  CHARACTERS,
  ENEMY_TYPES,
  PLAYER_DEFAULTS,
  SPEECH_BUBBLE_LABELS,
  WORLD,
} from './constants.js';

export function createPlayer(characterId = 'fox') {
  const charDef = CHARACTERS[characterId] || CHARACTERS.fox;

  return {
    characterId: charDef.id,
    x: WORLD.width / 2,
    y: WORLD.height / 2,
    vx: 0,
    vy: 0,
    radius: PLAYER_DEFAULTS.radius,
    facingX: 1,
    facingY: 0,
    hp: charDef.stats.maxHp,
    maxHp: charDef.stats.maxHp,
    moveSpeed: charDef.stats.moveSpeed,
    damage: charDef.stats.damage,
    fireRate: charDef.stats.fireRate,
    knockback: charDef.stats.knockback,
    critChance: charDef.stats.critChance,
    xpMagnetRadius: PLAYER_DEFAULTS.xpMagnetRadius,

    // Weapon levels / timers
    fireCooldown: 0,
    orbitHammerCount: 0,
    orbitAngle: 0,
    orbitHitCooldowns: new Map(),
    shockwaveLevel: 0,
    shockwaveCooldown: 0,

    // Boss Power-Up temporary buff
    buffTimer: 0,

    // Dash state
    dashTimer: 0,
    dashCooldownTimer: 0,
    dashDirX: 1,
    dashDirY: 0,

    // Cartoon emotion & procedural animation state
    emotion: 'happy', // 'happy' | 'focused' | 'hurt' | 'excited'
    emotionTimer: 0,
    hurtInvuln: 0,
    hitFlash: 0,
    recoil: 0,
    muzzleFlash: 0,
    attackAnim: 0,
    walkCycle: 0,
    squashX: 1,
    squashY: 1,
    dustTimer: 0,
  };
}

let nextEnemyId = 1;

export function resetEntityIds() {
  nextEnemyId = 1;
}

export function createEnemy(type, x, y, waveNumber) {
  const base = ENEMY_TYPES[type] || ENEMY_TYPES.slime;
  const hpScale = 1 + (waveNumber - 1) * 0.2;
  const speedScale = 1 + Math.min(0.45, (waveNumber - 1) * 0.05);
  const maxHp = Math.round(base.hp * hpScale);

  return {
    id: nextEnemyId++,
    type: ENEMY_TYPES[type] ? type : 'slime',
    name: base.name,
    x,
    y,
    vx: 0,
    vy: 0,
    kbVx: 0,
    kbVy: 0,
    radius: base.radius,
    hp: maxHp,
    maxHp,
    speed: base.speed * speedScale,
    damage: base.damage,
    xp: base.xp,
    score: base.score,
    knockbackResist: base.knockbackResist,
    color: base.color,
    shade: base.shade,
    facingX: 1,
    moveAngle: 0,
    hopPhase: Math.random() * Math.PI * 2,
    hitFlash: 0,
    wobble: 0,
    squashX: 1,
    squashY: 1,
  };
}

export function createProjectile(x, y, dirX, dirY, damage, knockback, isCrit, projectileType = 'orb') {
  const label =
    projectileType === 'bubble'
      ? SPEECH_BUBBLE_LABELS[Math.floor(Math.random() * SPEECH_BUBBLE_LABELS.length)]
      : '';

  const baseSpeed =
    projectileType === 'banana'
      ? PLAYER_DEFAULTS.projectileSpeed * 0.92
      : projectileType === 'bubble'
        ? PLAYER_DEFAULTS.projectileSpeed * 0.85
        : PLAYER_DEFAULTS.projectileSpeed;

  return {
    x,
    y,
    vx: dirX * baseSpeed,
    vy: dirY * baseSpeed,
    radius:
      projectileType === 'bubble'
        ? isCrit ? 17 : 14
        : isCrit
          ? PLAYER_DEFAULTS.projectileRadius + 4
          : PLAYER_DEFAULTS.projectileRadius,
    damage,
    knockback,
    isCrit,
    projectileType, // 'orb' | 'banana' | 'bubble'
    label,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: projectileType === 'banana' ? 14 : projectileType === 'bubble' ? 3.5 : 8,
    arcPhase: 0,
    trailTimer: 0,
    life: 1.5,
    angle: Math.atan2(dirY, dirX),
  };
}

export function createXpGem(x, y, value) {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 110,
    vy: (Math.random() - 0.5) * 110,
    radius: value >= 25 ? 9 : 7,
    value,
    bobPhase: Math.random() * Math.PI * 2,
    magnetized: false,
  };
}

export function createPowerUpChest(x, y) {
  return {
    x,
    y,
    radius: 22,
    bobPhase: 0,
    life: 25,
    magnetized: false,
  };
}

export function createFloatingText(x, y, text, color = '#fff', size = 18) {
  return {
    x,
    y,
    vy: -65,
    text,
    color,
    size,
    life: 0.9,
    maxLife: 0.9,
  };
}

export function createParticle(x, y, color, speedMin = 40, speedMax = 180, radius = 5, life = 0.42) {
  const angle = Math.random() * Math.PI * 2;
  const speed = speedMin + Math.random() * (speedMax - speedMin);
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius,
    color,
    life,
    maxLife: life,
  };
}

export function createShockwaveRing(x, y, maxRadius) {
  return {
    x,
    y,
    radius: 18,
    maxRadius,
    life: 0.36,
    maxLife: 0.36,
  };
}
