import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodeAtlas} from '../shared/atlas.js'
import {readRelief,sheetKey} from '../shared/lidar.js'
import {sheets} from '../shared/laserIndex.js'
import {decodeCountry} from '../shared/country.js'
let loaded
const read=name=>{
 const data=gunzipSync(readFileSync(new URL('../public/lake/'+name,import.meta.url)))
 return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
}
export function loadAtlas(){
 if(loaded)return loaded
 const terrain=new Map()
 for(const [i,j] of sheets)terrain.set(sheetKey(i,j),()=>readRelief(read('relief/'+i+'_'+j+'.bin')))
 const country=decodeCountry(read('land.bin'),null,read('narrows.bin'),terrain)
 return loaded=decodeAtlas(read('shore.bin'),country)
}
