// Everything a vision needs, kept out of the way until somebody is near one.
import {makeVision} from './echoKit.js'
import {scenes} from './echoScenes.js'
import {town} from './echoTown.js'
import {fleet} from './echoFleet.js'
import {west} from './echoWest.js'
import * as ships from './echoShips.js'
export {makeVision,ships}
export const stages={...scenes,...town,...fleet,...west}
