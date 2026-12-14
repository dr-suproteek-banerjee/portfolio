import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import en from '../content/en.mjs';
import ja from '../content/ja.mjs';
import zh from '../content/zh-cn.mjs';
import es from '../content/es.mjs';
import de from '../content/de.mjs';
import fr from '../content/fr.mjs';
import resumeEn from '../content/resume/en.mjs';
import resumeJa from '../content/resume/ja.mjs';
import resumeZh from '../content/resume/zh-cn.mjs';
import resumeEs from '../content/resume/es.mjs';
import resumeDe from '../content/resume/de.mjs';
import resumeFr from '../content/resume/fr.mjs';
import { interfaceCopy } from '../content/interface.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('dist/', root);
const locales = [
  { tag: 'en', path: '', label: 'English', copy: en, resume: resumeEn },
  { tag: 'ja', path: 'ja/', label: '日本語', copy: ja, resume: resumeJa },
  { tag: 'zh-CN', path: 'zh-cn/', label: '简体中文', copy: zh, resume: resumeZh },
  { tag: 'es', path: 'es/', label: 'Español', copy: es, resume: resumeEs },
  { tag: 'de', path: 'de/', label: 'Deutsch', copy: de, resume: resumeDe },
  { tag: 'fr', path: 'fr/', label: 'Français', copy: fr, resume: resumeFr },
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
  { organization: 'CISA', resumeOrganization: 'Cybersecurity and Infrastructure Security Agency (CISA)', start: '2024-02', end: '2025-12', city: 'chicago', mode: 'partTime' },
  { organization: 'Goldman Sachs', start: '2023-01', end: '2023-11', city: 'tokyo', mode: 'remote' },
  { organization: 'University of Illinois Chicago', start: '2023-01', end: '2023-10', city: 'chicago', mode: 'campus' },
  { organization: 'Microsoft', start: '2022-02', end: '2022-12', city: 'tokyo', mode: 'remote' },
  { organization: 'Google', start: '2021-05', end: '2021-10', city: 'newYork', mode: 'remote' },
];
const jobsOnHome = jobs.filter(job => job.mode !== 'campus');
const certificates = [
  ['HackerRank', '2024–2026'], ['HackerRank', '2024'], ['University of Michigan', '2025'],
  ['Google', '2023'], ['Google', '2022'],
];
const expertise = [
  { id: 'software', tools: ['Python', 'TypeScript', 'FastAPI', 'React'], target: 'projects', label: 0 },
  { id: 'data', tools: ['PostgreSQL', 'scikit-learn', 'XGBoost', 'MLflow'], target: 'projects', label: 0 },
  { id: 'cloud', tools: ['Docker', 'Redis', 'Celery', 'Vercel'], target: 'projects', label: 0 },
  { id: 'security', tools: [], target: 'experience', label: 1 },
  { id: 'quantum', tools: [], target: 'about', label: 2 },
];
const locations = {
  en: { chicago: 'Chicago, USA', tokyo: 'Tokyo, Japan', newYork: 'New York, USA', partTime: 'Part-time', remote: 'Remote', campus: 'Part-time, on-site' },
  ja: { chicago: '米国・シカゴ', tokyo: '日本・東京', newYork: '米国・ニューヨーク', partTime: 'パートタイム', remote: 'リモート', campus: 'パートタイム・出社' },
  'zh-CN': { chicago: '美国芝加哥', tokyo: '日本东京', newYork: '美国纽约', partTime: '兼职', remote: '远程', campus: '兼职、现场办公' },
  es: { chicago: 'Chicago, EE. UU.', tokyo: 'Tokio, Japón', newYork: 'Nueva York, EE. UU.', partTime: 'A tiempo parcial', remote: 'En remoto', campus: 'Presencial, a tiempo parcial' },
  de: { chicago: 'Chicago, USA', tokyo: 'Tokio, Japan', newYork: 'New York, USA', partTime: 'Teilzeit', remote: 'Remote', campus: 'Teilzeit, vor Ort' },
  fr: { chicago: 'Chicago, États-Unis', tokyo: 'Tokyo, Japon', newYork: 'New York, États-Unis', partTime: 'À temps partiel', remote: 'À distance', campus: 'À temps partiel, sur site' },
};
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

