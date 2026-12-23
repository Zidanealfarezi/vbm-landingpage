// Membuat halaman layanan dari isi.mjs. Header dan footer diambil dari index.html supaya selalu sama.
//   node layanan/buat.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { HALAMAN } from './isi.mjs';

const akar = new URL('../', import.meta.url), SITUS = 'https://www.vendorboothmedan.web.id/', WA = 'https://wa.me/6289512548453';
const beranda = readFileSync(new URL('index.html', akar), 'utf8');
const potong = tag => beranda.match(new RegExp(`<${tag}[\\s\\S]*?</${tag}>`))[0].replace(/\s+data-aos(-\w+)?="[^"]*"/g, '').replace(/href="#(?=\w)/g, 'href="index.html#').replace('href="index.html#kontak"', 'href="#kontak"');
const header = potong('header'), footer = potong('footer');
const aman = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const chat = h => `${WA}?text=${encodeURIComponent(h.pesan.join('\n'))}`;

for (const h of HALAMAN) {
  const url = `${SITUS}${h.berkas}.html`, judul = `${h.judul} | VBM`;
  const data = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Service', '@id': `${url}#layanan`, name: h.h1, serviceType: h.layanan, description: h.meta, url, provider: { '@type': 'LocalBusiness', '@id': `${SITUS}#bisnis`, name: 'Vendor Booth Medan', url: SITUS, telephone: '+6289512548453' }, areaServed: [{ '@type': 'City', name: 'Medan' }, { '@type': 'AdministrativeArea', name: 'Sumatera Utara' }] },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: SITUS }, { '@type': 'ListItem', position: 2, name: h.menu, item: url }] },
    ],
  };
  writeFileSync(new URL(`${h.berkas}.html`, akar), `<!DOCTYPE html>
<!-- Dibuat oleh layanan/buat.mjs. Ubah isinya di layanan/isi.mjs -->
<html class="light" lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${aman(judul)}</title>
    <meta name="description" content="${aman(h.meta)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${url}">
    <link rel="icon" href="favicon.png?v=2" type="image/png">
    <link rel="apple-touch-icon" href="favicon.png?v=2">
    <meta name="theme-color" content="#FFDE00">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="id_ID">
    <meta property="og:site_name" content="Vendor Booth Medan">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${aman(h.judul)}">
    <meta property="og:description" content="${aman(h.meta)}">
    <meta property="og:image" content="${SITUS}og-vendor-booth-medan.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(data)}</script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;icon_names=alternate_email,camera,location_on,payments,phone,schedule,social_leaderboard,verified&amp;display=block" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Archivo+Black&amp;family=Inter:wght@400;500;600;700;800&amp;display=swap" rel="stylesheet">
    <link href="booth3d/booth3d.css" rel="stylesheet">
    <script type="importmap">{"imports":{"three":"./booth3d/vendor/three.module.min.js"}}</script>
    <link href="style.css" rel="stylesheet">
    <link href="layanan/layanan.css" rel="stylesheet">
    <noscript><style>.b3-jalur,.b3-stage,.b3-awal,.b3-daftar{position:static!important;height:auto!important;width:auto!important}.b3-awal,.b3-bab{opacity:1!important;visibility:visible!important}.b3-awal>.b3-isi{padding-block:32px!important}.satu .b3-aksi{position:static!important}.b3-daftar{padding:0 40px 40px!important}.b3-stage canvas,.b3-gambar{display:none!important}</style></noscript>
</head>
<body class="bg-background-light text-brand-black font-display overflow-x-hidden">
    ${header}
    <main>
        <section class="b3 b3-satuan" id="model" data-warna="${h.warna}">
            <div class="b3-jalur"><div class="b3-stage">
                <img class="b3-gambar" src="layanan/${h.booth}.webp" width="900" height="893" alt="${aman(h.alt)}" fetchpriority="high">
                <canvas role="img" aria-label="${aman(h.alt)}"></canvas>
                <p class="b3-status" role="status" hidden></p>
                <div class="b3-awal satu"><div class="b3-isi">
                    <h1>${h.h1}</h1>
                    <p>${h.buka}</p>
                    <div class="b3-aksi"><a class="b3-wa" target="_blank" rel="noopener" href="${aman(chat(h))}">Konsultasi gratis via WhatsApp</a><span>+62 895 1254 8453</span></div>
                </div></div>
                <div class="b3-awal dua"><div class="b3-isi">
                    <h2>${h.tanya}</h2>
                    <ul class="b3-poin">${h.poin.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>
                </div></div>
                <ul class="b3-daftar"><li class="b3-bab" data-booth="${h.booth}" data-warna="${h.warna}"><h2 class="ly-nama">${h.nama}</h2><p>${h.namaIsi}</p>${h.ilustrasi ? '<p class="ly-kecil">Ilustrasi, bukan foto proyek.</p>' : ''}</li></ul>
            </div></div>
        </section>

        <section class="b3-layanan"><div class="b3-isi">
            <h2>${h.daftarJudul}</h2>
            <dl>${h.daftar.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
            ${h.ajak ? `<a class="ly-tautan" href="${h.ajak[1]}">${h.ajak[0]}</a>` : ''}
        </div></section>

        <section class="ly-mulai"><div class="b3-isi">
            <div><h2>Mulai dari satu pesan</h2><p>Isi yang Anda tahu saja. Pesan ini langsung terbuka di WhatsApp dan bisa diubah sebelum dikirim. Konsultasinya gratis, Senin–Sabtu pukul 09.00–17.00.</p></div>
            <div class="ly-chat"><p>${h.pesan.map(aman).join('<br>')}</p><a class="b3-wa" target="_blank" rel="noopener" href="${aman(chat(h))}">Buka di WhatsApp</a></div>
        </div></section>

        <section class="ly-tanya"><div class="b3-isi">
            <h2>Yang sering ditanyakan</h2>
            <div>${h.faq.map(([a, b]) => `<article><h3>${a}</h3><p>${b}</p></article>`).join('')}</div>
        </div></section>

        <nav class="ly-lain" aria-label="Layanan lain"><div class="b3-isi">
            <h2>Layanan lain</h2>
            <ul>${HALAMAN.filter(x => x !== h).map(x => `<li><a href="${x.berkas}.html"><b>${x.menu}</b><span>${x.singkat}</span></a></li>`).join('')}</ul>
        </div></nav>
    </main>
    ${footer}
    <script src="layanan/layanan.js"></script>
    <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
    <script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`);
}
console.log(HALAMAN.map(h => `${h.berkas}.html`).join('\n'));
