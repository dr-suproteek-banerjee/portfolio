import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import en from '../content/en.mjs';
import ja from '../content/ja.mjs';
import zh from '../content/zh-cn.mjs';
import es from '../content/es.mjs';
import de from '../content/de.mjs';
import fr from '../content/fr.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('dist/', root);
const locales = [
  { tag: 'en', path: '', label: 'English', copy: en },
  { tag: 'ja', path: 'ja/', label: '日本語', copy: ja },
  { tag: 'zh-CN', path: 'zh-cn/', label: '简体中文', copy: zh },
  { tag: 'es', path: 'es/', label: 'Español', copy: es },
  { tag: 'de', path: 'de/', label: 'Deutsch', copy: de },
  { tag: 'fr', path: 'fr/', label: 'Français', copy: fr },
];

const name = 'Dr. Suproteek Banerjee';
const github = 'https://github.com/dr-suproteek-banerjee';
const linkedin = 'https://www.linkedin.com/in/suproteek-banerjee/';
const projects = [
  { name: 'ModelForge', repo: 'modelforge-ml-platform', theme: 'ml', stack: ['Python', 'FastAPI', 'MLflow', 'Docker'] },
  { name: 'RenkeiOS', repo: 'RenkeiOS', theme: 'civic', stack: ['TypeScript', 'Next.js', 'FastAPI', 'PostgreSQL'] },
  { name: 'JinzaIQ', repo: 'JinzaIQ', theme: 'career', stack: ['Next.js', 'FastAPI', 'PostgreSQL', 'Vercel'] },
  { name: 'One Fourth Finance', repo: 'one-fourth-finance', theme: 'finance', stack: ['React', 'Vite', 'Node.js', 'Express'] },
];
const jobs = [
  { organization: 'Campus Link', start: '2025-07' },
  { organization: 'One Fourth Finance', start: '2024-08' },
  { organization: 'CISA', start: '2024-02', end: '2025-12' },
  { organization: 'Goldman Sachs', start: '2023-01', end: '2023-11' },
  { organization: 'Microsoft', start: '2022-02', end: '2022-12' },
  { organization: 'Google', start: '2021-05', end: '2021-10' },
];
const present = { en: 'Present', ja: '現在', 'zh-CN': '至今', es: 'Actualidad', de: 'heute', fr: 'Aujourd’hui' };
const icons = {
  globe: '<i class="icon globe" aria-hidden="true"></i>',
  document: '<i class="icon document" aria-hidden="true"></i>',
  external: '<i class="icon external" aria-hidden="true"></i>',
  pin: '<i class="icon pin" aria-hidden="true"></i>',
};

function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function checkTranslation(source, translation, key) {
  if (typeof source === 'string') {
    if (typeof translation !== 'string' || !translation.trim()) throw new Error(`Missing text at ${key}`);
    return;
  }
  if (Array.isArray(source)) {
    if (!Array.isArray(translation) || source.length !== translation.length) throw new Error(`Unexpected list at ${key}`);
    source.forEach((item, i) => checkTranslation(item, translation[i], `${key}[${i}]`));
    return;
  }
  if (!translation || Object.keys(source).length !== Object.keys(translation).length) {
    throw new Error(`Unexpected keys at ${key}`);
  }
  for (const [child, value] of Object.entries(source)) checkTranslation(value, translation[child], `${key}.${child}`);
}

function publicOrigin() {
  const candidate = process.env.PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  if (!candidate) return '';
  const url = new URL(candidate);
  if (!['http:', 'https:'].includes(url.protocol) || url.href !== `${url.origin}/`) {
    throw new Error('PUBLIC_SITE_URL must be a site origin, for example https://www.example.com');
  }
  return url.origin;
}

