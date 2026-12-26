const pointer = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  return renderer;
}

function fitRenderer(renderer, camera, container) {
  const w = Math.max(container.clientWidth, 1);
  const h = Math.max(container.clientHeight, 1);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

/* 1. BACKGROUND AMBIENT FIELD */
(() => {
  const canvas = document.getElementById('bg3d');
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 10;

  const count = 240;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 28;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.06, transparent: true, opacity: 0.55 }));
  scene.add(pts);

  const resize = () => fitRenderer(renderer, camera, { clientWidth: window.innerWidth, clientHeight: window.innerHeight });
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    pts.rotation.y = t * 0.03 + pointer.x * 0.08;
    pts.rotation.x = pointer.y * 0.05;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
})();

/* 2. HOME 3D ROBOT */
(() => {
  const canvas = document.getElementById('robotCanvas');
  if (!canvas) return;
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0.5, 6.2);

  scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));
  const key = new THREE.DirectionalLight(0x22d3ee, 2.2);
  key.position.set(4, 5, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xa855f7, 26, 20);
  rim.position.set(-4, 1, 3);
  scene.add(rim);

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.25 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.5 });

  const robot = new THREE.Group();

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 32), bodyMat);
  head.position.y = 1.45;
  robot.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.62, 0.55), darkMat);
  visor.position.set(0, 1.48, 0.65);
  robot.add(visor);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), glowMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(-0.3, 1.48, 0.92);
  eyeR.position.set(0.3, 1.48, 0.92);
  robot.add(eyeL, eyeR);

  const earGeo = new THREE.TorusGeometry(0.34, 0.09, 14, 32);
  const earL = new THREE.Mesh(earGeo, glowMat);
  const earR = earL.clone();
  earL.rotation.y = Math.PI / 2;
  earR.rotation.y = Math.PI / 2;
  earL.position.set(-0.96, 1.45, 0);
  earR.position.set(0.96, 1.45, 0);
  robot.add(earL, earR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.55, 1.35, 28), bodyMat);
  torso.position.y = 0.05;
  robot.add(torso);

  const core = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 14, 28), glowMat);
  core.position.set(0, 0.12, 0.62);
  robot.add(core);

  const armGeo = new THREE.CapsuleGeometry(0.15, 0.72, 8, 16);
  const armL = new THREE.Mesh(armGeo, bodyMat);
  const armR = armL.clone();
  armL.position.set(-0.96, 0.12, 0.15);
  armR.position.set(0.96, 0.12, 0.15);
  armL.rotation.z = -0.35;
  armR.rotation.z = 0.35;
  robot.add(armL, armR);

  const tablet = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.6, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0b132b, emissive: 0x0284c7, emissiveIntensity: 0.55 })
  );
  tablet.position.set(0, -0.05, 1.15);
  tablet.rotation.x = -0.35;
  robot.add(tablet);

  const legGeo = new THREE.CapsuleGeometry(0.17, 0.62, 8, 16);
  const legL = new THREE.Mesh(legGeo, darkMat);
  const legR = legL.clone();
  legL.position.set(-0.34, -1.05, 0);
  legR.position.set(0.34, -1.05, 0);
  robot.add(legL, legR);

  scene.add(robot);

  const resize = () => fitRenderer(renderer, camera, canvas.parentElement);
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    robot.position.y = Math.sin(t * 1.8) * 0.14 - 0.15;
    robot.rotation.y += (pointer.x * 0.65 - robot.rotation.y) * 0.06;
    robot.rotation.x += (-pointer.y * 0.25 - robot.rotation.x) * 0.06;
    tablet.position.y = -0.05 + Math.sin(t * 3) * 0.06;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
})();

/* 3. SKILLS 3D ORBIT CORE */
(() => {
  const canvas = document.getElementById('skillsCanvas');
  if (!canvas) return;
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.z = 6.2;

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const pLight = new THREE.PointLight(0x22d3ee, 28, 22);
  pLight.position.set(3, 3, 5);
  scene.add(pLight);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x22d3ee, emissiveIntensity: 0.35, wireframe: true })
  );
  const inner = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.68, 0),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, metalness: 0.7, roughness: 0.2 })
  );
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.04, 16, 80), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.035, 16, 80), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
  ring1.rotation.x = Math.PI / 3;
  ring2.rotation.y = Math.PI / 4;

  const group = new THREE.Group();
  group.add(core, inner, ring1, ring2);
  scene.add(group);

  const resize = () => fitRenderer(renderer, camera, canvas.parentElement);
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    core.rotation.y = t * 0.45;
    inner.rotation.x = -t * 0.6;
    ring1.rotation.z = t * 0.35;
    ring2.rotation.x = t * 0.25;
    group.rotation.y += (pointer.x * 0.5 - group.rotation.y) * 0.05;
    group.rotation.x += (-pointer.y * 0.35 - group.rotation.x) * 0.05;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
})();

/* 4. PROJECT 3D RIGS */
document.querySelectorAll('.proj-canvas').forEach((canvas) => {
  const theme = canvas.dataset.theme;
  const colorHex = theme === 'violet' ? 0xa855f7 : theme === 'pink' ? 0xec4899 : 0x22d3ee;

  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 30);
  camera.position.z = 4.2;

  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const light = new THREE.PointLight(colorHex, 18, 16);
  light.position.set(2, 2, 4);
  scene.add(light);

  const mesh = new THREE.Mesh(
    theme === 'violet'
      ? new THREE.TorusKnotGeometry(0.85, 0.26, 90, 16)
      : theme === 'pink'
      ? new THREE.DodecahedronGeometry(1.12, 0)
      : new THREE.BoxGeometry(1.45, 1.45, 1.45),
    new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.22, wireframe: theme === 'cyan' })
  );
  scene.add(mesh);

  const resize = () => fitRenderer(renderer, camera, canvas.parentElement);
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    mesh.rotation.x = t * 0.45;
    mesh.rotation.y = t * 0.65;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
});

/* 5. MODAL & CONTACT */
const modal = document.getElementById('modal');
const mImg = document.getElementById('mImg');
document.querySelectorAll('.inspect').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.project-card');
    document.getElementById('mTitle').textContent = card.dataset.title;
    document.getElementById('mInfo').textContent = card.dataset.info;
    if (card.dataset.img) {
      mImg.src = card.dataset.img;
      mImg.classList.add('show');
    } else {
      mImg.classList.remove('show');
    }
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