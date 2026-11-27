import React, { useEffect, useRef, useState } from 'react';
import './BibbleTulipGarden.css';

export type TulipTheme = 'bibble' | 'white' | 'pink';

interface BibbleTulipGardenProps {
  theme?: TulipTheme;
  replayKey?: number;
}

const THEME_PALETTES: Record<TulipTheme, string[]> = {
  bibble: ['#60efff', '#7dd3fc', '#818cf8', '#a855f7', '#d8b4fe'],
  white: ['#ffffff', '#fef08a', '#e2e8f0', '#bae6fd'],
  pink: ['#fecdd3', '#fb7185', '#f472b6', '#ffe4e6'],
};

const TULIP_CONFIGS = [
  {
    id: 1,
    className: 'tulip--1',
    stemH: '45vmin',
    tilt: '-11deg',
    delay: '0.25s',
    delaySec: 0.25,
    scale: 0.92,
    sparkles: 6,
    hasLeftBase: true,
    hasRightBase: true,
  },
  {
    id: 2,
    className: 'tulip--2',
    stemH: '55vmin',
    tilt: '0deg',
    delay: '0s',
    delaySec: 0,
    scale: 1.08,
    sparkles: 8,
    hasLeftBase: true,
    hasRightBase: true,
  },
  {
    id: 3,
    className: 'tulip--3',
    stemH: '47vmin',
    tilt: '11deg',
    delay: '0.35s',
    delaySec: 0.35,
    scale: 0.95,
    sparkles: 6,
    hasLeftBase: true,
    hasRightBase: true,
  },
  {
    id: 4,
    className: 'tulip--4',
    stemH: '36vmin',
    tilt: '-20deg',
    delay: '0.55s',
    delaySec: 0.55,
    scale: 0.78,
    sparkles: 4,
    hasLeftBase: true,
    hasRightBase: false,
  },
  {
    id: 5,
    className: 'tulip--5',
    stemH: '38vmin',
    tilt: '19deg',
    delay: '0.65s',
    delaySec: 0.65,
    scale: 0.8,
    sparkles: 4,
    hasLeftBase: false,
    hasRightBase: true,
  },
];

