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

// Byggepladsen i toppen. Klasserne styres af det valgte trin i style.css
const scene = readFileSync(`${root}/scene.svg`, 'utf8');
const mark = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#ff6f59"/><path d="M20 50V14h15a12 12 0 0 1 0 24h-5v12z" fill="#fff"/></svg>';
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function page(lang) {
  const t = text[lang], up = lang === 'da' ? '' : '../', other = lang === 'da' ? 'en' : 'da';
  const card = (a, i) => `<li class="app"><div class="tile c${i % 4}">${a.icon ? `<img src="${up}icons/${esc(a.icon)}" alt="" width="128" height="128" loading="lazy">` : `<span class="ph" aria-hidden="true">${esc(a.name[0])}</span>`}<span class="status">${esc(t.status[a.status])}</span></div>
<h3>${esc(a.name)}</h3><p>${esc(a.description[lang])}</p>
<div class="links">${STORES.filter(k => a.links?.[k]).map(k => `<a href="${esc(a.links[k])}" aria-label="${esc(`${a.name}: ${t.links[k]}`)}">${esc(t.links[k])}</a>`).join('')}</div></li>`;
  // Uden apps i apps.json vises hverken app-sektion eller menupunkt
  const list = apps.length ? `<section class="in sec" id="apps"><h2>${esc(t.appsTitle)}</h2><ul class="apps">${apps.map(card).join('\n')}</ul></section>` : '';
  const [goTo, goText] = apps.length ? ['#apps', t.cta] : ['#about', t.ctaAbout];
  const contact = co.email ? `<div class="contact"><h2>${esc(t.contactTitle)}</h2><p>${esc(t.contactText)}</p><a class="mail" href="mailto:${esc(co.email)}">${esc(co.email)}</a></div>` : '';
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
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top"><div class="in bar"><a class="brand" href="./">${mark}ProKrea</a>
<nav>${apps.length ? `<a href="#apps">${esc(t.nav.apps)}</a>` : ''}<a href="#about">${esc(t.nav.about)}</a>${co.email ? `<a href="#contact">${esc(t.nav.contact)}</a>` : ''}</nav>
<a class="lang" href="${lang === 'da' ? 'en/' : '../'}" lang="${other}" hreflang="${other}">${esc(t.otherLang)}</a></div></header>
<main id="main">
<section class="in hero"><h1>${esc(t.h1)}</h1><p class="lead">${esc(t.lead)}</p>
<div class="pill"><fieldset><legend>${esc(t.stepsLabel)}</legend>${t.steps.map((s, i) => `<label><input type="radio" name="step" id="step${i + 1}"${i === 1 ? ' checked' : ''}><b>${esc(s.title)}</b><span>${esc(s.short)}</span></label>`).join('')}</fieldset><a class="go" href="${goTo}" aria-label="${esc(goText)}" title="${esc(goText)}">${arrow}</a></div>
<div class="stage">${scene}<div class="note">${t.steps.map((s, i) => `<div class="n${i + 1}"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></div>`).join('')}</div></div></section>
${list}
<section class="in sec" id="about"><div class="about"><div><h2>${esc(t.aboutTitle)}</h2><p>${esc(t.about)}</p></div><svg viewBox="0 0 420 300" aria-hidden="true"><path d="M20 300V150a80 80 0 0 1 160 0V300Z" fill="#fff"/><path d="M100 70a80 80 0 0 1 80 80V300H158V150A80 80 0 0 0 89 71Z" fill="#cfe3a8"/><path d="M62 300V165a38 38 0 0 1 76 0V300Z" fill="#00463c"/><path d="M180 180H400V300H180Z" fill="#2f9c7f"/><path d="M372 180h28V300h-28Z" fill="#207a63"/><path d="M225 300a55 55 0 0 1 110 0Z" fill="#00463c"/><path d="M190 180a50 50 0 0 1 100 0Z" fill="#ffc94d"/><path d="M240 130a50 50 0 0 1 50 50H270A50 50 0 0 0 230 131Z" fill="#e5a52c"/><rect x="298" y="82" width="98" height="98" rx="25" fill="#ff6f59"/><path d="M330 159V104h22a19 19 0 0 1 0 38h-8v17z" fill="#fff"/></svg></div></section>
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
