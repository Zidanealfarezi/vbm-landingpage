// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, stool, gambar, nyala, tempel, kanvas, tebal, sudut, sorot, cahaya, ruangan } from './alat.js';

export default async function dearme() {
  const [logo] = await gambar('dearme-logo');
  const g = new THREE.Group(), W = 3.135, D = 2.295, H = 2.587;
  const pisah = pemisah(g);
  const putih = mat('#ece9e4', { roughness: .8 }), kabinet = mat('#e6e3e0', { roughness: .55 }), zaitun = mat('#8f8a68', { roughness: .65 }), abu = mat('#747c73', { roughness: .85 }), toska = mat('#7fa39b', { roughness: .8 }), gelap = mat('#33291f', { roughness: .45 }), hitam = mat('#15161b', { roughness: .3 });
  const hangat = nyala('#fff0b8', 1.7);

  // Panggung berkarpet
  box(g, mat('#4b4f53', { roughness: 1 }), -.02, W + .03, -.13, 0, -D - .04, -.094);
  pisah('Panggung', [0, 0, 0]);
  // Dinding panjang dan dinding logo
  box(g, putih, 0, W, 0, 2.42, -D - .05, -D);
  box(g, zaitun, -.06, 0, 0, 2.42, -D - .05, -D + .06);
  pisah('Dinding panjang', [0, 0, -1]);
  box(g, putih, W, W + .06, 0, H, -D - .05, -.162);

  pisah('Dinding bergelombang', [0.9, 0, 0]);
  // Kanopi dengan lampu tanam
  box(g, zaitun, -.08, W, 2.416, 2.516, -D - .05, -D + .362);
  for (const x of [.55, 1.45, 2.35]) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(.045, 24), nyala('#ffe2b0', 2)); l.rotation.x = Math.PI / 2; l.position.set(x, 2.414, -D + .2); g.add(l);
    cahaya(g, [x, 2.4, -D + .2], [x, 1, -D + .08], { warna: '#ffe4bd', terang: 1.8, sudut: .75, jauh: 3 });
  }
  pisah('Kanopi', [0, 0.5, -0.8]);
  // Rangka zaitun, panel abu kehijauan, rak toska
  for (const [a, b] of [[.15, 1.24], [1.31, 2.28]]) {
    box(g, zaitun, a, a + .07, .0, 2.42, -D, -D + .05); box(g, zaitun, b - .05, b, .0, 2.42, -D, -D + .05); box(g, zaitun, a, b, 2.35, 2.42, -D, -D + .05);
  }
  for (const [a, b] of [[.18, 1.25], [1.27, 2.3]]) box(g, abu, a, b, 1.17, 1.85, -D + .05, -D + .08);
  for (const y of [1.76, 1.36]) for (const [a, b] of [[.29, 1.09], [1.33, 2.25]]) { const r = box(g, toska, a, b, y - .055, y + .05, -D + .08, -D + .1); r.rotation.x = .12; }
  pisah('Panel pajang', [0, 0, -0.5]);
  for (const x of [.62, 1.93]) { rod(g, putih, [x - .06, 2.385, -D + .05], [x - .06, 2.385, -D + .1], .012); sorot(g, [x, 2.4, -D + .12], [x, 1.9, -D + .03], { warna: '#fff4e2', terang: 1.1, sudut: .7, r: .035, l: .12 }); }

  pisah('Kanopi', [0, 0.5, -0.8]);
  // Lemari rendah
  box(g, kabinet, .12, 1.85, .565, .59, -D, -D + .455);
  box(g, mat('#4c423b'), .125, .135, 0, .565, -D, -D + .44);
  for (let i = 0; i < 3; i++) box(g, kabinet, .137 + i * .57, .702 + i * .57, .012, .562, -D + .01, -D + .445);
  for (const x of [.735]) rod(g, mat('#777', { metalness: .7, roughness: .3 }), [x, .5, -D + .44], [x, .5, -D + .452], .011);
  box(g, mat('#cbb79c'), .42, .78, .59, .606, -D + .13, -D + .33);

  pisah('Lemari rendah', [0, 0, -0.05]);
  // Dinding kanan: panel bergelombang dengan cahaya di tepinya
  const omb = new THREE.SplineCurve([[D, 1.46], [2.166, 1.496], [1.9, 1.575], [1.731, 1.608], [1.389, 1.62], [1.176, 1.698], [.925, 1.794], [.597, 1.853], [.3, 1.885], [.162, 1.893]].map(p => new THREE.Vector2(...p))).getPoints(60);
  tebal(g, putih, new THREE.Shape([...omb, new THREE.Vector2(.162, 0), new THREE.Vector2(D, 0)]), .035, 'x', [W - .035, 0, 0]);
  const led = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(omb.map(p => new THREE.Vector3(W - .012, p.y + .004, -p.x))), 90, .006, 6), hangat); g.add(led);
  const pendar = kanvas(512, 384, (c, X, Y) => {
    c.strokeStyle = '#fff3c4';
    for (let q = 100; q > 3; q -= 5) { c.globalAlpha = .05; c.lineWidth = q; c.beginPath(); omb.forEach((p, i) => c[i ? 'lineTo' : 'moveTo']((D - p.x) / D * X, (2.6 - p.y) / 1.6 * Y)); c.stroke(); }
  });
  const pd = new THREE.Mesh(new THREE.PlaneGeometry(D, 1.6), new THREE.MeshBasicMaterial({ map: pendar, transparent: true, depthWrite: false }));
  pd.rotation.y = -Math.PI / 2; pd.position.set(W - .004, 1.8, -D / 2); g.add(pd);
  // Papan pasak berlubang
  tempel(g, kanvas(512, 512, (c, X) => {
    c.fillStyle = '#ece9e4'; c.fillRect(0, 0, X, X); c.fillStyle = '#5d5b57';
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) (i + j) % 2 ? c.fillRect(i * 21.3 + 8, j * 21.3 + 4, 4, 13) : c.fillRect(i * 21.3 + 4, j * 21.3 + 9, 12, 4);
  }), .96, .95, [W - .037, 1.28, -.697], { putar: -90, roughness: .85 });

  pisah('Dinding bergelombang', [0.9, 0, 0]);
  // Papan logo menyala: garis luar pelat dijiplak dari foto
  const P = (x, y) => new THREE.Vector2(1.75 - x / 600, 3.1 - y / 600);
  const tepi = new THREE.CatmullRomCurve3([[73, 314], [90, 336], [122, 352], [133, 384], [136, 420], [152, 436], [200, 441], [460, 432], [715, 421], [738, 408], [744, 340], [762, 312], [812, 280], [834, 256], [830, 230], [800, 221], [753, 240], [709, 262], [682, 258], [655, 230], [612, 213], [575, 222], [535, 242], [490, 227], [435, 236], [390, 236], [330, 266], [304, 262], [300, 215], [309, 160], [296, 132], [262, 121], [239, 132], [213, 185], [184, 224], [128, 237], [87, 266]].map(([x, y]) => { const p = P(x, y); return new THREE.Vector3(p.x, p.y, 0); }), true, 'catmullrom', .3).getPoints(200);
  const pelat = new THREE.Shape(tepi.map(p => new THREE.Vector2(p.x, p.y)));
  tebal(g, nyala('#eceaff', 1.25), pelat, .035, 'x', [W - .085, 0, 0]).castShadow = false;
  tempel(g, logo, 780 / 600, 315 / 600, [W - .088, 3.1 - 267.5 / 600, -(1.75 - 450 / 600)], { putar: -90, alpha: true, warna: '#23232c' });
  const hl = new THREE.PointLight('#dcdcff', 1.5, 2.2, 1.7); hl.position.set(W - .3, 2.55, -1.0); g.add(hl);

  pisah('Papan nama menyala', [0.9, 0.45, 0]);
  // Meja kaca lampu dan bangku
  box(g, putih, 2.52, 3.09, .02, .95, -1.75, -1.16);
  box(g, nyala('#fffbe6', 1.15), 2.56, 3.05, .07, .9, -1.16, -1.155).castShadow = false;
  box(g, zaitun, 2.1, 2.52, .02, 1.0, -1.8, -1.75);
  pisah('Meja lampu', [0.45, 0, 0]);
  stool(g, 2.8, -.66, 0);

  pisah('Bangku', [0.35, 0, 0.45]);
  // Meja pulau berbentuk stadion
  const stadion = (x0, x1, r) => { const s = new THREE.Shape(), z = .66; s.absarc(x1 - r, z, r, -Math.PI / 2, Math.PI / 2); s.absarc(x0 + r, z, r, Math.PI / 2, 1.5 * Math.PI); return s; };
  tebal(g, gelap, stadion(.27, 1.78, .33), .93, 'y', [0, 0, 0], 40);
  tebal(g, mat('#26221f', { roughness: .4 }), stadion(-.2, 2.12, .47), .055, 'y', [0, .93, 0], 48);
  tebal(g, hangat, stadion(-.193, 2.113, .463), .02, 'y', [0, .985, 0], 48).castShadow = false;
  tebal(g, mat('#26221f', { roughness: .4 }), stadion(-.2, 2.12, .47), .03, 'y', [0, 1.005, 0], 48);
  const atas = mat('#f3f1ec', { roughness: .28 });
  tebal(g, atas, stadion(-.185, 2.105, .455), .006, 'y', [0, 1.032, 0], 48);
  tebal(g, zaitun, stadion(.3, 1.66, .2), .075, 'y', [0, 1.036, 0], 40);
  tebal(g, hangat, stadion(.305, 1.655, .195), .016, 'y', [0, 1.111, 0], 40).castShadow = false;
  tebal(g, zaitun, stadion(.3, 1.66, .2), .03, 'y', [0, 1.127, 0], 40);
  tebal(g, atas, stadion(.308, 1.652, .192), .005, 'y', [0, 1.155, 0], 40);
  pisah('Meja pulau', [0, 0, 0.75]);
  // Rangka di atas meja
  const rk = mat('#5d5345', { roughness: .5 });
  box(g, rk, -.09, -.01, 1.036, 1.66, -.7, -.62); box(g, rk, 1.77, 1.85, 1.036, 1.66, -.7, -.62);
  box(g, rk, -.13, 1.9, 1.66, 1.735, -.73, -.59); box(g, rk, -.01, 1.77, 1.45, 1.53, -.68, -.64);
  for (const [x, dx] of [[.3, -.06], [.77, .1], [1.05, -.05], [1.5, .1]]) {
    rod(g, putih, [x, 1.735, -.66], [x, 1.76, -.66], .04); rod(g, putih, [x, 1.76, -.66], [x, 1.81, -.66], .01);
    sorot(g, [x - dx * .5, 1.86, -.68], [x + dx * 3, 1.05, -.36], { warna: '#fff6e4', terang: 0, r: .037, l: .12 });
  }
  cahaya(g, [.5, 1.98, -.45], [.55, 1.0, -.62], { warna: '#fff4dc', terang: 2.2, sudut: .8, jauh: 2.4 });
  cahaya(g, [1.4, 1.98, -.45], [1.4, 1.0, -.62], { warna: '#fff4dc', terang: 2.2, sudut: .8, jauh: 2.4 });
  pisah('Rangka lampu', [0, 0.65, 0.75]);
  // Dua peraga kalung dan kotak hadiah
  for (const x of [.61, .955]) {
    const s = new THREE.Shape(); s.moveTo(-.1, 0); s.bezierCurveTo(-.12, .08, -.17, .12, -.16, .19); s.bezierCurveTo(-.13, .22, -.07, .22, -.04, .29); s.lineTo(.04, .29); s.bezierCurveTo(.07, .22, .13, .22, .16, .19); s.bezierCurveTo(.17, .12, .12, .08, .1, 0);
    tebal(g, hitam, s, .012, 'z', [x, 1.185, -.66]).rotation.x = -.12;
    box(g, mat('#d3b98a'), x - .11, x + .11, 1.16, 1.19, -.68, -.62);
  }
  box(g, mat('#f4f0ee'), 1.17, 1.31, 1.16, 1.2, -.7, -.6); box(g, mat('#c9202c'), 1.225, 1.25, 1.16, 1.203, -.702, -.598); box(g, mat('#c9202c'), 1.168, 1.312, 1.16, 1.203, -.662, -.638);

  pisah('Peraga kalung', [0, 0.25, 0.75]);
  cahaya(g, [1.6, 3.2, .6], [1.5, .2, -1.3], { warna: '#f5efe6', terang: 9, sudut: .95, bayang: true });
  ruangan(g, '#ececf2', '#5a5146', .72, [-3, 2.6, 3.2], .95, '#efe9ea');
  return g;
}
