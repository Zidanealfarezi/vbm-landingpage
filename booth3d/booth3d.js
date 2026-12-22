// Tur booth 3D yang digerakkan oleh scroll. Dimuat oleh index.html hanya saat bagiannya hampir terlihat.
// Tiap booth: kamera masuk, mengitari booth, menempati posisi pemotret, lalu model melebur menjadi foto aslinya.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const base = new URL('.', import.meta.url);
const deg = Math.PI / 180, FOV = 32, LATAR = '#0a0a0a';

// jalur: titik kamera [azimut, kemiringan, jarak (1 = booth pas di layar), sasaran?]
// cam: posisi, arah, atas, dan sudut lensa kamera HP saat foto diambil (dihitung dari foto)
const BOOTHS = {
  sunkist: {
    muat: () => import('./sunkist.js'), env: .34, lantai: '#5d5a54', sasaran: [0, 1.15, -.285], pas: [2.5, 2.75],
    jalur: [[-170, 78, 1.5], [-105, 80, 1.02], [-40, 66, .98], [-22, 82, .74, [-.25, 1.4, -.1]], [2, 84, 1]],
    foto: 'sunkist-1', cam: [[.081, 1.678, 3.158], [-.0412, -.0488, -.998], [.0129, .9987, -.0494], 53.47],
  },
  coconi: {
    muat: () => import('./coconi.js'), env: .3, lantai: '#5a0e15', sasaran: [1.35, 1.05, -1.5], pas: [4.0, 2.7],
    jalur: [[-8, 62, 1.45], [-52, 72, 1.02], [-30, 80, .62, [.75, .85, -1.1]], [-14, 82, .72, [1.7, 1.4, -1.7]], [-34, 80, .95]],
    foto: 'coconi-1', cam: [[-.913, 1.33, 1.307], [.5807, -.0945, -.8086], [.0426, .9954, -.0858], 54.84],
  },
  dearme: {
    muat: () => import('./dearme.js'), env: .16, lantai: '#141d55', sasaran: [1.55, 1.2, -1.1], pas: [4.0, 2.9],
    jalur: [[-6, 66, 1.4], [-58, 74, 1], [-48, 80, .55, [1.1, 1.2, -.8]], [-52, 84, .74, [2.5, 1.85, -1.1]], [-46, 82, .9]],
    foto: 'dearme-1', cam: [[-1.742, 1.745, 1.668], [.7484, -.0712, -.6595], [.0598, .9974, -.0398], 63.69],
  },
  eclat: {
    muat: () => import('./eclat.js'), env: .22, lantai: '#152263', sasaran: [0, 1.22, -.75], pas: [2.4, 2.95],
    jalur: [[-44, 58, 1.45], [-30, 80, 1], [-46, 84, .5, [.6, 1.45, -.75]], [10, 86, .62, [.1, 1.2, -1]], [8, 84, 1]],
    foto: 'eclat-1', cam: [[-.117, 1.699, 2.934], [.0158, .0498, -.9986], [-.0096, .9987, .0497], 68.11],
  },
  glam: {
    muat: () => import('./glam.js'), env: .2, lantai: '#141f52', sasaran: [.05, 1.42, -1.05], pas: [2.6, 3.3],
    jalur: [[34, 62, 1.45], [24, 80, 1], [-34, 84, .5, [.75, 1.5, -1.05]], [-2, 86, .55, [.05, 1.9, -1.9]], [-6, 84, 1]],
    foto: 'glam-1', cam: [[.2, 1.91, 2.951], [-.0212, -.0487, -.9986], [.0157, .9987, -.049], 64.9],
  },
  grandville: {
    muat: () => import('./grandville.js'), env: .34, lantai: '#561214', sasaran: [0, 1.15, -1.75], pas: [3.1, 3.0],
    jalur: [[30, 60, 1.4], [22, 78, 1], [12, 84, .55, [-.6, 1.05, -.9]], [-4, 86, .55, [.45, 1.35, -2.4]], [4, 84, 1]],
    foto: 'grandville-1', cam: [[.398, 1.417, 2.275], [-.1528, -.0765, -.9853], [-.0033, .997, -.0769], 55.02],
  },
  imin: {
    muat: () => import('./imin.js'), env: .2, lantai: '#2b2b2d', sasaran: [0, 1.22, -.5], pas: [3.4, 2.8],
    jalur: [[-36, 62, 1.4], [-28, 80, 1], [14, 86, .5, [-.85, 1.45, -.8]], [-14, 86, .52, [.7, 1.4, -.8]], [0, 85, .95]],
    foto: 'imin-1', cam: [[-.242, 1.572, 2.442], [.0363, -.0841, -.9958], [-.0123, .9963, -.0845], 55.86],
  },
  milari: {
    muat: () => import('./milari.js'), env: .3, lantai: '#152a78', sasaran: [.75, 1.2, -1.2], pas: [4.2, 3.0],
    jalur: [[14, 60, 1.4], [-20, 78, 1], [-10, 88, .5, [.9, 1.9, 0]], [-66, 78, .75, [.3, 1.25, -1.2]], [-44, 82, 1]],
    foto: 'milari-1', cam: [[-2.871, 1.564, 2.814], [.6831, .1215, -.7201], [-.0946, .9925, .0777], 67.24],
  },
};

