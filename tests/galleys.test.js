import {whereabouts,temper,spot} from '../shared/galleyFear.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {ports} from '../shared/harbors.js'
import {ships,rounds,routeOf,galleyAt,callsAt,berthOf,lagOf,stopped,claimed,stay,every,hull} from '../shared/galleys.js'
import {plank,standing,free,toWorld,toShip,meant,pacing,stairs,office,main,Y0,Y1} from '../shared/galleyDeck.js'
import {numbers,inBox,purser,roster} from '../shared/galleyLife.js'
import {shotAt,struckGalley,poseOf} from '../server/galleys.js'
const PI=Math.PI,atlas=new World().atlas,turn=(a,b)=>Math.abs(((a-b)%(2*PI)+3*PI)%(2*PI)-PI)
test('every town has a galley, and nobody waits longer than a round of the clock',()=>{
 for(const p of ports){
  assert.ok(berthOf(atlas,p.id),p.id)
  const l=callsAt(p.id,5000,{},6);assert.equal(l.length,6,p.id)
  for(let i=1;i<l.length;i++)assert.ok(l[i].at-l[i-1].at<=every+1&&l[i].at-l[i-1].at>stay+100,p.id+' '+(l[i].at-l[i-1].at))
  for(const c of l){const q=galleyAt(atlas,c.ship,c.at+5);assert.equal(q.port,p.id);assert.equal(q.to,c.to)}
 }
})
test('she keeps to deep water, turns like a ship and never jumps',()=>{
 for(const r of rounds){
  const s=ships.find(o=>o.round===r),{P,v}=routeOf(r);assert.ok(v>7&&v<13.5,r.id+' runs at '+v)
  let a=null
  for(let t=0;t<P;t+=2){
   const q=galleyAt(atlas,s,t,null,{});assert.ok(Number.isFinite(q.x+q.z+q.yaw+q.speed+q.eta),r.id+' '+t)
   if(a){
    const d=Math.hypot(q.x-a.x,q.z-a.z);assert.ok(d<v*2+.5,`${r.id} jumps ${d} at ${t}`)
    assert.ok(turn(q.yaw,a.yaw)<.4,`${r.id} spins ${turn(q.yaw,a.yaw)} at ${t}`)
    assert.ok(Math.abs(q.speed)*2<d+3&&d<Math.abs(q.speed)*2+3,r.id+' speed at '+t)
    if(d>4){const k=q.way>0?q.yaw:q.yaw+PI;assert.ok(turn(k,Math.atan2(q.x-a.x,-(q.z-a.z)))<.75,r.id+' goes sideways at '+t)}
   }
   for(const [u,w] of [[0,0],[20,0],[-20,0],[0,7],[0,-7]]){const x=q.x+u*Math.sin(q.yaw)+w*Math.cos(q.yaw),z=q.z-u*Math.cos(q.yaw)+w*Math.sin(q.yaw);assert.ok(atlas.height(x,z)<-1.5,`${r.id} touches at ${t} · ${atlas.height(x,z).toFixed(1)}`)}
   a={x:q.x,z:q.z,yaw:q.yaw}
  }
 }
})
test('no two of them ever want the same water',()=>{
 const at=ships.map(()=>({}))
 for(let t=0;t<19200;t+=6){
  ships.forEach((s,i)=>galleyAt(atlas,s,t,null,at[i]))
  for(let i=0;i<at.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(at[i].x-at[j].x,at[i].z-at[j].z)>90,ships[i].name+' and '+ships[j].name+' at '+t)
 }
})
test('one that is stopped lies still, runs late and makes it up',()=>{
 const s=ships[3],w={at:900,until:1000,lag:0};let a=galleyAt(atlas,s,890,w,{}),worst=0
 for(let t=891;t<3200;t++){const q=galleyAt(atlas,s,t,w,{});worst=Math.max(worst,Math.hypot(q.x-a.x,q.z-a.z));if(stopped(w,t)&&stopped(w,t-1))assert.ok(Math.hypot(q.x-a.x,q.z-a.z)<.01);a=q}
 assert.ok(worst<16,'faster than she can go: '+worst)
 assert.ok(lagOf(w,1050)>95);assert.equal(lagOf(w,3000),0)
 assert.deepEqual([a.x,a.z],[galleyAt(atlas,s,3199,null,{}).x,galleyAt(atlas,s,3199,null,{}).z])
})
test('the packets leave the pier to her',()=>{
 for(const p of ports){const c=callsAt(p.id,3000)[1];assert.ok(claimed(p.id,c.at-20,c.at+90),p.id);assert.ok(claimed(p.id,c.at+80,c.at+190),p.id)}
 assert.ok(hull.L>40)
})
// --- Aboard ------------------------------------------------------------------------
const shipAt=(id,t,w)=>galleyAt(atlas,ships.find(o=>o.id===id),t,w,{})
function deck({sea=false,t=sea?350:30,id='augusta',gold=40,...o}={}){
 const world=new World(),p=world.add('c'.repeat(64),'Rowan'),said=[],seen=[]
 world.w.time=t;p.gold=gold;p.hp=100;p.food=80;Object.assign(p,o)
 const msg=world.msg.bind(world),emit=world.emit.bind(world);world.msg=(a,...r)=>{said.push(a);return msg(a,...r)};world.emit=m=>{seen.push(m);return emit(m)}
 const act=a=>world.action(p,a),run=n=>{for(let i=0;i<n*10;i++)world.tick()}
 const pose=()=>shipAt(id,world.w.time,world.w.province.galley?.[id])
 if(sea){const s=pose(),q=toWorld(s,-28,0);p.travel=null;p.atYard=false;Object.assign(p.ship,{active:true,x:q.x,z:q.z,yaw:s.yaw,speed:s.speed,hp:p.ship.hp||100})}
 else{const s=pose(),q=toWorld(s,8.2,plank.z);p.travel={x:q.x,z:q.z,y:s.head.top,yaw:0,pitch:0,steps:0};p.district=s.port}
 const close=()=>{const s=pose(),q=toWorld(s,-28,0);Object.assign(p.ship,{x:q.x,z:q.z,speed:s.speed})}
 const walk=(x,z,n=1)=>{for(let i=0;i<n;i++){const d=p.travel.deck,l=Math.hypot(x-d.x,z-d.z);if(l<.05)break;const k=Math.min(1,.45/l);world.action(p,{type:'expedition',op:'move',tool:p.tool,pitch:0,deck:{id:d.id,x:d.x+(x-d.x)*k,z:d.z+(z-d.z)*k,yaw:0}});world.tick()}}
 return {world,p,said,seen,act,run,pose,walk,close,board:()=>world.action(p,{type:'galley',op:'board',id}),ops:()=>seen.filter(m=>m.type==='galley').map(m=>m.op)}
}
test('five crowns and you are aboard, and the ship takes you with her',()=>{
 const g=deck();g.board();assert.equal(g.p.travel.deck?.id,'augusta');assert.equal(g.p.gold,35);assert.equal(g.p.district,'')
 g.run(180);const s=g.pose(),l=toShip(s,g.p.travel.x,g.p.travel.z);assert.equal(s.port,null);assert.ok(Math.hypot(l.x-5.75,l.z-plank.z)<.01,'she left the passenger behind')
 g.act({type:'galley',op:'leave',how:'plank'});assert.ok(g.p.travel.deck,'nobody steps off at sea')
 g.run(s.eta+8);assert.ok(g.pose().port);const to=g.pose().port;g.act({type:'galley',op:'leave',how:'plank'});assert.equal(g.p.travel.deck,undefined);assert.equal(g.p.district,to);if(!g.p.mate)assert.equal(g.p.ship.port,to)
})
test('she turns away the poor, the wanted and the late',()=>{
 const poor=deck({gold:3});poor.board();assert.ok(!poor.p.travel.deck);assert.equal(poor.p.gold,3)
 const bad=deck({justice:{level:2,fine:15}});bad.board();assert.ok(!bad.p.travel.deck)
 const barred=deck({line:{barred:1e6}});barred.board();assert.ok(!barred.p.travel.deck)
 const late=deck();late.world.w.time=stay-1;late.board();assert.ok(!late.p.travel.deck)
 const junk=deck();for(const id of [null,{},'x','__proto__','constructor',7])junk.act({type:'galley',op:'board',id});assert.ok(!junk.p.travel.deck)
})
test('walls, rails and long strides are what they are ashore',()=>{
 const g=deck();g.board();g.walk(0,-9.9,60);const a={...g.p.travel.deck};assert.ok(Math.hypot(a.x-5.75,a.z-plank.z)>.5,'never moved')
 g.act({type:'expedition',op:'move',tool:'hands',pitch:0,deck:{id:'augusta',x:0,z:18,yaw:0}});assert.ok(Math.hypot(g.p.travel.deck.x-a.x,g.p.travel.deck.z-a.z)<.01,'flew the length of her')
 for(const k of [{id:'octavia',x:a.x+.1,z:a.z,yaw:0},{id:'augusta',x:NaN,z:0,yaw:0},{id:'augusta',x:1e9,z:0,yaw:0},null])g.act({type:'expedition',op:'move',tool:'hands',pitch:0,deck:k})
 assert.ok(Math.hypot(g.p.travel.deck.x-a.x,g.p.travel.deck.z-a.z)<.01)
 g.act({type:'expedition',op:'plan',kind:'camp',x:g.p.travel.x,z:g.p.travel.z,r:0});assert.ok(!g.world.w.province.builds.length)
})
test('from your own deck to hers in the middle of the lake, and back',()=>{
 const g=deck({sea:true});g.board();assert.equal(g.p.travel?.deck?.id,'augusta');assert.equal(g.p.gold,35);assert.equal(g.p.ship.tow,'augusta')
 g.run(30);const s=g.pose();assert.ok(Math.hypot(g.p.ship.x-s.x,g.p.ship.z-s.z)<20,'the line parted')
 g.act({type:'galley',op:'leave',how:'ship'});assert.equal(g.p.travel,null);assert.ok(g.p.ship.active&&!g.p.ship.tow&&!g.p.ship.anchor)
})
test('a passenger without a crown is freight as far as the next town',()=>{
 const g=deck({sea:true,gold:0});g.board();assert.ok(g.p.line.stow);g.run(g.pose().eta+10);assert.equal(g.p.travel.deck,undefined);assert.ok(g.p.district)
})
test('wave and she stops; go over the side and she stops for that too',()=>{
 const g=deck({t:300,sea:true});g.act({type:'galley',op:'hail',id:'augusta'});g.run(20);assert.ok(Math.abs(g.pose().speed)<.01);assert.equal(g.ops()[0],'hove')
 g.close();g.board();g.run(120);assert.ok(g.pose().speed>5,'never got going again')
 const d=g.p.travel.deck;Object.assign(d,{x:6.4,z:-9,yaw:PI/2});const jump=v=>g.act({type:'expedition',op:'move',pitch:0,air:.32,deck:{...g.p.travel.deck,velocity:[v,0]}})
 jump(4);assert.ok(g.p.travel.fall);g.run(1);assert.ok(g.p.travel.swim&&!g.p.travel.deck);assert.ok(g.p.ship.active&&g.p.ship.anchor&&!g.p.ship.tow)
 const off=Math.hypot(g.p.ship.x-g.p.travel.x,g.p.ship.z-g.p.travel.z);assert.ok(off>8&&off<40,'her own ship lies '+off.toFixed(0)+' m from her')
 g.run(20);assert.ok(Math.abs(g.pose().speed)<.01,'left a passenger in the lake')
 const s=g.pose(),q=toWorld(s,-9,0);Object.assign(g.p.travel,{x:q.x,z:q.z});g.board();assert.equal(g.p.travel.deck?.id,'augusta')
 assert.equal(g.p.ship.tow,'augusta','her own ship was left behind')
 g.run(150);const at=g.pose();assert.ok(Math.hypot(g.p.ship.x-at.x,g.p.ship.z-at.z)<20,'she sailed off without it')
 // Over the side where one's own ship lies is not a way into the water.
 Object.assign(g.p.travel.deck,{x:-6.55,z:5.6,yaw:-PI/2});jump(-7);assert.ok(g.p.travel.fall);g.run(1);assert.equal(g.p.travel,null);assert.ok(g.p.ship.active&&!g.p.ship.tow)
})
test('there is room to walk round to the foot of both the big stairs, and up them',()=>{
 for(const [x,z,to] of [[2.6,21,17],[1.9,-17,-12.2]]){
  const q={x,z,y:standing(x,z,2.4)[0]},s=stairs.find(s=>s.head===to),way=Math.sign(s.head-s.foot)
  for(const [X,Z] of [[0,s.foot-way*.9],[0,s.head+way*1.2]])for(let i=0;i<400&&Math.hypot(X-q.x,Z-q.z)>.12;i++){const l=Math.hypot(X-q.x,Z-q.z);pacing(q,(X-q.x)/l*.06,(Z-q.z)/l*.06)}
  assert.ok(Math.abs(q.y-Y1)<.05,'stopped at '+q.x.toFixed(1)+' '+q.z.toFixed(1)+' '+q.y.toFixed(1))
 }
})
test('the box opens to the day’s three numbers while the purser is out, and he is not out for long',()=>{
 const g=deck({sea:true});g.board();const id='augusta',at=()=>Object.assign(g.p.travel.deck,{x:-2.45,z:-6.6,y:1.9}),open=code=>g.act({type:'galley',op:'box',code})
 at();while(!purser(id,g.world.w.time).in)g.run(1);open(numbers(id,g.world.w.time));assert.ok(g.ops().includes('seen'));assert.equal(g.p.gold,35)
 while(purser(id,g.world.w.time).in||purser(id,g.world.w.time).near)g.run(1)
 at();const code=numbers(id,g.world.w.time);open([...code.slice(0,2),code[2]%9+1]);{const m=g.seen.filter(m=>m.type==='galley').at(-1);assert.equal(m.right,2,JSON.stringify(m))};for(const junk of [null,[1,2],['1',2,3],[1.5,2,3],[[],[],[]]])open(junk)
 open(code);assert.equal(g.p.gold,35+inBox(id,g.world.w.time));assert.ok(g.p.keeps.includes('horn'));open(code);assert.equal(g.p.gold,35+inBox(id,g.world.w.time),'paid twice')
 assert.ok(!g.world.w.province.enemies.length,'too quick');for(let i=0;i<110&&!g.ops().includes('alarm');i++)g.run(1);assert.equal(g.p.justice.level,2);assert.ok(g.p.line.barred>g.world.w.time)
 assert.ok(g.ops().includes('alarm'));assert.ok(g.world.w.province.enemies.some(e=>e.deck?.id===id)||g.p.travel&&!g.p.travel.deck)
})
test('three wrong guesses ring the bell',()=>{
 const g=deck({sea:true});g.board();while(purser('augusta',g.world.w.time).in||purser('augusta',g.world.w.time).near)g.run(1)
 Object.assign(g.p.travel.deck,{x:-2.45,z:-6.6,y:1.9});const c=numbers('augusta',g.world.w.time).map(v=>v%9+1);for(let i=0;i<3;i++)g.act({type:'galley',op:'box',code:c})
 assert.equal(g.world.w.province.enemies.filter(e=>e.deck).length,3)
})
test('guards come to you by the stairs and through the doors, and they can be beaten',()=>{
 for(const [x,z,y] of [[2,-16.6,1.9],[0,8,4.72],[4.3,0,4.72],[2.2,-2,7.5],[-2.45,-6.6,1.9],[0,20.9,1.9]]){
  const g=deck({sea:true});g.board();const f=standing(x,z,y+.2);assert.ok(f&&free(x,z,f[0]),`${x} ${z} ${y}`);Object.assign(g.p.travel.deck,{x,z,y:f[0]});g.p.tool='sword';g.run(7);assert.ok(g.ops().includes('steel')&&g.ops().includes('alarm'))
  let best=99;for(let i=0;i<300&&g.p.travel.deck;i++){g.p.hp=100;g.world.tick();const list=g.world.w.province.enemies;for(const e of list){assert.ok(standing(e.deck.x,e.deck.z,e.deck.y+.1),'off the ship');best=Math.min(best,Math.hypot(e.deck.x-g.p.travel.deck.x,e.deck.z-g.p.travel.deck.z)+Math.abs(e.deck.y-g.p.travel.deck.y))}}
  assert.ok(best<2.6,`nobody reached ${x} ${z} ${y}: ${best}`)
 }
 const g=deck({sea:true});g.board();Object.assign(g.p.travel.deck,{x:2,z:-16.6});g.p.tool='sword';g.run(7);for(const e of g.world.w.province.enemies)e.hp=0;g.world.tick();assert.ok(!g.world.w.province.enemies.length)
 const before=g.p.gold;Object.assign(g.p.travel.deck,{x:-2.45,z:-6.6,y:1.9});g.act({type:'galley',op:'box',force:true});assert.ok(g.p.gold>before)
 // A passenger is robbed where they have run to, not where they used to sit.
 g.run(8);const id=g.p.travel.deck.id,b=g.world.w.province.galley[id],now=g.world.w.time,list=roster(id,poseOf(g.world,id),now),at=e=>whereabouts(id,e,b.fear,now)||spot(e.place)
 const who=list.find(e=>e.place?.l===1&&Math.hypot(at(e).x-e.place.x,at(e).z-e.place.z)>3.2);assert.ok(who,'nobody ran');const s0=who.i,o=at(who)
 Object.assign(g.p.travel.deck,{x:who.place.x,z:who.place.z,y:4.72});g.act({type:'galley',op:'purse',i:s0});assert.ok(!b.purse?.includes(s0))
 Object.assign(g.p.travel.deck,{x:o.x,z:o.z,y:4.72});const n=g.p.gold;g.act({type:'galley',op:'purse',i:s0});assert.ok(g.p.gold>n);const m=g.p.gold;g.act({type:'galley',op:'purse',i:s0});assert.equal(g.p.gold,m)
 g.run(240);assert.ok(!g.world.w.province.enemies.some(e=>e.deck));
})
test('passengers run, duck and put their hands up on boards that are there, and come back when it is over',()=>{
 const kinds=new Set();let ran=0
 for(const s of ships.slice(0,6))for(const from of [{x:0,z:0,y:4.72},{x:-2.4,z:-6.6,y:1.9},{x:3.4,z:0,y:7.5}]){
  const fear={at:900,...from},list=roster(s.id,{to:'west'},900,{loud:true});assert.ok(list.length>12)
  for(const e of list){
   assert.equal(whereabouts(s.id,e,fear,899),null)
   let last=null
   for(let t=900;t<930;t+=.25){
    const q=whereabouts(s.id,e,fear,t);if(!q)continue;kinds.add(q.do)
    if(temper(e)==='run'&&q.do==='run'){ran++;assert.ok(standing(q.x,q.z,q.y+.2,0),JSON.stringify(q));if(last)assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<1);last=q}
   }
   // Three minutes later nobody is left behind the mast.
   assert.equal(whereabouts(s.id,e,{...fear,end:940},1010),null)
  }
 }
 assert.ok(ran>400);for(const k of ['run','crouch','huddle','surrender','shout'])assert.ok(kinds.has(k),k)
})
test('whoever has the ship tells the master when she sails',()=>{
 const g=deck({sea:true});g.board();const id=g.p.travel.deck.id;g.p.tool='sword';g.run(7);for(const e of g.world.w.province.enemies)e.hp=0;g.world.tick()
 const b=g.world.w.province.galley[id];Object.assign(g.p.travel.deck,{x:0,z:8.4,y:7.5});g.run(60)
 g.act({type:'galley',op:'order'});assert.ok(b.until-g.world.w.time>170&&b.alarm.until-g.world.w.time>170);assert.ok(stopped(b,g.world.w.time))
 g.act({type:'galley',op:'order',go:true});g.run(3);assert.ok(!b.alarm&&!stopped(b,g.world.w.time));assert.ok(g.ops().includes('calm'));assert.equal(g.p.ship.tow,id)
})
test('beaten passengers are put down at the next town, without the money',()=>{
 const g=deck({sea:true});g.board();g.p.line.last=30;g.p.gold=50;g.p.tool='sword';g.run(1);g.world.marches.rescue(g.p.travel)
 assert.ok(!g.p.travel.deck);assert.ok(g.p.district);assert.equal(g.p.gold,20);assert.equal(g.p.tool,'hands');assert.ok(!g.p.ship.tow)
})
test('a shot across the bow stops her, and a hit is a crime',()=>{
 const g=deck({sea:true}),s=g.pose(),q=toWorld(s,0,-60);shotAt(g.world,g.p.ship,q.x,q.z);g.run(20);assert.ok(Math.abs(g.pose().speed)<.01);assert.ok(!g.p.justice?.level)
 g.close();g.board();assert.ok(g.ops().includes('alarm'));const h=deck({sea:true}),r=h.pose();shotAt(h.world,h.p.ship,r.x,r.z);assert.ok(!h.p.justice?.level,'a splash under the rail is still a miss')
 shotAt(h.world,{id:-4},r.x,r.z);shotAt(h.world,null,r.x,r.z)
})
test('enough of a broadside and her wheel is gone, a good deal more and she gives in',()=>{
 const g=deck({sea:true}),ball=(n,dmg=22)=>{for(let i=0;i<n;i++){const s=g.pose(),q=toWorld(s,-6,0);assert.ok(struckGalley(g.world,g.p.ship,{...q,alt:3,dmg,id:g.p.id}));g.run(.2)}}
 const page=()=>g.world.w.province.galley.augusta
 ball(5);assert.ok(!page().wheel);ball(1);assert.ok(page().wheel>g.world.w.time);assert.ok(!page().white);assert.ok(g.ops().includes('wheel'))
 g.run(30);assert.ok(Math.abs(g.pose().speed)<.01);ball(9);assert.ok(page().white>g.world.w.time);assert.equal(g.p.justice.level,2)
 // Nobody left to fight: the box can be forced straight away.
 g.close();g.board();assert.ok(g.p.travel?.deck);assert.ok(!g.world.w.province.enemies.some(e=>e.group==='galley:augusta'));assert.ok(page().alarm)
 // Still lying there long after an ordinary stop would have been over.
 g.run(200);assert.ok(Math.abs(g.pose().speed)<.01);assert.ok(g.p.justice.towns[g.p.justice.port].fine)
})
test('the Line sends somebody after whoever did it, once they are back at their own helm',()=>{
 const g=deck({sea:true});g.p.jobs.done['elm.chain']=1;Object.assign(g.p.ship,{ambush:1e9});const s=g.pose(),q=toWorld(s,-6,0);struckGalley(g.world,g.p.ship,{...q,alt:3,dmg:22,id:g.p.id})
 // The galley and the gunner straddle a boundary here. Sail back into
 // the issuing watch's waters before looking for its cutter.
 Object.assign(g.p.ship,{x:-34050,z:3750,speed:0,anchor:true})
 const cutter=()=>g.world.w.fleet.enemies.find(e=>e.name==='The Long Account');g.run(60);assert.ok(!cutter());g.run(40);assert.ok(cutter(),'the cutter comes')
 assert.ok(!g.world.w.province.galley.augusta?.sent)
})

