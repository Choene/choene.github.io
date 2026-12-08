# Choene Chokoe | Software Engineering Portfolio

Live site: https://choene.github.io/

A static portfolio served by GitHub Pages. There is no framework, no runtime dependency and no backend. Content lives in JSON files, and a small Node script renders it into plain `index.html`, so the published page is fast, works without JavaScript and is fully readable by search engines.

## Repository layout

```
index.html              GENERATED. Do not edit by hand.
sitemap.xml             GENERATED.
404.html                Hand-written not-found page.
robots.txt              Crawler rules and sitemap pointer.
.nojekyll               Tells GitHub Pages to serve files as-is (no Jekyll build).
.gitignore              Keeps private files out of the repository.

content/
  site.json             Name, role line, contact, links, hero, About, Engineering Approach, education
  experience.json       Work Experience timeline (employment and consultancy only)
  projects.json         Product Development: EasyQuo.com, Arcane Lab, earlier work
  skills.json           Technical Skills groups

scripts/
  build.mjs             Renders content/*.json into index.html and sitemap.xml
  verify.mjs            Static checks (links, ids, assets, SEO tags, dashes, placeholders)

assets/
  css/site.css          All styling (light and dark, responsive, reduced motion, print)
  js/site.js            Menu, section highlighting, light reveal, contact form
  img/                  favicon.svg and og-image.png (1200x630 social preview)
```

## Updating content

1. Edit the relevant file in `content/`.
2. Run `node scripts/build.mjs` (Node 18 or newer, nothing to install).
3. Run `node scripts/verify.mjs`. It must print `verify: OK`.
4. Preview locally: `python -m http.server 8000` in the repository root, then open http://localhost:8000.
5. Commit `content/` **and** the regenerated `index.html` and `sitemap.xml` together.

Common edits:

| Task | Where |
| --- | --- |
| Add or edit a job | `content/experience.json` (newest first; `start`/`end` are `YYYY-MM` for the `<time>` tags) |
| Add a project | `content/projects.json`: `featured` for products, `earlier` for smaller items |
| Change a project's status | The `status` of each `sections` entry: `implemented`, `in-development` or `planned` |
| Update skills | `content/skills.json` |
| Show a CV download button | Place a PDF in `assets/docs/`, set `links.cv` in `content/site.json` to its path, then rebuild |
| Change contact email or links | `content/site.json` |

## Deployment (GitHub Pages)

The site is a user site served from the repository root of the default branch (`main`): Settings > Pages > Deploy from a branch > `main` / `/ (root)`. There is no build step on GitHub's side because the generated `index.html` is committed. Merging to `main` publishes. Nothing in this repository deploys automatically.

## Design and implementation notes

- **Accessibility:** skip link, landmarks, one `h1`, ordered headings, visible focus styles, 44px touch targets, `aria-current` on the active nav item, an accessible mobile menu (`aria-expanded`, Escape to close), labelled form fields with a polite live status region. Checked with axe-core (WCAG 2.2 AA) in light and dark mode with no violations.
- **Motion:** only a subtle fade and rise on scroll and smooth anchor scrolling. Both are disabled under `prefers-reduced-motion`. Content is never hidden when JavaScript is off.
- **Theme:** automatic light and dark via `prefers-color-scheme`.
- **Privacy and speed:** system font stack, inline SVG icons, no analytics, no third-party scripts or fonts. The only third-party request is the contact form submission to Formspree.
- **Content Security Policy:** set with a `<meta>` tag (GitHub Pages cannot send headers). It forbids inline scripts and styles, so keep CSS in `assets/css` and JS in `assets/js`. `frame-ancestors` cannot be set from a meta tag and is therefore omitted.
- **Contact form:** posts to Formspree with `fetch`, includes a honeypot field, and falls back to a visible direct-email message on failure. Without JavaScript it submits as a normal form post.
- **SEO:** title, description, canonical URL, Open Graph and Twitter tags, `Person` JSON-LD, `robots.txt` and `sitemap.xml`.

## Verification

`node scripts/verify.mjs` checks that generated files are current, content JSON parses, ids are unique, all in-page anchors and local assets resolve, SEO tags and the OG image exist, external links use `https` with `rel="noopener"`, images have alt text, no inline scripts or styles exist, no placeholder text remains and no long dashes appear in content.