function formatDate(value, tag) {
  const formatter = new Intl.DateTimeFormat(tag, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return formatter.format(new Date(`${value}-01T00:00:00Z`));
}

function projectArtwork(theme) {
  const artwork = {
    ml: '<div class="art-window"><div class="art-toolbar"></div><div class="art-viz"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="art-lines"><b></b><b></b><b></b></div></div>',
    civic: '<div class="orbit orbit-outer"></div><div class="orbit orbit-inner"></div><div class="civic-core"><b></b><b></b><b></b><b></b></div><div class="civic-satellite satellite-a"></div><div class="civic-satellite satellite-b"></div><div class="civic-satellite satellite-c"></div>',
    career: '<div class="career-surface"><div class="career-person"></div><div class="art-lines"><b></b><b></b><b></b></div><div class="career-bars"><b></b><b></b><b></b></div></div><div class="career-match"></div>',
    finance: '<div class="finance-grid"></div><div class="finance-bars"><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="finance-line"></div>',
  };
  return `<div class="art art-${theme}" aria-hidden="true">${artwork[theme]}</div>`;
}

function render(locale, origin) {
  const { tag, path, label, copy: t } = locale;
  const prefix = path ? '../' : './';
  const assets = `${prefix}assets/`;
  const page = `${origin}/${path}`;
  const alternateLinks = locales.map(other =>
    `<link rel="alternate" hreflang="${other.tag}" href="${origin ? `${origin}/` : prefix}${other.path}">`
  ).join('\n  ');
  const languageLinks = locales.map(other => {
    const current = other.tag === tag ? ' aria-current="page"' : '';
    return `<li><a href="${prefix}${other.path}" lang="${other.tag}" hreflang="${other.tag}" data-language${current}>${other.label}</a></li>`;
  }).join('');
  const nameMarkup = '<span>Dr. Suproteek</span> <span>Banerjee<span class="name-dot">.</span></span>';
  const resumeLocale = ['en', 'ja'].includes(tag) ? tag : null;
  const resumePath = resumeLocale ? `${assets}resume-${resumeLocale}.pdf` : '#resume';
  const resumeLanguage = resumeLocale ? ` hreflang="${resumeLocale}"` : '';
  const projectCards = projects.map((project, index) => {
    const { category, summary, detail } = t.projects[index];
    return `<article class="project-card">
          ${projectArtwork(project.theme)}
          <div class="project-content">
            <p class="project-category">${escape(category)}</p>
            <h3>${escape(project.name)}</h3>
            <p class="project-summary">${escape(summary)}</p>
            <ul class="stack">${project.stack.map(tool => `<li>${escape(tool)}</li>`).join('')}</ul>
            <details class="project-details">
              <summary>${escape(t.details)}</summary>
              <p>${escape(detail)}</p>
            </details>
            <a class="text-link" href="${github}/${project.repo}">${escape(t.code)} ${icons.external}<span class="sr-only"> (${escape(project.name)})</span></a>
          </div>
        </article>`;
  }).join('\n        ');
  const experience = jobs.map((job, index) => {
    const [position, description] = t.jobs[index];
    const start = `<time datetime="${job.start}">${escape(formatDate(job.start, tag))}</time>`;
    const end = job.end ? `<time datetime="${job.end}">${escape(formatDate(job.end, tag))}</time>` : present[tag];
    return `<li class="experience-row">
          <div class="experience-meta">
            <strong>${escape(job.organization)}</strong>
            <span>${start} – ${end}</span>
          </div>
          <div><h3>${escape(position)}</h3><p>${escape(description)}</p></div>
        </li>`;
  }).join('\n        ');

  return `<!doctype html>
<html lang="${tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0d15">
  <title>${escape(t.title)}</title>
  <meta name="description" content="${escape(t.description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(t.title)}">
  <meta property="og:description" content="${escape(t.description)}">
  <meta property="og:locale" content="${({en:'en_US', ja:'ja_JP', 'zh-CN':'zh_CN', es:'es_ES', de:'de_DE', fr:'fr_FR'})[tag]}">
  ${origin ? `<meta property="og:url" content="${escape(page)}">
  <meta property="og:image" content="${escape(origin)}/assets/portrait.webp">
  <meta property="og:image:alt" content="${escape(t.portrait)}">
  <link rel="canonical" href="${escape(page)}">` : ''}
  ${alternateLinks}
  <link rel="alternate" hreflang="x-default" href="${origin ? `${escape(origin)}/` : prefix}">
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <link rel="stylesheet" href="${assets}styles.css">
  <script src="${assets}site.js" defer></script>
</head>
<body id="top">
  <a class="skip" href="#main">${escape(t.skip)}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${prefix}${path}" aria-label="${name}">
        <span class="brand-mark" aria-hidden="true">SB</span><span class="brand-name">Suproteek Banerjee</span>
      </a>
      <nav class="main-nav" aria-label="${escape(t.navigation)}">
        <a href="#projects">${escape(t.nav[0])}</a>
        <a href="#experience">${escape(t.nav[1])}</a>
        <a href="#about">${escape(t.nav[2])}</a>
        <a class="mobile-contact" href="#contact">${escape(t.contact)}</a>
      </nav>
      <div class="header-actions">
        <details class="language-switch">
          <summary aria-label="${escape(t.language)} · ${escape(label)}">${icons.globe}<span lang="${tag}">${escape(label)}</span><i class="chevron" aria-hidden="true"></i></summary>
          <ul>${languageLinks}</ul>
        </details>
        <a class="header-contact" href="#contact">${escape(t.contact)}</a>
      </div>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero shell" aria-labelledby="profile-name">
      <div class="hero-copy">
        <p class="eyebrow hero-role">${escape(t.role)}</p>
        <h1 id="profile-name">${nameMarkup}</h1>
        <p class="hero-intro">${escape(t.intro)}</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#projects">${escape(t.workCta)}</a>
          <a class="button button-secondary" href="${resumePath}"${resumeLanguage}>${icons.document}${escape(t.resumeCta)}</a>
        </div>
        <p class="hero-location">${icons.pin}${escape(t.location)}</p>
      </div>
      <div class="portrait-wrap">
        <figure class="portrait">
          <img src="${assets}portrait.webp" srcset="${assets}portrait-small.webp 480w, ${assets}portrait.webp 900w" sizes="(max-width: 760px) 90vw, 406px" width="900" height="900" fetchpriority="high" alt="${escape(t.portrait)}">
        </figure>
      </div>
    </section>
    <div class="focus-wrap">
      <ul class="shell focus-list" aria-label="${escape(t.focusLabel)}">${t.focus.map(topic => `<li><i aria-hidden="true"></i>${escape(topic)}</li>`).join('')}</ul>
    </div>
    <section id="projects" class="shell section projects" aria-labelledby="work-title">
      <div class="section-heading">
        <div><p class="eyebrow">${escape(t.workLabel)}</p><h2 id="work-title">${escape(t.workTitle)}</h2></div>
        <p>${escape(t.workIntro)}</p>
      </div>
      <div class="project-grid">
        ${projectCards}
      </div>
    </section>
    <section id="experience" class="shell section" aria-labelledby="experience-title">
      <div class="section-heading">
        <div><p class="eyebrow">${escape(t.experienceLabel)}</p><h2 id="experience-title">${escape(t.experienceTitle)}</h2></div>
        <p>${escape(t.experienceIntro)}</p>
      </div>
      <ul class="experience-list">
        ${experience}
      </ul>
    </section>
    <section id="about" class="shell section" aria-labelledby="about-title">
      <div class="section-heading">
        <div><p class="eyebrow">${escape(t.aboutLabel)}</p><h2 id="about-title">${escape(t.aboutTitle)}</h2></div>
        <p>${escape(t.aboutIntro)}</p>
      </div>
      <div class="about-grid">
        <div class="about-card">
          <h3>${escape(t.degree)}</h3><p>${escape(t.degreeMeta)}</p>
          <h3>${escape(t.doctorate)}</h3><p>${escape(t.doctorateMeta)}</p>
        </div>
        <div class="about-card">
          <h3>${escape(t.researchTitle)}</h3><p>${escape(t.researchDescription)}</p>
          <h3>${escape(t.languagesTitle)}</h3><p>${escape(t.languagesText)}</p>
        </div>
      </div>
    </section>
    <section id="contact" class="shell section contact" aria-labelledby="contact-title">
      <div class="contact-card">
        <div>
          <p class="eyebrow">${escape(t.contactLabel)}</p>
          <h2 id="contact-title">${escape(t.contactTitle)}</h2>
          <p>${escape(t.contactText)}</p>
        </div>
        <div class="contact-actions">
          <div class="profile-links">
            <a class="button button-primary" href="${linkedin}">LinkedIn ${icons.external}</a>
            <a class="button button-secondary" href="${github}">GitHub ${icons.external}</a>
          </div>
          <div id="resume" class="resume-links">
            <span>${escape(t.resumes)}</span>
            <a href="${assets}resume-en.pdf" hreflang="en" lang="en" download>English</a>
            <a href="${assets}resume-ja.pdf" hreflang="ja" lang="ja" download>日本語</a>
          </div>
        </div>
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <span>© ${new Date().getUTCFullYear()} ${name}</span>
      <a href="#top">${escape(t.top)}</a>
    </div>
  </footer>
</body>
</html>
`;
}

for (const locale of locales) {
  checkTranslation(en, locale.copy, locale.tag);
}
if (en.projects.length !== projects.length || en.jobs.length !== jobs.length) {
  throw new Error('Localized project or experience entries are out of sync');
}

const origin = publicOrigin();
await rm(out, { recursive: true, force: true });
await cp(new URL('public/', root), out, { recursive: true });
for (const locale of locales) {
  const target = new URL(locale.path, out);
  await mkdir(target, { recursive: true });
  await writeFile(new URL('index.html', target), render(locale, origin));
}

if (origin) {
  const entries = locales.map(locale => `  <url>
    <loc>${escape(origin)}/${locale.path}</loc>
${locales.map(other => `    <xhtml:link rel="alternate" hreflang="${other.tag}" href="${escape(origin)}/${other.path}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${escape(origin)}/"/>
  </url>`);
  await writeFile(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>\n`);
  await writeFile(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
}
console.log(`Built ${locales.length} localized pages.`);
