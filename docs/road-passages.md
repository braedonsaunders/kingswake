# Crew recalls between all ports

Run `NAVY_SWEEP=1 node --test tests/recall.test.js` to send each hull between all 18 ports in both directions. Each run checks 306 passages per hull, or 918 in all. The table lists every failed passage by its game port IDs. Read each row from the departure on the left to each destination on the right. Omitted rows passed in both runs.

On `07cbae5b4`, 844 passed and 74 failed. On `723c7613f`, 844 passed and 74 failed. Both runs failed the exhaustive assertion. The repeat split the work by hull across processes, with the same checks for every ordered pair. The lists match exactly. There were 20 failures for Swift, 5 for Trader and 49 for Crown.

| Hull | Departure | Failed destinations on `07cbae5b4` | Failed destinations on `723c7613f` |
| --- | --- | --- | --- |
| swift | ash | veil | veil |
| swift | crown | veil | veil |
| swift | elm | veil | veil |
| swift | kiln | veil | veil |
| swift | pine | veil | veil |
| swift | rook | veil | veil |
| swift | saint | veil | veil |
| swift | salt | veil | veil |
| swift | tarn | veil | veil |
| swift | veil | ash, crown, elm, kiln, pine, rook, saint, salt, tarn, white | ash, crown, elm, kiln, pine, rook, saint, salt, tarn, white |
| swift | white | veil | veil |
| trader | bell | salt | salt |
| trader | cairn | west | west |
| trader | saint | elm | elm |
| trader | salt | bell | bell |
| trader | west | cairn | cairn |
| crown | ash | cairn, drift, west | cairn, drift, west |
| crown | cairn | ash, crown, kiln, lamp, oak, pine, rook, saint, salt, tarn, veil, white | ash, crown, kiln, lamp, oak, pine, rook, saint, salt, tarn, veil, white |
| crown | crown | cairn, west | cairn, west |
| crown | drift | ash, kiln, pine, rook, tarn | ash, kiln, pine, rook, tarn |
| crown | kiln | cairn, drift, west | cairn, drift, west |
| crown | lamp | cairn, rook | cairn, rook |
| crown | oak | cairn | cairn |
| crown | pine | cairn, drift, thorn | cairn, drift, thorn |
| crown | rook | cairn, drift | cairn, drift |
| crown | saint | cairn, west | cairn, west |
| crown | salt | cairn | cairn |
| crown | tarn | cairn, drift, west | cairn, drift, west |
| crown | thorn | pine | pine |
| crown | veil | cairn | cairn |
| crown | west | ash, crown, kiln, saint, tarn, white | ash, crown, kiln, saint, tarn, white |
| crown | white | cairn, west | cairn, west |
