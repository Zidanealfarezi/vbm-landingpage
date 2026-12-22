// Meringankan model sebelum ditampilkan: bagian yang berbahan sama digabung, dan jumlah lampu disamakan.
import * as THREE from 'three';

const SIFAT = ['roughness', 'metalness', 'emissiveIntensity', 'side', 'transparent', 'depthWrite', 'opacity', 'toneMapped', 'alphaTest'];
const ciri = o => {
  const m = o.material;
  // Warna polos dipindah ke titik model, jadi bahan yang hanya beda warna ikut tergabung
  return [m.type, m.map ? m.map.uuid + m.color.toArray() : '', m.emissive?.getHex() ? m.emissive.getHex() + (m.emissiveMap?.uuid || '') : '', ...SIFAT.map(s => s === 'emissiveIntensity' && !m.emissive?.getHex() ? 0 : m[s]), o.castShadow, o.receiveShadow].join('|');
};

function satukan(daftar, akar) {
  const bahan = daftar[0].material.clone(), polos = !bahan.map, M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  let nv = 0, ni = 0;
  for (const { geometry: q } of daftar) { nv += q.attributes.position.count; ni += (q.index || q.attributes.position).count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = polos ? null : new Float32Array(nv * 2), warna = polos ? new Float32Array(nv * 3) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let a = 0, b = 0;
  for (const o of daftar) {
    const q = o.geometry, p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv, c = o.material.color;
    M.copy(akar).multiply(o.matrixWorld); N.getNormalMatrix(M);
    const balik = M.determinant() < 0, isi = i => a + (q.index ? q.index.getX(i) : i), jumlah = (q.index || p).count;
    for (let i = 0; i < jumlah; i += 3) { idx[b + i] = isi(i); idx[b + i + 1] = isi(i + (balik ? 2 : 1)); idx[b + i + 2] = isi(i + (balik ? 1 : 2)); }
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(pos, (a + i) * 3);
      v.fromBufferAttribute(n, i).applyMatrix3(N).normalize().toArray(nor, (a + i) * 3);
      if (uv) { uv[(a + i) * 2] = u.getX(i); uv[(a + i) * 2 + 1] = u.getY(i); } else c.toArray(warna, (a + i) * 3);
    }
    a += p.count; b += jumlah; q.dispose();
  }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.BufferAttribute(pos, 3)); h.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uv) h.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); else { h.setAttribute('color', new THREE.BufferAttribute(warna, 3)); bahan.vertexColors = true; bahan.color.set('#fff'); }
  h.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(h, bahan);
  m.castShadow = daftar[0].castShadow; m.receiveShadow = daftar[0].receiveShadow;
  return m;
}

export function ringankan(g, bagian) {
  g.updateMatrixWorld(true);
  for (const b of bagian) {
    const kelompok = new Map(), sisa = [], akar = b.matrixWorld.clone().invert(), M = new THREE.Matrix4();
    b.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent || !o.geometry.attributes.normal || (o.material.map && !o.geometry.attributes.uv)) return sisa.push(o);
      const k = ciri(o); kelompok.has(k) ? kelompok.get(k).push(o) : kelompok.set(k, [o]);
    });
    const hasil = [...kelompok.values()].map(d => satukan(d, akar));
    for (const o of sisa) { M.copy(akar).multiply(o.matrixWorld).decompose(o.position, o.quaternion, o.scale); }
    b.clear(); b.add(...hasil, ...sisa);
  }
}

// Jumlah lampu yang sama di semua booth membuat program shader cukup disusun sekali, jadi pergantian booth tidak tersendat
export function samakanLampu(g, sorot = 2) {
  const s = [], t = [], h = [], d = [];
  g.traverse(o => { if (o.isSpotLight) s.push(o); else if (o.isPointLight) t.push(o); else if (o.isHemisphereLight) h.push(o); else if (o.isDirectionalLight) d.push(o); });
  s.sort((a, b) => b.intensity - a.intensity);
  for (const l of [...s.slice(sorot), ...t, ...d.slice(1), ...h.slice(1)]) l.removeFromParent();
  for (const l of s) l.castShadow = false;
  if (d[0]) d[0].castShadow = false; else g.add(new THREE.DirectionalLight('#fff', 0));
  if (!h[0]) g.add(new THREE.HemisphereLight('#fff', '#999', .3));
  for (let i = s.length; i < sorot; i++) g.add(new THREE.SpotLight('#fff', 0));
}
