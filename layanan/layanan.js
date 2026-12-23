// 3D di halaman layanan: baru dijalankan saat pengunjung berinteraksi, sama seperti di beranda.
(() => {
  const root = document.getElementById('model'), tanda = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'pointermove', 'keydown'], dasar = new URL('../booth3d/', document.currentScript.src).href;
  let sudah = false;
  const buka = () => {
    if (sudah) return;
    sudah = true;
    tanda.forEach(n => removeEventListener(n, buka));
    import(dasar + 'booth3d.js').then(m => m.start(root)).catch(error => { console.error('Model 3D:', error); root.classList.add('datar'); });
  };
  tanda.forEach(n => addEventListener(n, buka, { passive: true }));
  if (scrollY > 0) buka();
  if (!navigator.connection?.saveData) addEventListener('load', () => setTimeout(() => {
    for (const n of ['booth3d', 'vendor/three.module.min', 'vendor/RoomEnvironment', 'ringan', 'alat', root.querySelector('.b3-bab').dataset.booth]) {
      const l = document.createElement('link');
      l.rel = 'modulepreload'; l.href = `${dasar}${n}.js`;
      document.head.append(l);
    }
  }, 1200));
})();
