import test from 'node:test'
import assert from 'node:assert/strict'
import {firstCrossing,underBank} from '../shared/seaShelter.js'
import {tickSkiffs,weatherSkiff} from '../server/skiffs.js'
import {makeSkiffs} from '../src/skiffs.js'
import {seaField} from '../src/webgpu/waterSea.js'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,townAt,walkable} from '../shared/lakeside.js'
import {aground,floats,landing,launch,pull,reachable,shallows,slipOf,spotOn} from '../shared/skiffs.js'
import {headOf} from '../shared/ferries.js'
import {berthOf,hull as galleyHull} from '../shared/galleys.js'
import {castOff,end as pilotEnd} from '../shared/pilotage.js'
import {pierside} from '../shared/harbours.js'
import {vessel} from '../shared/navy.js'

const chart=realmLand(loadAtlas()),land={builds:[]}
// Out where there is nothing to run into.
const lake=()=>launch(-14000,-2200,0)
const row=(b,input,seconds,env={})=>{let far=0;for(let t=0;t<seconds;t+=1/60){const x=b.x,z=b.z;pull(b,input,1/60,{chart,land,...env});far+=Math.hypot(b.x-x,b.z-z)}return far}
const speed=b=>Math.hypot(b.vx,b.vz)

test('she takes time to gather way, and carries it when nobody pulls',()=>{
 const b=lake();row(b,{fwd:1},.35);assert.ok(speed(b)<2.4,'quick off the mark: '+speed(b))
 row(b,{fwd:1},9);const cruise=speed(b);assert.ok(cruise>4&&cruise<6.8,'cruise '+cruise)
 assert.ok(b.z<-2225&&Math.abs(b.x+14000)<.5)
 const glide=row(b,{},12);assert.ok(glide>7&&glide<30,'glide '+glide);assert.ok(speed(b)<.6)
 const hard=lake();row(hard,{fwd:1,rush:true},9);assert.ok(speed(hard)>cruise*1.25&&speed(hard)<9.6,'hard '+speed(hard))
})
test('she does not turn on the spot like somebody on foot',()=>{
 const b=lake();row(b,{turn:1},.25);assert.ok(b.yaw<.12,'after a quarter second '+b.yaw)
 row(b,{turn:1},2.75);assert.ok(b.yaw>.9&&b.yaw<3.2,'after three seconds '+b.yaw)
 // Under way she goes round in a curve and slides a little.
 const c=lake();row(c,{fwd:1},6);const from={x:c.x,z:c.z,yaw:c.yaw};row(c,{fwd:1,turn:1},4);const turned=c.yaw-from.yaw
 assert.ok(turned>.9&&turned<3.6,'turned '+turned);assert.ok(c.x>from.x+3,'to starboard')
 const back=lake();row(back,{fwd:-1},6);assert.ok(back.z>-2200+4&&speed(back)<5,'back water')
})
test('a skiff lies at the pier of every town, clear of everything, and can be rowed away',()=>{
 for(const port of chart.ports){
  const s=slipOf(chart,port.id);assert.ok(s,port.id+' has nowhere for a skiff');assert.ok(floats(chart,land,s),port.id)
  const D=townAt(chart,s.x,s.z);assert.equal(D.port.id,port.id)
  const q=D.local(s.x,s.z);for(const b of D.boats)assert.ok(Math.abs(b.x-q.x)>2.2||Math.abs(b.z-q.z)>4.2,port.id+' lies on a moored boat')
  // Somebody on the pier beside her can step in, and get out again.
  const at=D.world(s.pier.x+s.side*(s.pier.w/2-.6),q.z),stand={...at,y:D.ground(at.x,at.z)}
  assert.ok(reachable(s,stand),port.id+' out of reach');const out=landing(chart,land,s,s.yaw+s.side*Math.PI/2);assert.ok(out&&out.y>.9,port.id+' has no way up')
  const b=launch(s.x,s.z,s.yaw);row(b,{fwd:1,turn:-s.side*.3},10);assert.ok(Math.hypot(b.x-s.x,b.z-s.z)>16,port.id+' cannot leave: '+Math.hypot(b.x-s.x,b.z-s.z).toFixed(1))
  const head=headOf(chart,port.id);if(head)assert.ok(Math.hypot(head.x-s.x,head.z-s.z)>5,port.id)
 }
})
test('piers and beaches stop her, and never hold her',()=>{
 const s=slipOf(chart,'west'),D=townAt(chart,s.x,s.z),o=D.world(s.pier.x+s.side*(s.pier.w/2+6),D.local(s.x,s.z).z),outside=[o.x,o.z];let worst=0
 // Straight at the pier and at the shore from every side, then back off.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,b=launch(...outside,a);if(!floats(chart,land,b))continue
  row(b,{fwd:1,rush:true},7);assert.ok(aground(chart,land,b).n<=1,'ran up on something heading '+i)
  const x=b.x,z=b.z;let free=0;for(const input of [{fwd:-1},{fwd:-1,turn:1},{fwd:-1,turn:-1},{turn:1}]){row(b,input,3);free=Math.max(free,Math.hypot(b.x-x,b.z-z))}
  worst=worst?Math.min(worst,free):free
 }
 assert.ok(worst>2,'stuck: '+worst)
})
function crew(n=1){
 const out=[],world=new World(null,m=>out.push(m)),people=[...Array(n)].map((_,i)=>world.add('k'+i,'P'+i))
 for(const p of people)if(!p.travel)world.action(p,{type:'expedition',op:'land'})
 return {world,people,out}
}
const beside=(world,s,f=0)=>{const D=townAt(world.atlas,s.x,s.z),q=D.local(s.x,s.z),at=D.world(s.pier.x+s.side*(s.pier.w/2-.6),q.z+f);return {...at,y:D.ground(at.x,at.z),swim:false,depth:0}}
test('the lake seats an oarsman and a guest, and follows the boat',()=>{
 const {world,people:[p,q]}=crew(2),s=slipOf(world.atlas,'west')
 world.action(p,{type:'skiff',op:'take',id:'west'});assert.ok(!p.travel.row,'from the far end of the pier')
 Object.assign(p.travel,beside(world,s));Object.assign(q.travel,beside(world,s,1))
 world.action(p,{type:'skiff',op:'take',id:'west'});assert.equal(p.travel.row,'west');assert.equal(p.travel.seat,0);assert.equal(p.tool,'hands')
 world.action(q,{type:'skiff',op:'take',id:'west'});assert.equal(q.travel.seat,1)
 const b=launch(s.x,s.z,s.yaw)
 for(let i=0;i<80;i++){row(b,{fwd:1,turn:-s.side*.3},.1);world.tick();world.action(p,{type:'skiff',op:'move',x:b.x,z:b.z,yaw:b.yaw,look:b.yaw,pitch:0,v:speed(b),l:b.l,r:b.r})}
 const at=world.w.province.skiffs.west;assert.ok(Math.hypot(at.x-b.x,at.z-b.z)<.01&&Math.hypot(at.x-s.x,at.z-s.z)>15)
 world.tick();const stern=spotOn(at,-1.46,0);assert.ok(Math.hypot(q.travel.x-stern.x,q.travel.z-stern.z)<.01);assert.ok(p.rowed>15)
 // Nobody swings a sword at the oars, and nobody else takes them.
 world.action(p,{type:'expedition',op:'attack'});p.tool='sword';world.action(p,{type:'expedition',op:'move',x:0,z:0,yaw:0,pitch:0,tool:'sword'});assert.equal(p.tool,'hands')
 world.action(q,{type:'skiff',op:'take',id:'west'});assert.equal(q.travel.seat,1)
 // The guest goes over the side, and the oarsman after; then he has them.
 world.action(p,{type:'skiff',op:'leave',yaw:0});assert.ok(p.travel.swim&&!p.travel.row)
 world.action(q,{type:'skiff',op:'take',id:'west'});assert.equal(q.travel.seat,0)
})
test('a skiff is not a flying carpet',()=>{
 const {world,people:[p],out}=crew(),s=slipOf(world.atlas,'west');Object.assign(p.travel,beside(world,s));world.action(p,{type:'skiff',op:'take',id:'west'});world.tick()
 const say={type:'skiff',op:'move',yaw:s.yaw,look:0,pitch:0,v:0,l:0,r:0},at=world.w.province.skiffs.west,x=at.x,z=at.z
 out.length=0;world.action(p,{...say,x:x+80,z});assert.equal(at.x,x);assert.ok(out.some(m=>m.type==='expedition'),'nobody told him')
 world.action(p,{...say,x:NaN,z});assert.equal(at.x,x)
 // The oars were pulled while the line stood still. That counts, all of it.
 for(let i=0;i<60;i++)world.tick();out.length=0;world.action(p,{...say,x:x+14,z});assert.ok(Math.abs(at.x-x-14)<.001);assert.ok(!out.some(m=>m.correction))
})
test('one of your own goes in the water from a shore, and a town boat finds its way home',()=>{
 const {world,people:[p]}=crew(),{w,atlas}=world
 world.action(p,{type:'skiff',op:'launch'});assert.ok(!w.province.skiffs?.['own.'+p.id])
 p.goods.wood=12;p.goods.ore=2;world.action(p,{type:'craft',kind:'skiff'});assert.ok(p.gear.skiff);assert.ok(!p.belt.includes('skiff'));assert.equal(p.goods.wood,0)
 // Along a wild shore, looking at the lake.
 let spot=null;for(let x=-24000;x<-22000&&!spot;x+=7)for(let z=-1500;z<2500&&!spot;z+=5){const y=atlas.height(x,z);if(y<.2||y>.9||townAt(atlas,x,z))continue;for(let k=0;k<8;k++){const q={x,y,z,yaw:k*Math.PI/4};if(shallows(atlas,w.province,q)){spot=q;break}}}
 assert.ok(spot);Object.assign(p.travel,spot,{swim:false});world.action(p,{type:'skiff',op:'launch'});const s=w.province.skiffs['own.'+p.id];assert.ok(s&&floats(atlas,w.province,s))
 world.action(p,{type:'skiff',op:'take',id:'own.'+p.id});if(!p.travel.row){Object.assign(p.travel,{x:s.x+1.4,z:s.z});world.action(p,{type:'skiff',op:'take',id:'own.'+p.id})}assert.ok(p.travel.row)
 world.action(p,{type:'skiff',op:'leave',yaw:p.travel.yaw});assert.ok(!p.travel.row)
 w.province.skiffs.oak={x:s.x,z:s.z,yaw:0,y:0,v:0,at:w.time};Object.assign(p.travel,townAt(atlas,...(({x,z})=>[x,z])(slipOf(atlas,'west'))).spawn)
 w.time+=700;for(let i=0;i<120;i++)world.tick();assert.ok(!w.province.skiffs.oak,'left out for ever');assert.ok(w.province.skiffs['own.'+p.id],'took what was not theirs')
})

