// Ilustrasi panggung acara untuk halaman event production. Bukan tiruan proyek tertentu. Satuan: meter (skala 1:2).
import { THREE, pemisah, mat, box, rod, nyala, cahaya, ruangan, kanvas, tempel } from './alat.js';

export default async function panggung() {
  const g = new THREE.Group(), pisah = pemisah(g);
  const hitam = mat('#17171a', { roughness: .6 }), abu = mat('#3a3b40'), besi = mat('#c9ccd1', { roughness: .35, metalness: .55 }), kuning = mat('#ffde00', { roughness: .6 });
  ruangan(g, '#ffffff', '#5a5a60', .9, [-2, 4, 5], 1.2);

  // Panggung bertingkat dengan tangga
  box(g, hitam, -1.9, 1.9, 0, .4, -.9, .9);
  box(g, abu, -1.9, 1.9, .4, .43, -.9, .9);
  box(g, kuning, -1.9, 1.9, .34, .37, .9, .908);
  pisah('panggung', [0, -.1, 0]);
  for (let i = 0; i < 3; i++) { box(g, hitam, -.55, .55, 0, .3 - i * .1, .91 + i * .2, 1.11 + i * .2); box(g, kuning, -.55, .55, .285 - i * .1, .302 - i * .1, 1.085 + i * .2, 1.112 + i * .2); }
  pisah('tangga', [0, -.1, .75]);

  // Backdrop bertuliskan nama kami
  box(g, abu, -1.45, 1.45, .43, 2.13, -.72, -.66);
  const tex = kanvas(1024, 600, (c, w, h) => {
    c.fillStyle = '#ffde00'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0a0a0a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 210px "Archivo Black", Arial, sans-serif'; c.fillText('VBM', w / 2, h * .44);
    c.font = '900 52px "Archivo Black", Arial, sans-serif'; c.fillText('Vendor Booth Medan', w / 2, h * .74);
  });
  tempel(g, tex, 2.9, 1.7, [0, 1.28, -.655]);
  pisah('backdrop', [0, .1, -.7]);
  for (const s of [-1, 1]) { box(g, hitam, s * 1.68 - .16, s * 1.68 + .16, .43, 1.85, -.7, -.62); box(g, nyala('#ffe9a8', 1.6), s * 1.68 - .02, s * 1.68 + .02, .55, 1.75, -.618, -.61).castShadow = false; }
  pisah('sayap', [0, .1, -.3]);

  // Rigging: rangka truss di atas empat tiang
  const truss = (a, b, naik) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), n = Math.round(A.distanceTo(B) / .2), r = .055;
    const u = naik ? [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, z]) => new THREE.Vector3(x * r, 0, z * r)) : Math.abs(B.x - A.x) > .1 ? [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([y, z]) => new THREE.Vector3(0, y * r, z * r)) : [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, y]) => new THREE.Vector3(x * r, y * r, 0));
    u.forEach((v, k) => {
      rod(g, besi, A.clone().add(v).toArray(), B.clone().add(v).toArray(), .011);
      for (let i = 0; i < n; i++) rod(g, besi, A.clone().lerp(B, i / n).add(i % 2 ? v : u[(k + 1) % 4]).toArray(), A.clone().lerp(B, (i + 1) / n).add(i % 2 ? u[(k + 1) % 4] : v).toArray(), .006);
    });
  };
  for (const x of [-2.1, 2.1]) for (const z of [-.95, .95]) { truss([x, .03, z], [x, 2.6, z], true); box(g, hitam, x - .16, x + .16, 0, .03, z - .16, z + .16); }
  pisah('tiang', [0, 0, 0]);
  for (const z of [-.95, .95]) truss([-2.16, 2.66, z], [2.16, 2.66, z]);
  for (const x of [-2.1, 2.1]) truss([x, 2.66, -.9], [x, 2.66, .9]);
  pisah('rigging', [0, .5, 0]);

  // Lampu yang digantung di rigging
  for (const x of [-1.5, -.75, 0, .75, 1.5]) {
    const d = new THREE.Vector3(x * .5, .5, -.2).sub(new THREE.Vector3(x, 2.42, .95)).normalize(), A = new THREE.Vector3(x, 2.46, .95), B = A.clone().addScaledVector(d, .2);
    rod(g, hitam, [x, 2.6, .95], [x, 2.46, .95], .012);
    rod(g, hitam, A.toArray(), B.toArray(), .07);
    rod(g, nyala('#fff0c0', 2), B.toArray(), B.clone().addScaledVector(d, .004).toArray(), .058).castShadow = false;
  }
  pisah('lampu', [0, .25, .5]);

  // Pengeras suara
  for (const s of [-1, 1]) {
    box(g, hitam, s * 1.6 - .16, s * 1.6 + .16, .43, 1.05, .45, .75);
    for (const [y, r] of [[.6, .11], [.86, .085]]) rod(g, abu, [s * 1.6, y, .75], [s * 1.6, y, .757], r);
  }
  pisah('suara', [0, .05, .55]);

  cahaya(g, [0, 2.5, 1.6], [0, 1, -.6], { warna: '#fff2d0', terang: 12, sudut: .9 });
  return g;
}