function dates(job, tag) {
  const time = value => `<time datetime="${value}">${escape(formatDate(value, tag))}</time>`;
  return `${time(job.start)} – ${job.end ? time(job.end) : present[tag]}`;
}

function resumeFile(locale) {
  return `suproteek-banerjee-${locale.tag.toLowerCase()}.pdf`;
}

function localeLinks(locale, prefix, resume = false) {
  return locales.map(other => {
    const current = other.tag === locale.tag ? ' aria-current="page"' : '';
    const suffix = resume ? 'resume/' : '';
    return `<li><a href="${prefix}${other.path}${suffix}" lang="${other.tag}" hreflang="${other.tag}" data-language${current}>${other.label}</a></li>`;
  }).join('');
}

function languagePicker(locale, prefix, resume = false) {
  const { copy: t, tag, label } = locale;
  return `<details class="language-switch">
          <summary aria-label="${escape(t.language)} · ${escape(label)}">${icons.globe}<span lang="${tag}">${escape(label)}</span><i class="chevron" aria-hidden="true"></i></summary>
          <ul>${localeLinks(locale, prefix, resume)}</ul>
        </details>`;
}

function themeToggle(tag) {
  const { appearance, dark, light } = interfaceCopy[tag];
  return `<button class="theme-toggle" type="button" data-theme-toggle data-dark="${escape(dark)}" data-light="${escape(light)}" aria-label="${escape(appearance)}" aria-pressed="false" aria-describedby="theme-status" hidden><span class="theme-symbol" aria-hidden="true"></span><span class="sr-only" id="theme-status" data-theme-status></span></button>`;
}

function alternates(prefix, origin, suffix = '') {
  const target = origin ? `${escape(origin)}/` : prefix;
  return locales.map(other =>
    `<link rel="alternate" hreflang="${other.tag}" href="${target}${other.path}${suffix}">`
  ).concat(`<link rel="alternate" hreflang="x-default" href="${target}${suffix}">`).join('\n  ');
}

function projectArtwork(theme) {
  const artwork = {
    ml: '<div class="art-window"><div class="art-toolbar"></div><div class="art-viz"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="art-lines"><b></b><b></b><b></b></div></div><div class="art-ml-tile"><b></b><b></b><b></b><b></b></div>',
    civic: '<div class="orbit orbit-outer"></div><div class="orbit orbit-inner"></div><div class="orbit orbit-middle"></div><div class="civic-core"><b></b><b></b><b></b><b></b></div><div class="civic-satellite satellite-a"></div><div class="civic-satellite satellite-b"></div><div class="civic-satellite satellite-c"></div>',
    career: '<div class="career-surface"><div class="career-person"></div><div class="art-lines"><b></b><b></b><b></b></div><div class="career-bars"><b></b><b></b><b></b></div></div><div class="career-match"></div><div class="career-tile"></div>',
    finance: '<div class="finance-grid"></div><div class="finance-bars"><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="finance-tile"><b></b><b></b><b></b></div>',
  };
  return `<div class="art art-${theme}" data-project-art aria-hidden="true"><div class="art-scene">${artwork[theme]}</div></div>`;
}

