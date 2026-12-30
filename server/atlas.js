import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodeAtlas} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
let loaded
const read=name=>{
 const data=gunzipSync(readFileSync(new URL('../public/lake/'+name,import.meta.url)))
 return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
}
export function loadAtlas(){
 return loaded??=decodeAtlas(read('shore.bin'),decodeCountry(read('land.bin'),null,read('narrows.bin')))
}
