// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, gambar, nyala, tempel, tebal, sudut, sorot, cahaya, kanvas, ruangan } from './alat.js';

export default async function milari() {
  const [logo] = await gambar('milari-logo');
  const g = new THREE.Group(), W = 1.844, L = 3.06, H = 2.433, K = .069;
  const pisah = pemisah(g);
  const marun = mat('#5c0e29', { roughness: .62 }), dalam = mat('#4f0d24', { roughness: .75 }), putih = mat('#f1eef0', { roughness: .5 }), rel = mat('#f4f2f4', { roughness: .35 });
  const pink = nyala('#ff7fd8', 1.7), ar = logo.image.width / logo.image.height;

  // Lantai dan plint putih
  box(g, putih, 0, W, 0, K, -L, 0); box(g, mat('#e4e0e2'), .02, W - .02, K, K + .004, -L, -.02);
  pisah('Lantai', [0, 0, 0]);
  // Dinding belakang dan kanan
  box(g, dalam, 0, W, K, H, -L, -L + .05); box(g, dalam, W - .05, W, K, H, -L, 0);
  pisah('Dinding dalam', [0.7, 0, -0.7]);
  // Tiang sudut, tiang kanan, dan ambang atas
  box(g, marun, 0, .278, K, H, -.278, 0); box(g, marun, 1.66, W, .84, H, -.278, 0);
  box(g, marun, .278, W, 1.95, H, -.278, 0);
  pisah('Tiang dan ambang', [0, 0, 0.45]);
  // Papan nama putih dengan pendar merah muda
  box(g, pink, -.012, W - .005, 1.972, 2.358, 0, .012).castShadow = false;
  box(g, mat('#f4eff2', { emissive: '#ffe9f6', emissiveIntensity: .12 }), .012, W - .012, 1.99, 2.34, .012, .03);
  tempel(g, logo, 1.549, 1.549 / ar, [.922, 2.158, .0315], { alpha: true, warna: '#1c181a' });
  const pendar = new THREE.PointLight('#ff6fd0', .9, 1.4, 1.7); pendar.position.set(.95, 1.86, .16); g.add(pendar);
  pisah('Papan nama', [0, 0.3, 0.9]);
  // Meja depan marun
  box(g, marun, .27, W, K, .84, -.5, -.004);
  pisah('Meja depan', [0, 0, 1.05]);
  // Meja samping putih
  box(g, putih, 0, .5, K, .814, -1.659, -.461); box(g, marun, .02, .27, K, .8, -.461, -.27);

  pisah('Meja samping', [-0.75, 0, 0]);
  // Menara kiri
  box(g, marun, 0, .33, K, 2.46, -2.4, -2.145); box(g, marun, 0, .06, K, 2.46, -L, -2.98);
  box(g, marun, 0, .5, K, .8, -L, -2.4); box(g, marun, 0, .5, 1.98, 2.46, -L, -2.4);
  box(g, putih, -.012, 0, 2.01, 2.44, -L, -2.15);
  tempel(g, logo, .78, .78 / ar, [-.0135, 2.225, -2.605], { putar: -90, alpha: true, warna: '#1c181a' });
  const kertas = kanvas(128, 256, (c, X, Y) => { c.fillStyle = '#f7f5f3'; c.fillRect(0, 0, X, Y); c.fillStyle = '#b9b2b2'; for (const o of [0, 128]) { c.fillRect(34, o + 14, 60, 5); for (let k = 0; k < 7; k++) c.fillRect(24, o + 34 + k * 11, 80, 3); } c.fillStyle = '#6b1230'; c.fillRect(0, 126, X, 4); });
  tempel(g, kertas, .2, .6, [.13, 1.3, -2.143]);

  pisah('Menara', [-0.65, 0, -0.75]);
  // Papan nama di dinding dalam
  box(g, mat('#e9e4e7'), W - .065, W - .05, 2.0, 2.36, -2.95, -.6);
  tempel(g, logo, 1.5, 1.5 / ar, [W - .0665, 2.18, -1.9], { putar: -90, alpha: true, warna: '#1c181a' });

  pisah('Dinding dalam', [0.7, 0, -0.7]);
  // Rel gantung putih
  const r = (a, b) => rod(g, rel, a, b, .014);
  for (const y of [1.86, 1.12]) {
    r([.45, y, -L + .4], [W - .1, y, -L + .4]); r([W - .4, y, -L + .4], [W - .4, y, -.45]);
    for (const [px, pz] of [[.45, -L + .4], [W - .4, -.45]]) r([px, y, pz], [px, y > 1.5 ? 1.95 : .8, pz]);
  }
  r([.3, 1.9, -.35], [W - .19, 1.9, -.35]); r([.3, 1.12, -.35], [W - .19, 1.12, -.35]); for (const x of [.3, W - .19]) r([x, .84, -.35], [x, 1.95, -.35]);
  box(g, dalam, .5, W - .05, K, .8, -L + .05, -L + .5); box(g, dalam, W - .5, W - .05, K, .8, -L + .5, -.5);

  pisah('Rel gantung', [0.1, 0, -0.2]);
  // Tiga lampu sorot di atas papan nama
  for (const x of [.36, 1.05, 1.72]) {
    rod(g, mat('#1b1a1c'), [x, H, -.12], [x, H + .06, -.12], .012);
    sorot(g, [x - .02, H + .13, -.17], [x + .06, 2.1, .2], { rumah: '#1b1a1c', warna: '#ffe3b4', terang: 1.2, sudut: .7, r: .04, l: .13 });
  }

  pisah('Lampu sorot', [0, 0.65, 0.45]);
  // Cermin lengkung berbingkai emas, bersandar di sudut
  const cm = new THREE.Group(), w = .2, h = 1.5;
  const lk = (q, S) => sudut(-w + q, w - q, q, h - q, [0, 0, w - q, w - q], S);
  const bk = lk(0); bk.holes.push(lk(.014, THREE.Path));
  tebal(cm, mat('#c9983f', { roughness: .3, metalness: .85 }), bk, .03, 'z', [0, 0, 0], 40);
  // Pantulan cermin disederhanakan menjadi gradasi emas
  const pantul = kanvas(64, 256, (c, X, Y) => { const q = c.createLinearGradient(0, 0, X * 1.4, Y); [[0, '#d8b06b'], [.28, '#f2dcab'], [.46, '#c99f58'], [.62, '#ead09a'], [1, '#9c7436']].forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, X, Y); });
  const kc = new THREE.Mesh(new THREE.ShapeGeometry(lk(.012), 40), new THREE.MeshBasicMaterial({ map: pantul })); kc.position.z = .018;
  for (let i = 0, u = kc.geometry.attributes.uv, p = kc.geometry.attributes.position; i < u.count; i++) u.setXY(i, (p.getX(i) + w) / (2 * w), p.getY(i) / h);
  cm.add(kc);
  cm.rotation.order = 'YXZ'; cm.rotation.set(-.235, -1.02, 0); cm.position.set(-.36, .01, .2); g.add(cm);

  pisah('Cermin lengkung', [-0.75, 0, 0.7]);
  cahaya(g, [-2.2, 4.2, 3.2], [.8, .8, -1], { warna: '#fff4e8', terang: 52, sudut: .62, bayang: true, jauh: 11 });
  cahaya(g, [.9, 3.4, -1.2], [.9, .4, -1.6], { warna: '#fff0e6', terang: 7, sudut: 1, jauh: 5 });
  ruangan(g, '#f3f0ff', '#4b4f8c', 1.05, [-3, 2.2, 1.6], 1.1);
  return g;
}
