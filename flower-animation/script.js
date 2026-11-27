window.addEventListener("DOMContentLoaded", () => {
  // Theme Palettes for Canvas Fireflies & Fairy Dust
  const THEME_PALETTES = {
    bibble: ["#60efff", "#7dd3fc", "#818cf8", "#a855f7", "#d8b4fe"],
    white: ["#ffffff", "#fef08a", "#e2e8f0", "#bae6fd"],
    pink: ["#fecdd3", "#fb7185", "#f472b6", "#ffe4e6"]
  };

  let currentTheme = document.body.getAttribute("data-theme") || "bibble";
  let bloomTimers = [];

  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Floating Bioluminescent Fireflies / Pollen Motes
  const FIREFLY_COUNT = 52;
  const createFirefly = (x, y, isBurst = false) => {
    const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.bibble;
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
      life: isBurst ? 1 : null
    };
  };

  const fireflies = Array.from({ length: FIREFLY_COUNT }, () =>
    createFirefly()
  );
  const burstParticles = [];

  // Trigger a fountain of glowing pollen from each tulip head when it blooms at the end
  const scheduleBloomBursts = () => {
    bloomTimers.forEach((id) => clearTimeout(id));
    bloomTimers = [];

    const tulips = document.querySelectorAll(".tulip");
    tulips.forEach((tulip) => {
      const delayStr = tulip.style.getPropertyValue("--delay") || "0s";
      const delaySec = parseFloat(delayStr) || 0;
      // Matches Stage 4 final bloom timing (calc(var(--delay) + 2.65s))
      const bloomTimeMs = (delaySec + 2.7) * 1000;

      const timerId = setTimeout(() => {
        const head = tulip.querySelector(".tulip__head");
        if (!head) return;
        const rect = head.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height * 0.35;
        for (let i = 0; i < 18; i++) {
          burstParticles.push(createFirefly(centerX, centerY, true));
        }
      }, bloomTimeMs);

      bloomTimers.push(timerId);
    });
  };

  // Start CSS blooming animations right after initial paint
  const startTimeout = setTimeout(() => {
    document.body.classList.remove("not-loaded");
    scheduleBloomBursts();
    clearTimeout(startTimeout);
  }, 150);

  // Theme Switcher Buttons
  const themeButtons = document.querySelectorAll("[data-theme-btn]");
  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTheme = btn.getAttribute("data-theme-btn");
      if (!targetTheme) return;
      currentTheme = targetTheme;
      document.body.setAttribute("data-theme", targetTheme);

      themeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Refresh firefly colors smoothly
      const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.bibble;
      fireflies.forEach((f) => {
        f.color = palette[Math.floor(Math.random() * palette.length)];
      });
    });
  });

  // Replay Bloom Animation Button
  const replayBtn = document.getElementById("replay-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      const currentFlowers = document.getElementById("flowers");
      if (!currentFlowers || !currentFlowers.parentNode) return;
      document.body.classList.add("not-loaded");
      // Replace with clone to cleanly restart all CSS keyframe animations
      const clone = currentFlowers.cloneNode(true);
      currentFlowers.parentNode.replaceChild(clone, currentFlowers);
      window.requestAnimationFrame(() => {
        setTimeout(() => {
          document.body.classList.remove("not-loaded");
          scheduleBloomBursts();
        }, 60);
      });
    });
  }

  // Background Twinkling Stars
  const STAR_COUNT = 85;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height * 0.78,
    radius: Math.random() * 1.3 + 0.3,
    alpha: Math.random() * 0.75 + 0.15,
    twinkleSpeed: Math.random() * 0.018 + 0.005,
    phase: Math.random() * Math.PI * 2
  }));

  // Spawn glowing fairy dust on pointer click or gentle drag
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".controls")) return;
    for (let i = 0; i < 14; i++) {
      burstParticles.push(createFirefly(e.clientX, e.clientY, true));
    }
  });

  let lastMove = 0;
  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - lastMove > 70) {
      lastMove = now;
      burstParticles.push(createFirefly(e.clientX, e.clientY, true));
    }
  });

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Twinkling Stars
    for (const s of stars) {
      s.phase += s.twinkleSpeed;
      const currentAlpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(224, 242, 254, ${currentAlpha.toFixed(3)})`;
      ctx.fill();
    }

    // 2. Draw Floating Bioluminescent Fireflies
    for (const f of fireflies) {
      f.phase += 0.025;
      f.x += f.vx + Math.sin(f.phase) * 0.25;
      f.y += f.vy;

      if (f.y < -20) {
        f.y = height + 10;
        f.x = Math.random() * width;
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

    // 3. Draw Interactive & Bloom-Burst Sparkles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy -= 0.012; // gentle upward float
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

    requestAnimationFrame(render);
  };

  requestAnimationFrame(render);
});
