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
 world.msg(p.name+' recovered '+site.find+'  ·  +'+site.gold+' crowns','coin')
}
