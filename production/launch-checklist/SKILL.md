---
name: launch-checklist
description: "The ordered pass a website goes through between 'the design is done' and 'it is live', with the skill and script for each step. Use when preparing a site or template for launch or handover, when asked what is left, or to see the whole stack (design, tokens, framework, accessibility, performance, SEO, legal, hosting) in one place. Includes a script that runs the SEO, accessibility and performance checks together."
---

# Launch checklist

Vibe-coded sites usually stop when the page looks right. A professional launch adds about
a dozen checks that nobody sees until they fail. Work through them in this order: later
steps assume earlier ones are done.

Automated part, on built pages or a staging URL:

```bash
node scripts/prelaunch.mjs dist/index.html dist/contact/index.html   # or https://staging…/
```

It runs the SEO, accessibility and performance scripts from the other `production/`
skills and summarises them. Everything marked **manual** below needs a person, or an agent
driving a real browser.

## 1. Design is final

- [ ] Built and critiqued with `core-design/unslop` (or the driver chosen for the project);
      render-and-critique loop done at 390, 820 and 1440 px.
- [ ] Every state exists: hover, focus, active, disabled, loading, empty, error, success.
- [ ] Sample content from templates is gone: names, prices, reviews, addresses, photos.
      Search the build for the template's sample brand name.

## 2. System and structure

- [ ] Stack chosen and versions checked: `production/project-scaffold`, `production/stack-currency`.
- [ ] Colours, spacing, radii and type come from tokens; no stray hard-coded values:
      `production/design-tokens`.
- [ ] Modern CSS and HTML features are used only at a safe Baseline status, with fallbacks:
      `production/web-platform`.

## 3. Content and forms (manual)

- [ ] Copy proofread; every link works (run a link checker on the built site).
- [ ] Every form: labels, validation messages in plain words, `autocomplete` attributes,
      spam protection that isn't a puzzle, a success state, and a real destination for the
      data (test a submission end to end).
- [ ] 404 page exists and helps; error pages don't leak stack traces.

## 4. Accessibility

- [ ] `production/a11y-testing`: scan clean of serious and critical issues.
- [ ] **Manual:** keyboard and screen-reader pass (`references/manual-pass.md` in that skill).

## 5. Performance

- [ ] `production/web-performance`: lab LCP ≤ 2.5 s and CLS ≤ 0.1 on the mobile profile;
      images in AVIF/WebP with dimensions; fonts subset and preloaded once.
- [ ] Third-party scripts listed, each with a reason, each loaded late.

## 6. Search and sharing

- [ ] `production/seo-metadata`: titles, descriptions, canonicals, Open Graph image, icons,
      JSON-LD, `robots.txt`, `sitemap.xml`.
- [ ] **Manual:** paste the URL into a chat app and a social post composer; the preview shows
      the right image and text.
- [ ] Staging is `noindex` (or password-protected); production is not.

## 7. Privacy, legal and trust (manual; not legal advice)

- [ ] Privacy policy that matches what the site actually collects; imprint/legal notice where
      required (Germany, Austria and others).
- [ ] Cookie consent only if you set non-essential cookies or trackers; in the EU and UK,
      consent comes *before* they load, with a reject option as easy as accept.
- [ ] Analytics chosen with the consent model in mind (cookieless analytics avoid the banner
      in many cases; check the jurisdiction).
- [ ] Accessibility statement if the EAA applies (`production/a11y-testing`).
- [ ] HTTPS everywhere; security headers (`Content-Security-Policy`, `Strict-Transport-Security`,
      `X-Content-Type-Options`, `Referrer-Policy`) set at the host.

## 8. Hosting and operations

- [ ] Domain, DNS and redirects: one canonical host (`www` or not), http → https, old URLs
      301 to new ones when replacing a site.
- [ ] Environment variables set in the host, none in the repo; preview deployments for
      every branch if the host supports them.
- [ ] Error monitoring and uptime checks on; someone receives the alerts.
- [ ] Field performance measurement on (`production/web-performance/references/field-data.md`).
- [ ] Sitemap submitted in Google Search Console and Bing Webmaster Tools.

## 9. After launch (first week)

- [ ] Search Console: pages indexed, no coverage errors, Core Web Vitals report once data exists.
- [ ] Real-device check on an older iPhone and a mid-range Android.
- [ ] Forms still deliver; analytics events arrive; no spike in errors.

## The stack map

Every layer of a production website, and where this library covers it. The hub's
library page shows the same map.

| Layer | Covered by | Status |
|---|---|---|
| Brief and direction | `core-design/reference-design-contract`, `workflow/research-decision-room`, `core-design/unslop` | covered |
| Visual design and critique | `core-design/unslop`, `impeccable`, `critique`, `web-design-guidelines`, `charles/*` | covered |
| Design system and tokens | `production/design-tokens`, `design-systems/*` | covered |
| Motion | `motion/*`, `unslop` motion library | covered |
| Framework and project setup | `production/project-scaffold`, `production/stack-currency` | covered |
| Native HTML and CSS | `production/web-platform` | covered |
| Components | `engineering/component-kit`, `artifacts/artifacts-builder` | partial: advice, no finished kit |
| Accessibility | `production/a11y-testing` | covered |
| Performance | `production/web-performance` | covered |
| SEO and sharing | `production/seo-metadata` | covered |
| Forms, validation, data states | `engineering/forms-and-states`, `templates/login-flow`, `contact-widget` | covered |
| Testing (visual regression, end to end) | `engineering/testing`, aria snapshots in `a11y-testing`, frame tools in `charles/charles-polish` | covered |
| Content management, i18n | `engineering/content-and-languages`, RTL/CJK rules in `unslop` | partial: the CMS part is advice only |
| Backend: auth, database, payments, email | `engineering/` (start with `system-design` and `tested-backend`) | covered; passkeys and two-step sign-in are advice only |
| Hosting, analytics, privacy | `engineering/hosting-and-operations`, this checklist, sections 7-8 | partial: backups are tested, the rest is advice |
