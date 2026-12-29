import {fort,emplacements} from '../shared/islandFort.js'
import {offset} from '../shared/navy.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {burning,blaze} from './flames.js'

export function mortice(root,chart){
 const base=root.position.y,oak=0x66422c,tar=0x342d28,iron=0x332f2e,rock=0x988976,red=0x9a3423
 const ground=(x,z)=>{const p=offset(fort,x,z);return chart.height(p.x,p.z)-base}
 const b=new Mason(),gate=new Mason(),pay=new Mason(),logs=new Mason(),fires=[]
 const finish=m=>{const g=m.finish(yard());root.add(g);return g}
 const guns=emplacements.map(({u:x})=>{
  const h=4-base,g=new Mason()
  b.box('stone',rock,x,-base-1,-10,6.4,4.8,5.7)
  for(const y of [h-2.6,h-.55,h-.22])b.box('oak',tar,x,y,-10,6.7,.24,5.92)
  for(const f of [-1,1]){
   for(let j=0;j<6;j++)b.tube('bark',oak,[[x+3.2*f,-base,-12.65+j],[x+3.2*f,h+.4,-12.65+j]],.19,7)
   for(let j=0;j<4;j++)b.tube('bark',oak,[[x+f*(1.24+j*.55),-base,-12.86],[x+f*(1.24+j*.55),h+.89,-12.86]],.26,8)
   b.box('oak',tar,x+f*2.18,h+.68,-12.82,2.52,.3,.76)
   b.box('oak',red,x+f*2.18,h+.45,-13.17,2.5,.14,.08)
   b.box('stone',rock,x+f*3,h,-10,.5,.84,5)
  }
  g.put('navalgun',x,h,-11,0,1.8)
  for(let j=0;j<3;j++)g.put('barrel',x-2,h,-9+j*.6,j,.84)
  const smoke=burning([['smoke',x,h,-10,2,1]])
  root.add(smoke)
  return {gun:finish(g),smoke}
 })
 for(let i=-21;i<=21;i++){
  if(Math.abs(i)<7)continue
  const x=-4.5+i*.28
  b.tube('bark',oak,[[x,-base,-9],[x,2.13+.12*Math.sin(i),-9],[x,2.52,-9]],t=>t>.99?.01:.16,7)
 }
 for(const f of [-1,1]){
  const x=-4.5+f*1.78
  b.box('oak',tar,x,-base,-9,.42,5,.46)
  for(const y of [.6,1.84])b.box('oak',tar,x+f*1.96,y,-9.15,4,.24,.22)
  fires.push(...blaze(x,5-base,-9,.46,.86,{halo:5}))
 }
 b.box('oak',tar,-4.5,2.69,-9,4.8,.4,.4)
 for(let i=0;i<22;i++){
  const x=-12.3+i*.3
  for(let j=1;j<7;j++){
   const at=(u,v)=>[u,ground(u,v)+.07,v]
   b.face('oak',i%3?oak:0x78533a,at(x,j),at(x,j+1),at(x+.298,j+1),at(x+.298,j))
  }
 }
 // Storehouse. The ground runs down towards the east wall.
 for(const f of [-1,1]){
  for(let j=0;j<13;j++){
   const y=-.5+j*.28
   b.box('oak',tar,-9+3.31*f,y,4,.38,.27,6.6)
   b.box('oak',tar,-9+2.28*f,y,.8,2.54,.27,.35)
   if(f>0)b.box('oak',tar,-9,y,7.12,7,.27,.35)
  }
  for(const x of [1.13,3.32])b.box('oak',oak,-9+x*f,-.45,.56,.24,3.7,.3)
  b.box('oak',oak,-9+3.46*f,-.45,7.24,.26,3.7,.28)
  for(const z of [.18,7.76])b.beam('oak',oak,[-9+f*3.91,2.89,z],[-9,4.68,z],.24,.32)
  b.beam('oak',tar,[-9+f*3.94,2.95,4],[-9,4.74,4],.22,7.66)
  for(let i=0;i<4;i++)b.box('stone',rock,-9+2.36*f,-.5+i*.24,.61,2.32,.23,.58)
  b.put('barrel',-9+f*2.3,ground(-9+f*2.3,5)+.07,5,f,1.4)
  fires.push(...blaze(-9+f*1.18,1.98,.24,.18,.44,{halo:4}))
  b.box('plain',iron,-9+f*1.18,1.52,.32,.16,.49,.18)
 }
 // Yard lanterns, shuttered window trim, and supply crates along the east and south gable walls.
 for(const z of [2.4,5.6]){
  b.box('oak',oak,-5.48,1.55,z,.14,.85,.88)
  b.box('fire',0xffa64a,-5.42,1.62,z,.06,.56,.62)
  b.box('oak',tar,-5.39,1.62,z,.05,.62,.08)
  b.box('oak',tar,-5.39,1.62,z,.05,.08,.68)
 }
 for(const x of [-10.5,-7.5]){
  b.box('oak',oak,x,1.55,7.32,.92,.88,.14)
  b.box('fire',0xffa64a,x,1.62,7.38,.66,.58,.06)
  b.box('oak',tar,x,1.62,7.41,.08,.62,.05)
  b.box('oak',tar,x,1.62,7.41,.7,.08,.05)
  b.box('oak',red,x,1.55,7.36,.16,.92,.08)
 }
 b.box('oak',oak,-9,3.4,7.3,.74,.58,.14)
 b.box('oak',red,-9,2.85,7.32,6.4,.14,.1)
 fires.push(...blaze(-9,2.25,7.55,.16,.38,{halo:3.5}))
 b.box('plain',iron,-9,1.85,7.42,.14,.42,.14)
 fires.push(...blaze(-5.25,2.2,4,.16,.38,{halo:3.5}))
 b.box('plain',iron,-5.38,1.8,4,.14,.42,.14)
 for(const [n,x,z,a,s]of[['crate',-4.8,2.1,.2,1.1],['barrel',-4.7,3.3,.8,1.15],['barrel',-4.9,4.6,.1,1.0],['sack',-4.6,5.7,1.2,1.1],['crate',-3.8,2.8,.6,.85],['barrel',-10.8,7.9,.4,1.15],['crate',-9.2,8.1,.15,1.1],['sack',-7.6,7.9,1.0,1.05]]){
  b.put(n,x,ground(x,z)-.02,z,a,s)
 }
 for(let j=0;j<6;j++)for(const z of [.81,7.1])b.box('oak',tar,-9,3.1+j*.26,z,6.58-j*1.13,.26,.34)
 b.box('oak',oak,-9,2.41,.54,2.56,.28,.33)
 b.box('oak',tar,-9,2.68,.8,2.16,.46,.35)
 for(let j=0;j<9;j++)gate.box('oak',red,-9.96+j*.24,-.34,.79,.23,2.78,.14)
 for(const y of [.38,1.71])gate.box('plain',iron,-9,y,.69,2.1,.13,.08)
 gate.box('brass',0xc39641,-9,1,.61,.32,.38,.11)
 pay.put('chest',-9,ground(-9,4.7)+.07,4.7,Math.PI,1.6)
 for(let i=0;i<8;i++)pay.put('gold',-9+Math.cos(i)*.86,ground(-9+Math.cos(i)*.86,4+.37*Math.sin(i))+.085,4+.37*Math.sin(i),i,1.45)
 // Pairs of chained spars with red and white marker piles.
 for(let j=0;j<10;j++){
  const x=-40.2+j*7.6
  for(const z of [-49.38,-48.62])logs.tube('bark',oak,[[x-3.74,.12-base,z],[x+3.74,.12-base,z]],.39,9)
  for(const f of [-1,1])logs.box('plain',iron,x+f*3.25,-base-.3,-49,.23,.9,1.6)
 }
 for(const x of [-44,32]){
  logs.tube('bark',tar,[[x,-base-5,-49],[x,3-base,-49]],.42,9)
  for(let j=0;j<3;j++)logs.tube('plain',j%2?0xe0d5bb:red,[[x,1.8+j*.4-base,-49],[x,2.2+j*.4-base,-49]],.44,9)
 }
 finish(b)
 const chain=finish(logs),door=finish(gate),cargo=finish(pay),lights=burning(fires)
 root.add(lights)
 return (state,mark)=>{
  chain.visible=!mark?.cleared&&(state?.chain??60)>0
  door.visible=!mark?.cleared
  cargo.visible=!mark?.looted
  for(const [i,{gun,smoke}]of guns.entries()){
   gun.visible=!mark?.cleared&&(state?.guns?.[i]??76)>0
   smoke.visible=!gun.visible&&!mark?.looted
  }
 }
}
