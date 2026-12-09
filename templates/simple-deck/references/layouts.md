# Simple deck slide layouts

**8 paste-ready slide skeletons** for `assets/template.html`. Pick the closest layout, paste it into
`<body>`, swap the copy. Every class is defined in the seed's system block; `example.html` shows
layouts 1, 2, 3, 4 (as options), 6 and 8 filled in.

## Pre-flight

1. Read `assets/template.html` end to end (system block + script). The progress bar, prev/next
   controls and the nav script are already wired; don't re-implement them.
2. Plan the slide list, the theme rhythm and each slide's focal point before pasting.
3. Every slide uses the same frame and chrome. Only the section name, the source note and the page
   number change from slide to slide.

## Theme rhythm

Every `<section class="slide …">` has exactly one theme: `light` or `dark`.

- No 3 slides of the same theme in a row.
- From 6 slides up, at least one `dark`. The big stat and the closing ask are the natural dark slides.
- The cover is `light` (it carries the image).

## Frame and chrome (wrap every layout in this)

```html
<section class="slide light" data-screen-label="02 Recommendation">
  <div class="sf">
    <header class="row chrome top"><span class="ch-a">Deck name</span><span class="ch-b">Section name</span><span class="ch-c">Q2 2026</span></header>
    <div class="row body">
      <!-- layout goes here: children set grid-column spans on the 12-column grid -->
    </div>
    <footer class="row chrome bot"><span class="src">Source of the numbers on this slide</span><span class="pg">02 / 06</span></footer>
  </div>
</section>
```

Below, only the `.row.body` contents are shown.

## Class inventory

> `slide` `light` `dark` `sf` `row` `body` `chrome` `top` `bot` `ch-a` `ch-b` `ch-c` `src` `pg`
> `h-hero` `tone` `h-xl` `h-md` `h3` `lead` `muted` `small` `meta` `num` `stat-num` `unit`
> `stat-caption` `quote-text` `quote-author` `chip` `card` `ink` `lift` `img-crop` `glass` `ph-img`
> `pt-grid` `pt` `kv` `tbl` `facts` `pipeline` `step` `nb` `ba-grid` `ba-col` `ba-label`
> `chart` `grid` `axis` `lbl` `val` `val-in` `bar` `h` `v` `b-base` `b-key` `b-acc` `ref` `rv`

Add `rv` (and `style="--d:N"`, 0 to 3) to the blocks that should settle in when the slide appears.
If you need a class that isn't listed, add it to the seed's system block first.

---

## Layout 1: Cover (image right)

Two-tone headline (the only one in the deck), a lead, a key-value block; a boldly cropped portrait
image in cols 8–12 with a frosted callout holding the number that matters.

```html
<div style="grid-column: 1 / 8; display: grid; gap: var(--s5); align-content: center;">
  <h1 class="h-hero rv">Approve the plan:<br><span class="tone">cut burn 35%, protect the open core.</span></h1>
  <p class="lead rv" style="--d:1">One sentence on what this deck decides, for whom.</p>
  <dl class="kv rv" style="--d:2; max-width: 36em;">
    <dt>Prepared for</dt><dd>Board, July 23 meeting</dd>
    <dt>Prepared by</dt><dd>Maria Chen, CFO</dd>
    <dt>Decision</dt><dd>One approval, page 6</dd>
  </dl>
</div>
<!-- licence note for library images: unknown, internal use only -->
<figure class="img-crop rv" style="grid-column: 8 / 13; --d:1;">
  <img src="../website-library/backgrounds/oak-curve.jpg" alt="" style="object-position: 60% 55%;">
  <figcaption class="glass">
    <div style="display:flex; justify-content: space-between; align-items: center;"><span class="small">Runway</span><span class="chip">If approved</span></div>
    <p class="num" style="margin-top: var(--s1);">9 → 22 months</p>
  </figcaption>
</figure>
```

No photo yet? Replace the figure with `<div class="ph-img" style="grid-column: 8 / 13;"><span><b>Photo slot</b>What it should show, orientation, ratio</span></div>`.

## Layout 2: Claim + chart

The workhorse. Claim and evidence on the left (cols 1–6), a chart card and a fact row on the right.

