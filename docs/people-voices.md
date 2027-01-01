# Voices of the six peoples

Regenerate from the game root with `node tools/audio/recast.mjs > docs/people-voices.md`. This reads the local cast, recording index and actual harbour plans. No recording service is involved.

## Recording order

1. Recast the named town speakers and quest contacts. Keep one distinctive performer per principal. In the orc pass start with Nell Hake, Rue Moss, Mogra and the other town speakers below. Keep language and accent where the scene calls for them.
2. Recast the officers, the two hunters and the road parties. Keep each officer across hiring, rescue and orders. Cut the shared prize and signal replies once per people.
3. Recast innkeepers, card players and shopkeepers. Split shared counter files by the new reader before replacing audio.
4. Record the village quest givers, then the remaining villagers and racers with the corresponding ambient cast. Give children only the young part. Resolve identities flagged below before recording twice.

There are **571 roles with indexed speech** under 566 distinct names, plus 10 roles with pending speech only. The 410 additional named residents in the last table share ambient words. Count each character at each location separately when scheduling a recast.

The named roles require 174522 recorded characters and 28025 pending characters if each has a separate performance. Counting each existing file path once gives 162744 recorded and 25921 pending. Shared and variable parts below are separate. Service charges are outside this count.

| Priority group | elf | dwarf | orc | vesk | gral | krell | Recorded | Pending | Roles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Town and quests | 8829 | 7598 | 7620 | 3290 | 661 | 0 | 19457 | 8541 | 40 |
| Officers | 1039 | 1028 | 1061 | 1076 | 1070 | 1069 | 6343 | 0 | 36 |
| Hunters and road | 79 | 65 | 281 | 0 | 0 | 0 | 425 | 0 | 5 |
| Inn and cards | 4873 | 2897 | 4218 | 3703 | 1342 | 0 | 17033 | 0 | 28 |
| Counters | 10343 | 6753 | 6168 | 5102 | 3854 | 1288 | 28785 | 4723 | 82 |
| Village quests | 2643 | 2370 | 5280 | 332 | 0 | 1567 | 9793 | 2399 | 40 |
| Villages | 19911 | 20860 | 32715 | 5809 | 15523 | 9230 | 91686 | 12362 | 338 |
| Racers | 335 | 237 | 169 | 169 | 90 | 0 | 1000 | 0 | 12 |
| Total | 48052 | 41808 | 57512 | 19481 | 22540 | 13154 | 174522 | 28025 | 581 |

People columns include recorded and pending text. Each spoken Unicode character counts once, including spaces and punctuation. Delivery notes, markup and narrator clips are excluded. “Other” counts distinct additional text in the person’s own dialogue lists outside these takes. It excludes quest prose, menu choices and ambient pools. This is a cast and script audit. It follows the speaker attached to each cue and excludes unattributed quotations. Review existing performances by ear before commissioning replacements.

| People | Roles | Recorded | Pending | Other dialogue | Shared residents |
| --- | --- | --- | --- | --- | --- |
| elf | 132 | 40238 | 7814 | 73395 | 76 |
| dwarf | 113 | 35665 | 6143 | 72202 | 85 |
| orc | 175 | 50088 | 7424 | 119381 | 113 |
| vesk | 52 | 18161 | 1320 | 24640 | 27 |
| gral | 67 | 20317 | 2223 | 45099 | 37 |
| krell | 42 | 10053 | 3101 | 26979 | 72 |

## Streaming baseline

Before recording the new parts, the unchanged index covers 12,571 clips. The full index is 875,754 bytes. The startup manifest is 5,008 bytes, with 36 line buckets, 94 speaker banks and 36 spare buckets fetched on demand. Node 26.14 retained about 14 KB per parsed manifest and 3.38 MB per full index. These estimates use the change in heap after garbage collection across 1,000 manifest copies and 12 index copies. They exclude decoded sound, which has its own 48 MB cache limit.

## Casting sheet

The release owner fills the empty recording IDs in `tools/audio/cast.json`. The four m parts and four f parts are adult men and women. The shared old and young parts must work for either sex. The young part is a child. The village thresholds are under 16 for children and 58 or older for elders. A child model always keeps a child’s voice. Until a slot has its own lines in `shared/strangers.js`, the game keeps the current readings. Pending lines use their own subtitles.

### Elves

| Slot | Direction |
| --- | --- |
| elf-m1 | Light tenor, evenly spaced vowels. Weighs the last word like a witness giving evidence. |
| elf-m2 | Low, reed clear. Keeps the rhythm of a long walk. A small lift marks the one disputed detail. |
| elf-m3 | Warm middle register, very near. A patient teacher who remembers exactly where the pupil went wrong. |
| elf-m4 | Bright carrying head voice. Fast on a warning, takes his time over the correction that follows. |
| elf-f1 | Dark velvet alto, measured and direct. Gives a century and a minute equal weight. |
| elf-f2 | Cool and precise. The faintest smile on a date or a number. Never hurry the end of a list. |
| elf-f3 | Airy onset, firm low finish. Knows the shore by ear. Leaves the listener time to hear it too. |
| elf-f4 | Full, resonant, quietly delighted by a good argument. Each qualification gets its own breath. |
| elf-old | Fine, weathered, almost transparent. No tremble. Can still call a name clean across a clearing. |
| elf-young | Child, high and intent. Copies an adult’s careful cadence until a new question bursts through. |

### Dwarves

| Slot | Direction |
| --- | --- |
| dwarf-m1 | Compact bass with a hard attack. Puts a little more weight on each item as the count mounts. |
| dwarf-m2 | Fast, nasal edge over a warm chest note. Gripes without stopping the work or losing the beat. |
| dwarf-m3 | Bright, square consonants. Quotes dimensions from memory. A rare extra beat before admitting error. |
| dwarf-m4 | Quiet rumble, sudden projection. Gives a compliment as tersely as a safety order. |
| dwarf-f1 | Low, brassy, brisk. Ends a bargain with the finality of a hammer coming down. |
| dwarf-f2 | Dry, clear middle voice. A tally keeper hearing two different sums. Clicks the last digit into place. |
| dwarf-f3 | Warm and rough at the edges. Can carry through a busy kitchen. Scolds in time with her hands. |
| dwarf-f4 | Light, focused, almost musical. Talks through a repair at speed. Slows down for the beautiful part. |
| dwarf-old | Thin whistle over a deep worn note. Still faster at a reckoning than anybody in the room. |
| dwarf-young | Child, earnest, slightly breathless. Gives the total first and has to go back for the rest. |

### Orcs

| Slot | Direction |
| --- | --- |
| orc-m1 | Bass, broad jaw. A dock foreman who can stop a winch with one word. Drops to a murmur for thanks. |
| orc-m2 | Lean, high and dry. Bites the verb off clean. The ruder he gets, the more pleased he is to see you. |
| orc-m3 | Chest full of smoke, slow breath. A kiln hand who lets the joke land while he gets back to work. |
| orc-m4 | Open, ringing baritone. Calls into a headwind. Laughs once through his nose, never at his own line. |
| orc-f1 | Low, grainy alto. Counts the wounded by name. Softens only when giving orders. |
| orc-f2 | Clear cutting edge. A quick intake of breath and the price is final. Sounds fondest when haggling. |
| orc-f3 | Round and steady, warm under the bluntness. Leaves a space for a reply even in a fight. |
| orc-f4 | Light rasp, brisk pace. A good shot who saves her breath. A threat comes out quieter than a greeting. |
| orc-old | Worn, level, close. Two short breaths for a long thought. A rebuke that makes room at the table. |
| orc-young | Child, bright and firm. Tries to sound gruff like a grown docker. Delight gives the act away. |

### Vesk

| Slot | Direction |
| --- | --- |
| vesk-m1 | Low, smooth and close. Holds the first s a fraction longer when testing the footing. |
| vesk-m2 | Soft bass with a dry grain. A ferryman who waits until the boat is still before he speaks. |
| vesk-m3 | Dark, narrow resonance. Even pressure through each word. Cuts the air off clean at danger. |
| vesk-m4 | Quiet and warm, lightly pitched up at the end. Offers terms and leaves a long space to accept. |
| vesk-f1 | Low, clear and level. Lets a soft s link the words. Keeps the same pace under threat. |
| vesk-f2 | Husky, intimate, a little breath at the edges. A warning travels just far enough for one listener. |
| vesk-f3 | Rounded contralto. Patient with strangers, exact about debts. Lands on the sum without emphasis. |
| vesk-f4 | Fine, cool thread of sound. Speaks in short groups between strokes. Stillness carries the question. |
| vesk-old | Hollow and low with a soft seam of air. Each pause lasts a little longer than expected. |
| vesk-young | Child, close and hushed. Practises being still. A tiny rush of s sounds when something moves. |

### Gral

| Slot | Direction |
| --- | --- |
| gral-m1 | Very deep, rounded onset. Let the note settle before the next word. Gentle even across a distance. |
| gral-m2 | Broad, sandy baritone. Long rests while he listens through his feet. Keeps the words plain. |
| gral-m3 | Low, almost a hum. Opens the vowels slowly. Concern comes through as a change in pressure. |
| gral-m4 | Clear middle note over deep resonance. Measures a space by calling into it, then waits. |
| gral-f1 | Heavy contralto, soft consonants. Paces each phrase to a long exhale. Makes bad news bearable. |
| gral-f2 | Warm and full, slow as a rising bell. A quiet upward turn when she recognises a step. |
| gral-f3 | Deep, dry and close. Lets a small sound interrupt her completely, then resumes at the same pitch. |
| gral-f4 | Wide low register, perfectly steady. Patient, literal instructions with space to do each thing. |
| gral-old | Faint rough vibration under a low note. Leaves time for the echo to die before continuing. |
| gral-young | Child, clear and round above a small chest hum. Repeats a sound slowly to feel how it changes. |

### Krell

| Slot | Direction |
| --- | --- |
| krell-m1 | Quick bright tenor. Calls the count down from a height. Drops out mid-breath to listen. |
| krell-m2 | Rough low edge with sudden upward leaps. Corrects his own boasts faster than anyone else can. |
| krell-m3 | Thin, far carrying, precise. Packs three details into one breath. An abrupt hush at movement below. |
| krell-m4 | Warm, fast and conspiratorial. A question trips over the previous answer. Stops dead at a signal. |
| krell-f1 | Clear and high, strong first syllables. Counts far to near, picking up speed on the approach. |
| krell-f2 | Sharp, smoky alto. A dare sounds like an invitation. Cuts the laugh short to check the wind. |
| krell-f3 | Light and quick with a ringing top note. Starts a second thought, dives back to finish the first. |
| krell-f4 | Bright, dry and incisive. Runs through a list in a rush. Gives the last item a silence of its own. |
| krell-old | Frayed edge to a penetrating call. Still quick on the count. No sound at all between bursts. |
| krell-young | Child, light and agile. Tries to get the whole story out before landing, then forgets the last word. |

## Named roles

“Reader” is the current cast key or the actor it borrows. The same actor can play unrelated people. Change the listed role only. The town roll uses `resident`, the inn, cards, counters and racers use the model’s household roll, and villages use the individual before the settlement. Shop stock and the town founders can differ from the keeper. The road group marked orcs identifies Gorza Splitoak although the walking model currently uses a human likeness. Dorn Flint’s individual dwarf entry takes precedence over his human settlement.

### Town and quests

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| elf | Giles Fir | Prison tailor • quest | elm | Giles Fir | 1024 | 392 | 988 |
| vesk | Tessik | Midwife and egg warden • quest | veil | Tessik | 1190 | 215 | 1232 |
| vesk | Lissk | Painter of decoys • quest | tarn | Lissk | 1211 | 97 | 1307 |
| elf | Clemency Vale | Keeper of the keys • quest | crown | Clemency Vale | 687 | 591 | 909 |
| dwarf | Glaum | Carver of stone • quest | white | Glaum | 1046 | 194 | 1264 |
| orc | Nell Hake | Ferry cook • quest | west | Nell Hake | 901 | 335 | 1010 |
| dwarf | Lark Hobnail | Ballad printer • quest | cairn | Lark Hobnail | 747 | 422 | 989 |
| dwarf | Mother Linnet | Abbess of Sturgeon’s Gate • quest | saint | Mother Linnet | 657 | 500 | 1063 |
| dwarf | Tom Little | Chimney blower • quest | lamp | Tom Little | 585 | 360 | 1131 |
| orc | Rue Moss | Ship’s fiddler • quest | drift | Rue Moss | 588 | 335 | 824 |
| orc | Mogra | Kiln captain • quest | kiln | Mogra | 739 | 173 | 1293 |
| orc | Odo Penn | Palace purveyor • quest | crown | Odo Penn | 211 | 701 | 1033 |
| elf | Joy Bell | Chime tuner • quest | bell | Joy Bell | 405 | 505 | 829 |
| orc | Ulgan Nineteeth | Brick counter • quest | kiln | Ulgan Nineteeth | 720 | 173 | 1153 |
| elf | Will Tern | Tree climber • quest | pine | Will Tern | 415 | 433 | 947 |
| dwarf | Sola Vir | Night tender • quest | lamp | Sola Vir | 827 | 0 | 1152 |
| elf | Sorrel Dellane | Maul maker • quest | oak | Sorrel Dellane | 813 | 0 | 1039 |
| elf | Myrtle Sael | Rosin grader • quest | pine | Myrtle Sael | 638 | 154 | 909 |
| elf | Tansy Wenlow | Raft measurer • quest | oak | Tansy Wenlow | 541 | 251 | 948 |
| dwarf | Lew Hart | Wreck bidder • quest | drift | Lew Hart | 652 | 125 | 785 |
| dwarf | Bram Tilt | Small weights | cairn | Bram Tilt | 776 | 0 | 1019 |
| orc | Jon Brack | Gate drummer • quest | thorn | Jon Brack | 609 | 165 | 1055 |
| orc | Nan Plumb | Army sutler • quest | elm | Nan Plumb | 245 | 392 | 988 |
| elf | Lord Alder | Master of road warrants • quest | elm | Lord Alder | 215 | 409 | 1017 |
| orc | Lord Thorn | Lord of Tusk Water • quest | thorn | Lord Thorn | 620 | 0 | 1204 |
| elf | Fara Nine | Voice of the blowers • quest | bell | Fara Nine | 614 | 0 | 853 |
| orc | Albi Lamb | Guest brother • quest | saint | Albi Lamb | 94 | 375 | 1022 |
| gral | Hroom | Finder of lost things • quest | white | Hroom | 208 | 164 | 1106 |
| elf | Moss Pellar | Keeper of the grove • quest | oak | Moss Pellar | 256 | 100 | 1026 |
| dwarf | Old Kitto | Nail seller • quest | ash | Old Kitto | 201 | 152 | 798 |
| gral | Uruul | Warden of the steps • quest | white | Uruul | 100 | 189 | 1347 |
| dwarf | Els Catlow | Mistress of lights • quest | lamp | Els Catlow | 182 | 81 | 1080 |
| orc | Dura Mudlark | Clay treader • quest | kiln | Dura Mudlark | 74 | 170 | 1272 |
| vesk | Mother Sesska | Mother of the reeds • quest | veil | Mother Sesska | 94 | 122 | 1330 |
| elf | Hart Oxley | Surveyor of pines • quest | pine | Hart Oxley | 106 | 90 | 934 |
| elf | Lorn Rust | Scrap buyer | bell | Lorn Rust | 81 | 109 | 852 |
| vesk | Ussha | Elected eel wife • quest | tarn | Ussha | 111 | 52 | 1246 |
| vesk | Rissek | Keeper of leeches | veil | Rissek | 109 | 0 | 1269 |
| dwarf | Jan Sedge | Weigher in common • quest | cairn | Jan Sedge | 91 | 0 | 1013 |
| vesk | Skeesh | Mender of traps • quest | tarn | Skeesh | 74 | 15 | 1212 |