test('rowing straight forward from any town slip clears the galley berth, and cast-off has a clear final heading',()=>{
 const {sin,cos,abs,hypot}=Math
 for(const port of chart.ports){
  const s=slipOf(chart,port.id),berth=berthOf(chart,port.id),b=launch(s.x,s.z,s.yaw)
  for(let t=0;t<12;t+=1/30){
   pull(b,{fwd:1},1/30,{chart,land})
   if(berth){
    const dx=b.x-berth.x,dz=b.z-berth.z,sn=sin(berth.yaw),cs=cos(berth.yaw)
    assert.ok(abs(dx*sn-dz*cs)>=galleyHull.L/2+1||abs(dx*cs+dz*sn)>=galleyHull.W/2+1,port.id+' skiff lane hits galley berth')
   }
  }
  assert.ok(hypot(b.x-s.x,b.z-s.z)>35,port.id+' straight lane blocked')
 }
 const west=chart.ports.find(p=>p.id==='west'),ship=vessel('a',west,'swift'),at=pierside(chart,west,ship)
 Object.assign(ship,{x:at.x,z:at.z,yaw:at.yaw})
 const plan=castOff(chart,west,ship,0,{land}),done=pilotEnd(plan)
 assert.ok(Number.isFinite(done.yaw)&&hypot(done.x-at.x,done.z-at.z)>20)
})

