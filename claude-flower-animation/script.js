/* =========================================================
   Bibble Tulip Garden — canvas animation
   Stems grow → leaves unfurl → tulip buds bloom → glow & sparkle
   ========================================================= */

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

let W = 0, H = 0, DPR = 1;
let groundY = 0;
let startTime = performance.now();

/* ---------- Color themes ---------- */
const THEMES = {
  // Bibble tulip: blue petals melting into purple
  bibble: {
    outer: ["#2a0f5c", "#6a3df0", "#5aa8ff", "#bfe6ff"], // base → tip
    inner: ["#1d0a45", "#8b45e8", "#c49bff"],
    edge: "rgba(190, 230, 255, 0.85)",
    glow: "rgba(110, 140, 255, 0.9)",
    sparkles: ["#8fd3ff", "#a78bfa", "#c4b5fd", "#60a5fa", "#e0e7ff"],
  },
  white: {
    outer: ["#7d8597", "#d9dee8", "#f4f6fb", "#ffffff"],
    inner: ["#5c6475", "#e2e6ee", "#fffbe6"],
    edge: "rgba(255, 255, 255, 0.95)",
    glow: "rgba(255, 250, 220, 0.85)",
    sparkles: ["#ffffff", "#fff7c2", "#e0f2fe", "#fef3c7"],
  },
  pink: {
    outer: ["#6b1035", "#e2457a", "#ff8fb1", "#ffe0ea"],
    inner: ["#4a0b26", "#f0638f", "#ffc2d4"],
    edge: "rgba(255, 220, 232, 0.9)",
    glow: "rgba(255, 120, 170, 0.85)",
    sparkles: ["#ffc2d4", "#ff8fb1", "#fde2e4", "#f9a8d4"],
  },
};
let theme = THEMES.bibble;

/* ---------- Helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function quadPoint(p0, p1, p2, u) {
  const m = 1 - u;
  return {
    x: m * m * p0.x + 2 * m * u * p1.x + u * u * p2.x,
    y: m * m * p0.y + 2 * m * u * p1.y + u * u * p2.y,
  };
}
function quadTangent(p0, p1, p2, u) {
  return {
    x: 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x),
    y: 2 * (1 - u) * (p1.y - p0.y) + 2 * u * (p2.y - p1.y),
  };
}

/* ---------- Scene objects ---------- */
let tulips = [];
let stars = [];
let grass = [];
let fireflies = [];
let sparkles = [];

function buildScene() {
  const unit = Math.min(W, H);
  groundY = H * 0.86;

  // Tulips: a bouquet spread around the center
  const count = W < 600 ? 5 : 7;
  tulips = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const fromCenter = Math.abs(t - 0.5) * 2; // 0 center → 1 edge
    const spread = Math.min(W * 0.75, unit * 1.3);
    tulips.push({
      x: W / 2 + (t - 0.5) * spread + rand(-unit * 0.02, unit * 0.02),
      height: unit * (0.52 - fromCenter * 0.2) * rand(0.9, 1.08),
      lean: (t - 0.5) * unit * 0.28 + rand(-10, 10),
      scale: (unit / 700) * (1.05 - fromCenter * 0.25) * rand(0.92, 1.05),
      delay: 0.3 + fromCenter * 1.2 + rand(0, 0.4),
      phase: rand(0, Math.PI * 2),
      leafSide: Math.random() < 0.5 ? -1 : 1,
      head: null,
    });
  }
  // Draw tall/center ones last so they're in front
  tulips.sort((a, b) => a.scale - b.scale);

  stars = Array.from({ length: Math.floor((W * H) / 5000) }, () => ({
    x: rand(0, W),
    y: rand(0, groundY * 0.95),
    r: rand(0.3, 1.4),
    tw: rand(0.5, 2.5),
    ph: rand(0, Math.PI * 2),
  }));

  grass = Array.from({ length: Math.floor(W / 4) }, () => ({
    x: rand(-10, W + 10),
    h: rand(10, 45) * (unit / 700),
    lean: rand(-0.4, 0.4),
    delay: rand(0, 1.2),
    ph: rand(0, Math.PI * 2),
    shade: rand(0.15, 0.4),
  }));

  fireflies = Array.from({ length: 28 }, makeFirefly);
  sparkles = [];
}

function makeFirefly() {
  return {
    x: rand(0, W),
    y: rand(H * 0.3, groundY),
    vx: rand(-0.25, 0.25),
    vy: rand(-0.25, 0.25),
    r: rand(1, 2.4),
    ph: rand(0, Math.PI * 2),
    color: pick(theme.sparkles),
  };
}

/* ---------- Resize ---------- */
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  buildScene();
}
window.addEventListener("resize", resize);

