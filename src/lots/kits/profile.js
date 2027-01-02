// A roof seen from across the lake has to belong to the same house you
// eventually walk into. No geometry, camera or sheet order in this draw.
import {lotPlan} from '../../../shared/lotPlan.js'
const {min,max,imul}=Math
const builds={
 human:['lime',[0xe5cdab,0xdcb980,0xc37d5b,0xcfc6aa,0xe7d4b5,0xc4ac87],[0x734c3a,0x555664,0x934d38,0x556157,0x554741]],
 elf:['oak',[0xb5a57c,0x9f9067,0xb8ac88,0xa39b68],[0x435f48,0x687545,0x486b5d,0x796944]],
 dwarf:['stone',[0xada194,0x9c8d7b,0x929092,0xb8a488],[0x3e4c58,0x606264,0x704437,0x436365]],
 orc:['oak',[0x745040,0x57483b,0x674033,0x835944],[0x40332b,0x512f24,0x584536,0x624038]],
 gral:['stone',[0x859387,0x7d857e,0x727b78,0x808885],[0x395454,0x4b6268,0x414749,0x454737]],
 vesk:['lime',[0xc48d54,0xd2a878,0xb97750,0xd6b38c],[0x90753d,0x8c704c,0x7a634a,0x806339]],
 krell:['oak',[0x8f7c67,0x755d4c,0xb39774,0x95745a],[0x796450,0x615049,0x645753,0x534444]]
}
const roofs=['gable','hip','shed','flat']
function stack(lot,y){
 const {type,room,offset}=lotPlan(lot),X=room.w/2-.42,Z=room.d/2-.42
 switch(type){
  case 'inn':return {x:offset+X*.5,y,z:-Z+.32}
  case 'smithy':return {x:offset-X+.9,y,z:-Z+.55}
  case 'store':return {x:offset+X-.6,y,z:Z*.4}
  case 'school':return {x:offset+X-.6,y,z:Z-.55}
  case 'chapel':return {x:offset+(lot.seed%2?1:-1)*(X-.7),y,z:Z-.65}
  case 'bunkhouse':return {x:offset,y,z:1-Z}
  case 'house':return {x:offset+X-.65,y,z:.65-Z}
  default:return null
 }
}
export function dice(seed,n){
 let k=seed+imul(n,0x9e3779b9)|0
 k=imul(k^(k>>>16),0x7feb352d)
 k=imul(k^(k>>>15),0x846ca68b)
 return (k^(k>>>16))>>>0
}
export function profile(lot){
 const {w,d,kind,tier,seed}=lot
 const race=lot.people==='shoal'?'vesk':builds[lot.people]?lot.people:'human'
 const [material,wall,tile]=builds[race]
 const roofRoll=dice(seed,1)%12
 const roof=roofs[roofRoll<5?0:roofRoll<9?1:roofRoll<11?2:3]
 const form=dice(seed,2)%6
 const eave=lotPlan(lot).h*lot.floors
 const pitch=roof==='flat'?.31:roof==='shed'?.18:race==='dwarf'?.24:race==='elf'?.45:.34
 const rise=roof==='flat'?pitch:min(4.9,max(1.15,min(w+2,d)*pitch))*(.87+dice(seed,3)%31*.01)
 const ridge=eave+rise
 const wallColor=wall[dice(seed,4)%wall.length],roofColor=tile[dice(seed,5)%tile.length]
 const mat=race==='human'&&(tier===0||kind==='barn'||kind==='warehouse')?'oak':material
 const chimney=stack(lot,ridge+.62)
 return {race,form,eave,ridge,roof,wallColor,roofColor,mat,chimney}
}