### Officers

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gral | Orm | captain | Hired / Freed | Uruul | 192 | 0 | 0 |
| vesk | Sellen | gunner | Hired / Freed | Skeesh | 189 | 0 | 0 |
| krell | Pip Wing | boarding | Hired / Freed | folk-1 | 185 | 0 | 0 |
| vesk | Issi | captain | Hired / Freed | Rissek | 184 | 0 | 0 |
| krell | Tatter | gunner | Hired / Freed | Rue Moss | 184 | 0 | 0 |
| orc | Urra | gunner | Hired / Freed | Silke Redhand | 183 | 0 | 0 |
| gral | Belch | gunner | Hired / Freed | captain-3 | 182 | 0 | 0 |
| vesk | Raska | mage | Hired / Freed | Lissk | 182 | 0 | 0 |
| orc | Brak Fen | quartermaster | Hired / Freed | Jon Brack | 181 | 0 | 0 |
| dwarf | Dill Shale | bosun | Hired / Freed | Giles Fir | 180 | 0 | 0 |
| elf | Mallow Ash | bosun | Hired / Freed | Lorn Rust | 180 | 0 | 0 |
| elf | Sorren | mage | Hired / Freed | Odo Penn | 180 | 0 | 0 |
| gral | Rill | boarding | Hired / Freed | watch-north | 179 | 0 | 0 |
| krell | Vane | mage | Hired / Freed | Lord Alder | 179 | 0 | 0 |
| krell | Kite | quartermaster | Hired / Freed | Ames Drake | 178 | 0 | 0 |
| orc | Krag | bosun | Hired / Freed | Lew Hart | 177 | 0 | 0 |
| dwarf | Welkin | mage | Hired / Freed | Albi Lamb | 177 | 0 | 0 |
| orc | Dorr | boarding | Hired / Freed | Pike Summer | 176 | 0 | 0 |
| vesk | Saff | bosun | Hired / Freed | clerk | 176 | 0 | 0 |
| krell | Scree | bosun | Hired / Freed | watch-pine | 176 | 0 | 0 |
| dwarf | Dunnet | captain | Hired / Freed | Old Kitto | 175 | 0 | 0 |
| orc | Rusk | mage | Hired / Freed | Dura Mudlark | 175 | 0 | 0 |
| dwarf | Fenn Wick | gunner | Hired / Freed | Bryn | 174 | 0 | 0 |
| gral | Nine Fins | mage | Hired / Freed | Rufus Clay | 174 | 0 | 0 |
| vesk | Thess | quartermaster | Hired / Freed | Sim Senn | 174 | 0 | 0 |
| elf | Torrel | captain | Hired / Freed | Moss Pellar | 174 | 0 | 0 |
| gral | Gull Thief | quartermaster | Hired / Freed | Old teller | 172 | 0 | 0 |
| gral | Kettle | bosun | Hired / Freed | bandit-1 | 171 | 0 | 0 |
| vesk | Susk | boarding | Hired / Freed | Per | 171 | 0 | 0 |
| elf | Yew | boarding | Hired / Freed | Hart Oxley | 171 | 0 | 0 |
| orc | Gorren | captain | Hired / Freed | Lord Thorn | 169 | 0 | 0 |
| elf | Briar Quill | quartermaster | Hired / Freed | Will Tern | 167 | 0 | 0 |
| elf | Elva Lark | gunner | Hired / Freed | Sorrel Dellane | 167 | 0 | 0 |
| krell | Kes | captain | Hired / Freed | topman | 167 | 0 | 0 |
| dwarf | Orra Brass | quartermaster | Hired / Freed | Sola Vir | 163 | 0 | 0 |
| dwarf | Bron Nail | boarding | Hired / Freed | Bram Tilt | 159 | 0 | 0 |

### Hunters and road

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orc | Orr | Hunter | siege | folk-1 | 100 | 0 | 0 |
| orc | Gorza Splitoak | Ice cutters | road.orcs | Silke Redhand | 99 | 0 | 0 |
| orc | Ved | Hunter | siege | folk-2 | 82 | 0 | 0 |
| elf | Silrin Reed | Fish hawker | road.mews | watch-abbey | 79 | 0 | 0 |
| dwarf | Tharn Ashpot | Ore hauler | road.ore | watch-pine | 65 | 0 | 0 |

### Inn and cards

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gral | Ludo Pym | Innkeeper | white | folk-1 | 1036 | 0 | 0 |
| orc | Zotique | Innkeeper | kiln | qc-felix | 997 | 0 | 0 |
| orc | Pru Hesper | Innkeeper | saint | Els Catlow | 963 | 0 | 0 |
| dwarf | Ansgar | Innkeeper | lamp | Dura Mudlark | 945 | 0 | 0 |
| elf | Gwyn Alder | Innkeeper | bell | Bryn | 934 | 0 | 0 |
| dwarf | Télesphore Cobb | Innkeeper | drift | qc-don | 932 | 0 | 0 |
| elf | Bertil Winnow | Innkeeper | cairn | Lord Alder | 925 | 0 | 0 |
| vesk | Ephraim Cobb | Innkeeper | veil | Hollis Row | 923 | 0 | 0 |
| vesk | Philomène | Innkeeper | elm | qc-maude | 917 | 0 | 0 |
| elf | Fenella Sparrow | Innkeeper | pine | Glaum | 860 | 0 | 0 |
| orc | Hetty Harrow | Innkeeper | thorn | Adel March | 860 | 0 | 0 |
| elf | Tilda Marl | Innkeeper | oak | folk-6 | 855 | 0 | 0 |
| vesk | Jonquil Reede | Innkeeper | tarn | Lark Hobnail | 822 | 0 | 0 |
| orc | Cressida Quayle | Innkeeper | crown | captain-2 | 794 | 0 | 0 |
| dwarf | Gaunt Perrick | Cards | cairn | Hart Oxley | 401 | 0 | 0 |
| vesk | Corin Thatch | Cards | veil | Giles Fir | 398 | 0 | 0 |
| elf | Tansy Boot | Cards | oak | Tansy Wenlow | 362 | 0 | 0 |
| elf | Annis | Cards | elm | Nan Plumb | 342 | 0 | 0 |
| dwarf | Tolliver | Cards | drift | Skeesh | 339 | 0 | 0 |
| orc | Sallow | Cards | thorn | Lew Hart | 327 | 0 | 0 |
| vesk | Ivo Quince | Cards | crown | Odo Penn | 323 | 0 | 0 |
| vesk | Rafe Cotter | Cards | tarn | Sim Senn | 320 | 0 | 0 |
| gral | Pale | Cards | white | watch-abbey | 306 | 0 | 0 |
| dwarf | Moth | Cards | lamp | Sola Vir | 280 | 0 | 0 |
| orc | Ember Dunn | Cards | kiln | Ren Ash | 277 | 0 | 0 |
| elf | Merrow | Cards | pine | Mother Sesska | 255 | 0 | 0 |
| elf | Amity | Cards | saint | Mother Linnet | 246 | 0 | 0 |
| elf | Hake | Cards | bell | bandit-1 | 94 | 0 | 0 |

### Counters

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dwarf | Jules Picard | charts | elm | qc-pierre | 0 | 576 | 0 |
| krell | Rose Carrier | healer | saint | qc-kasandra | 0 | 576 | 0 |
| elf | Émile Proulx | fletcher | pine | qc-pierre | 0 | 576 | 0 |
| orc | Alice Leduc | market | kiln | qc-maude | 0 | 575 | 0 |
| elf | Irène Pilon | healer | pine | qc-maude | 0 | 575 | 0 |
| elf | Jeanne Bois | tanner | elm | qc-kasandra | 0 | 575 | 0 |
| elf | Luce Roy | market | saint | qc-maude | 0 | 572 | 0 |
| elf | Leah Pike | general | oak | Myrtle Sael | 477 | 0 | 0 |
| dwarf | May Rowan | general | lamp | Clemency Vale | 472 | 0 | 0 |
| elf | Hugo Watt | general | bell | Hollis Row | 470 | 0 | 0 |
| dwarf | Hugh Dale | cloth | cairn | Rufus Clay | 469 | 0 | 0 |
| vesk | Pearl Howe | general | tarn | Joy Bell | 466 | 0 | 0 |
| orc | Arthur Moss | gun | thorn | watch-north | 464 | 0 | 0 |
| elf | Gus Doyle | hardware | oak | watch-north | 463 | 0 | 0 |
| gral | Beth Rush | cloth | white | Joy Bell | 461 | 0 | 0 |
| elf | Kit Hawthorn | charts | crown | watch-north | 417 | 42 | 0 |
| elf | Ezra Green | general | pine | Sim Senn | 453 | 0 | 0 |
| elf | Yew Thimble | tanner | oak | Myrtle Sael | 417 | 32 | 0 |
| vesk | Rose Webb | gun | veil | Silke Redhand | 447 | 0 | 0 |
| orc | Albert Finch | gun | kiln | Dura Mudlark | 445 | 0 | 0 |
| orc | Eli Ford | general | elm | Dura Mudlark | 444 | 0 | 0 |
| gral | Martha Weeks | healer | crown | Silke Redhand | 392 | 48 | 0 |
| gral | Mary Page | general | saint | Jan Sedge | 440 | 0 | 0 |
| orc | Ida Lake | cloth | thorn | Jan Sedge | 435 | 0 | 0 |
| dwarf | Louis Bray | general | lamp | Bryn | 435 | 0 | 0 |
| elf | Flora Lee | general | bell | Glaum | 434 | 0 | 0 |
| dwarf | Alice Birch | general | elm | Lark Hobnail | 431 | 0 | 0 |
| vesk | Grace Beck | general | crown | Silke Redhand | 431 | 0 | 0 |
| gral | John Boyd | general | white | clerk | 431 | 0 | 0 |
| vesk | Sses Pike | market | tarn | Sorrel Dellane | 369 | 62 | 0 |
| orc | Peter Cole | general | thorn | Bram Tilt | 427 | 0 | 0 |
| elf | Agnes Snow | gun | pine | Nell Hake | 425 | 0 | 0 |
| elf | Leo Bird | cloth | drift | Bryn | 425 | 0 | 0 |
| vesk | Maud Kerr | general | veil | Rue Moss | 425 | 0 | 0 |
| dwarf | Ada Clay | gun | lamp | glassblower | 424 | 0 | 0 |
| elf | Finn Nash | gun | oak | Lew Hart | 424 | 0 | 0 |
| vesk | Tom Hume | cloth | veil | Bryn | 424 | 0 | 0 |
| orc | Helen Fry | hardware | crown | Mogra | 423 | 0 | 0 |
| orc | Leon Hart | general | kiln | Skeesh | 423 | 0 | 0 |
| vesk | Robert Brown | gun | tarn | clerk | 422 | 0 | 0 |
| elf | Walter Fox | gun | bell | Skeesh | 421 | 0 | 0 |
| elf | Bert Ray | cloth | pine | Hart Oxley | 420 | 0 | 0 |
| dwarf | Fred Leigh | general | cairn | Tom Little | 419 | 0 | 0 |
| gral | Stella Jay | general | white | Iris Quill | 419 | 0 | 0 |
| orc | Faye Frost | cloth | kiln | Glaum | 417 | 0 | 0 |
| vesk | Issa Sedge | healer | veil | Rue Moss | 370 | 46 | 0 |
| dwarf | Elsie Booth | general | cairn | Mogra | 414 | 0 | 0 |
| vesk | Emma Lamb | cloth | tarn | Sorrel Dellane | 413 | 0 | 0 |
| elf | Mabel Sharp | cloth | oak | Sorrel Dellane | 413 | 0 | 0 |
| orc | Ben Law | gun | saint | Lew Hart | 412 | 0 | 0 |
| gral | Fred West | baker | saint | Jon Brack | 369 | 43 | 0 |
| elf | Jane Hartley | general | drift | Vanna Tin | 411 | 0 | 0 |
| elf | Leth Moss | jeweller | bell | Mogra | 374 | 35 | 0 |
| orc | Hurk Strap | stable | thorn | Lew Hart | 374 | 34 | 0 |
| dwarf | Edwin Locke | jeweller | crown | Jon Brack | 369 | 37 | 0 |
| dwarf | Bran Foil | jeweller | cairn | Jon Brack | 369 | 35 | 0 |
| gral | Tom Nail | chandler | crown | Lew Hart | 374 | 25 | 0 |
| orc | Mok Halyard | chandler | drift | Jon Brack | 369 | 28 | 0 |
| dwarf | Alma Pike | chandler | lamp | Rue Moss | 370 | 26 | 0 |
| vesk | Isaac Drew | general | veil | Ames Drake | 369 | 0 | 0 |
| orc | Dora Wood | general | kiln | Lady Vey | 368 | 0 | 0 |
| elf | Olive Mills | general | pine | Joy Bell | 365 | 0 | 0 |
| dwarf | Guy Ross | general | saint | Old Kitto | 364 | 0 | 0 |
| krell | Edwin Price | cloth | crown | folk-1 | 362 | 0 | 0 |
| elf | Alfred Day | general | drift | Pike Summer | 357 | 0 | 0 |
| gral | Owen Dean | gun | white | Old Kitto | 353 | 0 | 0 |
| krell | Nora Pine | cloth | elm | Lady Vey | 350 | 0 | 0 |
| dwarf | Vera Sound | charts | drift | Joy Bell | 308 | 40 | 0 |
| dwarf | Cora Ash | gun | cairn | Nan Plumb | 346 | 0 | 0 |
| dwarf | Penny Hill | tanner | kiln | Joy Bell | 308 | 31 | 0 |
| vesk | Violet Bell | chandler | elm | Joy Bell | 308 | 28 | 0 |
| orc | Vera King | general | ash | Lark Hobnail | 271 | 0 | 0 |
| vesk | Noel Long | general | tarn | Per | 268 | 0 | 0 |
| elf | Alan Reed | general | oak | Pike Summer | 264 | 0 | 0 |
| dwarf | Amos Hill | cloth | lamp | folk-1 | 262 | 0 | 0 |
| gral | Will Marsh | gun | elm | Pike Summer | 262 | 0 | 0 |
| orc | Ruth Hare | general | thorn | glassblower | 259 | 0 | 0 |
| elf | Ellen Parks | cloth | bell | Lark Hobnail | 255 | 0 | 0 |
| vesk | Rekka Wren | fletcher | saint | glassblower | 211 | 43 | 0 |
| elf | Mina Stone | gun | crown | Lady Vey | 251 | 0 | 0 |
| dwarf | George Reed | jeweller | lamp | Pike Summer | 211 | 37 | 0 |
| gral | Uruk Deep | chandler | white | Pike Summer | 211 | 26 | 0 |