export const BibbleTulipGarden: React.FC<BibbleTulipGardenProps> = ({
  theme = 'bibble',
  replayKey = 0,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const themeRef = useRef<TulipTheme>(theme);
  themeRef.current = theme;

  // Trigger CSS animation start & replay
  useEffect(() => {
    setIsLoaded(false);
    const timer = window.setTimeout(() => {
      setIsLoaded(true);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [replayKey]);

  // Interactive Starfield & Bioluminescent Firefly Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = stage.clientWidth || window.innerWidth);
    let height = (canvas.height = stage.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!stage || !canvas) return;
      width = canvas.width = stage.clientWidth || window.innerWidth;
      height = canvas.height = stage.clientHeight || window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Twinkling Stars
    const stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      radius: Math.random() * 1.3 + 0.3,
      alpha: Math.random() * 0.75 + 0.15,
      twinkleSpeed: Math.random() * 0.018 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));

    interface Firefly {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      alpha: number;
      phase: number;
      life: number | null;
    }

    const createFirefly = (x?: number, y?: number, isBurst = false): Firefly => {
      const palette = THEME_PALETTES[themeRef.current] || THEME_PALETTES.bibble;
      return {
        x: x ?? Math.random() * width,
        y: y ?? height * 0.35 + Math.random() * (height * 0.65),
        vx: isBurst
          ? (Math.random() - 0.5) * 2.8
          : (Math.random() - 0.5) * 0.45,
        vy: isBurst
          ? -(Math.random() * 2.4 + 0.6)
          : -(Math.random() * 0.55 + 0.18),
        radius: Math.random() * 2.5 + 1.1,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
        life: isBurst ? 1 : null,
      };
    };

    const fireflies: Firefly[] = Array.from({ length: 52 }, () => createFirefly());
    const burstParticles: Firefly[] = [];

    // Schedule synchronized pollen fountain when each tulip blooms at the end
    const bloomTimers = TULIP_CONFIGS.map((cfg) =>
      window.setTimeout(() => {
        if (!stage) return;
        const head = stage.querySelector(`.${cfg.className} .tulip__head`);
        if (!head) return;
        const stageRect = stage.getBoundingClientRect();
        const rect = head.getBoundingClientRect();
        const centerX = rect.left - stageRect.left + rect.width / 2;
        const centerY = rect.top - stageRect.top + rect.height * 0.35;
        for (let i = 0; i < 18; i++) {
          burstParticles.push(createFirefly(centerX, centerY, true));
        }
      }, (cfg.delaySec + 2.75) * 1000)
    );

    const handlePointerDown = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (e.clientY > rect.bottom || e.clientY < rect.top) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (let i = 0; i < 14; i++) {
        burstParticles.push(createFirefly(x, y, true));
      }
    };

    let lastMove = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove > 75) {
        const rect = stage.getBoundingClientRect();
        if (e.clientY > rect.bottom || e.clientY < rect.top) return;
        lastMove = now;
        burstParticles.push(
          createFirefly(e.clientX - rect.left, e.clientY - rect.top, true)
        );
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);

    let animFrameId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling Stars
      for (const s of stars) {
        s.phase += s.twinkleSpeed;
        const currentAlpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${currentAlpha.toFixed(3)})`;
        ctx.fill();
      }

      // 2. Floating Bioluminescent Fireflies
      const palette = THEME_PALETTES[themeRef.current] || THEME_PALETTES.bibble;
      for (const f of fireflies) {
        f.phase += 0.025;
        f.x += f.vx + Math.sin(f.phase) * 0.25;
        f.y += f.vy;

        if (f.y < -20) {
          f.y = height + 10;
          f.x = Math.random() * width;
          f.color = palette[Math.floor(Math.random() * palette.length)];
        }
        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;

        const glowAlpha = 0.45 + 0.55 * Math.sin(f.phase);
        ctx.save();
        ctx.globalAlpha = glowAlpha;
        ctx.shadowBlur = 14;
        ctx.shadowColor = f.color;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Interactive & Bloom-Burst Sparkles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.012;
        if (p.life !== null) {
          p.life -= 0.016;
          if (p.life <= 0) {
            burstParticles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animFrameId = window.requestAnimationFrame(render);
    };

    animFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      bloomTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [replayKey]);

  return (
    <div
      ref={stageRef}
      className={`bibble-garden-stage ${isLoaded ? '' : 'not-loaded'}`}
      data-theme={theme}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="particle-canvas" />

      <div className="night-sky">
        <div className="aurora aurora--1" />
        <div className="aurora aurora--2" />
        <div className="moon-glow" />
      </div>

      <div className="garden">
        <div className="ground-mist" />

        <div key={replayKey} className="flowers">
          {TULIP_CONFIGS.map((t) => (
            <div
              key={t.id}
              className={`tulip ${t.className}`}
              style={
                {
                  '--stem-h': t.stemH,
                  '--tilt': t.tilt,
                  '--delay': t.delay,
                  '--scale': t.scale,
                } as React.CSSProperties
              }
            >
              <div className="tulip__head-wrap">
                <div className="tulip__head">
                  <div className="tulip__bloom-halo" />
                  <div className="tulip__core-glow" />
                  <div className="tulip__stamen-group">
                    <span className="tulip__stamen tulip__stamen--left" />
                    <span className="tulip__stamen tulip__stamen--center" />
                    <span className="tulip__stamen tulip__stamen--right" />
                  </div>
                  <div className="tulip__petal tulip__petal--back-left" />
                  <div className="tulip__petal tulip__petal--back-right" />
                  <div className="tulip__petal tulip__petal--inner" />
                  <div className="tulip__petal tulip__petal--left" />
                  <div className="tulip__petal tulip__petal--right" />
                  <div className="tulip__petal tulip__petal--center" />
                  <div className="tulip__calyx" />
                  <div className="tulip__sparkles">
                    {Array.from({ length: t.sparkles }, (_, idx) => (
                      <span
                        key={idx}
                        style={{ '--i': idx + 1 } as React.CSSProperties}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="tulip__stem">
                <div className="tulip__stem-leaf tulip__stem-leaf--left" />
                <div className="tulip__stem-leaf tulip__stem-leaf--right" />
                {t.hasLeftBase && (
                  <div className="tulip__stem-leaf tulip__stem-leaf--base-left" />
                )}
                {t.hasRightBase && (
                  <div className="tulip__stem-leaf tulip__stem-leaf--base-right" />
                )}
              </div>
            </div>
          ))}

          <div className="foliage">
            <div className="grass-blade grass-blade--1" />
            <div className="grass-blade grass-blade--2" />
            <div className="grass-blade grass-blade--3" />
            <div className="grass-blade grass-blade--4" />
            <div className="grass-blade grass-blade--5" />
            <div className="grass-blade grass-blade--6" />
          </div>
        </div>
      </div>
    </div>
  );
};
