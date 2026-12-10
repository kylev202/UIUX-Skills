# Style board, December 2026: app navigation and framed web layouts

Kyle collected 20 references in December 2026: ten mobile bottom-navigation studies and ten web pages and app dashboards. This file records what they share, so builds can use the language on purpose. Motion for every pattern here is in `motion.md`, and working code is in `components/effects/` (`tab-bars.html`, `fab-and-menus.html`, `notch-frame.html`).

Kyle's standing corrections still win over anything below: one font family per site, a two-tone headline only in the hero, no random bold or italic, even grids, every section opens with a dot label and then the heading. Where a reference breaks one of those (staggered product cards, mixed serif and grotesk), learn the move, then apply it inside the rules.

The references use real celebrities, film and TV artwork and brand logos. Take the layout, the component shapes and the motion. Never reuse their imagery, characters, names or logos; use labelled photo slots or the user's own photos.

## Part 1: bottom navigation (mobile apps and mobile web)

### Shared anatomy
- **A floating capsule, not a docked strip.** The bar sits 12–24px above the bottom edge with margin on both sides, a radius of half its height (pill) or 28–36px (rounded slab), and a soft, wide shadow. Several sit on a second, larger rounded "tray" or halo (cinema, social): an 8–12px ring of the background colour lifted slightly, which makes the bar read as an object.
- **Height 64–88px, targets 52px or more.** Icons 24–28px. Labels 12–14px, sentence case.
- **Active state carries at least two signals:** filled icon plus darker label (cinema, social, productivity), a filled pill behind the icon (paper set, wellness, planner), or an icon that moves (bulge, notch, bubble). Never colour alone.
- **Inactive icons are outline or mid-grey filled;** the active one is filled solid in ink or white.
- **One accent at most:** a red count badge (cinema), an orange glow (lifestyle), a blue gradient (AI), sage (paper set). Everything else is neutral.
- **Labels go when the icons are obvious.** Wellness, AI and finance drop labels; then the active item must show its name (expanding label) or the icons must be unmistakable.

### Variants seen, and when each fits
| # | Pattern | Seen in | Fits | Code |
|---|---|---|---|---|
| 1 | Filled icons, active white, count badge | Cinema (dark) | Media, ticketing, anything with unread counts | `tab-bars.html` #7 |
| 2 | Centre create button, round, raised, black | Social | Apps whose main job is making a post | `fab-and-menus.html` #1 |
| 3 | Three-item pill with a glowing gradient centre shortcut | AI assistant | One headline feature (assistant, scan, record) | `fab-and-menus.html` #5 |
| 4 | Active item becomes a labelled pill; FAB beside the bar | Wellness | Icon-only bars that still need one visible label | `tab-bars.html` #2 |
| 5 | Split bar: nav pill + separate pill with bell and avatar | Fitness | Apps where profile and alerts are frequent | `tab-bars.html` #2 (left part), `fab-and-menus.html` |
| 6 | Top indicator line over the active item | Productivity | Quiet tools, many tabs, work context | `tab-bars.html` #5 |
| 7 | Icon-only dark glass bar with an overflow button that opens a panel | Finance | Many tools, few used often | `fab-and-menus.html` #3 |
| 8 | Wide orange glow FAB pill in the middle | Lifestyle | Logging and streaks | `fab-and-menus.html` #2 |
| 9 | "Today" chip + round icons + big white + pill | Daily planner | Capture-first apps; the + becomes a field | `fab-and-menus.html` #4 |
| 10 | Paper set: sliding pill, liquid bulge, floating notch, icon fill, expanding label, bubble float | Paper UI study | Calm, tactile, crafted brands | `tab-bars.html` #1, #3, #4, #5, #6 |