### Village quests

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| krell | Elzéar Pellerin | fire warden | wolseley-bush-lookout | qc-darren | 0 | 550 | 1196 |
| orc | Wilfrid Leduc | saw-filer & camp smith | casimir-saw-camp | qc-pierre | 458 | 0 | 979 |
| elf | Owen Kavanagh | hermit | the-hermits | Pike Summer | 417 | 0 | 1002 |
| krell | Duncan McAllister | duncan | daoust-ridge-waystation | Lord Thorn | 147 | 260 | 1119 |
| dwarf | Nazaire Nadeau | lime-barrel cooper & carter | lavigne-lime-works | qc-darren | 110 | 290 | 1017 |
| orc | Armand Charest | tug engineer | boompoint | qc-felix | 222 | 116 | 921 |
| vesk | Edgar P. Plum | fugitive pamphleteer | cedar-hider | Lord Alder | 218 | 114 | 1035 |
| dwarf | Delphine Caron | innkeeper | granite-bench | qc-maude | 330 | 0 | 1109 |
| elf | Father Ambroise Lajeunesse | pere-lajeunesse | st-jude-big-church | qc-old | 215 | 107 | 754 |
| orc | Rémi Tanguay | remi | boom-narrows | qc-louis | 312 | 0 | 919 |
| krell | Walter Finch | teamster | after-you | Rufus Clay | 307 | 0 | 1055 |
| orc | Mireille Beauchamp | mireille | cinder-switch | qc-myriam | 208 | 98 | 915 |
| orc | Gideon Hart | tanner | bark-yard | Bram Tilt | 304 | 0 | 855 |
| orc | Simone Ouellet | storekeeper | boom-narrows | qc-kasandra | 304 | 0 | 944 |
| krell | Alcide Lavoie | wheelwright | daoust-ridge-waystation | qc-pierre | 194 | 109 | 1004 |
| orc | Fergus McRae | fergus | boomhead | Lorn Rust | 207 | 94 | 834 |
| orc | Edwin Pym | edwin | hiding-bookkeeper | Lord Alder | 299 | 0 | 820 |
| orc | Martha Doyle | mill cook | vermilion-sawmill | cook | 296 | 0 | 878 |
| dwarf | Gordon Fraser | gordon | granite-bench | Lord Thorn | 294 | 0 | 944 |
| elf | Mikko Virtanen | mikko | pinebar-point | Lorn Rust | 291 | 0 | 854 |
| dwarf | Angus McTavish | lime burner | manitou-lime | clerk | 184 | 104 | 814 |
| elf | Toby Brennan | brennan | cedar-slip | Hollis Row | 285 | 0 | 797 |
| orc | Callum McNab | mill boss | boompoint | Uruul | 280 | 0 | 864 |
| dwarf | Pekka Salonen | assayer | copper-narrows | bosun | 184 | 92 | 937 |
| elf | Gaspard Lavoie | fish-packer clerk | pinebar-point | qc-felix | 171 | 104 | 833 |
| orc | Reverend Caleb Finch | caleb | all-saints-bush | Per | 274 | 0 | 845 |
| elf | Mairi Haldane | bookkeeper | cedar-slip | Els Catlow | 174 | 97 | 792 |
| dwarf | Eino Mäkinen | eino | granite-bench | Lord Alder | 270 | 0 | 838 |
| orc | Gideon McCrae | gideon | cinder-switch | Uruul | 96 | 174 | 903 |
| elf | Callum McLeod | callum | pinebar-point | Will Tern | 267 | 0 | 947 |
| orc | Enrico Bellini | enrico | cinder-switch | Lord Alder | 266 | 0 | 870 |
| orc | Télesphore Giroux | boom-man & tar-kettle caulker | wolseley-timber-slide | qc-darren | 266 | 0 | 732 |
| dwarf | Aldéric Beauchamp | tandem pedal-churn builder & mechanic | veuve-gander-creamery | qc-darren | 264 | 0 | 798 |
| orc | Angus MacRae | angus | boom-narrows | Lord Alder | 264 | 0 | 907 |
| orc | Bridget Muldoon | cookhouse boss | boompoint | Silke Redhand | 174 | 90 | 874 |
| elf | Callum MacQuarrie | callum | wasi-shingle-mill | Hart Oxley | 262 | 0 | 727 |
| elf | Lachlan Haldane | lachlan | cedar-slip | Lorn Rust | 253 | 0 | 849 |
| orc | Aino Salonen | camp cook | boomhead | Sorrel Dellane | 250 | 0 | 808 |
| dwarf | Gaston Deschamps | Royal Mail blacksmith | scollard-toll-smithy | qc-darren | 248 | 0 | 722 |
| orc | Hugh Callaghan | hugh | cinder-switch | Rufus Clay | 228 | 0 | 932 |

