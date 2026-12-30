# Things to do

Use the usual settlement format. Add **doings** alongside props and finds. Keep IDs stable. Coordinates are local to the place. Use a path to the point where somebody stands. No imports needed.

```js
props:[{type:'sign',custom:'doors',x:0,z:0}],
doings:[
 {id:'guest',do:'listen',x:0,z:14,label:'Listen at the gate',
  lines:['A key turns.','Somebody tries the other keys.'],night:'A bolt slides home.'},
 {id:'lunch',do:'bribe',x:5,z:0,label:'Offer a biscuit',cost:{food:1},
  short:'She has seen the empty hand.',lines:['She steps aside.'],flag:'goose-fed'},
 {id:'rest',do:'sit',x:-4,z:0,a:0,label:'Sit on the rock',y:.48}
]
```

* Required fields are `id,do,x,z,label`. The E prompt defaults to a reach of 2.4 m. Use `reach` to change it. Height `y` above ground defaults to 0, or .45 for sit. For water use `level` in absolute metres above lake zero instead. A seat faces local +Z turned by `a` radians. Ordinary bench props already have seats.
* Verbs are `knock, ring, play, ride, climb, slide, dance, bribe, listen, shout, tow, row, sit, sign-on, donate, race, turn, vote, borrow, return, call, feed, wave, light, measure`. The label says exactly what is done. Give a reply in `lines` (a string or a list, cycling per player). Optional `winter, rain, night, again` take precedence over lines in that order. Use `hours:[20,5]` or `clear:true` to limit availability. Optional `sound` is a game sound key. For play, use `note:0` through 10. Use `order:1` through N on a run of play marks and `finish` on the last for a tune. For knock, `answer:2` knocks back twice. For shout, `words` is what the gorge keeps until tomorrow.
* In replies `{n}` counts your turns, `{all}` counts everybody's, `{feet}` starts at `feet` (default 12) and grows by one each turn. Set `shared:true` to cycle by everybody's count. Use `cost:{fish:1}` or `cost:{gold:1}` for a payment and `short` for refusal. Fish are stored as fish. Use `flag` for a personal tale, `needs` for a required tale, `shut` for refusal and `heard` for the ID of another place. No free goods.
* For a climb or crossing give `to:{x,z,y,a}` with y above ground at the destination, an optional facing as for sit. Give a way back. For row, tow or race give `to:{x,z}` on clear water. Start in a skiff and bring the same boat within 5 m to hear `finish` and earn the flag. A race also gives elapsed seconds. Allow room to turn away from the prompt to get out. A tow is a crossing objective. Any passenger or cargo model belongs to the place. For dance or ride the centre is x,z, `radius` defaults to 1.2. Motions are short and end where you started unless a crossing was specified.
* One each per place of the following props, using `{type:'sign',custom:'pickerel',x:0,z:0,a:0}`. The table lists built-in prompts. Optionally override a built-in prompt by putting its exact id in doings, supplying only the fields to change. Keep ground fairly level. Footprints below include approaches, in local metres.

| custom | width × depth | front and prompts |
| --- | --- | --- |
| goose | 7 × 4 | Bar across X at z=0, goose faces +Z at (0,1). Override doing biscuit for her reply or price. Default cost is one food. Any bribe opens the road for 15 seconds |
| doors | 26 × 26 | Twenty-three freestanding doors in rings. Approach from +Z. door-1 through door-23, one knocks first |
| pickerel | 6 × 18 | Nose +Z, board at (2,5), walk up from (0,8.85) or climb from (0,8.16) and back. measure, enter, leave |
| grand-stair | 8 × 10 | Five flights, up from (-1.5,3), fourth landing at +Z. Walk up freely. Supply clerk and booking |
| inland-light | 8 × 9 | climb from (0,3.88). ascend, descend |
| mary-bright | 8 × 17 | Bow +Z, board from (3.25,0). board, disembark, watch |
| carousel | 10 × 10 | ride from (0,4) |
| ballroom | 14 × 14 | dance at centre, clear nights. Supply piano if wanted |
| ice-hill | 10 × 19 | slide from (0,8) |
| drowned-roof | 9 × 13 | Set prop centre in water. Window on +Z. Supply your own doing at (0,6), level:0 |

Turn the fish or the steamer broadside to the approach. Leave a sight line down the last stretch of path. The props make a clearing around themselves, but branches can hang over the path. If you rotate a prop, its built-in prompts turn with it. Additional doings use place coordinates. Include the full approach and every prompt inside the place radius.

Use the usual settlement region imports. The plan assigns mark IDs as `do.` plus the doing ID. Replies and sound travel as site events. Lake counts are in `w.province.sites.state[place.id+'.do.'+doing.id]`. Each traveller's own counts live in the save only. A verb with no special movement uses the same cost, memory, sound and answer rules as the others.

