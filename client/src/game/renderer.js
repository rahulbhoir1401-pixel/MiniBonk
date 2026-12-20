import { CHARACTERS, PALETTE, WORLD } from './constants.js';

// Multi-part procedural cartoon renderer using thick dark outlines (#1e1b2e),
// cel-shading, expressive emotions, limbs, tails, wings, and animated props.

const INK = PALETTE.outline;

export function drawArena(ctx, camX, camY, viewW, viewH) {
  ctx.fillStyle = PALETTE.arenaBorder;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(-camX, -camY);

  ctx.fillStyle = PALETTE.grassBase;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  const tile = 110;
  ctx.fillStyle = PALETTE.grassStripe;
  const startCol = Math.max(0, Math.floor(camX / tile));
  const endCol = Math.min(Math.ceil(WORLD.width / tile), Math.ceil((camX + viewW) / tile));
  const startRow = Math.max(0, Math.floor(camY / tile));
  const endRow = Math.min(Math.ceil(WORLD.height / tile), Math.ceil((camY + viewH) / tile));

  for (let row = startRow; row < endRow; row++) {
    for (let col = startCol; col < endCol; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(col * tile, row * tile, tile, tile);
      }
      if ((row * 7 + col * 13) % 5 === 0) {
        const tx = col * tile + 42;
        const ty = row * tile + 54;
        ctx.fillStyle = PALETTE.grassDot;
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.arc(tx + 9, ty - 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.grassStripe;
      }
    }
  }

  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.strokeRect(0, 0, WORLD.width, WORLD.height);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffda6a';
  ctx.strokeRect(10, 10, WORLD.width - 20, WORLD.height - 20);

  ctx.restore();
}

export function drawXpGem(ctx, gem, time) {
  const bob = Math.sin(time * 6 + gem.bobPhase) * 3;
  ctx.save();
  ctx.translate(gem.x, gem.y + bob);

  ctx.fillStyle = 'rgba(30, 27, 46, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 9 - bob, gem.radius * 0.9, gem.radius * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const r = gem.radius;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.25);
  ctx.lineTo(r * 0.95, 0);
  ctx.lineTo(0, r * 1.25);
  ctx.lineTo(-r * 0.95, 0);
  ctx.closePath();
  ctx.fillStyle = gem.value >= 25 ? '#a78bfa' : PALETTE.xpGem;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.65);
  ctx.lineTo(r * 0.35, -r * 0.1);
  ctx.lineTo(0, r * 0.25);
  ctx.lineTo(-r * 0.35, -r * 0.1);
  ctx.closePath();
  ctx.fillStyle = PALETTE.xpGemHighlight;
  ctx.fill();

  ctx.restore();
}

