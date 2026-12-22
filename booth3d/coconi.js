// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, gambar, tempel, kanvas, tebal, sudut, sorot, cahaya, ruangan } from './alat.js';

export default async function coconi() {
  const [kiri, kanan] = await gambar('coconi-kiri', 'coconi-kanan');
  const g = new THREE.Group(), W = 2.909, D = 2.458, H = 2.45, R = .83;
  const pisah = pemisah(g);
  const papan = mat('#dedbd6', { roughness: .85 }), putih = mat('#f5f4f3', { roughness: .4 }), oranye = mat('#f0672c', { roughness: .45 }), kuning = mat('#f4c01d', { roughness: .55 }), rak = mat('#e4e6ec', { roughness: .45 });

  // Dua dinding cetak
  box(g, papan, 0, W + .05, 0, H, -D - .05, -D); box(g, papan, W, W + .05, 0, H, -D, -R);
  const y0 = 1.44, h = H - y0;
  tempel(g, kiri, W, 1.02, [W / 2, y0 + .5, -D + .002], { roughness: .85 });
  tempel(g, kanan, D - R, 1.02, [W - .002, y0 + .5, -(D + R) / 2], { putar: -90, roughness: .85 });
  // Motif huruf c di bagian bawah dinding
  const motif = n => { const t = kanvas(128, 128, c => { c.fillStyle = '#dedbd6'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#eaa98a'; c.lineWidth = 4; c.lineCap = 'round'; for (const [x, y] of [[32, 32], [96, 96]]) { c.beginPath(); c.arc(x, y, 8, .8, 5.5); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, 4); return t; };
  tempel(g, motif(8), W, 1.43, [W / 2, .715, -D + .002], { roughness: .85 }); tempel(g, motif(4.5), D - R, 1.43, [W - .002, .715, -(D + R) / 2], { putar: -90, roughness: .85 });

  pisah('Dinding cetak', [0.45, 0, -0.75]);
  // Rak kawat sepanjang dinding
  const kisi = (a, b) => { const t = kanvas(64, 64, c => { c.clearRect(0, 0, 64, 64); c.strokeStyle = '#f3f4f8'; c.lineWidth = 7; c.strokeRect(0, 0, 64, 64); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(a / .05), Math.round(b / .05)); return t; };
  const gondola = (q, L, n) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.36), mat('#fff', { map: kisi(L, 1.36), transparent: true, side: THREE.DoubleSide, depthWrite: false })); p.position.set(L / 2, .73, .05); q.add(p);
    for (let i = 0; i <= n; i++) {
      const x = i * L / n; box(q, rak, x - .025, x + .025, 0, 1.43, .02, .075);
      const l = kanvas(8, 256, c => { c.fillStyle = '#e4e6ec'; c.fillRect(0, 0, 8, 256); c.fillStyle = '#6d7078'; for (let k = 0; k < 40; k++) c.fillRect(3, k * 6.4, 2, 4); });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(.03, 1.4), mat('#fff', { map: l })); s.position.set(x, .72, .0765); q.add(s);
    }
    for (const y of [1.43, .995]) {
      box(q, rak, 0, L, y - .035, y, .07, .37);
      for (let i = 0; i <= n; i++) { const s = new THREE.Shape(); s.moveTo(-.07, 0); s.lineTo(-.36, 0); s.lineTo(-.36, -.03); s.lineTo(-.07, -.09); const x = Math.min(Math.max(i * L / n, .006), L - .006); tebal(q, rak, s, .006, 'x', [x - .003, y - .035, 0]); }
    }
    box(q, rak, 0, L, .02, .12, .07, .4);
    g.add(q);
  };
  const a = new THREE.Group(); a.position.set(.127, 0, -D); gondola(a, W - .13 - .06, 4);
  const b = new THREE.Group(); b.rotation.y = -Math.PI / 2; b.position.set(W, 0, -D + .38); gondola(b, D - .955 - .38, 2);

  pisah('Rak kawat', [0.1, 0, -0.2]);
  // Meja pulau bertingkat tiga
  const x0 = -.033, x1 = 1.112, z1 = .805, z2 = 1.26;
  const papanMeja = (y, t) => { const s = sudut(x0, x1, z1, z2, [.1, .1, .1, .1]); tebal(g, oranye, s, t - .008, 'y', [0, y - t, 0]); tebal(g, putih, s, .008, 'y', [0, y - .008, 0]); };
  papanMeja(.888, .07); papanMeja(.563, .07);
  box(g, oranye, .15, .94, .563, .82, -1.13, -.985); box(g, oranye, .15, .94, .204, .495, -1.13, -.985);
  tebal(g, putih, sudut(x0, x1, z1, z2, [.1, .1, .1, .1]), .008, 'y', [0, .2, 0]);
  // Kaki kuning beralur mengikuti sudut membulat
  tebal(g, kuning, sudut(x0 + .006, x1 - .006, z1 + .006, z2 - .006, [.1, .1, .1, .1]), .2, 'y');
  const garis = sudut(x0, x1, z1, z2, [.1, .1, .1, .1]).getSpacedPoints(150), batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0085, .0085, .196, 6), kuning, 150), M = new THREE.Matrix4();
  garis.slice(0, 150).forEach((p, i) => batang.setMatrixAt(i, M.makeTranslation(p.x, .099, -p.y)));
  batang.castShadow = true; g.add(batang);

  pisah('Meja pulau', [-0.35, 0, 0.65]);
  // Huruf timbul "coconi"
  const hr = new THREE.Group(), r = .046, t = .016, tabung = (pts) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, t, 10), putih); m.castShadow = true; hr.add(m); };
  const busur = (cx, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const q = a0 + (a1 - a0) * i / n; return new THREE.Vector3(cx + Math.cos(q) * r, r + t + Math.sin(q) * r, 0); });
  const bulat = p => { const m = new THREE.Mesh(new THREE.SphereGeometry(t, 12, 10), putih); m.position.copy(p); hr.add(m); };
  const huruf = p => { tabung(p); bulat(p[0]); bulat(p.at(-1)); };
  let x = r + t; const maju = 2 * r + 2 * t + .014;
  for (const k of 'coco') { k === 'c' ? huruf(busur(x, .75, 2 * Math.PI - .75)) : tabung([...busur(x, 0, 2 * Math.PI)]); x += maju; }
  huruf([new THREE.Vector3(x - r, t, 0), new THREE.Vector3(x - r, r + t - .01, 0), ...busur(x, Math.PI, 0), new THREE.Vector3(x + r, t, 0)]); x += maju - r;
  huruf([new THREE.Vector3(x, t, 0), new THREE.Vector3(x, .105, 0)]); const ti = new THREE.Mesh(new THREE.SphereGeometry(.021, 16, 12), putih); ti.position.set(x, .15, 0); hr.add(ti);
  hr.position.set(.5, .888, -.83); hr.scale.setScalar(.585 / (x + t)); hr.scale.z = 1.3; g.add(hr);

  pisah('Huruf timbul', [-0.35, 0.75, 1.0]);
  // Meja kasir bersudut lengkung
  const kasir = r => sudut(1.555, 2.356, .852, 1.25, [r, 0]);
  tebal(g, kuning, kasir(.16), .11, 'y'); tebal(g, oranye, kasir(.16), .85, 'y', [0, .11, 0]);
  tebal(g, putih, sudut(1.549, 2.15, .846, 1.2, [.16, 0]), .77, 'y', [0, .185, 0]);
  const muka = sudut(1.7, 2.21, .185, .955, [0, 0, .12, 0]); tebal(g, putih, muka, .008, 'z', [0, 0, -.852]);

  pisah('Meja kasir', [0.45, 0, 0.75]);
  // Meja bertaplak putih di kiri
  const kain = mat('#f1eeee', { roughness: .95, side: THREE.DoubleSide }), v = [], ix = [], n = 220;
  const kel = q => { const w = .62, d = .52, p = 2 * (w + d); let s = q * p; if (s < w) return [s, 0, 0, 1]; s -= w; if (s < d) return [w, -s, 1, 0]; s -= d; if (s < w) return [w - s, -d, 0, -1]; s -= w; return [0, -d + s, -1, 0]; };
  for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const [px, pz, nx, nz] = kel(i / n), f = j ? .018 + .016 * Math.sin(i * .9) + .008 * Math.sin(i * 2.3) : 0; v.push(px + nx * f, j ? 0 : .75, pz + nz * f); }
  for (let i = 0; i < n; i++) ix.push(i, n + 1 + i, i + 1, i + 1, n + 1 + i, n + 2 + i);
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); kg.setIndex(ix); kg.computeVertexNormals();
  const taplak = new THREE.Mesh(kg, kain); taplak.position.set(-.1, 0, -1.33); taplak.castShadow = taplak.receiveShadow = true; g.add(taplak);
  box(g, kain, -.1, .52, .74, .752, -1.85, -1.33);

  pisah('Meja bertaplak', [-0.85, 0, 0.1]);
  // Dua lampu di tepi atas dinding
  rod(g, rak, [1.42, H, -D], [1.42, 2.47, -D + .16], .01); sorot(g, [1.45, 2.44, -D + .2], [1.25, 1.9, -D], { warna: '#fff8ec', terang: 2.6, sudut: 1, r: .04, l: .12 });
  rod(g, rak, [W, H, -1.75], [W - .16, 2.47, -1.75], .01); sorot(g, [W - .2, 2.44, -1.78], [W, 1.9, -1.6], { warna: '#fff8ec', terang: 2.6, sudut: 1, r: .04, l: .12 });
  pisah('Lampu', [0.45, 0.5, -0.75]);
  cahaya(g, [-.6, 3.6, 1.6], [1.4, .3, -1.3], { warna: '#fffaf4', terang: 19, sudut: .75, bayang: true, jauh: 9 });
  ruangan(g, '#fbf9ff', '#8d5a52', .8, [-2.4, 2.4, 3], .8, '#fffaf6');
  return g;
}
