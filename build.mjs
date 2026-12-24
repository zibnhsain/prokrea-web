// Bygger dist/ ud fra content/ og public/. Ingen afhængigheder: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';

const root = import.meta.dirname;
const contentDir = process.env.CONTENT_DIR ?? `${root}/content`;
const out = process.env.OUT_DIR ?? `${root}/dist`;
const read = f => JSON.parse(readFileSync(`${contentDir}/${f}.json`, 'utf8'));
const apps = read('apps'), co = read('company'), text = read('text');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LANGS = ['da', 'en'], STORES = ['appstore', 'googleplay', 'web'];

const errors = [];
apps.forEach((a, i) => {
  const who = `apps.json, app nr. ${i + 1} (${a.name ?? 'uden navn'})`;
  if (!a.name) errors.push(`${who}: "name" mangler`);
  if (!text.da.status[a.status]) errors.push(`${who}: "status" skal være live, beta eller coming`);
  for (const l of LANGS) if (!a.description?.[l]) errors.push(`${who}: "description.${l}" mangler`);
  if (a.icon && !existsSync(`${root}/public/icons/${a.icon}`)) errors.push(`${who}: public/icons/${a.icon} findes ikke`);
  for (const [k, u] of Object.entries(a.links ?? {})) {
    if (!STORES.includes(k)) errors.push(`${who}: ukendt link "${k}"`);
    if (!/^https:\/\//.test(u)) errors.push(`${who}: linket "${k}" skal starte med https://`);
  }
});
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const art = [
  '<circle cx="42" cy="42" r="40" fill="#ffc94d"/><path d="M42 2a40 40 0 0 1 0 80 52 52 0 0 0 0-80Z" fill="#e5a52c"/>',
  '<path d="M2 82V42a40 40 0 0 1 80 0V82H60V42a18 18 0 0 0-36 0V82Z" fill="#2f9c7f"/><path d="M42 2a40 40 0 0 1 40 40V82H73V42A40 40 0 0 0 38 2.200Z" fill="#207a63"/>',
  '<rect x="6" y="6" width="76" height="76" rx="19" fill="#c23f33"/><rect x="2" y="2" width="76" height="76" rx="19" fill="#ff6f59"/><path d="M28 60V20h16a13 13 0 0 1 0 26h-5v14z" fill="#fff"/>'
];

function page(lang) {
  const t = text[lang], up = lang === 'da' ? '' : '../', other = lang === 'da' ? 'en' : 'da';
  const card = a => `<li class="app">${a.icon ? `<img src="${up}icons/${esc(a.icon)}" alt="" width="112" height="112" loading="lazy">` : `<span class="ph" aria-hidden="true">${esc(a.name[0])}</span>`}
<div><h3>${esc(a.name)}</h3><p class="status">${esc(t.status[a.status])}</p><p>${esc(a.description[lang])}</p>
<div class="links">${STORES.filter(k => a.links?.[k]).map(k => `<a href="${esc(a.links[k])}" aria-label="${esc(`${a.name}: ${t.links[k]}`)}">${esc(t.links[k])}</a>`).join('')}</div></div></li>`;
  const list = apps.length ? `<ul class="apps">${apps.map(card).join('\n')}</ul>`
    : `<div class="empty"><div class="slot" aria-hidden="true"></div><div><h3>${esc(t.emptyTitle)}</h3><p>${esc(t.emptyText)}</p></div></div>`;
  const contact = co.email ? `<h2>${esc(t.contactTitle)}</h2><p>${esc(t.contactText)}</p><a class="mail" href="mailto:${esc(co.email)}">${esc(co.email)}</a><div class="sp"></div>` : '';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${co.url}/${lang === 'da' ? '' : 'en/'}">
<link rel="alternate" hreflang="da" href="${co.url}/">
<link rel="alternate" hreflang="en" href="${co.url}/en/">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#00463c">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top"><nav class="in bar"><a class="brand" href="./">ProKrea</a><a href="#apps">${esc(t.nav.apps)}</a><a href="#about">${esc(t.nav.about)}</a>${co.email ? `<a href="#contact">${esc(t.nav.contact)}</a>` : ''}<a href="${lang === 'da' ? 'en/' : '../'}" lang="${other}" hreflang="${other}">${esc(t.otherLang)}</a></nav>
<div class="in hero"><div><h1>${esc(t.h1)}</h1><p>${esc(t.lead)}</p><a class="btn" href="#apps">${esc(t.cta)}</a></div><img src="${up}hero.svg" alt="" width="640" height="600"></div></header>
<main id="main">
<section class="sec" id="apps"><div class="in"><h2>${esc(t.appsTitle)}</h2>${list}</div></section>
<section class="sec about" id="about"><div class="in"><h2>${esc(t.aboutTitle)}</h2><p class="intro">${esc(t.about)}</p><ol class="steps">${t.steps.map((s, i) => `<li><svg viewBox="0 0 84 84" aria-hidden="true">${art[i]}</svg><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol></div></section>
</main>
<footer class="end" id="contact"><div class="in">${contact}<div class="foot"><span>${esc(co.name)}</span>${co.address ? `<span>${esc(co.address)}</span>` : ''}${co.cvr ? `<span>${esc(t.cvr)} ${esc(co.cvr)}</span>` : ''}<span>${esc(t.privacy)}</span></div></div></footer>
</body>
</html>
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/en`, { recursive: true });
cpSync(`${root}/public`, out, { recursive: true });
writeFileSync(`${out}/index.html`, page('da'));
writeFileSync(`${out}/en/index.html`, page('en'));
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${co.url}/sitemap.xml\n`);
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${co.url}/</loc></url><url><loc>${co.url}/en/</loc></url></urlset>\n`);
for (const k of ['email', 'cvr', 'address']) if (!co[k]) console.warn(`Bemærk: "${k}" mangler i content/company.json og vises ikke på siden`);
console.log(`Bygget med ${apps.length} apps`);