### Surfaces and colour moods
- **Dark**: near-black bar (#000 to #1c1c1c) on a dark gradient, grey icons (#5b5b5b), white active. Cinema, finance, planner.
- **Light frosted**: white or 55–80% white with blur over a pale gradient (sky blue, blush, warm grey). Social, productivity, lifestyle, AI.
- **Paper**: warm off-white (#fbfaf6) with an inner top highlight and a soft brown-tinted shadow, sage active (#b9cdb1, ink #4d5b47). The skeuomorphic one; looks pressed out of card stock.
- **Backgrounds** are soft two- or three-stop gradients with one warm corner (peach, terracotta, rose) against a cool or dark field.

### Rules for using them on the web
- Use a bottom bar only on mobile widths (under about 760px) and only for app-like products with 3–5 top-level destinations. On desktop the same items become a top pill nav (`layout.md`, navigation) or a side rail.
- Respect the safe area: `padding-bottom: max(16px, env(safe-area-inset-bottom))` with `viewport-fit=cover`.
- Real `<button>`s or links with `aria-current="page"`, visible labels or `aria-label`s.

## Part 2: framed web pages and dashboards

### The frame
> **Kyle's rule (Dec 2026): websites don't use the outer frame.** The references below inset the page or hero in a rounded container; for real websites Kyle wants sections edge to edge (no gutter around the page, hero or colour bands, square outer corners). Use the frame, notches and cut-outs only inside the page (a card, a search tab, a product podium) or for a one-screen poster or app mock-up when asked.

- **The whole page, or the hero, sits in one big rounded container** (28–40px radius) on a background that is a blurred, darkened or tinted copy of the hero image, or a strong flat colour (burger red, sky blue, olive green). A 10–16px white or paper gutter often runs around the inner photo.
- **Inverted-corner notches** cut the frame where nav, a logo, socials, a CTA, category pills or stats sit. The tab is the paper colour, its inner corner is rounded, and two concave fillets join it smoothly to the frame. Seen in nearly every web reference (burger, FORME, Formo, Zumit, Olive & Oven, interiors, Japan, Lumora). CSS technique and motion: `notch-frame.html`.
- **Cut-outs on the frame's side edges** hold round prev / next buttons (Formo). A centred notch at the top holds the logo (Formo, Olive & Oven).
- **A round arrow button in a notch at a card's corner** (FORME product cards, interior project cards).

### Composition
- **Hero subject overlaps a giant word.** Display type set huge (condensed or wide grotesk, often uppercase in the references) across the hero, with the cut-out subject in front: burger in hand, cyclist, plates of food. Use one font family: get the display voice from a width or weight of the same family.
- **Floating callouts** joined to the subject with a curved or straight line (burger price, sofa price "The Forma Sofa $2,490").
- **Bento dashboards** for media apps (streaming, music): a slim icon rail on the left, one wide feature card, a browse list card, and a row of equal cards ("Continue watching", "Top pick", "Now playing") with progress bars, toggles and transport controls. Cards 20–28px radius, dark imagery, white controls.
- **Glass info panels** over photos for a description and a CTA (Japan "Experience Japan", Lumora).
- **Stat pills** in a bottom notch (Japan: 6,800+ islands, 2,000+ years).
- **Vertical slide progress** "01 — 04" on the right edge of a hero (Japan).
- **Rotating circular text badge** around an arrow ("View our work", "Feel the difference in 7 days"): one per page, as a secondary CTA.
- **Category chips in notches** above the hero (FORME "Living / Bedroom / Dining", Lumora).
- **Stickers and tilted cards** (burger "Made for cravings", Olive & Oven "Our little promise"): one per page, rotated 4–8°, to add play.
- **Marquee strip** along the bottom of a food hero.

### What to adapt rather than copy
- **Staggered, random-height product rows** (FORME, Zumit): keep the notch-and-arrow card, but align the grid. Kyle prefers even rows.
- **Uppercase condensed headlines everywhere**: fine for a food or sport brand's hero; keep section headings in sentence case.
- **Two typefaces** (Olive & Oven script subtitle, FORME serif headline): replace with weight and width contrast inside one family.
- **Tiny low-contrast body text** in several references: keep body at 15–17px with AA contrast.

## Backgrounds
Kyle's matching background images (grain gradients, podiums, soft-light interiors, abstract forms) are in `templates/website-library/backgrounds/`, each with its text zone, ink, scrim and podium position in `index.json`.

## Checklist when using this board
- [ ] Websites run edge to edge (no outer frame); notches only inside the page, holding real controls, fillets drawn cleanly at every breakpoint.
- [ ] Imagery leads: a real subject (or labelled slot) in the hero, overlapping the type where the brand allows.
- [ ] Bottom bar only on mobile, one variant, two active signals, safe area respected.
- [ ] Motion from `motion.md`: one spring family, interruptible, reduced motion handled.
- [ ] No reference imagery, logos, names or characters reused.
