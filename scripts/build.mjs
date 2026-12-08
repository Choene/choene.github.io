#!/usr/bin/env node
/**
 * Static page generator for the portfolio.
 *
 * Reads content/*.json and writes index.html and sitemap.xml.
 * No dependencies, Node 18+.
 *
 *   node scripts/build.mjs           regenerate the files
 *   node scripts/build.mjs --check   fail if the committed files are out of date
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(readFileSync(join(root, 'content', f), 'utf8'));

const site = read('site.json');
const experience = read('experience.json');
const projects = read('projects.json');
const skills = read('skills.json');

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const chips = (items, cls = '') =>
  `<ul class="chips ${cls}" aria-label="Technologies">${items
    .map((t) => `<li>${esc(t)}</li>`)
    .join('')}</ul>`;

const ext = 'target="_blank" rel="noopener noreferrer"';

/* ---------- navigation ---------- */
const nav = [
  ['about', 'About'],
  ['experience', 'Work Experience'],
  ['projects', 'Product Development'],
  ['skills', 'Technical Skills'],
  ['approach', 'Engineering Approach'],
  ['contact', 'Contact']
];

const navLinks = nav.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('\n          ');

/* ---------- icons (inline SVG, no external requests) ---------- */
const icon = {
  github:
    '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.63 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>',
  linkedin:
    '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
  mail: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>',
  download:
    '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4M4 20h16"/></svg>',
  external:
    '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="14" height="14"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6m0-6-9 9M18 14v6H4V6h6"/></svg>'
};

/* ---------- hero ---------- */
const cvLink = site.links.cv
  ? `<a class="btn btn-ghost" href="${esc(site.links.cv)}" download>${icon.download}<span>Download CV</span></a>`
  : '';

const hero = `
    <section class="hero" id="top" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${esc(site.hero.eyebrow)}</p>
          <h1 id="hero-title">${esc(site.name)}</h1>
          <p class="hero-role">${esc(site.role)}</p>
          <p class="hero-intro">${esc(site.hero.intro)}</p>
          <p class="employers"><span class="employers-label">${esc(site.hero.employersLabel)}</span> ${site.hero.employers.map((e) => `<span>${esc(e)}</span>`).join('<span class="sep" aria-hidden="true">/</span>')}</p>
          <p class="availability"><span class="dot" aria-hidden="true"></span><span><strong>${esc(site.availability)}.</strong> ${esc(site.availabilityNote)}</span></p>
          <ul class="hero-links" aria-label="Profiles and downloads">
            <li><a class="btn btn-primary" href="#contact">${icon.mail}<span>Get in touch</span></a></li>
            <li><a class="btn btn-ghost" href="${esc(site.links.github)}" ${ext}>${icon.github}<span>GitHub</span></a></li>
            <li><a class="btn btn-ghost" href="${esc(site.links.linkedin)}" ${ext}>${icon.linkedin}<span>LinkedIn</span></a></li>
            ${cvLink ? `<li>${cvLink}</li>` : ''}
          </ul>
        </div>
        <aside class="hero-panel" aria-label="Summary">
          <ul class="highlights">
            ${site.hero.highlights.map((h) => `<li>${esc(h)}</li>`).join('\n            ')}
          </ul>
          <dl class="facts">
            ${site.hero.facts
              .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
              .join('\n            ')}
          </dl>
        </aside>
      </div>
      <nav class="container quicknav" aria-label="Jump to section">
        <ul>
          <li><a href="#experience">Work Experience</a></li>
          <li><a href="#projects">Product Development</a></li>
          <li><a href="#skills">Technical Skills</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>
    </section>`;

/* ---------- about ---------- */
const about = `
    <section class="section" id="about" aria-labelledby="about-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Who I am</p>
          <h2 id="about-title">About</h2>
        </header>
        <div class="about-grid">
          <div class="prose">
            ${site.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n            ')}
          </div>
          <aside class="card interests">
            <h3>${esc(site.about.interestsHeading)}</h3>
            <ul class="checklist">
              ${site.about.interests.map((i) => `<li>${esc(i)}</li>`).join('\n              ')}
            </ul>
          </aside>
        </div>
      </div>
    </section>`;

/* ---------- experience ---------- */
const job = (j) => `
          <li class="job">
            <article aria-labelledby="job-${j.id}">
              <header>
                <p class="job-dates"><time datetime="${j.start}">${esc(j.dates.split(' - ')[0])}</time> - <time datetime="${j.end}">${esc(j.dates.split(' - ')[1])}</time></p>
                <h3 id="job-${j.id}">${esc(j.role)}</h3>
                <p class="job-employer">${esc(j.employer)}</p>
                <p class="job-meta">${esc(j.sector)} <span aria-hidden="true">/</span> ${esc(j.mode)}</p>
              </header>
              <p class="job-overview">${esc(j.overview)}</p>
              <ul class="bullets">
                ${j.highlights.map((h) => `<li>${esc(h)}</li>`).join('\n                ')}
              </ul>
              ${chips(j.tech)}
            </article>
          </li>`;

