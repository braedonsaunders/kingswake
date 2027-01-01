// A person you are speaking to stays where you see them, on the server too.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {townKey} from '../shared/citizens.js'

test('an action finds somebody held in talk where they stopped, not where their round would be',()=>{
 const w=new World(),p=w.add('one','Marin'),port=w.atlas.ports.find(o=>o.id==='west'),d=district(w.atlas,port)
 p.travel={...d.spawn};p.district='west'
 const law=w.w.province.justice,place=t=>{attend(d,t,'',law);return d.npc.map(n=>({x:n.x,z:n.z,walk:n.walk}))}
 // Somebody who is under way now and would be well out of reach in a while.
 let i=-1,t=0
 for(t=200;t<2600&&i<0;t+=5){const a=place(t),b=place(t+12);i=a.findIndex((n,j)=>n.walk&&Math.hypot(b[j].x-n.x,b[j].z-n.z)>7)}
 assert.ok(i>=0);t-=5
 const was=place(t)[i]
 law.stops={[townKey('west',i)]:{at:t,until:t+20,resume:t,a:0}}
 w.w.time=t+12
 w.action(p,{type:'prefs',autoRefill:true});w.action(p,{type:'sign'})
 const n=d.npc[i]
 assert.ok(Math.hypot(n.x-was.x,n.z-was.z)<.3,'moved '+Math.hypot(n.x-was.x,n.z-was.z))
})
