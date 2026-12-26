# Watch the films

An agent can't press play, so each film is stored three ways in `films/<name>/watch/`:

- **`watch.webp`**: open this. Timed frames, left to right, with the sound of that moment under each one (height is pitch, brightness is loudness, white ticks are hits).
- **`watch.md`**: the same film in numbers: length, cuts, hits, and colour, movement and loudness for each half second.
- **`film.mp4`**: a small copy that plays, for people.

`../references/films.md` says how each one was made. Make the same files for any video with
`python3 ../kit/read_film.py film.mp4 out_folder`.

| Film | What happens | What a website can borrow |
|---|---|---|
| `01-keep-moving` | A dot stretches into a line, a square, a cube, then a spiral of cubes, and lands as the full stop of "Keep moving." | One shape that carries through every section and ends as punctuation in the last headline. Only the changed word of a sentence moves |
| `02-look-closer` | One zoom through an eye, a record, an orange, a clock, a speaker, an egg and a sunset, into an eye again; the word "Look" uses two of them as its o's | Scroll as zoom: the centre of each scene is already the next one, so nothing needs a transition |
| `03-lang` | A gold drop falls on dark lacquer; from its ripple the lacquer wears away to a mountain lake, a gold-leaf moon rises and cranes cross it: "Lặng" (still) | A dark surface that wears away from the point you touch, with a torn gold edge, until the page is underneath |
| `04-new-angle` | One stacked sculpture reads "?" from the front and "!" from the side; then a field of them turns together | One object that answers when you turn it. Text that slides in as horizontal slices, like the object |
| `05-soft-wins` | A balloon lands on nails, and the nails bend | A soft thing and a hard thing meeting is a whole brand. Physics that breaks the expected outcome |
| `06-ma` | "ma" in six tones is a ghost, a mother, "but", a grave, a horse and a rice seedling; then all six sit in a grid | Letters that act out their meaning with a flat colour world each; scenes that shrink into the navigation or a grid at the end |
| `07-jump-in` | A nervous character looks at a big red button, hesitates, jumps on it, and the room lights up | A character waiting by the main button and reacting to it. The whole page changes light when it's pressed |
| `08-change-state` | SOLID cracks and melts into LIQUID, boils into GAS, flashes into LIGHT | A heading made of the thing it names. Too heavy to run live: use as video |
| `09-change-state-cartoon` | The same four words as one cartoon character with a changing face | The same story in a second tone of voice. Circles that wipe to the next colour world |
| `10-same-hero` | One run cycle passes through eight art styles, then a frame slices all eight together: "Same hero. Any world." | One layout that swaps its whole art style along a slanted edge. The slices make a strong closing image |
| `11-every-line-matters` | A line drawing fills with flat colour, turns into a model that comes apart, becomes metal and leather as a slanted line passes, and closes again; it ends half drawing, half camera | Already a site: `templates/website-library/11-forma-camera`. Half drawing, half real object, with a line between them you can drag |
| `12-never-looked-away` | An orange dot is a ball, a sun, a basketball, a pendulum, a passenger, a record label, a planet and a drain; its whole path was an eye | Put the thing people follow at the same spot when a section changes, and they won't notice the join. Draw the reader's own path at the end |
| `13-made-of-watching` | The same idea with no scenes: big shapes roll, press and spin, and turn out to be the parts of an eye | Runs live in a page as it is. Shapes that build the final picture while seeming to do something else |
| `14-heard-a-painting` | Each note is a brush stroke; the finished painting is the whole song; then a light crosses it and plays it back | A picture that is also a player: move across it to hear it |
| `../../../templates/website-library/14-rung/film` | One string becomes two, four, sixteen, then twenty-three that spell the name | The page and the film are the same code. See `motion/film-on-web` |
| `../../../templates/website-library/15-twelve-eighty/film` | A painted pot spins and its fish swim; it goes dull, gets buried, burns, and comes out blue | One cut that lands because the four seconds before it only get brighter. Watch files sit in its own `watch/` |

## About these copies

12, 13 and 14 are made from the finished videos. The others were rendered again from their source in December 2026,
because the originals were only sent in chat. The 3D ones are lighter than the originals:

- `04-new-angle`: rendered at 1280x720
- `05-soft-wins`: rendered at 960x540, 30 frames a second instead of 60
- `07-jump-in`: rendered at 1280x720
- `11-every-line-matters`: half the light samples in the metal scenes
