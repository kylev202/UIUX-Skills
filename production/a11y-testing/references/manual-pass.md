# The manual pass (20-30 minutes per page type)

Run it after the automated scan is clean. Write down every failure with the WCAG success
criterion it breaks. Test on the real build, not a design file.

## 1. Keyboard only (unplug the mouse)

- [ ] `Tab` reaches every link, button and field, in an order that follows the visual
      layout (2.4.3). Nothing unreachable, nothing focusable that is invisible.
- [ ] Focus is always visible, with 3:1 contrast against what's around it (2.4.7, 2.4.11).
      Tab past sticky headers and cookie bars: is the focused element ever hidden?
- [ ] A "Skip to content" link is the first tab stop on pages with long navigation (2.4.1).
- [ ] Menus, dialogs and popovers: `Enter`/`Space` open them, `Escape` closes them, focus
      moves into a modal and returns to the trigger on close. Focus never gets stuck (2.1.2).
- [ ] Carousels, tabs, sliders and date pickers work with arrow keys or have buttons.
- [ ] Anything you can drag also works with a click or tap (2.5.7).

## 2. Screen reader (VoiceOver on macOS/iOS, NVDA on Windows, TalkBack on Android)

- [ ] The page title says what the page is. The language is right (`<html lang>`).
- [ ] Heading navigation (VO: `Ctrl+Opt+Cmd+H`; NVDA: `H`) gives a sensible outline: one
      H1, no skipped levels used for size.
- [ ] Landmark navigation lists header, nav, main and footer.
- [ ] Images: informative ones are described by purpose, decorative ones are silent
      (`alt=""`). Photo slots in templates need real alt text when real photos go in.
- [ ] Buttons and links say what they do out of context ("Book a class", not "Click here").
      Icon buttons are named.
- [ ] Form fields announce their label, required state, and the error message when one appears.
- [ ] Changes without a page load (added to cart, form errors, filter results) are
      announced through a live region or by moving focus (4.1.3).

## 3. Zoom, reflow and spacing

- [ ] At 200% browser zoom nothing is cut off or overlapping (1.4.4).
- [ ] At 320 px wide (or 400% zoom on 1280 px) content reflows into one column with no
      horizontal scrolling, except for data tables, maps and diagrams (1.4.10).
- [ ] With the text-spacing bookmarklet (line height 1.5, paragraph spacing 2×, letter
      spacing 0.12em, word spacing 0.16em) no text is clipped (1.4.12).
- [ ] Rotate the phone: the page works in both orientations (1.3.4).

## 4. Colour, motion and media

- [ ] Information isn't carried by colour alone (errors, required fields, chart series) (1.4.1).
- [ ] Text over photos and gradients passes 4.5:1 at its worst point.
- [ ] With "Reduce motion" turned on in the OS, large movement, parallax and auto-playing
      animation stop or become fades.
- [ ] Video has captions; audio-only content has a transcript; nothing autoplays with sound.

## 5. Forms and sign-in (WCAG 2.2 additions)

- [ ] Every target is at least 24×24 px or spaced apart (2.5.8).
- [ ] Information entered earlier in a flow is pre-filled or selectable (3.3.7).
- [ ] Password fields allow paste and password managers; sign-in has no puzzle without an
      alternative such as a passkey, email link or OTP (3.3.8).
- [ ] Help links sit in the same place on every page (3.2.6).

## Recording the result

For each page type, record: date, browser and assistive technology versions, scan output,
each failure with its SC, and the fix. "Passed the automated scan" and "passed the manual
pass" are separate lines in a handover.
