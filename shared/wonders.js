// Plans for the great places of the lake. Local metres, +Z being the front.
// Heights are above the site's own datum, y.
import {nightglass} from './siteNightglass.js'
import {ferrymen} from './siteNarrows.js'
import {camp} from './siteCamp.js'
import {music} from './siteMusic.js'
import {gullrock,duchesnay,wasi,sisters} from './sitesEast.js'
import {haven} from './siteHaven.js'
import {lavase,sturgeon,gold,fraser,wisps} from './sitesIsles.js'
import {mine,brigade} from './sitesDeep.js'
import {balloons} from './siteBalloons.js'
import {curios} from './curios.js'
import {fleche} from './siteArchery.js'
import {manitou} from './sitesManitou.js'
import {waySites} from './waySites.js'
import {settleSites} from './settle/index.js'
export const wonders=[nightglass,ferrymen,camp,music,haven,gullrock,duchesnay,wasi,sisters,lavase,sturgeon,gold,fraser,wisps,mine,brigade,...balloons,...curios,fleche,...manitou,...waySites,...settleSites]
