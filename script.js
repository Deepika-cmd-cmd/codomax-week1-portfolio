// Aurora mesh background (different from previous neon orb)
const bg = document.getElementById('bgAurora');
const bCtx = bg.getContext('2d');
let mx = 0.5, my = 0.5, bt = 0;

function resizeBg() {
  bg.width = window.innerWidth;
  bg.height = window.innerHeight;
}
resizeBg();
window.addEventListener('resize', resizeBg);
window.addEventListener('pointermove', (e) => {
  mx = e.clientX / window.innerWidth;
  my = e.clientY / window.innerHeight;
});

function drawAurora() {
  bt += 0.008;
  bCtx.clearRect(0, 0, bg.width, bg.height);
  for (let i = 0; i < 3; i++) {
    const cx = bg.width * (0.25 + i * 0.25 + (mx - 0.5) * 0.14);
    const cy = bg.height * (0.35 + Math.sin(bt + i * 2) * 0.14 + (my - 0.5) * 0.12);
    const r = Math.max(bg.width, bg.height) * 0.42;
    const g = bCtx.createRadialGradient(cx, cy, 20, cx, cy, r);
    const colors = [
      ['rgba(56,189,248,0.16)', 'rgba(167,139,250,0.06)'],
      ['rgba(244,114,182,0.15)', 'rgba(56,189,248,0.04)'],
      ['rgba(167,139,250,0.14)', 'rgba(7,9,18,0)'],
    ][i];
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.55, colors[1]);
    g.addColorStop(1, 'rgba(7,9,18,0)');
    bCtx.fillStyle = g;
    bCtx.fillRect(0, 0, bg.width, bg.height);
  }
  requestAnimationFrame(drawAurora);
}
drawAurora();

// Pointer tilt on every 3D stage
document.querySelectorAll('.stage-3d').forEach((box) => {
  const depth = Number(box.dataset.depth || 10);
  box.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -depth;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * depth;
    box.style.transform = `perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  });
  box.addEventListener('pointerleave', () => { box.style.transform = ''; });
});

// Dedicated 3D shaded scene per section & project
function projectIso(x, y, z, cx, cy, scale) {
  const isoX = (x - z) * 0.866;
  const isoY = (x + z) * 0.5 - y;
  return [cx + isoX * scale, cy + isoY * scale];
}

function drawBox3D(ctx, cx, cy, w, h, d, topColor, leftColor, rightColor) {
  const pts = [
    projectIso(-w, -h, -d, cx, cy, 1),
    projectIso(w, -h, -d, cx, cy, 1),
    projectIso(w, -h, d, cx, cy, 1),
    projectIso(-w, -h, d, cx, cy, 1),
    projectIso(-w, h, -d, cx, cy, 1),
    projectIso(w, h, -d, cx, cy, 1),
    projectIso(w, h, d, cx, cy, 1),
    projectIso(-w, h, d, cx, cy, 1),
  ];
  const poly = (idx, fill) => {
    ctx.beginPath();
    idx.forEach((k, i) => (i ? ctx.lineTo(pts[k][0], pts[k][1]) : ctx.moveTo(pts[k][0], pts[k][1])));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  poly([3, 2, 6, 7], leftColor);
  poly([2, 1, 5, 6], rightColor);
  poly([0, 1, 2, 3], topColor);
}

document.querySelectorAll('.scene-3d').forEach((canvas, idx) => {
  const ctx = canvas.getContext('2d');
  const mode = canvas.dataset.mode;
  let t = idx * 1.4;

  function render() {
    t += 0.02;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#0d152b');
    bgGrad.addColorStop(1, '#1a1030');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2, cy = h / 2 + 12;

    if (mode === 'hero') {
      const bob = Math.sin(t * 1.5) * 14;
      drawBox3D(ctx, cx, cy + bob, 68, 22, 68, '#7dd3fc', '#0284c7', '#0369a1');
      drawBox3D(ctx, cx, cy - 34 + bob * 1.2, 42, 18, 42, '#f9a8d4', '#db2777', '#9d174d');
      drawBox3D(ctx, cx, cy - 72 + bob * 1.4, 22, 14, 22, '#ddd6fe', '#7c3aed', '#5b21b6');
    } else if (mode === 'about') {
      [-48, 0, 48].forEach((ox, i) => {
        const lift = Math.sin(t * 1.4 + i) * 10;
        drawBox3D(ctx, cx + ox, cy + lift - i * 10, 26, 26 + i * 8, 26, '#38bdf8', '#1e3a8a', '#0f172a');
      });
    } else if (mode === 'skills') {
      for (let i = 0; i < 6; i++) {
        const ang = t + (i * Math.PI) / 3;
        const x = cx + Math.cos(ang) * (w * 0.25);
        const y = cy + Math.sin(ang) * (h * 0.16);
        const r = 14 + Math.cos(ang) * 5;
        const g = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, r);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.4, i % 2 ? '#f472b6' : '#38bdf8');
        g.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === 'fraud') {
      [24, 48, 32, 66, 54].forEach((bar, i) => {
        const bounce = bar + Math.sin(t * 2 + i) * 8;
        drawBox3D(ctx, 75 + i * 56, cy + 36 - bounce * 0.4, 16, bounce * 0.5, 16, '#fda4af', '#e11d48', '#881337');
      });
    } else if (mode === 'bugblitz') {
      drawBox3D(ctx, cx, cy + Math.sin(t) * 6, 54, 42, 54, '#67e8f9', '#0891b2', '#164e63');
    } else if (mode === 'focusgrid') {
      for (let gx = -1; gx <= 1; gx++) {
        for (let gz = -1; gz <= 1; gz++) {
          const lift = Math.sin(t * 2 + gx + gz) * 12;
          drawBox3D(ctx, cx + gx * 48, cy + gz * 22 + lift, 18, 12, 18, '#c4b5fd', '#7c3aed', '#4c1d95');
        }
      }
    } else {
      for (let r = 1; r <= 4; r++) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.85 - r * 0.16})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 10, r * 38 + Math.sin(t * 2) * 5, r * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    requestAnimationFrame(render);
  }
  render();
});

// Modal & Form
const modal = document.getElementById('modal');
document.querySelectorAll('.open-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.proj-card');
    document.getElementById('mTitle').textContent = card.dataset.title;
    document.getElementById('mInfo').textContent = card.dataset.info;
    modal.classList.add('open');
  });
});
document.getElementById('mClose').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const n = document.getElementById('cname').value.trim();
  document.getElementById('cstatus').textContent = `Thanks ${n}! Note saved locally.`;
  e.target.reset();
});