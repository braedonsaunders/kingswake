// For tests that begin after the sale, with a sailor standing at the wheel.
import {crewDeck} from '../shared/crewDeck.js'
import {offset} from '../shared/navy.js'
export function finishSale(world,p){
 const say=page=>world.action(p,{type:'first',op:'talk',page})
 if(!p.first.page||p.first.page==='wrong')say('button')
 if(p.first.page==='button')say('errand')
 world.action(p,{type:'first',op:'lot'})
}
export function helm(p){
 const s=p.ship,{at}=crewDeck(s.hull).posts.find(o=>o.job==='wheel')
 p.atYard=false
 p.travel={...offset(s,at.x,at.z),y:at.y,aboard:true,yaw:s.yaw,pitch:0,steps:0}
}
