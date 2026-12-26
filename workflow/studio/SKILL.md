---
name: studio
description: "Start here for any design job in this library: site, app, film, poster, deck, brand. One agent plays a small studio in turn: a director who knows the whole repo, a style lead and a UX lead who argue out the direction, a worker who builds, then a critic and a customer who send it back until it's right. Step by step, no subagents. Asks the user when facts are missing and blocks repeated styles."
---

# The studio

```
              user  <-- questions, choices -->  DIRECTOR (knows the whole library)
                                                   |
                       meeting:   STYLE LEAD  <->  UX LEAD
                                                   |
                                          DIRECTOR decides: the plan
                                                   |
                          +---------------->     WORKER builds with the chosen skill
                          |                        |
                          |                      CRITIC measures and looks
                          |                        |
                          |                     CUSTOMER reacts as the person it's for
                          |                        |
                          +---- fix ----------  DIRECTOR's call  ---- rethink ----> back to the meeting
                                                   |
                                                 ship, record what was learned
```

**You play every role yourself, one at a time, in this conversation.** Don't start subagents, even if a skill you
load suggests it, unless the user asks for them. The written files are the handover: each role reads what came before
and writes its own page.

## Run it

```bash
S=<library>/workflow/studio/studio.mjs      # run from the project's folder; pages go in ./.studio/
node $S next            # says whose turn it is, shows only that role's card, and makes the page to fill in
node $S map             # every skill in the library, one line each, read live from the files
node $S cast "words"    # the skills that best match a need
node $S deal            # random style seeds and story sparks that skip recent looks and fonts
node <library>/workflow/studio/scroll-feel.mjs <site>    # turns a wheel down the page: dead stretches, lurches, length, racing links (about a minute)
node <library>/workflow/studio/likeness.mjs <site>       # measures a built page against the last sites: letters, boxes, layout, header, controls
```

Run `next`, do what the card says, replace every TODO on the page, run `next` again. It won't move on while a page is
unfinished, a question to the user is open, a skill path is wrong, or the look repeats recent work. Never write a page
for a role whose turn hasn't come.

Tell the user in a line or two when the plan is decided and after each round. Don't paste the pages into chat.

## When to use it

- **Use it** for anything someone will look at and judge: a page, a screen, a film, a poster, a brand, a deck.
- **Skip it** for a small edit, a bug, a question, or a review with no building. Load the one skill that fits
  (see the table in `CLAUDE.md`).

## House rules

1. **Ask, don't invent.** Missing audience, facts, assets, brand rules or the goal: write it as `Q:` with `A: waiting`,
   ask the user (three questions at most, together), and stop until they answer. Things that wouldn't change the
   design are assumptions: write them down and carry on.
2. **Each lead must disagree at least once**, with a reason. A meeting where everyone agrees produced the average.
3. **Never the same style twice in a row.** The last looks, fonts and mechanisms are off the table unless the brand
   needs them. Every project has one move the journal hasn't seen. A new picture on the same interface is the same
   style: letters, buttons, labels and layout come from the subject each time, and `likeness.mjs` checks the built page.
4. **Judge the result, not the intention.** Critic and customer open the rendered thing. They don't read the plan first.
5. **The first version never ships.** Round one always goes back at least once.
6. **The loop ends.** Ship when critic and customer both say yes. After every third round without that, show the user
   the best version and the open problems, and ask. Don't lower the bar to finish.
7. **The real user outranks everyone here**, including the customer role, which is only a guess at a person.

## How it fits the other skills

The studio decides *what* and *which*; the chosen skill decides *how*. Follow that skill's `SKILL.md` for the build and
its hard rules. When `unslop` is the chosen skill, `.studio/` replaces its Phases 1, 2 and 6: the worker runs Phases 3 to
5, playing its specialists in turn. `keep-inventing` is built in: the style lead and the director use it.