/* ---------- Drawing: background ---------- */
function drawBackground(time) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#010108");
  bg.addColorStop(0.6, "#05061a");
  bg.addColorStop(1, "#0a0b26");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // soft moon-like glow behind bouquet
  const glow = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.55);
  glow.addColorStop(0, theme.glow.replace(/[\d.]+\)$/, "0.10)"));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  for (const s of stars) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(time * s.tw + s.ph));
    ctx.fillStyle = `rgba(220, 225, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(time, t) {
  // ground mist
  const g = ctx.createLinearGradient(0, groundY - 40, 0, H);
  g.addColorStop(0, "rgba(10, 30, 40, 0)");
  g.addColorStop(0.3, "rgba(6, 22, 30, 0.9)");
  g.addColorStop(1, "#020a0e");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(W / 2, groundY - 25, W, groundY);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // grass blades
  ctx.lineCap = "round";
  for (const b of grass) {
    const p = easeOut(clamp((t - b.delay) / 1.5));
    if (p <= 0) continue;
    const sway = Math.sin(time * 1.3 + b.ph) * 4;
    const baseY = groundY + 6 - Math.sin((b.x / W) * Math.PI) * 18;
    ctx.strokeStyle = `rgba(40, 190, 160, ${b.shade})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(b.x, baseY);
    ctx.quadraticCurveTo(
      b.x + b.lean * b.h * 0.5, baseY - b.h * 0.6 * p,
      b.x + b.lean * b.h + sway * p, baseY - b.h * p
    );
    ctx.stroke();
  }
}

/* ---------- Drawing: tulip parts ---------- */
function petalPath(w, h) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(w * 1.15, -h * 0.12, w * 1.0, -h * 0.72, w * 0.22, -h * 0.98);
  ctx.quadraticCurveTo(0, -h * 1.08, -w * 0.22, -h * 0.98);
  ctx.bezierCurveTo(-w * 1.0, -h * 0.72, -w * 1.15, -h * 0.12, 0, 0);
  ctx.closePath();
}

