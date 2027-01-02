import {learn} from '../shared/growth.js'
import {crowns} from '../shared/purse.js'
import {bundle,localTier} from '../shared/ladder.js'
import {reward} from './goods.js'
import {prizePiece} from './armourRack.js'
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
 learn(world,p,'salvaging',120,'dive:'+site.id)
 credit(p,{gold:site.gold})
 const tier=site.id==='crown'?11:localTier(site.id)
 reward(world,p,bundle(tier))
 // The old captain's effects were scattered among the ports. No second
 // copy can replace an upgrade. The capital still sells a missing piece.
 prizePiece(world,p,'storm','Recovered from the lake bed',tier)
 world.msg(p.name+' recovered '+site.find+'  ·  +'+crowns(site.gold),'coin')
}
