# DTCG format 2025.10: what an agent needs

Source: the Format Module in `design-tokens/community-group` (`technical-reports/format/`),
read 2026-12-16. Schema: `https://www.designtokens.org/schemas/2025.10/format.json`.

## A token and a group

```json
{
  "$schema": "https://www.designtokens.org/schemas/2025.10/format.json",
  "color": {
    "$type": "color",
    "accent": {
      "$value": { "colorSpace": "oklch", "components": [0.55, 0.17, 255], "alpha": 1, "hex": "#1570d1" },
      "$description": "The one action colour"
    }
  }
}
```

- A **token** is an object with `$value`. A **group** is any other object. Names can't
  start with `$` or contain `{`, `}` or `.`.
- `$type` set on a group applies to every token inside it that has no `$type` of its own.
- `$description` (string), `$deprecated` (`true` or a string with the reason), and
  `$extensions` (vendor data under a reverse-domain key such as `"com.figma"`) work on tokens
  and groups.

## Value types

| `$type` | `$value` shape | Example |
|---|---|---|
| `color` | `{ colorSpace, components, alpha?, hex? }` | `{ "colorSpace": "srgb", "components": [0.8, 0, 0.4] }` |
| `dimension` | `{ value, unit }`, unit `"px"` or `"rem"` only | `{ "value": 0.5, "unit": "rem" }` |
| `duration` | `{ value, unit }`, unit `"ms"` or `"s"` | `{ "value": 200, "unit": "ms" }` |
| `fontFamily` | string or array of strings | `["Inter", "system-ui", "sans-serif"]` |
| `fontWeight` | number 1–1000, or a keyword (`"bold"`, `"semi-bold"`…) | `600` |
| `cubicBezier` | `[x1, y1, x2, y2]` | `[0.23, 1, 0.32, 1]` |
| `number` | number | `1.5` |
| composites | `shadow`, `border`, `transition`, `gradient`, `typography`, `strokeStyle` | objects of the types above |

- **Colour spaces:** `srgb`, `srgb-linear`, `display-p3`, `a98-rgb`, `prophoto-rgb`,
  `rec2020`, `xyz-d50`, `xyz-d65`, `lab`, `lch`, `oklab`, `oklch`, `hsl`, `hwb`. A component
  can be `"none"`. `hex` is an optional sRGB fallback (6 digits).
- **Dimensions need a unit even for zero:** `{ "value": 0, "unit": "px" }`.
- **Older files** use strings (`"$value": "#ff0000"`, `"$value": "16px"`). Style Dictionary
  still accepts them; validators for 2025.10 do not.

## References

```json
"surface": { "$type": "color", "$value": "{color.stone.50}" },
"focus":   { "$ref": "#/color/accent" },
"accent-l": { "$value": { "$ref": "#/color/accent/$value/components/0" } }
```

- **Curly braces** `{group.token}` alias a whole token. This is what most tools support.
- **JSON Pointer** `$ref` can point inside a value (one component, one unit). Tool support
  is newer: check yours before relying on it. Style Dictionary 5 resolves curly references
  reliably.
- References must not form cycles.

## Root tokens and group inheritance

```json
"accent": {
  "$root":  { "$type": "color", "$value": "{color.blue.500}" },
  "hover":  { "$type": "color", "$value": "{color.blue.600}" }
},
"button-primary": { "$extends": "{button}", "background": { "$value": "{accent}" } }
```

- `$root` lets a group also be a token: `accent` and `accent.hover`. Style Dictionary names
  the root token after its group (`--ds-accent`).
- `$extends` copies a group's tokens into another group, with local tokens overriding.

## Themes and modes

The 2025.10 format has no built-in modes. Common practice, and what
`production/design-tokens/example` does: one file of primitives, one file of semantics per
mode (`semantic.light.tokens.json`, `semantic.dark.tokens.json`), built separately and
emitted under different selectors. A separate DTCG Resolver module for sets and modifiers is
in progress; check its status before adopting it.
