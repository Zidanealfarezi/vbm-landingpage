// Model booth 3D, disusun dari foto di folder PORTFOLIO.
// Satuan: meter (perkiraan). Lebar booth diasumsikan, ukuran lain dihitung dari perbandingan di foto.
import * as THREE from 'three';
import { ECLAT_LOGO } from './logo-eclat.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });

function box(g, m, x0, x1, y0, y1, z0, z1) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  b.castShadow = b.receiveShadow = true;
  g.add(b);
  return b;
}
function rod(g, m, a, b, r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), m);
  c.position.copy(A).lerp(B, .5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  c.castShadow = true;
  g.add(c);
  return c;
}

// Huruf logo dijiplak dari foto meja Éclat House (lebar 1, garis dasar y = 0)
function logoShapes() {
  const sp = new THREE.ShapePath();
  for (const [s, ...segs] of ECLAT_LOGO) {
    sp.moveTo(...s);
    for (const q of segs) q.length === 4
      ? (sp.lineTo(q[0], q[1]), sp.lineTo(q[2], q[3]))
      : sp.bezierCurveTo(...q);
  }
  // Tentukan lubang huruf dari posisi kontur, bukan arah putarnya
  const subs = sp.subPaths.map(p => ({ p, pts: p.getPoints(6) }));
  const area = a => Math.abs(THREE.ShapeUtils.area(a.pts));
  subs.sort((a, b) => area(b) - area(a));
  const inside = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  };
  const out = [];
  for (const s of subs) {
    const parent = out.find(o => inside(s.pts[0], o.pts));
    if (parent) parent.shape.holes.push(new THREE.Path(s.pts));
    else out.push({ pts: s.pts, shape: new THREE.Shape(s.pts) });
  }
  return out.map(o => o.shape);
}

