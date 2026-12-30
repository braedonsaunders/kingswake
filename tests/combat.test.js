import {carried} from '../shared/goods.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {World} from '../server/world.js'
import {tools} from '../shared/rules.js'
import {arc,bowVelocity,campObstacle,campPoint,costs,fighters} from '../shared/combat.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {stride} from '../shared/lakeside.js'
import {dodgeStep} from '../src/combat.js'
import {makeHands,makeTool} from '../src/hands.js'
import {makePerson} from '../src/people.js'
import {guns,rounds,loadTime,pellets} from '../shared/arms.js'

// The level ground beside the camp near Ash, with the trees down. Nobody is
// at the fire unless a test asks for them.
const camp=byRoad.get('road-ash'),field={x:camp.x-6,z:camp.z+9}
function party(quiet=true){
  const events=[],game=new World(null,e=>events.push(structuredClone(e)))
  const p=game.add('crew','Kestrel'),w=game.w.province
  p.tool='sword'
  for(const n of nearbyGrove(game.atlas.source,camp.x,camp.z,40))w.felled[n.id]=-1
  w.encounters[camp.id].spawned=w.encounters[camp.id].looted=w.encounters[camp.id].cleared=quiet
  const tick=n=>{for(let i=0;i<n;i++)game.tick()}
  const move=(move,data={})=>game.action(p,{type:'combat',move,...data})
  const attack=(who=p)=>game.action(who,{type:'expedition',op:'attack'})
  const place=(x,z,who=p)=>{who.travel={x,z,y:game.atlas.height(x,z),yaw:0,pitch:0,steps:0};who.district='';return who.travel}
  place(field.x,field.z)
  return {events,game,p,tick,move,attack,place,w}
}
function opponent(kind='bandit',meters=1.9){
  const setup=party(),{w,game,p}=setup,{x,y,z}=p.travel
  Object.assign(w.encounters[camp.id],{cleared:false,looted:false})
  const e={id:++game.w.serial,hp:120,kind,wild:true,index:0,group:camp.id,x,z:z-meters,y:game.atlas.height(x,z-meters),
    angle:Math.PI,walk:0,next:0,wind:0,beat:0,target:p.id,alert:3}
  assert.ok(Math.abs(e.y-y)<.2)
  w.enemies.push(e)
  return {...setup,e}
}
const ticksOf=s=>Math.ceil(s*10-1e-6)
// Somebody who only stands there.
const dummy=(game,p,ahead,more={})=>{const {x,z}=p.travel,e={id:++game.w.serial,x,z:z-ahead,y:game.atlas.height(x,z-ahead),hp:120,next:99,wind:0,...more};game.w.province.enemies.push(e);return e}
const wall=(p,ahead,y=p.travel.y)=>({id:900,kind:'wall',x:p.travel.x,z:p.travel.z-ahead,y,r:0,done:true})

