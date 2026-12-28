# A place of your own

The promise: you land on a real shore of Lake Nipissing with an axe, light a fire, and an hour
later people you know by name are living there because of what you built.

## What makes it different
You do the building with your own hands, in the first person, and the people are real: they walk to
the tree you pointed at, fell that tree, carry that log past you and stack it on the pile you can see.
Every town is linked by water, so goods, newcomers, trade and trouble all arrive by boat.

## The loop
| Every | What happens |
| --- | --- |
| 10 s | Chop, carry, hammer. Somebody walks past with a log and greets you by name. |
| 1 min | A building goes up plank by plank, with two people hammering beside you. |
| 5 min | A goal is met. A sail turns in from the lake and somebody new steps ashore. |
| 15 min | The place grows a grade. New buildings, new people, a new line on the chart. |
| Evening | Tools are put down, windows light up, everybody gathers at the fire. Sit with them. |

## First steps
1. **Light the founding fire** (B, Found). The survey card says what this land offers: timber, stone,
   soil, water depth, the nearest neighbours, and what the place is really called.
2. A boat comes in with two people. They start helping at once.
3. Storeyard, then a roof, then the first workplace. Each is one visible job.
4. Give work by talking to somebody, or point at a tree or a rock and send them there.

## How many
Forty towns on the lake and five thousand buildings between them (`towns` in `shared/holds.js`, `room` in
`shared/lakeside.js`). Measured with 6,000 buildings in twenty towns in the browser, and with forty living
towns on the server: 0.3 ms of every 100.

## Rules
- Workers are never numbers. A task has a place, a path, a time and a load. If the storeyard has six
  more timber, somebody carried it there.
- They look after themselves: eat, rest, gather, sleep. The player never has to babysit.
- Nothing is lost while the player is away. Raids wait for somebody to be home.
- Everybody has a name, a trait and one wish. Granting it makes them stay for good and gives a gift.
- No holds, digging or treasure on reserve land.

## Grades
Camp · Landing · Hamlet · Village · Town · Free Town. Every grade has a short list of goals, all
visible in the town book (G), each one a thing you can walk up to and look at.

## Code
- `shared/works.js` what can be built, with sizes, solids, jobs and grades
- `shared/holds.js` people, grades, goals, the lay of the land, where somebody is at a time
- `server/holds.js` the life of a hold: founding, boats, work, food, wishes
- `server/footpaths.js` finding a way on foot across real ground
- `src/holdWorks.js` the buildings, `src/holdFolk.js` the people and boats, `src/holdBook.js` the book

A settler's state is one task: `{a, p, t, v}` for a walk along `p` begun at `t` with speed `v`, or
`{a, x, z, f, t, e}` for work at a spot until `e`. The server sends a task once, when it begins, and
both sides work out the rest from the clock.

## Days of a town
The town is something to come home to, not something to feed. `shared/townLife.js` holds the words and
the sums, `server/townLife.js` runs them.

- **Morning.** Overnight news, what went in and out of the store, and one to three small requests. Most
  of them send you out onto the lake: catch a perch, hear an echo, see a place, say hello in a port.
- **Evening.** People sit at the fire or in the tavern. Now and then two of them disagree and want you to
  settle it. Every answer costs something and some come back the next morning. Feasts and weddings
  happen here.
- **Night.** Lie down by the fire or in a bed. When everybody who is playing has done so, the night runs
  past in about twenty seconds, seen from over the water.
- **Fuel, edges, room.** Fires burn timber, tools go blunt, and a store holds only so much. Each one is
  shown in the Town Book with the thing that fixes it.
- **Mood** is a list of reasons, not a number. Each reason is something to act on.
- **Finer buildings.** A building that is finished can be done up twice. The people who use it do the
  work, and it shows: flowers, shutters, borders, lanterns, bunting.
- **Gifts.** Enough kindnesses and the town makes you a chair, a carved loon, a string of lanterns.
- **Barges** run between a landing and a harbour, loaded by hand (`shared/barges.js`).
- **Fishers** lay two boards on poles through the reeds to open water, and stand at the end.

Screens: `src/townBook.js` (the book), `src/holdBook.js` (planner, cards), `src/nightfall.js` (night and
morning), `src/holdDress.js` (what finer buildings wear), `src/holdIndoors.js` (beds, doors, guests).
The pictures in the build menu are made with `tools/catalogue.mjs` and `tools/catalogue.py`.
Tests: `tests/holds.test.js`, `tests/townLife.test.js`, `tests/barge.test.js`.

## Later
Outposts that send goods to the main town, and barges between two towns of one's own. A watch that
fights beside you. A pattern book: settlers copy a house you designed. More pieces for the waterfront:
slipway arch, balconies, a covered bridge, a stone quay.