function stool(g, x, z, y0) {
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

export function eclat() {
  const g = new THREE.Group();
  const cream = mat('#d6c9b5'), grey = mat('#a39d9b'), white = mat('#f4f1ec', { roughness: .5 });
  const dark = mat('#4a4540', { roughness: .6 }), F = .086, B = -1.758, H = 2.5;

  box(g, grey, -1, 1, 0, F - .004, B - .06, 0);           // panggung
  box(g, white, -.92, .92, F - .004, F, B, -.004);
  box(g, cream, -1, 1, F, H, B - .06, B);                 // dinding belakang
  for (const s of [-1, 1]) {                              // dinding samping, tepi depan abu-abu
    box(g, cream, Math.min(s * .92, s), Math.max(s * .92, s), F, H, B, -.012);
    box(g, grey, Math.min(s * .92, s), Math.max(s * .92, s), F, 2.3, -.012, 0);
  }
  // Sisi luar tidak terlihat di foto: dibiarkan gelap polos
  const outer = mat('#24252b', { roughness: 1 });
  for (const s of [-1, 1]) box(g, outer, Math.min(s, s * 1.004), Math.max(s, s * 1.004), 0, H, B - .06, -.03);
  box(g, grey, -1.0, 1.0, 2.198, 2.55, -.11, .045);       // papan nama

  const shapes = logoShapes();
  const sign = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: .05, bevelEnabled: false, curveSegments: 6 }), dark);
  sign.scale.set(.5, .5, .5);
  sign.position.set(-.26, 2.225, .055);
  sign.castShadow = true;
  g.add(sign);

  box(g, mat('#08090b', { roughness: .18 }), -.653, -.105, 1.372, 2.322, B, B + .05);   // TV
  const cable = new THREE.CatmullRomCurve3([[-.29, 1.38], [-.3, 1.15], [-.285, .95], [-.3, .74]].map(([x, y]) => new THREE.Vector3(x, y, B + .012)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 24, .004, 6), mat('#111')));

  // Meja resepsionis: badan krem, panel atas putih berbentuk U
  const z = -1.099, zb = z - .42;
  box(g, cream, .252, .853, F, .9, zb, z - .01);
  box(g, white, .242, .863, .836, 1.271, z - .015, z);
  box(g, white, .242, .257, .836, 1.271, zb, z - .015);
  box(g, white, .848, .863, .836, 1.271, zb, z - .015);
  const l2 = new THREE.Mesh(new THREE.ShapeGeometry(shapes, 6), mat('#3b3631'));
  l2.scale.setScalar(.4);
  l2.position.set(.36, .942, z + .002);
  g.add(l2);

  // Meja tamu
  box(g, white, -.915, -.37, .843, .901, -1.172, -.787);
  box(g, white, -.42, -.37, F, .843, -1.172, -.787);
  box(g, white, -.915, -.865, F, .843, -1.172, -.787);
  stool(g, -.68, -.42, F);
  stool(g, -.68, -1.42, F);
  stool(g, -.18, -1.42, F);

  // Rak organik di dinding kanan: garis tepi diproyeksikan balik dari foto [z, y]
  const pts = [[-.751, 1.993], [-1.013, 1.914], [-1.138, 1.77], [-1.172, 1.6], [-1.12, 1.46], [-1.18, 1.36], [-1.124, 1.175], [-1.01, 1.094], [-.885, 1.06], [-.749, .966], [-.48, .955], [-.234, .973], [-.192, 1.093], [-.128, 1.197], [-.15, 1.306], [-.108, 1.411], [-.128, 1.51], [-.119, 1.636], [-.177, 1.785], [-.272, 1.848], [-.434, 1.855], [-.601, 1.939]];
  const curve = new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(-a, b, 0)), true);
  const ol = curve.getPoints(140);
  const panel = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(ol.map(p => new THREE.Vector2(p.x, p.y))), { depth: .035, bevelEnabled: false }), cream);
  panel.rotation.y = Math.PI / 2;                          // sumbu x bentuk -> -z dunia
  panel.position.x = .855;
  g.add(panel);
  const c0 = new THREE.Vector2(.65, 1.5);
  const glow = new THREE.CatmullRomCurve3(ol.slice(0, -1).map(p => new THREE.Vector3(.893, c0.y + (p.y - c0.y) * 1.03, -(c0.x + (p.x - c0.x) * 1.03))), true);
  const led = new THREE.Mesh(new THREE.TubeGeometry(glow, 260, .013, 8, true), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc766').multiplyScalar(1.7) }));
  g.add(led);
  // Pendar lembut di dinding
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const cx = cv.getContext('2d');
  const P = p => [(p.x + .1) / 1.5 * 256, (2.25 - p.y) / 1.5 * 256];
  cx.strokeStyle = '#ffc980';
  for (let w = 34; w > 2; w -= 2) {
    cx.globalAlpha = .05; cx.lineWidth = w; cx.beginPath();
    ol.forEach((p, i) => cx[i ? 'lineTo' : 'moveTo'](...P(p)));
    cx.closePath(); cx.stroke();
  }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  Object.assign(halo.material.map, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping });
  halo.material.map.repeat.x = -1;
  halo.rotation.y = -Math.PI / 2;
  halo.position.set(.917, 1.5, -.65);
  g.add(halo);
  for (const y of [1.59, 1.385, 1.183]) box(g, grey, .75, .856, y - .012, y + .006, -1.13, -.13);

  // Lampu sorot papan nama
  const lamp = mat('#e9e7e4', { roughness: .4 }), lit = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0cc').multiplyScalar(1.6) });
  for (const s of [-1, 1]) {
    const x = s * .43;
    rod(g, lamp, [x, 2.5, .045], [x, 2.5, .07], .045);
    rod(g, lamp, [x, 2.5, .07], [x - s * .01, 2.52, .15], .009);
    rod(g, lamp, [x + s * .05, 2.55, .2], [x - s * .05, 2.49, .14], .034);
    rod(g, lit, [x - s * .05, 2.49, .14], [x - s * .053, 2.488, .138], .028);
    const sp = new THREE.SpotLight('#ffc67c', 2.4, 1.4, .75, .9, 1.6);
    sp.position.set(x, 2.52, .24);
    sp.target.position.set(s * .12, 2.36, .045);
    g.add(sp, sp.target);
  }
  // Lampu sorot putih di sudut belakang
  for (const s of [-1, 1]) {
    box(g, mat('#222'), s * .84 - .06, s * .84 + .06, 2.42, 2.5, B + .01, B + .05);
    box(g, new THREE.MeshBasicMaterial({ color: new THREE.Color('#e8f1ff').multiplyScalar(2) }), s * .84 - .05, s * .84 + .05, 2.43, 2.49, B + .05, B + .054).castShadow = false;
    const sp = new THREE.SpotLight('#eef4ff', 9, 6, 1.25, .8, 1.5);
    sp.position.set(s * .8, 2.44, B + .1);
    sp.target.position.set(-s * .3, .1, -.45);
    sp.castShadow = true;
    sp.shadow.mapSize.set(1024, 1024);
    sp.shadow.camera.near = .1; sp.shadow.radius = 5; sp.shadow.bias = -.0006; sp.shadow.normalBias = .012;
    g.add(sp, sp.target);
  }
  const fill = new THREE.PointLight('#fff1dd', 2.3, 5, 1.6);
  fill.position.set(0, 1.95, -.35);
  g.add(fill, new THREE.HemisphereLight('#dfe6ff', '#8d7a66', .55));
  const front = new THREE.DirectionalLight('#eceaf2', 1.1);
  front.position.set(-1, 2.6, 4);
  g.add(front);
  return g;
}

