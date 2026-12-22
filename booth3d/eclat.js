// Disusun dari foto di folder PORTFOLIO. Satuan: meter (perkiraan); perbandingan ukuran dihitung dari foto.
import { THREE, pemisah, mat, box, rod, stool } from './alat.js';
import { ECLAT_LOGO } from './logo-eclat.js';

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

export default function eclat() {
  const g = new THREE.Group();
  const pisah = pemisah(g);
  const cream = mat('#d6c9b5'), grey = mat('#a39d9b'), white = mat('#f4f1ec', { roughness: .5 });
  const dark = mat('#4a4540', { roughness: .6 }), F = .086, B = -1.758, H = 2.5;

  box(g, grey, -1, 1, 0, F - .004, B - .06, 0);           // panggung
  box(g, white, -.92, .92, F - .004, F, B, -.004);
  pisah('Panggung', [0, 0, 0]);
  box(g, cream, -1, 1, F, H, B - .06, B);                 // dinding belakang
  pisah('Dinding belakang', [0, 0, -0.9]);
  for (const s of [-1, 1]) {                              // dinding samping, tepi depan abu-abu
    box(g, cream, Math.min(s * .92, s), Math.max(s * .92, s), F, H, B, -.012);
    box(g, grey, Math.min(s * .92, s), Math.max(s * .92, s), F, 2.3, -.012, 0);
    pisah(s < 0 ? 'Dinding kiri' : 'Dinding kanan', [s * .85, 0, 0]);
  }
  // Sisi luar tidak terlihat di foto: dibiarkan gelap polos
  const outer = mat('#24252b', { roughness: 1 });
  for (const s of [-1, 1]) { box(g, outer, Math.min(s, s * 1.004), Math.max(s, s * 1.004), 0, H, B - .06, -.03); pisah(s < 0 ? 'Dinding kiri' : 'Dinding kanan', [s * .85, 0, 0]); }
  box(g, grey, -1.0, 1.0, 2.198, 2.55, -.11, .045);       // papan nama

  const shapes = logoShapes();
  const sign = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: .05, bevelEnabled: false, curveSegments: 6 }), dark);
  sign.scale.set(.5, .5, .5);
  sign.position.set(-.26, 2.225, .055);
  sign.castShadow = true;
  g.add(sign);

  pisah('Papan nama', [0, 0.65, 0.5]);
  box(g, mat('#08090b', { roughness: .5 }), -.653, -.105, 1.372, 2.322, B, B + .05);   // TV
  const cable = new THREE.CatmullRomCurve3([[-.29, 1.38], [-.3, 1.15], [-.285, .95], [-.3, .74]].map(([x, y]) => new THREE.Vector3(x, y, B + .012)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 24, .004, 6), mat('#111')));

  pisah('Layar TV', [0, 0, -0.4]);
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

  pisah('Meja resepsionis', [0.1, 0, 0.55]);
  // Meja tamu
  box(g, white, -.915, -.37, .843, .901, -1.172, -.787);
  box(g, white, -.42, -.37, F, .843, -1.172, -.787);
  box(g, white, -.915, -.865, F, .843, -1.172, -.787);
  stool(g, -.68, -.42, F);
  stool(g, -.68, -1.42, F);
  stool(g, -.18, -1.42, F);

  pisah('Meja tamu dan bangku', [-0.1, 0, 1.2]);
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

  pisah('Rak dinding', [0.45, 0, 0]);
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
  pisah('Papan nama', [0, 0.65, 0.5]);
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
  pisah('Lampu', [0, 0.35, -0.4]);
  const fill = new THREE.PointLight('#fff1dd', 2.3, 5, 1.6);
  fill.position.set(0, 1.95, -.35);
  g.add(fill, new THREE.HemisphereLight('#dfe6ff', '#8d7a66', .55));
  const front = new THREE.DirectionalLight('#eceaf2', 1.1);
  front.position.set(-1, 2.6, 4);
  g.add(front);
  return g;
}
