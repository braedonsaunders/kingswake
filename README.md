# Kingswake

A first-person survival, building and sailing game for one to six players, played in a browser and set on the real Lake Nipissing in Ontario.

![A paddle steamer of the Thripp Line at dusk](docs/pictures/steamer.jpg)

The village on the south shore is burned and its people are gone. You have a canoe, 80 kilometres of lake, and seven peoples between you and whoever took them.

> The lake is being rebuilt as a grounded high fantasy on the `next` branch. What that will be is in [the design](docs/design.md). The list and pictures below show the version that is being played now.

- **The real lake.** The shoreline, islands, land heights and depths come from [public survey data](docs/geography.md), one metre in the game for each metre on the lake.
- **Real history where it happened.** 103 true stories, [each with its sources](docs/history.md). 70 of them can be found and watched on the spot.
- **Eighteen towns** with inns, markets, courts, card players, buskers, dogs and children who will race you to the end of the pier.
- **A great hall in every town, and you can walk straight in.** An upturned ship, a parliament where your vote counts, a floating chapel with a loon in it, seven bells you can play. The person who runs the place stands by the big chair. You may sit in it.
- **A trade in every town, with its doors open.** Plane a plank for a boat, weigh a goose with four weights, blow a glass float, print a newspaper about yourself, or lean over a model of the whole lake and put a pin in the place you want to see.
- **A town of your own.** Land on a shore, light a fire, and settlers arrive by boat. They fell the tree you pointed at and carry the log past you. When the place is worth it, a very polite raider comes to call. Pay him, outstare him, sink his boat on the way in, or stand at the store with your neighbours and their frying pans.
- **Ships.** Five hulls, broadsides, freight, races, and nineteen paddle steamers that can be ridden, hailed in the middle of the lake, or robbed. They can be stopped with a broadside too, and the Line sends somebody after you for it. A beaten ship can be boarded on foot: over the rail, sword in hand, until her deck is clear and somebody hauls down her colours. A friend can come too.
- **Islands with a bad name.** The Manitous have a burned hotel, a flooded mine and a rock that talks. Things go wrong for anybody who lands there. Finding out why is up to you, and so is what to do about it.
- **Weather, wildlife and night.** Fog, squalls, northern lights, and a bear with opinions about your food store.

| | |
| --- | --- |
| ![Boarding a steamer at the end of the pier](docs/pictures/pier.jpg) | ![Sturgeon’s Gate at midday](docs/pictures/saint-orra.jpg) |
| ![Stone Keel under northern lights](docs/pictures/night.jpg) | ![Evening fire in a player’s own town](docs/pictures/evening-fire.jpg) |
| ![Aiming a broadside](docs/pictures/broadside.jpg) | ![The Coppice Hen in Sylhaven](docs/pictures/inn.jpg) |
| ![The model of the lake in Still Water](docs/pictures/lake-room.jpg) | ![Blowing a glass float at Ash Isle](docs/pictures/glass.jpg) |

![A burned hotel on Great Manitou, seen from the lake at night](docs/pictures/manitou.jpg)

![Lake Nipissing in the game](docs/pictures/map.jpg)

## Play

To play, use a desktop browser with **WebGPU** and graphics acceleration enabled. Open the game over HTTPS, or use localhost or 127.0.0.1 on the server itself. An ordinary HTTP address on your home network will show the graphics help page. The server can run without a graphics card.

To host the game, install Node.js 22.12 or later. Everything the game needs is in this repository. It asks for no keys and calls no outside services.

```sh
npm ci
npm run build
npm start
```

Then open <http://127.0.0.1:4179/>. An Xbox controller works as soon as you press a button on it.

The server listens on loopback. `PORT` defaults to 4179. `KINGSWAKE_DATA` is the folder for saves, `data/` by default. `KINGSWAKE_BUILD` is the folder with the built game, `dist/` by default.

## Controls