test('she still makes headway full of water and runs faster before the sea',()=>{
 const crossing=(yaw,sea,bilge=0)=>{
  const b=lake();b.yaw=yaw
  return row(b,{fwd:1},18,{sea:{sea,bilge,downwind:0}})/18
 }
 const calm=crossing(0,0),head=crossing(Math.PI,1.6),wet=crossing(Math.PI,1.6,100)
 const across=crossing(Math.PI/2,1.6),withIt=crossing(0,1.6)
 assert.ok(wet>=calm*.45&&head>wet&&across>head&&across<calm&&withIt>calm)
})

test('an island shields only its lee, and the skiff settles into shelter over several strokes',()=>{
 const land={fast:x=>x<0?2:-10}
 assert.ok(underBank(land,[],8,0,1,0)<.2)
 assert.equal(underBank(land,[],8,0,-1,0),1)
 const s={x:30400,z:-2800,yaw:4.18},world={w:{time:375},atlas:chart}
 weatherSkiff(world,s,false)
 const rough=s.sea
 assert.ok(rough>1.5)
 Object.assign(s,slipOf(chart,'west'))
 for(let i=1;i<=60;i++){
  world.w.time=375+i*.1
  weatherSkiff(world,s,false)
  if(i===1)assert.ok(s.sea>rough*.7)
 }
 assert.ok(s.sea<.15)
})