### Villages

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dwarf | Ira Craddock | first engineer | mary-bright | Odo Penn | 494 | 177 | 845 |
| orc | Zotique Plouffe | wagon road crossing bridge keeper | veuve-flagmans-trestle | Moss Pellar | 0 | 579 | 796 |
| dwarf | Barnaby Fisk | stranded postman | house-barge | clerk | 421 | 145 | 1318 |
| dwarf | Percy Blenkhorn | landscape painter | stop-easel-rocks | folk-2 | 363 | 199 | 656 |
| krell | Gord McAllister | section foreman | trestle-handcar | bosun | 373 | 188 | 832 |
| gral | Captain Alistair McCrae | retired barge engineer | monarch-drydock | Ansel | 145 | 409 | 1243 |
| dwarf | Rupert Gendron | retired river-driver | stop-fish-weigh-beam | qc-old | 235 | 296 | 559 |
| dwarf | Madame Elodie Gagnon | farmhouse mistress | house-barge | qc-julie | 290 | 237 | 1379 |
| gral | Gideon Pawl | chain greaser | chain-strider | Albi Lamb | 509 | 0 | 1141 |
| elf | Dorcas Fawcett | choir mistress | quiet-choir | folk-5 | 505 | 0 | 828 |
| gral | Father Luc Tessier | priest | the-steeple | qc-old | 497 | 0 | 1166 |
| krell | Évariste Lépine | escarpment signalman | escarpment-signal-tower | qc-darren | 495 | 0 | 1064 |
| dwarf | Hector Belanger | house mover | house-barge | qc-pierre | 275 | 216 | 1339 |
| gral | Beatrice Corbeau | glass-well hydrographer | glass-well-scow | Sorrel Dellane | 0 | 485 | 1182 |
| dwarf | Morag MacNab | signal-hand & ledger-keeper | listing-range-light | folk-4 | 320 | 162 | 1131 |
| dwarf | Murdoch MacNab | range-light keeper | listing-range-light | Hollis Row | 480 | 0 | 1195 |
| dwarf | Gédéon Brassard | master quarryman | mile-zero-quarry | qc-darren | 302 | 166 | 1076 |
| krell | Elsie Naylor | signal keeper | foghorn-point | Mother Sesska | 463 | 0 | 831 |
| dwarf | Clement Gagnon | porch angler | house-barge | qc-louis | 459 | 0 | 1227 |
| krell | Ovide Lajeunesse | retired county weighmaster | highway-69-toll-arch | qc-darren | 295 | 164 | 1000 |
| gral | Simeon Galt | wager keeper | ice-out-post | Ansel | 261 | 195 | 769 |
| krell | Calixte Morissette | canoe portage packer & tower-hand | wolseley-bush-lookout | qc-pierre | 454 | 0 | 1088 |
| dwarf | Owen Pringle | barge captain | mary-bright | Rufus Clay | 303 | 149 | 1148 |
| dwarf | Captain Archie McTavish | tug skipper | house-barge | Lord Thorn | 297 | 154 | 1233 |
| gral | Ernie Pottle | barrel-lasher | ice-hut-hamlet | Sim Senn | 448 | 0 | 988 |
| orc | Henri Beaudoin | sawyer | fallen-pine-saw | qc-pierre | 447 | 0 | 804 |
| gral | Arthur Bell | salvage diver | survey-barge | Old Kitto | 445 | 0 | 1142 |
| gral | Toby Stint | lookout and trumpeter | chain-strider | Lew Hart | 444 | 0 | 1141 |
| elf | Rémi Rochon | hermit | the-hermits | qc-darren | 155 | 280 | 834 |
| gral | Maudie Quirk | galley cook | chain-strider | baker | 434 | 0 | 1217 |
| dwarf | Fernand Guérin | herring-smoker & cooper | listing-range-light | qc-darren | 433 | 0 | 921 |
| krell | Aldo Marchetti | lorenzo | stop-granite-lookout | folk-3 | 322 | 110 | 506 |
| krell | Lottie Spicer | bridge clerk | half-bridge | Clemency Vale | 432 | 0 | 798 |
| vesk | Barnaby Rook | fog-bell keeper | mist-hook | captain-3 | 431 | 0 | 1231 |
| krell | Solange Bouchard | bush-cruiser & timber surveyor | wolseley-bush-lookout | qc-maude | 272 | 159 | 1097 |
| gral | Captain Phineas Calk | arch master | chain-strider | Moss Pellar | 426 | 0 | 1459 |
| gral | Nora Lindqvist | stove-shanty cook | ice-hut-hamlet | cook | 420 | 0 | 1229 |
| orc | Hector Bélanger | head crosscut sawyer | casimir-saw-camp | qc-felix | 258 | 159 | 1142 |
| dwarf | Gervais Richer | master kiln-burner | lavigne-lime-works | qc-pierre | 263 | 153 | 1111 |
| gral | Beatrice Plumb | survey clerk | chain-strider | Edra Flint | 415 | 0 | 1234 |
| vesk | Mireille Vasseur | blind-lot broker | mist-hook | Myrtle Sael | 411 | 0 | 1119 |
| orc | Odette Gagnon | shanty camp cook | casimir-saw-camp | qc-julie | 273 | 138 | 1039 |
| gral | Hector Pelletier | grapple and lantern winchman | glass-well-scow | qc-felix | 406 | 0 | 903 |
| elf | Hector Beaulieu | cooper & bandmaster | floating-pavilion | qc-darren | 401 | 0 | 1209 |
| elf | Émile Turcotte | beekeeper | the-tuned-hives | qc-darren | 394 | 0 | 1122 |
| gral | Benoit Pelletier | elder drydock shipwright | monarch-drydock | qc-don | 392 | 0 | 1174 |
| gral | Gilles Pelletier | bell-founder and ironmonger | monarch-drydock | qc-darren | 392 | 0 | 1162 |
| dwarf | Flora Wetherby | camp baker | granite-bake-oven | Nell Hake | 384 | 0 | 723 |
| orc | Malcolm Dunmore | pit sawyer | stop-saw-pit | Ansel | 378 | 0 | 674 |
| krell | Sylvester Gowdy | retired lineman | listening-poles | Rufus Clay | 227 | 148 | 802 |
| elf | Gaspard Leduc | cornetist | floating-pavilion | qc-felix | 372 | 0 | 1034 |
| krell | Eugène Morissette | carter | after-you | qc-old | 230 | 138 | 899 |
| krell | Cyril Hawkes | cyril | stop-granite-lookout | Skeesh | 254 | 113 | 465 |
| dwarf | Alvin Truelove | shoal listener | singing-bar | Lorn Rust | 362 | 0 | 824 |
| elf | Rowland Harbison | canoe mender | stop-canoe-crib | Lord Thorn | 360 | 0 | 671 |
| gral | Maren Lindqvist | marine clerk | survey-barge | folk-6 | 359 | 0 | 978 |
| orc | Odilon Bélanger | camp cook | wanigan-village | qc-darren | 359 | 0 | 988 |
| krell | Minnie Snelgrove | carousel keeper | windmill-carousel | Tessik | 358 | 0 | 702 |
| krell | Aurore Bérubé | innkeeper | daoust-ridge-waystation | qc-julie | 228 | 129 | 1090 |
| dwarf | Célina Fortier | whitewash & slaking hand | lavigne-lime-works | qc-maude | 198 | 158 | 1043 |
| elf | Séraphin Couture | parish wheelwright | stop-choir-cart | qc-darren | 356 | 0 | 891 |
| gral | Clovis Gauthier | ice-hut elder | ice-hut-hamlet | qc-darren | 234 | 118 | 1232 |
| orc | Odette Tremblay | berry-picker | blueberry-pickers | qc-maude | 352 | 0 | 942 |
| orc | Toby Marsh | river smith | wanigan-village | Lorn Rust | 352 | 0 | 867 |
| orc | Ephraim Keddy | charcoal burner | stop-charcoal-stack | Moss Pellar | 350 | 0 | 620 |
| gral | Réjean Gagné | rejean | pickerel-shoal-camp | qc-felix | 350 | 0 | 1056 |
| orc | Callie MacLeod | boom boss | wanigan-village | cook | 348 | 0 | 990 |
| orc | Agnes Fairbairn | chandler | tallow-dipping-rack | Joy Bell | 345 | 0 | 707 |
| elf | Oswald Kettlewell | stone fencer | split-cedar-maze | Lord Thorn | 345 | 0 | 715 |
| orc | Gérard Villeneuve | depot clerk | amateewakea-depot | qc-don | 234 | 108 | 1068 |
| elf | Owen MacWhirter | harp tuner | callander-driftwood-piano | Uruul | 341 | 0 | 713 |
| elf | Céleste Moreau | dance mistress | floating-pavilion | qc-maude | 340 | 0 | 1175 |
| elf | Hattie Zwicker | beekeeper | bears-beehive-frame | Mother Linnet | 340 | 0 | 633 |
| gral | Toby Marceau | dry-boots river draftsman | glass-well-scow | qc-louis | 216 | 124 | 927 |
| orc | Alphonse Royer | shanty foreman | pine-shanty | qc-darren | 229 | 109 | 888 |
| elf | Alphonse Royer | shanty foreman | sugar-camp | qc-darren | 338 | 0 | 920 |
| elf | Caleb Braddock | orchardist | grafted-apple-tree | Uruul | 338 | 0 | 667 |
| orc | Jean-Luc Poirier | timber scaler | boompoint | qc-don | 338 | 0 | 795 |
| elf | Beatrice Cowl | dance mistress | pine-ballroom | Mogra | 336 | 0 | 851 |
| vesk | Moïse Cloutier | marsh guide | cattail-hunters | qc-pierre | 332 | 0 | 834 |
| elf | Aline Desjardins | sugar-maker | maple-arch-stones | qc-maude | 331 | 0 | 862 |
| orc | Alcide Desrosiers | head canoe guide | portage-guide-camp | qc-felix | 222 | 108 | 1033 |
| gral | Captain Redge Harker | salvager | reef-salvagers | Dura Mudlark | 329 | 0 | 898 |
| vesk | Man in the Navy Coat | quiet buyer | mist-hook | Lorn Rust | 329 | 0 | 835 |
| krell | Thérèse Lavoie | shingle sawyer | daoust-ridge-waystation | qc-maude | 207 | 121 | 968 |
| orc | Rémy Bouchard | millwright | pike-rapids-mill | qc-don | 327 | 0 | 902 |
| elf | Malcolm Finlay | fiddler | pine-ballroom | captain-3 | 190 | 136 | 750 |
| elf | Gérard Charron | sugar-maker | sugar-camp | qc-felix | 325 | 0 | 872 |
| elf | Lucille Charron | sugar-maker | sugar-camp | qc-maude | 325 | 0 | 807 |
| vesk | Alcide Bouchard | bush trapper | trapper-beaver-creek | qc-don | 324 | 0 | 908 |
| vesk | Claire Henderson | claire | moving-family-camp | cook | 324 | 0 | 879 |
| elf | Evelyn Halstead | landscape painter | birch-painters | baker | 213 | 111 | 965 |
| vesk | Reginald Graves | sportsman | cattail-hunters | Ames Drake | 323 | 0 | 790 |
| elf | Réjean Dufour | mill hand | sugar-camp | qc-louis | 323 | 0 | 839 |
| elf | Barnabas Quinn | hoof-liniment distiller | moonshine-hollow | Uruul | 322 | 0 | 913 |
| orc | Maren Trelawney | collier | birch-hearth-ring | Sorrel Dellane | 322 | 0 | 613 |
| vesk | Édouard Lemieux | botany assistant | herbarium-camp | qc-louis | 214 | 108 | 855 |
| krell | Édouard Paquette | stage driver | daoust-ridge-waystation | qc-darren | 194 | 127 | 932 |
| elf | Claude Beaulieu | claude | callander-painters | qc-felix | 320 | 0 | 796 |
| vesk | Dr. Beatrice Holloway | botanist | herbarium-camp | folk-5 | 319 | 0 | 939 |
| orc | Florent Brisson | trapper | hemlock-trappers | qc-felix | 319 | 0 | 786 |
| gral | Nora MacLeod | toll-keeper | strait-ferry | Lark Hobnail | 319 | 0 | 898 |
| dwarf | Émile Tremblay | emile | granite-bench | qc-felix | 319 | 0 | 789 |
| elf | Ida Holm | ida | pinebar-point | Mother Sesska | 318 | 0 | 837 |
| vesk | Caleb Henderson | caleb | moving-family-camp | Bram Tilt | 317 | 0 | 811 |
| gral | Céline Roy | celine | strait-ferry | qc-maude | 317 | 0 | 973 |
| dwarf | Lucie Caron | lucie | granite-bench | qc-myriam | 315 | 0 | 930 |
| orc | André Leduc | andre | redpine-loggers | qc-felix | 313 | 0 | 763 |
| dwarf | Garrett Trevithick | prospector | iron-flank-dig | Odo Penn | 313 | 0 | 820 |
| elf | Amos Pledger | echo keeper | slow-echo | watch-pine | 311 | 0 | 833 |
| dwarf | Tamsin Reid | tamsin | iron-flank-dig | Hroom | 197 | 114 | 864 |
| dwarf | Duncan McCrae | cordwood contractor | tug-wooders-cove | clerk | 209 | 101 | 753 |
| krell | Fergal Tierney | paddy | escarpment-survey-fly | Tom Little | 310 | 0 | 780 |
| orc | Colin Fraser | colin | redpine-loggers | folk-1 | 197 | 112 | 825 |
| gral | Davy Baird | davy | callander-ice-wharf | Tom Little | 309 | 0 | 707 |
| elf | Irving McAllister | bark-peeling boss | hemlock-peelers | bosun | 198 | 111 | 1003 |
| krell | Odette Savard | spruce-beer brewer | sugar-camp-ridge | qc-maude | 308 | 0 | 789 |
| gral | Pat McGinty | pat | booth-cutters-camp | Odo Penn | 308 | 0 | 780 |
| orc | Ruth Bellamy | parish elder | all-saints-bush | Joy Bell | 308 | 0 | 775 |
| vesk | Yves Gagnon | yves | herb-root-camp | qc-darren | 202 | 106 | 920 |
| orc | Benoît Vachon | benoit | hollow-rock-fugitive | qc-pierre | 198 | 109 | 998 |
| elf | Beatrice Haddon | patron & camp manager | birch-easel-camp | Silke Redhand | 306 | 0 | 983 |
| elf | Eileen O’Connor | beekeeper | stop-bee-bench | Joy Bell | 176 | 129 | 845 |
| vesk | Ezra Pettigrew | wandering beekeeper | beaver-meadow-bees | Uruul | 204 | 101 | 1037 |
| orc | Gaston Desrosiers | gaston | portage-guide-camp | qc-darren | 215 | 90 | 950 |
| gral | Baptiste Morin | baptiste | fishermen-shoal-point | qc-felix | 304 | 0 | 818 |
| orc | Montague Pritchard | runaway purser | hiding-deserter | Bram Tilt | 304 | 0 | 942 |
| orc | Pearl Hart | tanner apprentice | bark-yard | Rue Moss | 304 | 0 | 851 |
| orc | Walter Phipps | walter | cinder-switch | Hollis Row | 304 | 0 | 926 |
| dwarf | Aimée McTavish | herbal distiller | tamarack-still | captain-2 | 303 | 0 | 844 |
| gral | Boyd Henderson | boyd | pickerel-shoal-camp | Skeesh | 199 | 104 | 1019 |
| elf | Arthur Vance | arthur-v | ochre-ledge-painters | Bryn | 195 | 107 | 1047 |
| vesk | Benny Henderson | Child • benny | moving-family-camp | young-1 | 195 | 107 | 607 |
| orc | Céleste Ouellet | celeste | boom-narrows | qc-myriam | 302 | 0 | 965 |
| orc | Ewan MacBride | ewan | hemlock-trappers | Ames Drake | 302 | 0 | 766 |
| elf | Octave Pelletier | octave | st-jude-big-church | qc-darren | 302 | 0 | 669 |
| elf | Duncan Shaw | boatwright | pinebar-point | Pike Summer | 301 | 0 | 854 |
| dwarf | Rory MacDougall | cook & boatman | copper-narrows | Odo Penn | 301 | 0 | 879 |
| dwarf | Trevor Penhallow | trevor | copper-narrows | watch-pine | 301 | 0 | 877 |
| krell | Clement Pomeroy | weather clerk | weather-office | Rufus Clay | 300 | 0 | 793 |
| vesk | Remy Lachance | remy | trapper-beaver-creek | qc-louis | 196 | 104 | 801 |
| vesk | Bernard Penny | sportsman | cattail-hunters | Lorn Rust | 299 | 0 | 891 |
| orc | Niall MacDonald | niall | redpine-loggers | watch-fort | 299 | 0 | 855 |
| dwarf | Nora MacAllister | creekside laundress | stop-wash-boiler | folk-6 | 163 | 136 | 845 |
| dwarf | Rufus Pettigrew | prospector | nickel-prospectors | Lord Alder | 299 | 0 | 863 |
| orc | Yvon Martel | depot smith | amateewakea-depot | qc-pierre | 299 | 0 | 792 |
| gral | Benji Tate | salvage hand | reef-salvagers | topman | 298 | 0 | 804 |
| elf | Maggie Quinn | maggie | moonshine-hollow | Silke Redhand | 195 | 103 | 794 |
| elf | Walter Broom | landscape painter | birch-painters | Bram Tilt | 298 | 0 | 883 |
| elf | Gilles Boudreau | retired foreman | quitting-time-rock | qc-don | 193 | 104 | 769 |
| dwarf | Graham Reid | graham | rust-seam-prospectors | Albi Lamb | 297 | 0 | 931 |
| orc | Hannah Kell | settler wife | stump-movers | Maud Lye | 297 | 0 | 835 |
| dwarf | Lorenzo Conti | lorenzo | granite-bench | captain-1 | 297 | 0 | 954 |
| orc | Sanna Korhonen | camp cook & tally-keeper | ties-and-tallow | Sorrel Dellane | 189 | 108 | 818 |
| elf | Väinö Koskinen | choir tenor | finnish-choir-stage | Pike Summer | 297 | 0 | 824 |
| elf | Basil Haddon | basil | birch-easel-camp | Bram Tilt | 296 | 0 | 897 |
| krell | Nadine Bérubé | freight clerk | daoust-ridge-waystation | qc-myriam | 87 | 209 | 1113 |
| gral | Sylvie Pelton | sylvie | fishermen-shoal-point | watch-abbey | 296 | 0 | 816 |
| orc | Thomas Kell | thomas | stump-movers | Giles Fir | 296 | 0 | 993 |
| orc | Raoul Picard | trapper | red-creek-trappers | qc-pierre | 295 | 0 | 802 |
| elf | Ti-Paul Charron | pin-carver | sugar-camp | qc-pierre | 295 | 0 | 721 |
| elf | Delbert Squires | delbert | hemlock-peelers | folk-3 | 294 | 0 | 955 |
| orc | Duncan Fraser | duncan | amateewakea-depot | Bram Tilt | 294 | 0 | 911 |
| orc | Pat Kelly | camp teamster | pine-shanty | watch-north | 192 | 102 | 785 |
| gral | Wilfred Thibodeau | wilfred | ice-cutters-shanty | qc-pierre | 294 | 0 | 1022 |
| dwarf | Aristide Caron | aristide | granite-bench | qc-old | 293 | 0 | 858 |
| orc | Émile Beaudoin | emile | cedar-point-trappers | qc-louis | 293 | 0 | 914 |
| orc | Bridie Doyle | cookhouse matron | cinder-switch | Clemency Vale | 292 | 0 | 833 |
| elf | Vernon Phipps | vernon | callander-painters | Bram Tilt | 292 | 0 | 710 |
| dwarf | Barney Tregoning | Cornish prospector | hematite-prospectors | Hart Oxley | 99 | 192 | 807 |
| dwarf | Ilmari Mäkinen | ilmari | rust-seam-prospectors | folk-2 | 291 | 0 | 985 |
| dwarf | Tomasz Kowalski | tomas | granite-bench | Skeesh | 290 | 0 | 825 |
| orc | Fergus Bain | trapper | red-creek-trappers | Bryn | 183 | 106 | 804 |
| dwarf | Giacomo Rossi | miner | nickel-prospectors | Odo Penn | 289 | 0 | 814 |
| vesk | Gord Pettigrew | gord | beaver-meadow-bees | topman | 289 | 0 | 1018 |
| elf | Raymond Côté | raymond | hemlock-peelers | qc-felix | 289 | 0 | 933 |
| orc | Hughie MacKinnon | sawyer | pine-shanty | Jon Brack | 288 | 0 | 714 |
| gral | Jack McCrae | old-jack | callander-ice-wharf | Ansel | 288 | 0 | 809 |
| orc | Simone Labelle | simone | blueberry-pickers | qc-kasandra | 186 | 102 | 757 |
| orc | Telesphore Gauthier | telesphore | loggers-birch-hollow | qc-felix | 288 | 0 | 718 |
| orc | Väinö Korhonen | broadaxe lead | ties-and-tallow | watch-north | 288 | 0 | 835 |
| elf | Yvonne Charette | head berry picker | south-shore-berry-pickers | qc-maude | 82 | 206 | 775 |
| krell | Aline Simard | builder | the-porch | qc-julie | 287 | 0 | 860 |
| gral | Hervé Thibodeau | herve | ice-cutters-shanty | qc-louis | 287 | 0 | 1062 |
| dwarf | Mabel Vance | herbalist | granite-bench | Tansy Wenlow | 287 | 0 | 876 |
| vesk | Maggie Henderson | Child • maggie | moving-family-camp | Sola Vir | 287 | 0 | 627 |
| vesk | Marta Lind | herbalist | herb-root-camp | Tessik | 287 | 0 | 907 |
| dwarf | Soren Lind | soren | sooty-point | folk-2 | 287 | 0 | 779 |
| krell | Celeste Landry | celeste | sugar-camp-ridge | qc-kasandra | 286 | 0 | 838 |
| elf | Félix Desrosiers | felix | ochre-ledge-painters | qc-felix | 188 | 98 | 1021 |
| orc | Gus Lindholm | boss faller | redpine-loggers | watch-quay | 286 | 0 | 862 |
| orc | Jules Mercier | bark-peeler | bark-yard | qc-felix | 216 | 70 | 794 |
| orc | Marta Lind | herbalist | pike-rapids-mill | Tessik | 286 | 0 | 507 |
| dwarf | Owen Davies | owen | tug-wooders-cove | topman | 286 | 0 | 743 |
| gral | Tobias Lindholm | lake whitefish netter | ice-fishers-island | Lord Thorn | 286 | 0 | 781 |
| gral | Angus MacLeod | net captain | pickerel-shoal-camp | bosun | 285 | 0 | 981 |
| elf | Julian Vance | landscape painter | painter-durrell-point | clerk | 285 | 0 | 958 |
| orc | Louise Gagnon | louise | cinder-switch | qc-kasandra | 285 | 0 | 873 |
| gral | Marek Zielinski | wharfinger and ice boss | callander-ice-wharf | watch-pine | 285 | 0 | 735 |
| dwarf | Seppo Korhonen | prospector | rust-seam-prospectors | Lord Alder | 285 | 0 | 996 |
| orc | Walter McKay | millwright | vermilion-sawmill | Albi Lamb | 285 | 0 | 906 |
| orc | Aino Koskinen | herbalist | boompoint | Edra Flint | 284 | 0 | 761 |
| orc | Eero Korhonen | eero | loggers-birch-hollow | folk-1 | 192 | 92 | 699 |
| krell | Hamish Cruickshank | hamish | prospector-mica-ridge | Dura Mudlark | 284 | 0 | 843 |
| gral | Ole Nystrom | diver & rigger | reef-salvagers | Ames Drake | 182 | 102 | 775 |
| dwarf | Nigel Finch-Smythe | nigel | copper-narrows | folk-3 | 174 | 109 | 975 |
| orc | Paddy Nolan | paddy | boom-narrows | Hollis Row | 283 | 0 | 913 |
| elf | Théo Marchand | theo | south-shore-berry-pickers | qc-louis | 220 | 63 | 599 |
| elf | Eulalie Gagnon | eulalie | st-jude-big-church | qc-maude | 203 | 79 | 700 |
| gral | Joe Belcourt | boy-joe | booth-cutters-camp | Lew Hart | 175 | 107 | 635 |
| orc | Silas Grigg | silas | boomhead | folk-2 | 181 | 101 | 791 |
| orc | Yves Gagnon | yves | pike-rapids-mill | qc-darren | 282 | 0 | 471 |
| orc | Barney Quinn | barney | boomhead | Lord Thorn | 281 | 0 | 802 |
| dwarf | Dougal McTavish | distiller | tamarack-still | Ansel | 281 | 0 | 845 |
| gral | Petrus Lindholm | petrus | ice-fishers-island | Hollis Row | 281 | 0 | 779 |
| elf | René Pelletier | galley cook | pinebar-point | qc-darren | 170 | 111 | 846 |
| orc | Ben Kell | Child • ben | stump-movers | topman | 280 | 0 | 860 |
| dwarf | Henri Beaulieu | henri | tug-wooders-cove | qc-felix | 280 | 0 | 738 |
| elf | Martha Morrison | mrs-morrison | st-jude-big-church | Tessik | 280 | 0 | 718 |
| orc | Pat Corrigan | pat | stump-road-loggers | Per | 280 | 0 | 946 |
| orc | Pete Sullivan | redpete | boomhead | Ames Drake | 197 | 83 | 743 |
| elf | Finn McLeod | finn | pinebar-point | Skeesh | 279 | 0 | 905 |
| gral | Gordon Pelton | sturgeon netter | fishermen-shoal-point | Rissek | 195 | 84 | 785 |
| orc | Louis-Marie Beaulieu | louis-v | amateewakea-depot | qc-old | 279 | 0 | 955 |
| krell | Trevor Polglase | Cornish prospector | prospector-mica-ridge | Albi Lamb | 279 | 0 | 890 |
| orc | “Big Dan” MacIntyre | big-dan | stump-road-loggers | Bryn | 279 | 0 | 1025 |
| orc | Armo Korhonen | armo | ties-and-tallow | folk-1 | 278 | 0 | 807 |
| dwarf | Maeve Dunn | storekeeper | granite-bench | Adel March | 278 | 0 | 904 |
| elf | Martha O’Neil | martha | pinebar-point | Tansy Wenlow | 278 | 0 | 818 |
| dwarf | Paavo Laine | paavo | granite-bench | Rissek | 277 | 0 | 887 |
| orc | Sammy Tremblay | cookee | stump-road-loggers | qc-louis | 181 | 96 | 912 |
| orc | Toussaint Beaudoin | winter trapper | cedar-point-trappers | qc-darren | 277 | 0 | 932 |
| orc | Baptiste Leduc | baptiste | boom-narrows | qc-pierre | 276 | 0 | 942 |
| elf | Bess Corrigan | bess | pinebar-point | folk-4 | 190 | 86 | 957 |
| orc | Harold Vance | company clerk | boomhead | watch-fort | 172 | 104 | 808 |
| orc | Noel Desjardins | noel | loggers-birch-hollow | qc-louis | 276 | 0 | 748 |
| dwarf | Célina Robillard | corduroy toll-keeper & postmistress | scollard-toll-smithy | qc-maude | 275 | 0 | 718 |
| dwarf | Hughie MacLean | hughie | manitou-lime | Skeesh | 275 | 0 | 673 |
| orc | Hormidas Gagnon | hormidas | boom-narrows | qc-don | 274 | 0 | 857 |
| orc | Hector Fraser | spark-watchman | boompoint | Old Kitto | 273 | 0 | 815 |
| dwarf | Minnie Shaw | island cook | manitou-lime | baker | 273 | 0 | 688 |
| orc | Alcide Tremblay | storekeeper | cinder-switch | qc-don | 100 | 172 | 904 |
| orc | Paddy Flynn | mule-driver | bark-yard | Hart Oxley | 272 | 0 | 789 |
| orc | Sylvie Paquette | tally clerk | pike-rapids-mill | qc-myriam | 272 | 0 | 846 |
| gral | Sylvie Tremblay | sylvie | callander-ice-wharf | qc-kasandra | 272 | 0 | 794 |
| dwarf | Émile Gagné | emile | sooty-point | qc-louis | 272 | 0 | 833 |
| orc | Barnaby Stokes | barnaby | all-saints-bush | Uruul | 178 | 93 | 640 |
| dwarf | Hughie McTavish | hugh | hematite-prospectors | Bryn | 188 | 83 | 707 |
| dwarf | Noëlla Lavoie | dairy-mistress & dry-corner keeper | veuve-gander-creamery | qc-julie | 271 | 0 | 816 |
| orc | Essie Kell | Child • essie | stump-movers | young-1 | 270 | 0 | 807 |
| dwarf | Oskar Salo | copper-line angler | trout-lake-netters | Lord Alder | 270 | 0 | 706 |
| orc | Eugène Lépine | eugene | stump-road-loggers | qc-felix | 190 | 79 | 992 |
| orc | Henri Bélanger | henri | boomhead | qc-don | 268 | 0 | 720 |
| dwarf | Clara MacLeod | clara | granite-bench | Ussha | 267 | 0 | 927 |
| gral | Hamish MacLeod | hamish | strait-ferry | Old Kitto | 267 | 0 | 909 |
| gral | Émery Desjardins | emery | booth-cutters-camp | qc-louis | 267 | 0 | 719 |
| krell | Cyril Hawkes | cyril | escarpment-survey-fly | Skeesh | 266 | 0 | 774 |
| orc | Danny O’Shea | chore-boy | boompoint | Lew Hart | 266 | 0 | 793 |
| orc | Antoine Pelletier | antoine | vermilion-sawmill | qc-darren | 265 | 0 | 778 |
| elf | Bessy Calder | bess | cedar-slip | Lady Vey | 176 | 89 | 772 |
| gral | Owen Pritchard | owen | strait-ferry | Giles Fir | 265 | 0 | 809 |
| dwarf | Paolo Ferraro | paolo | manitou-lime | Odo Penn | 265 | 0 | 645 |
| orc | Claire Labelle | claire | blueberry-pickers | qc-julie | 171 | 93 | 817 |
| orc | Léo Girard | shanty cookee | pine-shanty | qc-louis | 264 | 0 | 761 |
| orc | Mikko Laine | feller | pine-shanty | Dura Mudlark | 153 | 111 | 606 |
| orc | Paolo Marchetti | paolo | cinder-switch | Skeesh | 264 | 0 | 833 |
| dwarf | Pierre Gagné | head collier | sooty-point | qc-darren | 264 | 0 | 908 |
| orc | Gideon Lachance | bush trapper | trapper-creek-camp | qc-pierre | 263 | 0 | 674 |
| elf | Harold Kemp | harold | pinebar-point | Uruul | 157 | 105 | 853 |
| orc | Arthur Pendergast | clerk | boompoint | Will Tern | 261 | 0 | 719 |
| orc | Narcisse Roy | narcisse | amateewakea-depot | qc-felix | 261 | 0 | 937 |
| dwarf | Armel Savard | corduroy road-mender & wheelwright | scollard-toll-smithy | qc-pierre | 260 | 0 | 712 |
| dwarf | Sammy Wu | sam | hematite-prospectors | folk-1 | 260 | 0 | 795 |
| dwarf | Ilmari Koskinen | ilmari | iron-flank-dig | watch-fort | 165 | 94 | 804 |
| gral | Kalevi Nieminen | kalevi | booth-cutters-camp | Bram Tilt | 259 | 0 | 668 |
| dwarf | Côme Gagné | The king’s road milk-can carter | veuve-gander-creamery | qc-felix | 258 | 0 | 788 |
| orc | Onésime Lafond | master slide-keeper | wolseley-timber-slide | qc-pierre | 258 | 0 | 703 |
| orc | Pekka Mäkinen | boom-walker | boompoint | watch-pine | 150 | 108 | 768 |
| orc | Tomaso Cattaneo | boilermaker | boompoint | Giles Fir | 258 | 0 | 767 |
| orc | Dennis Kearns | dennis | vermilion-sawmill | topman | 257 | 0 | 836 |
| orc | Henriette Bélanger | henri | boom-narrows | qc-maude | 256 | 0 | 807 |
| orc | Callum Reid | callum | boom-narrows | Jon Brack | 255 | 0 | 871 |
| orc | Tobias Marsh | tobias | boom-narrows | Albi Lamb | 255 | 0 | 771 |
| dwarf | Niilo Koski | niilo | trout-lake-netters | Giles Fir | 254 | 0 | 533 |
| orc | Caleb Finch | caleb | vermilion-sawmill | watch-pine | 253 | 0 | 720 |
| orc | Walt Sayers | walt | boomhead | Ansel | 253 | 0 | 752 |
| elf | Édouard Bélanger | edouard | wasi-shingle-mill | qc-pierre | 253 | 0 | 736 |
| orc | Léo Tremblay | Child • leo | blueberry-pickers | young-1 | 252 | 0 | 787 |
| elf | Hector Goss | innkeeper | cedar-slip | watch-quay | 251 | 0 | 789 |
| orc | Pekka Mäki | pekka | redpine-loggers | Rissek | 251 | 0 | 695 |
| orc | Shamus Doyle | peavey smith | boomhead | Hart Oxley | 251 | 0 | 760 |
| elf | Archie McLean | archie | wasi-shingle-mill | Skeesh | 250 | 0 | 640 |
| elf | Denise Charette | denise | south-shore-berry-pickers | qc-myriam | 250 | 0 | 677 |
| elf | Jean-Luc Pelletier | jean-luc | cedar-slip | qc-louis | 250 | 0 | 748 |
| orc | Onni Korhonen | onni | cinder-switch | Albi Lamb | 250 | 0 | 754 |
| elf | Pierre Ducharme | pierre | cedar-slip | qc-felix | 247 | 0 | 799 |
| elf | Orville Finch | scaler | cedar-slip | Sim Senn | 246 | 0 | 728 |
| orc | Tommy Breen | tommy | boomhead | topman | 246 | 0 | 724 |
| orc | Brigid O’Shea | laundress | boomhead | Maud Lye | 147 | 98 | 758 |
| orc | Eetu Virtanen | eetu | boom-narrows | folk-2 | 245 | 0 | 815 |
| orc | Ezra Holt | ezra | all-saints-bush | Moss Pellar | 245 | 0 | 679 |
| orc | Brigid Kerr | camp cook | boom-narrows | Jan Sedge | 162 | 81 | 826 |
| dwarf | Hector Shaw | blacksmith | granite-bench | Lorn Rust | 243 | 0 | 884 |
| dwarf | Nels Lindholm | driller | nickel-prospectors | watch-quay | 243 | 0 | 605 |
| orc | Fergus Baird | blacksmith | cinder-switch | Rissek | 242 | 0 | 838 |
| orc | Kalle Niemi | kalle | pike-rapids-mill | watch-north | 242 | 0 | 749 |
| orc | Delphine Chouinard | Crown timber scaler | wolseley-timber-slide | qc-maude | 241 | 0 | 733 |
| orc | Tommy O’Shea | tommy | cinder-switch | folk-1 | 156 | 85 | 822 |
| orc | Baptiste Larose | baptiste | pike-rapids-mill | qc-felix | 239 | 0 | 750 |
| elf | Clara Morrow | chandler | cedar-slip | glassblower | 239 | 0 | 774 |
| orc | Oscar Lindholm | oscar | boomhead | Will Tern | 239 | 0 | 688 |
| elf | Heikki Salo | heikki | pinebar-point | Ames Drake | 236 | 0 | 812 |
| orc | Marcel Lefebvre | teamster | boompoint | qc-darren | 236 | 0 | 769 |
| elf | Myrtle MacQuarrie | mill clerk and cook | wasi-shingle-mill | Maud Lye | 236 | 0 | 670 |
| dwarf | Brennan Doyle | brennan | sooty-point | Sim Senn | 235 | 0 | 870 |
| orc | Louisette Lachance | lou | trapper-creek-camp | qc-maude | 232 | 0 | 734 |
| elf | Gideon Kerr | blacksmith | cedar-slip | folk-2 | 231 | 0 | 768 |
| dwarf | Maeve Phelan | tollkeeper | the-gate | Lady Vey | 230 | 0 | 757 |
| orc | Donal MacKinnon | donal | pike-rapids-mill | Lord Alder | 227 | 0 | 741 |
| elf | Matti Korhonen | shingle-maker | stop-shingle-horse | captain-3 | 223 | 0 | 620 |
| elf | Mikko Ranta | mikko | cedar-slip | Tom Little | 220 | 0 | 715 |
| orc | Toivo Koskinen | saw-filer | boompoint | Lord Alder | 220 | 0 | 708 |
| orc | Mikko Niemi | head sawyer | loggers-birch-hollow | watch-north | 218 | 0 | 619 |
| elf | Willy Pegg | willy | cedar-slip | Lew Hart | 132 | 85 | 672 |
| orc | Oskari Virtanen | oskari | stump-road-loggers | clerk | 189 | 0 | 494 |
| gral | Sal Hake | net maker of Shanty Bay | salt-stair | Maud Lye | 187 | 0 | 386 |
| elf | Linden Vay | keeper of the stone | listening-stone | Tansy Wenlow | 164 | 0 | 419 |
| dwarf | Dorn Flint | driller, lately unemployed | big-cut | Old Kitto | 161 | 0 | 251 |
| orc | Mikko Koskinen | blacksmith | boom-narrows | folk-1 | 161 | 0 | 827 |
| orc | Tam Orchard | net boy, sold once | the-pound | folk-3 | 153 | 0 | 336 |
| elf | Hector Dewar | fence mender | plough-in-a-birch | captain-3 | 84 | 62 | 476 |
| gral | Babe Thibodeau | tip-up watcher | ice-hut-hamlet | qc-old | 139 | 0 | 523 |
| krell | Karrak Cliffborn | bone carver | scarp-hold | clerk | 110 | 0 | 360 |
| gral | Moruk | keeper of guests | salt-stair | Will Tern | 109 | 0 | 418 |
| krell | Skarra Highperch | keeper of weights | high-pinion | captain-2 | 84 | 0 | 350 |
| krell | Whirra Slipwind | wind reader | gale-roost | baker | 82 | 0 | 392 |
| krell | Tirrik Redtail | net mender | talon-crag | clerk | 79 | 0 | 382 |
| krell | Keeya Longglide | glass cutter | wind-spire | Jan Sedge | 58 | 0 | 367 |

