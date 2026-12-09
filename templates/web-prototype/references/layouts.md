# Web prototype layouts

**9 paste-ready section skeletons.** Drop into `<main id="content">` of `assets/template.html`. Don't write sections from scratch — pick the closest layout, paste, swap copy.

## Pre-flight (do this once before pasting anything)

1. **Read `assets/template.html`** through the end of the `<style>` block. Every class used below must exist there. If one is missing, add it to `<style>` rather than inlining it on each section.
2. **Pick a section list before writing copy.** Default rhythms:
   - **Landing**: 1 image hero → 9 about → 3 feature cards → 4 stats OR 5 quote → 6 dark CTA band → footer
   - **Marketing / editorial**: 1 image hero → 7 log-list → 2 split → 6 dark CTA band
   - **Pricing / docs**: 1b centred hero → 8 table → 6 dark CTA band
3. **One accent per screen, used at most twice.** The eyebrow dots already use it; buttons are ink, not accent.
4. **Every section opens the same way:** one `.eyebrow` dot label (sentence case), then a plain heading. Two-tone (`.tone`) only in the hero `h1`. One font family throughout.

## Class inventory (must exist in `template.html`)

> `section` `container` `hero` `hero-center` `hero-split` `hero-cta` `eyebrow` `lead` `h1` `h2` `h3` `meta` `num` `btn` `btn-primary` `btn-secondary` `btn-ghost` `btn-arrow` `chip` `card` `card-dark` `card-flat` `card-rule` `inset` `feature` `feature-mark` `stat` `stat-num` `stat-label` `stat-unit` `quote` `quote-mark` `quote-author` `pill` `tag` `field` `input` `textarea` `ds-table` `num-col` `ph-img` `square` `portrait` `wide` `rule` `rule-strong` `hero-frame` `hero-media` `hero-copy` `hero-callout` `glass` `tone` `band-dark` `sec-head` `on-dark` `hint` `error` `grid-2` `grid-3` `grid-4` `grid-2-1` `grid-1-2` `row` `row-between` `stack` `log-row` `pull` `topnav` `pagefoot`

If you reach for a class not on this list, define it in `<style>` first or use `style="…"` inline. Never invent a global class on a `<section>` that isn't backed by CSS.

---

## Layout 1 — Hero, image-led (default for landings)

One large rounded image frame. Copy sits in the image's clear area (`grid-column: 2` by default; move it to column 1 when the image's text zone is on the left). One frosted callout holds a real component, spec or sourced stat, or is deleted. Image: the user's photo first, else a background from `templates/website-library/backgrounds/` (check `index.json` for text zone, ink and focal point).

```html
<section class="section hero" data-od-id="hero">
  <div class="hero-frame">
    <img class="hero-media" src="img/hero.jpg" alt="" aria-hidden="true" width="1200" height="900" fetchpriority="high">
    <div class="hero-copy">
      <p class="eyebrow">Who it is for</p>
      <h1>First phrase in ink, <span class="tone">the rest in grey.</span></h1>
      <p class="lead">One concrete-value subhead: what changes for the reader.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="#">Primary action<span class="chip"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
        <a class="btn btn-secondary" href="#">Secondary</a>
      </div>
    </div>
    <div class="hero-callout glass">
      <p class="meta" style="margin:0">Callout label</p>
      <p style="margin:4px 0 0;font-weight:600">A real component, spec or sourced stat.</p>
    </div>
  </div>
</section>
```

## Layout 1b — Hero, centred (inner pages only: pricing, docs)

```html
<section class="section" data-od-id="hero">
  <div class="container hero-center">
    <p class="eyebrow">Pricing</p>
    <h1>One sharp sentence about this page.</h1>
    <p class="lead">One subhead sentence.</p>
  </div>
</section>
```

## Layout 2 — Split (text + image card)

Use for a detail section or a secondary page hero. The right half is a real image or a labelled `ph-img` slot sized for it.

