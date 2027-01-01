# Money, goods and trade

Decided 2026-12-28 with the owner: many towns and cities, trade routes between them, trade with each
other and with the built-in towns. A player makes money by selling what they gather, and has to buy
what is not found where they are, because no town has everything.

## Who owns what
| Where | What | Whose |
| --- | --- | --- |
| Purse, `p.gold` | crowns, no limit | one player |
| Pack, `p.goods` | 200 weight at full speed, 400 maximum | one player |
| Hold, `p.ship.goods` | crates of 100, by the size of the hull (`specs(s).cargo`) | one player |
| Chest, `b.goods` | 400 weight for a small chest, 1,200 for a large one | whoever placed it |
| Pile, `pile.goods` | goods left on the ground | open to everyone |
| Town store, `d.stock` | what the storeyards have room for, and the town's own crowns | one town |

- A town belongs to whoever lit its fire (`h.owner`). Friends form a clan (`shared/clans.js`,
  `server/clans.js`, the Clan page of the menu): one invitation, and everything its members own is
  shared, towns, buildings outside a town, stores, locked chests and vehicles, also while the owner is
  away. A person is in one clan at most. Leaving keeps what one built. Ships and the purse stay personal.
- One town can also be shared with somebody outside the clan, by name (`h.with`). Sharers build, use the
  store and set the trade. Anybody else can walk in, buy, sell and give, and cannot take.
- Work in a town uses the town's store first and the player's pack second. Craft and repair use the
  pack, and the store of a town that is yours when you stand in it.
- What a player gathers goes into the pack. In a town of theirs, a full pack is put in the store with one press.
- All changes go through `server/goods.js`, with `have`, `pay`, `give`, `move`. Nothing else may
  add to or take from any of these. Every move is whole or not at all, and never makes or loses goods.

## Who pays and who receives

- The player starts with four rations. Osric gives that player ten timber and four more rations.
  Quest rewards go to the player who earned them. Fares, purchases and fines come out of that
  player's purse. The first player to open a road cache gets its contents.
- Freight and salvage pay the captain. Naval prizes are divided equally among the captain and the
  other players aboard when the enemy strikes, including anyone who went across to board her.
  The captain keeps the remainder.
- A raid, its losses and its defence reward belong to the town attacked. Resident gifts, income
  from the barge and the night's accounts belong to that town too. A town starts with room for
  100 of each good. The first storeyard raises that to 600. Each further yard adds 500.
  A returning consignment that will not fit waits for space. While nobody is on the lake the
  amount in each store when the last person left is protected.
- Learning a craft is shared. Furniture packed away and parts made at a bench belong to the person
  who did the work. A private plan waits for its builder. Towns keep building from their own stores.
- A player can give to any nearby store. Only the owner, their clan and people named by that owner can take
  from it or build there. The owner can revoke access in the town book.

## Carrying goods

| Good | Weight per piece |
| --- | ---: |
| Rations, fish | 0.5 |
| Grain, maple sugar, linen dressing, stew, splitting wedge, beacon oil | 1 |
| Cloth, furs | 1.5 |
| Timber, tools | 2 |
| Stone, iron | 3 |

Crowns and personal equipment have no weight. Up to 200 there is no penalty. Above 200 the
player cannot run or jump. Walking and swimming slow evenly to half speed at 400. Steps, ladders,
boats, surfacing and doors keep working. A gathering stroke that would exceed 400 leaves the
resource in place. Dropped goods form a pile anyone can take from. Piles within three metres
merge on drop. Up to 400 piles persist with the lake and none expire.

The Tern carries two crates (200 pieces) and the Osprey eight (800). Freight reserves the slots
promised on the charter. Ship cargo is counted in pieces regardless of weight. A smaller ship
or a change of fittings cannot displace existing cargo.

An earned reward always fits somewhere. Crowns go straight into the purse. Goods fill the pack,
then the player's own ship if she is at that pier, then a personal balance in `p.held` that can
be collected at any harbour market. The game says how much is waiting and where to collect it.

## Opening and sharing storage

