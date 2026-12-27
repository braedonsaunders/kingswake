import {bayFinds,portFinds,diveFind} from '../shared/dives.js'

export function diveAction(world,p,a){
 if(a.type!=='dive'||typeof a.id!=='string')return
 const {w}=world
 if(diveFind(w,p,p.travel?world.atlas:world.t)?.id!==a.id)return
 const site=(p.travel?portFinds:bayFinds).find(s=>s.id===a.id)
 // Record the claim and pay the shared store together before broadcasting.
 w.salvage??={}
 w.salvage[site.id]=p.name
 w.stock.gold+=site.gold
 world.msg(p.name+' recovered '+site.find+'  ·  +'+site.gold+' crowns','coin')
}