test('half a pace to one side of a stair or a door is near enough',()=>{
 const walk=(q,dx,dz,n,help)=>{for(let i=0;i<n;i++)pacing(q,...(help?meant(q,dx,dz):[dx,dz]));return q}
 for(const [k,s] of stairs.entries()){
  const up=s.head>s.foot?1:-1,c=(s.x0+s.x1)/2;let alone=0
  for(const off of [-.85,-.6,-.3,0,.3,.6,.85]){
   const from=()=>({x:c+off,z:s.foot-up*1.1,y:s.y0});if(!free(from().x,from().z,s.y0))continue
   const q=walk(from(),0,up*.05,110,true);assert.ok(Math.abs(q.y-s.y1)<.3,'stair '+k+' from '+off+' ends at '+[q.x,q.y,q.z]);if(Math.abs(walk(from(),0,up*.05,110,false).y-s.y1)<.3)alone++
   const back=walk({x:c+off*.6,z:s.head+up*.9,y:s.y1},0,-up*.05,110,true);assert.ok(Math.abs(back.y-s.y0)<.6,'down stair '+k+' from '+off+' ends at '+[back.x,back.y,back.z])
  }
  assert.ok(alone<7,'nobody needed the help')
 }
 const mid=(office.door[0]+office.door[1])/2
 for(const off of [-.9,-.5,0,.5,.9]){const q=walk({x:main.x+1,z:mid+off,y:Y0},-.05,0,60,true);assert.ok(q.x<main.x-.6,'stuck at the office door from '+off+': '+q.x)}
 // Somebody walking past a door is walking past it.
 const q=walk({x:main.x+.8,z:mid+2,y:Y0},0,-.05,60,true);assert.ok(Math.abs(q.x-main.x-.8)<.05)
})
test('a stair is climbed from its foot, and nobody walks through it from behind or from the side',()=>{
 for(const s of stairs){
  const up=s.head>s.foot?1:-1,c=(s.x0+s.x1)/2,on=s.y0<Y0+1.5?0:1
  const q={x:c,z:s.foot-up*.2,y:s.y0};for(let i=0;i<90;i++)pacing(q,...meant(q,0,up*.07))
  assert.ok(Math.abs(q.y-s.y1)<.05,'climbs to '+q.y+' and not to '+s.y1)
  // From behind, at the height of the lower deck.
  const b={x:c,z:s.head+up*.6,y:s.y0};for(let i=0;i<60;i++)pacing(b,0,-up*.07)
  assert.ok((b.z-s.head)*up>.2,'walked in under the stair at '+on)
  // And across it, half way along.
  const half=(s.foot+s.head)/2,side={x:s.x1+.6,z:half,y:s.y0};for(let i=0;i<60;i++)pacing(side,-.07,0)
  assert.ok(side.x>s.x1,'walked across the stair at '+on)
 }
})
test('whoever is upstairs when she ties up can go ashore from there, but not at sea and not with the bell ringing',()=>{
 const up=g=>Object.assign(g.p.travel.deck,{x:4.1,z:3,y:Y1}),off=g=>{g.act({type:'galley',op:'leave',how:'plank'});return !g.p.travel.deck}
 const g=deck();g.board();up(g);g.run(180);assert.equal(g.pose().port,null);assert.ok(!off(g),'stepped off at sea')
 g.run(g.pose().eta+8);const to=g.pose().port;assert.ok(to);up(g)
 const book=g.world.w.province.galley.augusta??={};book.alarm={until:1e9};assert.ok(!off(g),'strolled off in the middle of an alarm');delete book.alarm
 assert.ok(off(g));assert.equal(g.p.district,to)
 // Below, one still has to be at the plank.
 const low=deck();low.board();low.run(180);low.run(low.pose().eta+8);Object.assign(low.p.travel.deck,{x:0,z:-16.5});assert.ok(!off(low))
})