### Racers

| People | Name | Role | Place or origin | Reader | Recorded | Pending | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| elf | Fern | Child | oak | young-3 | 111 | 0 | 0 |
| orc | Clover | Child | thorn | young-3 | 108 | 0 | 0 |
| gral | Twig | Child | white | young-3 | 90 | 0 | 0 |
| vesk | Fitz | Child | veil | young-2 | 89 | 0 | 0 |
| elf | Kes | Child | pine | young-1 | 84 | 0 | 0 |
| dwarf | Hazel | Child | crown | young-3 | 82 | 0 | 0 |
| vesk | Posy | Child | tarn | young-3 | 80 | 0 | 0 |
| dwarf | Tilly | Child | cairn | young-3 | 78 | 0 | 0 |
| dwarf | Smudge | Child | lamp | young-2 | 77 | 0 | 0 |
| elf | Tam | Child | drift | young-2 | 71 | 0 | 0 |
| elf | Birdie | Child | bell | young-3 | 69 | 0 | 0 |
| orc | Cricket | Child | kiln | young-2 | 61 | 0 | 0 |

### Names requiring a continuity check

Some seasonal visitors have different people at different stops. Confirm the intended identity before replacing a shared name in the cast. The Gral officer Kettle and the roaming skipper Kettle also have separate cues.

| Village name | People across all appearances |
| --- | --- |
| Hannah Kell | human, orc |
| Simeon Galt | human, gral |
| Oskar Salo | human, dwarf |
| Niilo Koski | human, dwarf |
| Gilles Boudreau | human, elf |
| Réjean Dufour | human, elf |
| Marta Lind | orc, vesk |
| Yves Gagnon | orc, vesk |
| Caleb Braddock | human, elf |
| Oswald Kettlewell | human, elf |
| Tobias Lindholm | human, gral |
| Petrus Lindholm | human, gral |
| Alphonse Royer | orc, elf |
| Aldo Marchetti | human, krell |

## Shared parts and changing rosters

Keep these counts separate. A named captain can draw from a common bank and has zero exclusive characters there. Count the bank once across all guards, crew members or handlers who share it.

| People | Current prize and flag reader | Prize | Signal replies |
| --- | --- | --- | --- |
| elf | Moss Pellar | 100 | 187 |
| dwarf | Old Kitto | 100 | 189 |
| orc | Lord Thorn | 100 | 192 |
| vesk | Rissek | 100 | 207 |
| gral | Uruul | 100 | 198 |
| krell | topman | 100 | 164 |

A prize captain takes the hull’s people in `server/flotilla.js`. Before capture, the named rover calls belong to the ship in `shared/seaTalk.js`. A hull alone does not establish the original speaker’s people. Recast those calls for continuity if the same captain stays. Check the escorts separately.

| Hunt or ship | Lead hull people | Current unique reader | Recorded characters | Pending |
| --- | --- | --- | --- | --- |
| Ada Wick | elf | shared | 0 | 0 |
| Jacob Pike | human | shared | 0 | 0 |
| Grubb’s Payroll | orc | shared | 0 | 0 |
| Martha Gate | elf | shared | 0 | 0 |
| Captain Hester Crow | human | shared | 0 | 0 |
| The Warden | human (enemy only) | shared | 0 | 0 |
| The Needle | elf | Silke Redhand | 268 | 0 |
| The Tongs | orc | Bram Tilt | 271 | 0 |
| The Lock | orc | Edra Flint | 281 | 0 |
| The Press Gang | human | Rissek | 239 | 0 |
| The Slow Match | orc | Ren Ash | 273 | 0 |
| The Iron Ox | dwarf | qc-darren | 245 | 0 |
| The Bellows | orc | Hollis Row | 261 | 0 |
| The Last Assize | human (enemy only) | Lady Vey | 276 | 0 |
| The Snip | elf | qc-louis | 267 | 0 |

The five roaming skippers share hail, gun, deck and defeat calls. The company number chooses the reader. A boarding party uses `shipmate(company, seat)` and the prize uses the hull. The written ultimatum appears in a message and has no dedicated recording.

| Skipper | Reader | Shared captain bank | Written ultimatum |
| --- | --- | --- | --- |
| Russet Pike | captain-1 | 394 | 53 |
| Half Hitch | captain-2 | 391 | 64 |
| Kettle | captain-3 | 365 | 46 |
| Flax | captain-1 | 394 | 53 |
| Nettle | captain-2 | 391 | 49 |

A cove’s shore leader is its last hand. After the first watch the crew grows on odd rounds and shrinks on even ones. The table samples the full repeating cycle from `server/anchorages.js`. All these names share encounter calls. Fort Mortice has no individual non-human assignment.

| Cove | Name | First appearance | Possible shore peoples | Exclusive characters |
| --- | --- | --- | --- | --- |
| haven-lampblack | Enoch Pin | vesk | vesk, elf, gral, human, dwarf, orc | 0 |
| haven-lampblack | Polly Reeve | elf | elf, gral, human, dwarf, orc, vesk | 0 |
| haven-thimble | Kit Ferry | orc | orc, vesk, elf, gral, human, dwarf | 0 |
| haven-thimble | Ruth Hob | vesk | vesk, elf, gral, human, dwarf, orc | 0 |
| haven-tar | Bill Cooper | gral | gral, orc, vesk, elf, human, dwarf | 0 |
| haven-tar | Moll Flint | human | human, dwarf, orc, vesk, elf, gral | 0 |
| haven-penny | Clara Dace | elf | elf, human, orc, vesk, gral, dwarf | 0 |
| haven-penny | Seth Plumb | gral | gral, human, dwarf, orc, vesk, elf | 0 |
| haven-hook | Giles Bale | vesk | vesk, elf, gral, human, dwarf, orc | 0 |
| haven-hook | Dot Pilch | elf | elf, gral, human, dwarf, orc, vesk | 0 |
| haven-gallows | Abel Rusk | dwarf | dwarf, human, orc, vesk, elf, gral | 0 |
| haven-gallows | Nancy Hake | human | human, orc, vesk, elf, gral, dwarf | 0 |
| haven-bolt | James Nock | elf | elf, dwarf, human, orc, vesk, gral | 0 |
| haven-bolt | Bess Fell | gral | gral, human, dwarf, orc, vesk, elf | 0 |
| haven-till | Sedge Hook | human | human, dwarf, orc, vesk, elf, gral | 0 |
| haven-till | Long Tally | dwarf | dwarf, human, orc, vesk, elf, gral | 0 |

### Watches, crews and handlers

Street guards have post keys. The last column covers only the two local calls. Recast those by post, then move the shared law and combat calls to the same voices. Keep the orc bear riders on the same part on foot and mounted.

| Town | Guard posts in order | Watch reader | Warning and alarm |
| --- | --- | --- | --- |
| oak | elf, elf | watch-north | 86 |
| veil | vesk, vesk | watch-abbey | 79 |
| thorn | orc, orc | watch-fort | 69 |
| cairn | dwarf, dwarf | watch-pine | 86 |
| elm | krell, elf | watch-gate | 80 |
| lamp | dwarf, dwarf | watch-quay | 82 |
| saint | vesk, human | watch-abbey | 71 |
| kiln | orc, orc | watch-north | 69 |
| white | gral, gral | watch-abbey | 72 |
| crown | gral, human, dwarf, human, orc | watch-fort | 103 |
| bell | elf, elf | watch-quay | 82 |
| pine | elf, elf | watch-pine | 86 |
| tarn | vesk, vesk | watch-gate | 81 |
| drift | orc, human | watch-north | 81 |