test('a party keeps to its own fire until somebody comes near',()=>{
  const {game,p,tick,place,w}=party(false)
  place(camp.x-120,camp.z);tick(5)
  assert.equal(w.enemies.length,0)
  place(camp.x-91,camp.z);tick(1)
  assert.equal(w.enemies.length,camp.members.length)
  assert.ok(w.enemies.every(e=>Math.hypot(e.x-p.travel.x,e.z-p.travel.z)>75))
  place(camp.x-24,camp.z)
  const seen=w.enemies.map(e=>[e.x,e.z])
  for(let i=0;i<550;i++){
    tick(1)
    for(const e of w.enemies){
      assert.ok(e.wild&&!e.target&&Math.hypot(e.x-camp.x,e.z-camp.z)<9)
      assert.ok(e.y>0&&Math.abs(e.y-game.atlas.height(e.x,e.z))<.001)
    }
  }
  assert.ok(w.enemies.some((e,i)=>Math.hypot(e.x-seen[i][0],e.z-seen[i][1])>.5),'they walk about')
  assert.equal(p.hp,100)
})
test('the light of a hall breaks pursuit and cancels even the final frame of a committed attack',()=>{
  const {tick,e,p,w}=opponent(),{x,y,z}=p.travel
  tick(1);assert.ok(e.wind)
  w.builds.push({id:900,kind:'cottage',x:x+4,z:z+6.4,y,r:0,done:true})
  tick(20)
  assert.equal(p.hp,100);assert.equal(e.wind,0);assert.equal(e.target,0)
})
test('camp clear, morale break and a single shared cache persist across crew changes',()=>{
  const {game,p,place,tick,attack,w}=party(false)
  place(camp.x+5,camp.z);tick(1)
  assert.equal(w.enemies.length,camp.members.length)
  assert.ok(w.enemies.every(e=>e.wild&&!campObstacle(w,e,game.atlas)))
  const captain=w.enemies.find(e=>e.kind==='captain')
  // Fight the last sliver of the captain's health in open ground.
  captain.hp=1;Object.assign(captain,{x:p.travel.x,z:p.travel.z-1.3,y:p.travel.y})
  attack();tick(2)
  assert.ok(captain.hp<=0)
  assert.ok(w.enemies.every(e=>e.stun>game.w.time))
  assert.equal(p.skills.fighting,1)
  for(const e of w.enemies)game.marches.strike(e,p.travel,e.hp)
  tick(1)
  assert.equal(w.encounters[camp.id].cleared,true)
  assert.ok(!w.encounters[camp.id].looted)
  const other=game.add('two','Kite')
  place(camp.x,camp.z);place(camp.x,camp.z,other)
  const before={...carried(p)}
  tick(30)
  for(const [key,value] of Object.entries(camp.reward))assert.equal(carried(p)[key],before[key]+value+(key==='gold'?6+3*camp.rank:0))
  const copy=new World(structuredClone(game.save()))
  copy.add('two','Kite');copy.tick()
  assert.equal(copy.w.province.enemies.length,0)
  assert.deepEqual(carried(copy.people.crew),carried(p))
  assert.ok(copy.w.province.encounters[camp.id].looted)
})
test('camp canvas gives cover, a hall built over an outpost takes its place',()=>{
  const {game,w,tick,place}=party(false),t=game.atlas
  const floor=t.height(camp.x,camp.z)
  const cloth={...campPoint(camp,0,-1),y:floor+1}
  assert.ok(campObstacle(w,cloth,t,true))
  assert.ok(!campObstacle(w,{...cloth,y:floor+4},t,true))
  assert.ok(!campObstacle(w,{...cloth,y:floor-4},t))
  const fire={...campPoint(camp,.45,.84),y:floor+1}
  assert.ok(campObstacle(w,fire,t))
  assert.ok(!campObstacle(w,fire,t,true))
  place(camp.x+5,camp.z);tick(1)
  assert.ok(w.enemies.length>0)
  w.builds.push({id:900,x:camp.x,y:floor,z:camp.z,r:0,kind:'cottage',done:true})
  tick(2)
  assert.equal(w.enemies.length,0)
  assert.ok(w.encounters[camp.id].retired&&!w.encounters[camp.id].looted)
  assert.ok(!campObstacle(w,cloth,t))
})
test('a parry gives a counter window, holding and facing away are different',()=>{
  const {tick,p,e,game,events,attack}=opponent()
  tick(6);p.guard=true;tick(2)
  assert.ok(events.some(m=>m.kind==='parry'))
  assert.ok(e.open>game.w.time)
  p.guard=false
  attack();tick(2)
  assert.equal(e.hp,73)
  assert.ok(events.some(m=>m.kind==='counter'))
  tick(2);attack();tick(2)
  assert.equal(e.hp,44)
  assert.equal(events.filter(m=>m.kind==='counter').length,1)
  const b=opponent();b.p.guard=true;b.tick(8)
  assert.equal(b.p.stamina,100-costs.block)
  assert.equal(b.p.hp,100)
  assert.ok(!b.e.open)
  const c=opponent();c.tick(6);c.p.guard=true;c.p.travel.yaw=Math.PI;c.tick(2)
  assert.equal(c.p.hp,100-fighters.bandit.damage)
})
test('heavy overheads chip through an early guard, a timed block interrupts and rewards Riposte',()=>{
  const a=opponent('captain')
  a.p.guard=true;a.tick(14)
  assert.equal(a.p.hp,88)
  const b=opponent('captain')
  b.p.perks.guard=true
  b.tick(11);b.p.guard=true;b.tick(3)
  assert.equal(b.p.hp,100)
  assert.equal(b.e.hp,96)
  assert.ok(b.e.stun>b.game.w.time)
  assert.ok(b.e.pushZ<0)
})
test('the knife follows a close cut, parry interrupts it and retreat beats its reach',()=>{
  for(const answer of ['stay','parry','back']){
    const {e,p,tick,events}=opponent()
    tick(6)
    if(answer==='parry')p.guard=true
    tick(7)
    if(answer==='parry'){
      assert.ok(!e.wind&&e.move==='cut')
      assert.equal(p.hp,100)
      continue
    }
    assert.equal(p.hp,87)
    assert.equal(e.move,'knife')
    assert.ok(e.wind)
    if(answer==='back')p.travel.z+=1.5
    tick(7)
    assert.equal(p.hp,answer==='stay'?79:87)
    assert.ok(events.some(m=>answer==='stay'?m.move==='knife':m.kind==='miss'))
  }
})
test('bowmen commit to a firing line, arrows can be sidestepped, guarded or intercepted in flight',()=>{
  for(const defense of ['still','parry','cover','sidestep','ally']){
    const {game,events,p,e,tick,w,place}=opponent('archer',6),{combat}=game.marches
    tick(11)
    assert.equal(e.move,'arrow')
    assert.ok(e.wind>game.w.time)
    if(defense==='sidestep')p.travel.x+=1.3
    tick(4);assert.equal(combat.shots.length,1)
    assert.equal(p.hp,100)
    if(defense==='parry')p.guard=true
    if(defense==='cover')w.builds.push(wall(p,1.4,p.travel.y-.7))
    let partner
    if(defense==='ally'){
      partner=game.add('crew2','Quill')
      place(p.travel.x,p.travel.z-1.5,partner)
    }
    tick(6)
    // This one dips the heads in hemlock, which costs a little more from then on.
    const near=(hp,n)=>assert.ok(hp<=n&&hp>n-.5,defense+' '+hp)
    near(p.hp,defense==='still'?86:100);assert.equal(!!p.ills?.poison,defense==='still')
    if(partner){near(partner.hp,86);assert.ok(partner.ills.poison)}
    if(defense==='parry')assert.ok(events.some(m=>m.kind==='parry'))
    if(defense==='cover')assert.ok(events.some(m=>m.kind==='stick'&&m.ground))
  }
})
test('a committed cut can be sidestepped and is never transferred to a new target',()=>{
  const {game,tick,p,e,place,events,attack}=opponent('captain')
  tick(10)
  const r=game.add('crew2','Quill')
  place(p.travel.x,p.travel.z,r);r.tool='sword'
  attack(r)
  place(e.x+1.5,e.z);tick(2)
  assert.equal(e.hp,91)
  assert.equal(e.target,p.id)
  tick(2)
  assert.equal(r.hp,100);assert.equal(p.hp,100)
  assert.ok(events.some(m=>m.kind==='miss'))
})
test('a returning player gets a fresh windup before an enemy can hurt them',()=>{
  const {game,tick,p,e}=opponent()
  tick(6);assert.ok(e.wind>game.w.time)
  game.remove(p)
  const back=game.add('crew','Kestrel')
  assert.equal(e.wind,0)
  assert.equal(e.target,0)
  tick(9);assert.equal(back.hp,100)
  assert.ok(e.wind>game.w.time)
  const saved=new World(structuredClone(game.save()))
  const restored=saved.add('crew','Kestrel')
  for(let i=0;i<10;i++)saved.tick()
  assert.equal(restored.hp,100)
  assert.ok(saved.w.province.enemies[0].wind>saved.w.time)
})
test('buckler requires training and guard, costs stamina, interrupts a windup and cannot be spammed',()=>{
  const {p,tick,move,e,game,events}=opponent('captain'),from=e.z
  tick(1)
  move('bash');p.guard=true;move('bash')
  assert.equal(p.stamina,100)
  p.skills.fighting=2;move('bash');move('bash')
  assert.equal(p.stamina,100-costs.bash)
  assert.equal(e.hp,120)
  tick(2)
  assert.equal(e.hp,106);assert.ok(e.open>game.w.time&&!e.wind)
  tick(5);move('bash')
  assert.equal(events.filter(m=>m.kind==='bash').length,1)
  assert.ok(e.z<from-.3)
})
test('dodge has one short evasion window, recovers with rest, invalid vectors and swimmers cannot dodge',()=>{
  const {p,move,tick,events}=opponent()
  for(const right of [null,NaN,Infinity,'0',{},3])move('dodge',{right,fwd:0})
  p.travel.swim=true;move('dodge',{fwd:0,right:1});p.travel.swim=false
  assert.equal(p.stamina,100)
  tick(6);move('dodge',{fwd:1,right:1});move('dodge',{fwd:0,right:-1})
  tick(2);assert.ok(events.some(m=>m.kind==='evade'));assert.equal(p.hp,100)
  const dodges=events.filter(m=>m.kind==='dodge')
  assert.equal(dodges.length,1)
  assert.ok(Math.abs(Math.hypot(dodges[0].x,dodges[0].z)-1)<1e-6)
  assert.equal(p.stamina,100-costs.dodge)
  tick(28);assert.equal(p.stamina,100)
  assert.ok(p.hp<100)
  p.stamina=5;move('dodge',{right:0,fwd:0});assert.equal(p.stamina,5)
})
test('dodge movement obeys normal collision, including a diagonal step into a wall',()=>{
  for(const blocked of [false,true]){
    const {p,w,game}=party(),q=p.travel,{x,z}=q
    if(blocked)w.builds.push(wall(p,1.3))
    const state={mode:'play',clock:0,dodge:{time:0,x:.6,z:-.8}}
    for(let i=0;i<30;i++){
      stride(game.atlas,q,...dodgeStep(state,0,0),1/60,w);state.clock+=1/60
    }
    assert.ok(q.x>x+1)
    assert.ok(blocked?q.z>z-1:q.z<z-1.5)
  }
})
test('disconnection removes pending cuts and focus, guard and transient combat state',()=>{
  const {p,game,tick,attack}=party(),e=dummy(game,p,1.9),{combat}=game.marches
  p.guard=true;attack()
  assert.equal(combat.cuts.length,1)
  game.remove(p);game.add('crew','Kestrel')
  tick(3);assert.equal(e.hp,120)
  p.tool='bow';p.aim=true;p.gear.bow=true;tick(8)
  attack()
  assert.ok(combat.shots.length)
  game.remove(p)
  assert.ok(!combat.stances.has(p.id))
  const back=game.add('crew','Kestrel')
  assert.ok(!back.guard&&!back.aim)
  assert.equal(combat.shots.length,0)
})
test('shield fronts turn aside the first two cuts, the third breaks and cleaves after training',()=>{
  const {game,p,tick,attack}=party()
  p.skills.fighting=3
  const target=dummy(game,p,1.5,{angle:Math.PI,guard:true}),flank=dummy(game,p,1.5,{angle:Math.PI,guard:true,x:p.travel.x+1})
  for(let i=0;i<3;i++){
    attack();tick(4)
    assert.equal(target.hp,i<2?120:81)
    assert.equal(flank.hp,i<2?120:81)
  }
})
test('bow shots have travel time, elevation and drop, cover blocks hits and nearest bodies intercept',()=>{
  const v=bowVelocity(0,0),origin={x:0,y:1.61,z:0}
  assert.ok(Math.abs(arc(origin,v,14/-v.z).y-origin.y)<.01)
  assert.ok(arc(origin,v,30/-v.z).y<.35)
  for(const [pitch,cover,damage] of [[-.06,false,21],[.44,false,0],[-.06,true,0]]){
    const {game,p,tick,w,attack}=party()
    p.tool='bow';p.gear.bow=true;p.travel.pitch=pitch
    // On the wall, so to say: the ground beyond is not as level as all that.
    const far=dummy(game,p,14),near=dummy(game,p,9)
    if(cover)w.builds.push(wall(p,4))
    attack();tick(1)
    assert.equal(near.hp,120)
    tick(6)
    assert.equal(near.hp,120-damage);assert.equal(far.hp,120)
  }
})
test('only a focused shot with sufficient training can pierce a captain helmet',()=>{
  for(const rank of [0,6]){
    const {game,p,tick,attack}=party(),q=p.travel
    p.skills.fighting=rank
    p.tool='bow';p.gear.bow=true;p.aim=true
    const e=dummy(game,p,5,{kind:'captain'})
    tick(8)
    q.pitch=Math.atan2(e.y-q.y-.04,q.z-e.z)
    attack();tick(2)
    assert.equal(e.hp,rank===6?62:85)
  }
})
test('attack poses raise and extend the weapon, with real contact on the long grip',()=>{
  for(const [kind,move] of [['raider','cut'],['captain','crush'],['vanguard','crush'],['bandit','knife']]){
    const {group,update}=makePerson(kind)
    const grip=s=>group.getObjectByName('hand'+s).localToWorld(new Vector3(0,-.07,0))
    // Right-handed, all of them. The knife is in the other one.
    const hand=move==='knife'?-1:1
    update(1,0,0,false,{bashAt:-5})
    const idle=grip(hand)
    const actor={move,wind:2,duration:.8}
    update(1.64,0,0,false,actor)
    const raised=grip(hand)
    if(move!=='knife')assert.ok(raised.y>idle.y+.34,kind)
    if(kind==='captain')assert.ok(grip(-1).distanceTo(raised)<.14)
    update(1.98,0,0,false,actor)
    const impact=grip(hand)
    assert.ok(impact.z<raised.z-.35,kind)
    assert.ok(impact.z<-.68,kind)
    update(2.8,0,0,false,{...actor,wind:0,swung:2})
    assert.ok(grip(hand).distanceTo(idle)<.09,kind)
  }
})
test('a companion keeps both grips through the crank turn and the sliding spade stroke',()=>{
  const {group,update}=makePerson('player')
  const glove=group.getObjectByName('hand-1')
  let time=0
  for(const tool of ['drill','shovel'])for(const pitch of [-1.1,-.5,0,.6]){
    for(let i=0;i<12;i++){
      update(time+=.05,.6,1-i/12,false,{tool,pitch})
      const local=group.getObjectByName(tool).worldToLocal(glove.localToWorld(new Vector3(0,-.07,0)))
      if(tool==='drill')assert.ok(local.distanceTo(new Vector3(.12,0,-.175))<.006)
      else{
        assert.ok(Math.hypot(local.x,local.y)<.006)
        assert.ok(local.z>=-.241&&local.z<=-.129)
      }
    }
  }
})
test('all first-person tools, equipment and character rigs articulate with finite geometry',()=>{
  const hands=makeHands()
  const game={p:{gear:{steel:true,coat:true},skills:{fighting:3},guard:true},day:.3,gold:.5,aim:true}
  for(const kind of tools){
    const model=makeTool(kind)
    assert.ok(new Box3().setFromObject(model).getSize(new Vector3()).length()>1)
    for(let i=0;i<30;i++)hands.update(1/45,i/45,kind,i/30,.7,1.7,game)
    hands.scene.updateMatrixWorld(true)
    hands.scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  for(const kind of new Set([...Object.keys(fighters),'player','guard','raider','merchant','smith','settler'])){
    const {group,update}=makePerson(kind)
    for(const tool of tools)update(1,.8,.32,true,{...game.p,tool,move:'arrow',aim:true,wind:1.45},1)
    group.updateMatrixWorld(true)
    group.traverseVisible(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
})

test('the road companies field nine fighting styles and take turns winding up',()=>{
 const {tick,p,e,w,game}=opponent('duelist')
 const kinds=new Set([...byRoad.values()].flatMap(c=>c.members))
 assert.deepEqual(kinds,new Set(Object.keys(fighters)))
 const other={...e,id:++game.w.serial,index:1,kind:'mauler',x:e.x+.88}
 w.enemies.push(other)
 tick(1)
 assert.equal(e.move,'feint')
 assert.ok(e.wind>1&&!other.wind)
 p.guard=true;tick(14)
 assert.ok(p.hp===100&&p.stamina<100,'guarding at the feint only blocks')
 let second=false
 for(let i=0;i<55;i++){
  tick(1)
  assert.ok(!e.wind||!other.wind)
  if(other.wind)second=true
 }
 assert.ok(second)
})
test('an archer puts away the bow for a knife and a musketeer commits to a line',()=>{
 const archer=opponent('archer',1.6)
 archer.tick(1)
 assert.equal(archer.e.move,'knife')
 assert.equal(archer.e.close,true)
 const {e,tick,p,events}=opponent('musketeer',6)
 e.gun='musket'
 tick(1);assert.equal(e.move,'shot')
 tick(12);p.travel.x+=1.4;tick(4)
 assert.ok(events.some(m=>m.kind==='report'&&m.gun==='musket'))
 assert.equal(p.hp,100)
 assert.ok(e.gunReady>guns.musket.rest)
})
test('a heavy attack has a wind-up, costs stamina and breaks guard. A step cancels it',()=>{
 const {game,p,tick,move}=party(),q=dummy(game,p,2,{angle:Math.PI,guard:true})
 move('heavy');tick(4)
 assert.equal(p.stamina,100-costs.heavy)
 assert.equal(q.hp,120)
 tick(2);assert.equal(q.hp,72)
 tick(5);move('heavy');tick(1);move('dodge',{fwd:-1,right:0});tick(7)
 assert.equal(q.hp,72)
})
test('every gun is paid for round by round, counted by the server, and a ball stops in the first body',()=>{
 for(const [k,g] of Object.entries(guns)){
  const {game,p,tick,move,attack,events}=party()
  p.tool=k;Object.assign(p.goods,{shot:30,powder:30})
  move('reload');assert.ok(!p.reload,'nobody loads what they do not have')
  p.gear[k]=true
  attack()
  assert.equal(p.reload.k,k,'an empty gun is loaded by the trigger')
  const first=ticksOf(loadTime(k))
  tick(first-1)
  assert.equal(rounds(p,k),0);assert.equal(p.goods.shot,30)
  tick(2)
  assert.equal(rounds(p,k),g.each?1:g.holds);assert.equal(p.goods.powder,30-rounds(p,k))
  tick(ticksOf(g.reload)*g.holds+2)
  assert.equal(rounds(p,k),g.holds);assert.equal(p.goods.shot,30-g.holds);assert.ok(!p.reload)
  move('reload');assert.ok(!p.reload,'a full gun is full')
  const a=dummy(game,p,1.65),b=dummy(game,p,3.6)
  p.aim=true;tick(8);const n=events.length
  attack();attack();tick(1)
  const shots=events.slice(n).filter(m=>m.kind==='report')
  assert.equal(shots.length,1,'the next shot has to wait')
  assert.equal(shots[0].far.length,g.pellets);assert.equal(shots[0].what,'b'.repeat(g.pellets))
  assert.equal(rounds(p,k),g.holds-1)
  assert.ok(a.hp<=120-g.damage*.9,k);assert.equal(b.hp,120)
 }
})
test('no gun takes longer than two and a half seconds, and the lever rifle fires in the middle of loading',()=>{
 for(const k in guns)assert.ok(loadTime(k)<=2.5,k)
 const {p,tick,move,attack,events}=party()
 p.tool='repeater';p.gear.repeater=true;Object.assign(p.goods,{shot:9,powder:9})
 move('reload');tick(ticksOf(loadTime('repeater')+guns.repeater.reload*2)+1)
 const had=rounds(p);assert.ok(had>=2&&had<10&&p.reload,'it goes on by itself')
 attack();tick(1)
 assert.equal(rounds(p),had-1);assert.equal(p.reload.k,p.tool);assert.equal(p.goods.shot,9-had)
 assert.equal(events.filter(m=>m.kind==='report').length,1)
 tick(20);assert.ok(rounds(p)>had-1,'and resumes by itself')
 tick(120)
 assert.equal(rounds(p),had-1+9-had);assert.equal(p.goods.shot,0);assert.ok(!p.reload)
})
test('walking, running, jumping and dodging go on while a gun is loaded',()=>{
 for(const k in guns){
  const {game,p,tick,move}=party(),q=p.travel
  p.tool=k;p.gear[k]=true;Object.assign(p.goods,{shot:12,powder:12})
  const from={...q};move('reload')
  for(let i=0;i<8;i++){
   game.action(p,{type:'expedition',op:'move',x:q.x+.2,z:q.z,y:q.y,yaw:0,pitch:0,tool:k,...i===2?{jump:true}:{}})
   tick(1)
  }
  assert.ok(q.x>from.x+1.2,k);assert.equal(p.reload?.k||(rounds(p,k)&&k),k)
  move('dodge',{fwd:-1,right:0});tick(1)
  assert.ok(p.reload||rounds(p,k),k+' is still being loaded after a step aside')
 }
})
test('the same number gives the same shot, tighter down the sights than from the hip',()=>{
 for(const [k,g] of Object.entries(guns)){
  assert.deepEqual(pellets(k,77,{steady:true}),pellets(k,77,{steady:true}))
  assert.equal(pellets(k,5).length,g.pellets)
  let hip=0,sights=0
  for(let i=0;i<400;i++){
   for(const [x,y] of pellets(k,i*7919)){assert.ok(Math.hypot(x,y)<=g.wide*1.16);hip+=Math.hypot(x,y)}
   for(const [x,y] of pellets(k,i*7919,{steady:true})){assert.ok(Math.hypot(x,y)<=g.true*1.16);sights+=Math.hypot(x,y)}
  }
  assert.ok(sights<hip*.8,k)
 }
})
test('a ball in the head counts for more',()=>{
 const hit=pitch=>{
  const {game,p,tick,attack,events}=party(),e=dummy(game,p,6)
  p.tool='repeater';p.gear.repeater=true;p.loaded={repeater:10};p.aim=true;tick(8)
  const at=e.y+pitch-p.travel.y-1.61;p.travel.pitch=Math.atan2(at,6)
  attack();tick(1)
  return {lost:120-e.hp,...events.find(m=>m.kind==='pierce')}
 }
 const head=hit(1.68),chest=hit(1.2)
 assert.ok(head.head&&!chest.head);assert.ok(head.lost>chest.lost*1.4)
})
test('guns from an old save still work, loaded or not, and odd counts are put right',()=>{
 const {game,p}=party()
 Object.assign(p.gear,{musket:true,rifle:true,pistol:true,scatter:true})
 p.loaded={rifle:true,musket:false,pistol:true,scatter:true};p.tool='rifle'
 const again=new World(JSON.parse(JSON.stringify(game.save()))),q=again.add('crew','Kestrel')
 assert.deepEqual(['musket','rifle','pistol','scatter','repeater'].map(k=>rounds(q,k)),[0,1,6,2,0])
 for(const [n,want] of [[-3,0],['x',0],[99,6],[2.7,2],[null,0],[undefined,0]])assert.equal(rounds({loaded:{pistol:n}},'pistol'),want)
 assert.equal(rounds({},'musket'),0);assert.equal(rounds({loaded:{musket:true}},'constructor'),0)
 const at={x:p.travel.x,z:p.travel.z}
 q.travel={...at,y:again.atlas.height(at.x,at.z),yaw:0,pitch:0,steps:0};q.district=''
 again.action(q,{type:'expedition',op:'attack'});again.tick()
 assert.equal(q.loaded.rifle,0)
})
test('switching weapons, losing a charge and leaving during a reload do not spend or create ammunition',()=>{
 const {game,p,tick,move}=party()
 p.tool='rifle';p.gear.rifle=true
 Object.assign(p.goods,{shot:1,powder:1})
 move('reload');tick(4);p.tool='sword';tick(60)
 assert.equal(p.goods.shot,1);assert.ok(!rounds(p,'rifle')&&!p.reload)
 p.tool='rifle';move('reload');tick(9);p.goods.shot=0;tick(12)
 assert.equal(p.goods.powder,1);assert.ok(!rounds(p,'rifle'))
 p.goods.shot=1;move('reload');tick(9);game.remove(p);tick(30)
 assert.ok(!rounds(p,'rifle')&&!p.reload);assert.equal(p.goods.shot,1)
})
test('shot cannot pass a finished wall and a fitted bayonet works without ammunition',()=>{
 const {game,p,tick,move,attack,w}=party()
 const q=dummy(game,p,2.45)
 p.gear.musket=true;p.loaded={musket:true};p.tool='musket'
 w.builds.push(wall(p,1.2))
 attack();tick(5)
 assert.equal(q.hp,120);assert.equal(p.loaded.musket,0)
 w.builds.length=0;move('bayonet');tick(4)
 assert.equal(q.hp,120)
 p.gear.bayonet=true;move('bayonet');tick(4)
 assert.equal(q.hp,93)
})
test('sparring needs consent, uses facing, parries and counters, and stops when either friend goes away',()=>{
 const {game,p,tick,place,move,attack,events}=party()
 const q=game.add('friend','Gull')
 place(p.travel.x,p.travel.z-1.87,q);q.tool='sword';q.travel.yaw=Math.PI
 tick(1);move('spar',{id:q.id})
 assert.ok(q.challenge&&!q.spar&&!p.spar)
 attack();tick(7);assert.equal(q.hp,100)
 game.action(q,{type:'combat',move:'spar',id:p.id})
 assert.equal(p.spar,q.id)
 q.guard=true;attack();tick(3)
 assert.ok(p.stagger>game.w.time&&events.some(m=>m.kind==='parry'&&m.id===q.id))
 q.guard=false;attack(q);tick(5)
 assert.ok(events.some(m=>m.kind==='counter'&&m.id===q.id))
 assert.equal(p.hp,100)
 p.guard=true;p.travel.yaw=Math.PI
 attack(q);tick(4)
 assert.ok(events.some(m=>m.kind==='hurt'&&m.id===p.id))
 game.action(p,{type:'still',value:true});tick(1)
 assert.ok(!p.spar&&!q.spar);assert.equal(p.hp,100)
})

test('a lake saved before guns keeps its people and opens new balances at zero',()=>{
 const {game,p}=party()
 p.gold=137
 const old=JSON.parse(JSON.stringify(game.save()))
 for(const a of Object.values(old.people))for(const b of [a.goods,a.held,a.ship.goods]){
  for(const k of ['shot','powder','gunparts'])delete b[k]
 }
 const next=new World(old),again=next.add('crew','Kestrel')
 assert.equal(again.gold,p.gold)
 assert.equal(again.id,p.id)
 assert.equal(again.goods.powder,0)
 assert.equal(again.ship.goods.shot,0)
 assert.equal(again.held.gunparts,0)
 again.district='kiln'
 next.action(again,{type:'market',op:'buy',k:'powder',n:10})
 assert.equal(again.goods.powder+again.ship.goods.powder,10)
 assert.ok(again.gold<137)
})
test('a person reading while the other plays is not hit by the last frame of an attack',()=>{
 const {p,e,game,tick,place}=opponent()
 const peer=game.add('peer','Peer')
 place(e.x+48,e.z,peer)
 tick(6);assert.ok(e.wind)
 game.action(p,{type:'still',value:true});tick(35)
 assert.equal(p.hp,100)
 assert.equal(e.wind,0)
 game.action(p,{type:'still',value:false});tick(1)
 assert.equal(p.hp,100)
})
test('every fighting style can carry its own weapon from preparation through recovery',()=>{
 for(const [kind,f] of Object.entries(fighters)){
  const {group,update}=makePerson(kind)
  const e={kind,gun:f.gun,target:3,angle:0,aimY:1.4,aimX:0,aimZ:-5,x:0,z:0,y:0}
  for(const move of ['cut','shove','thrust','feint','crush','pair','return','knife',...(f.gun?['shot']:[])]){
   Object.assign(e,{move,wind:2,duration:1,close:kind==='archer'})
   for(let i=0;i<35;i++){
    const t=1+i/20
    if(i===20){e.wind=0;e.swung=2}
    update(t,0,0,false,e,t)
    group.updateMatrixWorld(true)
    if(f.gun&&move==='shot'&&i===15)assert.ok(group.getObjectByName(f.gun).visible)
    group.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),kind+' '+move))
   }
  }
 }
})

