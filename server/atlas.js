import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodeAtlas} from '../shared/atlas.js'
import {readRelief,sheetKey} from '../shared/lidar.js'
import {sheets} from '../shared/laserIndex.js'
import {readInland} from '../shared/inland.js'
import {sheets as inland} from '../shared/inlandIndex.js'
import {readCrags} from '../shared/crags.js'
import {sheets as crags} from '../shared/cragIndex.js'
import {readWoods} from '../shared/realWoods.js'
import {sheets as woods} from '../shared/woodIndex.js'
import {decodeCountry} from '../shared/country.js'
let loaded
const read=name=>{
 const data=gunzipSync(readFileSync(new URL('../public/lake/'+name,import.meta.url)))
 return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
}
// The inland sheets cover the whole map, some 270 MB of memory opened out.
// Keep only those lately walked on. Opening one again takes a millisecond.
const inlandStore=(limit=96)=>store('inland',inland,readInland,limit)
// The raw survey. tools/sharp/crags.py measures against the ground without it.
const cragStore=(limit=96)=>store('crags',process.env.KW_BARE?[]:crags,readCrags,limit)
const woodStore=(limit=40)=>store('woods',process.env.KW_BARE?[]:woods,readWoods,limit)
function store(folder,sheets,read,limit){
 const known=new Map(sheets.map(([i,j])=>[sheetKey(i,j),folder+'/'+i+'_'+j+'.bin'])),open=new Map()
 return {get(key){
  let tile=open.get(key)
  if(tile){open.delete(key);open.set(key,tile);return tile}
  const name=known.get(key)
  if(!name)return
  if(open.size>=limit)open.delete(open.keys().next().value)
  open.set(key,tile=read(gunzipSync(readFileSync(new URL('../public/lake/'+name,import.meta.url)))))
  return tile
 }}
}
export function loadAtlas(){
 return loaded??=readLake()
}
export function readLake(ports){
 const terrain=new Map()
 for(const [i,j] of sheets)terrain.set(sheetKey(i,j),()=>readRelief(read('relief/'+i+'_'+j+'.bin')))
 const country=decodeCountry(read('land.bin'),null,read('narrows.bin'),terrain,inlandStore(),cragStore(),woodStore())
 return decodeAtlas(read('shore.bin'),country,null,ports)
}
