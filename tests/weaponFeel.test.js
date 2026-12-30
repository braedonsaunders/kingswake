import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {guns} from '../shared/arms.js'
import {windAt} from '../shared/navy.js'
import {gunPlay} from '../src/gunPlay.js'
import {gunEffects} from '../src/gunEffects.js'
import {report} from '../src/gunReport.js'
import {edgeContact,heldStroke} from '../src/edgeFeel.js'

function fire(k,hz,reduceCombat=false){
 const g={mode:'play',clock:0,w:{time:0},p:{tool:k,loaded:{[k]:guns[k].holds}},reduceCombat}
 const play=gunPlay(g,{aim(){},send(){}})
 play.update(.01);g.clock=1
 assert.ok(play.trigger())
 const frames=[]
 for(let i=1;i<=hz;i++){
  g.clock+=1/hz;play.update(1/hz)
  frames.push([play.gun.x,play.rise.x,play.view.x])
 }
 return frames
}
test('the butt reaches the shoulder before the muzzle rises, even with a slow display',()=>{
 const settles=[]
 for(const k in guns){
  const slow=fire(k,30),fast=fire(k,120)
  for(const [i,row] of slow.entries())for(const [j,x] of row.entries())assert.ok(Math.abs(x-fast[i*4+3][j])<.00001,k)
  const peak=j=>fast.reduce((p,q,i)=>q[j]>fast[p][j]?i:p,0)
  assert.ok(peak(0)<peak(1),k)
  assert.ok(fast[0][0]>0&&fast[0][2]>0,k)
  assert.ok(fire(k,60,true).every(q=>q[2]===0),k)
  settles.push(fast.findLastIndex(q=>q[1]>.05))
 }
 assert.equal(new Set(settles).size,5)
})
test('powder follows the wind outdoors and hangs in the room indoors',()=>{
 const g={w:{time:380}},wind=windAt(g.w.time),cloud=[]
 const gun=gunEffects(new Scene(),g,{puff:(...a)=>cloud.push(a),bits(){},drops:[]})
 function blast(k,near=.35){
  cloud.length=0
  gun.blast(k,new Vector3(),new Vector3(0,0,-1),near)
  return cloud.at(-1)
 }
 const a=blast('musket'),b=blast('pistol')
 assert.ok(a.at(-2)>b.at(-2))
 const {wx,wz}=a.at(-1)
 assert.ok(wx*Math.sin(wind.yaw)-wz*Math.cos(wind.yaw)>1)
 blast('rifle',1)
 const thin=cloud.length
 blast('musket',1)
 assert.ok(cloud.length>thin)
 g.roofed=true
 const c=blast('rifle').at(-1)
 assert.equal(Math.hypot(c.wx,c.wz),0)
 g.reduceCombat=true
 assert.equal(blast('scatter'),undefined)
})
test('a report has two close layers and only the open air sends a delayed return',()=>{
 const shots=[],param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
 const node=()=>({gain:param,frequency:param,Q:{},connect:n=>n,start:(t,offset,length)=>shots.push([t,length])})
 const ctx={state:'running',currentTime:0,sampleRate:8000,createBuffer:()=>({getChannelData:()=>new Float32Array(4800)}),createGain:node,createBiquadFilter:node,createBufferSource:node}
 const g={walker:{},sound:{ctx,fx:node(),air:node()}}
 report(g,'rifle')
 assert.deepEqual(shots.map(a=>a[0]),[0,.004])
 g.sound.outdoors=true
 report(g,'rifle')
 const shore=shots[4]
 g.walker.deck=1
 report(g,'rifle')
 assert.equal(shots.length,8)
 assert.ok(shore[0]>.05&&shots[7][0]>shore[0]&&shots[7][1]>shore[1])
})
test('a late impact can check a stroke but cannot reverse it or delay the next swing',()=>{
 assert.equal(edgeContact('axe','miss'),undefined)
 assert.equal(edgeContact('axe','hurt'),undefined)
 const stops=['knife','sword','axe','boardingaxe'].map(k=>edgeContact(k,'cut').stop)
 assert.deepEqual(stops,[...stops].sort((a,b)=>a-b))
 for(const stop of stops)for(const hit of [.27,.61,.91]){
  let last=hit
  for(let i=Math.ceil(hit*100);i<=100;i++){
   const p=i/100,q=heldStroke(p,.55,(p-hit)*.55,stop)
   assert.ok(q>=last-1e-8&&q<=p+1e-8)
   last=q
  }
  assert.equal(last,1)
 }
})