Use E or Xbox X on foot to open a nearby container. The inventory also lists nearby containers.
A ship's hold is available at its pier and to the captain aboard. A harbour market gives access
to the player's own waiting rewards. A visitor can see and add to a town store. Only people
who manage that town can take from it or rearrange it.

Both building views offer the small chest for eight timber and the large chest for twenty
timber and two iron. Neither needs a founding fire. A new chest is unlocked. Outside a town
anyone can use it. In town, the builder and the people who manage the town can use it.
Only the builder can lock or unlock it. Once locked, only the builder can open or dismantle it.
Keep within three metres. The lid stays open until the last person closes it or leaves.
Dismantling leaves the contents in a pile. If a new pile would exceed the lake's limit, the
chest stays intact.

The four crafted supplies stack in groups of 24 and can change hands through chests, stores
and piles. Other cargo stacks in hundreds. Equipped tools and gear stay with the player.
Counts determine what exists. Each pack, hold, store, chest and pile saves the squares of
its stacks in `lay`. Waiting rewards use `p.heldLay`. A transfer checks the current square,
quantity, access and distance on the server. Moving everything follows the order of the squares
and tells the player how many pieces stayed behind if space ran out.

## Starting a new lake

A lake from before the ownership system is renamed to `lake.before-<date>.json` and kept on the server. The server logs
the archive path and starts a new lake. It does not convert the old goods or change
`accounts.json`. Existing names and passwords still work. A damaged or unknown newer save
stays untouched.

## From the seam to the market

On the chart, open Resources, choose a deposit and select Uses. The same guide opens
from an inventory stack with Uses or U. Follow an ingredient back to its source or a
product forward to the equipment it improves. The guide reads the workshop recipes,
including both improvement grades, and local supply and demand.

For example, follow the nickel seam at West Arm Ridge. The brighter pockets yield
twice as much. A rock can come back before its nickel, which takes three lake days.
The same rock supplies a miner or a player. Either one can get there first.

1. Place a mine where the survey shows nickel. A crew works within 72 m, inside
   the town. Assign a miner under Work and select nickel or Best seam.
2. Set a foundry to pour billets, or bring them in by barge. After researching
   Armoury, select nickel steel. One nickel and two billets yield two nickel steel
   in the town store. The same recipe works by hand at a bellows furnace.
3. Set Keep at least under Stores. Automatic processing and shipping use the surplus.
   A player with access can still use reserved materials at the bench.
4. At a barge landing, preview a sale under Routes. Select Start this route to
   commit it. The estimate uses current prices. The sale uses the price on arrival,
   and the last delivery shows the actual proceeds after the trip home.

A barge carries 100 pieces. A hand wheels out up to 20 at a time. Valuable regional
goods such as nickel steel can go in lots of five. The minimum for each good comes
from `parcel` in `shared/routes.js`. The existing harbour markets, town boards and
store transfers handle these shipments.

Version 3 lakes keep their towns and cargo. On load, `fillBalances` moves former
workshop balances into the pack up to the player's unburdened weight and leaves
any excess for collection at a harbour market. Packed furniture stays personal.

## The eighteen towns
- Each makes two or three staples and wants three or four, as listed in `shared/market.js`. What it makes is cheap and what it wants is dear.
  Regional specialties also enter the daily shortages and gluts through `shared/market.js`.
- Prices are for a crate of 100. A price moves with every load and settles again within about a day of lake time (40 minutes). Selling the same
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

## Parcels and standing

A market trader packs a parcel in exchange for crowns or local goods.
Choose a buyer before leaving. The price travels with the parcel, even if
another sailor collects it from storage. Return it where it came from to get
the original payment back. Other markets pay two crowns.

Each sailor has separate standing with each of the seven peoples. A trader
uses their own people’s opinion, even in a mixed town. Selling wanted goods
or delivering a parcel builds trust. A friend pays up to 15% less and can
get up to 15% more for goods from elsewhere. The watch follows people it
distrusts. Below −60 the gate and pier guards attack on sight. Paying a fine
settles the warrant. It takes work to earn back trust.
