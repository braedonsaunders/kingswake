import {build} from '../server/flotilla.js'
import {specs,supply} from '../shared/navy.js'
import {officer} from '../shared/officers.js'
export function narrowFleet({world,p,w}){
 w.time=680;p.shipless=false;p.travel=null;p.atYard=false;p.gold=450
 for(let i=0;i<5;i++){
  const s=i?build(p,{hull:['','swift','heron','mackinaw','schooner'][i],name:['','Penny','Foam','Bell Cord','Skylark'][i]},world.atlas.ports[0]):p.ship
  if(i)p.ships.push(s)
  else {s.hull='brig';s.crew=specs(s).hands}
  supply(s)
  Object.assign(s,{x:-13940-i*35,z:746,active:true,anchor:false,grace:1e8,ambush:1e8,total:9000,yaw:Math.PI/2,sail:2,speed:10,canvas:.66})
  s.fit.paint=['human','dwarf','elf','human','orc'][i]
  s.officers.captain=officer(['Orra Brass','Yew','Raska','Fen Rook','Rusk'][i],['dwarf','elf','vesk','human','orc'][i],i===3?'Chain':'Hired')
  if(i)Object.assign(s,{escort:p.id,signal:'Follow'})
  else Object.assign(s,{pilot:true,route:[{x:-13400,z:746},{x:-13160,z:510},{x:-12750,z:460}]})
 }
}