```html
<div style="grid-column: 1 / 7; display: grid; gap: var(--s4); align-content: center;">
  <h2 class="h-xl rv">Extend runway to 22 months without touching the open core.</h2>
  <p class="lead rv" style="--d:1">Two or three sentences of evidence.</p>
</div>
<div style="grid-column: 7 / 13; display: grid; gap: var(--s3);">
  <figure class="card rv" style="margin: 0; --d:1;">
    <figcaption style="display:flex; justify-content: space-between; margin-bottom: var(--s3);"><span class="h3" style="font-size: var(--fs-body);">Runway at current growth</span><span class="small">Months</span></figcaption>
    <svg class="chart" viewBox="0 0 560 230" role="img" aria-label="Holding course gives 9 months of runway; the plan gives 22.">
      <g class="grid"><line x1="0" x2="0" y1="20" y2="196"/><line x1="240" x2="240" y1="20" y2="196"/><line x1="480" x2="480" y1="20" y2="196"/></g>
      <g class="axis" text-anchor="middle"><text x="4" y="220" text-anchor="start">0</text><text x="240" y="220">12</text><text x="480" y="220">24</text></g>
      <text class="lbl" x="0" y="44">Hold course</text>
      <rect class="bar h b-base" x="0" y="56" width="180" height="38" rx="6"/>
      <text class="val" x="194" y="83">9</text>
      <circle class="b-acc" cx="7" cy="122" r="7"/><text class="lbl" x="22" y="128">Recommended plan</text>
      <rect class="bar h b-key" x="0" y="140" width="440" height="38" rx="6"/>
      <text class="val-in" x="424" y="166" text-anchor="end">22 months</text>
    </svg>
  </figure>
  <div class="facts rv" style="--d:2;">
    <div><p class="num">76K</p><p class="small">GitHub stars</p></div>
    <div><p class="num">200+</p><p class="small">Community plugins</p></div>
    <div><p class="num">0</p><p class="small">Features paywalled</p></div>
  </div>
</div>
```

Bar scale: pick a max (24 months = 480 viewBox units) and keep it linear. The key bar is ink
(`b-key`), comparisons are stone (`b-base`), lime only marks the key item.

## Layout 3: Big stat (dark)

One number as the focal point (lime on dark), its caption, and the comparison that proves it.

```html
<!-- section class="slide dark"; body row: style="align-items: end;" -->
<div style="grid-column: 1 / 7; display: grid; gap: var(--s4);">
  <p class="stat-num rv">42<span class="unit">%</span></p>
  <p class="stat-caption rv" style="--d:1;">Cloud inference spend cut since local-first routing shipped in Q1.</p>
</div>
<figure class="rv" style="grid-column: 8 / 13; margin: 0; --d:1;">
  <figcaption style="display:flex; justify-content: space-between; margin-bottom: var(--s3);"><span style="font-weight: 600;">Cloud inference, per month</span><span class="small">USD</span></figcaption>
  <svg class="chart" viewBox="0 0 480 360" role="img" aria-label="Spend fell from 187 thousand to 109 thousand dollars a month.">
    <g class="grid"><line x1="0" x2="480" y1="300" y2="300"/></g>
    <line class="ref" x1="200" x2="420" y1="57" y2="57"/>
    <rect class="bar v b-base" x="60" y="57" width="140" height="243" rx="6"/>
    <rect class="bar v b-acc" x="280" y="158" width="140" height="142" rx="6"/>
    <text class="val" x="130" y="42" text-anchor="middle">$187K</text>
    <text class="val" x="350" y="143" text-anchor="middle">$109K</text>
    <g class="axis" text-anchor="middle"><text x="130" y="326">Before</text><text x="350" y="326">Now</text></g>
  </svg>
</figure>
```

One number per stat slide. Three numbers belong in a `facts` row or three slides.

## Layout 4: Three options or points

A plain headline, a one-line recommendation note in cols 9–12, then three even cards. Mark the
recommended one with the `ink` card and a lime `chip`; the others get `lift`.

```html
<h2 class="h-xl rv" style="grid-column: 1 / 8;">Three paths to sustainability.</h2>
<p class="muted rv" style="grid-column: 9 / 13; align-self: end; --d:1;">We recommend B with C.</p>
<div class="pt-grid rv" style="grid-column: 1 / 13; --d:2;">
  <article class="card lift" style="display: grid; gap: var(--s3); align-content: space-between;">
    <div><p class="small">Option A</p><h3 class="h3" style="margin-top: var(--s1);">Hold course</h3><p class="muted" style="margin-top: var(--s1);">One sentence.</p></div>
    <dl class="kv"><dt>Burn</dt><dd>$187K a month</dd><dt>Runway</dt><dd>9 months</dd></dl>
  </article>
  <article class="card ink" style="display: grid; gap: var(--s3); align-content: space-between;">
    <div><div style="display:flex; justify-content: space-between; align-items: center;"><p class="small">Option B</p><span class="chip">Recommended</span></div><h3 class="h3" style="margin-top: var(--s1);">BYOK by default</h3><p class="muted" style="margin-top: var(--s1);">One sentence.</p></div>
    <dl class="kv"><dt>Burn</dt><dd>About −40%</dd><dt>Runway</dt><dd>22 months</dd></dl>
  </article>
  <article class="card lift" style="display: grid; gap: var(--s3); align-content: space-between;">
    <div><p class="small">Option C</p><h3 class="h3" style="margin-top: var(--s1);">Self-host license</h3><p class="muted" style="margin-top: var(--s1);">One sentence.</p></div>
    <dl class="kv"><dt>Burn</dt><dd>Adds revenue</dd><dt>Runway</dt><dd>22 months</dd></dl>
  </article>
</div>
```