test('A slanting stick crosses both landings of every flight at walking pace',()=>{
 for(const s of stairs)for(const up of [1,-1])for(const off of [-.75,-.4,0,.4,.75]){
  const dir=Math.sign(s.head-s.foot)*up,from=up>0?s.foot:s.head,to=up>0?s.head:s.foot
  for(let deg=-60;deg<=60;deg+=10)for(const stride of [.025,.075,.15]){
   const a=deg*Math.PI/180,q={x:(s.x0+s.x1)/2+off,z:from-dir*1.1,y:up>0?s.y0:s.y1}
   assert.ok(free(q.x,q.z,q.y))
   const server={...q}
   for(let i=0;i<8/stride&&(q.z-to)*dir<.38;i++){
    const step=meant(q,stride*Math.sin(a),dir*stride*Math.cos(a))
    assert.ok(pacing(q,...step),JSON.stringify({from,off,deg,stride,q}))
    if(i%4===3||(q.z-to)*dir>=.38){
     pacing(server,q.x-server.x,q.z-server.z)
     assert.ok(Math.hypot(server.x-q.x,server.z-q.z,server.y-q.y)<.01)
    }
   }
   assert.ok((q.z-to)*dir>=.38&&Math.abs(q.y-(up>0?s.y1:s.y0))<.12)
  }
 }
})

