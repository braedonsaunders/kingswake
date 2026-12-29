import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {expedition} from '../server/expedition.js'
import {digCheck,BEDROCK,PATCH_LIMIT,ARCHIVE_LIMIT} from '../shared/digging.js'
import {square} from '../shared/lakeside.js'

const atlas=loadAtlas()

function mockLand(y,extra={}){
 return {
  height:()=>y,
  density:(x,py)=>py-y,
  ray:(o,v,max)=>{
   if(v.y>=-1e-4)return null
   const t=(y-o.y)/v.y
   if(t<0||t>max)return null
   return {x:o.x+v.x*t,y,z:o.z+v.z*t}
  },
  map:new Map(),
  camps:[],
  ports:[],
  ...extra
 }
}

test('digCheck reports depth and reason before the first spade stroke',()=>{
 const land=mockLand(2.0)
 const q={x:0,y:2.0,z:0,yaw:0,pitch:-.8}
 const d=digCheck({atlas:land,v:{builds:[]},q,tool:'shovel',stroke:2})
 assert.equal(d.ok,true)
 assert.ok(d.depth>9&&d.depth<10)
 assert.match(d.prompt,/Up to \d+\.\d m down/)
 assert.match(d.prompt,/bedrock −7\.5 m below lake/)
 assert.match(d.prompt,/floods below/)

 // Grade mode tells how far down to your feet.
 const g=digCheck({atlas:mockLand(2.8),v:{builds:[]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.5},tool:'shovel',stroke:3})
 assert.equal(g.ok,true)
 assert.match(g.prompt,/0\.8 m down to feet \(Grade\)/)
})

test('digCheck explains bedrock, blade narrowing, grade, foundation and patch limits with next steps',()=>{
 // Near bedrock: wide Bank blade blocked, Detail blade still fits.
 const near=digCheck({atlas:mockLand(-6.5),v:{builds:[]},q:{x:0,y:-6.5,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:2})
 assert.equal(near.ok,false)
 assert.equal(near.reason,'bedrock')
 assert.match(near.notice,/Detail|narrow/)
 assert.match(near.prompt,/Detail|narrow/)

 // True bedrock floor: tells what to do instead.
 const floor=digCheck({atlas:mockLand(BEDROCK+.1),v:{builds:[]},q:{x:0,y:BEDROCK+.1,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:0})
 assert.equal(floor.ok,false)
 assert.equal(floor.reason,'bedrock')
 assert.match(floor.notice,/Bedrock reached/)
 assert.match(floor.notice,/higher ground|fill/)

 // Grade limit reached.
 const grade=digCheck({atlas:mockLand(2.0),v:{builds:[]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:3})
 assert.equal(grade.ok,false)
 assert.equal(grade.reason,'grade')
 assert.match(grade.notice,/switch off Grade|step lower/)

 // Building foundation within 3 m.
 const found=digCheck({atlas:mockLand(2.0),v:{builds:[{kind:'cottage',x:0,y:2.0,z:-2,r:0}]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:1})
 assert.equal(found.ok,false)
 assert.equal(found.reason,'foundation')
 assert.match(found.notice,/Step clear|3 m below/)

 // 470-cut patch limit.
 const map=new Map([[square(0,-1),Array(PATCH_LIMIT+1).fill({})]])
 const patch=digCheck({atlas:mockLand(2.0,{map}),v:{builds:[]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:1})
 assert.equal(patch.ok,false)
 assert.equal(patch.reason,'patch')
 assert.match(patch.notice,/470-cut limit/)
 assert.match(patch.notice,/fresh ground/)

 // World archive limit.
 const arch=digCheck({atlas:mockLand(2.0),v:{builds:[]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:1,earthCount:ARCHIVE_LIMIT})
 assert.equal(arch.ok,false)
 assert.equal(arch.reason,'archive')
 assert.match(arch.notice,/timber or stone/)
})

test('server expedition notifies with bedrock/grade guidance instead of vague aim message',()=>{
 const log=[]
 const world=new World(atlas,m=>{if(m.type==='notice')log.push(m.text)})
 const p=world.add(1,'Ada')
 p.tool='shovel'
 // Put player on valid wild shore away from towns/reserves, then test Grade limit on flat ground.
 const port=atlas.ports[0]
 let spot=null
 for(let r=400;r<2200&&!spot;r+=80){
  for(let a=0;a<Math.PI*2&&!spot;a+=.4){
   const x=port.x+Math.cos(a)*r,z=port.z+Math.sin(a)*r
   const y=world.atlas.height(x,z)
   if(y>2&&y<8){
    const q={x,y,z,yaw:0,pitch:-.9}
    const c=digCheck({atlas:world.atlas,v:world.w.province,q,tool:'shovel',stroke:2})
    const g=digCheck({atlas:world.atlas,v:world.w.province,q,tool:'shovel',stroke:3})
    if(c.ok&&g.reason==='grade')spot=q
   }
  }
 }
 assert.ok(spot,'found wild diggable shore')
 p.travel={...spot,steps:0}
 log.length=0
 // Stroke 3 = Grade on ground at feet -> must tell how to switch off Grade.
 expedition(world,p,{type:'expedition',op:'attack',stroke:3})
 assert.ok(log.some(t=>/Already at grade/.test(t)&&/switch off Grade/.test(t)),'got: '+JSON.stringify(log))
})
