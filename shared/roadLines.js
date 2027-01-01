// The small chart graph is also the common index for traffic and turns.
// Detailed two-metre heights follow the laser sheets as one travels.
import {walks,roadVersion,roadSheets} from './roadIndex.js'
import {sheetKey,sheetSide} from './lidar.js'

const local=typeof process!=='undefined'&&process.versions?.node
function read(name){
 const base=import.meta.url,file=new URL('../public/lake/roads/'+name+'.bin',base)
 return process.getBuiltinModule('zlib').gunzipSync(process.getBuiltinModule('fs').readFileSync(file))
}
async function download(){
 const response=await fetch('/v/'+roadVersion+'/lake/roads/network.bin')
 if(!response.ok)throw Error('The road chart failed to arrive')
 return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
function decode(bytes){
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let off=4+data.getUint32(0,true)
 const rows=JSON.parse(new TextDecoder().decode(bytes.subarray(4,off)))
 const roads=rows.map(([kind,width,n,bridges,safe])=>{
  const path=new Float64Array(2*n),heights=new Float32Array(n)
  let x=data.getInt32(off,true),z=data.getInt32(off+4,true);off+=8
  for(let i=0;i<n;i++,off+=6){
   path[i*2]=(x+=data.getInt16(off,true))/10
   path[i*2+1]=(z+=data.getInt16(off+2,true))/10
   heights[i]=data.getUint16(off+4,true)/100
  }
  return Object.assign([null,null,width,path,heights,bridges],{class:kind,traffic:!!safe})
 })
 if(off!==bytes.length)throw Error('Incomplete road chart')
 return roads.concat(walks)
}
export const roadLines=decode(local?read('network'):await download())
export {posts} from './roadSigns.js'
const names=new Map(roadSheets.map(([x,z])=>[sheetKey(x,z),x+'_'+z]))
const profiles=new Map()
export function addRoadSheet(id,bytes){
 const buf=new Uint16Array(bytes.buffer||bytes,bytes.byteOffset||0,bytes.byteLength/2)
 const index=new Map()
 for(let i=0;i<buf.length;){
  const k=buf[i]*65536+buf[i+1],n=buf[i+2]
  index.set(k,buf.subarray(i+3,i+3+n))
  i+=3+n
 }
 profiles.set(id,index)
}
export const dropRoadSheet=id=>profiles.delete(id)
export function profile(road,i,t,x,z,coarse){
 const id=sheetKey(Math.floor(x/sheetSide),Math.floor(z/sheetSide))
 if(local&&!profiles.has(id)&&names.has(id)){
  if(profiles.size>=36)profiles.delete(profiles.keys().next().value)
  addRoadSheet(id,read(names.get(id)))
 }
 const a=profiles.get(id)?.get(road*65536+i)
 if(!a)return coarse
 const f=t*(a.length-1),j=Math.min(a.length-2,Math.max(0,Math.floor(f)))
 return (a[j]+(a[j+1]-a[j])*(f-j))*.01
}