test('experienced opponents read a held guard before committing, never during a wind-up',()=>{
 for(const [kind,move] of [['duelist','feint'],['mauler','crush'],['outrider','shove']]){
  const {p,e,tick,w}=opponent(kind,1.7)
  p.guard=true
  e.beat=1;e.next=w.time+.9
  tick(10)
  assert.equal(e.move,move,kind)
  p.guard=false
  tick(2)
  assert.equal(e.move,move,kind)
 }
})

test('a feint costs breath, draws a guard and cannot land a second hit later',()=>{
  const {move,game,p,tick,e}=opponent('vanguard')
  e.next=game.w.time+5
  move('heavy');tick(2);move('feint')
  assert.ok(e.open>game.w.time)
  assert.equal(p.stamina,100-costs.heavy)
  assert.equal(p.chain,0)
  tick(2);move('attack',{side:-1});tick(3)
  assert.equal(p.cutSide,-1)
  assert.equal(e.hp,73)
  assert.equal(e.wound.part,'arm')
})
test('the same cut can lead with either edge in a crowd and follows a last turn',()=>{
  for(const side of [-1,1]){
    const {game,p,move,tick}=party()
    const foes=[-1,1].map(k=>dummy(game,p,1.74,{x:p.travel.x+k*.61}))
    p.travel.yaw=Math.PI
    move('attack',{side});p.travel.yaw=0;tick(2)
    assert.equal(foes[side>0?1:0].hp,91)
    assert.equal(foes[side>0?0:1].hp,120)
  }
})
test('a spent guard cracks and cannot parry, a clean parry answers in one tick',()=>{
  const a=opponent()
  a.tick(6);a.p.guard=true;a.p.stamina=3;a.tick(2)
  assert.ok(a.p.stagger>a.game.w.time&&!a.p.guard)
  assert.equal(a.p.stamina,0)
  assert.ok(a.events.some(m=>m.kind==='crack'))
  const b=opponent()
  b.tick(6);b.p.guard=true;b.tick(2)
  b.move('attack');b.tick(1)
  assert.equal(b.e.hp,73)
  assert.equal(b.p.replyAt,b.p.cutAt)
})