const jepit = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const halus = (a, b, v) => { v = jepit((v - a) / (b - a)); return v * v * (3 - 2 * v); };

export async function start(root) {
  const $ = s => root.querySelector(s);
  const jalurEl = $('.b3-jalur'), stage = $('.b3-stage'), canvas = $('canvas'), foto = $('.b3-foto'), status = $('.b3-status');
  const bab = [...root.querySelectorAll('.b3-bab')], tanda = [...root.querySelectorAll('.b3-tanda i')], N = bab.length;
  const ids = bab.map(b => b.dataset.booth);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;             // booth diam: bayangan cukup dihitung sekali per booth
  renderer.toneMapping = THREE.NeutralToneMapping;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(FOV, 1, .05, 60);

  let W = 1, H = 1, sx = 0, sy = 0, ph = 1, raf = 0, terlihat = true, kini = -1, posisi = 0, tujuan = 0, tengok = 0, tarik = null;

  // Perangkat lambat: turunkan ketajaman selama bergerak, kembali tajam saat diam
  let full = 1, scale = 1, used = 0, last = 0, slow = 0;
  const sharpness = k => { if (used !== full * k) { used = full * k; renderer.setPixelRatio(used); } };
  const pace = moving => {
    const now = performance.now(), dt = now - last;
    last = moving ? now : 0;
    if (moving && dt < 1000) slow = dt > 40 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 3 && scale > .45) { scale *= .7; slow = 0; }
    sharpness(moving ? scale : 1);
  };

  // Pemuatan per booth: yang sedang tampil, lalu satu berikutnya
  const siap = {};
  const muat = i => {
    const id = ids[i];
    if (!id) return null;
    return siap[id] ??= (async () => {
      const def = BOOTHS[id], [m] = await Promise.all([def.muat(), pramuat(def.foto)]);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(LATAR);
      scene.environment = env; scene.environmentIntensity = def.env;
      scene.fog = new THREE.Fog(LATAR, 7, 15);
      const lantai = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ roughness: .9, map: redup(def.lantai) }));
      lantai.rotation.x = -Math.PI / 2; lantai.position.set(def.sasaran[0], id === 'dearme' ? -.13 : 0, def.sasaran[2]); lantai.receiveShadow = true;
      scene.add(lantai, await m.default());
      await renderer.compileAsync(scene, camera);
      scene.traverse(o => { if (o.material?.map) renderer.initTexture(o.material.map); });
      return siap[id].hasil = { def, scene, baru: true };
    })().catch(e => { console.error('Booth 3D:', id, e); delete siap[id]; throw e; });
  };
  const alamat = n => new URL(n + '.webp', base).href;
  const pramuat = n => { const im = new Image(); im.src = alamat(n); return im.decode().catch(() => {}); };
  // Lantai memudar ke latar supaya booth berdiri di panggung gelap
  function redup(warna) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 112);
    x.fillStyle = LATAR; x.fillRect(0, 0, 256, 256);
    g.addColorStop(0, warna); g.addColorStop(.35, warna); g.addColorStop(1, warna + '00');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Kamera
  const jarakPas = ([w, h]) => {
    const t = Math.tan(FOV / 2 * deg), lebar = (W - Math.abs(sx) * 2) / H, tinggi = (H - Math.abs(sy) * 2) / H;
    return Math.max(h / 2 / (t * tinggi), w / 2 / (t * lebar)) + .75;
  };
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const P = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Spherical(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), O = new THREE.Vector3();
  function arahkan(def, t) {
    const k = def.jalur, u = halus(0, .66, t) * .35 + jepit(t / .66) * .65, f = u * (k.length - 1), i = Math.min(Math.floor(f), k.length - 2), e = f - i;
    const q = j => k[jepit(j, 0, k.length - 1)], v = n => cr(q(i - 1)[n], q(i)[n], q(i + 1)[n], q(i + 2)[n], e), s = n => cr(...[i - 1, i, i + 1, i + 2].map(j => (q(j)[3] || def.sasaran)[n]), e);
    const kePhoto = halus(.6, .78, t);
    T.set(s(0), s(1), s(2));
    S.set(jarakPas(def.pas) * v(2), v(1) * deg, (v(0) + tengok * (1 - kePhoto)) * deg);
    camera.up.set(0, 1, 0);
    camera.position.setFromSpherical(S).add(T);
    camera.lookAt(T);
    camera.fov = FOV;
    if (kePhoto) {
      const [pos, dir, up, vf] = def.cam;
      P.set(...pos); O.set(...dir).add(P); M.lookAt(P, O, T.set(...up)); Q.setFromRotationMatrix(M);
      camera.position.lerp(P, kePhoto); camera.quaternion.slerp(Q, kePhoto);
      const ar = ph;                                   // tinggi foto dibanding tinggi panggung
      const ff = 2 * Math.atan(Math.tan(vf / 2 * deg) / ar) / deg;
      camera.fov = FOV + (ff - FOV) * kePhoto;
    }
    camera.updateProjectionMatrix();
  }

  // Foto ditempatkan di bidang yang sama dengan kamera pemotret
  let rasio = .75;
  function ukurFoto() {
    const kiri = W >= 900, bw = kiri ? W - Math.abs(sx) * 2 : W, bh = kiri ? H * .94 : H - Math.abs(sy) * 2 - 20;
    const h = Math.min(bh, bw / rasio), w = h * rasio;
    ph = h / H;
    Object.assign(foto.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + sx + 'px', top: (H - h) / 2 + sy + 'px' });
  }
  function ganti(i) {
    kini = i;
    bab.forEach((b, j) => b.classList.toggle('kini', j === i));
    const d = BOOTHS[ids[i]];
    foto.src = alamat(d.foto);
    foto.alt = 'Foto asli booth ' + bab[i].querySelector('h3').textContent;
    foto.decode().catch(() => {}).then(() => { if (kini === i && foto.naturalWidth) { rasio = foto.naturalWidth / foto.naturalHeight; ukurFoto(); minta(); } });
    muat(i).then(() => { if (kini === i) { status.hidden = true; minta(); } muat(i + 1)?.catch(() => {}); })
      .catch(() => { if (kini === i) { status.textContent = 'Model 3D gagal dimuat. Periksa koneksi, lalu gulir lagi.'; status.hidden = false; } });
    if (!siap[ids[i]]?.hasil) { status.textContent = 'Menyiapkan booth…'; status.hidden = false; }
  }

  const gambar = () => {
    raf = 0;
    if (!terlihat) return;
    const beda = tujuan - posisi;
    // Mengejar posisi scroll dengan halus; lompatan jauh langsung diikuti
    posisi = calm.matches || Math.abs(beda) > 1.2 || Math.abs(beda) < .0004 ? tujuan : posisi + beda * .16;
    if (!tarik && Math.abs(tengok) > .05) tengok *= .9; else if (!tarik) tengok = 0;
    const p = jepit(posisi, 0, N - .0001), i = Math.floor(p), t = p - i;
    if (i !== kini) ganti(i);
    const h = siap[ids[i]]?.hasil, gerak = posisi !== tujuan || !!tarik || tengok !== 0;
    if (h) {
      if (h.baru) { h.baru = false; renderer.shadowMap.needsUpdate = true; }
      pace(gerak);
      arahkan(h.def, t);
      const f = halus(.76, .84, t) * (i === N - 1 ? 1 : 1 - halus(.955, 1, t));
      foto.style.opacity = f;
      canvas.style.opacity = halus(0, .05, t) * (1 - halus(.86, .93, t));
      root.classList.toggle('foto', f > .5);
      if (t < .94) renderer.render(h.scene, camera);
    } else { canvas.style.opacity = 0; foto.style.opacity = 0; }
    tanda.forEach((el, j) => el.style.setProperty('--isi', jepit(p - j)));
    if (gerak || (h && used < full)) minta();
  };
  const minta = () => { if (!raf) raf = requestAnimationFrame(gambar); };

  // Posisi dibaca dari scroll halaman
  let kunci = false;
  const baca = () => {
    if (kunci) return;
    const r = jalurEl.getBoundingClientRect(), atas = parseFloat(getComputedStyle(stage).top) || 0;
    tujuan = jepit((atas - r.top) / (r.height - H), 0, 1) * N;
    minta();
  };
  function ukur() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    const lebar = W >= 900;                            // teks di kiri (desktop) atau di bawah (HP)
    sx = lebar ? Math.min(W * .15, 230) : 0; sy = lebar ? 0 : -H * .1;
    full = Math.min(devicePixelRatio || 1, W < 700 ? 1.75 : 2); used = full * scale;
    renderer.setPixelRatio(used); renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.setViewOffset(W, H, -sx, -sy, W, H);
    ukurFoto(); baca();
  }

  // Selain scroll, booth bisa ditengok dengan menggeser ke samping
  canvas.addEventListener('pointerdown', e => { tarik = { x: e.clientX, a: tengok }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (tarik) { tengok = jepit(tarik.a - (e.clientX - tarik.x) * 50 / Math.min(W, 700), -26, 26); minta(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { tarik = null; minta(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); status.textContent = 'Tampilan 3D terhenti. Muat ulang halaman untuk melanjutkan.'; status.hidden = false; });

  addEventListener('scroll', baca, { passive: true });
  new ResizeObserver(ukur).observe(stage);
  new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; if (terlihat) baca(); }).observe(jalurEl);
  root.classList.add('siap');
  ukur();
  return {
    ids, muat, info: () => renderer.info,
    // dipakai saat pengujian: tampilkan titik tertentu tanpa animasi
    async ke(p) { const i = Math.min(Math.floor(p), N - 1); kunci = true; await muat(i); tujuan = posisi = p; kini = -1; gambar(); await foto.decode().catch(() => {}); await new Promise(r => setTimeout(r, 30)); scale = 1; tujuan = posisi = p; cancelAnimationFrame(raf); gambar(); },
  };
}
