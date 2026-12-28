// In a skiff one can look all the way round, and there has to be somebody there.
//  OUT=dir node tests/rowing.mjs   (a sheet of views: ahead, both sides, behind, down; at the oars, and as a guest)
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {slipOf} from '../shared/skiffs.js'
import {ownId} from '../shared/skiffs.js'
process.env.VITE_DIAG='1'
let slip
const v=await voyage('rowing',({world,p,w})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'});p.first={s:1};w.time=700;slip=slipOf(world.atlas,'west')
 if(process.env.LOOK)p.look=JSON.parse(process.env.LOOK)
 // Out on the open water, a stone's throw from the pier.
 const s={x:slip.x-34,z:slip.z-8,yaw:slip.yaw,y:0,v:0,l:0,r:0,at:w.time};w.province.skiffs={west:s};Object.assign(p.travel,{x:s.x,z:s.z,y:-.5,yaw:s.yaw,row:'west',seat:+process.env.SEAT||0});p.district='west'
},{options:{god:true}})
const {page}=v,quiet=()=>page.evaluate(()=>{for(const id of ['hud'])document.getElementById(id).style.visibility='hidden'})
try{
 await wait(3500);await quiet();const s=await v.state(),yaw=s.travel.yaw;assert(s.travel.row,'not in the boat')
 const shots=[['ahead',0,-.05],['ahead-down',0,-.75],['lap',0,-1.35],['right',1.35,-.35],['right-down',1.5,-1],['behind',3.1,-.4],['left',-1.35,-.35],['left-down',-1.5,-1]]
 for(const [n,a,p] of shots){await v.face(yaw+a,p);await wait(250);await v.snap(n)}
 await v.face(yaw,-.35);await page.keyboard.down('w');await wait(1500);for(let i=0;i<4;i++){await wait(260);await v.snap('pull'+i)}await page.keyboard.up('w')
 await v.face(yaw,-.5);await v.key('KeyK');await wait(1800);await v.snap('fishing')
 assert.deepEqual(v.errors,[]);console.log('rowing ok')
}finally{await v.close()}