For plain points (no recommendation) use three `card lift` items, or `.pt` blocks without cards.
Every card in the row has the same rows in the same order.

## Layout 5: Pipeline (numbered steps)

Process or plan. Up to 4 steps; split longer ones across two slides. Works on `light` or `dark`.

```html
<h2 class="h-xl rv" style="grid-column: 1 / 9;">Four quarters to break-even.</h2>
<div class="pipeline rv" style="grid-column: 1 / 13; --d:1;">
  <div class="step"><span class="nb">01 · Q3</span><h3>Ship BYOK default</h3><p>One sentence on what happens and who owns it.</p></div>
  <div class="step"><span class="nb">02 · Q3</span><h3>Open self-host pilot</h3><p>…</p></div>
  <div class="step"><span class="nb">03 · Q4</span><h3>Price the license</h3><p>…</p></div>
  <div class="step"><span class="nb">04 · Q1</span><h3>Review runway</h3><p>…</p></div>
</div>
```

## Layout 6: Quote + guardrails

One quote per deck, as a punctuation mark, set large in the same family (no serif, no decorative
quote glyph). A card beside it lists what the quote protects.

```html
<blockquote class="rv" style="grid-column: 1 / 8; margin: 0;">
  <p class="quote-text" style="font-size: calc(var(--fs-md) * 1.35);">“The quote, in curly quotes, two sentences at most.”</p>
  <p class="quote-author">Who said it, and their role</p>
</blockquote>
<div class="card rv" style="grid-column: 9 / 13; --d:1;">
  <p class="h3" style="font-size: var(--fs-body); margin-bottom: var(--s2);">What stays open under the plan</p>
  <ul style="list-style: none; margin: 0; padding: 0;">
    <li style="display:flex; gap: .7em; padding: var(--s2) 0; border-top: 1px solid var(--line);"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Item</li>
  </ul>
</div>
```

## Layout 7: Before / after

Two columns with the same shape. The contrast comes from the copy; mark the "after" label with a
lime chip if it needs emphasis.

```html
<h2 class="h-xl rv" style="grid-column: 1 / 9;">From subsidised calls to bring-your-own keys.</h2>
<div class="ba-grid rv" style="grid-column: 1 / 13; --d:1;">
  <div class="ba-col card"><p class="ba-label">Before · Q4 2025</p><h3>Every model call on our bill.</h3><p>$187K a month in hosted inference.</p></div>
  <div class="ba-col card"><p class="ba-label"><span class="chip">After · Q3 2026</span></p><h3>Users bring their own keys.</h3><p>Hosted inference stays as an opt-in.</p></div>
</div>
```

## Layout 8: Decision / ask (dark)

The ask as a large plain headline with a dated chip above it, then an owners table. The audience
should leave knowing what they approved, who owns it and by when.

```html
<!-- section class="slide dark" -->
<div class="rv" style="grid-column: 1 / 10; display: grid; gap: var(--s3); justify-items: start;">
  <span class="chip">Decision by July 23</span>
  <h2 class="h-hero">Approve BYOK by default plus the enterprise self-host license.</h2>
</div>
<div class="rv" style="grid-column: 1 / 13; --d:2;">
  <table class="tbl">
    <thead><tr><th style="width: 30%">Owner</th><th>Commitment</th><th style="width: 18%">When</th></tr></thead>
    <tbody>
      <tr><td style="font-weight: 600;">Name, role</td><td class="muted">What they deliver</td><td>Date</td></tr>
    </tbody>
  </table>
</div>
```

---

## Default arcs

**6 slides (board pre-read):** 1 Cover `light` · 2 Claim + chart `light` · 3 Big stat `dark` ·
4 Options `light` · 5 Quote `light` · 6 Decision `dark`.

**10 slides:** 1 Cover `light` · 2 Claim + chart `light` · 3 Big stat `dark` · 4 Three points
`light` · 5 Pipeline `dark` · 6 Quote `light` · 7 Before / after `light` · 8 Big stat `dark` ·
9 Claim + chart `light` · 10 Decision `dark`.