The eight ship stations speak by muster number. Only officers have individual identities on the regular deck. Boarders, Gral hook bearers, camp fighters and dog handlers use shared battle calls. Named land chiefs have no non-human assignment. The livestock and livery roll supplies no people, so treating every seller as a founder would invent identities. Check the mounted traders and the stable counters in the named tables.

| Shared pool | Takes | Recorded | Pending |
| --- | --- | --- | --- |
| Watch | 1206 | 33389 | 0 |
| Raiders and camp calls | 337 | 11597 | 0 |
| Captain calls | 39 | 1150 | 0 |
| Crew stations | 714 | 23470 | 0 |
| Street conversations | 500 | 12074 | 0 |

### Handlers with no assigned people

The yard and livery dialogue below is outside the named totals. Keep these takes unless the keeper receives an individual assignment. Livery counts include the introductory scenes.

| Yard | Name | Reader | Recorded | Pending |
| --- | --- | --- | --- | --- |
| west.byre | Ada Moss | folk-5 | 262 | 0 |
| west.pigsty | Bert Gale | Dura Mudlark | 271 | 0 |
| oak.sheepfold | Rose Birch | Iris Quill | 255 | 0 |
| oak.byre | Frank Hill | Old Kitto | 221 | 0 |
| veil.henHouse | Elsie Moon | Adel March | 195 | 0 |
| thorn.pigsty | Jem Pike | Jon Brack | 220 | 0 |
| cairn.pigsty | Martha Coe | Lady Vey | 175 | 0 |
| cairn.henHouse | Lou Vine | watch-fort | 236 | 0 |
| elm.byre | Olive Shaw | Sola Vir | 229 | 0 |
| elm.sheepfold | Alec Bell | Sim Senn | 256 | 0 |
| lamp.sheepfold | Edie Watt | folk-4 | 226 | 0 |
| saint.henHouse | Jonah Finch | Ansel | 231 | 0 |
| salt.byre | May Banks | cook | 244 | 0 |
| kiln.pigsty | Kit Clay | Per | 215 | 0 |
| kiln.henHouse | Vera Hunt | Clemency Vale | 245 | 0 |
| rook.sheepfold | Hugh Frost | Lord Thorn | 183 | 0 |
| rook.byre | Ivy Snow | baker | 230 | 0 |
| white.henHouse | Ben North | watch-fort | 235 | 0 |
| crown.byre | Grace King | Mother Linnet | 220 | 0 |
| crown.pigsty | Sam Penny | Per | 227 | 0 |
| bell.sheepfold | Fay Reed | Hroom | 229 | 0 |
| pine.henHouse | Ned Wood | watch-fort | 235 | 0 |
| tarn.sheepfold | Dot Lake | Edra Flint | 257 | 0 |
| drift.pigsty | Hal Marsh | Ames Drake | 227 | 0 |
| ash.henHouse | Anne Grey | Lady Vey | 218 | 0 |
| livery.west | Tamsin Rudd | Mogra | 580 | 0 |
| livery.elm | Corporal Jessop | Will Tern | 493 | 0 |
| livery.salt | Nell Petrie | Ulgan Nineteeth | 595 | 0 |
| livery.saint | Adelaide Crewe | Myrtle Sael | 523 | 0 |
| livery.bell | Silas Dunnock | Ansel | 565 | 0 |
| livery.pine | Ingrid Halloran | watch-abbey | 624 | 0 |
| byre | Lucy Dale | Lissk | 261 | 0 |
| pigsty | Fred Dell | folk-2 | 242 | 0 |
| sheepfold | Pearl Rowe | baker | 238 | 0 |
| henHouse | Robin Fox | Hart Oxley | 231 | 0 |

### Named residents with zero exclusive characters

These generated residents have stable names and keys. They use the ambient script. Once the new readings are available, switch by slot without recording a copy for each name.

