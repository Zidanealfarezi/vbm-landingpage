// Ilustrasi lemari custom untuk halaman kabinet. Bukan tiruan proyek tertentu. Satuan: meter.
import { THREE, pemisah, mat, box, rod, nyala, cahaya, ruangan } from './alat.js';

export default async function lemari() {
  const g = new THREE.Group(), pisah = pemisah(g);
  const krem = mat('#f1ece2'), dalam = mat('#e2d9c9'), kayu = mat('#b98a5a', { roughness: .6 }), hitam = mat('#1b1b1c', { roughness: .4, metalness: .4 });
  const lantai = mat('#8d8a84'), dinding = mat('#d9d4ca'), kain = ['#2f3d4c', '#b4533c', '#e7dfd0', '#6d7a5c', '#1f1f21', '#c9a24a'].map(c => mat(c, { roughness: .95 }));
  ruangan(g, '#ffffff', '#b9b2a5', .9, [-2, 3, 5], 1.1);

  // Ruang: lantai dan dinding belakang
  box(g, lantai, -1.75, 1.75, -.06, 0, -.12, 1.35);
  pisah('lantai', [0, -.35, 0]);
  box(g, dinding, -1.75, 1.75, 0, 2.75, -.12, -.04);
  pisah('dinding', [0, .1, -.75]);

  // Rangka: tiga kolom setinggi 2,05 m di atas alas
  const X = [-1.5, -.5, .5, 1.5], t = .02, D = .58;
  box(g, hitam, -1.48, 1.48, 0, .08, .04, D - .05);
  for (const x of X) box(g, krem, x - t, x + t, .08, 2.1, 0, D);
  box(g, dalam, -1.5, 1.5, .08, 2.1, -.02, 0);
  box(g, krem, -1.5, 1.5, .08, .11, 0, D); box(g, krem, -1.5, 1.5, 2.07, 2.1, 0, D);
  pisah('rangka', [0, 0, 0]);

  // Kabinet atas sampai plafon
  box(g, krem, -1.52, 1.52, 2.11, 2.55, 0, D - .02);
  for (let i = 0; i < 6; i++) box(g, krem, -1.51 + i * .505, -1.51 + i * .505 + .497, 2.12, 2.54, D - .015, D + .005);
  for (const x of [-1, 0, 1]) for (const s of [-1, 1]) box(g, hitam, x + s * .03 - .006, x + s * .03 + .006, 2.15, 2.27, D + .005, D + .022);
  pisah('atas', [0, .55, .1]);

  // Kolom kiri: gantungan baju
  rod(g, hitam, [-1.48, 1.86, .3], [-.52, 1.86, .3], .013);
  for (let i = 0; i < 9; i++) {
    const x = -1.4 + i * .1, p = .78 + (i * 37 % 5) * .05;
    rod(g, hitam, [x, 1.86, .3], [x, 1.78, .3], .004);
    box(g, kain[i % 6], x - .022, x + .022, 1.78 - p, 1.78, .1, .5);
  }
  box(g, kayu, -1.48, -.52, .5, .53, .02, D - .03);
  for (const y of [.12, .31]) { box(g, kayu, -1.47, -.53, y, y + .175, D - .06, D - .035); box(g, hitam, -1.1, -.9, y + .13, y + .145, D - .035, D - .018); }
  pisah('gantungan', [-.95, 0, .3]);

  // Kolom tengah: rak kayu terbuka dengan lampu
  for (const y of [.86, 1.26, 1.66]) box(g, kayu, -.48, .48, y, y + .03, .01, D - .02);
  box(g, kayu, -.48, .48, .11, 2.07, .001, .012);
  for (const y of [1.24, 1.64, 2.05]) box(g, nyala('#ffe2ad', 1.7), -.46, .46, y, y + .012, .03, .045).castShadow = false;
  for (const [x, y, w, h, c] of [[-.3, .89, .2, .13, 2], [-.3, 1.02, .2, .11, 0], [.2, .89, .16, .24, 1], [-.33, 1.29, .1, .24, 5], [-.21, 1.29, .07, .19, 0], [.12, 1.29, .3, .1, 2], [-.15, 1.69, .34, .16, 3], [.28, 1.69, .1, .26, 4]]) box(g, kain[c], x - w / 2, x + w / 2, y, y + h, .1, .4);
  pisah('rak', [0, .1, .85]);

  // Laci tengah
  for (let i = 0; i < 3; i++) {
    const y = .125 + i * .24, z = i === 1 ? .16 : 0;
    box(g, krem, -.475, .475, y, y + .23, D - .02 + z, D + z);
    box(g, dalam, -.45, .45, y + .02, y + .19, D - .3 + z, D - .02 + z);
    box(g, hitam, -.1, .1, y + .17, y + .184, D + z, D + .018 + z);
  }
  pisah('laci', [0, -.05, 1.35]);

  // Kolom kanan: pintu, satu dibuat terbuka
  for (const y of [.5, .9, 1.3, 1.7]) box(g, dalam, .52, 1.48, y, y + .022, .01, D - .05);
  for (const [x, y, w, h, c] of [[.75, .52, .3, .2, 2], [1.2, .52, .3, .12, 0], [.75, .92, .32, .16, 5], [1.2, .92, .26, .22, 1], [.8, 1.32, .3, .18, 4], [1.22, 1.32, .28, .1, 3]]) box(g, kain[c], x - w / 2, x + w / 2, y, y + h, .1, .45);
  pisah('isi', [.5, 0, .25]);
  const pintu = (engsel, arah, buka) => {
    const q = new THREE.Group(); q.position.set(engsel, 0, D); q.rotation.y = buka;
    box(q, krem, Math.min(0, arah * .49), Math.max(0, arah * .49), .1, 2.09, 0, .022);
    box(q, kayu, Math.min(arah * .43, arah * .485), Math.max(arah * .43, arah * .485), .1, 2.09, .022, .026);
    box(q, hitam, Math.min(arah * .44, arah * .455), Math.max(arah * .44, arah * .455), .95, 1.3, .026, .045);
    g.add(q);
  };
  pintu(.505, 1, 0); pintu(1.495, -1, 1.25);
  pisah('pintu', [1, 0, .75]);

  cahaya(g, [0, 2.7, 2.2], [0, 1.1, .3], { warna: '#fff3dc', terang: 9, sudut: .9 });
  return g;
}