| On foot | Controls |
| --- | --- |
| Move, jump, sprint, look | W A S D, Space, Shift, click to capture the mouse |
| Equipment, belt | I, then select an item and assign it with 1–8 |
| Empty hands, redraw last item | 0 or Y, or D-pad down |
| Interact, eat, journal, optional quests | E, Q, C, L |
| If wanted | Stow and pay with P or surrender with J |
| Attack, guard or steady bow, evade | Left click, right click, V |
| Aerial survey, build on foot, switch view | B, Shift + B, V |
| Plans on foot, pin preview, nudge plan | Tab or right click, F, arrow keys |
| Trestles, snap, rotate or cycle edge | T, Z, R |
| Pieces, material, storey, strip, copy | 1–9 or wheel, Q, E, X, middle click |
| House panels | B → House. Pick a foundation, then an edge, floor, stairs or roof. E works doors and ladders |
| Workshop | O near a completed deck or hearth hall. Drag, R to rotate, Enter to place, E to use |
| Deck elevation | [ and ]. Keep rise at zero to match a snapped trestle to the next floor |
| Dig, fill, change spade profile | Left click, right click, R |
| Adjust spade diameter | [ and ] or Shift and scroll. Each step changes the brush by 5 cm |
| Set, change or clear the height for Grade | X, [ and ], X |
| Fishing | K near water. Hold and release Space to cast. Strike when the float sinks |
| Chart, standing, shipyard, field guide | M, G, N, H |
| Swim | Shift for a fast stroke, X to dive, Space to surface. E claims a find, or pulls you onto an open pier edge |
| Row | A skiff lies at the end of every town pier. E takes the oars, W pulls, A D turn, S backs water, Shift for long strokes. She carries her way. A friend can sit in the stern. Craft one of your own to launch from any shore |
| Fullscreen | Alt/Option + Enter anywhere, F on foot, or the title, pause and settings buttons |
| Clean view, frame monitor | F2, F3 |

| Under sail | Controls |
| --- | --- |
| Helm, canvas, oars | A D, W S, up and down arrows |
| Trim, automatic trim, anchor | [ and ], U, Space |
| Camera, orbit, centre, track | V, left drag, Y or middle click, T |
| Aim and fire | Hold right mouse or G, aim over a rail to select its broadside, scroll to zoom, left click to fire. Release to lower the sight |
| Port, starboard, deck, stern | Q, E, X, Z |
| Round, chain, grape, hot shot | 1–4 |
| Crew orders, brace, repair, hunt | Tab, B, R, I |
| Chart, pilot, fast passage, all hands | M, P, N, hold Shift |
| Boarding | F throws the hooks, E goes over the rail, Q sends the marines, Escape cuts loose. On her deck: E at your own rail to go back, Space over the other one, E at the stern to haul down her colours |
| Land, board or dock, ship controls, pause menu | F, H, Escape |

In the sailing menu the world freezes while you are alone. When a friend joins, your ship drops anchor and time resumes. The regular on-foot menu leaves the world running.

## Build a cliff house

Both views share the entire catalogue. Pick a whole building or use **House** to build by hand. In first person, aim down to bring a plan closer. Look at the edge of a deck to extend it or fit a panel. Pin the preview to walk round it before you click. Press B to put the plans away.

On Xbox, D-pad down opens the survey. Click the right stick to switch views. View opens the catalogue, LB and RB change pages, and A selects. In the aerial view, A places the plan. On foot, hold Y and lean either stick to choose a piece. LT slows movement and aim, RT places, X turns, and clicking the left stick pins. The D-pad nudges a pinned plan. For panels, left changes material, right changes storey, up arms stripping for one piece and down copies. B exits.

Start with a pile deck. Snap an adjacent trestle to it across the drop with zero rise to carry the same floor level. Add floor finishes and put wall or window panels on the outside edges. Keep the interior edges open for a larger room. A ladder gives access from lower ground. Stairs lead up to a single walkable upper storey. Cutaway lets you work under a roof. Crew can add panels. The original installer or deck owner can replace them.

Open the workshop with O. Make a crafting table for two wood and one stone or buy it for four crowns. Use E to carve pins, then study Joinery and Smelting. Cast billets at a furnace and study Smithing to unlock a weapons bench. Furniture, stored goods and research are shared. Personal improvements from using a station last longer in a comfortable house.