```html
<section class="section" data-od-id="split">
  <div class="container hero-split">
    <div>
      <p class="eyebrow">Role</p>
      <h2>Headline that names the change.</h2>
      <p class="lead" style="margin-top: 20px;">A short subhead: concrete, not corporate. Two sentences max.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="#">Primary action<span class="chip"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
        <a class="btn btn-ghost btn-arrow" href="#">Read the story</a>
      </div>
    </div>
    <div class="ph-img wide" role="img" aria-label="Photo slot">Photo: what it shows, 16:9</div>
  </div>
</section>
```

## Layout 3 — Feature cards (even grid)

Three cards of one size. Each shows the real thing in an `.inset` (a working control, a sample of the output, a labelled screenshot slot) rather than an icon plus vague copy. At most one `card-dark`.

```html
<section class="section" data-od-id="features">
  <div class="container">
    <div class="sec-head">
      <div><p class="eyebrow">Features</p><h2>What you notice in the first week</h2></div>
      <p>One line framing the cards.</p>
    </div>
    <div class="grid-3">
      <article class="card feature">
        <h3>Specific feature one</h3>
        <p>Two sentences that name the user value, not the technology.</p>
        <div class="inset">The real component, with sample data marked as such.</div>
      </article>
      <article class="card feature">
        <div class="feature-mark"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg></div>
        <h3>Specific feature two</h3>
        <p>Two sentences that name the user value.</p>
      </article>
      <article class="card card-dark feature on-dark">
        <h3>The one dark card</h3>
        <p>Price, guarantee or the strongest single fact.</p>
      </article>
    </div>
  </div>
</section>
```

## Layout 4 — Stat row (data billboard)

Use when there are real numbers. Three stats max — four feels like a brochure. **Don't invent metrics.** If you don't have a number, use a different layout.

```html
<section class="section" data-od-id="stats">
  <div class="container">
    <p class="eyebrow" style="margin-bottom: 40px;">By the numbers, 2026</p>
    <div class="grid-3">
      <div class="card stat">
        <div class="stat-num num">38<span class="stat-unit">×</span></div>
        <p class="stat-label">less data moved over the wire vs. naive sync, on real customer workloads.</p>
      </div>
      <div class="card stat">
        <div class="stat-num num">3,184</div>
        <p class="stat-label">paying teams, including 14 of the YC W26 batch.</p>
      </div>
      <div class="card stat">
        <div class="stat-num num">$0.04<span class="stat-unit">/GB</span></div>
        <p class="stat-label">average egress saved — typical $1,800/mo bill drops to $200.</p>
      </div>
    </div>
  </div>
</section>
```

## Layout 5 — Pull quote (testimonial)

A single decisive quote with attribution. Use sparingly — one per page, never two in a row.

```html
<section class="section" data-od-id="quote">
  <div class="container" style="max-width: 800px;">
    <p class="eyebrow">Customers</p>
    <blockquote class="quote">Filebase pays for itself in the first month. We were going to hire a dedicated DevOps person to babysit our sync — instead we just switched.</blockquote>
    <p class="quote-author">Mira Hassan, CTO at Northwind Studios</p>
  </div>
</section>
```

## Layout 6 — Dark CTA band (closing)

End the page on one decisive ask in a near-black rounded band. One primary button.

```html
<section class="section" data-od-id="cta-band" style="padding-top:0">
  <div class="container">
    <div class="band-dark on-dark">
      <div>
        <p class="eyebrow">Get started</p>
        <h2>Stop measuring meetings. Start measuring focus.</h2>
        <p class="lead">Free for solo. $4/mo per teammate after that.</p>
      </div>
      <a class="btn btn-primary" href="#">Start free<span class="chip"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
    </div>
  </div>
</section>
```

## Layout 7 — Log list (changelog / blog index / posts)

Editorial layout for a list of dated entries. Date on the left, title + dek in the middle, optional pull stat on the right. Borders on top, never around — boxes feel like a brochure.