const experienceSection = `
    <section class="section section-alt section-primary" id="experience" aria-labelledby="experience-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Where I have worked</p>
          <h2 id="experience-title">Work Experience</h2>
          <p class="lede">Employment and consultancy history across insurance, automotive and financial services, most recent first.</p>
        </header>
        <ol class="timeline">${experience.map(job).join('')}
        </ol>
      </div>
    </section>`;

/* ---------- projects ---------- */
const statusLabel = {
  implemented: 'Implemented',
  'in-development': 'In development',
  planned: 'Planned',
  challenge: 'Design'
};

const featured = (p) => `
          <article class="card project" id="project-${p.id}" aria-labelledby="project-${p.id}-title">
            <header class="project-head">
              <p class="project-kind">${esc(p.kind)} <span aria-hidden="true">/</span> ${esc(p.period)}</p>
              <h3 id="project-${p.id}-title">${esc(p.name)}</h3>
              <p class="project-tagline">${esc(p.tagline)}</p>
              <p class="project-role"><strong>Role:</strong> ${esc(p.role)}</p>
            </header>
            <p>${esc(p.summary)}</p>
            ${p.architecture ? `<p class="project-arch"><strong>Architecture:</strong> ${esc(p.architecture)}</p>` : ''}
            ${p.sections
              .map(
                (s) => `<section class="status-block status-${s.status}">
              <h4><span class="status-tag">${statusLabel[s.status]}</span>${esc(s.heading)}</h4>
              <ul class="bullets">
                ${s.items.map((i) => `<li>${esc(i)}</li>`).join('\n                ')}
              </ul>
            </section>`
              )
              .join('\n            ')}
            ${p.statusNote ? `<p class="note">${esc(p.statusNote)}</p>` : ''}
            ${chips(p.tech)}
            ${
              p.links.length
                ? `<p class="project-links">${p.links
                    .map((l) => `<a class="link-arrow" href="${esc(l.href)}" ${ext}><span>${esc(l.label)}</span>${icon.external}<span class="visually-hidden"> (opens in a new tab)</span></a>`)
                    .join(' ')}</p>`
                : ''
            }
          </article>`;

const earlier = (e) => `
            <li class="card mini">
              <h4>${e.href ? `<a href="${esc(e.href)}" ${ext}>${esc(e.name)}<span class="visually-hidden"> (opens in a new tab)</span></a>` : esc(e.name)}</h4>
              <p class="mini-context">${esc(e.context)}</p>
              <p>${esc(e.description)}</p>
              ${chips(e.tech, 'chips-small')}
            </li>`;

const projectsSection = `
    <section class="section" id="projects" aria-labelledby="projects-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Independent engineering work</p>
          <h2 id="projects-title">Product Development</h2>
          <p class="lede">${esc(projects.intro)}</p>
        </header>
        <div class="project-grid">${projects.featured.map(featured).join('')}
        </div>
        <h3 class="subhead">${esc(projects.earlierHeading)}</h3>
        <ul class="mini-grid">${projects.earlier.map(earlier).join('')}
        </ul>
      </div>
    </section>`;

