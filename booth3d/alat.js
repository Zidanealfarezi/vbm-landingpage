// Alat bantu bersama untuk semua model booth.
import * as THREE from 'three';

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });

export function box(g, m, x0, x1, y0, y1, z0, z1) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  b.castShadow = b.receiveShadow = true;
  g.add(b);
  return b;
}
export function rod(g, m, a, b, r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), m);
  c.position.copy(A).lerp(B, .5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  c.castShadow = true;
  g.add(c);
  return c;
}

export function stool(g, x, z, y0) {
  const m = mat('#17171a', { roughness: .45, metalness: .3 });
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(.155, .155, .018, 40), m);
  seat.position.set(x, y0 + .45, z);
  seat.castShadow = true;
  g.add(seat);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([[.08, .44], [.135, .425], [.15, .36], [.175, 0]]
      .map(([r, y]) => new THREE.Vector3(x + c * r, y0 + y, z + s * r)));
    const t = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .0105, 8), m);
    t.castShadow = true;
    g.add(t);
  }
}

const base = new URL('.', import.meta.url);
export async function gambar(...names) {
  const l = new THREE.TextureLoader();
  return Promise.all(names.map(async n => {
    const t = await l.loadAsync(new URL(`tekstur/${n}.webp`, base).href);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }));
}
// Anatomi: kumpulkan objek yang baru ditambahkan menjadi satu bagian bernama.
// geser = arah bagian itu menjauh saat booth terurai. Lampu (cahaya) tetap di tempat.
export function pemisah(g) {
  const ada = new Set(), bagian = g.userData.bagian = {};
  const baru = () => g.children.filter(o => !ada.has(o));
  const pisah = (nama, geser) => {
    let b = bagian[nama];
    if (!b) { b = bagian[nama] = new THREE.Group(); b.userData.geser = new THREE.Vector3(...geser); }
    for (const o of baru()) o.isLight || (o.type === 'Object3D' && !o.children.length) ? ada.add(o) : b.add(o);
    g.add(b); ada.add(b);
  };
  pisah.lewati = () => baru().forEach(o => ada.add(o));
  return pisah;
}
export const nyala = (color, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

// Bidang bergambar; putar = arah hadap (0 ke depan, 90 ke kanan, -90 ke kiri)
export function tempel(g, tex, w, h, [x, y, z], { putar = 0, warna = '#fff', alpha = false, ...o } = {}) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(warna, { map: tex, transparent: alpha, ...o }));
  p.position.set(x, y, z); p.rotation.y = putar * Math.PI / 180; p.receiveShadow = true;
  g.add(p);
  return p;
}
export function kanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Bentuk 2D yang ditebalkan. sumbu 'y': bentuk (x, -z) ditarik ke atas; 'x': bentuk (-z, y) ditarik ke kanan
export function tebal(g, m, shape, depth, sumbu = 'z', pos = [0, 0, 0], seg = 24) {
  const e = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: seg }), m);
  if (sumbu === 'y') e.rotation.x = -Math.PI / 2;
  if (sumbu === 'x') e.rotation.y = Math.PI / 2;
  e.position.set(...pos);
  e.castShadow = e.receiveShadow = true;
  g.add(e);
  return e;
}
// Persegi dengan jari-jari sudut sendiri-sendiri: kiri bawah, kanan bawah, kanan atas, kiri atas
export function sudut(x0, x1, y0, y1, [a = 0, b = 0, c = 0, d = 0], S = THREE.Shape) {
  const s = new S(), P = Math.PI;
  s.moveTo(x0 + a, y0); s.lineTo(x1 - b, y0);
  if (b) s.absarc(x1 - b, y0 + b, b, -P / 2, 0);
  s.lineTo(x1, y1 - c);
  if (c) s.absarc(x1 - c, y1 - c, c, 0, P / 2);
  s.lineTo(x0 + d, y1);
  if (d) s.absarc(x0 + d, y1 - d, d, P / 2, P);
  s.lineTo(x0, y0 + a);
  if (a) s.absarc(x0 + a, y0 + a, a, P, 1.5 * P);
  return s;
}
// Papan beralur tegak: satu profil bergelombang ditarik ke atas
export function alur(g, m, x0, x1, y0, y1, z, n, r = .012) {
  const s = new THREE.Shape(), w = (x1 - x0) / n;
  s.moveTo(x0, 0);
  for (let i = 0; i < n; i++) { const a = x0 + i * w; s.lineTo(a + w * .08, -r); s.lineTo(a + w * .86, -r); s.lineTo(a + w * .93, 0); s.lineTo(a + w, 0); }
  s.lineTo(x1, .02); s.lineTo(x0, .02);
  return tebal(g, m, s, y1 - y0, 'y', [0, y0, z]);
}
export function silinder(g, m, x, y0, y1, z, r, seg = 40) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), m);
  c.position.set(x, (y0 + y1) / 2, z); c.castShadow = c.receiveShadow = true;
  g.add(c);
  return c;
}
export function cakram(g, m, [x, y, z], r, t = .02, putar = 0) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 64), m);
  c.rotation.set(Math.PI / 2, 0, 0);
  const w = new THREE.Group(); w.add(c); w.position.set(x, y, z); w.rotation.y = putar * Math.PI / 180;
  c.castShadow = c.receiveShadow = true;
  g.add(w);
  return w;
}
// Lampu sorot: rumah lampu, permukaan menyala, dan cahayanya
export function sorot(g, dari, ke, { rumah = '#e9e7e4', warna = '#fff0d0', terang = 4, sudut: a = .6, r = .035, l = .1, bayang = false, jauh = 6 } = {}) {
  const A = new THREE.Vector3(...dari), d = new THREE.Vector3(...ke).sub(A).normalize(), B = A.clone().addScaledVector(d, l);
  rod(g, mat(rumah, { roughness: .45 }), A.toArray(), B.toArray(), r);
  rod(g, nyala(warna, 2), B.toArray(), B.clone().addScaledVector(d, .003).toArray(), r * .82).castShadow = false;
  if (terang) cahaya(g, B.addScaledVector(d, .02).toArray(), ke, { warna, terang, sudut: a, bayang, jauh });
}
export function cahaya(g, dari, ke, { warna = '#fff', terang = 6, sudut: a = 1.1, bayang = false, jauh = 7 } = {}) {
  const s = new THREE.SpotLight(warna, terang, jauh, a, .8, 1.5);
  s.position.set(...dari); s.target.position.set(...ke);
  if (bayang) {
    s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = .1;
    s.shadow.radius = 5; s.shadow.bias = -.0006; s.shadow.normalBias = .012;
  }
  g.add(s, s.target);
}
// Lampu banjir LED putih di sudut booth
export function banjir(g, [x, y, z], ke, o = {}) {
  const q = new THREE.Group(), m = mat('#2a2b2e');
  box(q, m, -.075, .075, -.05, .05, -.04, 0);
  box(q, nyala('#eef4ff', 2.2), -.065, .065, -.042, .042, 0, .004).castShadow = false;
  q.position.set(x, y, z); q.lookAt(...ke); g.add(q);
  const d = new THREE.Vector3(...ke).sub(q.position).normalize().multiplyScalar(.04).add(q.position);
  cahaya(g, d.toArray(), ke, { warna: '#eef4ff', terang: 9, sudut: 1.25, bayang: true, ...o });
}
// Umum: cahaya ruangan
export function ruangan(g, atas, bawah, k, [x, y, z] = [-1, 2.6, 4], depan = 1, warna = '#fff') {
  const d = new THREE.DirectionalLight(warna, depan);
  d.position.set(x, y, z);
  g.add(new THREE.HemisphereLight(atas, bawah, k), d);
}
export { THREE };
