import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {expedition,workOutposts} from '../server/expedition.js'
import {digCheck,BEDROCK,PATCH_LIMIT,ARCHIVE_LIMIT} from '../shared/digging.js'
import {give} from '../server/goods.js'
import {caves} from '../shared/caves/index.js'
import {digTarget} from '../shared/rules.js'
import {deepVein} from '../shared/resources.js'
import {square,realmLand,walkable} from '../shared/lakeside.js'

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
 assert.ok(d.depth>301&&d.depth<302)
 assert.match(d.prompt,/Up to \d+\.\d m down/)
 assert.match(d.prompt,/bedrock −300 m below lake/)
 assert.match(d.prompt,/floods below/)

 // Grade mode tells how far down to your feet.
 const g=digCheck({atlas:mockLand(2.8),v:{builds:[]},q:{x:0,y:2.0,z:0,yaw:0,pitch:-.5},tool:'shovel',stroke:3})
 assert.equal(g.ok,true)
 assert.match(g.prompt,/0\.8 m down to feet \(Grade\)/)
})

test('digCheck explains bedrock, blade narrowing, grade, foundation and patch limits with next steps',()=>{
 // Near bedrock: wide Bank blade blocked, Detail blade still fits.
 const near=digCheck({atlas:mockLand(BEDROCK+1),v:{builds:[]},q:{x:0,y:BEDROCK+1,z:0,yaw:0,pitch:-.8},tool:'shovel',stroke:2})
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
 p.shipless=false;p.tool='shovel';p.goods.stone=0
 const go=(x,z,fill,level)=>{p.travel={x,z:z+2.4,y:t.height(x,z+2.4),yaw:0,pitch:-.62,steps:0};world.w.time+=1;world.action(p,{type:'expedition',op:'attack',fill,stroke:3,width:300,level})}
 const rough=()=>{let worst=0;for(let x=-2;x<=2;x+=.5)for(let z=-2;z<=2;z+=.5)worst=Math.max(worst,Math.abs(t.height(x0+x,z0+z)-H));return worst}
 const before=rough();assert.ok(before>.3)
 for(let k=0;k<3;k++)for(let x=-3;x<=3;x+=1)for(let z=-3;z<=3;z+=1){go(x0+x,z0+z,true,H);go(x0+x,z0+z,false,H)}
 assert.ok(rough()<.05,'still '+rough()+' off')
 const n=world.earth.length;go(x0,z0,true,H+500);assert.ok(world.earth.length===n||world.earth.at(-1).level<H+2)
})
test('one stroke fills a deep hole to the height, from the rim and from the bottom, and nobody is buried',()=>{
 const world=new World(),p=world.add('a','Elm'),t=world.atlas,x0=-21310,z0=219,H=Math.round(t.height(x0,z0)*100)/100
 p.shipless=false;p.tool='shovel';p.goods.stone=0
 const dig=e=>{t.apply(e);world.earth.push(e)},go=(fill,level)=>{world.w.time+=1;world.action(p,{type:'expedition',op:'attack',fill,stroke:3,width:300,level})}
 for(let y=H;y>H-4;y-=.8)for(const x of [-1.6,0,1.6])for(const z of [-1.6,0,1.6])dig({x:x0+x,y,z:z0+z,r:1.45})
 assert.ok(t.height(x0,z0)<H-4,'a hole of four metres')
 // From the rim, aimed at where the ground should be.
 p.travel={x:x0,z:z0+4,y:t.height(x0,z0+4),yaw:0,pitch:-.36,steps:0}
 const n=world.earth.length;go(true,H);assert.equal(world.earth.length,n+1)
 assert.ok(Math.abs(t.height(x0,z0+.3)-H)<.02,'filled to '+(t.height(x0,z0+.3)-H))
 // Down in the hole: up with the ground, a step at a time.
 for(let y=H;y>H-4;y-=.8)for(const x of [-1.6,0,1.6])for(const z of [-1.6,0,1.6])dig({x:x0+x,y,z:z0+z,r:1.45})
 const low=t.height(x0,z0);p.travel={x:x0,z:z0,y:low,yaw:0,pitch:-1.2,steps:0};let steps=0
 while(p.travel.y<H-.03&&steps<40){const was=p.travel.y;go(true,H);p.travel.y=t.floor(p.travel.x,was,p.travel.z);assert.ok(p.travel.y-was<.5&&p.travel.y>=was,'step of '+(p.travel.y-was));steps++}
 assert.ok(Math.abs(p.travel.y-H)<.03&&steps<14,steps+' steps to '+(p.travel.y-H))
 // Everybody else is still left alone.
 const q=world.add('b','Rowan');q.travel={...p.travel,x:x0,z:z0};for(const x of [0])dig({x:x0,y:H-1,z:z0,r:1.45})
 q.travel.y=t.height(x0,z0);p.travel={x:x0,z:z0+4,y:t.height(x0,z0+4),yaw:0,pitch:-.36,steps:0};const m=world.earth.length;go(true,H);assert.equal(world.earth.length,m)
})
test('either button fills a hole of any depth to the set height, wherever they look, and never says to aim',()=>{
 for(const deep of [3,25,70])for(const pitch of [-1.3,-.6,-.3,-.05,.3])for(const feet of [0,-1.2])for(const fill of [true,false]){
  const land={height:(x,z)=>z<1?2-deep:2+feet,water:()=>false},t=realmLand(land)
  const q={x:0,y:2+feet,z:2.2,yaw:0,pitch},d=digCheck({atlas:t,v:{builds:[]},q,tool:'shovel',stroke:3,width:200,level:2,fill})
  if(pitch===-1.3&&d.reason==='grade')continue // looking at their own feet
  assert.ok(d.ok,[deep,pitch,feet,fill,d.notice].join())
  for(const h of d.hits)t.apply(h)
  const {x,z}=d.hit
  if(Math.hypot(x-q.x,z-q.z)<1.05)continue // under their own boots the ground comes up a step at a time
  assert.ok(Math.abs(t.height(x,z)-2)<.03,[deep,pitch,feet,fill,t.height(x,z)].join())
  assert.ok(Math.hypot(x-q.x,z-q.z)<=12)
 }
})
test('one stroke fills the hole and shaves the hump under the same blade',()=>{
 const t=realmLand({height:(x,z)=>z>0?2:x<0?2.6:-4,water:()=>false})
 const d=digCheck({atlas:t,v:{builds:[]},q:{x:0,y:2,z:2.6,yaw:0,pitch:-.36},tool:'shovel',stroke:3,width:300,level:2})
 assert.equal(d.hits.length,2);for(const h of d.hits)t.apply(h)
 for(const x of [-.6,.6])assert.ok(Math.abs(t.height(d.hit.x+x,d.hit.z)-2)<.03,x+' '+t.height(d.hit.x+x,d.hit.z))
})
test('a high bank comes down to the height in one stroke, and a cliff is opened high enough to walk into',()=>{
 const flat=(h)=>({height:(x,z)=>z<0?h:2,water:()=>false}),ask=(h)=>{const t=realmLand(flat(h));const d=digCheck({atlas:t,v:{builds:[]},q:{x:0,y:2,z:2,yaw:0,pitch:-.05},tool:'shovel',stroke:3});assert.ok(d.ok,d.prompt);t.apply(d.hit);return t}
 assert.ok(Math.abs(ask(5).height(0,-.4)-2)<.02)
 const t=ask(12);assert.equal(t.height(0,-.4),12);assert.ok(Math.abs(t.floor(0,2,-.4)-2)<.02);assert.ok(!t.solid(0,2+1.75,-.4))
})

