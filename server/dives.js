import {suits} from '../shared/armourRack.js'
import {armour} from '../shared/armour.js'
import {fits} from '../shared/goods.js'
import {give as credit} from './goods.js'
import {portFinds,diveFind} from '../shared/dives.js'

export function diveAction(world,p,a){
 if(a.type!=='dive'||typeof a.id!=='string')return
 const {w}=world
 if(diveFind(w,p,world.atlas)?.id!==a.id)return
 const site=portFinds.find(s=>s.id===a.id)
 // Record the claim and pay the diver together before broadcasting.
 w.salvage??={}
 w.salvage[site.id]=p.name
 credit(p,{gold:site.gold})
 // The old captain's effects were scattered among the ports. No second
 // copy can replace an upgrade. The capital still sells a missing piece.
 const key=suits.storm.find(k=>!p.gear[k]&&fits(p,k)>0)
 if(key){
  p.gear[key]=1
  world.msg('Recovered from the lake bed  ·  '+armour[key].name,'coin',p.id)
 }
 world.msg(p.name+' recovered '+site.find+'  ·  +'+site.gold+' crowns','coin')
}
