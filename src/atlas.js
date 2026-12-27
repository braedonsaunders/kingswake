import {decodeAtlas} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
let atlas
async function read(name){
 const r=await fetch('/lake/'+name)
 if(!r.ok)throw Error('The coastal chart failed to load')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export function loadAtlas(){
 return atlas??=Promise.all([read('shore.bin'),read('land.bin')])
  .then(([lake,land])=>decodeAtlas(lake,decodeCountry(land))).catch(e=>{atlas=undefined;throw e})
}
