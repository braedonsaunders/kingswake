// node tools/solids.mjs <file>: what is solid, everywhere on the lake.
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {bakeAll} from './solidBake.mjs'
const {bytes,places,failed}=await bakeAll(loadAtlas())
if(failed.length)throw Error('A place could not be drawn:\n'+failed.join('\n'))
writeFileSync(process.argv[2],bytes)
console.log('solids: '+places.length+' places, '+places.reduce((n,[,r])=>n+r.length,0)+' shapes')
process.exit(0)
