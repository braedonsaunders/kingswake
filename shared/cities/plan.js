// Fictional districts. The pegs are offsets in metres from the river mouth.
// A row follows one side of a survey line, or both. The gaps between rows
// are real lanes, so a turn through a block always leads somewhere.
import {waterfront,footbridge,river,deuxWharf} from './waterfront.js'
import {from} from '../plan.js'
import {track} from '../roads.js'

export const deux={
 id:'deux',name:'Deux-Rives',...river,
 text:'The duck in the top hat is running for mayor. Pick up a ballot at city hall.',
 quays:waterfront(),bridge:footbridge,wharf:deuxWharf,coachStop:{x:river.x+16,z:river.z+156},
 wards:['La Grande-Rue','Vieux-Port','Les Forges','La Côte','Le Marché','Les Fumées','Le Trou','La Gare'],
 squares:[
  ['Marché',-118,-84,57,45,4],
  ['Place de la Cloche',85,-169,60,47,0],
  ['Clos des lilas',150,-201,43,40,3]
 ],
 // Front centre, width and depth, bearing, floors, district.
 anchors:[
  ['hall',85,-193,44,20,0,4,0],
  ['church',116,-157,23,34,-1.57,5,0],
  ['hotel',-118,-107,38,17,0,4,4],
  ['theatre',54,-167,32,19,1.57,4,0],
  ['market',-148,-84,32,14,1.57,2,4],
  ['forge',248,-199,48,24,.23,3,2],
  ['station',-101,194,50,18,Math.PI,3,7],
  ['warehouse',-277,92,34,15,3.47,3,5],
  ['mill',-314,133,44,25,3.02,4,5],
  ['customs',210,-120,21,12,.27,4,1]
 ],
 // District, side (-1 on the left travelling from the first peg), half
 // width, then the bends of the street. Zero leaves a lane or staircase.
 rows:[
  [0,2,7,-27,-155,20,-166,23,-139,56,-140,85,-146],
  [0,2,7,85,-146,82,-121,104,-116,163,-126,222,-152,291,-172],
  [0,2,6,-245,-151,-183,-146,-135,-151,-71,-135,-27,-155],
  [0,2,8,-53,-335,-34,-206,-18,-95,-10,-39],
  [0,2,8,1,65,13,148,26,251,40,341],
  [1,-1,4,-349,-40,-299,-43,-263,-30,-219,-28,-180,-22,-129,-28,-73,-25,-12,-23],
  [1,-1,4,-10,-23,22,-36,46,-78,88,-85,136,-81,185,-107,241,-122,293,-145],
  [1,1,4,-345,112,-305,95,-246,74,-177,67,-112,76,-52,79,4,74,47,59,112,33,149,22],
  [1,2,3,14,-160,8,-116,29,-95,82,-121],
  [1,2,3,-175,-144,-176,-108,-192,-72,-180,-22],
  [1,0,2,-253,-64,-226,-45,-192,-72],
  [1,0,2,-118,-61,-129,-28,-135,-13],
  [1,0,2,104,-116,111,-79,141,-63,150,-48],
  [1,0,2,47,59,65,88,104,123],
  [4,2,4,-148,-106,-181,-105,-224,-119,-245,-151],
  [4,2,4,-89,-84,-50,-92,-18,-95],
  [4,2,3,-145,-107,-135,-151],
  [4,2,3,-148,-61,-192,-46,-216,-29],
  [4,2,3,-89,-61,-47,-58,-10,-39],
  [3,2,3,-349,-40,-323,-81,-277,-103,-245,-151,-226,-197,-162,-198,-107,-209,-34,-206],
  [3,2,3,-323,-81,-351,-140,-331,-193,-267,-227,-223,-248,-150,-244,-95,-263,-42,-254],
  [3,2,3,-351,-140,-298,-152,-245,-151],
  [3,0,2,-298,-152,-277,-103,-253,-64,-263,-30],
  [3,0,2,-162,-198,-183,-146],
  [2,2,6,-34,-206,22,-237,96,-251,199,-234,251,-245,327,-226],
  [2,2,5,291,-172,251,-192,199,-181,163,-126],
  [2,2,4,199,-181,199,-234],
  [0,0,3,57,-190,54,-223,96,-251],
  [5,2,5,-396,149,-331,118,-274,120,-219,110,-177,112,-119,139],
  [5,2,4,-345,112,-376,164,-320,186,-248,166,-219,110],
  [5,0,3,-177,67,-177,112,-153,167],
  [6,2,3,-177,112,-130,97,-80,118,-34,103,7,110,40,96,66,106,104,123,135,101],
  [6,2,3,13,148,54,153,104,123,115,167,74,194,18,188],
  [6,2,3,112,33,136,58,106,70,84,91,66,106],
  [6,0,2,-52,79,-80,118,-68,167],
  [7,2,7,-248,166,-153,167,-68,167,15,167],
  [7,2,6,-216,221,-152,221,-48,221,23,221],
  [7,2,5,-216,166,-216,258,-89,258,27,258],
  [7,0,4,-152,167,-152,258],
  [7,0,4,-48,167,-48,258],
  // Close the six outer street ends into loops without shifting earlier street indices.
  [2,0,4,293,-145,291,-172,327,-226],
  [5,0,4,-396,149,-376,164],
  [5,0,4,-119,139,-119,167],
  [6,0,3,149,22,136,58,135,101,115,167]
 ]
}
const {hypot,atan2,PI,floor,abs,sin,cos,min,max}=Math
const axes=p=>[[cos(p.a),-sin(p.a)],[sin(p.a),cos(p.a)]]
function radius(p,x,z){
 const [[u,v],[k,l]]=axes(p)
 return (abs(x*u+z*v)*p.w+abs(x*k+z*l)*p.d)*.5
}
export function overlap(a,b,pad=0){
 if(abs(a.x-b.x)+abs(a.z-b.z)>a.w+a.d+b.w+b.d+pad*2)return false
 for(const [x,z] of [...axes(a),...axes(b)])
  if(abs((a.x-b.x)*x+(a.z-b.z)*z)>=radius(a,x,z)+radius(b,x,z)+pad)return false
 return true
}
export function layout(city){
 const streets=[],lots=[],squares=city.squares.map(([name,x,z,w,d,ward])=>({name,x:city.x+x,z:city.z+z,w,d,ward,a:0}))
 for(const [ward,side,width,...points] of city.rows)for(let i=2;i<points.length;i+=2){
  const x=points[i-2]+city.x,z=points[i-1]+city.z,u=points[i]+city.x,v=points[i+1]+city.z
  const length=hypot(u-x,v-z),a=atan2(z-v,u-x)
  streets.push({index:streets.length,ward,side,width,x,z,u,v,length,a,path:{x:(x+u)/2,z:(z+v)/2,a,w:length+1,d:width*2-.6}})
 }
 const add=(f,w,d,a,floors,ward,street,k,seed,landmark)=>{
  const p=from({...f,a},0,-d/2)
  lots.push({...p,a,w,d,floors,ward,street,k,seed,f,landmark,h:4+(floors-1)*3.1})
 }
 for(const [i,[name,x,z,w,d,a,n,g]] of city.anchors.entries())add({x:x+city.x,z:z+city.z},w,d,a,n,g,-1,i,701+i,name)
 const open=[]
 if(city.bridge)for(const z of [city.bridge.north,city.bridge.south])open.push({x:city.x+city.bridge.x,z:city.z+z,w:12,d:12,a:0})
 for(const r of streets.slice().sort((a,b)=>(b.ward===1)-(a.ward===1))){
  if(!r.side)continue
  const {ward,side,width,index}=r
  for(const s of side===2?[-1,1]:[side]){
   const low=ward===6||ward===1,large=ward===2||ward===5
   let start=1
   for(let i=0;start+6<r.length;i++){
    const k=i*2+(s+1)/2,seed=index*71+k*131+1,rand=j=>abs(sin(seed*51.7+j*91.4)*1931)%1
    const gap=ward===3?8:ward===6?2+rand(4)*6:ward===7?3:.85
    const w=min(r.length-start-1,6+rand(1)*(large?25:low?5:13))
    if(w<5.9)break
    const along=start+w/2
    start+=w+gap
    if(rand(7)<([.055,.05,.15,.36,.05,.23,.24,.28][ward]))continue
    const d=(low?6.3:8)+rand(2)*(large?8:4),a=r.a+(s===1?PI:0)+(ward===6?(rand(5)-.5)*.26:0)
    const f=from(r,along,s*(width+.25+(ward===6?rand(6)*2:0))),p={...from({...f,a},0,-d/2),a,w,d}
    // Leave the brook bed and its apron to the piles on the west bank.
    if(city===deux&&(ward===1&&p.x<city.x-202&&p.x>city.x-280&&p.z>city.z-100||ward===4&&p.x<city.x-200&&p.z>city.z-113||p.x<city.x-358&&p.z>city.z+168))continue
    if(open.some(q=>overlap(p,q))||track(p.x,p.z,5+d/2)||squares.some(q=>overlap(p,q))||streets.some(q=>q!==r&&overlap(p,q.path))||lots.some(q=>overlap(p,q,.45)))continue
    const floors=[4,2,2,2,3,2,2,3][ward]+floor(rand(3)*(ward===0||ward===1?3:2))
    add(f,w,d,a,floors,ward,index,k,seed)
   }
  }
 }
 return {streets,lots,squares}
}
