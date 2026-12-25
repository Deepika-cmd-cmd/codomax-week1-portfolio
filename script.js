// 1. Hero 3D projected wireframe + glowing core
const heroCanvas = document.getElementById('heroCanvas');
const hCtx = heroCanvas.getContext('2d');
let pointerX = 0;
let pointerY = 0;

window.addEventListener('pointermove', (e) => {
  pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const verts = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1],
];
const edges = [
  [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],
  [0,4],[1,5],[2,6],[3,7],
];

function rot3D([x, y, z], ax, ay) {
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const cx = Math.cos(ax), sx = Math.sin(ax);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

let t = 0;
function drawHero() {
  t += 0.012;
  hCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);

  const grad = hCtx.createRadialGradient(260, 220, 20, 260, 220, 210);
  grad.addColorStop(0, 'rgba(255, 107, 122, 0.25)');
  grad.addColorStop(0.55, 'rgba(56, 232, 255, 0.12)');
  grad.addColorStop(1, 'rgba(11, 13, 23, 0)');
  hCtx.fillStyle = grad;
  hCtx.fillRect(0, 0, heroCanvas.width, heroCanvas.height);

  const pts = verts.map((v) => {
    const [x, y, z] = rot3D(v, t * 0.7 + pointerY * 0.6, t + pointerX * 0.8);
    const scale = 250 / (4.2 - z);
    return [260 + x * scale, 220 + y * scale];
  });

  hCtx.strokeStyle = '#38e8ff';
  hCtx.lineWidth = 2;
  edges.forEach(([a, b]) => {
    hCtx.beginPath();
    hCtx.moveTo(pts[a][0], pts[a][1]);
    hCtx.lineTo(pts[b][0], pts[b][1]);
    hCtx.stroke();
  });

  pts.forEach(([px, py]) => {
    hCtx.fillStyle = '#ffb86c';
    hCtx.beginPath();
    hCtx.arc(px, py, 5, 0, Math.PI * 2);
    hCtx.fill();
  });

  requestAnimationFrame(drawHero);
}
drawHero();

// 2. Subtle parallax on About 3D artwork
const parallaxEl = document.querySelector('[data-parallax]');
window.addEventListener('scroll', () => {
  if (!parallaxEl) return;
  const speed = Number(parallaxEl.dataset.parallax || 0.04);
  parallaxEl.style.transform = `translateY(${Math.sin(window.scrollY * 0.004) * 10}px)`;
  parallaxEl.style.setProperty('--scroll', speed);
});

// 3. Skills 3D orbit synced with list hover
const sCanvas = document.getElementById('skillsCanvas');
const sCtx = sCanvas.getContext('2d');
let activeOrbit = 0;
const skillItems = [...document.querySelectorAll('#skillList li')];
skillItems.forEach((li, idx) => {
  li.addEventListener('mouseenter', () => {
    activeOrbit = idx;
    skillItems.forEach((el) => el.classList.remove('active'));
    li.classList.add('active');
  });
});

let angle = 0;
function drawSkills() {
  angle += 0.018;
  sCtx.clearRect(0, 0, sCanvas.width, sCanvas.height);
  const cx = sCanvas.width / 2;
  const cy = sCanvas.height / 2;

  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    const x = cx + Math.cos(a) * 105;
    const y = cy + Math.sin(a) * 52;
    const r = i === activeOrbit ? 16 : 10;

    sCtx.strokeStyle = 'rgba(255,255,255,0.14)';
    sCtx.beginPath();
    sCtx.ellipse(cx, cy, 105, 52, 0, 0, Math.PI * 2);
    sCtx.stroke();

    sCtx.fillStyle = i === activeOrbit ? '#ff6b7a' : '#38e8ff';
    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fill();
  }
  requestAnimationFrame(drawSkills);
}
drawSkills();

// 4. Per-project 3D canvas previews
document.querySelectorAll('.proj-canvas').forEach((canvas) => {
  const ctx = canvas.getContext('2d');
  const mode = canvas.dataset.scene;
  let phase = Math.random() * 6;

  function render() {
    phase += 0.025;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0b0e1d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (mode === 'nodes') {
      const pts = [0, 1, 2, 3].map((i) => [
        45 + i * 56,
        85 + Math.sin(phase + i) * 32,
      ]);
      ctx.strokeStyle = '#ff6b7a';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      pts.forEach(([x, y]) => {
        ctx.fillStyle = '#ffb86c';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (mode === 'cube') {
      const s = 34 + Math.sin(phase) * 6;
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(canvas.width / 2 - s, canvas.height / 2 - s * 0.7, s * 2, s * 1.4);
      ctx.strokeStyle = '#ffb86c';
      ctx.strokeRect(canvas.width / 2 - s * 0.55, canvas.height / 2 - s * 0.35, s * 1.1, s * 0.7);
    } else {
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 16; x < canvas.width - 16; x += 8) {
        const y = 85 + Math.sin(x * 0.05 + phase) * 28;
        x === 16 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    requestAnimationFrame(render);
  }
  render();
});

// 5. Project drawer & contact feedback
const drawer = document.getElementById('drawer');
const drawerTitle = document.getElementById('drawerTitle');
const drawerDetail = document.getElementById('drawerDetail');

document.querySelectorAll('.open-drawer').forEach((btn) => {
  btn.addEventListener('click', () => {
    const row = btn.closest('.proj-row');
    drawerTitle.textContent = row.dataset.title;
    drawerDetail.textContent = row.dataset.detail;
    drawer.classList.add('open');
  });
});

document.getElementById('closeDrawer').addEventListener('click', () => drawer.classList.remove('open'));
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('open'); });

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('senderName').value.trim();
  document.getElementById('contactStatus').textContent = `Thanks ${name}—note saved locally for review.`;
  e.target.reset();
});