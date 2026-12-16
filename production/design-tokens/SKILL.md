---
name: design-tokens
description: "Keep a design system's colours, spacing, radii, type and motion in one tokens file that builds to CSS variables, a Tailwind v4 theme and other platforms. Use when setting up or refactoring a design system, adding dark mode or themes, syncing Figma variables with code, or when values are hard-coded and drifting across files. Covers the DTCG 2025.10 format, Style Dictionary 5 and Tailwind v4 @theme, with a tested example build and the pitfalls found while testing it."
---

# Design tokens: one source, every output

A token is a named design decision (`accent`, `space-4`, `radius-md`) stored as data. The
same file builds the CSS variables, the Tailwind theme, the iOS and Android values, and
the Figma variables. Change a value once; every output changes with it.

## The current standard

- **Format: DTCG 2025.10**, the Design Tokens Community Group's first stable format
  (`https://www.designtokens.org/TR/2025.10/format/`). Files use `.tokens.json` (or `.tokens`)
  and properties start with `$`: `$value`, `$type`, `$description`, `$deprecated`,
  `$extensions`, plus `$root`, `$extends` and `$ref` for advanced structures.
  Summary and gotchas: [references/dtcg-format.md](references/dtcg-format.md).
- **Build tool: Style Dictionary 5** (5.8 in December 2026) reads DTCG 2025.10, including
  colour objects in any CSS colour space, `$root` tokens and `{value, unit}` dimensions.
  It detects DTCG syntax by itself; set `usesDtcg: true` to be explicit.
- **Consumer: Tailwind v4** reads its theme from CSS (`@theme`), not from a JS config, so
  tokens become CSS variables and `@theme inline` maps Tailwind's namespaces onto them.
- **Figma:** Variables export as DTCG JSON in current Figma releases and through plugins
  (Tokens Studio and others). Check the exporter's output against the format reference
  before building: older exporters write hex strings and `"type"` without the `$`.

## The three-layer structure

1. **Primitives:** the raw palette and scales (`color.blue.500`, `space.4`). Never used
   directly in components.
2. **Semantics:** what a value is for (`surface`, `ink`, `accent`, `line`), as references
   to primitives. Themes and dark mode swap this layer only.
3. **Component tokens (optional):** `button.background` → `{accent}`. Add them only when a
   component needs to diverge from the semantics; most sites don't.

Components and Tailwind utilities read semantics, so a theme switch is one attribute on `<html>`.

## The tested build

[example/](example/) is a working setup. `npm i -D style-dictionary@5`, then
`node build-tokens.mjs`. It produces:

- `build/tokens.css`: primitives and light semantics on `:root`, dark semantics under
  `:root[data-theme="dark"]` and under `prefers-color-scheme: dark` unless the user picked light.
- `build/theme.css`: an `@theme inline` block mapping `--color-*`, `--spacing-*`,
  `--radius-*`, `--font-*` and `--ease-*` onto the token variables, so `bg-surface`,
  `text-ink`, `p-4` and `rounded-md` use the tokens.

The generated files are checked in as [example/tokens.example.css](example/tokens.example.css)
and [example/theme.example.css](example/theme.example.css), so you can read the output without
running the build. Both were compiled with Tailwind 4.3.5 and checked on 2026-12-16.

## Pitfalls found while testing (Style Dictionary 5.8, Tailwind 4.3)

1. **Prefix your variables.** Unprefixed `--radius-sm` or `--spacing-4` collide with
   Tailwind's own theme variables, and the mapping becomes `--radius-sm: var(--radius-sm)`,
   a cycle that resolves to nothing. Set `prefix: 'ds'` (or your system's short name).
2. **Don't combine `transformGroup` with `transforms`.** Both run. With the `css` group,
   `color/css` converts colours to 8-bit hex first, then `color/oklch` converts them back:
   the hue drifts (90 → 91.45 in the test) and wide-gamut colour is lost. List the
   transforms yourself (the example does) and swap `color/css` for `color/oklch`.
3. **The `css` transform group outputs hex.** Fine for sRGB brands. For OKLCH or
   Display P3 palettes, use `color/oklch` (or `color/css` with care) as above.
4. **Without a size transform, DTCG dimensions print `[object Object]`.** `size/rem` keeps
   the token's unit (a `px` token stays `px`); `size/pxToRem` converts `px` to `rem`.
5. **Tailwind's `duration-*` reads no theme namespace.** Use `duration-(--ds-duration-fast)`
   in markup instead of mapping durations into `@theme`.
6. **Filtered references warn.** Building only the dark semantics with
   `outputReferences: true` warns that it refers to filtered-out primitives. That is the
   intent here; the example silences warnings for that build only.
7. **Keep `hex` fallbacks computed, not typed.** The `hex` member of a DTCG colour is
   optional; if you include it, generate it from the components (the example's hex values
   come from colorjs.io, which Style Dictionary already installs).

## Rules

- Components never use primitives or raw values. A hard-coded `#2f6bd6` or `13px` in a
  component is a missing token.
- Name semantics by role, not appearance: `accent`, not `blue`.
- Every semantic colour pair that carries text gets a contrast check in both themes
  (`core-design/unslop/scripts`, or `charles/charles-color-analysis`).
- Version the tokens file with the code. A token change is a design change: review it.

## Related

- `core-design/unslop` builds the design system (palette, type scale, spacing) that these
  tokens encode; `design-systems/brand-extract` pulls tokens from a live site.
- `production/web-platform` pattern 7 and 8: `light-dark()` and `color-mix()` on top of tokens.
- `production/stack-currency` to check the Style Dictionary and Tailwind versions in use.
