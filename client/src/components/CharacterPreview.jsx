import React, { useEffect, useRef } from 'react';
import { createPlayer } from '../game/entities.js';
import { drawPlayer } from '../game/renderer.js';

// Animated cartoon hero preview card canvas using the exact gameplay renderer.
export default function CharacterPreview({ characterId = 'fox', size = 104 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const hero = createPlayer(characterId);
    hero.x = size / 2;
    hero.y = size / 2 + 10;

    let rafId = null;
    const start = performance.now();
    const emotions = ['happy', 'focused', 'excited'];

    function draw(now) {
      const t = (now - start) / 1000;
      hero.emotion = emotions[Math.floor(t / 2.2) % emotions.length];
      hero.vx = hero.emotion === 'focused' ? 40 : 0;
      hero.walkCycle = t * 9;
      hero.facingX = 1;
      hero.facingY = 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2 + 4, size * 0.36 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(hero.x, hero.y);
      const scale = size / 92;
      ctx.scale(scale, scale);
      ctx.translate(-hero.x, -hero.y);
      drawPlayer(ctx, hero, t);
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [characterId, size]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-preview-canvas"
      aria-label={`Animated ${characterId} preview`}
    />
  );
}
