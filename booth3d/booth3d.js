// Penampil booth 3D. Dimuat oleh index.html hanya saat bagiannya hampir terlihat.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { eclat, sunkist } from './model.js';

const base = new URL('.', import.meta.url);
const deg = Math.PI / 180;

// cam: posisi, arah, atas, dan sudut lensa kamera HP saat foto diambil (dihitung dari foto)
const BOOTHS = {
  eclat: {
    build: () => eclat(),
    env: .22, bg: '#15161c', floor: '#1b2c7d', target: [0, 1.22, -.75], fit: [2.4, 2.95],
    azimuth: [-48, 48], polar: [42, 92], dist: [1.6, 7.5],
    views: { Depan: [0, 86], Kiri: [-32, 82], Kanan: [32, 82], Atas: [-24, 48], 'Rak dinding': [-46, 84, 2.1, [.6, 1.45, -.75]] },
    photos: [
      { src: 'eclat-1', cam: [[-.117, 1.699, 2.934], [.0158, .0498, -.9986], [-.0096, .9987, .0497], 68.11] },
      { src: 'eclat-3', cam: [[-1.321, 1.651, 1.685], [.5255, -.0996, -.845], [.0497, .995, -.0863], 67.37] },
    ],
  },
  sunkist: {
    build: async () => sunkist(await new THREE.TextureLoader().loadAsync(new URL('papan-sunkist.webp', base).href)),
    env: .42, bg: '#d9d7d1', floor: '#c2beb5', target: [0, 1.15, -.285], fit: [2.5, 2.75],
    azimuth: null, polar: [38, 91], dist: [1.4, 8],
    views: { Depan: [0, 86], Samping: [-90, 84], Belakang: [180, 80], Atas: [-32, 46], 'Papan logo': [-14, 90, 1.5, [-.6, 1.6, 0]] },
    photos: [
      { src: 'sunkist-1', cam: [[.081, 1.678, 3.158], [-.0412, -.0488, -.998], [.0129, .9987, -.0494], 53.47] },
      { src: 'sunkist-2', cam: [[-2.071, 1.165, 2.535], [.6123, -.0585, -.7885], [.0494, .9981, -.0357], 65.65] },
      { src: 'sunkist-3', cam: [[-1.86, 1.45, -2.923], [.5463, -.0078, .8376], [-.0023, .9999, .0108], 68.71] },
    ],
  },
};
const FOV = 32;

