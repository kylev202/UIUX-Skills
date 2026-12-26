---
name: keep-inventing
description: "The library's creative memory. Use at the start and end of any creative build (3D or scroll website, brand film, poster, campaign, hero) and whenever the user asks for something new, more creative or different. Shows which ideas have been used, deals unexpected starting points, blocks repeats, requires one new move per project, and saves what was learned and what to try next so later work builds on it."
---

# Keep inventing

A model asked for "something creative" returns the most typical creative thing. A finished example makes it
worse, because the next job copies it. This skill works against both. Its memory is `journal.jsonl` in
this folder: it's in the repo, so it survives between sessions.

```bash
J=workflow/keep-inventing/journal.mjs
node $J recent               # past projects: idea, mechanism, new move
node $J open                 # experiments nobody has tried yet, and weak spots to work on
node $J spark --n 6          # random pairings, avoiding recent mechanisms
node $J check --mechanism "..." --look "..." --fonts "..."     # fails on a repeat
node $J add --project "..." --kind site --idea "..." ...       # when finished
```

## Before building

1. Run `recent` and `open`.
2. Write one sentence that is **true** about the subject. Not a slogan: a fact people recognise.
3. List the five pictures anyone would think of. They're now off the table.
4. Run `spark`. For each result, force a link to your sentence, even a silly one. Write ten ideas in a line
   each. Expect the first five to be ordinary.
5. Keep three that differ in **mechanism** (what physically happens), not only in colour. Score each 0 to 2:
   - **Clear:** understood in three seconds with the text covered
   - **True:** the effect says something about the subject
   - **Only here:** a competitor couldn't swap their logo in
   - **New to us:** not in the journal
   - **Possible:** can be built and checked with the tools here
6. Take the highest. "New to us" can't be 0. Rough out the riskiest moment first; if it isn't
   striking as a grey block-out, polish won't save it, so take the second idea.
7. Name **one new move**: a technique, material, interaction or story shape the journal doesn't have.
   One is enough. Everything else can use proven parts.
8. Run `check`. If it finds a repeat, change it, or tell the user why it's right.

The client's brief beats novelty. When they ask for something familiar, make it familiar and put the new
move in a detail.

## While building

- When something looks wrong but interesting, save the picture before fixing it.
- Compare with the last project's screenshots at the halfway point, and for a web page run `node workflow/studio/likeness.mjs <site>`. If they could be from the same series, move further.
- Remove one thing before finishing.

## After delivering

Run `add`, always, including for work that failed. Useful entries are specific:

- `--learned`: something that changes how the next job is done ("a flat front view shows modelling faults")
- `--weak`: the part you'd be embarrassed to show, stated plainly
- `--next`: one experiment this work made possible. This feeds `open`, so the library's list of
  things to try grows with each project
- `--tried`: the open experiment this project carried out, copied from `open`, so it's ticked off

- `--style` and `--skills`: a short name for the look, and the skill paths used, so the next job starts elsewhere

When the same lesson appears in three entries, move it into the skill it belongs to. When code gets used
twice, move it into that skill's `kit/`. Commit the journal with the work.
Never put client secrets or personal details in it.
