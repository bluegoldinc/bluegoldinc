/* BLUE GOLD INC — global 3D background.
   A solid round sphere in the hero blue, with a few soft round particles.
   Fixed behind the whole page; visible on every section while scrolling.
   Pure Three.js (global build). No-ops if Three.js / WebGL is unavailable. */

(function () {
  'use strict';

  const mount = document.getElementById('bgCanvas');
  if (!mount || !window.THREE) return;
  const THREE = window.THREE;

  const HERO_BLUE = 0x274ba0; // blue base for the orb (brighter, gradient via lighting)

  const W = () => mount.clientWidth || window.innerWidth;
  const H = () => mount.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 100);
  camera.position.z = 4.0;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // ---------- solid round sphere ----------
  const geo = new THREE.SphereGeometry(1.3, 64, 64);
  const mat = new THREE.MeshStandardMaterial({
    color: HERO_BLUE,
    metalness: 0.4,
    roughness: 0.35,
    emissive: 0x0b2150,
    emissiveIntensity: 0.45,
  });
  const sphere = new THREE.Mesh(geo, mat);
  group.add(sphere);

  // ---------- a few soft ROUND particles ----------
  function makeDot() {
    const s = 64;
    const cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(220,232,255,1)');
    g.addColorStop(0.35, 'rgba(150,180,255,0.85)');
    g.addColorStop(1, 'rgba(150,180,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(cv);
  }
  const COUNT = 240;
  const pArr = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 2.0 + Math.random() * 2.4;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pArr[i * 3]     = r * Math.sin(ph) * Math.cos(th);
    pArr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pArr[i * 3 + 2] = r * Math.cos(ph);
    seed[i] = Math.random() * Math.PI * 2;
  }
  const pBase = pArr.slice(0);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.12,
    map: makeDot(),
    color: 0xbcd0ff,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(pGeo, pMat);
  group.add(points);

  // ---------- lights (blue dominant, faint gold accent) ----------
  scene.add(new THREE.AmbientLight(0x1b2c54, 0.8));
  const l1 = new THREE.PointLight(0x6f9dff, 2.7, 40); l1.position.set(-4, 3, 4); scene.add(l1);    // bright blue highlight
  const l2 = new THREE.PointLight(0x315fc8, 1.3, 40); l2.position.set(4, -2, 3); scene.add(l2);    // mid-blue fill
  const l3 = new THREE.PointLight(0xaecaff, 0.85, 40); l3.position.set(2, 4, -4); scene.add(l3);   // soft bright rim
  const l4 = new THREE.PointLight(0xeaf1ff, 0.7, 40); l4.position.set(-2, 4.5, 5); scene.add(l4);  // glossy bright spot

  function floatParticles(t) {
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3, s = seed[i];
      pArr[ix]     = pBase[ix]     + Math.sin(t * 0.5 + s) * 0.06;
      pArr[ix + 1] = pBase[ix + 1] + Math.cos(t * 0.45 + s) * 0.07;
      pArr[ix + 2] = pBase[ix + 2] + Math.sin(t * 0.6 + s) * 0.06;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  let raf = null, t0 = null;
  function frame(ts) {
    if (t0 === null) t0 = ts;
    const t = (ts - t0) / 1000;
    floatParticles(t);
    sphere.rotation.y = t * 0.18;
    sphere.rotation.x = Math.sin(t * 0.15) * 0.14;
    group.rotation.y = t * 0.04;
    group.position.y = Math.sin(t * 0.4) * 0.08;   // gentle smooth bob
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (raf === null) { t0 = null; raf = requestAnimationFrame(frame); } }
  function stop()  { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }

  function onResize() {
    const w = W(), h = H();
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    floatParticles(0);
    sphere.rotation.y = 0.5;
    renderer.render(scene, camera);
  } else {
    start();
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  }
})();
