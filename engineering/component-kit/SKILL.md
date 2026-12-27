---
name: component-kit
description: "Choose and set up the building blocks of an interface: shadcn/ui with Base UI, Radix or React Aria, or plain HTML; own the code, connect it to design tokens, give each component every state, and keep it from looking like everyone else's. Use when starting a component library, adding dialogs, menus, selects or tables, moving from Radix to Base UI, or deciding whether to build or install a component."
---

# Component kit

**Notes only:** this library doesn't ship a finished kit. Checked **2026-12-27** on npm and in shadcn's changelog.

## 1. What to build on

First ask whether the browser already does it: `<dialog>`, `popover`, `<details>`, `<select>`, anchor positioning
(`production/web-platform`). Then:

| Base | Now | Choose it when |
|---|---|---|
| **shadcn/ui** (4.24) | Copies source into your project; you own it. [Base UI is the default since July 2026](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) | The normal choice for React and Tailwind |
| **Base UI** (`@base-ui/react` 1.10) | From the people behind Radix and MUI | A new project |
| **Radix** (`radix-ui` 1.10) | Still supported: `npx shadcn init -b radix` | You already use it. No need to move |
| **React Aria** 1.23 | The most thorough on accessibility, dates and languages | Date pickers, complex tables, right-to-left |
| **Ark UI** 5 | One API for React, Vue, Solid and Svelte | Several frameworks |

Don't mix two bases in one app: focus, layers and scroll locking will fight.

**Radix → Base UI:** `asChild` becomes the `render` prop, and tabs no longer switch as you move with the arrow keys unless you ask
for it. Move one component at a time, and test the keyboard each time.

## 2. Make it yours

An untouched shadcn page is recognised at once. Before the second component, set from the project's own direction: type, radius,
border or shadow (not both), density, the focus ring, how things move. As tokens (`production/design-tokens`), so the kit has
no colours of its own.

## 3. Each component is finished when

- [ ] It has: normal, hover, keyboard focus, pressed, disabled, loading, wrong, empty, too much text, dark
- [ ] The keyboard works as people expect (ARIA Authoring Practices), and focus returns to where it came from
- [ ] It works at 320 px, with 200% text, and with a finger (24 px at least, 44 px is comfortable)
- [ ] Its name says what it is for, and it has few options. Ten `boolean` props means two components
- [ ] The parent decides the space around it; no outer margin inside
- [ ] There is an example page with all states, and one test for its hardest behaviour

## 4. The first ten

Button, text field with label, hint and error, select, checkbox and radio, dialog, menu, toast, tabs, table, empty state. Build each
when a real screen needs it, not before. A toast is never the only place for an error or for something people must act on.

## 5. Keep it alive

- Copied code gets no updates by itself. Note which version it came from, and compare twice a year (`npx shadcn add button --diff`; the old `shadcn diff` is deprecated).
- A component used once is not in the kit. At the third use, move it there.
- Storybook 11 (Node 22.12 or newer) when more than one person uses the kit. Before that, one page with everything is enough.

## Related

`core-design/unslop` (components and effects library), `production/web-platform`, `production/design-tokens`,
`production/a11y-testing`, `engineering/forms-and-states`.
