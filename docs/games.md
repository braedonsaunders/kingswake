# Games

Sign in and choose **Continue** for your last game or **Games** to join another one. **New game** opens the starting points. The two Shanty Bay starts include making a character. **Keep my look** brings your appearance across. Equipment, skills and money come from the starting point.

Pause and choose **Invite a friend** to copy the link. Anyone with the link can join after signing in, so share a private link only with people you want to play with. The address after joining contains a different number. Use the link from the menu for invitations. Your server's account sign-up rules still apply.

**Change game** returns to the list. The owner can rename a game or delete it there. Recently deleted games can be restored for seven days. **Save a copy** in the pause menu takes a private copy of the whole game including everyone’s characters. **Start this over** brings everyone back to the original starting point with their current looks. Save a copy first to keep the old progress.

Once you’ve played on the main lake, choose **Games** and then **Save a copy** on its card to try something on your own. The copy includes everyone’s characters and progress. Only you can enter until you invite someone. Playing on the copy leaves the main lake unchanged.

The main game keeps running in an empty server. It cannot be restarted or deleted from these menus. Other games stop as soon as the last person leaves. They save on departure and close after two minutes. A server holds twenty games in addition to the main game. Up to four of them can be open at once.

## Running the server

Use the usual server command. Back up the entire data directory. Accounts and the main lake keep their old files. The games directory holds a private index and one directory per game. The index includes invitation secrets, access lists, starting points, current save filenames and return destinations. Never publish it. A restart commits a new generation in the index before retiring the old file.

The health header counts active players across all games. Local metrics include a games table keyed by id. An id in the logs grants no private access. Atlas data and surveys are shared. Use the game's scope for mutable place data, including when running a simulation outside the server. Keep new simulation state on the World or key caches by the World.

## Add a starting point

In server/starts.js, register a unique id and put a 640-pixel-wide WebP of the same name in public/games. Pick the next story job, month, day, clock time and a placement function. For example, a second visit to the November pier could use the existing pier setup.

```js
card('Winter on the lake','firstsnow','The first snow',
 'Walk down to the water at Still Water.',5,{
  month:11,day:5,time:680,
  chapter:'oak.stone',
  place(world,p,i){
   pier(world,p)
   p.goods.bannock=5
   p.gold=60
  }
 })
```

The world is made once. Placement runs for each new character, including later arrivals. Use the player index for separate places to stand. Create shared objects only once. Use real actions and inventory rules. Check the next journal target with two people, save, reload and run 600 turns with `node --test tests/games.test.js`.

## Checks

- `node --test tests/gameIsolation.test.js` compares two active games alone and interleaved over 2,000 turns.
- `node tests/games.mjs` drives two independent Chrome sessions through creation, invitation, movement, reload, owner actions and changing games. Use disposable accounts on its temporary server.
- `node --test tests/gameSaves.test.js` skips unless KINGSWAKE_CHECK_BASE points to a baseline source tree with its matching assets and KINGSWAKE_CHECK_SAVES lists disposable save copies by absolute path, separated by the platform path delimiter. Only equality is reported.
- `node tests/gameCost.mjs` opens real sockets against a new temporary server. Each pair sends movement ten times a second. The server measures simulation and state delivery and saves normally.

## Server measurements

One local run on an M5 Max, Node 26.14, with other work on the host. Each row adds games in the same process. Two active sockets per game, 200 movement rounds at each size, fresh characters on main, January, the ice camp and Haddo. The local metrics keep the last 600 turns per game, so earlier rooms include earlier samples. The times below are per game, main first, including state delivery. They exclude waiting for the event loop.

| Games | Players | RSS (MB) | JS heap used (MB) | Median turn (ms) | 95th percentile (ms) |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 954 | 324 | 1.04 | 1.48 |
| 2 | 4 | 789 | 294 | 1.02, 0.60 | 1.49, 1.41 |
| 4 | 8 | 903 | 323 | 0.99, 0.58, 0.55, 0.53 | 1.39, 1.30, 0.96, 0.90 |

The last two games added 114 MB of resident memory together. Reclamation during the run makes the first two RSS samples noisy. The four games used about 2.7 ms summed median work per 100 ms turn. At four games the 95th percentile start delay ranged from 3.1 to 5.5 ms. Cold entry on the busy host was much slower, with a 1.57 s 95th percentile delay in the first sample. All games share a Node event loop. A long synchronous action or a host stall can delay other games. These are local measurements with small saves, not a capacity guarantee for a pod.

## Evening reports

In a testing game, open Pause and type up to 240 characters beside **Something wrong here?** Press Enter or choose **Send**. When you see **Note saved**, the server has stored the note with your name, place, view, journal step and lake time. The note goes to the server operator. Other players do not see it in chat.

Run `node tools/evening.mjs <data-folder>` on the server to read the latest notes first. Add `main`, a game id or a quoted game name to read just that game. The release image includes the command. Wall times are UTC. Positions are x, y, z in metres, followed in the camera view by yaw and pitch in radians.

Each visit shows time connected. The longest tracked journal step counts time playing during that visit, including returns to the same step and excluding loading and menus. The report includes deaths before rescue, private action replies such as refusals, the same prompt pressed three times within eight seconds, and slow frames and stalls reported by the browser. A repeated prompt can also mean the player wanted to do something several times.

Each game's private evening.jsonl beside the save holds at most 200,000 bytes. Older entries roll off, with space reserved for notes. The server writes on notes, departures and shutdown and every 30 seconds while occupied. A restart keeps the report. Copying a game leaves the report behind. Keep these files private. They contain no chat history.
