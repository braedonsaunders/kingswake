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

test('a set height is cut and filled to from anywhere, and the server holds everybody to it',()=>{
 const v={builds:[]},ask=(y,feet,level,fill)=>digCheck({atlas:mockLand(y),v,q:{x:0,y:feet,z:0,yaw:0,pitch:-.5},tool:'shovel',stroke:3,level,fill})
 let d=ask(2.8,2.8,2.3);assert.ok(d.ok);assert.equal(d.hit.level,2.3);assert.match(d.prompt,/Cut 0\.5 m down to the height you set/)
 d=ask(2,2,2.6,true);assert.ok(d.ok);assert.equal(d.hit.level,2.6);assert.match(d.prompt,/Fill 0\.6 m up to the height you set/)
 for(const fill of [true,false]){d=ask(2.3,2.3,2.3,fill);assert.ok(!d.ok);assert.equal(d.reason,'grade');assert.equal(d.prompt,'Level here')}
 // Without one it is still the feet that count.
 d=ask(2.8,2,undefined);assert.equal(d.hit.level,2);assert.match(d.prompt,/0\.8 m down to feet/)
})
test('filling level with their boots is no burial, filling over them is',()=>{
 const at=(level,u)=>digCheck({atlas:mockLand(1.6),v:{builds:[]},q:{x:0,y:2,z:0,yaw:0,pitch:-1.1},tool:'shovel',stroke:3,level,fill:true,people:[{travel:{x:0,y:2,z:0}}]})
 assert.ok(at(2).ok);assert.equal(at(2.6).reason,'crew')
})
test('the lake levels a rough patch to the height that was asked for, and to no nonsense',()=>{
 const world=new World(),p=world.add('a','Elm'),t=world.atlas,x0=-21000,z0=383,H=Math.round((t.height(x0,z0)+.4)*100)/100
 p.first={s:9};p.tool='shovel';p.goods.stone=0
 const go=(x,z,fill,level)=>{p.travel={x,z:z+2.4,y:t.height(x,z+2.4),yaw:0,pitch:-.62,steps:0};world.w.time+=1;world.action(p,{type:'expedition',op:'attack',fill,stroke:3,width:300,level})}
 const rough=()=>{let worst=0;for(let x=-2;x<=2;x+=.5)for(let z=-2;z<=2;z+=.5)worst=Math.max(worst,Math.abs(t.height(x0+x,z0+z)-H));return worst}
 const before=rough();assert.ok(before>.3)
 for(let k=0;k<3;k++)for(let x=-3;x<=3;x+=1)for(let z=-3;z<=3;z+=1){go(x0+x,z0+z,true,H);go(x0+x,z0+z,false,H)}
 assert.ok(rough()<.05,'still '+rough()+' off')
 const n=world.earth.length;go(x0,z0,true,H+500);assert.ok(world.earth.length===n||world.earth.at(-1).level<H+2)
})
