// Real 3D WebGL Studio Scene using Three.js
const canvas = document.getElementById('bg3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 9;

// Studio Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambient);

const keyLight = new THREE.PointLight(0x00f0ff, 35, 30);
keyLight.position.set(5, 4, 6);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xff4fd8, 35, 30);
rimLight.position.set(-5, -3, 5);
scene.add(rimLight);

// Metallic Glass Torus Knot (Hero sculpture)
const knotGeo = new THREE.TorusKnotGeometry(1.75, 0.52, 160, 28);
const knotMat = new THREE.MeshPhysicalMaterial({
  color: 0x1b1e38,
  metalness: 0.72,
  roughness: 0.18,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
});
const knot = new THREE.Mesh(knotGeo, knotMat);
knot.position.set(2.8, 0.1, -1);
scene.add(knot);

// Floating Chrome Orbit Spheres
const sphereGeo = new THREE.IcosahedronGeometry(0.45, 2);
const sphereMat = new THREE.MeshStandardMaterial({
  color: 0x8b5cf6,
  metalness: 0.85,
  roughness: 0.2,
});
const orbs = [];
for (let i = 0; i < 6; i++) {
  const m = new THREE.Mesh(sphereGeo, sphereMat);
  m.position.set((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 6, -2 - Math.random() * 3);
  const s = 0.5 + Math.random() * 0.9;
  m.scale.set(s, s, s);
  scene.add(m);
  orbs.push({ mesh: m, speed: 0.4 + Math.random() * 0.6, offset: Math.random() * 10 });
}

// Starfield Particles
const pCount = 260;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount * 3; i++) {
  pPos[i] = (Math.random() - 0.5) * 24;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.045, transparent: true, opacity: 0.65 });
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

// Mouse Parallax
let mx = 0, my = 0;
window.addEventListener('pointermove', (e) => {
  mx = (e.clientX / window.innerWidth - 0.5) * 2;
  my = (e.clientY / window.innerHeight - 0.5) * 2;
});

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  knot.rotation.x = t * 0.22 + my * 0.25;
  knot.rotation.y = t * 0.3 + mx * 0.35;
  knot.position.y = Math.sin(t * 0.9) * 0.25;

  orbs.forEach((o) => {
    o.mesh.rotation.x = t * o.speed;
    o.mesh.rotation.y = t * o.speed * 0.8;
    o.mesh.position.y += Math.sin(t + o.offset) * 0.0025;
  });

  particles.rotation.y = t * 0.03;
  camera.position.x += (mx * 0.55 - camera.position.x) * 0.04;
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

// Modal & Contact Form
const modal = document.getElementById('modal');
const mTitle = document.getElementById('mTitle');
const mInfo = document.getElementById('mInfo');

document.querySelectorAll('.text-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    mTitle.textContent = btn.dataset.title;
    mInfo.textContent = btn.dataset.info;
    modal.classList.add('open');
  });
});

document.getElementById('mClose').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('cname').value.trim();
  document.getElementById('cstatus').textContent = `Thanks ${name}! Your note has been captured.`;
  e.target.reset();
});