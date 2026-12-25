// Three.js WebGL Backdrop + Rim Lights
const canvas = document.getElementById('bg3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 9;

scene.add(new THREE.AmbientLight(0xffffff, 0.65));

const cyanLight = new THREE.PointLight(0x22d3ee, 40, 32);
cyanLight.position.set(5, 4, 6);
scene.add(cyanLight);

const violetLight = new THREE.PointLight(0xa855f7, 40, 32);
violetLight.position.set(-5, -3, 5);
scene.add(violetLight);

const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.7, 0.45, 160, 28),
  new THREE.MeshPhysicalMaterial({
    color: 0x162044,
    metalness: 0.82,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  })
);
knot.position.set(2.8, 0.2, -2);
scene.add(knot);

const pCount = 260;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 26;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.055, transparent: true, opacity: 0.65 })
);
scene.add(particles);

let mx = 0, my = 0;
window.addEventListener('pointermove', (e) => {
  mx = (e.clientX / window.innerWidth - 0.5) * 2;
  my = (e.clientY / window.innerHeight - 0.5) * 2;
});

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  knot.rotation.x = t * 0.2 + my * 0.28;
  knot.rotation.y = t * 0.3 + mx * 0.38;
  knot.position.y = Math.sin(t * 0.9) * 0.28;
  particles.rotation.y = t * 0.03;
  camera.position.x += (mx * 0.55 - camera.position.x) * 0.05;
  camera.position.y += (-my * 0.35 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Interactive 3D Rig Tilt + Depth Shift on Every Section & Card
document.querySelectorAll('[data-rig]').forEach((el) => {
  const max = Number(el.dataset.rig || 12);
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -max;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * max;
    el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateY(-6px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// Case Modal & Form
const modal = document.getElementById('modal');
document.querySelectorAll('.inspect').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.rig-card');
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
  document.getElementById('cstatus').textContent = `Thanks ${n}! Message received.`;
  e.target.reset();
});
