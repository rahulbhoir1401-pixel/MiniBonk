import { CHARACTERS, PLAYER_DEFAULTS, TIMING, WORLD } from './constants.js';
import {
  createEnemy,
  createFloatingText,
  createParticle,
  createPlayer,
  createPowerUpChest,
  createProjectile,
  createShockwaveRing,
  createXpGem,
  resetEntityIds,
} from './entities.js';
import {
  drawArena,
  drawEnemy,
  drawFloatingText,
  drawOrbitingHammers,
  drawParticle,
  drawPlayer,
  drawPowerUpChest,
  drawProjectile,
  drawShockwave,
  drawXpGem,
} from './renderer.js';
import { sound } from './audio.js';

// Isolated 60fps simulation engine.
// All high-frequency arrays live here, never in React state.

export class MiniBonkEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.rafId = null;
    this.lastFrameTime = 0;
    this.running = false;
    this.paused = false;
    this.gameOver = false;
    this.awaitingUpgrade = false;
    this.characterId = 'fox';

    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.dpr = 1;

    this.keys = new Set();
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
    this.boundResize = this.handleResize.bind(this);

    this.resetState('fox');
  }

  resetState(characterId = this.characterId) {
    this.characterId = CHARACTERS[characterId] ? characterId : 'fox';
    resetEntityIds();
    this.player = createPlayer(this.characterId);
    this.enemies = [];
    this.projectiles = [];
    this.xpGems = [];
    this.chests = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shockwaves = [];

    this.elapsedSec = 0;
    this.spawnTimer = 0.6;
    this.waveNumber = 1;
    this.nextBossTime = TIMING.bossIntervalSec;
    this.kills = 0;
    this.score = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 50;
    this.upgradesPicked = [];

    this.screenShake = 0;
    this.hudSyncTimer = 0;
    this.paused = false;
    this.gameOver = false;
    this.awaitingUpgrade = false;
    this.keys.clear();
  }

  mount() {
    this.handleResize();
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
  }

  unmount() {
    this.stop();
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    this.keys.clear();
  }

  startNewRun(characterId = this.characterId) {
    this.stop();
    this.resetState(characterId);
    this.running = true;
    this.lastFrameTime = performance.now();
    this.emitHudSnapshot();
    this.loop(this.lastFrameTime);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setPaused(paused) {
    if (this.gameOver || this.awaitingUpgrade || !this.running) return;
    this.paused = Boolean(paused);
    if (!this.paused) {
      this.lastFrameTime = performance.now();
    }
    this.emitHudSnapshot();
  }

  togglePause() {
    this.setPaused(!this.paused);
  }

  applyUpgrade(upgrade) {
    const p = this.player;
    this.upgradesPicked.push(upgrade.name);

    switch (upgrade.statKey) {
      case 'damage':
        p.damage *= upgrade.multiplier;
        break;
      case 'fireRate':
        p.fireRate *= upgrade.multiplier;
        break;
      case 'knockback':
        p.knockback *= upgrade.multiplier;
        break;
      case 'moveSpeed':
        p.moveSpeed *= upgrade.multiplier;
        break;
      case 'orbitHammer':
        p.orbitHammerCount += Math.round(upgrade.multiplier);
        break;
      case 'maxHp':
        p.maxHp += upgrade.multiplier;
        p.hp = Math.min(p.maxHp, p.hp + upgrade.multiplier);
        break;
      case 'xpMagnet':
        p.xpMagnetRadius *= upgrade.multiplier;
        break;
      case 'shockwave':
        p.shockwaveLevel += Math.round(upgrade.multiplier);
        break;
      case 'critChance':
        p.critChance = Math.min(0.75, p.critChance + upgrade.multiplier);
        break;
      default:
        break;
    }

    p.emotion = 'excited';
    p.emotionTimer = 1.2;
    this.floatingTexts.push(createFloatingText(p.x, p.y - 42, `${upgrade.name}!`, '#ffd23f', 20));
    this.awaitingUpgrade = false;
    this.lastFrameTime = performance.now();
    this.emitHudSnapshot();
  }

  handleResize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.viewW = Math.max(320, rect ? rect.width : window.innerWidth);
    this.viewH = Math.max(320, rect ? rect.height : window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;
    this.render();
  }

  handleKeyDown(e) {
    sound.unlock();
    const code = e.code;

    if (
      this.running &&
      (code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space')
    ) {
      e.preventDefault();
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (this.running && !this.gameOver && !this.awaitingUpgrade) {
        this.togglePause();
      }
      return;
    }

    if (code === 'Space' && !e.repeat && this.running && !this.paused && !this.awaitingUpgrade && !this.gameOver) {
      this.triggerDash();
    }

    this.keys.add(code);
  }

  handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  triggerDash() {
    const p = this.player;
    if (p.dashCooldownTimer > 0 || p.dashTimer > 0) return;

    const dir = this.getMoveInput();
    const mag = Math.hypot(dir.x, dir.y);
    p.dashDirX = mag > 0 ? dir.x / mag : p.facingX;
    p.dashDirY = mag > 0 ? dir.y / mag : p.facingY;
    p.dashTimer = PLAYER_DEFAULTS.dashDuration;
    p.dashCooldownTimer = PLAYER_DEFAULTS.dashCooldown;
    p.hurtInvuln = Math.max(p.hurtInvuln, PLAYER_DEFAULTS.dashDuration + 0.08);
    p.squashX = 1.32;
    p.squashY = 0.74;
    sound.playDash();

    const charDef = CHARACTERS[p.characterId] || CHARACTERS.fox;
    const trail = charDef.id === 'monkey' ? '#fde047' : charDef.id === 'modiji' ? '#fb923c' : '#7dd3fc';
    for (let i = 0; i < 10; i++) {
      this.particles.push(createParticle(p.x, p.y, trail, 45, 160, 6, 0.34));
    }
  }

  getMoveInput() {
    let x = 0;
    let y = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    return { x, y };
  }

  loop(now) {
    if (!this.running) return;

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0), TIMING.maxDt);

    if (!this.paused && !this.awaitingUpgrade && !this.gameOver) {
      this.update(dt);
    }

    this.render();

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= TIMING.hudSnapshotInterval) {
      this.hudSyncTimer = 0;
      this.emitHudSnapshot();
    }

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.elapsedSec += dt;
    this.waveNumber = 1 + Math.floor(this.elapsedSec / TIMING.waveIntervalSec);

    this.updatePlayer(dt);
    this.updateSpawner(dt);
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateEnemies(dt);
    this.updateXpGems(dt);
    this.updateChests(dt);
    this.updateEffects(dt);

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 28);
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    const input = this.getMoveInput();
    const inputMag = Math.hypot(input.x, input.y);

    if (p.dashCooldownTimer > 0) p.dashCooldownTimer = Math.max(0, p.dashCooldownTimer - dt);
    if (p.hurtInvuln > 0) p.hurtInvuln = Math.max(0, p.hurtInvuln - dt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
    if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 6);
    if (p.muzzleFlash > 0) p.muzzleFlash = Math.max(0, p.muzzleFlash - dt * 9);
    if (p.attackAnim > 0) p.attackAnim = Math.max(0, p.attackAnim - dt * 5.5);
    if (p.emotionTimer > 0) p.emotionTimer = Math.max(0, p.emotionTimer - dt);
    if (p.buffTimer > 0) p.buffTimer = Math.max(0, p.buffTimer - dt);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDirX * PLAYER_DEFAULTS.dashSpeed;
      p.vy = p.dashDirY * PLAYER_DEFAULTS.dashSpeed;
    } else if (inputMag > 0) {
      p.vx = (input.x / inputMag) * p.moveSpeed;
      p.vy = (input.y / inputMag) * p.moveSpeed;
      p.walkCycle += dt * 13;
      p.dustTimer -= dt;
      if (p.dustTimer <= 0) {
        p.dustTimer = 0.14;
        this.particles.push(createParticle(p.x, p.y + 18, '#fef9c3', 15, 45, 4.5, 0.35));
      }
    } else {
      p.vx = 0;
      p.vy = 0;
    }

    p.x = Math.max(WORLD.padding, Math.min(WORLD.width - WORLD.padding, p.x + p.vx * dt));
    p.y = Math.max(WORLD.padding, Math.min(WORLD.height - WORLD.padding, p.y + p.vy * dt));

    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    if (p.emotionTimer <= 0) {
      p.emotion = inputMag > 0 || this.enemies.length > 0 ? 'focused' : 'happy';
    }

    p.orbitAngle += dt * 3.1;
    for (const [id, cd] of p.orbitHitCooldowns.entries()) {
      const next = cd - dt;
      if (next <= 0) p.orbitHitCooldowns.delete(id);
      else p.orbitHitCooldowns.set(id, next);
    }
  }

  updateSpawner(dt) {
    // Skeleton Boss spawns every 60 seconds with screen shake
    if (this.elapsedSec >= this.nextBossTime) {
      this.nextBossTime += TIMING.bossIntervalSec;
      this.spawnEnemyAtEdge('skeleton');
      this.screenShake = Math.max(this.screenShake, 11);
      sound.playBossSpawn();
      this.floatingTexts.push(
        createFloatingText(this.player.x, this.player.y - 68, 'SKELETON BOSS!', '#f87171', 26)
      );
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const rate = Math.max(0.32, 1.32 - (this.waveNumber - 1) * 0.14);
    this.spawnTimer = rate;

    const packSize = this.waveNumber >= 4 ? 3 : this.waveNumber >= 2 ? 2 : 1;
    for (let i = 0; i < packSize; i++) {
      if (this.enemies.length >= 90) break;
      const roll = Math.random();
      let type = 'slime';
      if (this.waveNumber >= 3 && roll > 0.7) type = 'bat';
      else if (this.waveNumber >= 2 && roll > 0.42) type = 'snake';
      else if (roll > 0.85) type = 'bat'; // occasional early bat so all enemies appear quickly
      this.spawnEnemyAtEdge(type);
    }
  }

  spawnEnemyAtEdge(type) {
    const p = this.player;
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.hypot(this.viewW, this.viewH) * 0.58 + 70;
    const x = Math.max(WORLD.padding, Math.min(WORLD.width - WORLD.padding, p.x + Math.cos(angle) * dist));
    const y = Math.max(WORLD.padding, Math.min(WORLD.height - WORLD.padding, p.y + Math.sin(angle) * dist));
    this.enemies.push(createEnemy(type, x, y, this.waveNumber));
  }

  findNearestEnemy(x, y) {
    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      const dx = e.x - x;
      const dy = e.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        best = e;
      }
    }
    return best;
  }

  updateWeapons(dt) {
    const p = this.player;
    const charDef = CHARACTERS[p.characterId] || CHARACTERS.fox;
    const buffDmgMult = p.buffTimer > 0 ? 1.5 : 1;
    const buffFireMult = p.buffTimer > 0 ? 1.5 : 1;

    // 1. Primary character-specific projectile attack
    p.fireCooldown -= dt;
    if (p.fireCooldown <= 0 && this.enemies.length > 0) {
      const target = this.findNearestEnemy(p.x, p.y);
      if (target) {
        const dx = target.x - p.x;
        const dy = target.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const dirX = dx / dist;
        const dirY = dy / dist;

        p.facingX = dirX;
        p.facingY = dirY;
        p.recoil = 1;
        p.attackAnim = 1;
        p.muzzleFlash = 0.14;
        p.fireCooldown = 1 / (p.fireRate * buffFireMult);

        const isCrit = Math.random() < p.critChance;
        const dmg = Math.round(p.damage * buffDmgMult * (isCrit ? 2 : 1));
        this.projectiles.push(
          createProjectile(
            p.x + dirX * 24,
            p.y + dirY * 24,
            dirX,
            dirY,
            dmg,
            p.knockback,
            isCrit,
            charDef.projectileType
          )
        );
        sound.playZap();
      }
    }

    // 2. Orbiting Cartoon Hammers
    if (p.orbitHammerCount > 0) {
      const orbitRadius = 80;
      const hammerRadius = 20;
      for (let i = 0; i < p.orbitHammerCount; i++) {
        const angle = p.orbitAngle + (i * Math.PI * 2) / p.orbitHammerCount;
        const hx = p.x + Math.cos(angle) * orbitRadius;
        const hy = p.y + Math.sin(angle) * orbitRadius;

        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (p.orbitHitCooldowns.has(e.id)) continue;
          const dx = e.x - hx;
          const dy = e.y - hy;
          const sumR = e.radius + hammerRadius;
          if (dx * dx + dy * dy <= sumR * sumR) {
            p.orbitHitCooldowns.set(e.id, 0.35);
            const dist = Math.hypot(dx, dy) || 1;
            this.damageEnemy(
              e,
              Math.round(p.damage * buffDmgMult * 1.15),
              dx / dist,
              dy / dist,
              p.knockback * 1.25,
              false
            );
          }
        }
      }
    }

    // 3. Shockwave Ring
    if (p.shockwaveLevel > 0) {
      p.shockwaveCooldown -= dt;
      if (p.shockwaveCooldown <= 0) {
        p.shockwaveCooldown = Math.max(1.8, 4.2 - p.shockwaveLevel * 0.45);
        const radius = 150 + p.shockwaveLevel * 32;
        this.shockwaves.push(createShockwaveRing(p.x, p.y, radius));
        sound.playShockwave();
        this.screenShake = Math.max(this.screenShake, 5);

        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= radius + e.radius) {
            const nx = dist > 0 ? dx / dist : 1;
            const ny = dist > 0 ? dy / dist : 0;
            this.damageEnemy(
              e,
              Math.round(p.damage * buffDmgMult * (0.9 + p.shockwaveLevel * 0.35)),
              nx,
              ny,
              p.knockback * 1.5,
              false
            );
          }
        }
      }
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.life -= dt;
      proj.spin += proj.spinSpeed * dt;
      proj.arcPhase += dt * 7;

      // Subtle sparkle/confetti trails matching projectile type
      proj.trailTimer -= dt;
      if (proj.trailTimer <= 0) {
        proj.trailTimer = 0.06;
        const trailColor =
          proj.projectileType === 'orb'
            ? '#7dd3fc'
            : proj.projectileType === 'banana'
              ? '#fef08a'
              : '#fb923c';
        this.particles.push(createParticle(proj.x, proj.y, trailColor, 10, 35, 3, 0.22));
      }

      if (proj.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      let hit = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        const dx = e.x - proj.x;
        const dy = e.y - proj.y;
        const sumR = e.radius + proj.radius;
        if (dx * dx + dy * dy <= sumR * sumR) {
          const mag = Math.hypot(proj.vx, proj.vy) || 1;
          this.damageEnemy(e, proj.damage, proj.vx / mag, proj.vy / mag, proj.knockback, proj.isCrit);
          hit = true;
          break;
        }
      }
      if (hit) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  damageEnemy(e, amount, dirX, dirY, knockbackForce, isCrit) {
    e.hp -= amount;
    e.hitFlash = 0.1;
    e.squashX = 1.28;
    e.squashY = 0.72;

    const resistFactor = Math.max(0.1, 1 - e.knockbackResist);
    e.kbVx += dirX * knockbackForce * resistFactor;
    e.kbVy += dirY * knockbackForce * resistFactor;

    sound.playBonk(isCrit);

    const label = isCrit ? `CRIT! ${amount}` : e.hp <= 0 ? 'BONK!' : `${amount}`;
    const color = isCrit ? '#ffea00' : e.hp <= 0 ? '#ff6b6b' : '#ffffff';
    this.floatingTexts.push(createFloatingText(e.x, e.y - e.radius, label, color, isCrit ? 22 : 16));

    if (isCrit) {
      this.screenShake = Math.max(this.screenShake, 5.5);
    }

    if (e.hp <= 0) {
      const idx = this.enemies.indexOf(e);
      if (idx !== -1) this.enemies.splice(idx, 1);

      this.kills += 1;
      this.score += e.score;
      this.screenShake = Math.max(this.screenShake, e.type === 'skeleton' ? 14 : 2.5);

      if (e.type === 'skeleton') {
        // Guaranteed Skeleton Boss reward: big XP gem burst + Golden Power-Up Chest + confetti!
        const gemCount = 7;
        for (let g = 0; g < gemCount; g++) {
          this.xpGems.push(createXpGem(e.x, e.y, Math.round(e.xp / gemCount) + 12));
        }
        this.chests.push(createPowerUpChest(e.x, e.y));

        const confetti = ['#ffd23f', '#ff4d6d', '#38bdf8', '#4ade80', '#a855f7'];
        for (let k = 0; k < 30; k++) {
          this.particles.push(createParticle(e.x, e.y, confetti[k % confetti.length], 80, 290, 7, 0.72));
        }

        this.floatingTexts.push(
          createFloatingText(e.x, e.y - 54, 'BOSS BONKED! +BONUS XP & POWER-UP!', '#ffd23f', 24)
        );
        sound.playPowerUp();
      } else {
        this.xpGems.push(createXpGem(e.x, e.y, e.xp));
        for (let k = 0; k < 8; k++) {
          this.particles.push(createParticle(e.x, e.y, e.color, 60, 220, 5, 0.42));
        }
      }
    }
  }

  updateEnemies(dt) {
    const p = this.player;

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist;
      const dirY = dy / dist;

      e.facingX = dirX >= 0 ? 1 : -1;
      e.moveAngle = Math.atan2(dirY, dirX);

      const damping = Math.exp(-8 * dt);
      e.kbVx *= damping;
      e.kbVy *= damping;

      e.x += (dirX * e.speed + e.kbVx) * dt;
      e.y += (dirY * e.speed + e.kbVy) * dt;
      e.x = Math.max(WORLD.padding, Math.min(WORLD.width - WORLD.padding, e.x));
      e.y = Math.max(WORLD.padding, Math.min(WORLD.height - WORLD.padding, e.y));

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.squashX += (1 - e.squashX) * Math.min(1, dt * 12);
      e.squashY += (1 - e.squashY) * Math.min(1, dt * 12);

      const sumR = e.radius + p.radius - 4;
      if (dx * dx + dy * dy <= sumR * sumR && p.hurtInvuln <= 0) {
        this.damagePlayer(e.damage, -dirX, -dirY);
      }
    }

    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius - 2;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < minDist * minDist) {
          const d = Math.sqrt(d2);
          const overlap = (minDist - d) * 0.35;
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
        }
      }
    }
  }

  damagePlayer(amount, pushX, pushY) {
    const p = this.player;
    p.hp = Math.max(0, p.hp - amount);
    p.hurtInvuln = PLAYER_DEFAULTS.invulnAfterHit;
    p.hitFlash = 0.16;
    p.emotion = 'hurt';
    p.emotionTimer = 0.65;
    p.squashX = 0.72;
    p.squashY = 1.28;
    p.x = Math.max(WORLD.padding, Math.min(WORLD.width - WORLD.padding, p.x + pushX * 14));
    p.y = Math.max(WORLD.padding, Math.min(WORLD.height - WORLD.padding, p.y + pushY * 14));

    this.screenShake = Math.max(this.screenShake, 9);
    this.floatingTexts.push(createFloatingText(p.x, p.y - 36, `-${amount}`, '#ff4d6d', 22));

    if (p.hp <= 0) {
      this.gameOver = true;
      sound.playGameOver(); // Stops hurt SFX and plays /audio/cat-laugh-meme-1.mp3
      this.emitHudSnapshot();
      this.callbacks.onGameOver?.(this.buildSummary());
    } else {
      sound.playHurt(); // Plays /audio/dry-fart.mp3 with 1.25s cooldown
    }
  }

  updateXpGems(dt) {
    const p = this.player;
    const magnetR2 = p.xpMagnetRadius * p.xpMagnetRadius;

    for (let i = this.xpGems.length - 1; i >= 0; i--) {
      const g = this.xpGems[i];
      g.vx *= Math.exp(-6 * dt);
      g.vy *= Math.exp(-6 * dt);

      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const d2 = dx * dx + dy * dy;

      if (d2 <= magnetR2) {
        g.magnetized = true;
      }

      if (g.magnetized) {
        const dist = Math.sqrt(d2) || 1;
        g.x += (dx / dist) * 460 * dt;
        g.y += (dy / dist) * 460 * dt;
      } else {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
      }

      if (d2 <= (p.radius + g.radius + 6) ** 2) {
        this.xpGems.splice(i, 1);
        this.addXp(g.value);
        sound.playPickup();
      }
    }
  }

  updateChests(dt) {
    const p = this.player;
    const magnetR2 = (p.xpMagnetRadius + 40) ** 2;

    for (let i = this.chests.length - 1; i >= 0; i--) {
      const c = this.chests[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.chests.splice(i, 1);
        continue;
      }

      const dx = p.x - c.x;
      const dy = p.y - c.y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= magnetR2) {
        c.magnetized = true;
      }
      if (c.magnetized) {
        const dist = Math.sqrt(d2) || 1;
        c.x += (dx / dist) * 320 * dt;
        c.y += (dy / dist) * 320 * dt;
      }

      if (d2 <= (p.radius + c.radius + 8) ** 2) {
        this.chests.splice(i, 1);
        p.hp = Math.min(p.maxHp, p.hp + 25);
        p.buffTimer = TIMING.bossBuffDurationSec;
        p.emotion = 'excited';
        p.emotionTimer = 1.4;
        this.score += 150;
        sound.playPowerUp();
        this.floatingTexts.push(
          createFloatingText(p.x, p.y - 52, '+50% DMG & RAPID FIRE! +25 HP', '#ffd23f', 21)
        );

        // Immediately grant an extra Level-Up upgrade card choice
        this.awaitingUpgrade = true;
        this.emitHudSnapshot();
        this.callbacks.onLevelUp?.(this.level, true);
      }
    }
  }

  addXp(amount) {
    this.xp += amount;
    this.score += amount;

    if (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.round(this.xpToNext * 1.32 + 20);
      this.player.emotion = 'excited';
      this.player.emotionTimer = 1.0;
      this.awaitingUpgrade = true;
      sound.playLevelUp();
      this.emitHudSnapshot();
      this.callbacks.onLevelUp?.(this.level, false);
    }
  }

  updateEffects(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const ring = this.shockwaves[i];
      ring.life -= dt;
      const progress = 1 - ring.life / ring.maxLife;
      ring.radius = 18 + (ring.maxRadius - 18) * progress;
      if (ring.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.exp(-5 * dt);
      pt.vy *= Math.exp(-5 * dt);
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.vy *= Math.exp(-3 * dt);
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  buildSummary() {
    return {
      characterId: this.characterId,
      score: Math.round(this.score),
      survivalTimeSec: Math.round(this.elapsedSec * 10) / 10,
      kills: this.kills,
      maxLevel: this.level,
      upgradesPicked: [...this.upgradesPicked],
    };
  }

  emitHudSnapshot() {
    const boss = this.enemies.find((e) => e.type === 'skeleton');
    const charDef = CHARACTERS[this.characterId] || CHARACTERS.fox;
    this.callbacks.onHudUpdate?.({
      characterId: this.characterId,
      characterName: charDef.name,
      weaponName: charDef.weapon,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      xp: Math.round(this.xp),
      xpToNext: this.xpToNext,
      level: this.level,
      score: Math.round(this.score),
      kills: this.kills,
      wave: this.waveNumber,
      survivalTimeSec: this.elapsedSec,
      dashCooldownRatio: this.player.dashCooldownTimer / PLAYER_DEFAULTS.dashCooldown,
      buffTimer: this.player.buffTimer,
      paused: this.paused,
      awaitingUpgrade: this.awaitingUpgrade,
      gameOver: this.gameOver,
      boss: boss ? { name: boss.name, hp: Math.max(0, Math.ceil(boss.hp)), maxHp: boss.maxHp } : null,
      orbitHammers: this.player.orbitHammerCount,
      shockwaveLevel: this.player.shockwaveLevel,
    });
  }

  render() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 1.6 : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 1.6 : 0;

    const camX = Math.max(0, Math.min(WORLD.width - this.viewW, this.player.x - this.viewW / 2)) + shakeX;
    const camY = Math.max(0, Math.min(WORLD.height - this.viewH, this.player.y - this.viewH / 2)) + shakeY;

    drawArena(ctx, camX, camY, this.viewW, this.viewH);

    ctx.save();
    ctx.translate(-camX, -camY);

    for (let i = 0; i < this.shockwaves.length; i++) drawShockwave(ctx, this.shockwaves[i]);
    for (let i = 0; i < this.xpGems.length; i++) drawXpGem(ctx, this.xpGems[i], this.elapsedSec);
    for (let i = 0; i < this.chests.length; i++) drawPowerUpChest(ctx, this.chests[i], this.elapsedSec);
    for (let i = 0; i < this.particles.length; i++) drawParticle(ctx, this.particles[i]);
    for (let i = 0; i < this.enemies.length; i++) drawEnemy(ctx, this.enemies[i], this.elapsedSec);

    drawOrbitingHammers(ctx, this.player);
    drawPlayer(ctx, this.player, this.elapsedSec);

    for (let i = 0; i < this.projectiles.length; i++) drawProjectile(ctx, this.projectiles[i]);
    for (let i = 0; i < this.floatingTexts.length; i++) drawFloatingText(ctx, this.floatingTexts[i]);

    ctx.restore();
  }
}
