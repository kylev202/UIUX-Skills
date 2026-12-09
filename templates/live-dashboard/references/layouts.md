# Layouts

Pick exactly **one** layout. State your choice in your reply before
emitting `index.html`.

All three share the same shell from `assets/template.html`: one 32px
rounded frame on a tinted ground (16px inset), `grid-template-columns:
248px minmax(0, 1fr)` (pill-nav sidebar + main), a 64px topbar, and a
max-width of 1240px on the page column. Blocks are separated by a 16px
gap and every grid is even.

---

## A · Classic dashboard (default)

Vertical stack inside the page column, in this order:

1. **Page cover + frosted header** (icon + two-tone title + meta + actions)
2. **Live-Artifact callout**
3. **KPI grid**: 1 row × N (N = `inputs.kpi_count`), white cards, each
   with a big thin number, a superscript delta and one widget
4. **Two-column block**, `1fr 1fr`:
   - left: **Tasks created, last 7 days** sparkline-bar card
   - right: **Recent activity** feed card
5. **Linked database**: dot label, then the h2 `Tasks, active sprint`
6. **Footer**

Use this when:
- The user said "team dashboard" / "ops dashboard" without further qualifier.
- The user wants a generalist landing page for a team workspace.

This is what `example.html` ships.

---

## B · Kanban-flavored

Same shell, but replace the linked database (step 5) with a **3-column
kanban board**:

```
┌── To do ───────┐ ┌── In progress ─┐ ┌── In review ───┐
│ card           │ │ card           │ │ card           │
│ card           │ │ card (changed) │ │ card           │
│ + add          │ │ card           │ │ card           │
└────────────────┘ └────────────────┘ └────────────────┘
```

Columns are soft (`--bg-soft`) 24px-radius lanes with a dot label and a
count. Cards are white, 12px radius, 12px padding, with: line icon +
title (medium weight) + assignee chip + due date.

Use this when:
- The user explicitly said "kanban", "sprint board", "backlog view".
- `inputs.include_task_table` is true *and* the user mentioned drag /
  swimlane / column.

The Live behavior stays the same: cards animate from one column to the
next on refresh (240ms `--ease` translate, plus the 1.4s `rowflash`
wash on the moved card; never a coloured left border).

---

## C · KPI-only hero

Drop the database entirely. The page is **just**:

1. Page header
2. Callout (slightly taller — explain the data range)
3. **Hero KPI grid**: 2 × 2 with the thin numbers scaled up to 72px
   (use the `display_scale` parameter); keep one widget per card
4. The sparkline spans full width (no two-column split)
5. Activity feed becomes a single horizontal ticker (3 visible rows max,
   advances every 8s; paused on hover and under reduced motion)
6. Footer

Use this when:
- `inputs.include_task_table === false`.
- The user said "exec summary", "morning standup", "weekly snapshot".
- The user wants something to throw on a TV in the office.

---

## Density & responsive notes (apply to all three)

- The `density` parameter controls the gap between blocks (callout →
  KPIs → two-column → DB): 8px low, 36px high. Default 16.
- Below 1100px the KPI grid becomes 2-up. Below 980px the sidebar
  hides, the frame inset drops to 8px, and the two-column block stacks;
  the table drops `due` and `priority`.
- Below 640px KPIs go 1-up, the header actions stack full width, the
  table drops the assignee, and the kanban becomes one vertical column.
- Honor `prefers-reduced-motion: reduce` everywhere: disable tweens,
  flashes, row washes, kanban translate and ticker advance.
