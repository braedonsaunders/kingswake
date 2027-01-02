import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from 'three'
import {fighters} from '../shared/combat.js'
import {guns,pellets} from '../shared/arms.js'
import {quarry} from '../shared/hunt.js'
import {kinds} from '../src/kinds.js'
import {makePerson} from '../src/people.js'
import {makeBeast} from '../src/beasts.js'
import {errand} from '../src/errands.js'
import {sight} from '../src/shotView.js'
import {remember,cameraRay,targetsAt} from '../server/shotPose.js'
import {bodyHit} from '../shared/shot.js'

test('the head drawn across the sights still takes the shot after 0–200 ms',()=>{
 let heads=0,count=0
 const scene=new Scene(),camera=new PerspectiveCamera(),id=81
 function cross(who,kind,beast=false){
  const {group,bones}=who,habit=beast?null:errand(group)
  scene.add(group);group.shotBones=bones;group.shotId=id;group.rotation.y=Math.PI/2
  let good=0,n=0
  for(const speed of [1.5,6])for(const distance of [3,7,14,24,35,45,54])for(const pose of beast?['walk','graze']:['walk','sit','paddle','crouch','stand']){
   const e={id,kind,beast,scale:1,x:0,y:0,z:-distance,hp:100}
   group.position.set(0,0,-distance)
   for(let j=0;j<8;j++){
    const t=4+j*.042+distance*.1
    if(beast)who.update(t,.042,speed,{graze:pose==='graze'?1:0},distance)
    else{
     who.update(t,pose==='walk'?speed/6:0,0,false,e,t)
     if(pose!=='walk'&&pose!=='stand')habit.do(pose,1,t,{since:t})
    }
   }
   scene.updateMatrixWorld(true)
   const head=bones.head.localToWorld(new Vector3(0,beast?0:.128,0))
   camera.position.set(0,1.67,0);camera.lookAt(head);camera.updateMatrixWorld(true)
   const msg=JSON.parse(JSON.stringify(sight(scene,camera,10,'musket')))
   assert.ok(JSON.stringify(msg).length<1800)
   const p={x:0,y:0,z:0,yaw:msg.yaw,pitch:msg.pitch}
   const game={combat:{},active:new Map(),w:{enemies:[e],time:10}}
   for(const ms of [0,30,60,100,150,200]){
    game.w.time=10+ms/1000;e.x=speed*ms/1000;remember(game)
    const shot=cameraRay(p,msg,game.w.time),[target]=targetsAt(game,[e],shot)
    assert.ok(target.bones,kind+' '+pose+' '+msg.poses[0])
    const [[a,b]]=pellets('musket',ms,{sighted:true}),h=shot.yaw+a,v=shot.pitch+b
    const end=new Vector3(Math.sin(h)*Math.cos(v),Math.sin(v),-Math.cos(h)*Math.cos(v)).multiplyScalar(guns.musket.range).add(shot.origin)
    const hit=bodyHit(shot.origin,end,target.bones)
    if(hit?.part==='head')good++
    n++
   }
  }
  assert.ok(good/n>=.98,kind+' '+good+'/'+n)
  heads+=good;count+=n;scene.remove(group)
 }
 for(const kind in kinds)cross(makePerson('settler',kind,true),kind)
 for(const kind in fighters)cross(makePerson(kind),kind)
 for(const kind in quarry)cross(makeBeast(kind==='deer'?'buck':kind),kind,true)
 cross(makeBeast('doe'),'deer',true)
 console.log(heads,'heads in',count,'shots')
})

test('a delayed shot uses the saved position and rejects false cameras, timestamps and joints',()=>{
 const e={id:1,x:2,y:0,z:-12},game={w:{time:12,enemies:[e]},active:new Map(),combat:{}}
 remember(game);game.w.time+=.1;e.x=2.7;remember(game)
 const p={x:0,y:0,z:0,yaw:0,pitch:0},s={time:12.05,yaw:0,pitch:0,eye:{x:0,y:1.67,z:0}}
 for(const bad of [{time:11},{time:14},{pitch:1},{yaw:3},{eye:{x:4,y:1,z:0}}])assert.equal(cameraRay(p,{...s,...bad},12.1),undefined)
 const row=[1,0,2.35,0,-12,...Array(45).fill(999)]
 const [target]=targetsAt(game,[e],cameraRay(p,{...s,poses:[row]},12.1))
 assert.ok(Math.abs(target.at.x-2.35)<1e-6)
 assert.equal(target.bones,undefined)
})

test('the watch uses the drawn frame, scheduled people use lake time, neither rewinds over a quarter second',()=>{
 const e={id:81,x:0,y:0,z:-12},game={w:{time:10,enemies:[e]},active:new Map(),combat:{}}
 for(let i=0;i<=3;i++){game.w.time=10+i/10;e.x=i;remember(game)}
 const camera=new PerspectiveCamera(),scene=new Scene()
 camera.position.set(0,1.67,0);camera.updateMatrixWorld(true)
 const view=sight(scene,camera,10.26,'musket',10.08),p={x:0,y:0,z:0,yaw:0,pitch:0}
 function check(change,x){
  const shot=cameraRay(p,{...view,...change},game.w.time)
  const [target]=targetsAt(game,[e],shot)
  assert.ok(Math.abs(target.at.x-x)<1e-6,target.at.x+' instead of '+x)
  return target
 }
 check({},.8)
 check({actorTime:80},2.6)
 check({actorTime:'early'},1.2)
 const row=[81,0,0,0,-12,...Array(45).fill(0)]
 assert.equal(check({actorTime:9,poses:[row]},.5).bones[0][0].x.toFixed(2),'0.50')
 e.roadParty=true
 check({},2.6)
 check({time:9.9},.5)
 game.combat.frames.splice(1)
 check({},3)
})
