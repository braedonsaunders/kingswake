# Wildlife survey

Run `nice -n 15 node tests/woods.mjs` from the checkout root. Each row covers the same ten 1 km forest walks per region, 50 km altogether. The comparison uses the same script with the game modules from 1d44c4d. Each walk starts at the specified time. Day starts at 500, dusk at 1210 and night at 1700 on the tenth of the month.

The observer walks at 4.8 m/s and looks straight ahead. Every 2 m the survey checks animals within 60 m against a 104° horizontal view, a 72° vertical view, terrain and individual trunk radii and heights. It counts each animal once per walk. Intervals use groups so a buck and two does together count as one encounter. Large groups include deer, moose, foxes, wolves, bears, beavers and porcupines. The survey uses the shared routes and activity rules. It omits player noise, pursuit, foliage, lighting and whether a person would notice a small animal in the dark.

Numbers show before → after. Intervals are seconds between visible groups.

| Month | Light | Within 60 m | Visible | Groups | Large groups | Seconds per group | Seconds per large group |
|---|---|---:|---:|---:|---:|---:|---:|
| July | Day | 26 → 308 | 16 → 237 | 10 → 161 | 6 → 48 | 1042 → 65 | 1736 → 217 |
| July | Dusk | 27 → 412 | 14 → 300 | 9 → 202 | 6 → 53 | 1157 → 52 | 1736 → 197 |
| July | Night | 4 → 266 | 1 → 200 | 1 → 132 | 1 → 38 | 10417 → 79 | 10417 → 274 |
| October | Day | 26 → 308 | 16 → 237 | 10 → 161 | 6 → 48 | 1042 → 65 | 1736 → 217 |
| October | Dusk | 27 → 412 | 14 → 300 | 9 → 202 | 6 → 53 | 1157 → 52 | 1736 → 197 |
| October | Night | 4 → 266 | 1 → 200 | 1 → 132 | 1 → 38 | 10417 → 79 | 10417 → 274 |
| January | Day | 26 → 291 | 16 → 225 | 10 → 149 | 6 → 48 | 1042 → 70 | 1736 → 217 |
| January | Dusk | 27 → 389 | 14 → 284 | 9 → 186 | 6 → 53 | 1157 → 56 | 1736 → 197 |
| January | Night | 4 → 266 | 1 → 200 | 1 → 132 | 1 → 38 | 10417 → 79 | 10417 → 274 |

## Visible animals per 10 km

| Month | Light | West | South | North | East | River |
|---|---|---:|---:|---:|---:|---:|
| July | Day | 3 → 37 | 1 → 43 | 8 → 58 | 3 → 53 | 1 → 46 |
| July | Dusk | 1 → 55 | 1 → 53 | 8 → 69 | 3 → 68 | 1 → 55 |
| July | Night | 0 → 28 | 0 → 39 | 0 → 48 | 0 → 47 | 1 → 38 |
| October | Day | 3 → 37 | 1 → 43 | 8 → 58 | 3 → 53 | 1 → 46 |
| October | Dusk | 1 → 55 | 1 → 53 | 8 → 69 | 3 → 68 | 1 → 55 |
| October | Night | 0 → 28 | 0 → 39 | 0 → 48 | 0 → 47 | 1 → 38 |
| January | Day | 3 → 37 | 1 → 38 | 8 → 55 | 3 → 50 | 1 → 45 |
| January | Dusk | 1 → 54 | 1 → 48 | 8 → 66 | 3 → 63 | 1 → 53 |
| January | Night | 0 → 28 | 0 → 39 | 0 → 48 | 0 → 47 | 1 → 38 |