test('after interruptions and lost input or replies every equipped gun becomes ready again',async()=>{
 const {gunPlay}=await import('../src/gunPlay.js')
 let seed=17
 const roll=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n)
 for(const k in guns){
  const {p,tick,game}=party(),g={clock:10,mode:'play',p:{},w:{time:0}},queue=[]
  p.gear[k]=true;p.tool=k;p.loaded={[k]:0};Object.assign(p.goods,{shot:100,powder:100})
  let frame=0
  const wire=fn=>{if(roll(8))queue.push([frame+roll(3),fn])}
  const gun=gunPlay(g,{aim(){},send:(type,m)=>wire(()=>game.action(p,{type,...m}))})
  function step(noisy){
   frame++
   for(const [at,fn] of queue.splice(0))if(at<=frame)fn();else queue.push([at,fn])
   tick(1)
   const state=structuredClone({loaded:p.loaded,tool:p.tool,shot:p.shot,goods:p.goods,reload:p.reload,stagger:p.stagger})
   const receive=()=>Object.assign(g.p,state)
   if(noisy)wire(receive);else receive()
   g.w.time=game.w.time;g.clock+=.1;gun.update(.1)
  }
  for(let i=0;i<140;i++){
   const r=roll(17)
   p.tool=r===0?'hands':k
   if(r===1){p.stagger=game.w.time+.3;p.reload=null}
   g.mode=r===2?'dialog':'play';game.action(p,{type:'still',value:r===2})
   g.sprinting=r===3;p.travel.sprintUntil=g.sprinting?game.w.time+.3:0
   if(r===4&&g.p.tool===k)gun.trigger()
   step(true)
  }
  game.remove(p);game.add('crew','Kestrel')
  p.tool=k;g.mode='play';g.sprinting=false;g.aim=true
  p.stagger=p.travel.sprintUntil=0
  for(let i=0;i<Math.ceil(loadTime(k)*10)+5;i++)step(false)
  assert.ok(gun.left(),k)
  assert.ok(gun.trigger(),k)
 }
})

