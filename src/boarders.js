import * as T from 'three'
import {hullPlan,form,lowerDeck} from '../shared/hullDeck.js'
import {cabinOf,inRoom,pacePrize,prizeChest,prizeOpen} from '../shared/cabins.js'
import {hulls,specs} from '../shared/navy.js'
import {toShip,toWorld} from '../shared/steamDeck.js'
import {logs} from '../shared/prize.js'
import {Mason} from './portsMason.js'
import {model,yard} from './shipwright.js'
import {hang} from './cordage.js'
import {ship as shipCompany} from './dress.js'
import {holdTool} from '../shared/kit.js'
import {makePerson} from './people.js'
import {wear} from './figures.js'
import {posture} from './posture.js'
// The other end of the grapnels. Two hulls lie locked together with planks
// between them, and one of them is not ours yet. Where anybody stands is a place
// on her deck; she lifts and leans under everybody alike.
const {sin,cos,abs,min,max,hypot,atan2,sign,exp,PI}=Math,wrap=a=>atan2(sin(a),cos(a))
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const many=['no one','one','two','three','four','five','six','seven','eight']
export function makeBoarders(g,{send,note}){
 // held: her model, ours, and whatever has been thrown across.
 let held=null,last=null,sent=-9,lowering=0,since=0,eye=null
 const V=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),Q=new T.Quaternion()
 const deck=()=>g.walker?.deck?.hull?g.walker.deck:null
 const preyOf=id=>g.w?.fleet?.enemies?.find(e=>'e:'+e.id===id)
 const root=id=>String(id).startsWith('p:')?g.drawnHull?.(+id.slice(2)):held&&'e:'+held.id===id?held.foe?.root:g.hullRoot?.(+String(id).slice(2))
 const board=()=>g.p?.ship?.board,clear=()=>!!board()?.clear
 const men=id=>(g.w.province?.enemies||[]).filter(e=>e.hp>0&&e.deck?.id===id)
 // The lake needs the moving hull under the walker, not the one that
 // launched the boarding party. Let the water back in as she founders.
 function prize(){
  const d=deck()
  if(!d||d.visitor||!held?.foe||d.id!=='e:'+held.id)return
  const e=preyOf(d.id)
  if(e?.hp>0&&!e.lost)return {root:held.foe.root,hull:d.hull,id:e.id}
 }
 // --- Where things are --------------------------------------------------------------
 const poseOf=id=>{const e=String(id).startsWith('p:')?g.players.find(p=>p.ship?.id===+id.slice(2))?.ship:preyOf(id);return e||held?.at||{x:0,z:0,yaw:0}}
 // A place on her planks, out on the lake, with the swell in it.
 function stand(id,x,y,z,out=V){
  const r=root(id);if(r)return out.set(x,y,z).applyEuler(E.set(r.rotation.x,r.rotation.y,r.rotation.z,'YXZ')).add(r.position)
  const p=toWorld(poseOf(id),x,z);return out.set(p.x,y,p.z)
 }
 // --- Taking the models over from the helm, and giving them back -----------------------
 const keyOf=(e,own)=>e.id+(own?'*':'')
 function keep(id,m){
  const s=g.p.ship,e=held?.id;if(!held)return false
  if(id===e&&!held.foe){held.foe=m;return true}
  if(id===s.id&&!held.own){held.own=m;held.ownId=id;return true}
  return false
 }
 function give(id){
  if(!held)return null
  if(id===held.id&&held.foe){const m=held.foe;unrig();held.foe=null;return m}
  if(id===held.ownId&&held.own){const m=held.own;held.own=null;return m}
  return null
 }
 function unrig(){for(const y of held?.yielded||[]){y.group.removeFromParent();y.group.traverse(o=>o.isSkinnedMesh&&o.skeleton.dispose())}if(held)held.yielded=null;if(!held?.gear)return;held.gear.traverse(o=>{if(o.geometry&&!o.isGoods&&!o.geometry.userData.shared)o.geometry.dispose();if(o.name==='Goods'&&o.release)o.release()});held.gear.removeFromParent();held.gear=null}
 function drop(){if(!held)return;unrig();held.foe?.dispose();held.own?.dispose();held=null;lowering=0}
 // Planks, lines and hooks, in her frame. Our rail is where it is now, near enough.
 function rig(e,s){
  const b=new Mason(),h=form(e.hull),o=form(s.hull),l=toShip(e,s.x,s.z),side=sign(l.x)||1,turn=wrap(s.yaw-e.yaw),flip=abs(turn)>PI/2?-1:1,plan=hullPlan(e.hull)
  // A point on either rail, at the same distance along.
  const hers=z=>{const t=z/h.half,y=h.sheer(t)+h.wall(t);return [side*(h.width(t)-h.inward(h.wall(t))),y,z]}
  const mine=z=>{const u=(z-l.z)*flip,t=max(-.9,min(.9,u/o.half)),y=o.sheer(t)+o.wall(t);return [l.x-side*(o.width(t)-o.inward(o.wall(t))),y,l.z+t*o.half*flip]}
  const way=plan.way(side).z,reach=min(h.half,o.half)*.78
  for(const [dz,w] of [[-.42,.3],[.1,.34],[2.7,.32]]){
   const a=hers(way+dz),c=mine(way+dz+(dz>2?.5:.12)),d=side*.34
   b.beam('oak',dz>2?0x8a6a48:0x9a7850,[a[0]-d,a[1]+.05,a[2]],[c[0]+d,c[1]+.05,c[2]],w,.06)
  }
  for(let i=0;i<6;i++){
   const z=-reach+2*reach*(i+.5)/6+(i%2?.5:-.3);if(abs(z-way)<1.3)continue
   const a=hers(z),c=mine(z+(i%2?1.6:-1.4))
   b.cord(hang([a[0]-side*.12,a[1]-.1,a[2]],[c[0]+side*.1,c[1]-.03,c[2]],.12+.05*(i%3),12),.022,0xb99a68,6)
   // The hook, with its claws over her rail.
   for(let k=0;k<3;k++){const q=k*PI*2/3+i,u=cos(q)*.11;b.tube('plain',0x2c2b2a,[[a[0]-side*.02,a[1]+.05,a[2]],[a[0]-side*.16,a[1]+.07,a[2]+u*.6],[a[0]-side*.21,a[1]-.05,a[2]+u]],.014,6)}
  }
  const c=plan.chest;b.put('chest',c.x,c.y,c.z,PI/2,1.05)
  held.gear=b.finish(yard());held.foe.root.add(held.gear)
  held.gear.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 }
 function ready(){
  const d=deck(),e=d&&preyOf(d.id),s=g.p.ship;if(!e||!s)return null
  if(held&&held.id!==e.id)drop()
  held??={id:e.id}
  held.at={x:e.x,z:e.z,yaw:e.yaw,speed:0}
  if(!held.foe){held.foe=model({...e},false,g.lamps);g.scene.add(held.foe.root)}
  if(!held.own){held.own=model({...s},true,g.lamps);held.ownId=s.id;g.scene.add(held.own.root)}
  if(!held.gear)rig(e,s)
  return held
 }
 // What is left of them sit in a row by the far rail with their hands on their
 // heads. Nobody is seen doing it: they are there the next time you look.
 const palm=new T.Vector3(),along=new T.Vector3(),P=new T.Vector3()
 function yielded(d,t){
  if(!held.foe||!clear()&&!held.yielded)return
  if(!held.yielded){
   const plan=hullPlan(d.hull),f=-side(),near=[]
   for(const o of plan.spots.filter(o=>o.l===0&&o.x*f>plan.width(o.z/plan.half)-1.15&&o.z<plan.half*.4&&o.z>-plan.half*.62).sort((a,b)=>abs(a.z+1)-abs(b.z+1)))if(near.length<min(4,1+hulls[d.hull].L/8|0)&&near.every(q=>hypot(q.x-o.x,q.z-o.z)>.95))near.push(o)
   held.yielded=[];held.seats=near.map((o,i)=>({...o,yaw:-f*-PI/2+(i%2?.14:-.2),i}))
  }
  for(const o of held.seats)if(!o.who){
   stand(d.id,o.x,o.y+.6,o.z,P);const c=eye,a=P.clone().project(c);if(a.z<1&&abs(a.x)<1.15&&abs(a.y)<1.2&&P.distanceTo(c.position)<16)continue
   const p=wear(makePerson('settler',['raider','cutthroat','raider','cutthroat'][o.i%4],true),'yield'+held.id+o.i);p.group.position.set(o.x,o.y,o.z);p.group.rotation.y=o.yaw
   held.foe.root.add(p.group);held.yielded.push(p);o.who=p;return
  }
  for(const o of held.seats)if(o.who){
   const p=o.who,q=t+o.i*3.1;p.update(q,0,0,false,{id:o.i+3,tool:'hands'},q)
   posture(p,{down:{k:0,by:0}},q,null)
   const bob=.012*sin(q*1.3);for(const e of [-1,1])p.hold(e,palm.set(e*.1,.86+bob,.12),along.set(-e*.8,.1,-.2),1)
  }
 }
 // --- Over, and back ------------------------------------------------------------------
 // From wherever the picture was taken, to our own rail, and then the jump.
 function leap(m,camera){
  drop();const e=preyOf(m.travel.deck.id);if(!e)return
  held={id:e.id,at:{x:e.x,z:e.z,yaw:e.yaw,speed:0}}
  const s=g.p.ship,o=form(s.hull),l=toShip(s,e.x,e.z),side=sign(l.x)||1,to=m.travel,here=toShip(s,to.x,to.z)
  const at=toWorld(s,side*(o.width(0)-.35),here.z)
  g.vault={at:g.clock,secs:1.5,from:camera.position.clone(),turn:camera.quaternion.clone(),via:new T.Vector3(at.x,o.sheer(0)+o.waist+1.62,at.z),t:0}
  g.sound?.play?.('haul',.7)
 }
 function moved(m){
  const op=m.boarders?.op;if(!op)return
  if(op==='over'){holdTool(g.p,m.tool||'sword');return}
  g.vault=null;last=null
  holdTool(g.p,'hands');g.aim=false
  // From the rail the camera can follow the jump. From below a cut to
  // the helm avoids flying through the ceiling and the side of the hull.
  const d=deck(),inside=d&&(inRoom(d,d)||d.y<hullPlan(d.hull).deckY-.18)
  if(op!=='thrown'&&eye&&!inside)g.homeward={at:g.clock,secs:op==='back'?1.25:1.7,from:eye.position.clone(),turn:eye.quaternion.clone()}
  if(op==='back')g.sound?.play?.('wood',.8)
  if(op==='lost')note('She has gone out from under you')
 }
 function event(m){
  const mine=m.by===g.p.id,who=mine?'':g.players.find(p=>p.id===m.by)?.name||'Your friend'
  if(m.op==='storm'&&!mine)note(who+' is over the rail of the '+m.name.replace(/^The /,''))
  if(m.op==='clear'){
   const d=deck();g.sound?.emit?.('cheer',{v:.9,delay:.4})
   if(d)g.places?.say?.('The deck is yours','What is left of her crew have sat down in a row and put their hands on their hats. Haul down her colours at the stern, and she is a prize. There may be something in the captain’s chest.',{kind:m.name,time:7})
  }
  if(m.op==='chest'){g.sound?.play?.('coin',.9);g.places?.say?.('The captain’s chest',logs[m.log],{kind:m.brought?'One of the hands brought it along  ·  '+m.n+' crowns, and this':(who?who+' found ':'')+m.n+' crowns, and this',time:9})}
 }
 // --- Riding her ----------------------------------------------------------------------
 function carry(dt,q){
  api.step.x=api.step.z=0
  const d=q.deck,h=d.visitor?{at:poseOf(d.id)}:ready();if(!h)return
  const yaw=h.at.yaw;if(last!=null)q.yaw+=wrap(yaw-last);else if(q.yaw===undefined)q.yaw=yaw+d.yaw
  last=yaw;d.yaw=wrap(q.yaw-yaw)
  const p=stand(d.id,d.x,d.y,d.z);q.x=p.x;q.z=p.z;q.y+=(p.y-q.y)*(1-exp(-dt*24));if(abs(p.y-q.y)>1.2)q.y=p.y;q.swim=false
 }
 function pace(q,dx,dz){
  const d=q.deck,plan=hullPlan(d.hull),y=last||0,u=dx*cos(y)+dz*sin(y),v=dz*cos(y)-dx*sin(y),x=d.x,z=d.z
  if(g.vault||lowering)return 0
  const ship=!d.visitor&&preyOf(d.id)
  const step=(x,z)=>ship?pacePrize(g.p.ship,ship,d,x,z):plan.pacing(d,x,z)
  if(u||v)step(u,v)
  for(const e of [...men(d.id),...(held?.seats||[]).filter(o=>o.who).map(o=>({deck:o}))]){const a=d.x-e.deck.x,c=d.z-e.deck.z,r=hypot(a,c);if(r<.62&&r>.001&&abs(e.deck.y-d.y)<1)step(a/r*min(.05,.62-r),c/r*min(.05,.62-r))}
  const p=stand(d.id,d.x,d.y,d.z);q.x=p.x;q.z=p.z
  return hypot(d.x-x,d.z-z)
 }
 const ask=(op,o)=>{if(g.clock-sent<.5)return;sent=g.clock;send('boarders',{op,...o})}
 // --- What E is for -------------------------------------------------------------------
 const side=()=>{const e=held?.at,s=g.p.ship;return e?sign(toShip(e,s.x,s.z).x)||1:1}
 function offer(q){
  const d=q.deck,e=preyOf(d.id);if(!e||lowering||g.vault)return null
  const plan=hullPlan(d.hull),near=(o,r)=>hypot(o.x-d.x,o.z-d.z)<r&&abs(o.y-d.y)<.8,faces=(x,z)=>{const u=x-d.x,v=z-d.z,r=hypot(u,v);return r<.5||(u*sin(d.yaw)-v*cos(d.yaw))/r>.2},f=side(),way=plan.way(f)
  if(prizeOpen(g.p.ship,e)){
   // The chest first. Once the colours are down, it is time to go.
   const box=prizeChest(e,d),dist=box?hypot(box.x-d.x,box.z-d.z):Infinity
   if(!e.chest&&dist<2.1&&(faces(box.x,box.z)||dist<1.2))return {focus:true,text:'Open the captain’s chest',go:()=>ask('chest')}
   if(inRoom(e,d))return {text:'Back aboard '+g.p.ship.name,go:()=>ask('back')}
   if(near(plan.colours,2.2)&&faces(plan.colours.x,plan.colours.z+.6))return {focus:true,text:'Haul down her colours',go:strike}
  }else{
   const a=lowerDeck(e.hull),c=cabinOf(e.hull)
   if(a&&abs(d.y-a.lip)<.44&&hypot(d.x-a.x,d.z-a.top)<1.96&&faces(a.x,a.foot))return {still:true,text:'Hatch barred until the deck is clear'}
   if(abs(d.y-c.sill)<.44&&hypot(d.x-c.x,d.z-c.z)<1.96&&faces(c.x,c.z))return {still:true,text:'Cabin barred until the deck is clear'}
  }
  if(near(way,2.6)&&sin(d.yaw)*f>.45)return {text:'Back aboard '+g.p.ship.name,go:()=>ask('back')}
  return null
 }
 // In the water between the two of them, the lines are a ladder.
 function climb(q){
  const b=board(),e=b&&g.w.fleet.enemies.find(e=>e.id===b.enemy),s=g.p.ship;if(!e||q.depth>1.2||g.p.hp<=0)return null
  const h=hulls[e.hull],l=toShip(e,q.x,q.z),m=toShip(s,q.x,q.z),o=specs(s);if(hypot(max(0,abs(l.x)-h.B/2),max(0,abs(l.z)-h.L/2))>2.4)return null
  if(hypot(max(0,abs(m.x)-o.B/2),max(0,abs(m.z)-o.L/2))<1.6)return null
  return {text:'Climb back up the hooks',go:()=>ask('storm')}
 }
 function strike(){lowering=g.clock;g.sound?.play?.('haul',1);setTimeout(()=>g.sound?.play?.('haul',.8),620)}
 const where=q=>{if(q.deck.visitor)return poseOf(q.deck.id).name||'Aboard';const e=preyOf(q.deck.id),n=men(q.deck.id).length;return (e?.name||'Aboard')+'  ·  '+(clear()?'yours':n===1?'one left':many[n]+' left')}
 // What there is to do, for the corner of the screen and the mark over it.
 function guide(){
  const d=deck(),e=d&&preyOf(d.id);if(!e)return null
  const plan=hullPlan(d.hull),spot=(o,up)=>{const p=stand(d.id,o.x,o.y+up,o.z,new T.Vector3());return {x:p.x,y:p.y,z:p.z}}
  if(clear())return {title:'The '+e.name.replace(/^The /,''),text:e.chest?'Haul down her colours at the stern, and she is yours.':'Haul down her colours at the stern. The captain’s chest is beside them.',target:spot(plan.colours,1.6)}
  const n=men(d.id).length,boss=men(d.id).some(o=>o.kind==='captain')
  return {title:'Take the '+e.name.replace(/^The /,''),text:(n===1?boss?'Only her captain is left':'One of them is left':many[n][0].toUpperCase()+many[n].slice(1)+' of them'+(boss?', and one is the captain':''))+'. Your own rail is the way back.',target:null}
 }
 const near=()=>[]
 // --- Every frame ---------------------------------------------------------------------
 function update(dt,camera){
  if(!held)return;eye=camera
  const d=deck()
  if(!d){
   // Back at the helm, or in the water: she is there as long as she is somebody's business.
   if(g.mode==='nav'&&!held.foe&&!held.own){held=null;last=null;return}
   if(!preyOf('e:'+held.id)||!board()){drop();last=null;return}
   if(g.mode==='nav'){since+=dt;if(since>1){since=0;drop();last=null;return}}
  }
  const e=preyOf('e:'+held.id),s=g.p.ship,t=g.clock
  if(held.foe&&e){
   Object.assign(held.at,{x:e.x,z:e.z,yaw:e.yaw})
   held.foe.update({...e,cabinOpen:prizeOpen(s,e),crew:0,steady:true,heel:0,speed:0,canvas:0,sail:0,rudder:.2,turn:0,board:null},t,dt,g.seaWave,null,false,g.day,g.w.time)
   if(lowering){const k=(t-lowering)/1.5;held.foe.lower(ease(k));if(k>=1&&t-sent>1)ask('colours');if(k>3)lowering=0}
   else held.foe.lower(0)
   if(d)yielded(d,t)
  }
  if(held.own&&s)held.own.update({...s,heel:0,turn:0,speed:0},t,dt,g.seaWave,null,false,g.day,g.w.time,shipCompany(g,s))
 }
 // How far she leans, as somebody standing on her would see it.
 function lean(camera){
  const r=held?.foe?.root,d=deck();if(!r||!d)return
  const a=d.yaw;camera.rotation.z+=(r.rotation.z*cos(a)-r.rotation.x*sin(a))*.55;camera.rotation.x+=(r.rotation.x*cos(a)+r.rotation.z*sin(a))*.4
 }
 // The jump itself, laid over wherever the walker's eyes are.
 function pose(camera){
  const v=g.vault;if(!v)return
  v.t=(g.clock-v.at)/v.secs;if(v.t>=1){g.vault=null;g.sound?.play?.('wood',1);g.sound?.play?.('thud',.5);return}
  const run=ease(v.t/.5),fly=min(1,max(0,(v.t-.46)/.54)),end=V.copy(camera.position)
  Q.copy(camera.quaternion);camera.quaternion.copy(v.turn).slerp(Q,ease(v.t/.56))
  camera.position.lerpVectors(v.from,v.via,run)
  if(fly>0){const k=fly*fly*(3-2*fly)*.35+fly*.65;camera.position.lerp(end,k);camera.position.y+=1.05*sin(PI*k);if(!v.off){v.off=true;g.sound?.play?.('cloth',.9)}}
 }
 const api={step:{x:0,z:0},carry,pace,offer,where,near,poseOf,stand,keep,give,leap,climb,moved,event,update,lean,pose,guide,prize,holds:id=>held?.ownId===id&&!!held.own,men,get on(){return !!deck()},
  state(){const d=deck();return d?{id:d.id,hull:d.hull,x:+d.x.toFixed(2),z:+d.z.toFixed(2),y:+d.y.toFixed(2),yaw:+d.yaw.toFixed(2),men:men(d.id).map(e=>[e.kind,+e.deck.x.toFixed(1),+e.deck.z.toFixed(1),e.hp]),clear:clear(),vault:!!g.vault,at:(({x,z,yaw})=>({x,z,yaw}))(poseOf(d.id))}:null}}
 return api
}
// Two kinds of deck to stand on, and one door to both of them.
export function anyDeck(g){
 const line=g.steam,ship=g.boarders,was={};for(const k of ['carry','pace','offer','where','near'])was[k]=line[k]
 for(const k in was)line[k]=(...a)=>(g.walker?.deck?.hull?ship:was)[k](...a)
 const deckId=id=>/^[ep]:/.test(id)
 const pose=line.poseOf;line.poseOf=id=>deckId(id)?ship.poseOf(id):pose(id)
 // Where a spot on any deck is on the lake.
 line.stand=(deck,x,y,z,out=new T.Vector3())=>{
  if(deck.hull)return ship.stand(deck.id,x,y,z,out)
  const hull=g.steamers.list.find(l=>l.s.id===deck.id)?.near
  if(hull?.visible)return out.set(x,y,z).applyMatrix4(hull.matrix)
  const p=toWorld(pose(deck.id),x,z)
  return out.set(p.x,y,p.z)
 }
}