## Paths through the bush

Set `wild:true` on the place to leave the trees, flowers, ponds and rocks alone, apart from the paths you draw. There is no automatic lawn, approach sign or roadside clearing. Use `sight:[[0,35,8],[-24,12,4]]` on any place for views to the middle. Each entry is a local x, z and **full width** in metres. It keeps trunks and boulders out, makes no track and leaves low growth alone. Allow a few extra metres for overhanging branches.

## Night visitors

On a person set `nightOnly:true` for every night or `nightOnly:'clear'` for dry nights. Give them three stations, e.g. `day:[[20,[2,1],"watches the dancing"],[23,[1,6],"turns the pages"],[2,[-3,1],"packs away"]]`. They walk in at 20 and are gone by 5, taking the path back before rain if they need dry weather. Set `arrive:[x,z]` in cover out of sight, or the most distant path end is used. Give each visitor their own stretch of path or entrance.

## Drifting stops

Use `on:'water'`, `size:'stop'`, `r:20` and one of these props at (0,0). The place centre is the landing in open water, deep enough to reach with a skiff. Give a loop of **local** waypoints starting at the landing. Include the return leg in your depth and reserve checks. A circuit takes `period` lake seconds (default 2400). There is no worn path across the water.

```js
waypoints:[[0,0],[80,10],[160,140],[12,180]],period:1800,
props:[{type:'sign',custom:'lending-raft',x:0,z:0}],
doings:[{id:'board',lines:['“Keep your thumb there.”','“You may take your thumb away.”']}]
```

* `lending-raft` has a seat at the front for `board`. Row alongside, board to borrow, then step off to cast off. The skiff keeps the raft still for up to a minute. Use `again` for a returning reader.
* `sleeper` has `board` at the stern and `tow` at the bow. Take the oars to tow. Bring him back to (0,0) to hear `finish`. He stays at home for three minutes before drifting off again. Set the landing as waypoint zero.
* Other doings move with the prop. Give them a `reach` of about 4 to 5 m for a rower. The waterline is `level:0`. Keep props and marks clear of every other place on the whole loop.

## The Slow Echo

Give each possible shout its own place to stand a few steps apart. Each is a fixed choice, for example `{id:'ferry',do:'shout',words:'Hold the ferry!',x:3,z:0,lines:'The water goes on running.'}`. Omit the label for a prompt quoting the exact words. Others hear the call. One full lake day later the gorge gives it back to anyone within 14 m of a shouting place. No action needed. It keeps the last 32 calls for a day after they fall due. No typed words are accepted.

## Survey and gorge

* `custom:'cord-map'` lays out forty metres of shore between red and white survey poles. Allow 44 × 20 m of fairly level ground. The tripod is at (4,4), the approach from +Z. Add your own doing and surveyor.
* `custom:'echo-rock'` gives a dry gorge a granite wall. The rock spans x from -16 to 16. The wings run out to z=16. Stand between them at (0,8), facing -Z. Leave 36 × 24 m. Give it your own shout marks.

## On the road

The travellers have no fixed map pin. Use `companyAt(id,w)` in `shared/wayfarers.js` for the position, facing and business at a given lake time. The server checks the distance again before recording the change under `road.<id>` in the lake's site book. All six have a single action on foot. The band also takes requests from a skiff.

| ID | Where to look | What changes |
| --- | --- | --- |
| circus | Highway 17 west of the old road. The five wagons travel from 8 until 17. | The bell calls the wire walker back for another crossing. |
| house | Highway 64, southbound at the start of the game | A fresh roller gains six metres in twelve seconds. The family keeps the distance. |
| band | The right of a different town pier each evening, from 18.30 | The band falls silent for a bass solo. |
| moose | Highway 535 | The moose steps to the willow and the drivers follow their road again. |
| race | East on 17, down 11 and 654, back by packet from Tarn | Daisy takes the lead. |
| postman | Highway 534 | Point back the way he came. He turns and carries the letter that way until another traveller offers directions. |

## Odd things seen

Put one row in `oddThings` in `shared/wonders.js` for each wonder. Use `site-id|voice|One short line.` with the actual site ID, or `road.<id>` for a travelling company. Keep the line true for someone who passed by without stopping to talk. Give away nothing about how to solve the place.

The server keeps the first meeting in the visitor’s private `oddDays` as an ID and lake time. Previous visits in older saves read “Earlier” until the next visit. Only a fixed place can leave a mark on the chart. Hearing a rumour leaves the line blank.

Choose an existing voice from `src/wonders/voices.js` or add a roll there. A worker cuts the samples on approach. Two can play at once through the usual effects bus. The stereo position follows the speaker, and canopy between the speaker and the listener takes off the treble. Keep the level check in `tests/wonders.test.js` against the quieter town bell take.