function drawPetal(w, h, colors, alpha, highlight) {
  const grad = ctx.createLinearGradient(0, 0, 0, -h);
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  ctx.globalAlpha = alpha;
  petalPath(w, h);
  ctx.fillStyle = grad;
  ctx.fill();

  // rim light
  ctx.lineWidth = 1;
  ctx.strokeStyle = theme.edge;
  ctx.globalAlpha = alpha * 0.55;
  ctx.stroke();

  // center vein highlight
  if (highlight) {
    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.12);
    ctx.quadraticCurveTo(w * 0.12, -h * 0.55, 0, -h * 0.9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawTulipHead(x, y, angle, s, bloom, time) {
  const open = easeInOut(bloom);
  const size = 0.3 + 0.7 * easeOut(clamp(bloom * 1.4));
  const breathe = 1 + Math.sin(time * 1.6) * 0.015 * open;
  const w = 17 * s * size;
  const h = 50 * s * size * breathe;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // glow aura
  ctx.shadowColor = theme.glow;
  ctx.shadowBlur = 30 * s * open + 6;

  // inner / back petals
  const back = [-1, 0, 1];
  for (const k of back) {
    ctx.save();
    ctx.translate(k * w * 0.35, 0);
    ctx.rotate(k * (0.12 + 0.38 * open));
    drawPetal(w * 0.95, h * 0.96, theme.inner, 0.95, false);
    ctx.restore();
  }

  ctx.shadowBlur = 14 * s * open;

  // front petals (sides then center)
  for (const k of [-1, 1]) {
    ctx.save();
    ctx.translate(k * w * 0.45, 2);
    ctx.rotate(k * (0.08 + 0.55 * open));
    drawPetal(w, h, theme.outer, 0.96, true);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(0, 3);
  ctx.rotate(Math.sin(time * 0.9) * 0.02);
  drawPetal(w * 1.05, h * 0.92, theme.outer, 0.97, true);
  ctx.restore();

  // little base where petals meet the stem
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1c8f6e";
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.45, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLeaf(x, y, side, length, width, sway) {
  if (length <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * (0.32 + sway * 0.06));

  const g = ctx.createLinearGradient(0, 0, side * width, -length);
  g.addColorStop(0, "#04332b");
  g.addColorStop(0.5, "#0f8a70");
  g.addColorStop(1, "#4fe0b5");

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(side * width, -length * 0.3, side * width * 0.7, -length * 0.75, side * width * 0.25, -length);
  ctx.bezierCurveTo(-side * width * 0.1, -length * 0.7, -side * width * 0.5, -length * 0.3, 0, 0);
  ctx.closePath();
  ctx.shadowColor = "rgba(45, 212, 191, 0.35)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;

  // midrib
  ctx.strokeStyle = "rgba(160, 255, 220, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(side * width * 0.35, -length * 0.5, side * width * 0.25, -length * 0.98);
  ctx.stroke();
  ctx.restore();
}

function drawTulip(tp, time, t) {
  const lt = t - tp.delay;
  const grow = easeOut(clamp(lt / 2.4));
  const leaf = easeOut(clamp((lt - 0.5) / 2.0));
  const bloom = clamp((lt - 2.0) / 3.0);
  tp.head = null;
  if (grow <= 0) return;

  const sway = Math.sin(time * 0.9 + tp.phase);
  const swayAmt = sway * tp.height * 0.035;

  const p0 = { x: tp.x, y: groundY + 4 };
  const p2 = { x: tp.x + tp.lean + swayAmt, y: groundY - tp.height };
  const p1 = { x: tp.x + tp.lean * 0.15 + swayAmt * 0.3, y: groundY - tp.height * 0.55 };

  // leaves (behind stem)
  const L = tp.height * 0.48 * leaf;
  drawLeaf(p0.x, p0.y, tp.leafSide, L, 22 * tp.scale * leaf, sway);
  drawLeaf(p0.x, p0.y, -tp.leafSide, L * 0.75, 18 * tp.scale * leaf, -sway);

  // stem
  const steps = 40;
  const grad = ctx.createLinearGradient(0, p0.y, 0, p2.y);
  grad.addColorStop(0, "#065f46");
  grad.addColorStop(1, "#5eead4");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 4 * tp.scale;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(94, 234, 212, 0.4)";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  let tip = p0;
  for (let i = 1; i <= steps; i++) {
    tip = quadPoint(p0, p1, p2, (i / steps) * grow);
    ctx.lineTo(tip.x, tip.y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // flower head follows the growing tip
  const tan = quadTangent(p0, p1, p2, grow);
  const angle = Math.atan2(tan.y, tan.x) + Math.PI / 2;
  const budBloom = grow < 1 ? 0 : bloom;
  if (grow > 0.55) {
    const appear = clamp((grow - 0.55) / 0.45);
    ctx.globalAlpha = appear;
    drawTulipHead(tip.x, tip.y, angle, tp.scale * (0.6 + 0.4 * appear), budBloom, time);
    ctx.globalAlpha = 1;
  }

  if (budBloom > 0.3) {
    const hh = 40 * tp.scale;
    tp.head = {
      x: tip.x + Math.sin(angle) * hh,
      y: tip.y - Math.cos(angle) * hh,
      bloom: budBloom,
    };
  }
}

/* ---------- Particles ---------- */
function updateSparkles() {
  for (const tp of tulips) {
    if (tp.head && Math.random() < 0.12 * tp.head.bloom) {
      sparkles.push({
        x: tp.head.x + rand(-12, 12),
        y: tp.head.y + rand(-10, 10),
        vx: rand(-0.4, 0.4),
        vy: rand(-1.1, -0.3),
        life: 1,
        decay: rand(0.006, 0.014),
        r: rand(0.8, 2.2),
        color: pick(theme.sparkles),
      });
    }
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const p = sparkles[i];
    p.x += p.vx + Math.sin(p.y * 0.03) * 0.2;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) { sparkles.splice(i, 1); continue; }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

function updateFireflies(time, t) {
  const fade = clamp((t - 1.5) / 2);
  if (fade <= 0) return;
  ctx.globalCompositeOperation = "lighter";
  for (const f of fireflies) {
    f.vx += rand(-0.03, 0.03);
    f.vy += rand(-0.03, 0.03);
    f.vx = clamp(f.vx, -0.5, 0.5);
    f.vy = clamp(f.vy, -0.5, 0.5);
    f.x += f.vx;
    f.y += f.vy;
    if (f.x < -20) f.x = W + 20;
    if (f.x > W + 20) f.x = -20;
    if (f.y < H * 0.2) f.vy += 0.05;
    if (f.y > groundY) f.vy -= 0.05;

    const a = fade * (0.35 + 0.65 * Math.abs(Math.sin(time * 1.5 + f.ph)));
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 6);
    g.addColorStop(0, f.color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

/* ---------- Main loop ---------- */
function frame(now) {
  const time = now / 1000;
  const t = (now - startTime) / 1000;

  drawBackground(time);
  updateFireflies(time, t);
  drawGround(time, t);
  for (const tp of tulips) drawTulip(tp, time, t);
  updateSparkles();

  requestAnimationFrame(frame);
}

/* ---------- Controls ---------- */
function replay() {
  startTime = performance.now();
  sparkles = [];
}

document.getElementById("replay").addEventListener("click", (e) => {
  e.stopPropagation();
  replay();
});

document.querySelectorAll("[data-theme]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    theme = THEMES[btn.dataset.theme];
    document.querySelectorAll("[data-theme]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    fireflies.forEach((f) => (f.color = pick(theme.sparkles)));
  });
});

canvas.addEventListener("click", replay);

resize();
requestAnimationFrame(frame);