export function sunkist(tex) {
  const g = new THREE.Group();
  const orange = mat('#ff5210', { roughness: .22 }), white = mat('#f5f5f3', { roughness: .4 });
  const black = mat('#1a1817', { roughness: .5 }), metal = mat('#b9bcc0', { roughness: .3, metalness: .8 });
  const X = .8, D = .57;
  box(g, orange, -X, X, .757, .878, -D, 0);
  box(g, orange, -X, X, .086, .204, -D, 0);
  // Panel depan dan samping; bagian belakang terbuka dengan satu rak
  const b = .02, t = .018;
  box(g, white, -X + b, X - b, .204, .757, -b - t, -b);
  for (const s of [-1, 1]) box(g, white, Math.min(s * (X - b), s * (X - b - t)), Math.max(s * (X - b), s * (X - b - t)), .204, .757, -D + b, -b - t);
  box(g, white, -X + b + t, X - b - t, .204, .21, -D + b, -b - t);
  box(g, white, -X + b + t, X - b - t, .47, .488, -D + b, -b - t);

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

  // Papan logo: gambar diambil dari foto, dipotong mengikuti bentuk aslinya
  const o = [[412, 205], [470, 150], [540, 100], [620, 73], [700, 80], [765, 100], [790, 135], [770, 190], [730, 240], [662, 268], [668, 360], [712, 375], [728, 410], [734, 462], [765, 455], [788, 490], [796, 560], [780, 640], [740, 710], [680, 780], [610, 835], [606, 880], [585, 915], [535, 922], [537, 970], [510, 1015], [455, 1033], [395, 1022], [355, 985], [347, 930], [350, 912], [310, 905], [283, 870], [290, 825], [230, 780], [160, 700], [115, 620], [100, 550], [105, 490], [130, 462], [155, 460], [155, 410], [175, 375], [205, 365], [205, 285], [200, 268], [130, 250], [85, 210], [62, 172], [100, 125], [160, 98], [230, 95], [310, 120], [370, 165]];
  const signCurve = new THREE.CatmullRomCurve3(o.map(([x, y]) => new THREE.Vector3(x, -y, 0)), true, 'catmullrom', .35);
  const sil = new THREE.Shape(signCurve.getPoints(220).map(p => new THREE.Vector2((p.x - 429) / 728, (p.y + 553) / 728)));
  const face = new THREE.ShapeGeometry(sil), uv = face.attributes.uv, po = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) * 728 + 429 - 40) / 780, 1 - (553 - po.getY(i) * 728 - 50) / 1000);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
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
  sign(.286, .03, .5, -b + .002);

  // Tiang papan di sudut kiri depan
  box(g, white, -X, -X + .068, .878, 1.86, -.068, 0);
  for (const [x, z, r] of [[-X + .034, .004, 0], [-X - .004, -.034, 1]]) {
    const l = box(g, black, -.011, .011, .845, .915, -.004, .004);
    l.position.x = x; l.position.z = z; l.rotation.y = r * Math.PI / 2;
  }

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

  // Bayangan lembut di bawah booth
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
  const sx = sc.getContext('2d');
  sx.filter = 'blur(12px)'; sx.fillStyle = 'rgba(40,34,28,.75)'; sx.fillRect(34, 28, 188, 72);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  under.rotation.x = -Math.PI / 2; under.position.set(0, .004, -D / 2);
  g.add(under);

  // Roda
  for (const x of [-.7, .7]) for (const z of [-.07, -D + .07]) {
    rod(g, orange, [x - .013, .036, z + .015], [x + .013, .036, z + .015], .036);
    rod(g, metal, [x - .015, .036, z + .015], [x + .015, .036, z + .015], .016);
    box(g, metal, x - .02, x + .02, .066, .086, z - .02, z + .025);
  }

  const sun = new THREE.DirectionalLight('#fff6e6', 1.75);
  sun.position.set(-2.7, 4.2, 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -2, near: .5, far: 9 });
  sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .015;
  const back2 = new THREE.DirectionalLight('#e4eeff', .5);
  back2.position.set(1.5, 2, -4);
  g.add(sun, back2, new THREE.HemisphereLight('#ffffff', '#cfc6b8', .35));
  return g;
}
