import {test} from 'node:test'
import assert from 'node:assert/strict'
import {engine} from '../shared/paddle.js'
import {shipOf} from '../shared/steamers.js'
import {follow,been,once,gap} from '../src/steamCourse.js'
const {hypot,sin,cos,PI}=Math
// The lake's side of it: ten ticks a second, heard late and never evenly.
function voyage({mine,secs=40,delay=.06,jitter=.07}){
 const l={s:shipOf.get('augusta'),at:{}},drive={x:0,z:0,yaw:0,v:0,turn:0,rudder:0,time:0,began:0,from:'west',to:'oak'},post=[],frames=[]
 const order=t=>({fwd:t<30?1:0,right:t>8&&t<20?.8:0,stop:false}),seed=n=>{const k=sin(n*12.9898)*43758.5453;return k-Math.floor(k)}
 let real={...drive},n=0,heard={drive:{...drive}}
 for(let t=1/60;t<secs;t+=1/60){
  while((n+1)*.1<=t){n++;real={...real,...engine(real,order(n*.1-delay),.1),time:n*.1};post.push({at:n*.1+delay+seed(n)*jitter,drive:{...real}})}
  while(post.length&&post[0].at<=t)heard=post.shift()
  follow(null,l,t,heard,mine?order(t):null);been(l,t)
  frames.push({t,x:l.at.x,z:l.at.z,yaw:l.at.yaw,off:hypot(l.at.x-real.x,l.at.z-real.z)})
 }
 return {l,frames,real}
}
for(const mine of [true,false])test((mine?'whoever steers a steamer':'a passenger')+' sees her move evenly, however late the news is',()=>{
 const {frames}=voyage({mine});let worst=0,shake=0
 for(let i=2;i<frames.length;i++){
  const [a,b,c]=[frames[i-2],frames[i-1],frames[i]],u=hypot(b.x-a.x,b.z-a.z),v=hypot(c.x-b.x,c.z-b.z)
  shake=Math.max(shake,Math.abs(v-u));if(c.t>2)worst=Math.max(worst,c.off)
 }
 // A frame at full speed is 22 cm. No frame may differ from the last by a fifth of it.
 assert.ok(shake<.045,'a jolt of '+shake.toFixed(3)+' m');assert.ok(worst<3.2,worst.toFixed(1)+' m out')
})
test('her helm answers the same moment, not when the lake has heard of it',()=>{
 const at=mine=>voyage({mine,secs:9}).frames.find(f=>Math.abs(f.yaw)>.004)?.t
 assert.ok(at(true)<at(false)-.08)
})
test('smoke and wake stay where she was when she turns',()=>{
 const {l,frames}=voyage({mine:true}),past={}
 for(const age of [2,9,25]){
  const n=Math.floor((40-age)/gap),o=once(null,l,n,{drive:{}},past),f=frames.reduce((a,b)=>Math.abs(b.t-n*gap)<Math.abs(a.t-n*gap)?b:a)
  assert.ok(!o.lost&&hypot(o.x-f.x,o.z-f.z)<.5)
 }
})
