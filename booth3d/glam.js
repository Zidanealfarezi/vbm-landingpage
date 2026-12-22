// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, gambar, tempel, tebal, sudut, cakram, sorot, banjir, silinder, ruangan } from './alat.js';

export default async function glam() {
  const [logo] = await gambar('glam-logo');
  const g = new THREE.Group(), W = .998, H = 2.905, D = 2.231, T = .198;
  const pisah = pemisah(g);
  const pink = mat('#e9a3bb', { roughness: .82 }), tua = mat('#d9809f'), luar = mat('#a99fa3', { roughness: .95 }), putih = mat('#f6f2f1', { roughness: .45 });
  const coklat = mat('#6f4234', { roughness: .6 }), emas = mat('#c9a24a', { roughness: .35, metalness: .7 }), pita = mat('#ee7fa9', { roughness: .5 });

  box(g, mat('#2b2e35', { roughness: 1 }), -W - .08, W + T, 0, .012, -D, .04);
  pisah('Lantai karpet', [0, 0, 0]);
  box(g, pink, -W - .02, -W, 0, H, -D, 0);
  box(g, luar, -W - .08, -W - .02, 0, H - .01, -D - .05, 0);
  pisah('Dinding kiri', [-0.8, 0, 0]);
  box(g, pink, -W, W + T, 0, H, -D - .05, -D);
  pisah('Dinding belakang', [0, 0, -0.9]);
  box(g, mat('#eeb2c6', { roughness: .95 }), -W, -W + .006, 0, H, -1.65, -1.4);

  pisah('Dinding kiri', [-0.8, 0, 0]);
  // Dinding kanan tebal dengan dua ceruk: atas rata, bawah membulat
  const ceruk = [[.381, .982, .34, 2.533], [1.3, 1.86, .39, 2.533]];
  const dinding = sudut(0, D, 0, H, []);
  for (const [a, b, y0, y1] of ceruk) dinding.holes.push(sudut(a, b, y0, y1, [(b - a) / 2, (b - a) / 2], THREE.Path));
  tebal(g, pink, dinding, T - .02, 'x', [W, 0, 0], 32);
  box(g, tua, W + T - .02, W + T, 0, H, -D, 0);
  for (const [a, b, y0, y1] of ceruk) {
    const tepi = sudut(a - .012, b + .012, y0 - .012, y1 + .012, [(b - a) / 2 + .012, (b - a) / 2 + .012]);
    tepi.holes.push(sudut(a, b, y0, y1, [(b - a) / 2, (b - a) / 2], THREE.Path));
    tebal(g, emas, tepi, .012, 'x', [W - .012, 0, 0], 32);
    for (const y of [2.2, 1.856, 1.512, 1.164, .815]) {
      box(g, putih, W + .004, W + T - .02, y - .02, y, -b, -a);
      const z = -(a + b) / 2, x = W - .012;               // pita kecil di tepi rak
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8), pita);
        p.scale.set(.45, .75, 1.15); p.rotation.x = s * .5; p.position.set(x, y - .006, z + s * .03); g.add(p);
        rod(g, pita, [x, y - .01, z], [x, y - .075, z + s * .025], .006);
      }
    }
    // Pot bunga di rak teratas
    const z = -(a + b) / 2 - .06, daun = mat('#5d8a45'), bunga = mat(a < 1 ? '#d94f7f' : '#eec33f');
    silinder(g, putih, W + .09, 2.2, 2.275, z, .034, 20);
    for (let i = 0; i < 14; i++) {
      const q = i * 2.4, r = .055 * Math.sqrt(i / 14), m = new THREE.Mesh(new THREE.IcosahedronGeometry(i % 3 ? .019 : .024, 1), i % 3 ? bunga : daun);
      m.position.set(W + .09 + Math.cos(q) * r, 2.33 + .055 * (1 - i / 14), z + Math.sin(q) * r); g.add(m);
    }
  }

  pisah('Dinding rak', [0.9, 0, 0]);
  // Bilah kayu cokelat di kedua sudut belakang
  for (const x0 of [-.985, .8]) for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.0185, .0185, 2.01, 10), coklat);
    c.position.set(x0 + .02 + i * .037, 1.895, -D + .012); c.castShadow = true; g.add(c);
  }

  pisah('Panel beralur', [0, 0, -0.45]);
  // Logo bundar
  cakram(g, mat('#f1ecee', { roughness: .5 }), [.042, 2.333, -D + .012], .346, .024);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.303, .314, 72), emas); ring.position.set(.042, 2.333, -D + .0255); g.add(ring);
  tempel(g, logo, .584, .584, [.042, 2.333, -D + .026], { warna: '#3a3438', alpha: true });
  pisah('Logo bundar', [0, 0, -0.1]);
  sorot(g, [.045, 2.93, -D + .07], [.045, 2.4, -D + .02], { rumah: '#202124', warna: '#ffb866', terang: 1.3, sudut: .62, r: .036, l: .12 });
  for (const x of [-.79, .8]) banjir(g, [x, 3.02, -D + .03], [-x * .35, .4, -.5], { terang: 10 });
  for (const [y, z] of [[2.97, -.478], [2.98, -.969], [2.965, -1.337]]) {
    rod(g, mat('#1c1d20'), [-W - .04, H, z], [-W - .04, y, z], .01);
    sorot(g, [-W - .06, y, z], [.2, 1.6, z - .2], { rumah: '#1c1d20', warna: '#dfeaff', terang: 0, r: .032, l: .13 });
  }

  pisah('Lampu', [0, 0.6, -0.4]);
  // Meja depan bergelombang
  const gel = new THREE.SplineCurve([[-.985, .33], [-.965, .2], [-.89, .1], [-.794, .072], [-.609, .165], [-.412, .262], [-.203, .147], [-.05, .035], [.06, .02], [.155, .08], [.185, .2]].map(p => new THREE.Vector2(...p))).getPoints(70);
  const meja = new THREE.Shape([...gel, new THREE.Vector2(.185, .773), new THREE.Vector2(-.985, .773)]);
  tebal(g, mat('#e2d6cb', { roughness: .6 }), meja, 1.1, 'y', [0, .012, 0]);
  tebal(g, mat('#faf7f4', { roughness: .35 }), meja, .012, 'y', [0, 1.112, 0]);

  pisah('Meja bergelombang', [0, 0, 0.95]);
  // Lemari rendah di belakang dengan dua pintu geser
  const ungu = mat('#cdb2c1', { roughness: .55 });
  box(g, putih, -W, W - .01, .822, .846, -D, -1.915);
  box(g, putih, -W, W - .01, .012, .822, -D, -1.96);
  box(g, ungu, .16, .57, .09, .8, -1.96, -1.94); box(g, ungu, .56, W - .03, .09, .8, -1.96, -1.95); box(g, ungu, -W, .15, .09, .8, -1.96, -1.94);
  box(g, putih, -W, W - .01, .012, .075, -1.96, -1.927);

  pisah('Lemari rendah', [0, 0, 0.1]);
  ruangan(g, '#ffe9f1', '#6a4d58', .75, [-.8, 2.2, 4], 1.25, '#f7ecf0');
  return g;
}
