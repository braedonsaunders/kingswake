// Everything a vision needs, kept out of the way until the veil opens.
import {makeVision} from './echoKit.js'
import {scenes} from './echoScenes.js'
import {town} from './echoTown.js'
import {fleet} from './echoFleet.js'
import {west} from './echoWest.js'
export {makeVision}
export const stages={...scenes,...town,...fleet,...west}
