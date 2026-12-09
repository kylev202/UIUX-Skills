# Login Flow Checklist

P0 (must pass before emitting artifact):

- [ ] Labels above inputs, never placeholder-only
- [ ] Password field has show/hide toggle
- [ ] Social buttons use SVG icons, not emoji
- [ ] Touch targets are minimum 44px
- [ ] Error states show red text below the field
- [ ] Primary CTA button has hover/active states
- [ ] No placeholder text like "example@email.com" without indication

P1 (should pass):

- [ ] Loading spinner in button during submission
- [ ] "Forgot password" link present
- [ ] "Don't have an account" link present
- [ ] Country picker for phone input (if phone auth)
- [ ] Input focus state uses a 2px ink ring (brand accent only if it passes 3:1)

P0 (state coverage, added in the Dec 2026 redesign):

- [ ] All five states exist and are reachable: idle, typing with live validation, loading, error with fix text, success
- [ ] Errors say how to fix the problem and keep the user's input; focus moves to the first problem field
- [ ] Phone input accepts spaces, dashes and the country prefix and formats the number itself
- [ ] One accent colour, used as a fill under ink text only; one font family
- [ ] Visible focus ring on every input and button; `prefers-reduced-motion` honoured
