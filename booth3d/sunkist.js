// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, gambar } from './alat.js';

export default async function sunkist() {
  const [tex] = await gambar('papan-sunkist');
  const g = new THREE.Group();
  const pisah = pemisah(g);
  const orange = mat('#ff5210', { roughness: .22 }), white = mat('#f5f5f3', { roughness: .4 });
  const black = mat('#1a1817', { roughness: .5 }), metal = mat('#b9bcc0', { roughness: .3, metalness: .8 });
  const X = .8, D = .57;
  box(g, orange, -X, X, .757, .878, -D, 0);
  pisah('Papan meja', [0, 0.5, 0]);
  box(g, orange, -X, X, .086, .204, -D, 0);
  pisah('Alas dan roda', [0, 0, 0]);
  // Panel depan dan samping; bagian belakang terbuka dengan satu rak
  const b = .02, t = .018;
  box(g, white, -X + b, X - b, .204, .757, -b - t, -b);
  for (const s of [-1, 1]) box(g, white, Math.min(s * (X - b), s * (X - b - t)), Math.max(s * (X - b), s * (X - b - t)), .204, .757, -D + b, -b - t);
  pisah('Panel dan keramik', [0, 0.12, 0.6]);
  box(g, white, -X + b + t, X - b - t, .204, .21, -D + b, -b - t);
  box(g, white, -X + b + t, X - b - t, .47, .488, -D + b, -b - t);

  pisah('Rak dalam', [0, 0.2, -0.55]);
  // Keramik merah 3 baris, nat putih
  const tile = (w, n) => {
    const c = document.createElement('canvas'), q = 64;
    c.width = n * q; c.height = 3 * q;
    const x = c.getContext('2d');
    x.fillStyle = '#f6efe9'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#dc2f12';
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) x.fillRect(i * q + 3, j * q + 3, q - 6, q - 6);
    const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, .258), mat('#fff', { map: m, roughness: .3 }));
    p.receiveShadow = true;
    g.add(p);
    return p;
  };
  tile(2 * (X - b), 18).position.set(0, .333, -b + .001);
  for (const s of [-1, 1]) {
    const p = tile(D - 2 * b, 6);
    p.rotation.y = s * Math.PI / 2;
    p.position.set(s * (X - b + .001), .333, -D / 2);
  }

  pisah('Panel dan keramik', [0, 0.12, 0.6]);
  // Papan logo: gambar diambil dari foto, dipotong mengikuti bentuk aslinya
  const o = [[412, 205], [470, 150], [540, 100], [620, 73], [700, 80], [765, 100], [790, 135], [770, 190], [730, 240], [662, 268], [668, 360], [712, 375], [728, 410], [734, 462], [765, 455], [788, 490], [796, 560], [780, 640], [740, 710], [680, 780], [610, 835], [606, 880], [585, 915], [535, 922], [537, 970], [510, 1015], [455, 1033], [395, 1022], [355, 985], [347, 930], [350, 912], [310, 905], [283, 870], [290, 825], [230, 780], [160, 700], [115, 620], [100, 550], [105, 490], [130, 462], [155, 460], [155, 410], [175, 375], [205, 365], [205, 285], [200, 268], [130, 250], [85, 210], [62, 172], [100, 125], [160, 98], [230, 95], [310, 120], [370, 165]];
  const signCurve = new THREE.CatmullRomCurve3(o.map(([x, y]) => new THREE.Vector3(x, -y, 0)), true, 'catmullrom', .35);
  const sil = new THREE.Shape(signCurve.getPoints(220).map(p => new THREE.Vector2((p.x - 429) / 728, (p.y + 553) / 728)));
  const face = new THREE.ShapeGeometry(sil), uv = face.attributes.uv, po = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) * 728 + 429 - 40) / 780, 1 - (553 - po.getY(i) * 728 - 50) / 1000);
  const fm = mat('#fff', { map: tex, roughness: .5 }), edge = mat('#efefec'), back = mat('#7d7a45', { roughness: .9 });
  const thick = new THREE.ExtrudeGeometry(sil, { depth: .02, bevelEnabled: false });
  const sign = (w, x, y, z) => {
    const s = new THREE.Group();
    const e = new THREE.Mesh(thick, [back, edge]), f = new THREE.Mesh(face, fm);
    e.castShadow = true; e.scale.z = 1 / w; f.position.z = .0212 / w;
    s.add(e, f); s.scale.setScalar(w); s.position.set(x, y, z);
    g.add(s);
  };
  sign(.306, -.79, 1.775, .004);
  pisah('Papan logo', [-0.6, 0.6, 0.35]);
  sign(.286, .03, .5, -b + .002);

  pisah('Panel dan keramik', [0, 0.12, 0.6]);
  // Tiang papan di sudut kiri depan
  box(g, white, -X, -X + .068, .878, 1.86, -.068, 0);
  for (const [x, z, r] of [[-X + .034, .004, 0], [-X - .004, -.034, 1]]) {
    const l = box(g, black, -.011, .011, .845, .915, -.004, .004);
    l.position.x = x; l.position.z = z; l.rotation.y = r * Math.PI / 2;
  }

  pisah('Papan logo', [-0.6, 0.6, 0.35]);
  // Payung
  const pz = -.285, R = 1.1, top = 2.345, rim = 2.13, hub = 1.98;
  rod(g, black, [0, .2, pz], [0, top, pz], .019);
  const tip = (i, r = R, y = rim) => [Math.cos(i * Math.PI / 4) * r, y, pz + Math.sin(i * Math.PI / 4) * r];
  const v = [];
  const N = 6;
  const sag = f => top - (top - rim) * Math.pow(f, 1.25);
  for (let i = 0; i < 8; i++) for (let k = 0; k < N; k++) {
    const p = (j, q) => tip(j, R * q / N, sag(q / N));
    v.push(...p(i, k), ...p(i + 1, k + 1), ...p(i, k + 1), ...p(i, k), ...p(i + 1, k), ...p(i + 1, k + 1));
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  cg.computeVertexNormals();
  const canopy = new THREE.Mesh(cg, mat('#e8cd97', { side: THREE.DoubleSide, roughness: .95, emissive: '#d9b26a', emissiveIntensity: .1 }));
  canopy.castShadow = true;
  g.add(canopy);
  for (let i = 0; i < 8; i++) {
    for (let k = 0; k < 4; k++) rod(g, black, tip(i, R * k / 4, sag(k / 4) - .024), tip(i, R * (k + 1) / 4, sag((k + 1) / 4) - .024), .008);
    rod(g, black, [0, hub, pz], tip(i, R * .45, sag(.45) - .03), .008);
  }
  rod(g, black, [0, hub - .04, pz], [0, hub + .03, pz], .034);

  pisah('Payung', [0, 1.0, 0]);
  // Bayangan lembut di bawah booth
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
  const sx = sc.getContext('2d');
  sx.filter = 'blur(12px)'; sx.fillStyle = 'rgba(40,34,28,.75)'; sx.fillRect(34, 28, 188, 72);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  under.rotation.x = -Math.PI / 2; under.position.set(0, .004, -D / 2);
  g.add(under);

  pisah.lewati();
  // Roda
  for (const x of [-.7, .7]) for (const z of [-.07, -D + .07]) {
    rod(g, orange, [x - .013, .036, z + .015], [x + .013, .036, z + .015], .036);
    rod(g, metal, [x - .015, .036, z + .015], [x + .015, .036, z + .015], .016);
    box(g, metal, x - .02, x + .02, .066, .086, z - .02, z + .025);
  }

  pisah('Alas dan roda', [0, 0, 0]);
  const sun = new THREE.DirectionalLight('#fff6e6', 1.75);
  sun.position.set(-2.7, 4.2, 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -2, near: .5, far: 9 });
  sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  const back2 = new THREE.DirectionalLight('#e4eeff', .5);
  back2.position.set(1.5, 2, -4);
  g.add(sun, back2, new THREE.HemisphereLight('#ffffff', '#cfc6b8', .6));
  return g;
}
