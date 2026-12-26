# What the user has taught us

Corrections from real reviews. Each one cost a round, so none may come back. Read this before planning and before judging.
When the user corrects something: fix it, find why the studio let it through, add a line here, and add a check that can fail if a script can see it.

| They said | What went wrong | The rule | What catches it |
|---|---|---|---|
| "improve your abstract art style" | Flat, literal icons stood in for a picture | Pictures need light, material and depth. Draw for the closest shot | Critic, looking at full size |
| "never follow the same style on and on" | Looks and mechanisms came back | New idea, look and move each time | `journal.mjs check` |
| "same style of boxes font and everything. it doesnt fit with some concept" | New picture on the old interface: square boxes, heavy sans, words left, object right | Letters, controls and layout come from the subject's own world | The plan's `Interface:` line, `likeness.mjs` |
| "you cannot just take a library of styles and then force everything to go with that" | One list of looks was offered to a café, a gym and a house seller alike | Styles belong to the kind of business. Look at the best real sites of that kind first, then make three that only it could have | `hub/picker/test/styles.mjs` fails when two kinds share a style, brand or opening line |
| "the real website doesn't look like this, because it's just a preview" | Previews were posters: one screen, nothing to do | A preview is a small working website: a menu you can order from, a house you can walk through, dates you can book, with one brand and one set of pictures | `styles.mjs` counts the working parts; `hub/picker/test/clicks.mjs` uses them |
| "still looks messy and weird... user unfriendly" | Words crossed objects in the pictures, and phones got a squeezed desktop page | Leave room for the words when you make the picture. Design at 390 px first, then look at every colour of every style | `hub/picker/test/contrast.mjs` reads the pixels behind the words |
| "remove whatever the user doesn't need to see" | Menus listed files made for agents | People's menus hold only what people use. Files for agents stay online and in the page head | `styles.mjs`, `clicks.mjs flow` |
| "the scroll acceleration makes it hard to use" | Scenes froze while pinned, then everything changed within one screen, with an ease that surges in the middle; a link raced past 16 screens; the canvas redrew when nothing had changed | See below | `scroll-feel.mjs` |

## Scrolling

- The reader drives. Never change what the wheel, trackpad or finger does to the page, and never scroll for them past more than a few screens.
- Equal scroll, equal change. No dead stretch over half a screen: keep a slow drift going while there's something to read. No sudden lurch after it.
- Spread a change over at least a whole screen with an even ease (`PageFilm.glide`), not smoothstep. A jump from dark to light counts as a big change.
- Let the picture trail the scroll by about a tenth of a second (`PageFilm.follow`) so wheel notches don't show. Smooth the picture, never the scroll.
- Short beats long: about one and a half screens a scene. Every screen of scroll has to earn itself.
- Draw only when something changed, and lower the pixel count when frames come late. A canvas that can't keep up feels like bad scrolling.