test('each firearm leaves a single body and inventory for each fatality, including buckshot',async()=>{
 const {tickCombat}=await import('../server/combat.js')
 const {leaveLoot}=await import('../server/loot.js')
 const {game,p,w,move,tick}=party()
 const d={port:game.atlas.ports[0],blocked:()=>false,ground:()=>p.travel.y}
 tick(1)
 for(const gun in guns)for(const kind of [...Object.keys(fighters),'raider','crew','guard','town','street']){
  game.w.time+=1
  const id=++game.w.serial,contact=['guard','town','street'].includes(kind),guard=kind==='guard'
  const t=dummy(game,p,2.4,{id:contact?-id:id,kind,hp:1,contact,angle:0})
  const actor=contact&&!guard?kind+'.west.'+id:t.id
  if(contact){
   const person=guard?{...t,maxHp:100,port:'west'}:{x:t.x,y:t.y,z:t.z,key:actor,as:'goodwife'}
   game.watch.contacts.set(t.id,{t:person,list:[person],d})
  }
  p.gear[gun]=true;p.tool=gun;p.aim=true;p.loaded={[gun]:true}
  p.travel.pitch=Math.atan2(t.y-p.travel.y,2.4)
  move('attack',{seed:123})
  tickCombat(game.marches)
  const bodies=()=>w.bodies?.filter(b=>b.actor===actor)||[]
  assert.equal(bodies().length,1,gun+' '+kind)
  const first=bodies()[0].id
  for(let i=0;i<2;i++)assert.equal(leaveLoot(game,{...t,id:actor}).id,first)
  assert.equal(bodies().length,1)
  assert.equal(w.loot.filter(b=>b.id===first).length,1)
  w.enemies.splice(w.enemies.indexOf(t),1)
 }
})

