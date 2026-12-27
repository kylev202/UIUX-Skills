---
name: studio
description: "Start here for any job from scratch: site, app, film, poster, deck, brand, or a product with a server. One agent plays an expert team in turn. A director picks the team; style, UX, architecture and security leads argue out the plan; a worker builds; tester, security lead, critic and customer send it back until it's right; an operator checks it can run. No subagents. Asks when facts are missing, blocks repeated styles, and won't ship a rule without a test."
---

# The studio

```
 USER          decides facts, money, risk, going live
  |
 DIRECTOR      takes the job, picks the team, makes the plan, calls each round
  |
  |-- LEADS, before building             STYLE LEAD <-> UX LEAD         how it looks and works for a person
  |                                      ARCHITECT <-> SECURITY LEAD    how it works behind the screens, what could go wrong
  |-- WORKER                             builds the plan with the chosen skill
  |-- CHECKERS, every round              TESTER            does every rule have a test that can fail?
  |                                      SECURITY LEAD     tries to break in
  |                                      CRITIC            measures and looks
  |                                      CUSTOMER          reacts as the person it's for
  |                                         no --> fix (worker) or rethink (leads)      all yes --> ship
  `-- OPERATOR, before delivery          can it run, be undone and be repaired without us?
```

The director picks one of three teams in the brief:

| Team | For | Who plays |
|---|---|---|
| `design` | A site, film, poster, deck, brand | Style lead, UX lead, worker, critic, customer |
| `product` | Screens with accounts, data or payments behind them | Everyone |
| `server` | An API, a database, payments, making a backend safe | Architect, security lead, worker, tester, operator |

**Who decides when they disagree:** the user, then the tester and the security lead, then the customer, then the critic, then the director.
Leads advise and the director chooses between them. The worker doesn't change the plan, and checkers don't repair what they find.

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
node --test <library>/workflow/studio/studio.test.mjs     # after changing the studio: plays all three teams and tries to cheat
```

Run `next`, do what the card says, replace every TODO on the page, run `next` again. It won't move on while a page is
unfinished, a question to the user is open, a skill path is wrong, or the look repeats recent work. Never write a page
for a role whose turn hasn't come.

Tell the user in a line or two when the plan is decided and after each round. Don't paste the pages into chat.

## When to use it

- **Use it** for anything someone will look at and judge (a page, a screen, a film, a poster, a brand, a deck), and for anything
  that keeps people's data or money.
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
4. **Judge the result, not the intention.** Critic and customer open the rendered thing. They don't read the plan first. Tester and
   security lead run it. `next` runs the tests and the migration check itself, and wants a real test named for every rule.
5. **The first version never ships.** Round one always goes back at least once.
6. **The loop ends.** Ship when every checker says yes. After every third round without that, show the user
   the best version and the open problems, and ask. Don't lower the bar to finish.
7. **Nothing goes live, costs money or reaches real people without the user's own yes.**
8. **The real user outranks everyone here**, including the customer role, which is only a guess at a person.

## How it fits the other skills

The studio decides *what* and *which*; the chosen skill decides *how*. Follow that skill's `SKILL.md` for the build and
its hard rules. For the server side that's the `engineering/` group, whose README says how well each area is covered. When `unslop` is the chosen skill, `.studio/` replaces its Phases 1, 2 and 6: the worker runs Phases 3 to
5, playing its specialists in turn. `keep-inventing` is built in: the style lead and the director use it.
