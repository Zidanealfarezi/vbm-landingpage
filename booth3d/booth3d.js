// Halaman pembuka dan portfolio 3D: scroll mengurai tiap booth menjadi bagian-bagiannya, lalu menyatukannya lagi.
// Dimuat oleh index.html setelah halaman tampil. Sampai siap, gambar pembuka.webp mengisi tempatnya.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { ringankan, samakanLampu } from './ringan.js';

const deg = Math.PI / 180, FOV = 26;
// az: arah kamera awal, terurai, akhir. pol: kemiringan. env: terang lingkungan
const BOOTH = {
  eclat:      { muat: () => import('./eclat.js'),      env: .5,  az: [-26, -24, 14],  pol: 74 },
  sunkist:    { muat: () => import('./sunkist.js'),    env: .5,  az: [28, -28, -8],   pol: 74 },
  coconi:     { muat: () => import('./coconi.js'),     env: .45, az: [-8, -36, -30],  pol: 68 },
  dearme:     { muat: () => import('./dearme.js'),     env: .4,  az: [-14, -38, -46], pol: 70 },
  glam:       { muat: () => import('./glam.js'),       env: .4,  az: [32, 30, -6],    pol: 72 },
  grandville: { muat: () => import('./grandville.js'), env: .5,  az: [-16, -16, 8],   pol: 70 },
  imin:       { muat: () => import('./imin.js'),       env: .4,  az: [30, 32, -8],    pol: 74 },
  milari:     { muat: () => import('./milari.js'),     env: .45, az: [4, -28, -42],   pol: 72 },
  // Ilustrasi untuk halaman layanan, bukan proyek
  lemari:     { muat: () => import('./lemari.js'),     env: .5,  az: [-30, -26, 18],  pol: 76 },
  panggung:   { muat: () => import('./panggung.js'),   env: .5,  az: [-28, -24, 16],  pol: 74 },
};
const AWAL = 2.6;   // panjang bagian pembuka dibanding satu booth
const jepit = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const halus = (a, b, v) => { v = jepit((v - a) / (b - a)); return v * v * v * (v * (6 * v - 15) + 10); };
const campur = (a, b, t) => a + (b - a) * t;