test('After a robbery the master takes every size of tow to the next landing even with the sword still out',async()=>{
 const {alarm,tickGalleys}=await import('../server/galleys.js'),{hulls,specs}=await import('../shared/navy.js')
 const id='augusta'
 for(const t of [350,2600,5100]){
  const g=deck({t,sea:true}),{world,p}=g,w=world.w
  assert.ok(!g.pose().port)
  for(const key of Object.keys(hulls)){
   w.time=t;w.province.galley={};p.ship.hull=key;p.ship.active=true;p.ship.hp=specs(p.ship).hp;p.travel=null;p.line={};p.gold=50
   g.close();g.board()
   p.tool='sword';alarm(world,p,id,'box')
   w.province.enemies=[];w.time+=30;tickGalleys(world)
   const b=w.province.galley[id],from=g.pose()
   if(key==='packet')Object.assign(b,{wheel:t+580,white:t+580,until:t+580})
   Object.assign(p.travel.deck,{x:0,z:8.4,y:7.5})
   g.act({type:'galley',op:'order',go:true})
   for(let i=0;i<300;i++){w.time+=.1;tickGalleys(world)}
   const next=g.pose()
   assert.ok(!b.alarm&&Math.hypot(next.x-from.x,next.z-from.z)>40,key+' '+t)
   const q=toShip(next,p.ship.x,p.ship.z)
   assert.ok(Math.abs(q.x+8.1+specs(p.ship).B/2)<.01&&Math.abs(q.z-6)<.01)
   for(let i=0;i<600&&!g.pose().port;i++){w.time+=5;tickGalleys(world)}
   w.time+=6;tickGalleys(world)
   assert.equal(g.pose().port,from.to)
   Object.assign(p.travel.deck,{x:5.75,z:plank.z,y:Y0})
   g.act({type:'galley',op:'leave',how:'plank'})
   assert.ok(!p.travel.deck&&!p.ship.tow&&p.district===from.to)
  }
 }
})