/* ---------- skills ---------- */
const skillsSection = `
    <section class="section section-alt" id="skills" aria-labelledby="skills-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">Tools I work with</p>
          <h2 id="skills-title">Technical Skills</h2>
          <p class="lede">${esc(skills.intro)}</p>
        </header>
        <div class="skills-grid">
          ${skills.groups
            .map(
              (g, i) => `<section class="card skill-group" aria-labelledby="skill-${i}">
            <h3 id="skill-${i}">${esc(g.name)}</h3>
            <ul class="chips">${g.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            ${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}
          </section>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`;

/* ---------- approach ---------- */
const approachSection = `
    <section class="section" id="approach" aria-labelledby="approach-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">How I approach engineering</p>
          <h2 id="approach-title">Engineering Approach</h2>
          <p class="lede">${esc(site.approach.intro)}</p>
        </header>
        <ol class="approach-grid">
          ${site.approach.items
            .map(
              (a, i) => `<li class="card approach-item">
            <span class="approach-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.body)}</p>
          </li>`
            )
            .join('\n          ')}
        </ol>
      </div>
    </section>`;

/* ---------- education + contact ---------- */
const contactSection = `
    <section class="section section-alt" id="contact" aria-labelledby="contact-title">
      <div class="container">
        <header class="section-head">
          <p class="kicker">How to contact me</p>
          <h2 id="contact-title">Education and Contact</h2>
        </header>
        <div class="contact-grid">
          <div>
            <h3 class="subhead subhead-first">Education</h3>
            <ul class="edu-list">
              ${site.education
                .map(
                  (e) => `<li class="card edu">
                <p class="edu-year">${esc(e.year)}</p>
                <h4>${esc(e.title)}</h4>
                <p>${esc(e.institution)}</p>
                <p class="note">${esc(e.detail)}</p>
              </li>`
                )
                .join('\n              ')}
            </ul>
            <h3 class="subhead">${esc(site.learning.heading)}</h3>
            <ul class="bullets">
              ${site.learning.items.map((i) => `<li>${esc(i)}</li>`).join('\n              ')}
            </ul>
          </div>
          <div>
            <h3 class="subhead subhead-first">${esc(site.contact.heading)}</h3>
            <p>${esc(site.contact.intro)}</p>
            <ul class="contact-list">
              <li>${icon.mail}<a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
              <li>${icon.github}<a href="${esc(site.links.github)}" ${ext}>github.com/Choene<span class="visually-hidden"> (opens in a new tab)</span></a></li>
              <li>${icon.linkedin}<a href="${esc(site.links.linkedin)}" ${ext}>linkedin.com/in/choene-chokoe<span class="visually-hidden"> (opens in a new tab)</span></a></li>
              <li><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg><span>${esc(site.location)}</span></li>
            </ul>
            <form class="contact-form" id="contact-form" action="${esc(site.contact.formAction)}" method="POST" novalidate>
              <div class="field">
                <label for="c_name">Name <span class="req" aria-hidden="true">*</span></label>
                <input type="text" id="c_name" name="name" autocomplete="name" required>
              </div>
              <div class="field">
                <label for="c_email">Email <span class="req" aria-hidden="true">*</span></label>
                <input type="email" id="c_email" name="email" autocomplete="email" required>
              </div>
              <div class="field">
                <label for="c_company">Company <span class="opt">(optional)</span></label>
                <input type="text" id="c_company" name="company" autocomplete="organization">
              </div>
              <div class="field">
                <label for="c_subject">Subject <span class="req" aria-hidden="true">*</span></label>
                <input type="text" id="c_subject" name="subject" required>
              </div>
              <div class="field">
                <label for="c_message">Message <span class="req" aria-hidden="true">*</span></label>
                <textarea id="c_message" name="message" rows="6" required></textarea>
              </div>
              <div class="hp" aria-hidden="true"><label>Leave empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
              <button type="submit" class="btn btn-primary">Send message</button>
              <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
            </form>
          </div>
        </div>
      </div>
    </section>`;

/* ---------- structured data ---------- */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: 'Senior Software Engineer',
  url: site.url,
  email: `mailto:${site.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Centurion', addressRegion: 'Gauteng', addressCountry: 'ZA' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Richfield Graduate Institute of Technology' },
  sameAs: [site.links.github, site.links.linkedin],
  knowsAbout: ['C#', '.NET', 'ASP.NET Core', 'Angular', 'Python', 'SQL', 'Azure', 'AWS', 'REST APIs', 'Automation']
};

/* ---------- page ---------- */
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(site.pageTitle)}</title>
  <meta name="description" content="${esc(site.description)}">
  <meta name="author" content="${esc(site.name)}">
  <meta name="theme-color" content="#0d1420">
  <meta name="color-scheme" content="light dark">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src https://formspree.io; form-action https://formspree.io; base-uri 'self'">
  <link rel="canonical" href="${esc(site.url)}">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(site.pageTitle)}">
  <meta property="og:description" content="${esc(site.description)}">
  <meta property="og:url" content="${esc(site.url)}">
  <meta property="og:image" content="${esc(site.url)}assets/img/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(site.name)}, ${esc(site.role)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(site.pageTitle)}">
  <meta name="twitter:description" content="${esc(site.description)}">
  <meta name="twitter:image" content="${esc(site.url)}assets/img/og-image.png">

  <link rel="stylesheet" href="assets/css/site.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">CC</span><span class="brand-name">${esc(site.name)}</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" hidden>
        <span class="nav-toggle-bars" aria-hidden="true"></span>
        <span class="visually-hidden">Menu</span>
      </button>
      <nav class="primary-nav" id="primary-nav" aria-label="Primary">
        <ul>
          ${navLinks}
        </ul>
      </nav>
    </div>
  </header>

  <main id="main">${hero}
${about}
${experienceSection}
${projectsSection}
${skillsSection}
${approachSection}
${contactSection}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p>&copy; ${site.copyrightYear} ${esc(site.name)}. ${esc(site.location)}.</p>
      <p><a href="#top">Back to top</a></p>
    </div>
  </footer>

  <script src="assets/js/site.js" defer></script>
</body>
</html>
`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${esc(site.url)}</loc></url>
</urlset>
`;

const outputs = { 'index.html': html, 'sitemap.xml': sitemap };

const check = process.argv.includes('--check');
let stale = false;
for (const [file, content] of Object.entries(outputs)) {
  const path = join(root, file);
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== content) {
      console.error(`OUT OF DATE: ${file} (run: node scripts/build.mjs)`);
      stale = true;
    }
  } else {
    writeFileSync(path, content);
    console.log(`wrote ${file} (${content.length} bytes)`);
  }
}
if (check) {
  if (stale) process.exit(1);
  console.log('generated files are up to date');
}
