# Prime Reach Publishers Website

Static HTML marketing website for **Prime Reach Publishers**, a book services
company offering ghostwriting, editing, publishing support, and book marketing.

## Tech stack

- Hand-maintained HTML5 pages (no static site generator)
- Bootstrap CSS/JS (bundled) + jQuery 3.6.0 + theme plugins (Slick, Magnific
  Popup, Nice Select, Isotope, imagesLoaded, AOS, Appear)
- Sass sources under [`assets/sass/`](assets/sass/), compiled to
  [`assets/css/style.css`](assets/css/style.css)
- Page-specific overrides live in
  [`assets/css/custom.css`](assets/css/custom.css)
- Build: `npm run build` compiles and minifies Sass (see `package.json`)

## Hosting

Designed for **Apache** shared hosting. The following modules are required:

- `mod_rewrite`
- `mod_headers`
- `mod_deflate`
- `mod_expires`

The [`.htaccess`](.htaccess) file contains:

- HTTPS enforcement (301)
- www → non-www canonicalization (301)
- Index URL canonicalization (`/index.html` → `/`)
- 302 temporary redirects for not-yet-live pages:
  - `blog`, `blog.html`, `blog/*` → `/coming-soon`
  - `services/publishing`, `services/marketing`, `services/book-publishing` → `/coming-soon`
- Clean-URL rewrites (`/about-us` → `about-us.html`)
- Trailing-slash removal for `.html`-backed pages
- Security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options,
  Referrer-Policy, Permissions-Policy)
- CSP allows: self, Google Ads/GTM/GA, Web3Forms, hCaptcha, YouTube
- Compression (gzip/deflate) and caching rules
- Blocks direct access to dotfiles and sensitive extensions

> If deployment ever moves to Cloudflare Pages / Netlify / Vercel / S3, every
> rule in `.htaccess` has to be ported to that platform's native config
> (`_redirects`, `netlify.toml`, `_headers`, etc.).

## Forms

All public forms submit to [Web3Forms](https://web3forms.com/).

- Hero consultation form — [`index.html`](index.html)
- Contact form — [`contact-us.html`](contact-us.html)
- Newsletter — footer of every main page
- Honeypot field (`botcheck`) included on every form
- hCaptcha widget (`<div class="h-captcha" data-captcha="true"></div>`)
  rendered via Web3Forms' `client/script.js` — enabled on all forms
- On success, users are redirected to [`/thank-you.html`](thank-you.html)
  (noindex, simple confirmation page)

### Required Web3Forms dashboard settings before launch

For each access key used by this site (hero, contact, newsletter):

- [ ] Enable **hCaptcha** as the spam-protection option
- [ ] Configure the **allowed-domain** list to include `primereachpublishers.com`
      (and any staging subdomain)
- [ ] Review the dashboard's **spam rules**

## Structure

```text
/                              Static pages (index, about-us, services,
                               contact-us, privacy-policy, terms-and-conditions,
                               coming-soon, thank-you)
/services/                     Service-detail pages (ghostwriting, editing)
/assets/css/                   Stylesheets (minified libs + style.css + custom.css)
/assets/js/                    JavaScript (libs + script.js)
/assets/sass/                  Sass sources for style.css
/assets/images/                Site imagery (logos, hero, books, icons, etc.)
/assets/fonts/                 Icon fonts (Font Awesome 5)
/.htaccess                     Apache config
/robots.txt                    Crawler directives
/sitemap.xml                   XML sitemap
/package.json                  Build scripts (Sass compilation)
```

## Local development

The site is pure static HTML, so any static file server will work. The
`.htaccess` rewrites will only apply when served through Apache.

**Quickest preview (no rewrites):**

```bash
# Python 3
python -m http.server 8080
```

**Full-fidelity preview (with rewrites):** run XAMPP / Laragon / Docker
`httpd:2.4` and point the document root at the repo.

## Editing CSS

- Global theme styles: edit the corresponding file in
  [`assets/sass/`](assets/sass/), then recompile:
  ```bash
  npm run build          # one-time compile + minify
  npm run sass:watch     # auto-recompile on save
  ```
- Page-specific overrides (e.g. the home book-marquee): edit
  [`assets/css/custom.css`](assets/css/custom.css) directly

## Deployment checklist

- [ ] Upload all files to the Apache web root
- [ ] Confirm `.htaccess` is active (test a clean URL like `/about-us`)
- [ ] Test the three form flows end-to-end:
      hero consultation, contact form, newsletter
- [ ] Confirm hCaptcha renders and challenges submissions
- [ ] Confirm `/thank-you.html` is reached on successful submit
- [ ] Confirm `/sitemap.xml` and `/robots.txt` are reachable
- [ ] Verify `https://` is enforced (HSTS may take one visit to activate)
- [ ] Verify www redirects to non-www
- [ ] Verify CSP does not block any expected resource
      (check the browser console on every page)
- [ ] Create the Open Graph image at `assets/images/og-image.jpg` (1200×630 px)
- [ ] Add all image assets to `assets/images/` (logos, hero, books, etc.)
- [ ] Implement a cookie consent banner before enabling Google Ads tracking

## Known pending decisions

Tracked in the audit; still waiting on the business:

- **Font Awesome Pro license** — if unlicensed, swap `fal fa-check` →
  `fas fa-check` and delete `assets/fonts/fa-duotone-900.svg` +
  `assets/fonts/fa-light-300.svg`
- **Google Maps address** — 128 City Road, London EC1V 2NX is not yet
  confirmed; the iframe in [`contact-us.html`](contact-us.html) is
  commented out until verified
- **Image assets** — all HTML references paths under `assets/images/`
  but the actual image files need to be added to the repo
- **Open Graph image** — `assets/images/og-image.jpg` (1200×630 px)
  is referenced in meta tags but not yet created
- **Cookie consent** — Google Ads gtag fires on load without consent;
  add a consent manager (Cookiebot / Klaro / Osano) before launch
  (UK GDPR + PECR compliance)
- **Legal pages** — privacy policy and terms pages contain a
  "Section 16: Important Note" disclaimer about being templates;
  get legal review before launch
