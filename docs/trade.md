# Money, goods and trade

Decided 2026-12-28 with the owner: many towns and cities, trade routes between them, trade with each
other and with the built-in towns. A player makes money by selling what they gather, and has to buy
what is not found where they are, because no town has everything.

What was there before: `w.stock`, one pile of timber, stone, iron, rations and crowns for the whole
lake, spent and filled by everybody (161 places in `server/`). Nothing can be traded while there is
only one owner of everything. It goes, and nothing is kept for old saves.

## Who owns what
| Where | What | Whose |
| --- | --- | --- |
| Purse, `p.gold` | crowns, no limit | one player |
| Pack, `p.goods` | what can be carried on foot, 40 of everything together | one player |
| Hold, `p.ship.goods` | crates, by the size of the hull (`specs(s).cargo`) | one player |
| Town store, `d.stock` | what the storeyards have room for, and the town's own crowns | one town |

- A town belongs to whoever lit its fire (`h.owner`), who can share it with others by name
  (`h.with`). Sharers build, use the store and set the trade. Anybody else can walk in, buy, sell and
  give, and cannot take.
- Work in a town uses the town's store first and the player's pack second. Craft and repair use the
  pack, and the store of a town that is yours when you stand in it.
- What a player gathers goes into the pack. In a town of theirs, a full pack is put in the store with one press.
- One module does all of it: `server/goods.js`, with `have`, `pay`, `give`, `move`. Nothing else may
  add to or take from any of these. Every move is whole or not at all, and never makes or loses goods.

## Goods
Building goods: timber, stone, iron, rations. Trade goods, for selling and for what people want:
fish, furs, maple sugar, grain, cloth, tools. All of them real for the lake in the 1800s.

## The eighteen towns
- Each makes two or three goods and wants three or four, from what the place really was (`towns` in
  `shared/realm.js`, `docs/history.md`). What it makes is cheap and what it wants is dear.
- A price moves with every sale and settles again over about two days of lake time. Selling the same
  load twice in one place pays less the second time, so a second route is worth having.
- The market shows, before anything is loaded: price here, what was paid where you have been, and how
  many you can carry. Buy and sell in one screen, by one, by ten or all, with a controller too.
- A newcomer can sell the first timber or fish they gather within ten minutes of arriving.

## Your towns
- What a town can make comes from its ground (`layOfLand`): soil gives grain, sugar maples give
  sugar, deep water gives fish, rock gives iron. No place has all of it.
- A market lets the town buy and sell on its own terms: for each good a price, and how many to keep.
- Beyond Free Town there is a City: more people, a bigger quay, more routes, a wall and a gate.

## Routes
- A pier and a barge make a route: from, to, what goes out, what comes back, how many to keep at
  home. Ends can be your towns, somebody else's market or a built-in town. The better the pier, the more
  barges.
- They are real boats on real water with a named hand aboard (`shared/barges.js`), seen from the shore
  and marked on the chart. They go on while nobody is there.
- Nothing is lost while nobody is on the lake (`world.alone`). Pirates only take an interest while its
  owner is playing, and then a barge can be escorted or insured.

## With each other
- Face to face: both put things on the table, both agree, and it changes hands at once.
- Through a market, while the other one is away.
- Gifts, and loans of a ship.

## Order of work
1. Ownership: purse, pack, hold, town store, sharing. No new screens except where numbers are shown.
2. Buying and selling in the eighteen towns, with trade goods and moving prices.
3. Routes and markets of your own.
4. Trade with each other.
5. The City.

Each step ships on its own, is played by a tester from a new character, and passes a test that
counts every good on the lake before and after a thousand random actions.