export async function start(root) {
  const $ = s => root.querySelector(s);
  const stage = $('.b3-stage'), canvas = $('canvas'), views = $('.b3-views'), photos = $('.b3-photos'), status = $('.b3-status'), zoomBox = $('.b3-zoom');
  const overlay = $('.b3-photo'), wipe = $('.b3-wipe'), bar = $('.b3-bar'), range = $('.b3-bar input');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;             // booth diam: bayangan cukup dihitung sekali
  renderer.toneMapping = THREE.NeutralToneMapping;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture;  // pantulan cahaya
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(FOV, 1, .05, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;                       // roda mouse tetap menggulir halaman
  controls.enableDamping = !calm.matches;
  controls.rotateSpeed = .7;
  canvas.style.touchAction = 'pan-y';                // geser ke atas/bawah tetap menggulir halaman di HP

  const cache = {};
  let booth, cur, id, photo = null, dirty = true, anim = null, raf = 0, visible = true;

  // Perangkat lambat: turunkan ketajaman selama bergerak, kembali tajam saat diam
  let full = 1, scale = 1, used = 0, last = 0, slow = 0;
  const sharpness = k => {
    if (used === full * k) return;
    used = full * k;
    renderer.setPixelRatio(used);
  };
  const pace = moving => {
    const now = performance.now(), dt = now - last;
    last = moving ? now : 0;
    if (moving && dt < 1000) slow = dt > 40 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 3 && scale > .45) { scale *= .7; slow = 0; }
    sharpness(moving ? scale : 1);
  };

  const draw = () => {
    raf = 0;
    if (!visible || !cur) return;
    let more = false;
    if (anim) {
      const t = Math.min(1, (performance.now() - anim.t0) / anim.ms), e = 1 - Math.pow(1 - t, 3);
      anim.step(e);
      if (t < 1) more = true; else { const f = anim.done; anim = null; f?.(); }
      dirty = true;
    } else if (!photo && controls.update()) dirty = more = true;
    const moving = more || !!anim;
    if (!moving && scale < 1 && used < full) dirty = true;
    pace(moving);
    if (dirty) { renderer.render(cur.scene, camera); dirty = false; }
    if (moving) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const redraw = () => { dirty = true; kick(); };
  controls.addEventListener('change', redraw);
  controls.addEventListener('start', () => { mark(views, null); kick(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) redraw(); }).observe(stage);

  const mark = (box, el) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el));
  const fitDist = () => {
    const h = Math.tan(FOV / 2 * deg), [w, ht] = booth.fit;
    return Math.max(ht / 2 / h, w / 2 / (h * camera.aspect)) + .75;
  };
  const place = (az, pol, d, tgt) => {
    const s = new THREE.Spherical(d, pol * deg, az * deg);
    return new THREE.Vector3().setFromSpherical(s).add(new THREE.Vector3(...tgt));
  };
  const limits = on => {
    const [a, b] = on && booth.azimuth || [-Infinity, Infinity];
    controls.minAzimuthAngle = a * (isFinite(a) ? deg : 1); controls.maxAzimuthAngle = b * (isFinite(b) ? deg : 1);
    controls.minPolarAngle = on ? booth.polar[0] * deg : 0; controls.maxPolarAngle = on ? booth.polar[1] * deg : Math.PI;
    controls.minDistance = 0; controls.maxDistance = Infinity;
  };

  function go([az, pol, d, tgt = booth.target], instant) {
    leavePhoto();
    d ??= fitDist();
    const t1 = new THREE.Vector3(...tgt), s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)), t0 = controls.target.clone();
    let a1 = az * deg;
    if (!booth.azimuth) a1 = s0.theta + Math.atan2(Math.sin(a1 - s0.theta), Math.cos(a1 - s0.theta));
    const step = e => {
      const s = new THREE.Spherical(s0.radius + (d - s0.radius) * e, s0.phi + (pol * deg - s0.phi) * e, s0.theta + (a1 - s0.theta) * e);
      controls.target.copy(t0).lerp(t1, e);
      camera.position.setFromSpherical(s).add(controls.target);
      camera.lookAt(controls.target);
    };
    if (instant || calm.matches) { anim = null; step(1); redraw(); } else { anim = { t0: performance.now(), ms: 700, step }; kick(); }
  }

  // Foto: kamera 3D ditempatkan di posisi pemotret, lalu foto ditumpuk dengan penggeser
  const photoFov = () => {
    const ar = overlay.naturalWidth / overlay.naturalHeight || .75, v = Math.tan(photo.cam[3] / 2 * deg);
    camera.fov = 2 * Math.atan(v * Math.max(1, ar / camera.aspect)) / deg;
    camera.updateProjectionMatrix();
  };
  async function enterPhoto(p, btn) {
    anim = null;
    overlay.src = new URL(p.src + '.webp', base).href;
    try { await overlay.decode(); } catch { status.textContent = 'Foto gagal dimuat. Coba lagi.'; status.hidden = false; return; }
    if (!booth.photos.includes(p)) return;            // pengunjung sudah pindah booth
    status.hidden = true;
    photo = p; controls.enabled = false;
    const [pos, dir, up] = p.cam.slice(0, 3).map(a => new THREE.Vector3(...a));
    camera.position.copy(pos); camera.up.copy(up); camera.lookAt(pos.clone().add(dir));
    photoFov();
    overlay.hidden = wipe.hidden = bar.hidden = false; zoomBox.hidden = true;
    range.value = 50; slide();
    mark(photos, btn); mark(views, null);
    redraw();
  }
  function leavePhoto() {
    if (!photo) return;
    photo = null; controls.enabled = true;
    overlay.hidden = wipe.hidden = bar.hidden = true; zoomBox.hidden = false;
    camera.up.set(0, 1, 0); camera.fov = FOV; camera.updateProjectionMatrix();
    mark(photos, null);
  }
  const slide = () => {
    // Batas digeser di dalam bidang foto, bukan seluruh panggung
    const ar = overlay.naturalWidth / overlay.naturalHeight, w = stage.clientWidth, h = stage.clientHeight, pw = Math.min(w, h * ar);
    overlay.style.clipPath = `inset(0 ${w - ((w - pw) / 2 + pw * range.value / 100)}px 0 0)`;
    wipe.style.setProperty('--x', (w - pw) / 2 + pw * range.value / 100 + 'px');
  };
  range.addEventListener('input', slide);
  $('.b3-close').addEventListener('click', () => { go(Object.values(booth.views)[0]); mark(views, views.firstElementChild); views.firstElementChild.focus(); });

  const zoom = f => {
    leavePhoto();
    const v = camera.position.clone().sub(controls.target), d0 = v.length(), d1 = Math.min(Math.max(d0 * f, booth.dist[0]), Math.max(booth.dist[1], fitDist()));
    const step = e => { camera.position.copy(controls.target).addScaledVector(v, (d0 + (d1 - d0) * e) / d0); };
    if (calm.matches) { step(1); redraw(); } else { anim = { t0: performance.now(), ms: 220, step }; kick(); }
  };
  $('.b3-in').addEventListener('click', () => zoom(.8));
  $('.b3-out').addEventListener('click', () => zoom(1.25));
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (e.key === '+' || e.key === '=') zoom(.8);
    else if (e.key === '-') zoom(1.25);
    else if (k) {
      leavePhoto(); mark(views, null);
      const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)), c = (v, r) => r ? Math.min(Math.max(v, r[0]), r[1]) : v;
      go([c(s.theta / deg + k[0], booth.azimuth), c(s.phi / deg + k[1], booth.polar), s.radius, controls.target.toArray()], true);
    } else return;
    e.preventDefault();
  });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    full = used = Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 2);
    renderer.setPixelRatio(full);
    renderer.setSize(w, h, false);
    const refit = booth && !photo && views.querySelector('[aria-pressed=true]');
    camera.aspect = w / h;
    if (photo) { photoFov(); slide(); } else camera.updateProjectionMatrix();
    if (refit) go(booth.views[refit.textContent], true);
    dirty = true;
    raf && cancelAnimationFrame(raf); draw();
  }

  async function load(name) {
    if (!BOOTHS[name] || name === id) return;
    id = name;
    root.querySelectorAll('.b3-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.booth === name));
    root.querySelectorAll('[data-for]').forEach(n => { n.hidden = n.dataset.for !== name; });
    status.textContent = 'Menyiapkan booth…'; status.hidden = false;
    if (!cache[name]) {
      const def = BOOTHS[name], scene = new THREE.Scene();
      scene.background = new THREE.Color(def.bg);
      scene.environment = env; scene.environmentIntensity = def.env;
      scene.fog = new THREE.Fog(def.bg, 7, 13);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: def.floor, roughness: .95 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
      try { scene.add(floor, await def.build()); }
      catch (e) { console.error(e); id = null; status.textContent = 'Model gagal dimuat. Periksa koneksi, lalu pilih booth lagi.'; return; }
      cache[name] = { def, scene };
    }
    if (id !== name) return;
    leavePhoto(); anim = null;
    cur = cache[name]; booth = cur.def;
    limits(true);
    views.replaceChildren(...Object.entries(booth.views).map(([t, v]) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t });
      b.addEventListener('click', () => { go(v); mark(views, b); });
      return b;
    }));
    photos.replaceChildren(...booth.photos.map((p, i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button' }), im = new Image();
      im.src = new URL(p.src + '-kecil.webp', base).href; im.alt = `Bandingkan 3D dengan foto asli ${i + 1}`;
      b.append(im);
      b.addEventListener('click', () => enterPhoto(p, b));
      return b;
    }));
    mark(photos, null); mark(views, views.firstElementChild);
    controls.target.set(...booth.target);
    camera.position.copy(place(-30, 80, fitDist() * 1.05, booth.target));
    go(Object.values(booth.views)[0], true);
    renderer.shadowMap.needsUpdate = true;
    dirty = true; draw();
    status.hidden = true;
    root.classList.add('siap');
  }

  root.querySelectorAll('.b3-tabs button').forEach(b => b.addEventListener('click', () => load(b.dataset.booth)));
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); status.textContent = 'Tampilan 3D terhenti. Muat ulang halaman untuk melanjutkan.'; status.hidden = false; });
  new ResizeObserver(resize).observe(stage);
  resize();
  await load(root.dataset.mulai || 'eclat');
  return { load, view: n => go(booth.views[n], true), photo: i => photos.children[i].click(), info: () => renderer.info };
}
