import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {marches} from '../shared/marches.js'
import {distance} from '../shared/rules.js'

// A camp by the road, with somebody standing so far from its fire.
function camp(away,id='road-rook'){
 const w=new World(),p=w.add('a'.repeat(64),'Rowan'),c=marches.find(c=>c.id===id)
 const stand=r=>{for(let i=0;i<64;i++){const a=i*.41,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r,y=w.atlas.height(x,z);if(y>.3)return {x,z,y,yaw:Math.atan2(c.x-x,z-c.z),pitch:0,steps:0}}}
 p.travel=stand(20);p.tool='sword';p.gear.bow=true
 const run=n=>{for(let i=0;i<n;i++){w.action(p,{type:'expedition',op:'move',...p.travel,tool:p.tool});w.tick()}}
 run(12);const foes=w.w.province.enemies.filter(e=>e.group===id);assert.ok(foes.length>1,'Nobody at the fire')
 p.travel=Object.assign(p.travel,stand(away));run(1)
 return {w,p,c,foes,run}
}
test('Somebody new to the sword has time to breathe between four of them',()=>{
 const {w,p,c,foes,run}=camp(3),from=w.w.time;p.skills.fighting=0;p.gear.coat=false
 let hits=0,last=p.hp;while(!p.down&&p.hp>0&&w.w.time-from<30){run(1);if(p.hp<last)hits++;last=p.hp;if(distance(p.travel,c)>12)break}
 assert.ok(foes.length>=3);assert.ok(w.w.time-from>7,'Down after '+(w.w.time-from).toFixed(1)+' s and '+hits+' hits')
})
test('An arrow out of the dark brings the whole camp, and they go home again',()=>{
 const {w,p,c,foes,run}=camp(28),e=foes.reduce((a,b)=>distance(a,c)<distance(b,c)?a:b);p.tool='bow'
 assert.ok(foes.every(e=>!e.target))
 w.marches.combat.shots.push({id:1,t:0,at:0,source:p.travel,origin:{x:e.x,y:e.y+1.2,z:e.z},pos:{x:e.x,y:e.y+1.2,z:e.z},v:{x:0,y:0,z:0},life:1,damage:5})
 const was=distance(e,p.travel);run(8)
 if(!foes.some(e=>e.target))assert.fail('Nobody minds '+JSON.stringify(foes.map(e=>[e.hp,e.sore])))
 run(30);assert.ok(foes.filter(e=>e.target===p.id).length>=2,'Only one of them came');assert.ok(Math.min(...foes.map(e=>distance(e,p.travel)))<was-4,'They stay by the fire')
})