test('earlier strokes keep both floors, the dam and the open pit through save and rejoin',()=>{
 const x=-20992,z=384
 const old=[
  {x,y:-5,z,r:1.5},
  {x,y:.8,z,r:1.25,level:-.6,lo:-.6,hi:1.5},
  {x,y:-.3,z,r:.6,fill:true,level:-.3,lo:-1,hi:-.3},
  {x:x+6,y:4,z,r:1.2,level:2,lo:2,hi:6}
 ]
 const save=new World().save()
 delete save.ground // from before the surveys
 save.earth=old
 const read=save=>new World(JSON.parse(JSON.stringify(save)))
 const first=read(save)
 for(const game of [first,read(first.save())]){
  assert.deepEqual(game.earth,old)
  const t=game.atlas
  assert.equal(t.floor(x,-6,z),-6.5)
  assert.equal(t.floor(x,0,z),-.3)
  assert.equal(t.floor(x+.9,0,z),-.6)
  assert.equal(t.height(x+6,z),2)
  assert.equal(t.height(x,z),atlas.heightBeforeSurvey(x,z)) // an old mine keeps the ground it was dug in
  assert.ok(t.solid(x,-2,z)&&!t.solid(x,-4,z)&&t.solid(x,-.5,z)&&!t.solid(x,1,z))
  assert.equal(t.water(x,z),false)
 }
})