export function drawPowerUpChest(ctx, chest, time) {
  const bob = Math.sin(time * 5 + chest.bobPhase) * 5;
  const pulse = 1 + Math.sin(time * 8) * 0.08;

  ctx.save();
  ctx.translate(chest.x, chest.y);

  // Golden aura ring
  ctx.fillStyle = `rgba(255, 210, 63, ${0.28 + Math.sin(time * 7) * 0.12})`;
  ctx.beginPath();
  ctx.arc(0, bob, 32 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Ground shadow
  ctx.fillStyle = 'rgba(30, 27, 46, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);
  ctx.scale(pulse, pulse);

  // Chest body
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-18, -11, 36, 26, 6);
  ctx.fill();
  ctx.stroke();

  // Chest lid band
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(-19, -15, 38, 11, 5);
  ctx.fill();
  ctx.stroke();

  // Center golden star clasp
  drawStar(ctx, 0, 1, 5, 9, 4.5, '#fef08a', INK, 2.2);

  // Floating "POWER-UP!" sparkle
  ctx.font = '900 10px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeText('POWER-UP!', 0, -24);
  ctx.fillStyle = '#fef08a';
  ctx.fillText('POWER-UP!', 0, -24);

  ctx.restore();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke, lineWidth = 2) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function drawPlayer(ctx, p, time) {
  const charDef = CHARACTERS[p.characterId] || CHARACTERS.fox;
  const isMoving = Math.hypot(p.vx, p.vy) > 15;
  const bob = isMoving ? Math.abs(Math.sin(p.walkCycle)) * -5.5 : Math.sin(time * 3.5) * -2;
  const flipX = p.facingX < 0 ? -1 : 1;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Power-Up buff golden aura
  if (p.buffTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#ffd23f';
    ctx.fillStyle = 'rgba(255, 210, 63, 0.18)';
    ctx.lineWidth = 3.5;
    const auraR = p.radius + 14 + Math.sin(time * 12) * 3;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Dash speed trail
  if (p.dashTimer > 0) {
    ctx.save();
    ctx.fillStyle = charDef.trailColor;
    for (let i = 1; i <= 2; i++) {
      ctx.globalAlpha = 0.55 - i * 0.18;
      ctx.beginPath();
      ctx.arc(-p.dashDirX * i * 16, -p.dashDirY * i * 16, p.radius * (1 - i * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(30, 27, 46, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, p.radius + 1, p.radius * 0.95, p.radius * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Apply bob, squash-and-stretch, and monkey dash spin
  ctx.translate(0, bob);
  ctx.scale(p.squashX, p.squashY);
  if (p.dashTimer > 0 && p.characterId === 'monkey') {
    ctx.rotate(time * 24 * flipX);
  }

  if (p.characterId === 'monkey') {
    drawMonkeyHero(ctx, p, time, isMoving, flipX);
  } else if (p.characterId === 'modiji') {
    drawModijiHero(ctx, p, time, isMoving, flipX);
  } else {
    drawFoxHero(ctx, p, time, isMoving, flipX);
  }

  // Shared hurt sweat drop overlay when hit
  if (p.emotion === 'hurt') {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18 * flipX, -22);
    ctx.quadraticCurveTo(24 * flipX, -11, 18 * flipX, -9);
    ctx.quadraticCurveTo(12 * flipX, -11, 18 * flipX, -22);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawSharedEyes(ctx, p, eyeLx, eyeRx, eyeY, r = 3.2) {
  if (p.emotion === 'hurt') {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(eyeLx, eyeY, r + 2, 0, Math.PI * 2);
    ctx.arc(eyeRx, eyeY, r + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(eyeLx, eyeY, 1.8, 0, Math.PI * 2);
    ctx.arc(eyeRx, eyeY, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.emotion === 'excited') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeLx, eyeY + 1, r + 0.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeRx, eyeY + 1, r + 0.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(eyeLx, eyeY, r * 0.85, r * 1.15, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeRx, eyeY, r * 0.85, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(eyeLx - 1, eyeY - 1.3, 1.2, 0, Math.PI * 2);
    ctx.arc(eyeRx - 1, eyeY - 1.3, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 1. WIZARD FOX
function drawFoxHero(ctx, p, time, isMoving, flipX) {
  const swing = isMoving ? Math.sin(p.walkCycle) * 7 : 0;
  const flash = p.hitFlash > 0;
  const hurt = p.emotion === 'hurt';
  const fur = flash ? '#fff' : hurt ? '#ff9f87' : '#f97316';
  const furShade = flash ? '#fff' : '#c2410c';
  const cream = flash ? '#fff' : '#ffedd5';
  const robe = flash ? '#fff' : '#2563eb';
  const robeDark = flash ? '#fff' : '#1d4ed8';

  ctx.save();
  ctx.scale(flipX, 1);

  // Fluffy wagging white-tipped tail
  const tailWag = Math.sin(time * (isMoving ? 14 : 6)) * 0.25;
  ctx.save();
  ctx.translate(-12, 8);
  ctx.rotate(-0.45 + tailWag);
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-22, -14, -30, 2);
  ctx.quadraticCurveTo(-18, 16, 0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // White tail tip
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-25, 2, 7.5, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Feet
  ctx.fillStyle = '#7c2d12';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-7, 20 + swing * 0.45, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 20 - swing * 0.45, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing blue wizard robe
  const robeSway = isMoving ? Math.sin(p.walkCycle) * 2.5 : 0;
  ctx.fillStyle = robe;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.lineTo(17 + robeSway, 19);
  ctx.lineTo(-17 + robeSway, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold robe trim
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-15 + robeSway * 0.8, 13, 30, 4.5);
  ctx.strokeStyle = robeDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(robeSway, 17);
  ctx.stroke();

  // Pointy fox ears
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  [-11, 11].forEach((ex, idx) => {
    const bobEar = Math.sin(time * 9 + idx) * (isMoving ? 2 : 0.6);
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(ex - 7, -11);
    ctx.lineTo(ex + (idx === 0 ? -5 : 5), -30 + bobEar);
    ctx.lineTo(ex + 7, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cream inner ear
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.moveTo(ex - 3.5, -13);
    ctx.lineTo(ex + (idx === 0 ? -2.5 : 2.5), -24 + bobEar);
    ctx.lineTo(ex + 3.5, -13);
    ctx.closePath();
    ctx.fill();
  });

  // Fox head
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(0, -6, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cel shade on head side
  ctx.fillStyle = furShade;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(6, -1, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cream fox cheeks/muzzle
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(2, -1, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute fox nose
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(5, -2.5, 3.2, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  drawSharedEyes(ctx, p, -5, 8, -9, 2.9);

  if (p.emotion === 'focused') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-9, -15);
    ctx.lineTo(-2, -13);
    ctx.moveTo(12, -15);
    ctx.lineTo(5, -13);
    ctx.stroke();
  } else if (p.emotion === 'happy' || p.emotion === 'excited') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(4, 0, 4, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  // Pointed blue Wizard Hat with gold stars
  ctx.fillStyle = '#1d4ed8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  // Brim
  ctx.beginPath();
  ctx.ellipse(0, -17, 21, 6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cone
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(-13, -17);
  ctx.quadraticCurveTo(-4, -40, 10, -45);
  ctx.quadraticCurveTo(8, -28, 13, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Hat stars
  drawStar(ctx, -1, -27, 5, 4.5, 2, '#fde047', null);
  drawStar(ctx, 5, -35, 5, 3.2, 1.5, '#fde047', null);

  ctx.restore();

  // Magic wand / stick aimed toward nearest enemy
  const aimAngle = Math.atan2(p.facingY, p.facingX);
  ctx.save();
  ctx.rotate(aimAngle);
  const thrust = p.attackAnim * 10 - p.recoil * 4;
  ctx.translate(15 + thrust, 4);

  // Wooden wand stick
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(0, -3, 24, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Glowing arcane orb tip
  const tipGlow = p.muzzleFlash > 0 ? 11 : 6.5;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.beginPath();
  ctx.arc(25, 0, tipGlow + 3, 0, Math.PI * 2);
  ctx.fill();
  drawStar(ctx, 25, 0, 4, tipGlow, 3.5, '#e0f2fe', '#0284c7', 2);
  ctx.restore();
}

// 2. BANANA MONKEY
function drawMonkeyHero(ctx, p, time, isMoving, flipX) {
  const swing = isMoving ? Math.sin(p.walkCycle) * 8 : 0;
  const flash = p.hitFlash > 0;
  const hurt = p.emotion === 'hurt';
  const fur = flash ? '#fff' : hurt ? '#ff9f9f' : '#8b5a2b';
  const tan = flash ? '#fff' : '#fde68a';

  ctx.save();
  ctx.scale(flipX, 1);

  // Curly tail bouncing behind
  const tailBob = Math.sin(time * (isMoving ? 14 : 6)) * 4;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 10);
  ctx.bezierCurveTo(-28, 12 + tailBob, -34, -8 + tailBob, -20, -8 + tailBob);
  ctx.stroke();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Back arm
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-10, 3);
  ctx.lineTo(-18, 12 - swing * 0.6);
  ctx.stroke();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Feet
  ctx.fillStyle = tan;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-7, 20 + swing * 0.5, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 20 - swing * 0.5, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Monkey torso + tan belly
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 7, 14, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tan;
  ctx.beginPath();
  ctx.ellipse(2, 8, 8.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Round monkey ears
  [-15, 15].forEach((ex) => {
    ctx.fillStyle = fur;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, -10, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tan;
    ctx.beginPath();
    ctx.arc(ex, -10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Head
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, -10, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Little head tuft
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.quadraticCurveTo(0, -33, 5, -24);
  ctx.fill();
  ctx.stroke();

  // Tan heart-shaped face mask + muzzle
  ctx.fillStyle = tan;
  ctx.beginPath();
  ctx.ellipse(1, -5, 11.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & cheeky grin
  drawSharedEyes(ctx, p, -4, 6.5, -10, 2.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (p.emotion === 'hurt') {
    ctx.ellipse(1, -0.5, 4, 4.5, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(2, -3, 6.5, 0.1 * Math.PI, 0.9 * Math.PI);
  }
  ctx.stroke();

  ctx.restore();

  // Throwing arm + banana ready pose
  const aimAngle = Math.atan2(p.facingY, p.facingX);
  ctx.save();
  ctx.rotate(aimAngle);
  const whip = Math.sin(p.attackAnim * Math.PI) * 0.9;
  ctx.translate(10, 4);
  ctx.rotate(-whip);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Hand holding a tiny yellow banana
  ctx.save();
  ctx.translate(17, 0);
  ctx.rotate(0.5);
  drawMiniBanana(ctx, 0.65);
  ctx.restore();

  ctx.restore();
}

// 3. MODIJI (Parody / Educational Cartoon Demo)
function drawModijiHero(ctx, p, time, isMoving, flipX) {
  const swing = isMoving ? Math.sin(p.walkCycle) * 7 : 0;
  const flash = p.hitFlash > 0;
  const hurt = p.emotion === 'hurt';
  const skin = flash ? '#fff' : hurt ? '#ff9f9f' : '#f1c27d';
  const kurta = flash ? '#fff' : '#fff7ed';
  const vest = flash ? '#fff' : '#f97316';
  const beard = flash ? '#fff' : '#f8fafc';

  ctx.save();
  ctx.scale(flipX, 1);

  // Back arm
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(-18, 12 - swing * 0.5);
  ctx.stroke();
  ctx.strokeStyle = kurta;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Feet / sandals
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-6, 21 + swing * 0.4, 6.5, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 21 - swing * 0.4, 6.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White kurta torso
  ctx.fillStyle = kurta;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-14, -1, 28, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Saffron Nehru Jacket vest overlay
  ctx.fillStyle = vest;
  ctx.beginPath();
  ctx.roundRect(-13.5, -1, 12, 19, 4);
  ctx.roundRect(1.5, -1, 12, 19, 4);
  ctx.fill();
  ctx.stroke();

  // Little pocket square
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(5, 4, 5, 3);

  // Head
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.3;
  ctx.beginPath();
  ctx.arc(0, -12, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White hair swoop
  ctx.fillStyle = beard;
  ctx.beginPath();
  ctx.arc(0, -18, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neat white cartoon beard & mustache
  ctx.fillStyle = beard;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.quadraticCurveTo(-12, 5, 0, 7);
  ctx.quadraticCurveTo(12, 5, 12, -10);
  ctx.quadraticCurveTo(0, -4, -12, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mustache arch
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-3, -6, 5.5, 2.6, -0.15, 0, Math.PI * 2);
  ctx.ellipse(4, -6, 5.5, 2.6, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glasses frames
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.roundRect(-10, -16, 9, 7, 2.5);
  ctx.roundRect(2, -16, 9, 7, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, -13);
  ctx.lineTo(2, -13);
  ctx.stroke();

  drawSharedEyes(ctx, p, -5.5, 6.5, -12.5, 2.1);

  // Expressive eyebrows
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-9, -18.5);
  ctx.lineTo(-2, p.emotion === 'focused' ? -17 : -19);
  ctx.moveTo(2, p.emotion === 'focused' ? -17 : -19);
  ctx.lineTo(10, -18.5);
  ctx.stroke();

  ctx.restore();

  // Waving / pointing hand tossing speech bubbles
  const aimAngle = Math.atan2(p.facingY, p.facingX);
  ctx.save();
  ctx.rotate(aimAngle);
  const pointPush = p.attackAnim * 7;
  ctx.translate(12 + pointPush, 3);
  const wave = Math.sin(time * 8) * 0.15;
  ctx.rotate(wave);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.strokeStyle = kurta;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(16, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMiniBanana(ctx, scale = 1) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(2, 14, 14, -6);
  ctx.quadraticCurveTo(2, 3, -12, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Brown banana tip
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(-12, -8, 2.4, 0, Math.PI * 2);
  ctx.arc(14, -6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.type === 'snake') {
    drawSnakeEnemy(ctx, e, time);
  } else if (e.type === 'bat') {
    drawBatEnemy(ctx, e, time);
  } else if (e.type === 'skeleton') {
    drawSkeletonBoss(ctx, e, time);
  } else {
    drawSlimeCubeEnemy(ctx, e, time);
  }

  // Mini HP bar above damaged regular enemies
  if (e.type !== 'skeleton' && e.hp < e.maxHp) {
    const barW = e.radius * 1.8;
    const barH = 5;
    const pct = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = INK;
    ctx.fillRect(-barW / 2 - 1, -e.radius - 16, barW + 2, barH + 2);
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(-barW / 2, -e.radius - 15, barW * pct, barH);
  }

  ctx.restore();
}

// 1. SLIME CUBE
function drawSlimeCubeEnemy(ctx, e, time) {
  const hop = Math.abs(Math.sin(time * 7.5 + e.hopPhase)) * -6;
  const boingX = 1 + Math.sin(time * 7.5 + e.hopPhase) * 0.08;
  const boingY = 1 - Math.sin(time * 7.5 + e.hopPhase) * 0.08;
  const wobble = e.hitFlash > 0 ? Math.sin(time * 50) * 0.14 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(30, 27, 46, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius - 1, e.radius * 0.95, e.radius * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hop);
  ctx.rotate(wobble);
  ctx.scale(e.squashX * boingX, e.squashY * boingY);

  const s = e.radius * 1.05;
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : 'rgba(34, 211, 238, 0.88)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-s, -s, s * 2, s * 2, 10);
  ctx.fill();
  ctx.stroke();

  // Inner jelly shine + bubbles
  if (e.hitFlash <= 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.roundRect(-s + 5, -s + 5, s * 0.65, s * 0.35, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.48, -s * 0.32, 3.2, 0, Math.PI * 2);
    ctx.arc(-s * 0.42, s * 0.45, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Goopy grumpy face
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-6, -2, 3.2, 0, Math.PI * 2);
  ctx.arc(6, -2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, -9);
  ctx.lineTo(-3, -6);
  ctx.moveTo(11, -9);
  ctx.lineTo(3, -6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 10, 5.5, 1.1 * Math.PI, 1.9 * Math.PI);
  ctx.stroke();
}

// 2. SNAKE
function drawSnakeEnemy(ctx, e, time) {
  ctx.save();
  ctx.rotate(e.moveAngle || 0);
  const flash = e.hitFlash > 0;

  // Slithering body segments trailing behind head
  const segCount = 5;
  for (let i = segCount; i >= 1; i--) {
    const waveY = Math.sin(time * 13 + e.hopPhase - i * 0.9) * (3 + i * 1.4);
    const segX = -i * 9.5;
    const segR = Math.max(5.5, 13.5 - i * 1.6);

    // Ground shadow
    ctx.fillStyle = 'rgba(30, 27, 46, 0.18)';
    ctx.beginPath();
    ctx.ellipse(segX, waveY + 10, segR * 0.9, segR * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = flash ? '#fff' : i % 2 === 0 ? '#4ade80' : '#16a34a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(segX, waveY, segR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Flickering red forked tongue
  if (Math.sin(time * 16 + e.hopPhase) > -0.2) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(25, 0);
    ctx.moveTo(25, 0);
    ctx.lineTo(30, -4);
    ctx.moveTo(25, 0);
    ctx.lineTo(30, 4);
    ctx.stroke();
  }

  // Snake head
  ctx.fillStyle = flash ? '#fff' : '#22c55e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(4, 0, 14, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Angry yellow eyes
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(9, -6, 3.8, 0, Math.PI * 2);
  ctx.arc(9, 6, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(9.5, -8, 1.8, 4);
  ctx.fillRect(9.5, 4, 1.8, 4);

  ctx.restore();
}

// 3. FLYING BAT
function drawBatEnemy(ctx, e, time) {
  const hover = Math.sin(time * 7 + e.hopPhase) * 6 - 10;
  const flap = Math.sin(time * 18 + e.hopPhase) * 0.55;
  const flash = e.hitFlash > 0;

  // Ground shadow strictly below hovering bat
  ctx.fillStyle = 'rgba(30, 27, 46, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 16, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hover);
  ctx.scale(e.squashX, e.squashY);

  // Flapping bat wings
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(8, -2);
    ctx.rotate(-0.2 + flap);
    ctx.fillStyle = flash ? '#fff' : '#4338ca';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(16, -16, 28, -4);
    ctx.quadraticCurveTo(18, 2, 18, 8);
    ctx.quadraticCurveTo(10, 4, 8, 9);
    ctx.quadraticCurveTo(3, 5, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Pointy ears
  ctx.fillStyle = flash ? '#fff' : '#312e81';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(-14, -22);
  ctx.lineTo(-3, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(14, -22);
  ctx.lineTo(3, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = flash ? '#fff' : '#4f46e5';
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing yellow eyes
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-5, -2, 3.2, 0, Math.PI * 2);
  ctx.arc(5, -2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Tiny fangs
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-5, 5);
  ctx.lineTo(-3, 10);
  ctx.lineTo(-1, 5);
  ctx.moveTo(1, 5);
  ctx.lineTo(3, 10);
  ctx.lineTo(5, 5);
  ctx.fill();
}

// 4. SKELETON BOSS
function drawSkeletonBoss(ctx, e, time) {
  const stomp = Math.abs(Math.sin(time * 5.2 + e.hopPhase)) * -7;
  const legSwing = Math.sin(time * 5.2 + e.hopPhase) * 9;
  const jawChatter = Math.abs(Math.sin(time * 11)) * 4;
  const flash = e.hitFlash > 0;
  const bone = flash ? '#fff' : '#f1f5f9';

  // Glowing menace aura
  ctx.fillStyle = `rgba(168, 85, 247, ${0.18 + Math.sin(time * 6) * 0.08})`;
  ctx.beginPath();
  ctx.arc(0, stomp, e.radius + 16, 0, Math.PI * 2);
  ctx.fill();

  // Heavy ground shadow
  ctx.fillStyle = 'rgba(30, 27, 46, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius + 2, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, stomp);
  ctx.scale(e.squashX, e.squashY);

  // Purple royal cape behind boss
  ctx.fillStyle = '#7e22ce';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.lineTo(26, -12);
  ctx.lineTo(38, 36);
  ctx.lineTo(-38, 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bony stomping legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 18);
  ctx.lineTo(-14, 38 + legSwing * 0.5);
  ctx.moveTo(12, 18);
  ctx.lineTo(14, 38 - legSwing * 0.5);
  ctx.stroke();
  ctx.strokeStyle = bone;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Ribcage torso
  ctx.fillStyle = bone;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-20, -4, 40, 26, 8);
  ctx.fill();
  ctx.stroke();
  for (let r = 0; r < 3; r++) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, 3 + r * 7);
    ctx.lineTo(14, 3 + r * 7);
    ctx.stroke();
  }

  // Bony club arm
  ctx.save();
  ctx.translate(22, 4);
  ctx.rotate(Math.sin(time * 5.2) * 0.25 - 0.35);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, 6);
  ctx.stroke();
  ctx.strokeStyle = bone;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // Spiky wooden club
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(18, -14, 18, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Giant Cartoon Skull
  ctx.fillStyle = bone;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -24, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chattering jaw
  ctx.beginPath();
  ctx.roundRect(-14, -4 + jawChatter, 28, 12, 4);
  ctx.fill();
  ctx.stroke();
  for (let t = -8; t <= 8; t += 8) {
    ctx.beginPath();
    ctx.moveTo(t, -4 + jawChatter);
    ctx.lineTo(t, 7 + jawChatter);
    ctx.stroke();
  }

  // Hollow glowing eye sockets
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(-10, -25, 7, 8, -0.1, 0, Math.PI * 2);
  ctx.ellipse(10, -25, 7, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-10, -25, 3, 0, Math.PI * 2);
  ctx.arc(10, -25, 3, 0, Math.PI * 2);
  ctx.fill();

  // Nose triangle
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-4, -11);
  ctx.lineTo(4, -11);
  ctx.closePath();
  ctx.fill();

  // Golden boss crown
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-20, -45);
  ctx.lineTo(-24, -64);
  ctx.lineTo(-8, -53);
  ctx.lineTo(0, -70);
  ctx.lineTo(8, -53);
  ctx.lineTo(24, -64);
  ctx.lineTo(20, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function drawOrbitingHammers(ctx, player) {
  if (player.orbitHammerCount <= 0) return;
  const orbitRadius = 80;
  for (let i = 0; i < player.orbitHammerCount; i++) {
    const angle = player.orbitAngle + (i * Math.PI * 2) / player.orbitHammerCount;
    const hx = player.x + Math.cos(angle) * orbitRadius;
    const hy = player.y + Math.sin(angle) * orbitRadius;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle + Math.PI / 2);

    ctx.fillStyle = PALETTE.hammerHandle;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-3.5, -14, 7, 28, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.hammerHead;
    ctx.beginPath();
    ctx.roundRect(-14, -22, 28, 16, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-10, -19, 16, 4);
    ctx.restore();
  }
}

export function drawProjectile(ctx, proj) {
  ctx.save();
  ctx.translate(proj.x, proj.y);

  if (proj.projectileType === 'banana') {
    const arcLift = Math.sin(proj.arcPhase) * -7;
    ctx.translate(0, arcLift);
    ctx.rotate(proj.spin);
    drawMiniBanana(ctx, proj.isCrit ? 1.25 : 1.0);
  } else if (proj.projectileType === 'bubble') {
    const tilt = Math.sin(proj.spin) * 0.12;
    ctx.rotate(tilt);
    const label = proj.label || 'LIE!';
    const padW = Math.max(48, label.length * 7.8 + 16);
    const boxH = 24;

    ctx.fillStyle = proj.isCrit ? '#fef08a' : '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-padW / 2, -boxH / 2, padW, boxH, 9);
    ctx.fill();
    ctx.stroke();

    // Comic speech tail
    ctx.beginPath();
    ctx.moveTo(-6, boxH / 2 - 1);
    ctx.lineTo(-10, boxH / 2 + 7);
    ctx.lineTo(2, boxH / 2 - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 10.5px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = proj.isCrit ? '#b91c1c' : '#ea580c';
    ctx.fillText(label, 0, 1);
  } else {
    // Wizard Fox arcane magic orb / star
    ctx.rotate(proj.spin);
    ctx.fillStyle = proj.isCrit ? 'rgba(255, 234, 0, 0.45)' : 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius + 5, 0, Math.PI * 2);
    ctx.fill();
    drawStar(
      ctx,
      0,
      0,
      5,
      proj.radius + 3,
      proj.radius * 0.45,
      proj.isCrit ? '#fde047' : '#e0f2fe',
      proj.isCrit ? '#dc2626' : '#0284c7',
      2.2
    );
  }

  ctx.restore();
}

export function drawShockwave(ctx, ring) {
  const alpha = Math.max(0, ring.life / ring.maxLife);
  ctx.save();
  ctx.beginPath();
  ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
  ctx.lineWidth = 10 * alpha + 2;
  ctx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.85})`;
  ctx.stroke();
  ctx.lineWidth = 3 * alpha;
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.stroke();
  ctx.restore();
}

export function drawParticle(ctx, pt) {
  const alpha = Math.max(0, pt.life / pt.maxLife);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pt.color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, pt.radius * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFloatingText(ctx, ft) {
  const alpha = Math.max(0, ft.life / ft.maxLife);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `900 ${ft.size}px "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = INK;
  ctx.strokeText(ft.text, ft.x, ft.y);
  ctx.fillStyle = ft.color;
  ctx.fillText(ft.text, ft.x, ft.y);
  ctx.restore();
}