```html
<section class="section" data-od-id="log">
  <div class="container">
    <div class="row-between" style="margin-bottom: 32px;">
      <h2>Recent changes</h2>
      <a class="btn btn-ghost btn-arrow" href="#">View all</a>
    </div>
    <div>
      <article class="log-row">
        <span class="meta">Apr 27, 2026</span>
        <div>
          <h3>Sync engine v3 — half the wire bytes</h3>
          <p style="margin: 4px 0 0; color: var(--muted); font-size: 14px;">A new content-defined chunker that produces 38× fewer post-edit changes on Final Cut projects.</p>
        </div>
        <span class="pull meta">Engineering</span>
      </article>
      <article class="log-row">
        <span class="meta">Apr 19, 2026</span>
        <div>
          <h3>Per-folder bandwidth budgets</h3>
          <p style="margin: 4px 0 0; color: var(--muted); font-size: 14px;">Cap how much a single project can pull each month — useful for archive folders.</p>
        </div>
        <span class="pull meta">Product</span>
      </article>
      <article class="log-row">
        <span class="meta">Apr 04, 2026</span>
        <div>
          <h3>S3 + R2 dual-region replication</h3>
          <p style="margin: 4px 0 0; color: var(--muted); font-size: 14px;">Two providers, automatic failover. Enterprise tier only for now.</p>
        </div>
        <span class="pull meta">Infra</span>
      </article>
    </div>
  </div>
</section>
```

## Layout 8 — Comparison table (pricing, plan matrix, before/after)

Hairline rows on a white card, tabular numerics, one column highlighted via an accent border. Don't put the whole row in surface-color — that screams "table".

```html
<section class="section" data-od-id="pricing">
  <div class="container">
    <div style="text-align: center; max-width: 36ch; margin: 0 auto 56px;">
      <p class="eyebrow">Pricing</p>
      <h2>One row of features. Three lines of pricing.</h2>
    </div>
    <table class="ds-table">
      <thead>
        <tr>
          <th>Feature</th>
          <th class="num-col">Solo</th>
          <th class="num-col">Team</th>
          <th class="num-col">Enterprise</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Sync engine v3</td><td class="num-col">✓</td><td class="num-col">✓</td><td class="num-col">✓</td></tr>
        <tr><td>Per-folder budgets</td><td class="num-col">—</td><td class="num-col">✓</td><td class="num-col">✓</td></tr>
        <tr><td>SAML / SCIM</td><td class="num-col">—</td><td class="num-col">—</td><td class="num-col">✓</td></tr>
        <tr><td>Dedicated infra</td><td class="num-col">—</td><td class="num-col">—</td><td class="num-col">✓</td></tr>
        <tr style="border-top: 1px solid var(--fg);">
          <td><strong>Monthly</strong></td>
          <td class="num-col"><strong>$0</strong></td>
          <td class="num-col"><strong>$4 / seat</strong></td>
          <td class="num-col"><strong>Talk to us</strong></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

---

## Layout 9 — About statement

A plain statement heading with a supporting paragraph, bottom-aligned.

```html
<section class="section" data-od-id="about">
  <div class="container grid-2-1" style="align-items:end">
    <div>
      <p class="eyebrow">About</p>
      <h2>One plain statement of what this is and why it exists.</h2>
    </div>
    <p class="lead">Two sentences of proof or detail that back the statement up.</p>
  </div>
</section>
```

---

## Section rhythm — when in doubt

For a landing (the seed's default):
1. Image hero (Layout 1)
2. About statement (Layout 9)
3. Feature cards (Layout 3)
4. Stats *or* quote (Layout 4 or 5)
5. Dark CTA band (Layout 6) + footer

For a docs/marketing index:
1. Centred hero (Layout 1b)
2. Log list (Layout 7)
3. Dark CTA band (Layout 6)

Two stat rows in a row, two quote blocks in a row, two feature grids in a row: all visual fatigue. Alternate light sections with the dark band.
