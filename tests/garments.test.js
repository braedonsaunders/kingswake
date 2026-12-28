// Check the actual cut at the centre of each triangle, in the parts of
// the scan that used to pick up shadows, leather or bare skin as patches.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateRawSync} from 'node:zlib'
import cast from '../src/cast.js'

const inside=(lo,hi)=>(x,y)=>x<.144&&y>lo&&y<hi
const regions=[
 ['maid','skirt',2,inside(.67,1.09)],
 ['maid','back of bodice',1,(x,y,z)=>x<.13&&y>1.38&&y<1.5&&z>.04],
 ['clerk','lower coat',1,(x,y)=>x>.04&&x<.13&&y>.68&&y<1.09],
 ['crone','skirt',2,inside(.42,1.08)],
 ['cook','apron',3,inside(.54,1.06)],
 ['merchant','back of coat',1,(x,y,z)=>z>.032&&x<.144&&y>.65&&y<1.33]
]
for(const [name,part,channel,inRegion] of regions){
 test(name+' wears the same fabric across the '+part,()=>{
  const file=ext=>readFileSync(new URL('../public/people/'+name+'.'+ext,import.meta.url))
  const raw=file('bin'),cuts=inflateRawSync(file('m'))
  const {low,high,lods}=cast[name],[start,count]=lods[0],base=8+24*raw.readUInt32LE()
  // In the rest pose the hands lie against the sides of the skirt.
  const arm=Object.keys(cast[name].joints).map(j=>/^(arm|elbow|hand|curl|tip)/.test(j))
  const sleeve=offset=>arm[raw[offset+16]]
  let total=0,matched=0
  for(let t=start;t<start+count;t+=3){
   const a=8+24*raw.readUInt32LE(base+t*4),b=8+24*raw.readUInt32LE(base+t*4+4),c=8+24*raw.readUInt32LE(base+t*4+8)
   if(sleeve(a)||sleeve(b)||sleeve(c))continue
   const coord=i=>low[i]+(high[i]-low[i])*(32768+(raw.readInt16LE(a+i*2)+raw.readInt16LE(b+i*2)+raw.readInt16LE(c+i*2))/3)/65535
   if(!inRegion(Math.abs(coord(0)),coord(1),coord(2)))continue
   const pixel=(i,size)=>Math.floor(size*(raw.readUInt16LE(a+i)+raw.readUInt16LE(b+i)+raw.readUInt16LE(c+i))/(3*65535))
   const cut=cuts[pixel(14,640)*512+pixel(12,512)]
   total++
   if(cut===channel||cut>>4===channel)matched++
  }
  assert.ok(total>30&&matched/total>.98,matched+' of '+total+' triangles')
 })
}
