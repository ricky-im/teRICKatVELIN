window.addEventListener("DOMContentLoaded", () => {
  const FLOWER_PALETTES = {
    "bibble-tulip": ["#60efff", "#7dd3fc", "#818cf8", "#a855f7", "#d8b4fe"],
    "100-rose-bouquet": ["#ffe4e6", "#fda4af", "#fb7185", "#f43f5e", "#fde047"],
    "baby-breath": ["#ffffff", "#f1f5f9", "#e0f2fe", "#bae6fd", "#fef08a"],
    lily: ["#fef08a", "#fda4af", "#f472b6", "#e879f9", "#ffffff"],
    peony: ["#fff1f2", "#fecdd3", "#fda4af", "#fb7185", "#fef08a"],
    grid: ["#60efff", "#fb7185", "#ffffff", "#fef08a", "#a855f7"]
  };

  const FLOWER_ASSETS = {
    "bibble-tulip": {
      title: "Blooming Bibble Tulips",
      subtitle: "Bioluminescent Cyan-Blue & Royal Violet Website Hero Asset",
      src: "assets/bibble-tulip.jpg",
      webPath: "/flowers/bibble-tulip.jpg"
    },
    "100-rose-bouquet": {
      title: "100 Blooming Rose Bouquet",
      subtitle: "Velvet Crimson, Ruby & Blush Grand Dome Website Hero Asset",
      src: "assets/100-rose-bouquet.jpg",
      webPath: "/flowers/100-rose-bouquet.jpg"
    },
    "baby-breath": {
      title: "Starlight Baby's Breath",
      subtitle: "Ethereal Double-White Gypsophila Cloud Website Hero Asset",
      src: "assets/baby-breath.jpg",
      webPath: "/flowers/baby-breath.jpg"
    },
    lily: {
      title: "Enchanted Stargazer Lilies",
      subtitle: "Recurved 6-Tepal Oriental Lilies & Golden Anthers Hero Asset",
      src: "assets/lily.jpg",
      webPath: "/flowers/lily.jpg"
    },
    peony: {
      title: "Imperial Double Peonies",
      subtitle: "Ruffled Blush-Pink & Coral Silk Petals Website Hero Asset",
      src: "assets/peony.jpg",
      webPath: "/flowers/peony.jpg"
    }
  };

  let currentFlower =
    document.body.getAttribute("data-flower") || "bibble-tulip";
  let burstTimer = null;

  const flowersContainer = document.getElementById("flowers");
  const titleEl = document.getElementById("flower-title");
  const subtitleEl = document.getElementById("flower-subtitle");

  // Render Single High-Resolution Hero Asset View
  const renderHeroAsset = (key) => {
    const item = FLOWER_ASSETS[key] || FLOWER_ASSETS["bibble-tulip"];
    return `
      <div class="hero-asset-stage" id="hero-stage">
        <div class="hero-asset__halo"></div>
        <div class="hero-asset__backlight"></div>
        <div class="hero-asset__frame">
          <img
            class="hero-asset__img"
            src="${item.src}"
            alt="${item.title}"
            draggable="false"
          />
        </div>
        <a
          class="hero-asset__badge"
          href="${item.src}"
          download="${key}.jpg"
          title="Download High-Resolution Website Asset"
        >
          <span>&#x2B07; Save HD Asset (<code>${item.webPath}</code>)</span>
        </a>
      </div>
    `;
  };

  // Render All-5 Website Assets Gallery Grid
  const renderGalleryGrid = () => {
    const cardsHtml = Object.entries(FLOWER_ASSETS)
      .map(
        ([key, item], idx) => `
        <article
          class="asset-card"
          data-select-card="${key}"
          style="--card-delay: ${(idx * 0.08).toFixed(2)}s"
        >
          <div class="asset-card__img-wrap">
            <img class="asset-card__img" src="${item.src}" alt="${item.title}" />
          </div>
          <div class="asset-card__body">
            <div>
              <h2 class="asset-card__title">${item.title}</h2>
              <p class="asset-card__path">${item.webPath}</p>
            </div>
            <a
              class="asset-card__dl"
              href="${item.src}"
              download="${key}.jpg"
              onclick="event.stopPropagation()"
            >
              &#x2B07; HD .jpg
            </a>
          </div>
        </article>
      `
      )
      .join("");

    return `<div class="asset-gallery-grid">${cardsHtml}</div>`;
  };

  // Interactive Particle Canvas (Stars + Bioluminescent Fireflies)
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const FIREFLY_COUNT = 48;
  const createFirefly = (x, y, isBurst = false) => {
    const palette =
      FLOWER_PALETTES[currentFlower] || FLOWER_PALETTES["bibble-tulip"];
    return {
      x: x ?? Math.random() * width,
      y: y ?? height * 0.25 + Math.random() * (height * 0.75),
      vx: isBurst
        ? (Math.random() - 0.5) * 3.4
        : (Math.random() - 0.5) * 0.45,
      vy: isBurst
        ? -(Math.random() * 2.6 + 0.6)
        : -(Math.random() * 0.52 + 0.16),
      radius: Math.random() * 2.4 + 1.0,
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

  const triggerCenterBurst = () => {
    if (burstTimer) clearTimeout(burstTimer);
    burstTimer = setTimeout(() => {
      const cx = width * 0.5;
      const cy = height * 0.46;
      for (let i = 0; i < 28; i++) {
        burstParticles.push(
          createFirefly(
            cx + (Math.random() - 0.5) * 180,
            cy + (Math.random() - 0.5) * 120,
            true
          )
        );
      }
    }, 450);
  };

  const mountScene = (flowerKey, updateHash = false) => {
    if (flowerKey !== "grid" && !FLOWER_ASSETS[flowerKey]) {
      flowerKey = "bibble-tulip";
    }
    currentFlower = flowerKey;
    document.body.classList.add("not-loaded");
    document.body.setAttribute(
      "data-flower",
      flowerKey === "grid" ? "bibble-tulip" : flowerKey
    );

    if (updateHash) {
      window.history.replaceState(null, "", `#${flowerKey}`);
    }

    if (flowerKey === "grid") {
      if (titleEl) titleEl.textContent = "All 5 Website Flower Assets";
      if (subtitleEl)
        subtitleEl.textContent =
          "Click any card to inspect full-screen • Ready in /poc-flower/assets/ & /public/flowers/";
      if (flowersContainer) {
        flowersContainer.innerHTML = renderGalleryGrid();
        flowersContainer
          .querySelectorAll("[data-select-card]")
          .forEach((card) => {
            card.addEventListener("click", () => {
              const target = card.getAttribute("data-select-card");
              if (target) mountScene(target, true);
            });
          });
      }
    } else {
      const meta = FLOWER_ASSETS[flowerKey];
      if (titleEl) titleEl.textContent = meta.title;
      if (subtitleEl) subtitleEl.textContent = meta.subtitle;
      if (flowersContainer) {
        flowersContainer.innerHTML = renderHeroAsset(flowerKey);
      }
    }

    document.querySelectorAll("[data-flower-btn]").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.getAttribute("data-flower-btn") === flowerKey
      );
    });

    const palette =
      FLOWER_PALETTES[currentFlower] || FLOWER_PALETTES["bibble-tulip"];
    fireflies.forEach((f) => {
      f.color = palette[Math.floor(Math.random() * palette.length)];
    });

    window.requestAnimationFrame(() => {
      setTimeout(() => {
        document.body.classList.remove("not-loaded");
        triggerCenterBurst();
      }, 50);
    });
  };

  const initialHash = window.location.hash.replace("#", "").trim();
  if (initialHash && (FLOWER_ASSETS[initialHash] || initialHash === "grid")) {
    currentFlower = initialHash;
  }
  mountScene(currentFlower, false);

  document.querySelectorAll("[data-flower-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetFlower = btn.getAttribute("data-flower-btn");
      if (targetFlower) {
        mountScene(targetFlower, true);
      }
    });
  });

  const replayBtn = document.getElementById("replay-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      mountScene(currentFlower, false);
    });
  }

  const flowerOrder = [
    "bibble-tulip",
    "100-rose-bouquet",
    "baby-breath",
    "lily",
    "peony",
    "grid"
  ];
  window.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "6") {
      const idx = parseInt(e.key, 10) - 1;
      if (flowerOrder[idx]) mountScene(flowerOrder[idx], true);
    } else if (e.key === "r" || e.key === "R") {
      mountScene(currentFlower, false);
    }
  });

  const STAR_COUNT = 85;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height * 0.8,
    radius: Math.random() * 1.3 + 0.3,
    alpha: Math.random() * 0.75 + 0.15,
    twinkleSpeed: Math.random() * 0.018 + 0.005,
    phase: Math.random() * Math.PI * 2
  }));

  window.addEventListener("pointerdown", (e) => {
    if (
      e.target.closest(".controls") ||
      e.target.closest(".asset-card") ||
      e.target.closest(".hero-asset__badge")
    )
      return;
    for (let i = 0; i < 14; i++) {
      burstParticles.push(createFirefly(e.clientX, e.clientY, true));
    }
  });

  let lastMove = 0;
  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - lastMove > 75) {
      lastMove = now;
      burstParticles.push(createFirefly(e.clientX, e.clientY, true));
    }
  });

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (const s of stars) {
      s.phase += s.twinkleSpeed;
      const currentAlpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(224, 242, 254, ${currentAlpha.toFixed(3)})`;
      ctx.fill();
    }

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

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy -= 0.012;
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