## Play together

There is one lake on a server, and everybody who signs in is on it. Send a friend the address, or the address with the invite code in it if the server asks for one, and they choose a name and a password on the title screen. Up to six people can be on it at once, together or in turns.

Characters live on the server with the lake, one to a person. Your browser knows you after the first time; on another computer, sign in with the same name and password and you are where you left off. Each has their own gear, training, ship and fishing ledger. Terrain, stores, buildings and politics are shared.

The lake goes on while nobody is there. The towns work, build and trade, and everything that could go wrong waits until somebody is back: no raids, no hunger, no quarrels, nobody leaves, and the food and firewood are what they were.

## Check the game

`npm test` runs the simulation, network, movement and geometry suites. Browser tests use the pinned Playwright package and installed Google Chrome. Use disposable saves. The following server stays in its terminal until stopped with Control-C.

```sh
PORT=4181 KINGSWAKE_DATA="$(mktemp -d)" npm run dev
```

In another terminal, after building the production files, run the following commands individually.

```sh
export PLAYWRIGHT_SKIP_BROWSER_GC=1
node tests/play.mjs
CREW=1 node tests/sea.mjs
node tests/helm.mjs
node tests/swimming.mjs
node tests/joinery.visual.js
node tests/workshop.visual.js
node tests/justice.visual.js
node tests/quests.visual.js
node tests/shore.mjs
OUT=output/fishing node tests/angling.visual.js
QUALITY=high TRIPS=west-market,deep-forest node tools/frames.mjs
```

`tests/play.mjs` starts and stops its own server. So does `tests/shore.mjs`, using the built files. The frame recorder measures browser presentation and CPU submission, plus GPU time on devices with timestamp queries. Run `node tests/webgpu-entry.mjs http://127.0.0.1:4181` against a **production** server on that port to check that graphics help loads without downloading the game.

## Credits

[Renderer, tools, fonts, art and survey licences](docs/licences.md) · [Graphics](docs/graphics.md)

Lake, land and depths: contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario) and the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). Full notices are in [docs/geography.md](docs/geography.md).

The stories about Nipissing and Dokis First Nations come from published sources, most of them from the communities themselves. They have not yet been reviewed by either Nation. They are marked in [docs/history.md](docs/history.md), and corrections are welcome.

Most ground and wall textures start from [Poly Haven](https://polyhaven.com) (CC0). Voices, sounds and music were made with ElevenLabs. People are built from [MakeHuman](https://static.makehumancommunity.org) bodies and clothes and [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) faces; every author is named in [public/folk/CREDITS.md](public/folk/CREDITS.md). The guns start from five free models, credited in [public/guns/CREDITS.md](public/guns/CREDITS.md). Animals, props and paintings were made with image and 3D generation tools and finished by script. Fonts are Cinzel, Lora and Barlow Condensed under the Open Font License. The renderer is [three.js](https://threejs.org).

[Design](docs/design.md) · [Building a town](docs/holds.md) · [Geography](docs/geography.md) · [History](docs/history.md)

## Running your own server

`docker run -p 8080:8080 -v kingswake:/data ghcr.io/braedonsaunders/kingswake` is all of it: one process, one port, and one folder with the lake (`lake.json`) and its people (`accounts.json`) in it. Run a single copy, since the lake lives in its memory. `KINGSWAKE_PUBLIC=1` (set in the image) limits how many connections one address may open. 

Everybody signs in with a name and a password, and each has one character, kept in the lake under that name. Passwords are kept as scrypt hashes in `accounts.json` beside the lake, and nothing about them is in `lake.json`. `KINGSWAKE_PASSWORD=…` is an invite code that somebody new has to give once; leave it out and anybody with the address may join. A link that ends in `#invite=the-code` fills it in, so whoever you send it to only chooses a name and a password. If somebody forgets theirs, `node server/accounts.js forget <name>` lets them choose another the next time they sign in. Every push to `main` is tested, built, played once and released by `.github/workflows/release.yml`; the Kubernetes files are in `deploy/k8s`.
