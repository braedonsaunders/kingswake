import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {World} from '../server/world.js'
import {tools} from '../shared/rules.js'
import {arc,bowVelocity,campObstacle,campPoint,costs,encounters,shelter} from '../shared/combat.js'
import {walk} from '../src/motion.js'
import {makeHands,makeTool} from '../src/hands.js'
import {makePerson} from '../src/people.js'

function party(){
  const events=[],game=new World(null,e=>events.push(structuredClone(e)))
  const p=game.add('crew','Kestrel')
  p.tool='sword'
  const tick=n=>{for(let i=0;i<n;i++)game.tick()}
  const move=(move,data={})=>game.action(p,{type:'combat',move,...data})
  const place=(x,z)=>Object.assign(p,{x,z,y:game.t.height(x,z)})
  return {events,game,p,tick,move,place,w:game.w}
}
function opponent(kind='bandit',meters=1.9){
  const setup=party()
  const {w,game,p,place}=setup
  place(30.5,36)
  const x=p.x,z=p.z-meters
  w.guild='glass'
  w.encounters.alder.spawned=true
  const e={id:++w.serial,hp:120,kind,wild:true,index:0,group:'alder',x,z,y:game.t.height(x,z),
    angle:Math.PI,walk:0,next:0,wind:0,beat:0,target:p.id,alert:3}
  w.enemies.push(e)
  return {...setup,e}
}
function raid(){
  const setup=party(),{game,w}=setup
  const e={id:++w.serial,x:0,y:game.t.height(0,32),z:32,hp:80,raid:true,next:0,wind:0}
  w.enemies.push(e);w.raid=true
  return {...setup,e}
}
test('only visitors to wild country wake the patrols, both patrols move and avoid settlements',()=>{
  for(const c of encounters.filter(c=>c.route)){
    const {game,p,tick,place,w}=party()
    place(c.x,c.z);tick(20)
    assert.equal(w.enemies.length,0)
    game.rescue(p);w.guild='glass';tick(60)
    assert.equal(w.enemies.length,0)
    place(c.x,c.z);tick(1)
    assert.equal(w.enemies.length,c.members.length)
    game.rescue(p)
    const reached=new Set()
    for(let i=0;i<550;i++){
      tick(1);reached.add(w.encounters[c.id].leg)
      for(const e of w.enemies){
        assert.ok(e.wild&&!e.target&&!shelter(w,e))
        assert.ok(e.y>0&&Math.abs(e.y-game.t.height(e.x,e.z))<.001)
      }
    }
    assert.equal(reached.size,c.route.length)
    assert.equal(p.hp,100)
  }
})
test('shelter breaks pursuit and cancels even the final frame of a committed attack',()=>{
  const {tick,e,p,place}=opponent()
  tick(1);assert.ok(e.wind)
  place(19,30);tick(20)
  assert.equal(p.hp,100);assert.equal(e.wind,0);assert.equal(e.target,0)
})
test('camp clear, morale break and a single shared cache persist across crew changes',()=>{
  for(const c of encounters.filter(c=>c.reward)){
    const {game,p,place,tick,w}=party()
    place(c.x+3,c.z);tick(1)
    assert.equal(w.enemies.length,c.members.length)
    assert.ok(w.enemies.every(e=>e.wild&&!campObstacle(w,e)))
    const captain=w.enemies.find(e=>e.kind==='captain')
    assert.ok(captain)
    // Fight the last sliver of the captain's health in open ground.
    captain.hp=1;Object.assign(captain,{x:p.x,z:p.z-1.3,y:p.y})
    p.yaw=0
    game.action(p,{type:'attack'});tick(2)
    assert.ok(captain.hp<=0)
    assert.ok(w.enemies.every(e=>e.stun>w.time))
    assert.equal(p.skills.fighting,1)
    for(const e of w.enemies)game.strike(e,p,e.hp)
    tick(1)
    assert.equal(w.encounters[c.id].cleared,true)
    assert.ok(!w.encounters[c.id].looted)
    const other=game.add('two','Kite')
    place(c.x,c.z);Object.assign(other,{x:c.x,z:c.z,y:p.y})
    const before={...w.stock}
    tick(3)
    for(const [key,value] of Object.entries(c.reward))assert.equal(w.stock[key],before[key]+value)
    const copy=new World(structuredClone(game.save()))
    copy.add('two','Kite');copy.tick()
    assert.equal(copy.w.enemies.length,0)
    assert.deepEqual(copy.w.stock,w.stock)
    assert.ok(copy.w.encounters[c.id].looted)
  }
})
test('the campaign raid ends while a camp is alive',()=>{
  const {game,w,p,e,tick,place}=raid()
  place(-26,50);tick(1)
  assert.ok(w.enemies.some(e=>e.wild))
  game.strike(e,p,80);tick(1)
  assert.ok(w.secured&&!w.raid)
  assert.ok(w.enemies.length>0)
})
test('camp canvas gives cover, existing halls take precedence over outposts on an old save',()=>{
  const {game,w,tick,place}=party(),camp=encounters[0]
  const floor=game.t.height(camp.x,camp.z)
  const cloth={...campPoint(camp,0,-1),y:floor+1}
  assert.ok(campObstacle(w,cloth,game.t,true))
  assert.ok(!campObstacle(w,{...cloth,y:floor+4},game.t,true))
  assert.ok(!campObstacle(w,{...cloth,y:floor-4},game.t))
  const fire={...campPoint(camp,.45,.84),y:floor+1}
  assert.ok(campObstacle(w,fire,game.t))
  assert.ok(!campObstacle(w,fire,game.t,true))
  place(camp.x+4,camp.z);tick(1)
  assert.ok(w.enemies.length>0)
  w.builds.push({id:20,x:camp.x,y:floor,z:camp.z,r:0,kind:'cottage',done:true})
  tick(2)
  assert.equal(w.enemies.length,0)
  assert.ok(w.encounters.cinder.retired&&!w.encounters.cinder.looted)
  assert.ok(!campObstacle(w,cloth,game.t))
})
test('raid parry gives a counter window, holding and facing away are different',()=>{
  const {tick,p,e,w,game,events}=raid()
  tick(7);p.guard=true;tick(2)
  assert.ok(events.some(m=>m.kind==='parry'))
  assert.ok(e.open>w.time)
  p.guard=false
  game.action(p,{type:'attack'});tick(2)
  assert.equal(e.hp,33)
  assert.ok(events.some(m=>m.kind==='counter'))
  tick(2);game.action(p,{type:'attack'});tick(2)
  assert.equal(e.hp,4)
  assert.equal(events.filter(m=>m.kind==='counter').length,1)
  const b=raid();b.p.guard=true;b.tick(9)
  assert.equal(b.p.stamina,100-costs.block)
  assert.equal(b.p.hp,100)
  assert.ok(!b.e.open)
  const c=raid();c.tick(7);c.p.guard=true;c.p.yaw=Math.PI;c.tick(2)
  assert.equal(c.p.hp,88)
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
  assert.ok(b.e.stun>b.w.time)
  assert.ok(b.e.pushZ<0)
})
test('the knife follows a close cut, parry interrupts it and retreat beats its reach',()=>{
  for(const answer of ['stay','parry','back']){
    const {e,p,tick,events,place}=opponent()
    p.food=50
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
    if(answer==='back')place(p.x,p.z+1.5)
    tick(7)
    assert.equal(p.hp,answer==='stay'?79:87)
    assert.ok(events.some(m=>answer==='stay'?m.move==='knife':m.kind==='miss'))
  }
})
test('bowmen commit to a firing line, arrows can be sidestepped, guarded or intercepted in flight',()=>{
  for(const defense of ['still','parry','cover','sidestep','ally']){
    const {game,events,p,e,tick,w,place}=opponent('archer',6)
    p.food=50
    tick(11)
    assert.equal(e.move,'arrow')
    assert.ok(e.wind>w.time)
    if(defense==='sidestep')place(p.x+1.3,p.z)
    tick(4);assert.equal(game.combat.shots.length,1)
    assert.equal(p.hp,100)
    if(defense==='parry')p.guard=true
    if(defense==='cover')w.builds.push({kind:'wall',x:p.x,z:p.z-1.4,y:p.y-.7,r:0,done:true})
    let partner
    if(defense==='ally'){
      partner=game.add('crew2','Quill')
      Object.assign(partner,{x:p.x,z:p.z-1.5,y:p.y-.5,food:50})
    }
    tick(6)
    assert.equal(p.hp,defense==='still'?86:100)
    if(partner)assert.equal(partner.hp,86)
    if(defense==='parry')assert.ok(events.some(m=>m.kind==='parry'))
    if(defense==='cover')assert.ok(events.some(m=>m.kind==='stick'&&m.ground))
  }
})
test('a committed cut can be sidestepped and is never transferred to a new target',()=>{
  const {game,tick,p,e,place,events}=opponent('captain')
  tick(10)
  const r=game.add('crew2','Quill')
  Object.assign(r,{x:p.x,y:p.y,z:p.z,tool:'sword'})
  game.action(r,{type:'attack'})
  place(e.x+1.5,e.z);tick(2)
  assert.equal(e.hp,91)
  assert.equal(e.target,p.id)
  tick(2)
  assert.equal(r.hp,100);assert.equal(p.hp,100)
  assert.ok(events.some(m=>m.kind==='miss'))
})
test('a returning player gets a fresh windup before an enemy can hurt them',()=>{
  const {game,tick,p,e,w}=opponent()
  tick(7);assert.ok(e.wind>w.time)
  game.remove(p)
  const back=game.add('crew','Kestrel')
  assert.equal(e.wind,0)
  assert.equal(e.target,0)
  tick(9);assert.equal(back.hp,100)
  assert.ok(e.wind>w.time)
  const saved=new World(structuredClone(game.save()))
  const restored=saved.add('crew','Kestrel')
  for(let i=0;i<10;i++)saved.tick()
  assert.equal(restored.hp,100)
  assert.ok(saved.w.enemies[0].wind>saved.w.time)
})
test('the Cinder clasp refunds stamina once per step even against simultaneous blades',()=>{
  const {p,move,tick,w,e,events}=raid()
  w.encounters.cinder.looted=true
  w.enemies.push({...e,id:++w.serial,x:.12})
  tick(7);move('dodge',{right:0,fwd:0});tick(2)
  assert.equal(events.filter(m=>m.kind==='evade').length,2)
  assert.equal(p.stamina,100-costs.dodge+12)
  assert.equal(p.hp,100)
})
test('Rook broadheads leave a single shared opening on steady shots, with a five second limit',()=>{
  for(const [focus,delay] of [[false,0],[true,0],[true,51]]){
    const {p,game,w,tick,events}=party()
    w.encounters.rook.looted=true
    p.tool='bow';p.gear.bow=true;p.aim=focus;p.pitch=-.22
    const e={id:++w.serial,x:p.x,y:p.y,z:p.z-2,hp:180,next:99,wind:0}
    w.enemies.push(e)
    tick(8);game.action(p,{type:'attack'});tick(1)
    assert.equal(e.hp,focus?145:159)
    assert.equal(!!e.mark,focus)
    tick(delay)
    const partner=game.add('crew2','Quill')
    partner.tool='sword'
    for(let i=0;i<2;i++){game.action(partner,{type:'attack'});tick(4)}
    assert.equal(e.hp,(focus?145:159)-58-(focus&&!delay?14:0))
    assert.equal(events.filter(m=>m.kind==='finish').length,focus&&!delay?1:0)
  }
})
test('buckler requires training and guard, costs stamina, interrupts a windup and cannot be spammed',()=>{
  const {p,tick,move,e,w,events}=opponent('captain')
  tick(1)
  move('bash');p.guard=true;move('bash')
  assert.equal(p.stamina,100)
  p.skills.fighting=2;move('bash');move('bash')
  assert.equal(p.stamina,100-costs.bash)
  assert.equal(e.hp,120)
  tick(2)
  assert.equal(e.hp,106);assert.ok(e.open>w.time&&!e.wind)
  tick(5);move('bash')
  assert.equal(events.filter(m=>m.kind==='bash').length,1)
  assert.ok(e.z<34.1)
})
test('dodge has one short evasion window, recovers with rest, invalid vectors and boats cannot dodge',()=>{
  const {p,move,tick,events}=raid()
  for(const right of [null,NaN,Infinity,'0',{},3])move('dodge',{right,fwd:0})
  p.boat=true;move('dodge',{fwd:0,right:1});p.boat=false
  assert.equal(p.stamina,100)
  tick(7);move('dodge',{fwd:1,right:1});move('dodge',{fwd:0,right:-1})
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
  for(const wall of [false,true]){
    const {p,w,game}=party()
    if(wall)w.builds.push({x:0,y:p.y,z:p.z-1.3,r:0,done:true,kind:'wall'})
    const state={mode:'play',w,t:game.t,p,clock:0,nodes:game.nodes,breath:100,vx:0,vy:0,vz:0,steps:0,
      dodge:{time:0,x:.6,z:-.8},sound:{play(){}}}
    for(let i=0;i<30;i++){
      walk(state,{right:0,fwd:0},1/60);state.clock+=1/60
    }
    assert.ok(p.x>1)
    assert.ok(wall?p.z>33:p.z<32.5)
  }
})
test('disconnection removes pending cuts and focus, guard and transient combat state',()=>{
  const {p,game,e,tick}=raid()
  p.guard=true;game.action(p,{type:'attack'})
  assert.equal(game.combat.cuts.length,1)
  game.remove(p);game.add('crew','Kestrel')
  tick(3);assert.equal(e.hp,80)
  p.tool='bow';p.aim=true;p.gear.bow=true;tick(8)
  game.action(p,{type:'attack'})
  assert.ok(game.combat.shots.length)
  game.remove(p)
  assert.ok(!game.combat.stances.has(p.id))
  const back=game.add('crew','Kestrel')
  assert.ok(!back.guard&&!back.aim)
  assert.equal(game.combat.shots.length,0)
})
test('shield fronts turn aside the first two cuts, the third breaks and cleaves after training',()=>{
  const {w,game,p,tick}=party()
  p.skills.fighting=3
  const target={id:2,x:0,y:p.y,z:p.z-1.5,angle:Math.PI,hp:120,guard:true,wind:0,next:99}
  const flank={...target,id:3,x:1}
  w.enemies.push(target,flank)
  for(let i=0;i<3;i++){
    game.action(p,{type:'attack'});tick(4)
    assert.equal(target.hp,i<2?120:81)
    assert.equal(flank.hp,i<2?120:81)
  }
})
test('bow shots have travel time, elevation and drop, cover blocks hits and nearest bodies intercept',()=>{
  const v=bowVelocity(0,0),origin={x:0,y:1.61,z:0}
  assert.ok(Math.abs(arc(origin,v,14/-v.z).y-origin.y)<.01)
  assert.ok(arc(origin,v,30/-v.z).y<.35)
  for(const [pitch,cover,damage] of [[-.126,false,21],[.44,false,0],[-.126,true,0]]){
    const {game,p,tick,w}=party()
    p.tool='bow';p.gear.bow=true;p.pitch=pitch
    const far={id:2,x:0,z:20,y:p.y,hp:120,next:99,wind:0}
    const near={...far,id:3,z:25}
    w.enemies.push(far,near)
    if(cover)w.builds.push({x:0,y:p.y,z:30,r:0,done:true,kind:'wall'})
    game.action(p,{type:'attack'});tick(1)
    assert.equal(near.hp,120)
    tick(6)
    assert.equal(near.hp,120-damage);assert.equal(far.hp,120)
  }
})
test('only a focused shot with sufficient training can pierce a captain helmet',()=>{
  for(const rank of [0,6]){
    const {game,p,tick,w}=party()
    p.skills.fighting=rank
    p.tool='bow';p.gear.bow=true;p.aim=true
    const e={id:2,kind:'captain',x:0,z:29,y:game.t.height(0,29),hp:120,next:99,wind:0}
    w.enemies.push(e);tick(8)
    p.pitch=Math.atan2(e.y-p.y-.04,p.z-e.z)
    game.action(p,{type:'attack'});tick(2)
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
  for(const kind of new Set([...encounters.flatMap(c=>c.members),'player','guard','raider','merchant','smith','settler'])){
    const {group,update}=makePerson(kind)
    for(const tool of tools)update(1,.8,.32,true,{...game.p,tool,move:'arrow',aim:true,wind:1.45},1)
    group.updateMatrixWorld(true)
    group.traverseVisible(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
})