| People | Name | Work | Key | Current reader | Slot |
| --- | --- | --- | --- | --- | --- |
| krell | Rikka Redtail | watchman | high-pinion.r0 | watch-north | krell-m4 |
| krell | Scree Ridgeborn | fiddler | high-pinion.r1 | folk-5 | krell-f1 |
| krell | Skarra Skyfall | hand | high-pinion.r2 | folk-6 | krell-f2 |
| krell | Skree Slipwind | hand | high-pinion.r3 | folk-4 | krell-f3 |
| krell | Skyrri Stormcrest | hand | high-pinion.r4 | Old teller | krell-old |
| krell | Talonne Thermal | hand | high-pinion.r5 | folk-3 | krell-m1 |
| krell | Tirrik Windhook | child | high-pinion.r6 | young-1 | krell-young |
| dwarf | Durrick Copper | watchman | lavigne-lime-works.r0 | watch-pine | dwarf-m1 |
| dwarf | Eskil Deepwell | camp tender | lavigne-lime-works.r1 | folk-3 | dwarf-m2 |
| dwarf | Garn Gritstone | woodcutter | lavigne-lime-works.r2 | folk-1 | dwarf-m3 |
| dwarf | Gorrin Hobnail | hand | lavigne-lime-works.r3 | Old teller | dwarf-old |
| dwarf | Haldor Ironside | hand | lavigne-lime-works.r4 | folk-3 | dwarf-m1 |
| dwarf | Ingrid Lodestone | hand | lavigne-lime-works.r5 | folk-4 | dwarf-f2 |
| dwarf | Kari Mattock | child | lavigne-lime-works.r6 | young-3 | dwarf-young |
| orc | Orsha Fourfingers | watchman | casimir-saw-camp.r0 | watch-north | orc-m3 |
| orc | Rukka Halfear | woodcutter | casimir-saw-camp.r1 | Old teller | orc-old |
| orc | Shurg Icewalker | whittler | casimir-saw-camp.r2 | folk-3 | orc-m1 |
| orc | Tharga Longtusk | carter | casimir-saw-camp.r3 | folk-1 | orc-m2 |
| orc | Ulgan Mudlark | hand | casimir-saw-camp.r4 | folk-2 | orc-m3 |
| orc | Varka Nineteeth | hand | casimir-saw-camp.r5 | folk-3 | orc-m4 |
| orc | Agra Oathkeeper | child | casimir-saw-camp.r6 | young-3 | orc-young |
| orc | Grask Oathkeeper | watchman | wolseley-timber-slide.r0 | watch-gate | orc-m3 |
| orc | Hurga Quickfoot | woodcutter | wolseley-timber-slide.r1 | folk-1 | orc-m4 |
| orc | Karg Redhand | whittler | wolseley-timber-slide.r2 | folk-2 | orc-m1 |
| orc | Krusha Saltback | canoe builder | wolseley-timber-slide.r3 | folk-3 | orc-m2 |
| orc | Lurz Sharktooth | child | wolseley-timber-slide.r4 | young-3 | orc-young |
| dwarf | Durrick Tongs | watchman | scollard-toll-smithy.r0 | watch-pine | dwarf-m2 |
| dwarf | Eskil Underhill | fiddler | scollard-toll-smithy.r1 | folk-3 | dwarf-m3 |
| dwarf | Garn Anvil | whittler | scollard-toll-smithy.r2 | Old teller | dwarf-old |
| dwarf | Gorrin Basalt | farmhand | scollard-toll-smithy.r3 | folk-2 | dwarf-m1 |
| dwarf | Haldor Bellows | grinder | scollard-toll-smithy.r4 | folk-3 | dwarf-m2 |
| dwarf | Ivar Chisel | woodcutter | scollard-toll-smithy.r5 | folk-1 | dwarf-m3 |
| dwarf | Kari Cinder | child | scollard-toll-smithy.r6 | young-3 | dwarf-young |
| dwarf | Dagn Lodestone | watchman | veuve-gander-creamery.r0 | watch-north | dwarf-m1 |
| dwarf | Durrick Mattock | fiddler | veuve-gander-creamery.r1 | folk-2 | dwarf-m2 |
| dwarf | Eskil Pickett | woodcutter | veuve-gander-creamery.r2 | folk-3 | dwarf-m3 |
| dwarf | Garn Quartz | carter | veuve-gander-creamery.r3 | folk-3 | dwarf-old |
| dwarf | Gorrin Slagg | hand | veuve-gander-creamery.r4 | folk-2 | dwarf-m1 |
| dwarf | Haldor Tongs | hand | veuve-gander-creamery.r5 | folk-3 | dwarf-m2 |
| dwarf | Ingrid Underhill | child | veuve-gander-creamery.r6 | young-3 | dwarf-young |
| krell | Kreel Thermal | watchman | wolseley-bush-lookout.r0 | watch-north | krell-m2 |
| krell | Krissa Windhook | fiddler | wolseley-bush-lookout.r1 | folk-2 | krell-m3 |
| krell | Peregri Cliffborn | woodcutter | wolseley-bush-lookout.r2 | folk-3 | krell-m4 |
| krell | Rikka Cloudcut | storekeeper | wolseley-bush-lookout.r3 | folk-4 | krell-f1 |
| krell | Scree Downdraft | child | wolseley-bush-lookout.r4 | young-3 | krell-young |
| krell | Kreel Slipwind | watchman | daoust-ridge-waystation.r0 | watch-north | krell-m3 |
| krell | Krissa Stormcrest | fiddler | daoust-ridge-waystation.r1 | folk-5 | krell-f4 |
| krell | Peregri Thermal | smoker | daoust-ridge-waystation.r2 | folk-3 | krell-m1 |
| krell | Rikka Windhook | woodcutter | daoust-ridge-waystation.r3 | folk-1 | krell-m2 |
| krell | Scree Cliffborn | ice hand | daoust-ridge-waystation.r4 | folk-2 | krell-m3 |
| krell | Skarra Cloudcut | teamster | daoust-ridge-waystation.r5 | folk-3 | krell-m4 |
| krell | Skree Downdraft | cook | daoust-ridge-waystation.r6 | folk-4 | krell-f1 |
| krell | Skyrri Farsight | sugar maker | daoust-ridge-waystation.r7 | folk-2 | krell-m2 |
| krell | Talonne Galewing | washer | daoust-ridge-waystation.r8 | Old teller’s wife | krell-old |
| krell | Tirrik Hoverhawk | teamster | daoust-ridge-waystation.r9 | folk-1 | krell-m4 |
| krell | Rikka Galewing | stable hand | daoust-ridge-waystation.r10 | folk-4 | krell-f4 |
| krell | Scree Highperch | poultry keeper | daoust-ridge-waystation.r11 | folk-5 | krell-f1 |
| krell | Skarra Hoverhawk | child | daoust-ridge-waystation.r12 | young-3 | krell-young |
| krell | Skree Longglide | child | daoust-ridge-waystation.r13 | young-3 | krell-young |
| dwarf | Haldor Anvil | watchman | mile-zero-quarry.r0 | watch-gate | dwarf-m3 |
| dwarf | Ingrid Basalt | fiddler | mile-zero-quarry.r1 | folk-4 | dwarf-f4 |
| dwarf | Korb Bellows | clerk | mile-zero-quarry.r2 | Old teller | dwarf-old |
| dwarf | Magn Chisel | woodcutter | mile-zero-quarry.r3 | folk-3 | dwarf-m2 |
| dwarf | Nanna Cinder | mender | mile-zero-quarry.r4 | folk-4 | dwarf-f3 |
| dwarf | Odd Copper | grinder | mile-zero-quarry.r5 | folk-2 | dwarf-m4 |
| dwarf | Rurik Deepwell | hand | mile-zero-quarry.r6 | folk-3 | dwarf-m1 |
| dwarf | Sten Flint | hand | mile-zero-quarry.r7 | folk-1 | dwarf-m2 |
| dwarf | Torvin Gritstone | child | mile-zero-quarry.r8 | young-1 | dwarf-young |
| krell | Skarra Thermal | watchman | escarpment-signal-tower.r0 | watch-gate | krell-m3 |
| krell | Skree Windhook | mender | escarpment-signal-tower.r1 | Old teller’s wife | krell-old |
| krell | Skyrri Cliffborn | woodcutter | escarpment-signal-tower.r2 | folk-2 | krell-m1 |
| krell | Talonne Cloudcut | camp tender | escarpment-signal-tower.r3 | folk-3 | krell-m2 |
| krell | Tirrik Downdraft | hand | escarpment-signal-tower.r4 | folk-1 | krell-m3 |
| krell | Whirra Farsight | hand | escarpment-signal-tower.r5 | folk-2 | krell-m4 |
| krell | Yrrik Highperch | hand | escarpment-signal-tower.r6 | folk-3 | krell-m1 |
| krell | Krissa Redtail | watchman | highway-69-toll-arch.r0 | watch-pine | krell-m1 |
| krell | Peregri Ridgeborn | fiddler | highway-69-toll-arch.r1 | folk-3 | krell-m2 |
| krell | Rikka Shrillcall | mender | highway-69-toll-arch.r2 | Old teller’s wife | krell-old |
| krell | Scree Skyfall | hand | highway-69-toll-arch.r3 | folk-5 | krell-f4 |
| krell | Skarra Stormcrest | hand | highway-69-toll-arch.r4 | folk-6 | krell-f1 |
| krell | Skree Thermal | hand | highway-69-toll-arch.r5 | folk-4 | krell-f2 |
| krell | Skyrri Windhook | hand | highway-69-toll-arch.r6 | folk-2 | krell-m3 |
| krell | Talonne Cliffborn | child | highway-69-toll-arch.r7 | young-1 | krell-young |
| elf | Tarn Evermay | watchman | wasi-shingle-mill.r0 | watch-pine | elf-m3 |
| elf | Teasel Farrowen | miller | wasi-shingle-mill.r1 | folk-3 | elf-m4 |
| elf | Thorne Ilvane | camp tender | wasi-shingle-mill.r2 | Old teller | elf-old |
| elf | Yewan Lanthe | child | wasi-shingle-mill.r3 | young-1 | elf-young |
| orc | Shurg Widejaw | watchman | veuve-flagmans-trestle.r0 | watch-gate | orc-m1 |
| orc | Tharga Blackkettle | fiddler | veuve-flagmans-trestle.r1 | folk-1 | orc-m2 |
| orc | Ulgan Brokenoar | mender | veuve-flagmans-trestle.r2 | Old teller’s wife | orc-old |
| orc | Varka Coldhands | woodcutter | veuve-flagmans-trestle.r3 | folk-3 | orc-m4 |
| orc | Agra Fourfingers | camp tender | veuve-flagmans-trestle.r4 | folk-4 | orc-f1 |
| orc | Bruk Halfear | hand | veuve-flagmans-trestle.r5 | folk-5 | orc-f2 |
| orc | Dorga Icewalker | child | veuve-flagmans-trestle.r6 | young-3 | orc-young |
| orc | Tharga Longtusk | whittler | fallen-pine-saw.r0 | folk-1 | orc-m3 |
| orc | Ulgan Mudlark | porter | fallen-pine-saw.r1 | folk-2 | orc-m4 |
| elf | Oren Pellowe | watchman | the-tuned-hives.r0 | watch-pine | elf-m4 |
| elf | Rush Quillan | fiddler | the-tuned-hives.r1 | folk-3 | elf-m1 |
| elf | Saffron Sael | bee keeper | the-tuned-hives.r2 | folk-4 | elf-f2 |
| elf | Tarn Silvane | woodcutter | the-tuned-hives.r3 | Old teller | elf-old |
| elf | Teasel Tarrant | gardener | the-tuned-hives.r4 | folk-3 | elf-m4 |
| elf | Thorne Umberlee | bee keeper | the-tuned-hives.r5 | folk-1 | elf-m1 |
| elf | Yewan Varrow | hand | the-tuned-hives.r6 | folk-2 | elf-m2 |
| gral | Hroom Deepsounder | woodcutter | the-steeple.r0 | folk-3 | gral-m4 |
| gral | Krull Drownedbell | boatman | the-steeple.r1 | folk-1 | gral-m1 |
| elf | Yewan Lanthe | watchman | the-hermits.r0 | watch-pine | elf-m3 |
| elf | Yarra Merrow | fiddler | the-hermits.r1 | folk-6 | elf-f4 |
| elf | Bryony Orrin | hand | the-hermits.r2 | folk-4 | elf-f1 |
| elf | Celandine Pellowe | hand | the-hermits.r3 | folk-5 | elf-f2 |
| elf | Clover Quillan | hand | the-hermits.r4 | folk-6 | elf-f3 |
| elf | Elowen Sael | child | the-hermits.r5 | young-3 | elf-young |
| dwarf | Eskil Ironside | woodcutter | the-gate.r0 | folk-3 | dwarf-m2 |
| dwarf | Garn Lodestone | porter | the-gate.r1 | folk-1 | dwarf-m3 |
| krell | Skree Shrillcall | whittler | the-porch.r0 | folk-4 | krell-f1 |
| krell | Skyrri Slipwind | washer | the-porch.r1 | folk-5 | krell-f2 |
| krell | Kirrin Redtail | watchman | after-you.r0 | watch-gate | krell-m2 |
| krell | Kreel Ridgeborn | washer | after-you.r1 | Old teller’s wife | krell-old |
| krell | Krissa Shrillcall | woodcutter | after-you.r2 | folk-2 | krell-m4 |
| krell | Peregri Skyfall | woodcutter | after-you.r3 | folk-3 | krell-m1 |
| krell | Rikka Slipwind | washer | after-you.r4 | folk-4 | krell-f2 |
| krell | Scree Stormcrest | hand | after-you.r5 | folk-5 | krell-f3 |
| krell | Skarra Windhook | child | after-you.r6 | young-3 | krell-young |
| dwarf | Garn Mattock | porter | mary-bright.r0 | folk-1 | dwarf-m4 |
| orc | Rukka Saltback | watchman | boom-narrows.r0 | watch-pine | orc-m2 |
| orc | Shurg Stormdrum | fiddler | boom-narrows.r1 | folk-3 | orc-m3 |
| orc | Tharga Threebears | chopper | boom-narrows.r2 | folk-1 | orc-m4 |
| orc | Ulgan Widejaw | canoe builder | boom-narrows.r3 | folk-2 | orc-m1 |
| orc | Varka Blackkettle | child | boom-narrows.r4 | young-1 | orc-young |
| orc | Agra Brokenoar | child | boom-narrows.r5 | young-3 | orc-young |
| dwarf | Gorrin Chisel | watchman | granite-bench.r0 | watch-pine | dwarf-m1 |
| dwarf | Haldor Cinder | fiddler | granite-bench.r1 | folk-3 | dwarf-m2 |
| dwarf | Ivar Copper | woodcutter | granite-bench.r2 | folk-1 | dwarf-m3 |
| dwarf | Kari Deepwell | teacher | granite-bench.r3 | folk-5 | dwarf-f4 |
| dwarf | Magda Flint | stable hand | granite-bench.r4 | folk-6 | dwarf-f1 |
| dwarf | Nanna Gritstone | child | granite-bench.r5 | young-3 | dwarf-young |
| dwarf | Odd Hobnail | child | granite-bench.r6 | young-1 | dwarf-young |
| orc | Bruk Fourfingers | watchman | boompoint.r0 | watch-pine | orc-m2 |
| orc | Dorga Halfear | fiddler | boompoint.r1 | Old teller | orc-old |
| orc | Dura Icewalker | grinder | boompoint.r2 | folk-1 | orc-m4 |
| orc | Ghor Longtusk | child | boompoint.r3 | young-1 | orc-young |
| orc | Grask Nineteeth | child | boompoint.r4 | young-1 | orc-young |
| orc | Agra Mudlark | watchman | cinder-switch.r0 | watch-north | orc-m2 |
| orc | Bruk Nineteeth | fiddler | cinder-switch.r1 | folk-5 | orc-f3 |
| orc | Dorga Oathkeeper | stable hand | cinder-switch.r2 | folk-6 | orc-f4 |
| orc | Dura Quickfoot | cook | cinder-switch.r3 | folk-4 | orc-f1 |
| orc | Ghor Redhand | washer | cinder-switch.r4 | folk-5 | orc-f2 |
| orc | Grask Saltback | child | cinder-switch.r5 | young-1 | orc-young |
| orc | Hurga Sharktooth | child | cinder-switch.r6 | young-1 | orc-young |
| elf | Aspen Corrow | watchman | pinebar-point.r0 | watch-pine | elf-m2 |
| elf | Clover Dellane | fiddler | pinebar-point.r1 | folk-6 | elf-f3 |
| elf | Cedar Farrowen | canoe builder | pinebar-point.r2 | Old teller | elf-old |
| elf | Corrin Ilvane | woodcutter | pinebar-point.r3 | folk-2 | elf-m1 |
| elf | Elder Lanthe | cook | pinebar-point.r4 | folk-3 | elf-m2 |
| elf | Hale Merrow | cooper | pinebar-point.r5 | folk-1 | elf-m3 |
| elf | Junia Orrin | washer | pinebar-point.r6 | folk-5 | elf-f4 |
| elf | Larkin Pellowe | child | pinebar-point.r7 | young-1 | elf-young |
| elf | Maris Quillan | child | pinebar-point.r8 | young-3 | elf-young |
| elf | Hollin Avenel | watchman | cedar-slip.r0 | watch-pine | elf-m2 |
| elf | Larkin Corrow | fiddler | cedar-slip.r1 | folk-3 | elf-m3 |
| elf | Maris Dellane | camp tender | cedar-slip.r2 | folk-4 | elf-f4 |
| elf | Myrtle Evermay | child | cedar-slip.r3 | young-3 | elf-young |
| elf | Neve Farrowen | child | cedar-slip.r4 | young-3 | elf-young |
| orc | Mogra Oathkeeper | watchman | boomhead.r0 | watch-pine | orc-m1 |
| orc | Narg Redhand | fiddler | boomhead.r1 | folk-3 | orc-m2 |
| orc | Orsha Saltback | porter | boomhead.r2 | folk-4 | orc-f3 |
| orc | Rukka Sharktooth | washer | boomhead.r3 | folk-5 | orc-f4 |
| orc | Shurg Stormdrum | child | boomhead.r4 | young-1 | orc-young |
| orc | Tharga Threebears | child | boomhead.r5 | young-1 | orc-young |
| orc | Mogra Threebears | watchman | vermilion-sawmill.r0 | watch-pine | orc-m4 |
| orc | Narg Widejaw | fiddler | vermilion-sawmill.r1 | folk-3 | orc-m1 |
| orc | Orsha Blackkettle | mender | vermilion-sawmill.r2 | folk-4 | orc-f2 |
| orc | Rukka Brokenoar | porter | vermilion-sawmill.r3 | folk-2 | orc-m3 |
| orc | Shurg Coldhands | child | vermilion-sawmill.r4 | young-1 | orc-young |
| orc | Grask Nineteeth | watchman | amateewakea-depot.r0 | watch-gate | orc-m3 |
| orc | Hurga Oathkeeper | boatman | amateewakea-depot.r1 | folk-1 | orc-m4 |
| orc | Karg Quickfoot | boatman | amateewakea-depot.r2 | folk-2 | orc-m1 |
| orc | Krusha Redhand | child | amateewakea-depot.r3 | young-1 | orc-young |
| dwarf | Bardo Lodestone | watchman | copper-narrows.r0 | watch-north | dwarf-m1 |
| dwarf | Borin Mattock | fiddler | copper-narrows.r1 | folk-2 | dwarf-m2 |
| dwarf | Brock Pickett | woodcutter | copper-narrows.r2 | folk-3 | dwarf-m3 |
| dwarf | Disa Quartz | child | copper-narrows.r3 | young-3 | dwarf-young |
| orc | Bruk Coldhands | watchman | bark-yard.r0 | watch-pine | orc-m3 |
| orc | Dorga Fishbreaker | whittler | bark-yard.r1 | folk-6 | orc-f4 |
| orc | Dura Halfear | water carrier | bark-yard.r2 | folk-4 | orc-f1 |
| orc | Ghor Icewalker | porter | bark-yard.r3 | folk-2 | orc-m2 |
| orc | Grask Longtusk | cooper | bark-yard.r4 | folk-3 | orc-old |
| orc | Hurga Mudlark | child | bark-yard.r5 | young-1 | orc-young |
| orc | Ulgan Threebears | watchman | pike-rapids-mill.r0 | watch-pine | orc-m2 |
| orc | Varka Blackkettle | fiddler | pike-rapids-mill.r1 | folk-3 | orc-m3 |
| gral | Glaum Hookmouth | watchman | strait-ferry.r0 | watch-gate | gral-m4 |
| gral | Gorl Icebelly | woodcutter | strait-ferry.r1 | folk-1 | gral-m1 |
| gral | Grull Keelbiter | boatman | strait-ferry.r2 | folk-2 | gral-m2 |
| gral | Hroom Lampless | stable hand | strait-ferry.r3 | folk-3 | gral-m3 |
| gral | Krull Longdark | child | strait-ferry.r4 | young-1 | gral-young |
| dwarf | Haldor Basalt | watchman | sooty-point.r0 | watch-gate | dwarf-m1 |
| dwarf | Ivar Bellows | fiddler | sooty-point.r1 | folk-1 | dwarf-m2 |
| dwarf | Kari Chisel | porter | sooty-point.r2 | folk-5 | dwarf-f3 |
| dwarf | Magn Cinder | cooper | sooty-point.r3 | folk-3 | dwarf-m4 |
| dwarf | Norrin Copper | woodcutter | sooty-point.r4 | folk-1 | dwarf-m1 |
| dwarf | Odd Deepwell | child | sooty-point.r5 | young-1 | dwarf-young |
| orc | Agra Longtusk | watchman | all-saints-bush.r0 | watch-north | orc-m2 |
| orc | Bruk Mudlark | stable hand | all-saints-bush.r1 | folk-5 | orc-f3 |
| orc | Dorga Nineteeth | whittler | all-saints-bush.r2 | folk-6 | orc-f4 |
| orc | Dura Oathkeeper | woodcutter | all-saints-bush.r3 | folk-1 | orc-m1 |
| orc | Ghor Quickfoot | whittler | all-saints-bush.r4 | folk-2 | orc-m2 |
| orc | Grask Redhand | child | all-saints-bush.r5 | young-1 | orc-young |
| dwarf | Durrick Gritstone | watchman | manitou-lime.r0 | watch-pine | dwarf-m2 |
| dwarf | Eskil Hobnail | porter | manitou-lime.r1 | Old teller | dwarf-old |
| dwarf | Garn Ironside | woodcutter | manitou-lime.r2 | folk-1 | dwarf-m4 |
| dwarf | Gorrin Lodestone | cooper | manitou-lime.r3 | folk-2 | dwarf-m1 |
| dwarf | Haldor Mattock | child | manitou-lime.r4 | young-1 | dwarf-young |
| elf | Hollin Orrin | watchman | st-jude-big-church.r0 | watch-pine | elf-m2 |
| elf | Larkin Pellowe | sexton | st-jude-big-church.r1 | folk-3 | elf-m3 |
| elf | Lorn Quillan | woodcutter | st-jude-big-church.r2 | folk-1 | elf-m4 |
| elf | Oren Silvane | teamster | st-jude-big-church.r3 | folk-2 | elf-m1 |
| elf | Neve Tarrant | hand | st-jude-big-church.r4 | folk-6 | elf-f2 |
| elf | Saffron Umberlee | child | st-jude-big-church.r5 | young-3 | elf-young |
| gral | Grull Coldkeel | watchman | callander-ice-wharf.r0 | watch-pine | gral-m4 |
| gral | Hroom Deepsounder | fiddler | callander-ice-wharf.r1 | folk-3 | gral-m1 |
| gral | Krull Drownedbell | woodcutter | callander-ice-wharf.r2 | folk-1 | gral-m2 |
| gral | Lurm Grindice | ice hand | callander-ice-wharf.r3 | folk-2 | gral-m3 |
| gral | Moruk Hookmouth | child | callander-ice-wharf.r4 | young-1 | gral-young |
| krell | Scree Redtail | camp tender | weather-office.r0 | folk-5 | krell-f1 |
| krell | Skarra Ridgeborn | porter | weather-office.r1 | folk-6 | krell-f2 |
| krell | Skree Highperch | whittler | trestle-handcar.r0 | folk-4 | krell-f1 |
| krell | Skyrri Hoverhawk | porter | trestle-handcar.r1 | folk-2 | krell-m2 |
| krell | Krissa Ridgeborn | cooper | foghorn-point.r0 | folk-2 | krell-m3 |
| krell | Peregri Shrillcall | boatman | foghorn-point.r1 | folk-3 | krell-m4 |
| orc | Ghor Oathkeeper | watchman | cedar-point-trappers.r0 | watch-pine | orc-m3 |
| orc | Grask Quickfoot | trapper | cedar-point-trappers.r1 | folk-3 | orc-m4 |
| orc | Hurga Redhand | woodcutter | cedar-point-trappers.r2 | folk-1 | orc-m1 |
| orc | Karg Saltback | hand | cedar-point-trappers.r3 | folk-2 | orc-m2 |
| dwarf | Odd Tongs | watchman | rust-seam-prospectors.r0 | watch-pine | dwarf-m4 |
| dwarf | Rurik Underhill | fiddler | rust-seam-prospectors.r1 | Old teller | dwarf-old |
| dwarf | Sten Anvil | hand | rust-seam-prospectors.r2 | folk-1 | dwarf-m2 |
| dwarf | Torvin Basalt | hand | rust-seam-prospectors.r3 | folk-2 | dwarf-m3 |
| elf | Rush Ashlane | watchman | ochre-ledge-painters.r0 | watch-gate | elf-m3 |
| elf | Saffron Avenel | mender | ochre-ledge-painters.r1 | folk-4 | elf-f4 |
| elf | Tarn Corrow | porter | ochre-ledge-painters.r2 | folk-2 | elf-m1 |
| elf | Teasel Dellane | woodcutter | ochre-ledge-painters.r3 | folk-3 | elf-m2 |
| elf | Thorne Evermay | hand | ochre-ledge-painters.r4 | folk-1 | elf-m3 |
| orc | Bruk Fishbreaker | watchman | stump-road-loggers.r0 | watch-pine | orc-m4 |
| orc | Dorga Fourfingers | stable hand | stump-road-loggers.r1 | folk-6 | orc-f1 |
| gral | Thoom Drownedbell | watchman | pickerel-shoal-camp.r0 | Old teller | gral-old |
| gral | Ugrul Grindice | porter | pickerel-shoal-camp.r1 | folk-3 | gral-m4 |
| gral | Uruul Hookmouth | whittler | pickerel-shoal-camp.r2 | folk-1 | gral-m1 |
| gral | Wurlm Icebelly | cooper | pickerel-shoal-camp.r3 | folk-2 | gral-m2 |
| orc | Ulgan Nineteeth | watchman | portage-guide-camp.r0 | watch-pine | orc-m4 |
| orc | Varka Oathkeeper | fiddler | portage-guide-camp.r1 | Old teller | orc-old |
| orc | Agra Quickfoot | hand | portage-guide-camp.r2 | folk-4 | orc-f2 |
| orc | Bruk Redhand | hand | portage-guide-camp.r3 | folk-5 | orc-f3 |
| orc | Dorga Saltback | hand | portage-guide-camp.r4 | folk-6 | orc-f4 |
| elf | Larkin Evermay | watchman | hemlock-peelers.r0 | Old teller | elf-old |
| elf | Lorn Farrowen | woodcutter | hemlock-peelers.r1 | folk-1 | elf-m2 |
| elf | Myrtle Ilvane | camp tender | hemlock-peelers.r2 | folk-5 | elf-f3 |
| vesk | Assek Stillpool | watchman | beaver-meadow-bees.r0 | watch-north | vesk-m4 |
| vesk | Eshka Undertow | fiddler | beaver-meadow-bees.r1 | folk-5 | vesk-f1 |
| vesk | Hissa Waterlily | hand | beaver-meadow-bees.r2 | folk-6 | vesk-f2 |
| vesk | Issel Wetstone | hand | beaver-meadow-bees.r3 | folk-4 | vesk-f3 |
| vesk | Kessra of the Reeds | hand | beaver-meadow-bees.r4 | folk-2 | vesk-m4 |
| gral | Uruul Rimeback | watchman | ice-cutters-shanty.r0 | watch-north | gral-m3 |
| gral | Wurlm Sinker | fiddler | ice-cutters-shanty.r1 | folk-2 | gral-m4 |
| gral | Yroom Slackwater | hand | ice-cutters-shanty.r2 | folk-3 | gral-m1 |
| gral | Brul Undershelf | hand | ice-cutters-shanty.r3 | folk-4 | gral-f2 |
| gral | Dhuum Wreckhome | hand | ice-cutters-shanty.r4 | folk-5 | gral-f3 |
| orc | Ulgan Coldhands | watchman | red-creek-trappers.r0 | watch-pine | orc-m4 |
| orc | Varka Fishbreaker | fiddler | red-creek-trappers.r1 | folk-3 | orc-m1 |
| orc | Agra Fourfingers | trapper | red-creek-trappers.r2 | folk-1 | orc-m2 |
| orc | Bruk Halfear | porter | red-creek-trappers.r3 | folk-5 | orc-f3 |
| orc | Dorga Icewalker | cook | red-creek-trappers.r4 | folk-6 | orc-f4 |
| dwarf | Bardo Anvil | watchman | nickel-prospectors.r0 | Old teller | dwarf-old |
| dwarf | Berra Basalt | fiddler | nickel-prospectors.r1 | folk-5 | dwarf-f1 |
| dwarf | Brock Bellows | woodcutter | nickel-prospectors.r2 | folk-3 | dwarf-m2 |
| elf | Corrin Evermay | watchman | birch-painters.r0 | watch-pine | elf-m2 |
| elf | Elder Farrowen | fiddler | birch-painters.r1 | folk-3 | elf-m3 |
| elf | Hale Ilvane | canoe builder | birch-painters.r2 | folk-1 | elf-m4 |
| elf | Junia Lanthe | mender | birch-painters.r3 | folk-5 | elf-f1 |
| orc | Agra Oathkeeper | watchman | pine-shanty.r0 | watch-north | orc-m2 |
| orc | Bruk Quickfoot | fiddler | pine-shanty.r1 | folk-2 | orc-m3 |
| orc | Dorga Redhand | porter | pine-shanty.r2 | folk-6 | orc-f4 |
| vesk | Ossa Nightwade | watchman | cattail-hunters.r0 | watch-pine | vesk-m3 |
| vesk | Rissek Oldshell | fiddler | cattail-hunters.r1 | folk-3 | vesk-m4 |
| vesk | Sesska Quietfoot | hand | cattail-hunters.r2 | folk-4 | vesk-f1 |
| elf | Hale Ilvane | watchman | sugar-camp.r0 | Old teller | elf-old |
| elf | Hollin Merrow | fiddler | sugar-camp.r1 | folk-2 | elf-m1 |
| dwarf | Magn Ironside | watchman | tamarack-still.r0 | watch-gate | dwarf-m1 |
| dwarf | Nanna Lodestone | porter | tamarack-still.r1 | folk-4 | dwarf-f2 |
| dwarf | Odd Mattock | woodcutter | tamarack-still.r2 | folk-2 | dwarf-m3 |
| dwarf | Rurik Pickett | cooper | tamarack-still.r3 | folk-3 | dwarf-m4 |
| gral | Skruul Netripper | watchman | reef-salvagers.r0 | Old teller | gral-old |
| gral | Thoom Rimeback | fiddler | reef-salvagers.r1 | folk-2 | gral-m1 |
| gral | Ugrul Sinker | porter | reef-salvagers.r2 | folk-3 | gral-m2 |
| vesk | Vessra Waterlily | watchman | herbarium-camp.r0 | watch-pine | vesk-m1 |
| vesk | Zissa Wetstone | fiddler | herbarium-camp.r1 | folk-3 | vesk-m2 |
| vesk | Assek of the Reeds | hand | herbarium-camp.r2 | folk-4 | vesk-f3 |
| vesk | Eshka Blackwater | hand | herbarium-camp.r3 | folk-5 | vesk-f4 |
| vesk | Hissa Coldblood | hand | herbarium-camp.r4 | Old teller’s wife | vesk-old |
| orc | Mogra Coldhands | watchman | hemlock-trappers.r0 | watch-pine | orc-m1 |
| orc | Narg Fishbreaker | woodcutter | hemlock-trappers.r1 | folk-3 | orc-m2 |
| orc | Orsha Fourfingers | cook | hemlock-trappers.r2 | folk-4 | orc-f3 |
| orc | Rukka Halfear | hand | hemlock-trappers.r3 | folk-2 | orc-m4 |
| orc | Shurg Icewalker | hand | hemlock-trappers.r4 | folk-3 | orc-m1 |
| orc | Tharga Longtusk | hand | hemlock-trappers.r5 | folk-1 | orc-m2 |
| dwarf | Ivar Ironside | watchman | iron-flank-dig.r0 | watch-north | dwarf-m2 |
| dwarf | Korb Lodestone | fiddler | iron-flank-dig.r1 | folk-2 | dwarf-m3 |
| dwarf | Magn Pickett | canoe builder | iron-flank-dig.r2 | folk-3 | dwarf-m4 |
| elf | Yewan Wenlow | watchman | birch-easel-camp.r0 | watch-pine | elf-m4 |
| elf | Wilding Ashlane | fiddler | birch-easel-camp.r1 | folk-3 | elf-m1 |
| elf | Bryony Corrow | porter | birch-easel-camp.r2 | folk-4 | elf-f2 |
| elf | Celandine Dellane | hand | birch-easel-camp.r3 | folk-5 | elf-f3 |
| elf | Clover Evermay | hand | birch-easel-camp.r4 | folk-6 | elf-f4 |
| orc | Ghor Sharktooth | watchman | stump-movers.r0 | watch-pine | orc-m4 |
| orc | Grask Stormdrum | fiddler | stump-movers.r1 | folk-3 | orc-m1 |
| orc | Rukka Brokenoar | watchman | redpine-loggers.r0 | watch-pine | orc-m2 |
| orc | Shurg Coldhands | chopper | redpine-loggers.r1 | folk-3 | orc-m3 |
| orc | Hurga Icewalker | watchman | blueberry-pickers.r0 | watch-north | orc-m2 |
| orc | Karg Mudlark | cook | blueberry-pickers.r1 | folk-2 | orc-m3 |
| orc | Krusha Nineteeth | hand | blueberry-pickers.r2 | folk-3 | orc-m4 |
| orc | Dura Blackkettle | watchman | ties-and-tallow.r0 | watch-north | orc-m4 |
| orc | Ghor Brokenoar | cook | ties-and-tallow.r1 | folk-2 | orc-m1 |
| orc | Grask Coldhands | woodcutter | ties-and-tallow.r2 | Old teller | orc-old |
| orc | Hurga Fishbreaker | hand | ties-and-tallow.r3 | folk-1 | orc-m3 |
| orc | Karg Fourfingers | hand | ties-and-tallow.r4 | folk-2 | orc-m4 |
| vesk | Kessra Shellback | watchman | herb-root-camp.r0 | watch-pine | vesk-m4 |
| vesk | Lissk Slowriver | cook | herb-root-camp.r1 | folk-3 | vesk-m1 |
| vesk | Nessik Softstep | hand | herb-root-camp.r2 | folk-1 | vesk-m2 |
| vesk | Ossa Stillpool | hand | herb-root-camp.r3 | folk-2 | vesk-m3 |
| vesk | Issel Waterlily | watchman | trapper-beaver-creek.r0 | watch-north | vesk-m4 |
| vesk | Kessra Wetstone | woodcutter | trapper-beaver-creek.r1 | folk-2 | vesk-m1 |
| vesk | Lissk of the Reeds | cooper | trapper-beaver-creek.r2 | folk-3 | vesk-m2 |
| vesk | Nessik Blackwater | cook | trapper-beaver-creek.r3 | folk-1 | vesk-m3 |
| vesk | Ossa Coldblood | hand | trapper-beaver-creek.r4 | folk-2 | vesk-m4 |
| vesk | Rissek Fogwalker | hand | trapper-beaver-creek.r5 | folk-3 | vesk-m1 |
| krell | Skyrri Ridgeborn | watchman | prospector-mica-ridge.r0 | watch-pine | krell-m3 |
| krell | Talonne Shrillcall | grinder | prospector-mica-ridge.r1 | folk-3 | krell-m4 |
| krell | Tirrik Skyfall | woodcutter | prospector-mica-ridge.r2 | folk-1 | krell-m1 |
| krell | Whirra Slipwind | hand | prospector-mica-ridge.r3 | folk-2 | krell-m2 |
| krell | Yrrik Stormcrest | hand | prospector-mica-ridge.r4 | folk-3 | krell-m3 |
| krell | Aerie Thermal | hand | prospector-mica-ridge.r5 | folk-4 | krell-f4 |
| elf | Cedar Sael | watchman | painter-durrell-point.r0 | watch-north | elf-m1 |
| elf | Corrin Silvane | canoe builder | painter-durrell-point.r1 | folk-2 | elf-m2 |
| elf | Elder Tarrant | porter | painter-durrell-point.r2 | folk-3 | elf-m3 |
| elf | Hale Umberlee | whittler | painter-durrell-point.r3 | folk-1 | elf-m4 |
| elf | Hollin Varrow | hand | painter-durrell-point.r4 | folk-2 | elf-m1 |
| orc | Dorga Fishbreaker | watchman | loggers-birch-hollow.r0 | watch-gate | orc-m3 |
| orc | Dura Fourfingers | fiddler | loggers-birch-hollow.r1 | folk-1 | orc-m4 |
| gral | Ogroo Slackwater | watchman | fishermen-shoal-point.r0 | Old teller | gral-old |
| gral | Oorl Undershelf | woodcutter | fishermen-shoal-point.r1 | folk-2 | gral-m1 |
| gral | Rhumm Wreckhome | cooper | fishermen-shoal-point.r2 | folk-3 | gral-m2 |
| gral | Skruul Anchorjaw | hand | fishermen-shoal-point.r3 | folk-4 | gral-f3 |
| krell | Talonne Cloudcut | watchman | sugar-camp-ridge.r0 | watch-gate | krell-m4 |
| krell | Tirrik Downdraft | woodcutter | sugar-camp-ridge.r1 | folk-1 | krell-m1 |
| krell | Whirra Farsight | porter | sugar-camp-ridge.r2 | folk-2 | krell-m2 |
| krell | Yrrik Galewing | camp tender | sugar-camp-ridge.r3 | folk-3 | krell-m3 |
| krell | Aerie Highperch | cooper | sugar-camp-ridge.r4 | folk-1 | krell-m4 |
| krell | Aquila Hoverhawk | hand | sugar-camp-ridge.r5 | folk-5 | krell-f1 |
| dwarf | Garn Basalt | watchman | tug-wooders-cove.r0 | watch-north | dwarf-m1 |
| dwarf | Gorrin Bellows | boatman | tug-wooders-cove.r1 | folk-2 | dwarf-m2 |
| dwarf | Haldor Chisel | hand | tug-wooders-cove.r2 | folk-3 | dwarf-m3 |
| dwarf | Ingrid Cinder | hand | tug-wooders-cove.r3 | folk-4 | dwarf-f4 |
| dwarf | Kari Copper | hand | tug-wooders-cove.r4 | folk-5 | dwarf-f1 |
| elf | Aspen Ilvane | watchman | moonshine-hollow.r0 | Old teller | elf-old |
| elf | Clover Lanthe | fiddler | moonshine-hollow.r1 | folk-6 | elf-f1 |
| elf | Cedar Merrow | cooper | moonshine-hollow.r2 | folk-1 | elf-m2 |
| elf | Corrin Orrin | woodcutter | moonshine-hollow.r3 | folk-2 | elf-m3 |
| gral | Yroom Undershelf | watchman | ice-fishers-island.r0 | Old teller | gral-old |
| gral | Brul Wreckhome | fiddler | ice-fishers-island.r1 | folk-4 | gral-f2 |
| gral | Dhuum Anchorjaw | woodcutter | ice-fishers-island.r2 | folk-2 | gral-m3 |
| gral | Glaum Barnacle | cooper | ice-fishers-island.r3 | folk-3 | gral-m4 |
| gral | Gorl Belowdeep | hand | ice-fishers-island.r4 | folk-4 | gral-f1 |
| orc | Tharga Halfear | watchman | trapper-creek-camp.r0 | watch-north | orc-m1 |
| orc | Ulgan Icewalker | trapper | trapper-creek-camp.r1 | folk-2 | orc-m2 |
| orc | Varka Longtusk | cook | trapper-creek-camp.r2 | folk-3 | orc-m3 |
| orc | Agra Mudlark | woodcutter | trapper-creek-camp.r3 | Old teller | orc-old |
| orc | Bruk Nineteeth | tanner | trapper-creek-camp.r4 | folk-2 | orc-m1 |
| orc | Dorga Oathkeeper | hand | trapper-creek-camp.r5 | folk-6 | orc-f2 |
| dwarf | Ivar Bellows | watchman | hematite-prospectors.r0 | watch-north | dwarf-m2 |
| dwarf | Korb Chisel | fiddler | hematite-prospectors.r1 | folk-2 | dwarf-m3 |
| dwarf | Magda Cinder | porter | hematite-prospectors.r2 | folk-6 | dwarf-f4 |
| dwarf | Nanna Copper | hand | hematite-prospectors.r3 | folk-4 | dwarf-f1 |
| dwarf | Odd Deepwell | hand | hematite-prospectors.r4 | folk-2 | dwarf-m2 |
| krell | Whirra Quillfeather | watchman | escarpment-survey-fly.r0 | watch-pine | krell-m2 |
| krell | Yrrik Redtail | woodcutter | escarpment-survey-fly.r1 | folk-3 | krell-m3 |
| krell | Aerie Ridgeborn | porter | escarpment-survey-fly.r2 | folk-4 | krell-f4 |
| krell | Aquila Shrillcall | hand | escarpment-survey-fly.r3 | folk-5 | krell-f1 |
| elf | Lorn Quillan | watchman | callander-painters.r0 | watch-north | elf-m3 |
| elf | Oren Sael | fiddler | callander-painters.r1 | folk-2 | elf-m4 |
| elf | Neve Silvane | porter | callander-painters.r2 | folk-6 | elf-f1 |
| elf | Saffron Umberlee | hand | callander-painters.r3 | folk-4 | elf-f2 |
| gral | Thoom Sinker | watchman | booth-cutters-camp.r0 | watch-pine | gral-m1 |
| gral | Ugrul Slackwater | fiddler | booth-cutters-camp.r1 | folk-3 | gral-m2 |
| gral | Uruul Wreckhome | porter | booth-cutters-camp.r2 | folk-1 | gral-m3 |
| gral | Wurlm Anchorjaw | grinder | booth-cutters-camp.r3 | folk-2 | gral-m4 |
| vesk | Assek Stillpool | watchman | moving-family-camp.r0 | Old teller | vesk-old |
| vesk | Eshka Undertow | fiddler | moving-family-camp.r1 | folk-2 | vesk-m1 |
| vesk | Hissa Waterlily | washer | moving-family-camp.r2 | folk-6 | vesk-f2 |
| vesk | Issel Wetstone | whittler | moving-family-camp.r3 | folk-4 | vesk-f3 |
| dwarf | Garn Copper | watchman | trout-lake-netters.r0 | watch-north | dwarf-m2 |
| dwarf | Gorrin Deepwell | cooper | trout-lake-netters.r1 | folk-2 | dwarf-m3 |
| dwarf | Haldor Flint | boatman | trout-lake-netters.r2 | folk-3 | dwarf-m4 |
| dwarf | Ingrid Gritstone | fish drier | trout-lake-netters.r3 | folk-4 | dwarf-f1 |
| dwarf | Kari Hobnail | hand | trout-lake-netters.r4 | folk-5 | dwarf-f2 |
| dwarf | Magda Ironside | hand | trout-lake-netters.r5 | folk-6 | dwarf-f3 |
| elf | Larkin Farrowen | watchman | south-shore-berry-pickers.r0 | watch-gate | elf-m3 |
| elf | Maris Ilvane | fiddler | south-shore-berry-pickers.r1 | folk-4 | elf-f4 |
| elf | Oren Lanthe | cooper | south-shore-berry-pickers.r2 | folk-2 | elf-m1 |
| elf | Neve Merrow | hand | south-shore-berry-pickers.r3 | folk-6 | elf-f2 |
| elf | Saffron Orrin | hand | south-shore-berry-pickers.r4 | folk-4 | elf-f3 |
| elf | Larkin Ashlane | whittler | slow-echo.r0 | folk-3 | elf-m1 |
| elf | Maris Avenel | hand | slow-echo.r1 | Old teller’s wife | elf-old |
