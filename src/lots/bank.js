// On the drops beside a street only a narrow bed will stand. Bury the
// uphill course, leaving the same level earth behind the downhill face.
import {streetRandom} from '../../shared/streets.js'
import {sides,granite,oak} from '../portsMason.js'
import {plant,crown,winterSprigs} from '../portsGreens.js'
import {bed} from '../portsYards.js'
import {prop} from '../portsQuay.js'

export function drawBank(b,{w,ledge:y,crop,city},stage,l,seed){
 const rand=streetRandom(seed),timber=crop==='nets'||crop==='cargo',tree=crop==='tree'
 const dwarf=city==='lamp'||city==='cairn',elf=city==='bell'||city==='pine'
 if(!stage){
  b.box('granite',l.rock,0,-1.85,0,w,1.85+y-.1,1.63)
  if(timber){
   for(let i=0;i<6;i++)b.box('oak',oak,0,y-.11,(i-2.5)*.29,w,.11,.278)
   for(const f of sides)b.round('oak',oak,1.96*f,-1.65,.74,.127,1.76+y,.1,8)
   return
  }
  b.box('rock',0x493726,0,y-.12,0,w-.27,.12,1.36)
  for(const f of sides){
   b.box('stone',l.rock,0,y-.14,.75*f,w,.22,.29)
   b.box('stone',l.rock,(w/2-.12)*f,y-.14,0,.24,.22,1.32)
  }
  if(tree)crown(b.at(0,y,0),rand,elf?13:15,3.5+rand()*1.45,.105)
  return
 }
 if(timber){
  // Outbound goods on the upper stages. Leave the wet boards for fish.
  const m=b.at(0,y,0,seed%2?Math.PI:0),load={type:crop,z:seed%3?9:0,seed}
  prop(m,load,l,1)
  if(crop==='cargo'){
   prop(m,load,l,2)
   m.put(seed%2?'coil':'bucket',1.77,0,.14,seed%6,.82)
  }
  return
 }
 const n=dwarf?4:6
 for(const f of sides)for(let i=0;i<n;i++){
  const tint=i%3?l.rock:granite
  b.box('stone',tint,(i+.5-n/2)*w/n,y+.072,f*.75,w/n-.015,.075+rand()*.02,.335)
 }
 if(b.style?.winter)return winterSprigs(b.at(0,y,0),rand,w-.55)
 if(crop==='herbs'){
  for(let i=0;i<4;i++)bed(b,i-2,y,i-1,y,0,seed+i,i===0,i===3)
  for(let i=-3;i<=3;i++)b.put(seed%3?'cabbage':'herbs',i*.55,y+.09,rand()*.18-.09,rand()*6,.74+rand()*.21)
 }else{
  const flowers=elf?[9,1,4,10]:dwarf?[2,4,10,11]:[5,0,3,4,10]
  for(let i=0;i<23;i++){
   const x=rand()*3.7-1.85,z=rand()-.5
   if(tree&&Math.hypot(x,z)<.24)continue
   const kind=flowers[Math.floor(rand()*flowers.length)],h=(kind===9?.86:.44)*(.76+rand()*.54)
   plant(b,kind,x,y-.03,z,h,.42+rand()*.29,rand()*6,{lean:.1,shade:.77+.23*rand()})
  }
 }
}
