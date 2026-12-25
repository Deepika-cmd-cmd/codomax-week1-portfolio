// Three.js 3D Studio Background (matched to your previous favorite vibe + smooth parallax)
const canvas = document.getElementById('bg3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 9;

scene.add(new THREE.AmbientLight(0xffffff, 0.6));

const keyLight = new THREE.PointLight(0x22d3ee, 36, 30);
keyLight.position.set(5, 4, 6);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xa855f7, 36, 30);
rimLight.position.set(-5, -3, 5);
scene.add(rimLight);

const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.65, 0.46, 150, 26),
  new THREE.MeshPhysicalMaterial({
    color: 0x171f42,
    metalness: 0.78,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  })
);
knot.position.set(2.8, 0.2, -2);
scene.add(knot);

const pCount = 240;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 24;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.05, transparent: true, opacity: 0.6 })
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
  knot.rotation.x = t * 0.2 + my * 0.25;
  knot.rotation.y = t * 0.28 + mx * 0.35;
  knot.position.y = Math.sin(t * 0.85) * 0.25;
  particles.rotation.y = t * 0.025;
  camera.position.x += (mx * 0.5 - camera.position.x) * 0.04;
  camera.position.y += (-my * 0.35 - camera.position.y) * 0.04;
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

// 3D Tilt on every section frame & project card
document.querySelectorAll('.tilt-card').forEach((el) => {
  const maxTilt = Number(el.dataset.tilt || 10);
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -maxTilt;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * maxTilt;
    el.style.transform = `perspective(950px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateY(-4px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// Project Modal & Form
const modal = document.getElementById('modal');
document.querySelectorAll('.inspect').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.card');
    document.getElementById('mTitle').textContent = card.dataset.title;
    document.getElementById('mInfo').textContent = card.dataset.info;
    modal.classList.add('open');
  });
});
document.getElementById('mClose').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('cname').value.trim();
  document.getElementById('cstatus').textContent = `Thanks ${name}! Message received.`;
  e.target.reset();
});
