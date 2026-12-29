import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,townAt} from '../shared/lakeside.js'
import {aground,floats,hull,landing,launch,pull,reachable,shallows,slipOf,spotOn} from '../shared/skiffs.js'
import {headOf} from '../shared/ferries.js'
import {berthOf,hull as steamHull} from '../shared/steamers.js'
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

test('rowing straight forward from any town slip clears the steamer berth, and cast-off has a clear final heading',()=>{
 const {sin,cos,abs,hypot}=Math
 for(const port of chart.ports){
  const s=slipOf(chart,port.id),berth=berthOf(chart,port.id),b=launch(s.x,s.z,s.yaw)
  for(let t=0;t<12;t+=1/30){
   pull(b,{fwd:1},1/30,{chart,land})
   if(berth){
    const dx=b.x-berth.x,dz=b.z-berth.z,sn=sin(berth.yaw),cs=cos(berth.yaw)
    assert.ok(abs(dx*sn-dz*cs)>=steamHull.L/2+1||abs(dx*cs+dz*sn)>=steamHull.W/2+1,port.id+' skiff lane hits steamer berth')
   }
  }
  assert.ok(hypot(b.x-s.x,b.z-s.z)>35,port.id+' straight lane blocked')
 }
 const west=chart.ports.find(p=>p.id==='west'),ship=vessel('a',west,'swift'),at=pierside(chart,west,ship)
 Object.assign(ship,{x:at.x,z:at.z,yaw:at.yaw})
 const plan=castOff(chart,west,ship,0,{land}),done=pilotEnd(plan)
 assert.ok(Number.isFinite(done.yaw)&&hypot(done.x-at.x,done.z-at.z)>20)
})
