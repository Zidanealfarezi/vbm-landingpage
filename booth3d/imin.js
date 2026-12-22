// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, gambar, nyala, tempel, kanvas, tebal, sudut, cakram, sorot, banjir, ruangan } from './alat.js';

export default async function imin() {
  const [logo, kiri, kanan] = await gambar('imin-logo', 'imin-kiri', 'imin-kanan');
  const g = new THREE.Group(), W = 1.474, H = 2.516, D = .938;
  const pisah = pemisah(g);
  const putih = mat('#efe5e1', { roughness: .8 }), terang = mat('#f7f0ec', { roughness: .6 }), hitam = mat('#17171a', { roughness: .4, metalness: .3 }), gelap = mat('#101013', { roughness: .9 });

  box(g, mat('#3a3e3d', { roughness: 1 }), -W - .12, W + .12, 0, .012, -D, .05);
  pisah('Lantai karpet', [0, 0, 0]);
  for (const s of [-1, 1]) {
    box(g, putih, Math.min(s * W, s * (W + .1)), Math.max(s * W, s * (W + .1)), 0, H, -D - .06, 0);
    box(g, mat('#2a2a2d'), Math.min(s * (W + .1), s * (W + .12)), Math.max(s * (W + .1), s * (W + .12)), 0, H, -D - .06, 0);
    pisah(s < 0 ? 'Dinding kiri' : 'Dinding kanan', [s * .9, 0, 0]);
  }
  // Dinding belakang dengan bukaan gelap di tengah
  const d = sudut(-W, W, 0, H, []); d.holes.push(sudut(-.411, .38, .001, 1.983, [], THREE.Path));
  tebal(g, putih, d, .06, 'z', [0, 0, -D - .06]);
  box(g, gelap, -.6, .56, 0, 2.05, -D - .72, -D - .68);
  box(g, gelap, -.6, -.55, 0, 2.05, -D - .7, -D - .06); box(g, gelap, .51, .56, 0, 2.05, -D - .7, -D - .06); box(g, gelap, -.6, .56, 2, 2.05, -D - .7, -D - .06);

  pisah('Dinding belakang', [0, 0, -0.9]);
  // Dua bingkai lengkung dengan lampu LED hangat di tepi dalam
  const lengkung = (r, y0, y, S) => sudut(-r, r, y0, y + r, [0, 0, r, r], S);
  for (const [cx, ro, ri, tex, top] of [[-.94, .528, .438, kiri, 1.964], [.892, .53, .425, kanan, 1.962]]) {
    const b = lengkung(ro, .012, top); b.holes.push(lengkung(ri, .013, top, THREE.Path));
    tebal(g, terang, b, .12, 'z', [cx, 0, -D], 40);
    const jalur = [new THREE.Vector3(-ri + .012, .05, 0)];
    for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 - i / 40); jalur.push(new THREE.Vector3(Math.cos(a) * (ri - .012), top + Math.sin(a) * (ri - .012), 0)); }
    jalur.push(new THREE.Vector3(ri - .012, .05, 0));
    const led = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jalur, false, 'catmullrom', .1), 220, .0095, 8), nyala('#ffdc85', 2));
    led.position.set(cx, 0, -D + .03); g.add(led);
    // Pendar LED di dinding
    const w = 2 * ri, h = top + ri, pendar = kanvas(256, 640, (c, X, Y) => {
      const u = x => (x + ri) / w * X, v = y => Y - y / h * Y;
      c.strokeStyle = '#ffbe55'; c.lineJoin = 'round';
      for (let q = 92; q > 3; q -= 5) {
        c.globalAlpha = .06; c.lineWidth = q; c.beginPath();
        jalur.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](u(p.x), v(p.y))); c.stroke();
      }
    });
    const p = new THREE.Mesh(new THREE.ShapeGeometry(lengkung(ri, 0, top), 40), new THREE.MeshBasicMaterial({ map: pendar, transparent: true, depthWrite: false }));
    const uv = p.geometry.attributes.uv, po = p.geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) + ri) / w, po.getY(i) / h);
    p.position.set(cx, 0, -D + .003); g.add(p);
    const L = new THREE.PointLight('#ffbf5e', .55, 1.6, 1.8); L.position.set(cx, 1.5, -D + .35); g.add(L);
    tempel(g, tex, cx < 0 ? .9 : .82, cx < 0 ? .09 : .082, [cx, cx < 0 ? 2.04 : 2.06, -D + .006], { alpha: true, warna: '#fff' });
  }

  pisah('Bingkai lengkung dan LED', [0, 0, -0.25]);
  // Gantungan di bingkai kiri
  for (const [x, y] of [[-1.13, 1.93], [-.735, 1.93], [-1.125, 1.368], [-.72, 1.367]]) {
    cakram(g, hitam, [x, y, -D + .008], .033, .014); rod(g, hitam, [x, y, -D], [x - .01, y - .02, -D + .27], .009);
    for (let i = 1; i < 6; i++) rod(g, hitam, [x - .002 * i, y - .003 * i, -D + .045 * i], [x - .002 * i, y + .02 - .003 * i, -D + .045 * i], .003);
  }
  for (const x of [-1.24, -.64]) { cakram(g, hitam, [x, .876, -D + .008], .035, .014); rod(g, hitam, [x, .876, -D], [x, .84, -D + .19], .011); }
  rod(g, hitam, [-1.24, .84, -D + .19], [-.64, .84, -D + .19], .011);
  pisah('Gantungan', [0, 0, 0.35]);
  // Gantungan di dinding kiri
  for (const y of [1.907, 1.089]) {
    cakram(g, hitam, [-W + .008, y, -.4], .038, .014, 90); rod(g, hitam, [-W, y, -.4], [-W + .3, y - .045, -.4], .009);
    for (let i = 1; i < 7; i++) rod(g, hitam, [-W + .043 * i, y - .006 * i, -.4], [-W + .043 * i, y + .024 - .006 * i, -.4], .003);
  }

  pisah('Dinding kiri', [-0.9, 0, 0]);
  // Rak dan poster kanan. Isi poster disederhanakan: hanya judul yang terbaca di foto
  const poster = judul => kanvas(840, 520, (c, X, Y) => {
    const u = X / 3;
    c.fillStyle = '#e8ddd6'; c.fillRect(0, 0, X, Y);
    judul.forEach((t, i) => {
      const q = c.createLinearGradient(0, 70, 0, 400); q.addColorStop(0, ['#d9cbc2', '#cdbdb2', '#d3c2b6'][i]); q.addColorStop(1, '#eee5df');
      c.fillStyle = q; c.fillRect(i * u + 3, 70, u - 6, 330);
      c.fillStyle = '#8d817a'; for (let k = 0; k < 4; k++) c.fillRect(i * u + 14, 420 + k * 22, [120, 95, 135, 110][k], 6);
      c.fillStyle = '#1c1a1b'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(i * u + 170 + k * 20, 432, 7, 0, 7); c.fill(); }
      c.strokeStyle = '#1c1a1b'; c.lineWidth = 2; c.strokeRect(i * u + 168, 462, 88, 24);
    });
    c.fillStyle = '#171516'; c.fillRect(0, 0, X, 66);
    c.fillStyle = '#fff'; c.font = '700 26px Epilogue, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    judul.forEach((t, i) => c.fillText(t, (i + .5) * u, 36, u - 16));
  });
  tempel(g, poster(['AIR-EE STRAPLESS', '5TH GEN', 'LIFT IT UP!']), .84, .52, [.9, 1.69, -D + .008], { warna: '#c9c4c0' });
  tempel(g, poster(['365 FRONT CLASP', '365 DIAMOND', 'FULL SCOOP']), .84, .52, [.9, 1.13, -D + .008], { warna: '#c9c4c0' });
  for (const y of [1.398, .8]) box(g, terang, .467, 1.37, y - .02, y, -D, -D + .3);

  pisah('Rak dan poster', [0, 0, 0.35]);
  // Logo bundar dan dua lampu
  cakram(g, mat('#0d0d0f', { roughness: .32 }), [-.024, 2.248, -D + .03], .236, .06);
  tempel(g, logo, .27, .27 * logo.image.height / logo.image.width, [-.024, 2.252, -D + .062], { alpha: true });
  pisah('Logo bundar', [0, 0.4, 0]);
  for (const s of [-1, 1]) { const x = -.024 + s * .42; rod(g, terang, [x, 2.5, -D], [x, 2.52, -D + .1], .008); sorot(g, [x + s * .03, 2.53, -D + .1], [-.024 + s * .1, 2.2, -D + .06], { warna: '#fff2dc', terang: 1.3, sudut: .7, r: .036, l: .11 }); }
  for (const x of [-1.42, 1.38]) banjir(g, [x, 2.585, -.34], [-x * .2, .5, -.55], { terang: 4.2 });

  pisah('Lampu', [0, 0.65, -0.1]);
  // Meja depan bersudut lengkung
  const meja = sudut(-.394, .4, .359, .811, [.13, .13]);
  tebal(g, mat('#eadcd6', { roughness: .65 }), meja, .955, 'y', [0, .012, 0]);
  tebal(g, terang, meja, .012, 'y', [0, .967, 0]);

  pisah('Meja depan', [0, 0, 1.1]);
  // Kotak lampu FITTING
  box(g, mat('#e9e6ea'), -1.605, -1.47, 1.9, 2.355, .03, .145);
  tempel(g, kanvas(96, 340, (c, X, Y) => {
    c.fillStyle = '#fdfbff'; c.fillRect(0, 0, X, Y); c.fillStyle = '#5a2fb0'; c.font = '600 32px Epilogue, Arial, sans-serif'; c.textAlign = 'center';
    [...'FITTING'].forEach((t, i) => c.fillText(t, X / 2, 56 + i * 42));
  }), .128, .445, [-1.5375, 2.1275, .147], { emissive: '#8f86a8', emissiveIntensity: .6 });

  pisah('Kotak lampu', [-1.05, 0, 0.45]);
  ruangan(g, '#fff3ec', '#5a514c', .62, [.6, 2.2, 4], .95, '#ffefe6');
  return g;
}