export async function start(root) {
  const $ = s => root.querySelector(s), jalur = $('.b3-jalur'), stage = $('.b3-stage'), canvas = $('canvas');
  const bab = [...root.querySelectorAll('.b3-bab')], ids = bab.map(b => b.dataset.booth), N = ids.length, awal = [...root.querySelectorAll('.b3-awal')], status = $('.b3-status');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)');
  const r3 = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r3.setClearColor(0, 0);
  r3.shadowMap.enabled = true; r3.shadowMap.type = THREE.PCFSoftShadowMap; r3.shadowMap.autoUpdate = false;
  r3.toneMapping = THREE.NeutralToneMapping;
  const pm = new THREE.PMREMGenerator(r3), env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const kamera = new THREE.PerspectiveCamera(FOV, 1, .1, 80);

  let W = 1, H = 1, L = 1, lebar = true, area = {}, raf = 0, kini = -1, posisi = 0, tujuan = 0, tampak = true, tengok = 0, tarik = null;
  let penuh = 1, skala = 1, pakai = 0, lalu = 0, lambat = 0, selang = 0;

  const siap = {};
  const muat = i => ids[i] && (siap[ids[i]] ??= (async () => {
    const def = BOOTH[ids[i]], g = await (await def.muat()).default();
    const scene = new THREE.Scene();
    scene.environment = env; scene.environmentIntensity = def.env;
    ringankan(g, Object.values(g.userData.bagian)); samakanLampu(g);
    const bagian = Object.entries(g.userData.bagian).map(([nama, o], n, s) => ({ nama, o, geser: o.userData.geser, tunda: n / s.length * .35, kotak: new THREE.Box3().setFromObject(o) }));
    const utuh = new THREE.Box3(), urai = new THREE.Box3();
    for (const b of bagian) { utuh.union(b.kotak); urai.union(b.kotak.clone().translate(b.geser)); }
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .32 }));
    lantai.rotation.x = -Math.PI / 2; lantai.position.y = utuh.min.y - .004; lantai.receiveShadow = true;
    // Cahaya utama khusus tampilan terurai, supaya tiap bagian punya bayangan di lantai
    const m = new THREE.DirectionalLight('#fff', 1.1), c = utuh.getCenter(new THREE.Vector3());
    m.position.set(c.x - 3, 8, c.z + 4); m.target.position.copy(c); m.castShadow = true;
    m.shadow.mapSize.setScalar(lebar ? 1024 : 512); m.shadow.radius = 6; m.shadow.bias = -.0008; m.shadow.normalBias = .02;
    Object.assign(m.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
    scene.add(g, lantai, m, m.target);
    await r3.compileAsync(scene, kamera);
    scene.traverse(o => { if (o.material?.map) r3.initTexture(o.material.map); });
    return siap[ids[i]].hasil = { def, scene, bagian, utuh, urai, e: -1 };
  })().catch(e => { console.error('Anatomi:', ids[i], e); delete siap[ids[i]]; throw e; }));

  // Jarak kamera supaya seluruh kotak masuk ke area yang disediakan
  const S = new THREE.Spherical(), V = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  const muatkan = (k, pusat) => {
    const t = Math.tan(FOV / 2 * deg), tx = t * area.w / H, ty = t * area.h / H; let d = 0;
    for (let i = 0; i < 8; i++) {
      V.set(i & 1 ? k.max.x : k.min.x, i & 2 ? k.max.y : k.min.y, i & 4 ? k.max.z : k.min.z).sub(pusat);
      const z = V.dot(Z); d = Math.max(d, Math.abs(V.dot(X)) / tx + z, Math.abs(V.dot(Y)) / ty + z);
    }
    return d;
  };
  function arahkan(h, az, e) {
    S.set(1, h.def.pol * deg, az * deg); Z.setFromSpherical(S); X.set(0, 1, 0).cross(Z).normalize(); Y.crossVectors(Z, X);
    h.utuh.getCenter(A); h.urai.getCenter(B); T.lerpVectors(A, B, e);
    const d = campur(muatkan(h.utuh, A) * 1.06, muatkan(h.urai, B), e);
    kamera.position.copy(T).addScaledVector(Z, d); kamera.lookAt(T); kamera.updateMatrixWorld();
  }
  function ganti(i) {
    kini = i; bingkai();
    root.dataset.warna = bab[i].dataset.warna;
    bab.forEach((b, j) => b.classList.toggle('kini', j === i));
    status.hidden = true;
    muat(i).then(() => { if (kini === i) minta(); muat(i + 1)?.catch(() => {}); })
      .catch(() => { if (kini === i) { status.textContent = 'Model 3D gagal dimuat. Periksa koneksi, lalu muat ulang.'; status.hidden = false; } });
  }
  const tajam = k => { if (pakai !== penuh * k) { pakai = penuh * k; r3.setPixelRatio(pakai); } };

  function gambar() {
    raf = 0; if (!tampak) return;
    const beda = tujuan - posisi;
    posisi = tenang.matches || Math.abs(beda) > 1.2 || Math.abs(beda) < .0004 ? tujuan : posisi + beda * .14;
    if (!tarik) tengok = Math.abs(tengok) > .05 ? tengok * .9 : 0;
    const p = jepit(posisi, 0, N - 1 + AWAL - .0001), i = p < AWAL ? 0 : 1 + Math.floor(p - AWAL), t = i ? p - AWAL - i + 1 : p / AWAL;
    if (i !== kini) ganti(i);
    const h = siap[ids[i]]?.hasil; let gerak = posisi !== tujuan || !!tarik || tengok !== 0;
    const e = i ? halus(.14, .42, t) * (1 - halus(.64, .88, t)) : 1 - halus(.3, .72, t);
    const masuk = i ? halus(0, .1, t) : 1, keluar = i < N - 1 ? 1 - halus(i ? .93 : .97, 1, t) : 1;
    const teks = i ? masuk * keluar : halus(.72, .78, t) * keluar;
    bab[i].style.opacity = teks; // Pembuka: perkenalan, lalu alasan memilih, lalu nama booth pertama
    [1 - halus(.24, .31, t), halus(.33, .4, t) * (1 - halus(.63, .7, t))].forEach((v, j) => { if (i) v = 0; awal[j].style.opacity = v; awal[j].inert = v < .5; awal[j].style.visibility = v ? 'visible' : 'hidden'; });
    if (!lebar && !i) bingkai(halus(.24, .36, t) * (1 - halus(.62, .74, t)));   // HP: beri ruang untuk daftar alasan
    canvas.style.opacity = masuk * keluar;
    if (h) {
      const now = performance.now(), dt = now - lalu; lalu = gerak ? now : 0;
      if (gerak && dt < 1000) lambat = dt > 40 ? lambat + 1 : Math.max(0, lambat - 1);
      if (lambat > 2 && skala > .5) { skala *= .75; lambat = 0; }
      tajam(gerak ? skala : 1);
      if (h.e !== e) {
        for (const b of h.bagian) { b.e = halus(b.tunda, b.tunda + .65, e); b.o.position.copy(b.geser).multiplyScalar(b.e); }
        h.e = e; if (skala === 1 || ++selang % 3 === 0 || e === 0 || e === 1) r3.shadowMap.needsUpdate = true;   // perangkat lambat: bayangan diperbarui tiap tiga gambar
      }
      const [a, b, c] = h.def.az;
      arahkan(h, (t < .5 ? campur(a, b, halus(0, .45, t)) : campur(b, c, halus(.6, .95, t))) + tengok, e);
      r3.render(h.scene, kamera);
      if (!root.classList.contains('siap')) root.classList.add('siap');
    }
    if (gerak || (h && pakai < penuh)) minta();
  }
  const minta = () => { if (!raf) raf = requestAnimationFrame(gambar); };
  let kunci = false;
  const baca = () => { if (kunci) return; const r = jalur.getBoundingClientRect(), a = parseFloat(getComputedStyle(stage).top) || 0; tujuan = jepit((a - r.top) / (r.height - H)) * (N - 1 + AWAL); minta(); };
  // Area booth: di kanan teks (desktop), di bawah teks (HP). Pembuka butuh ruang teks lebih lebar
  function bingkai(turun = 0) {
    const buka = kini < 1, tepi = lebar ? Math.max(40, (W - 1360) / 2) : 16;
    const kiri = lebar ? tepi + Math.min(W, 1440) * (buka ? .47 : .3) : tepi, kanan = W - tepi;
    const y = lebar ? L * .08 : L * (buka ? .28 + turun * (L < 540 ? .29 : .15) : .24), h = lebar ? L * .82 : L * (buka ? .56 - turun * .18 : .64);
    area = { w: kanan - kiri, h };
    kamera.aspect = W / H; kamera.setViewOffset(W, H, W / 2 - (kiri + kanan) / 2, H / 2 - y - h / 2, W, H);
  }
  function ukur() {
    W = stage.clientWidth; H = stage.clientHeight; L = awal[0].clientHeight || H; if (!W || !H) return;   // L = tinggi yang selalu terlihat, tanpa bar browser HP
    lebar = W >= 900;
    bingkai();
    penuh = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.75); pakai = penuh * skala;
    r3.setPixelRatio(pakai); r3.setSize(W, H, false);
    baca();
  }
  canvas.addEventListener('pointerdown', e => { tarik = { x: e.clientX, a: tengok }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (tarik) { tengok = jepit(tarik.a - (e.clientX - tarik.x) * .08, -26, 26); minta(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { tarik = null; minta(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); status.textContent = 'Tampilan 3D terhenti. Muat ulang halaman untuk melanjutkan.'; status.hidden = false; });
  addEventListener('scroll', baca, { passive: true });
  new ResizeObserver(ukur).observe(stage);
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; if (tampak) baca(); }).observe(jalur);
  ukur();
  return { ids, info: () => r3.info, /* dipakai saat pengujian */ async ke(p) { kunci = true; await muat(p < AWAL ? 0 : 1 + Math.floor(p - AWAL)); skala = 1; tujuan = posisi = p; for (let k = 0; k < 2; k++) { cancelAnimationFrame(raf); gambar(); await new Promise(r => setTimeout(r, 20)); } } };
}