function mine(){
 const world=new World(),p=world.add('a','Elm'),x=-20992,z=384
 p.travel={x,z,y:world.atlas.height(x,z),steps:0,yaw:0,pitch:-1.2}
 p.tool='shovel';p.ship.active=false
 const use=stroke=>{world.w.time+=2;world.action(p,{type:'expedition',op:'attack',stroke})}
 return {world,p,x,z,q:p.travel,use}
}

test('a full pack never stops a square shaft, including the last step, and rescue returns to daylight',()=>{
 const {world,p,q,x,z,use}=mine(),t=world.atlas
 while(give(p,{stone:1})){}
 for(let i=0;i<160&&q.y>BEDROCK;i++){
  const start=q.y
  use(4)
  assert.ok(walkable(t,q,x,z,world.w.province))
  assert.equal(q.y,Math.max(BEDROCK,Math.round((start-2)*100)/100))
  assert.ok(!q.swim)
 }
 assert.equal(q.y,BEDROCK)
 assert.ok(!t.solid(x+.96,q.y+1,z+.96)&&t.solid(x+1.04,q.y+1,z))
 const n=world.earth.length
 use(4)
 assert.equal(world.earth.length,n)
 assert.ok(world.earth.some(e=>e.pocket))
 const again=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(again.atlas.floor(x,-299,z),BEDROCK)
 assert.ok(again.atlas.solid(x+1.04,-299,z))
 q.pitch=0;p.tool='drill';p.gear.drill=true
 use(2)
 assert.ok(!t.solid(x,BEDROCK+.7,z-2))
 assert.ok(t.solid(x,BEDROCK-.01,z-2))
 q.rung={id:4}
 expedition(world,p,{op:'free'})
 assert.ok(q.y>0&&!q.rung&&!q.swim)
 assert.ok(walkable(t,q,q.x,q.z,world.w.province))
})

// Cut or fill one ramp or flight of steps, then walk its whole length.
function lay(t,q,stroke,{yaw=q.yaw,pitch=0,level,width=240,v={builds:[]}}={}){
 Object.assign(q,{yaw,pitch})
 const d=digCheck({atlas:t,v,q,tool:'shovel',stroke,width,level})
 assert.ok(d.ok,d.prompt)
 for(const hit of d.hits)t.apply(hit)
 return d
}
function follow(t,q,lane,back=false){
 const s=back?-.1:.1,n=Math.round((lane.far-.2)*10)
 for(let i=0;i<n;i++){
  const last=q.y
  assert.ok(walkable(t,q,q.x+lane.ux*s,q.z+lane.uz*s),'stopped after '+(i/10)+' m of '+lane.far)
  assert.ok(!q.swim&&Math.abs(last-q.y)<.45)
 }
}
test('walk down steps and a ramp beneath deep water and up again',()=>{
 for(const stroke of [5,6]){
  const {q,x,z}=mine(),t=realmLand({...atlas,height:()=>-15,water:()=>true})
  q.y=-40;q.yaw=0
  t.apply({x,z,y:-39,lo:-40,hi:-37,r:1.4})
  const lanes=[]
  for(let i=0;i<3;i++){const {lane}=lay(t,q,stroke,{pitch:-.3});lanes.push(lane);follow(t,q,lane)}
  assert.ok(q.y< -43,'down to '+q.y)
  for(const lane of lanes.reverse())follow(t,q,lane,true)
  assert.ok(Math.abs(q.y+40)<.2)
 }
})