test('a friend can bail too, each only with their own bucket stroke',()=>{
 const {world,people:[p,q,other],out}=crew(3)
 const s={x:30400,z:-2800,yaw:4.18,of:p.id,at:375,v:0,l:0,r:0}
 const id='own.'+p.id
 world.w.province.skiffs={[id]:s}
 for(const [seat,person] of [p,q].entries())person.travel={x:s.x,z:s.z,y:-.5,row:id,seat}
 for(let i=0;i<600;i++){
  world.w.time=375+i*.1
  tickSkiffs(world)
 }
 assert.ok(s.bilge>50&&s.bilge<=100)
 const full=s.bilge
 const bail=who=>world.action(who,{type:'skiff',op:'bail',id})
 bail(other);assert.equal(s.bilge,full)
 bail(p);const once=s.bilge;assert.ok(once<full)
 bail(p);assert.equal(s.bilge,once)
 bail(q);assert.ok(s.bilge<once)
 assert.deepEqual(out.filter(m=>m.type==='skiff'&&m.op==='bail').map(m=>[m.by,m.seat]),[[p.id,0],[q.id,1]])
 assert.equal(p.hp,100);assert.equal(q.hp,100)
 p.travel=q.travel=null
 s.v=2;s.l=s.r=.6
 const left=structuredClone(s)
 for(let i=0;i<24000;i++){world.w.time=435+i*.1;tickSkiffs(world)}
 assert.deepEqual(world.w.province.skiffs[id],left)
})

test('the first hour covers the Still Water crossing and ends in open water',()=>{
 const {world,people:[p]}=crew()
 for(let x=-22400;x<=-19600;x+=100)assert.equal(firstCrossing(x,-700),.6)
 assert.ok(firstCrossing(30400,-2800)>1.8)
 const lake=seaField(),gale={speed:22,yaw:1.5*Math.PI}
 lake.update(-20800,-100,0,gale,true)
 assert.ok(lake.sample(-20800,-100).height<=.6)
 lake.update(-20800,-100,0,gale,false)
 assert.ok(lake.sample(-20800,-100).height>.68)
 assert.ok(p.firstWatch>0)
 for(let i=1;i<=3599;i++){world.w.time=i;tickSkiffs(world)}
 assert.equal(p.firstWatch,1)
 world.w.time=3600;tickSkiffs(world);assert.ok(!p.firstWatch)
})