function render(locale, origin) {
  const { tag, path, copy: t } = locale;
  const ui = interfaceCopy[tag];
  const prefix = path ? '../' : './';
  const assets = `${prefix}assets/`;
  const page = `${origin}/${path}`;
  const nameMarkup = '<span>Dr. Suproteek</span> <em>Banerjee<span class="name-dot" aria-hidden="true">.</span></em>';
  const filters = projects.map((project, index) =>
    `<button class="project-filter" type="button" data-filter="${project.theme}" aria-controls="project-grid" aria-pressed="false">${escape(t.projects[index].category)}</button>`
  ).join('\n');
  const projectCards = projects.map((project, index) => {
    const { category, summary, detail } = t.projects[index];
    return `<article class="project-card" data-project="${project.theme}">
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
            <div class="project-actions">
              <button class="button case-trigger" type="button" data-case-trigger aria-haspopup="dialog" aria-label="${escape(ui.study)} · ${escape(project.name)}" hidden>${escape(ui.study)}</button>
              <a class="text-link" data-project-link href="${github}/${project.repo}">${escape(t.code)}<span class="sr-only"> (${escape(project.name)})</span></a>
            </div>
          </div>
        </article>`;
  }).join('\n        ');
  const experience = jobsOnHome.map((job, index) => {
    const [position, description] = t.jobs[index];
    return `<li class="experience-row">
          <details class="career-record" name="career"${index === 0 ? ' open' : ''}>
            <summary>
              <span class="career-role"><strong>${escape(job.organization)}</strong><span>${escape(position)}</span></span>
              <span class="career-date">${dates(job, tag)}</span>
              <span class="career-indicator" aria-hidden="true"></span>
            </summary>
            <p>${escape(description)}</p>
          </details>
        </li>`;
  }).join('\n        ');
  const expertiseList = expertise.map(({ id, tools, target, label }, index) => `<li>
          <details class="expertise-record" id="field-${id}" name="expertise"${index === 0 ? ' open' : ''}>
            <summary>${escape(t.focus[index])}<span class="career-indicator" aria-hidden="true"></span></summary>
            <div>
              <p>${escape(ui.disciplines[index])}</p>
              ${tools.length ? `<ul class="stack">${tools.map(tool => `<li>${escape(tool)}</li>`).join('')}</ul>` : ''}
              <a class="text-link" href="#${target}">${escape(t.nav[label])}</a>
            </div>
          </details>
        </li>`).join('\n');

  return `<!doctype html>
<html lang="${tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#141210">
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
  ${alternates(prefix, origin)}
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <script src="${assets}appearance.js"></script>
  <link rel="stylesheet" href="${assets}styles.css">
  <script src="${assets}site.js" defer></script>
</head>
<body id="top" class="portfolio-page">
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
        ${languagePicker(locale, prefix)}
        ${themeToggle(tag)}
        <a class="header-contact" href="#contact">${escape(t.contact)}</a>
      </div>
    </div>
    <div class="reading-progress" data-progress aria-hidden="true"></div>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero shell" aria-labelledby="profile-name">
      <div class="hero-copy">
        <p class="eyebrow hero-role">${escape(t.role)}</p>
        <h1 id="profile-name">${nameMarkup}</h1>
        <p class="hero-intro">${escape(t.intro)}</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#projects">${escape(t.workCta)}</a>
          <a class="button button-secondary" href="resume/">${icons.document}${escape(t.resumeCta)}</a>
        </div>
        <p class="hero-location">${icons.pin}${escape(t.location)}</p>
      </div>
      <div class="portrait-wrap">
        <figure class="portrait">
          <img src="${assets}portrait.webp" srcset="${assets}portrait-small.webp 480w, ${assets}portrait.webp 900w" sizes="(max-width: 760px) 90vw, 515px" width="900" height="900" fetchpriority="high" alt="${escape(t.portrait)}">
        </figure>
      </div>
    </section>
    <div class="focus-wrap">
      <ul class="shell focus-list" aria-label="${escape(t.focusLabel)}">${t.focus.map((topic, index) => `<li><a href="#field-${expertise[index].id}" data-expertise-link><i aria-hidden="true"></i>${escape(topic)}</a></li>`).join('')}</ul>
    </div>
    <section id="projects" class="shell section projects" aria-labelledby="work-title">
      <div class="section-heading">
        <div><p class="eyebrow">${escape(t.workLabel)}</p><h2 id="work-title">${escape(t.workTitle)}</h2></div>
        <p>${escape(t.workIntro)}</p>
      </div>
      <div class="project-filters" role="group" aria-label="${escape(ui.filters)}" data-project-filters hidden>
        <button class="project-filter" type="button" data-filter="all" aria-controls="project-grid" aria-pressed="true">${escape(ui.all)}</button>
        ${filters}
      </div>
      <div class="project-grid" id="project-grid">
        ${projectCards}
      </div>
    </section>
    <section id="expertise" class="shell section expertise" aria-labelledby="expertise-title">
      <div><h2 id="expertise-title">${escape(ui.expertise)}</h2></div>
      <ul class="expertise-list">
        ${expertiseList}
      </ul>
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
          <h3>${escape(locale.resume.proficiency)}</h3><p>${escape(t.languagesText)}</p>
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
            <a href="resume/">${escape(t.resumeCta)}</a>
            <a href="${prefix}resumes/${resumeFile(locale)}" hreflang="${tag}" type="application/pdf" download>${escape(locale.resume.download)}</a>
          </div>
        </div>
      </div>
    </section>
  </main>
  <dialog class="case-dialog" aria-labelledby="case-title" data-case-dialog>
    <div class="case-shell">
      <button class="case-close" type="button" data-case-close aria-label="${escape(ui.close)}" autofocus><span aria-hidden="true"></span></button>
      <div class="case-art" data-case-art></div>
      <div class="case-content">
        <p class="project-category" data-case-category></p>
        <h2 id="case-title" data-case-title></h2>
        <p class="case-summary" data-case-summary></p>
        <div data-case-stack></div>
        <div class="case-detail">
          <h3>${escape(t.details)}</h3>
          <p data-case-detail></p>
        </div>
        <a class="button button-primary" data-case-code>${escape(t.code)}</a>
      </div>
      <div class="case-navigation">
        <button class="button button-secondary" type="button" data-case-prev>${escape(ui.previous)}</button>
        <button class="button button-secondary" type="button" data-case-next>${escape(ui.next)}</button>
      </div>
    </div>
  </dialog>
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

function renderResume(locale, origin) {
  const { tag, path, copy: t, resume: cv } = locale;
  const prefix = path ? '../../' : '../';
  const assets = `${prefix}assets/`;
  const pageTitle = `${cv.title} | ${name}`;
  const [summary, skills, experience, work, education, certification, research] = cv.sections;
  const translatedJobs = t.jobs.slice();
  translatedJobs.splice(jobs.findIndex(job => job.mode === 'campus'), 0, cv.campusRole);
  const jobList = jobs.map((job, index) => {
    const [position, description] = translatedJobs[index];
    const geography = job.city ? ` · ${locations[tag][job.city]} · ${locations[tag][job.mode]}` : '';
    return `<li class="cv-entry" data-cv-job>
              <div class="cv-entry-heading"><h3>${escape(position)}</h3><span>${dates(job, tag)}</span></div>
              <p class="cv-meta">${escape((job.resumeOrganization ?? job.organization) + geography)}</p>
              <p>${escape(description)}</p>
            </li>`;
  }).join('\n');
  const projectList = projects.map((project, index) => `<li class="cv-entry">
              <h3><a href="${github}/${project.repo}">${escape(project.name)}</a></h3>
              <p>${escape(t.projects[index].summary)}</p>
              <p class="cv-project-detail">${escape(t.projects[index].detail)}</p>
            </li>`).join('\n');
  const certificateList = cv.certificates.map((title, index) => {
    const [issuer, year] = certificates[index];
    return `<li>${escape(title)} <span class="cv-meta">· ${escape(issuer)} · ${year}</span></li>`;
  }).join('\n');

  return `<!doctype html>
<html lang="${tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#141210">
  <title>${escape(pageTitle)}</title>
  <meta name="description" content="${escape(cv.summary)}">
  ${origin ? `<link rel="canonical" href="${escape(origin)}/${path}resume/">` : ''}
  ${alternates(prefix, origin, 'resume/')}
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <script src="${assets}appearance.js"></script>
  <link rel="stylesheet" href="${assets}styles.css">
  <link rel="stylesheet" href="${assets}resume.css">
  <script src="${assets}site.js" defer></script>
</head>
<body class="resume-page">
  <a class="skip" href="#main">${escape(t.skip)}</a>
  <header class="site-header">
    <div class="shell header-inner cv-header">
      <a class="brand" href="${prefix}${path}" aria-label="${name}">
        <span class="brand-mark" aria-hidden="true">SB</span><span class="brand-name">Suproteek Banerjee</span>
      </a>
      <a class="cv-home" href="${prefix}${path}">${escape(cv.portfolio)}</a>
      <div class="header-actions">${languagePicker(locale, prefix, true)}${themeToggle(tag)}</div>
    </div>
  </header>
  <main class="shell resume-main" id="main" tabindex="-1">
    <section class="cv-hero" aria-labelledby="cv-title">
      <div>
        <p class="eyebrow">${escape(t.role)}</p>
        <h1 id="cv-title">${escape(cv.title)}</h1>
      </div>
      <a class="button button-primary" data-pdf-download href="${prefix}resumes/${resumeFile(locale)}" hreflang="${tag}" type="application/pdf" download>${icons.document}${escape(cv.download)}</a>
    </section>
    <nav class="cv-language-nav" aria-label="${escape(cv.formats)}">
      <div><h2>${escape(cv.formats)}</h2><ul>${localeLinks(locale, prefix, true)}</ul></div>
      <p>${escape(cv.languageNote)}</p>
    </nav>
    <article class="cv-document">
      <header class="cv-profile">
        <h2 lang="en">${name}</h2>
        <p>${escape(t.location)}</p>
        <ul class="cv-profiles"><li><a href="${linkedin}">LinkedIn</a></li><li><a href="${github}">GitHub</a></li></ul>
      </header>
      <div class="cv-sheet">
        <section class="cv-section"><h2>${escape(summary)}</h2><p>${escape(cv.summary)}</p></section>
        <section class="cv-section"><h2>${escape(skills)}</h2>
          <dl class="cv-skills">${cv.skills.map(([label, body]) => `<div><dt>${escape(label)}</dt><dd>${escape(body)}</dd></div>`).join('')}</dl>
        </section>
        <section class="cv-section" id="proficiency"><h2>${escape(cv.proficiency)}</h2><p><strong>${escape(t.languagesTitle)}</strong> · ${escape(t.languagesText)}</p></section>
        <section class="cv-section"><h2>${escape(experience)}</h2><ul class="cv-entries">${jobList}</ul></section>
      </div>
      <div class="cv-sheet cv-sheet-next">
        <section class="cv-section"><h2>${escape(work)}</h2><ul class="cv-entries">${projectList}</ul></section>
        <section class="cv-section"><h2>${escape(education)}</h2>
          <ul class="cv-entries">
            <li class="cv-entry"><h3>${escape(t.degree)}</h3><p>${escape(t.degreeMeta)}</p></li>
            <li class="cv-entry"><h3>${escape(t.doctorate)}</h3><p>${escape(t.doctorateMeta)}</p></li>
          </ul>
        </section>
        <section class="cv-section"><h2>${escape(certification)}</h2><ul class="cv-list">${certificateList}</ul></section>
        <section class="cv-section"><h2>${escape(research)}</h2>
          <p>${escape(cv.researchNote)} · Academia.edu</p>
          <ul class="cv-list">${cv.papers.map(paper => `<li>${escape(paper)}</li>`).join('')}</ul>
        </section>
      </div>
    </article>
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner"><span>© ${new Date().getUTCFullYear()} ${name}</span><a href="${prefix}${path}">${escape(cv.portfolio)}</a></div>
  </footer>
</body>
</html>
`;
}

for (const locale of locales) {
  checkTranslation(en, locale.copy, locale.tag);
  checkTranslation(resumeEn, locale.resume, `${locale.tag}.resume`);
  checkTranslation(interfaceCopy.en, interfaceCopy[locale.tag], `${locale.tag}.interface`);
}
if (en.projects.length !== projects.length || en.jobs.length !== jobsOnHome.length ||
    resumeEn.certificates.length !== certificates.length) {
  throw new Error('Localized project or experience entries are out of sync');
}

const origin = publicOrigin();
await rm(out, { recursive: true, force: true });
await cp(new URL('public/', root), out, { recursive: true });
for (const locale of locales) {
  const target = new URL(locale.path, out);
  await mkdir(target, { recursive: true });
  await writeFile(new URL('index.html', target), render(locale, origin));
  const resumeTarget = new URL('resume/', target);
  await mkdir(resumeTarget);
  await writeFile(new URL('index.html', resumeTarget), renderResume(locale, origin));
}

if (origin) {
  const entries = ['', 'resume/'].flatMap(suffix => locales.map(locale => `  <url>
    <loc>${escape(origin)}/${locale.path}${suffix}</loc>
${locales.map(other => `    <xhtml:link rel="alternate" hreflang="${other.tag}" href="${escape(origin)}/${other.path}${suffix}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${escape(origin)}/${suffix}"/>
  </url>`));
  await writeFile(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>\n`);
  await writeFile(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
}
console.log(`Built portfolio and résumé pages in ${locales.length} languages.`);