test('one press fills a ramp or steps up to a height, or cuts them down to it',()=>{
 for(const stroke of [5,6])for(const rise of [3,-3])for(const width of [120,240,400]){
  const t=realmLand({...atlas,height:()=>20,water:()=>false}),q={x:0,y:20,z:0,yaw:.7,pitch:-.3}
  const {lane}=lay(t,q,stroke,{level:20+rise,width})
  assert.ok(Math.abs(lane.r-width/200)<.001)
  assert.ok(Math.abs(lane.rise-rise)<.01)
  follow(t,q,lane)
  assert.ok(Math.abs(q.y-20-rise)<.4,[stroke,rise,width,q.y].join())
 }
})

test('a ramp to a set height is the same ramp on a second look, so there is nothing to do twice',()=>{
 const t=realmLand({...atlas,height:(x,z)=>z<-6?22:20,water:()=>false}),q={x:0,y:20,z:0,yaw:0,pitch:-.03}
 const again=()=>digCheck({atlas:t,v:{builds:[]},q,tool:'shovel',stroke:6,width:200,level:23})
 let d=again();assert.ok(d.ok)
 for(const h of d.hits)t.apply(h)
 d=again()
 assert.equal(d.reason,'grade')
 assert.equal(d.hit.lane.rise,3)
})

test('a slope starts beyond the rails underfoot, and rock above them may be cut',()=>{
 const {q,x,z}=mine(),t=realmLand({...atlas,height:()=>0,water:()=>false})
 Object.assign(q,{y:-20,yaw:0,x,z})
 for(let i=-6;i<=6;i++)t.apply({x:x+i,z,y:-19,lo:-20,hi:-17.4,r:1.5})
 const v={builds:[],mineRails:[{x:x-6,y:-20,z,dx:1,dz:0,length:12}]}
 for(const stroke of [5,6])for(const pitch of [.3,-.3]){
  const d=digCheck({atlas:t,v,q:{...q,pitch},tool:'shovel',stroke,width:240})
  assert.ok(d.ok,d.prompt)
  assert.ok(d.lane.lead>0)
  for(const h of d.hits)if(h.fill||h.lo< -20.05)assert.ok(Math.abs(h.z-z)>h.r+.6)
 }
})

test('a torch does not stop a spade',()=>{
 const {q,x,z}=mine(),t=realmLand({...atlas,height:()=>0,water:()=>false})
 Object.assign(q,{y:-20,yaw:0,pitch:.3,x,z})
 t.apply({x,z,y:-19,lo:-20,hi:-17.4,r:1.6})
 const torch={id:9,kind:'torch',x,z:z-1.5,y:-18.5,hook:-18.5,turn:0,r:0,done:true,mine:-20}
 assert.ok(digCheck({atlas:t,v:{builds:[torch]},q,tool:'shovel',stroke:6,width:240}).ok)
})

test('the fuse checks the whole crew again and spends ammo only on a safe blast',()=>{
 const {world,p,q,use}=mine(),other=world.add('b','Rowan')
 p.goods.ammo=2
 use(7)
 assert.equal(world.earth.length,0)
 assert.equal(world.w.province.fuses.length,1)
 other.travel={...q};q.x+=10
 world.w.time+=5;workOutposts(world)
 assert.equal(p.goods.ammo,2)
 assert.equal(world.earth.length,0)
 q.x-=10;use(7);q.x+=10;other.travel=null
 world.w.time+=4;workOutposts(world)
 assert.equal(world.earth.length,0)
 world.w.time++;workOutposts(world)
 assert.equal(world.earth.length,1)
 assert.equal(p.goods.ammo,1)
})

test('a mining grade improves each hand tool, veins continue at depth and cave bounds stop the whole blade',()=>{
 const t=mockLand(1),q={x:0,y:1,z:0,yaw:0,pitch:-1}
 for(const tool of ['pick','drill']){
  const radii=[0,20,80].map(skill=>digTarget(t,q,tool,3,undefined,undefined,skill).r)
  assert.ok(radii[0]<radii[1]&&radii[1]<radii[2])
 }
 const seen=new Set()
 for(let y=-1;y>=BEDROCK;y--)seen.add(deepVein(0,y,0,-y))
 assert.equal(seen.size,5)
 for(const c of caves){
  const [a,,b]=c.bounds
  const d=digCheck({atlas:t,q:{...q,x:c.x+a-.5,z:c.z+b},stroke:4,tool:'shovel'})
  assert.equal(d.reason,'cave')
 }
})
