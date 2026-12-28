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
// Somebody who only stands there.
const dummy=(game,p,ahead,more={})=>{const {x,z}=p.travel,e={id:++game.w.serial,x,z:z-ahead,y:game.atlas.height(x,z-ahead),hp:120,next:99,wind:0,...more};game.w.province.enemies.push(e);return e}
const wall=(p,ahead,y=p.travel.y)=>({id:900,kind:'wall',x:p.travel.x,z:p.travel.z-ahead,y,r:0,done:true})

test('a party keeps to its own fire until somebody comes near',()=>{
  const {game,p,tick,place,w}=party(false)
  place(camp.x-40,camp.z);tick(5)
  assert.equal(w.enemies.length,0)
  place(camp.x-24,camp.z);tick(1)
  assert.equal(w.enemies.length,camp.members.length)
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
    assert.equal(p.hp,defense==='still'?86:100,defense)
    if(partner)assert.equal(partner.hp,86)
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