test('another press after the last scoop never drops the rower in the lake',()=>{
 const boat={...lake(),bilge:12},q={row:'west',seat:0,yaw:0}
 const g={clock:1,walker:q,mode:'play',p:{},w:{province:{...land,skiffs:{west:boat}}}}
 const sent=[],skiffs=makeSkiffs(null,chart,g,{send:(type,a)=>sent.push(a.op)})
 skiffs.step({fwd:0,right:0},.016)
 boat.bilge=100
 assert.match(skiffs.offer(q).text,/Skiff awash.*Bail/)
 boat.bilge=65
 assert.match(skiffs.offer(q).text,/Taking water.*Bail/)
 boat.bilge=12
 const offer=skiffs.offer(q)
 assert.match(offer.text,/Bail.*1 scoop$/)
 offer.go();assert.equal(sent.at(-1),'bail')
 boat.bilge=0;g.clock+=1.3
 assert.equal(skiffs.offer(q),null)
 g.clock+=.5
 skiffs.offer(q).go();assert.equal(sent.at(-1),'leave')
})

test('forty crews share the survey over two seconds even if they all set out together',()=>{
 const skiffs={},active=new Map(),world={atlas:chart,w:{province:{skiffs}},active}
 for(let i=0;i<40;i++){
  const x=30400-10*i,z=-2800,row='own.'+i
  skiffs[row]={x,z,yaw:4.18,of:i+1}
  active.set(i,{hp:100,travel:{x,z,row,seat:0}})
 }
 for(let i=0;i<20;i++){
  world.w.time=375+i*.1
  tickSkiffs(world)
  assert.equal(Object.values(skiffs).filter(s=>s.sea>0).length,2*(i+1))
 }
})

test('the seaward end of a pier takes a head sea while the inside slip stays quiet',()=>{
 const pier=[{x:0,z:0,dx:100,dz:0,inv:.0001}],land={fast:()=>-8}
 assert.ok(underBank(land,pier,15,0,-1,0)<.1)
 assert.ok(underBank(land,pier,56,0,-1,0)>.8)
 assert.ok(underBank(land,pier,56,0,1,0)<.1)
 assert.ok(underBank(land,pier,56,7,0,-1)>.8)
 assert.ok(underBank(land,pier,56,-7,0,-1)<.1)
})

test('a canoe carried to the shore can push straight off when the bow has room',()=>{
 const q={x:-35396.97,z:4931.6,y:.34,yaw:.182}
 const b=shallows(chart,land,q)
 assert.ok(b)
 for(let i=0;i<=4;i+=.5)assert.ok(floats(chart,land,{...b,...spotOn(b,i,0)}),'grounded after '+i+' m')
})

test('swim clear of a rotated hull, back out of an old save or dive under the keel',()=>{
 const b=lake(),id='own.1',v={builds:[],felled:{},skiffs:{[id]:b}}
 b.yaw=1.17
 const step=(u,v0,x,z,depth=0)=>{
  const q={...spotOn(b,u,v0),swim:true,y:-.59-depth,depth}
  const to=spotOn(b,x,z)
  return walkable(chart,q,to.x,to.z,v)
 }
 assert.equal(step(0,1.13,0,.76),false)
 assert.equal(step(2.6,0,2.28,0),false)
 assert.equal(step(0,.3,0,.54),true)
 assert.equal(step(0,1.13,0,.76,1.8),true)
 assert.equal(step(0,1.13,0,.76,.23),false)
 v.damageAtSea={['r'+id]:{sunk:0}}
 assert.equal(step(0,1.13,0,.76),true)
})
