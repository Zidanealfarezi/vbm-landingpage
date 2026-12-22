const fs = require('fs');
const path = require('path');

const PORTFOLIO_DIR = './PORTFOLIO';
const OUTPUT_FILE = './portfolio-data.json';
const WEB_DIR = './portfolio-web'; // versi ringan foto (webp), dipakai bila ada
const PAGE_FILE = './index.html';
// Proyek yang punya model 3D di booth3d/
const MODEL_3D = {
    'BOOTH PORTABLE': 'sunkist', 'COCONI': 'coconi', 'DEARME JEWELRY': 'dearme', 'ECLAT HOUSE': 'eclat',
    'GLAM PARFUME': 'glam', 'GRANDVILLE': 'grandville', "IM'IN": 'imin', 'MILARI X MARIA KARINA': 'milari',
};
const VALID_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

const escapeHtml = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const slug = t => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function card(project, index) {
    const title = escapeHtml(project.title);
    const web = `${WEB_DIR}/${slug(project.title)}.webp`;
    const src = fs.existsSync(web) ? web.slice(2) : project.image;
    const model = MODEL_3D[project.title];
    const link = model ? `
                        <a href="#3d-${model}" aria-label="Lihat ${title} dalam 3D" class="absolute inset-0"></a>` : '';
    return `                    <div class="relative h-[450px] overflow-hidden group border border-brand-black/5" data-aos="fade-up" data-aos-delay="${(index % 4) * 100}">
                        <img alt="Booth ${title.replace(/^BOOTH /, '')} karya Vendor Booth Medan" class="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                            width="600" height="450" loading="lazy" src="${src}" />
                        <div class="absolute inset-0 bg-brand-black/30 group-hover:bg-brand-black/10 transition-colors"></div>
                        <div class="absolute bottom-0 left-0 p-6 w-full bg-gradient-to-t from-brand-black via-brand-black/80 to-transparent translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                            <h3 class="text-white text-xl font-black brand-font uppercase leading-tight">${title}</h3>
                        </div>${link}
                    </div>`;
}

// Tulis kartu langsung ke HTML agar terbaca mesin pencari tanpa JavaScript
function writePage(projects) {
    const page = fs.readFileSync(PAGE_FILE, 'utf8');
    const area = /(<!-- PORTFOLIO:MULAI[^\n]*-->\r?\n)[\s\S]*?([ \t]*<!-- PORTFOLIO:SELESAI -->)/;
    if (!area.test(page)) throw new Error('Penanda PORTFOLIO tidak ditemukan di index.html');
    fs.writeFileSync(PAGE_FILE, page.replace(area, (_, a, b) => a + projects.map(card).join('\n') + '\n' + b));
}

function scanPortfolio() {
    if (!fs.existsSync(PORTFOLIO_DIR)) {
        console.error(`Directory ${PORTFOLIO_DIR} not found!`);
        return;
    }

    const projects = [];
    const entries = fs.readdirSync(PORTFOLIO_DIR, { withFileTypes: true });

    entries.forEach(entry => {
        if (entry.isDirectory()) {
            const projectPath = path.join(PORTFOLIO_DIR, entry.name);
            const files = fs.readdirSync(projectPath);

            // Find the first valid image
            const imageFile = files.find(file => {
                const ext = path.extname(file).toLowerCase();
                return VALID_EXTENSIONS.includes(ext);
            });

            if (imageFile) {
                // Construct path relative to the root for the <img> src
                // Encode URI component to handle spaces and special chars
                const relativePath = `PORTFOLIO/${encodeURIComponent(entry.name)}/${encodeURIComponent(imageFile)}`;

                projects.push({
                    title: entry.name,
                    category: 'Proyek', // Default category
                    image: relativePath
                });
                console.log(`[OK] Added project: ${entry.name}`);
            } else {
                console.warn(`[SKIP] No valid image found in: ${entry.name}`);
                // Check if there are HEIC files to warn specifically
                const heicFile = files.find(file => path.extname(file).toLowerCase() === '.heic');
                if (heicFile) {
                    console.warn(`       -> Found HEIC file (${heicFile}). Please convert to JPG/PNG.`);
                }
            }
        }
    });

    const jsonContent = JSON.stringify(projects, null, 2);
    fs.writeFileSync(OUTPUT_FILE, jsonContent);
    writePage(projects);
    console.log(`\nSuccessfully generated ${OUTPUT_FILE} with ${projects.length} projects.`);
}

scanPortfolio();