test('the two parcels have to change hands aboard the right galley',()=>{
 const g=deck(),{p,act,world}=g
 g.board()
 const d=p.travel.deck,id=d.id,ask=role=>act({type:'galley',op:'lunch',role})
 const stand=(x,z)=>Object.assign(d,{x,z,y:Y1})
 ask('aunt')
 assert.ok(!p.line.lunch)
 stand(3.7,-3.1);ask('aunt')
 assert.ok(!p.line.lunch,'through the saloon wall')
 stand(1.6,-3.1);ask('fiddler')
 assert.ok(!p.line.lunch)
 p.line.paid='philomena';ask('aunt')
 assert.ok(!p.line.lunch)
 p.line.paid=id;ask('aunt');ask('aunt');ask('fiddler')
 assert.equal(p.line.lunch[id],1)
 stand(.8,15.6);ask('fiddler')
 assert.equal(p.line.lunch[id],2)
 stand(1.6,-3.1);ask('aunt')
 assert.equal(p.line.lunch[id],3)
 assert.ok(p.fed>world.w.time&&p.food===100)
 p.food=50;ask('aunt')
 assert.equal(p.food,50)
})

test('a crossing saved before the refit keeps the ship, helm, crew and keepsake',()=>{
 const lake=new World(),p=lake.add('pilot','Pilot')
 p.justice={charge:'steamer'};p.keeps=['whistle'];p.waypoint={track:'steamer',id:'augusta'}
 p.travel.deck={id:'augusta',x:0,y:7.5,z:-8.24,yaw:0}
 const saved=JSON.parse(JSON.stringify(lake.save())),v=saved.w.province
 saved.steamTracks={augusta:[[1,2,3]]};delete saved.galleyTracks
 delete v.galley
 v.steam={augusta:{drive:{pilot:p.id},lost:['captain','hand'],until:1234}}
 v.casualties={'steam.augusta.captain':123}
 const refit=new World(saved),after=refit.save(),line=after.w.province,who=after.people.pilot
 assert.equal(line.galley.augusta.until,1234)
 assert.deepEqual(line.galley.augusta.lost,['master','hand'])
 assert.equal(line.casualties['galley.augusta.master'],123)
 assert.deepEqual(after.galleyTracks.augusta,[[1,2,3]])
 assert.equal(who.justice.charge,'galley')
 assert.equal(who.waypoint.track,'galley');assert.deepEqual(who.keeps,['horn'])
 const {x,y,z}=who.travel.deck
 assert.ok(z>6&&free(x,z,y))
 assert.ok(!('steam' in line)&&!('steamTracks' in after))
 const again=new World(JSON.parse(JSON.stringify(after)))
 assert.deepEqual(again.people.pilot.travel.deck,who.travel.deck)
})
