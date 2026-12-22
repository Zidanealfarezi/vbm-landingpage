// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, gambar, nyala, tempel, tebal, sudut, alur, banjir, ruangan } from './alat.js';

export default async function grandville() {
  const [papan, tokoh, sisi, kepala, tulisan, logoMeja] = await gambar('grand-papan', 'grand-tokoh', 'grand-rak', 'grand-kepala', 'grand-tulisan', 'grand-meja');
  const g = new THREE.Group(), W = 1.192, H = 2.374, D = 3.692, F = .109;
  const pisah = pemisah(g);
  const putih = mat('#f4f3f1', { roughness: .5 }), biru = mat('#8dbfe9', { roughness: .75 }), alurBiru = mat('#79acde', { roughness: .7 }), tua = mat('#1d4bab', { roughness: .6 }), kuning = mat('#f0bd2c', { roughness: .5 });

  // Panggung putih mengilap, sudut kanan depan membulat
  tebal(g, mat('#f2f2f3', { roughness: .16 }), sudut(-W, W + .06, -.07, D, [0, .36]), F, 'y');
  pisah('Panggung', [0, 0, 0]);
  box(g, biru, -W - .02, -W, F, H, -D, 0);
  box(g, putih, -W - .1, -W - .02, 0, H + .03, -D - .06, .02);
  pisah('Dinding kiri', [-0.9, 0, 0]);
  box(g, putih, -W, W + .07, 0, H - .06, -D - .08, -D - .03);
  alur(g, alurBiru, -W, .061, F, 2.0, -D, 16, .02);
  pisah('Dinding belakang', [0, 0, -1]);
  // Dinding kanan putih, sudut atas membulat
  tebal(g, putih, sudut(.96, D, F, H, [0, 0, 0, .2]), .07, 'x', [W, 0, 0]);
  pisah('Dinding kanan', [0.9, 0, 0]);
  tempel(g, tulisan, 1.55, 1.55 * tulisan.image.height / tulisan.image.width, [-W + .004, 2.09, -.95], { putar: 90, alpha: true });
  const bintang = (y, z, r) => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .3 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat('#2a4f9e')); m.rotation.y = Math.PI / 2; m.position.set(-W + .004, y, z); g.add(m); };
  bintang(2.31, -.3, .045); bintang(2.27, -.36, .028); bintang(1.86, -.62, .035); bintang(1.88, -1.55, .035); bintang(2.27, -1.42, .03);

  pisah('Dinding kiri', [-0.9, 0, 0]);
  // Papan nama biru
  box(g, tua, -W, -.04, 1.975, 2.3, -D, -3.5); box(g, kuning, -W, -.04, 2.3, 2.335, -D, -3.49); box(g, kuning, -W, -.04, 1.955, 1.975, -D, -3.49);
  box(g, tua, -.04, W, 2.025, 2.33, -D, -2.391); box(g, kuning, -.05, W, 2.33, 2.365, -D, -2.38); box(g, kuning, -.05, W, 1.995, 2.025, -D, -2.38);
  tempel(g, papan, 1.21, .305, [.572, 2.1775, -2.389], { emissive: '#fff', emissiveMap: papan, emissiveIntensity: .1, roughness: .6 });

  pisah('Papan nama', [0, 0.75, -0.2]);
  // Panel putih dengan tokoh, dan kanopi beralur bertepi gelombang
  box(g, mat('#f3efe8', { roughness: .7 }), .061, W, F, 2.0, -D, -2.503);
  tempel(g, tokoh, .627, .627 * tokoh.image.height / tokoh.image.width, [.066 + .3135, F + .02 + .627 * tokoh.image.height / tokoh.image.width / 2, -2.501], { roughness: .7 });
  pisah('Panel tokoh', [0, 0, -0.35]);
  const n = 9, w = (W - .061) / n, sk = new THREE.Shape(); sk.moveTo(.061, 2.0); sk.lineTo(.061, 1.765);
  for (let i = 0; i < n; i++) sk.absarc(.061 + (i + .5) * w, 1.765, w / 2, Math.PI, 2 * Math.PI);
  sk.lineTo(W, 2.0);
  tebal(g, mat('#a9cbe8'), sk, .02, 'z', [0, 0, -2.49]); alur(g, alurBiru, .061, W, 1.765, 2.0, -2.466, 18, .01);
  for (const [x, z] of [[.2, -2.43], [.62, -2.43], [1.02, -2.43], [-.95, -3.55], [-.4, -3.55]]) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(.03, 20), nyala('#ffd894', 2)); l.rotation.x = Math.PI / 2; l.position.set(x, z < -3 ? 1.953 : 1.993, z); g.add(l);
    if (x < 0 || x === .62) { const p = new THREE.PointLight('#ffd08a', .5, 1.5, 1.8); p.position.set(x, 1.85, z + .1); g.add(p); }
  }

  pisah('Kanopi', [0, 0.35, 0.1]);
  // Meja kasir
  const meja = r => sudut(-.93, -.43, 2.259, 2.72, [0, r]);
  tebal(g, tua, meja(.05), .703 - F, 'y', [0, F, 0]); alur(g, tua, -.93, -.48, F, .703, -2.259, 9, .008);
  tebal(g, putih, meja(.05), .308, 'y', [0, .703, 0]);
  tempel(g, logoMeja, .355, .355 * logoMeja.image.height / logoMeja.image.width, [-.722, .856, -2.2575], { alpha: true, roughness: .5 });

  pisah('Meja kasir', [0, 0, 0.55]);
  // Rak: muka bergambar ke depan, sisi terbuka ke lorong
  const rak = (x, z, s) => {
    const q = new THREE.Group(), L = .4, dz = .25, r = .17, h = 1.297, tp = .016;
    const muka = sudut(0, L, F, h, [0, 0, r, 0]);
    for (const zz of [0, -dz + tp]) tebal(q, putih, muka, tp, 'z', [0, 0, zz - tp]);
    box(q, putih, 0, .015, F, h, -dz, -tp);
    const lng = new THREE.Shape(); lng.moveTo(0, h); lng.lineTo(L - r, h); lng.absarc(L - r, h - r, r, Math.PI / 2, 0, true); lng.lineTo(L - tp, h - r); lng.absarc(L - r, h - r, r - tp, 0, Math.PI / 2); lng.lineTo(0, h - tp);
    tebal(q, putih, lng, dz - 2 * tp, 'z', [0, 0, -dz + tp]);
    for (const y of [1.091, .881, .676, .461, .226]) { box(q, putih, 0, L - .008, y - .012, y, -dz + tp, -tp); box(q, putih, L - .014, L - .004, y - .006, y + .022, -dz + tp, -tp); }
    const f = new THREE.ShapeGeometry(muka, 20), uv = f.attributes.uv, p = f.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, s > 0 ? p.getX(i) / L : 1 - p.getX(i) / L, (p.getY(i) - F) / (h - F));
    // Gambar rak kiri sama dengan rak kanan, sudut membulatnya di sisi berlawanan
    const m = new THREE.Mesh(f, mat('#fff', { map: sisi, roughness: .5, side: THREE.DoubleSide })); m.position.z = .001; m.receiveShadow = true; q.add(m);
    q.scale.x = s; q.position.set(x, 0, z); g.add(q);
    const kp = sudut(-.1, .1, 0, .29, [0, 0, .035, .035]), kx = x + s * (s > 0 ? .115 : .095);
    tebal(g, putih, kp, .012, 'z', [kx, h, z - .06]);
    tempel(g, kepala, .19, .28, [kx, h + .142, z - .047], { roughness: .5 });
  };
  for (const z of [-.24, -.72, -1.2]) { rak(-W + .02, z, 1); pisah('Rak produk kiri', [-.3, 0, .6]); }
  for (const z of [-1.035, -1.5]) { rak(W - .05, z, -1); pisah('Rak produk kanan', [.35, 0, .6]); }

  banjir(g, [-.42, 2.42, -3.45], [.1, .3, -1.2], { terang: 7, jauh: 8 });
  banjir(g, [1.12, 2.62, -2.35], [-.5, .3, -.8], { terang: 6, jauh: 8 });
  pisah('Lampu', [0, 0.95, -0.2]);
  ruangan(g, '#f1f6ff', '#7f8590', .85, [.8, 2.4, 4], 1.05);
  return g;
}