test('buckshot does not create extra casualties out of walkers culled from the scene',async()=>{
 const {tickCombat}=await import('../server/combat.js')
 const {joints}=await import('../src/shotView.js')
 const {game,p,w,move,tick}=party()
 p.tool='scatter';p.gear.scatter=true;p.loaded={scatter:true};p.aim=true
 tick(4)
 const {x,y,z}=p.travel
 const who=makePerson('settler','goodwife')
 who.group.position.set(x,y,z-6)
 who.group.updateMatrixWorld(true)
 for(const i of [-1,0,1]){
  const t=dummy(game,p,i?5.2:6,{x:x+i*.49,y,id:-100+i,hp:1,contact:true})
  const person={x:t.x,y,z:t.z,key:'street.west.'+(i+1),as:'goodwife'}
  game.watch.contacts.set(t.id,{t:person,list:[person]})
 }
 const row=joints(who.group.matrixWorld,who.bones,false,'street.west.1')
 const sight={eye:{x,y:y+1.67,z},yaw:0,pitch:0,time:game.w.time,poses:[row]}
 move('attack',{seed:5,sight})
 tickCombat(game.marches)
 assert.deepEqual(w.bodies?.map(b=>b.actor),['street.west.1'])
})

test('a rifle finds the plane where it was seen, and the pilot in it',async()=>{
 const {tickCombat}=await import('../server/combat.js'),{flightOf,flightAt}=await import('../shared/flights.js')
 const {game,p,w,move,tick}=party(),f=flightOf.get('air-west')
 p.tool='rifle';p.gear.rifle=true;p.loaded={rifle:true};p.aim=true
 tick(4)
 const shoot=(dy,dz,back)=>{
  const time=game.w.time-back,o=flightAt(game.atlas,f,time,w.flights,{}),s=Math.sin(o.yaw),c=Math.cos(o.yaw)
  const to={x:o.x-s*dz,y:o.y+dy,z:o.z+c*dz},eye={x:o.x+c*24,y:2+1.67,z:o.z+s*24}
  Object.assign(p.travel,{x:eye.x,y:eye.y-1.67,z:eye.z})
  const dx=to.x-eye.x,dy2=to.y-eye.y,dz2=to.z-eye.z,d=Math.hypot(dx,dz2)
  p.travel.yaw=Math.atan2(dx,-dz2);p.travel.pitch=Math.atan2(dy2,d);p.loaded={rifle:true};delete p.next
  move('attack',{seed:5,sight:{eye,yaw:p.travel.yaw,pitch:p.travel.pitch,time,poses:[]}})
  tickCombat(game.marches)
 }
 shoot(1.9,2.6,.1)
 const b=w.flights?.['air-west'];assert.ok(b&&b.hp<150&&b.hp>0,'hull '+JSON.stringify(w.flights))
 tick(40)
 shoot(2.55,1.58,.1)
 assert.equal(b.hp,0);assert.ok(b.down)
})

test('an exhausted fighter at the vault can step back for breath until a friend joins',()=>{
 for(const pair of [false,true]){
  const {game,p,e,tick,place}=opponent()
  e.squad='vault'
  p.skills.fighting=8
  if(pair)place(field.x+5,field.z,game.add('friend','Friend'))
  tick(1)
  assert.ok(e.wind)
  p.stamina=12
  tick(ticksOf(e.wind-game.w.time))
  const gap=game.marches.combat.stances.get(p.id).pause-game.w.time
  assert.ok(pair?gap<.4:gap>1.8,String(gap))
 }
})
