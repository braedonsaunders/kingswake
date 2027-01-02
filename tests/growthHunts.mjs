// node tests/growthHunts.mjs · same solo approach, one tick of delay.
// Only starting equipment, skill and the decisions made at each tell vary.
import assert from 'node:assert/strict'
import {play} from './greatHunts.mjs'
import {setRank,maxHealth,maxStamina} from '../shared/growth.js'
import {zoneOf} from '../shared/duel.js'

function trial(rank,read,maul){
 let line=0
 return {
  equip(p){
   if(maul)p.gear.maul=rank===1?1:rank===50?5:10
   for(const tree of [maul?'twoHanded':'oneHanded',maul?'hammer':'blade','block','heavyArmor'])setRank(p,tree,rank)
   for(const key of ['strength','stamina','health'])p.growth.spent[key]=rank===1?0:rank===50?5:10
   p.hp=maxHealth(p);p.stamina=maxStamina(p)
  },
  direct(actions,p,e,now,i){
   const move=actions[0]
   if(!read){
    move.zone='right';move.guard=false
    return i%2?[move]:[move,{type:'combat',move:'attack',zone:'right'}]
   }
   const left=e?.launch-now
   move.guard=left>0&&left<=.23
   if(move.guard){move.zone=zoneOf(e);move.pressSeen=now}
   for(const a of actions)if(a.move==='attack')a.zone=['right','top','low'][line++%3]
   return actions
  }
 }
}
for(const kind of ['redthroat','quarrywarden'])for(const rank of [1,50,100])for(const read of [true,false]){
 const level=rank===1?1:rank===50?5:10
 const {seconds,won,e,low,log}=play(kind,1,rank===100,read,rank===1,{level,trial:trial(rank,read,kind==='quarrywarden')})
 console.log(kind,rank,read?'read':'rush',won?'win':low[0]?'stop':'lose',seconds,'s',low[0],'HP low',e?.hp,'left',
  log.filter(m=>m.kind==='parry').length,'parries',log.filter(m=>m.master).length,'master strikes')
 assert.equal(won,read)
 if(!read)assert.equal(low[0],0)
}
