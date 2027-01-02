import {newGround} from './newGround.js'
import {pad} from './pad.js'
import {gigNear} from '../shared/tradeGoods.js'
import {makeFolk} from './folk.js'
import {slipScene} from './slipScenes.js'
import {procession} from './redwake.js'
import {runFor} from '../shared/running.js'
import {sceneFor,waitingGig} from './shoalScenes.js'
import * as T from 'three'
import {Mason,brass,iron} from './portsMason.js'
import {rowboat} from './backwoods.js'
import {fisher} from './fishingBirds.js'
import {glowball} from './beacons.js'
import {siteById,toWorld} from '../shared/sites.js'
import {beam,lee,instruction,nightBoat} from '../shared/shoal.js'
import {offset} from '../shared/navy.js'

const {sin,cos,min,max,PI,hypot}=Math
const red=0xbc3620,oak=0x90532b,cream=0xffedb9,yellow=0xffbd13
function build(root,palette,draw){
 const b=new Mason()
 draw(b)
 const model=b.finish(palette)
 root.add(model)
 return model
}
function pin(o,p,y=0,a=0){
 o.position.set(p.x,y,p.z);o.rotation.y=a
 return o
}
function buoy(b){
 b.round('oak',red,0,-.23,0,.19,.52,.33)
 b.round('plain',cream,0,.28,0,.33,.1,.31)
 b.round('oak',red,0,.38,0,.31,.19,.11)
 b.round('oak',oak,0,.54,0,.03,1.2)
 b.box('canvas',red,.26,1.55,0,.53,.39,.014)
 b.cord([[0,0,0],[0,-4,0]],.024)
}
function tackle(b,h){
 for(const side of [-1,1]){
  const z=.34*side
  b.cord([[0,-.8,z],[0,h+.2,z],[-.42,h+.48,z],[-1,h-.08,z]],.023)
 }
 for(let y=-.32;y<h+.15;y+=.34)b.beam('oak',oak,[0,y,-.39],[0,y,.39],.084)
 // Cream canvas rolled over a spar, bound twice around the yellow pocket.
 for(let j=0;j<5;j++){
  b.tube('canvas',j%2?0xf2deb9:cream,[[-.48,h-.68+j*.13,-1.55],[-.42,h-.77+j*.13,0],[-.48,h-.68+j*.13,1.55]],.095)
 }
 b.box('canvas',yellow,-.31,h-.44,0,.04,.64,1.45)
 for(const z of [-1.06,1.06]){
  b.cord([[-.65,h-.14,z],[-.31,h-.08,z],[-.3,h-.83,z],[-.6,h-.83,z]],.033)
 }
 for(let i=-6;i<=6;i++)b.box('plain',oak,-.283,h-.68,i*.1,.016,.018,.065)
}
function watch(root,palette,g){
 const w=()=>g.w
 const {s,h,rope,empty}=lee(w())
 const rig=pin(build(root,palette,b=>{
  if(empty)b.round('oak',oak,-.55,-6,0,.19,9)
  tackle(b.at(-.58,0,0),h.floorY)
 }),rope,0,-s.yaw)
 const light=build(root,palette,b=>{
  b.round('brass',brass,0,-.22,0,.22,.07)
  b.round('fire',0xffbd51,0,-.15,0,.16,.37)
  b.round('brass',brass,0,.22,0,.23,.18,.06)
  for(let j=0;j<6;j++)b.round('plain',iron,.17*cos(j*PI/3),-.17,.17*sin(j*PI/3),.015,.4)
  b.round('oak',oak,0,-2,0,.046,1.8)
 })
 const glow=glowball(0xffb35d,3)
 glow.userData.own=true;light.add(glow)
 return (t,r)=>{
  const l=beam(w(),r)
  pin(light,l,l.y,l.angle);light.visible=l.lit
  glow.material.uniforms.power.value=.93+.08*sin(t*9)
  rig.position.y=.035*sin(t*1.6)
  g.searchLamp={...l,power:(r.warn?1.45:1.12)+.04*sin(t*13)}
 }
}
function bird(root,palette,g){
 const s=siteById.get('gander-station'),post=toWorld(s,1.35,32),end=toWorld(s,1.35,46)
 const start=toWorld(s,2.7,21),deck=s.y+s.settle.props.find(o=>o.type==='jetty')._y
 pin(build(root,palette,b=>{
  b.round('oak',oak,0,0,0,.1,3.14)
  b.round('plain',cream,0,2.97,0,.115,.1)
 }),start)
 for(let j=0;j<2;j++){
  const at=toWorld(s,j?-.94:.94,39)
  pin(build(root,palette,b=>{
   b.cord([[0,1,-7],[0,.72,0],[0,1,7]],.016)
   for(let n=-6;n<=6;n++)b.round('oak',n%2?red:cream,0,.67+.04*Math.abs(n),n,.064,.13)
  }),at,deck,s.yaw)
 }
 const f=fisher(palette,false)
 root.add(f.group)
 f.group.traverse(o=>{if(o.isMesh)o.castShadow=true})
 // The wing sweeps across the boards as he sets his feet. Keep this
 // contact shadow at low quality too, when the sun map is unavailable.
 const wing=new T.Shape()
 wing.moveTo(0,-.55)
 for(const [x,z] of [[-.12,-.24],[-.84,-.15],[-1.1,.22],[-.48,.11],[-.11,.2],[0,.47],[.11,.2],[.48,.11],[1.1,.22],[.84,-.15],[.12,-.24]])wing.lineTo(x,z)
 const shade=new T.Mesh(new T.ShapeGeometry(wing),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x191621,side:T.DoubleSide}))
 shade.userData.own=true;shade.rotation.order='YXZ';shade.rotation.x=-PI/2
 root.add(shade)
 let last
 const boat=rowboat({root},0,0,0,{paint:0x203f52,trim:cream,load:b=>{
  for(let i=-3;i<3;i++)b.box('brass',brass,-.76,.31,i*.24,.03,.12,.18)
 }})
 pin(boat,toWorld(s,2.55,46),0,s.yaw)
 for(const at of [post,end])pin(build(root,palette,b=>{
  b.round('oak',oak,0,-3,0,.12,4.62)
  b.round('plain',cream,0,1.38,0,.13,.12)
 }),at,deck)
 return (t,r)=>{
  const u=r.s?min(1,(t-r.t)/2.8):0
  const a=r.s===1?u:r.s===2?1:0
  const sweep=r.s===2?u:0
  const x=start.x+(post.x-start.x)*a+(end.x-post.x)*sweep,z=start.z+(post.z-start.z)*a+(end.z-post.z)*sweep
  const y=3.3+(deck-1.52)*a+2.2*sin(PI*u)
  f.update(u>0&&u<1?33.6+u:0,2)
  const phase=t%8,turn=T.MathUtils.smoothstep(phase,4.52,5.4)*(1-T.MathUtils.smoothstep(phase,7.54,8))
  const step=phase>5.03?2:phase>4.57?1:0
  if(last!=null&&step>last&&r.s&&g.mode==='play')g.sound?.play('step-board',step===1?.8:1)
  last=step
  pin(f.group,{x,z},y+.086*sin(phase*14)**2*sin(turn*PI),s.yaw+turn*PI)
  const player=g.walker
  shade.visible=!!(r.s&&player&&Math.abs(player.y-deck)<.5&&phase>4.36)
  if(shade.visible){
   const d=(player.x-s.x)*s.n+(player.z-s.z)*s.c
   const aim=toWorld(s,.62-.85*turn,Math.max(29,Math.min(47,d+1.65)))
   shade.visible=d>27&&d<47
   pin(shade,aim,deck+.026,s.yaw+turn*PI)
   shade.scale.x=.46+.44*sin(turn*PI)
   shade.material.opacity=turn*.39
  }
  boat.bob(t)
 }
}
function nightRun(root,g,k,r,target){
 const own=g.p.jobs.done['shoal.supper']?.e==='own'
 const tender=rowboat({root},0,0,0,{paint:0x384539,trim:yellow,load:b=>{
  for(const z of [-.42,.36]){
   b.box('oak',oak,0,.54,z,1.32,.25,.05)
   b.round('oak',oak,0,.68,z,.06,.09)
  }
  for(const x of [-.62,.62])b.box('oak',oak,x,.61,0,.08,.42,.79)
  for(const x of [-.4,.4]){
   b.beam('plain',cream,[x,.42,-.79],[x,.71,0],.038)
   b.beam('plain',cream,[x,.71,0],[x,.42,.79],.038)
  }
  b.box('canvas',0x7894ac,0,.55,0,1.14,.22,.66)
  b.round('oak',oak,0,.24,-1.49,.028,1.63)
  if(!own)b.box('canvas',yellow,.39,1.5,-1.49,.78,.62,.02)
 }})
 const boat=rowboat({root},0,0,0,{paint:0x14293d,trim:cream,load:b=>{
  b.round('oak',oak,0,.22,1.26,.047,1.61)
  b.round('brass',brass,0,1.83,1.26,.18,.06)
  b.round('fire',0xffb542,0,1.89,1.26,.13,.28)
  b.round('brass',brass,0,2.17,1.26,.21,.14,.05)
 }})
 const light=glowball(0xffbd53,3)
 light.position.set(0,2,1.26);light.userData.own=true;boat.add(light)
 return t=>{
  const b=nightBoat(g.w,t),q=g.p.ship
  const at=k==='wake'?b:{...target,yaw:r.hail?.yaw??b.yaw}
  const dt=max(0,t-r.t)
  pin(tender,offset(at,own?22:-14,k==='wake'?178:-dt*4),0,-at.yaw);tender.bob(t)
  const pass=own&&q?q:at
  pin(boat,offset(pass,own?12:-21,k==='wake'?254:24-8*min(10,dt)),0,-pass.yaw)
  light.material.uniforms.power.value=.86+.15*sin(7*t)
  boat.bob(t)
 }
}
function props(root,palette,k,target,chart){
 const draw=fn=>build(root,palette,fn)
 if(k==='ice'){
  pin(draw(b=>{
   for(let i=0;i<8;i++)b.box('oak',oak,0,.1+i*.088,0,1.26,.08,.72)
   for(let i=0;i<12;i++)b.box('plain',0xb6e2e8,(i%4-1.5)*.28,.84,(i%3-1)*.2,.26,.09,.19)
  }),target,chart.height(target.x,target.z))
 }else if(k==='bolts'||k==='legs'){
  const s=siteById.get('reef-salvagers')
  pin(draw(b=>{
   buoy(b)
   for(let i=-2;i<=2;i++)b.box('oak',oak,0,-2.2,i*.32,3.9,.19,.31)
   for(const x of [-1.6,1.6])for(const z of [-.61,.61]){
    b.round('oak',oak,x,-2.21,z,.14,.81,.11)
    b.round('brass',brass,x,-1.43,z,.15,.12,.15,6)
   }
  }),toWorld(s,0,54),0,s.yaw)
 }else if(['scale','pole','hat'].includes(k)){
  const s=siteById.get('portage-constable')
  pin(draw(b=>{
   b.round('brass',brass,1.6,.04,-2,.64,.22,.73)
   b.round('oak',oak,-1,0,2,.13,2)
   b.beam('oak',oak,[-2,1.65,2],[3.7,1.65,2],.09)
   for(let i=0;i<6;i++)b.box('plain',cream,i*.68,1.65,2,.18,.1,.1)
   b.round('canvas',iron,3.7,1.7,2,.37,.05)
   b.round('canvas',iron,3.7,1.75,2,.22,.21,.19)
  }),s,s.y,s.yaw)
 }else if(k!=='lamp'&&k!=='wheel')pin(draw(buoy),target)
}

function yellowBoat(root,g,gig,chart){
 const search=!gig
 const boat=rowboat({root},0,0,.7,{L:5.3,paint:search?0x882b21:0x125360,trim:cream,load:b=>{
  b.box('oak',oak,0,.31,-.48,.92,.43,.75)
  for(const x of [-.3,.3])b.box('brass',brass,x,.74,-.48,.065,.022,.75)
  b.round('oak',oak,0,.22,-1.74,.042,2.05)
  b.box('canvas',search?cream:yellow,.39,1.77,-1.74,.76,.5,.028)
  for(const z of [-1.76,-1.72]){
   b.box('canvas',search?red:oak,.39,2,z,.49,.05,.01)
   if(search)b.box('canvas',red,.39,1.82,z,.05,.39,.012)
   else b.box('canvas',oak,.39,1.84,z,.3,.15,.012)
  }
  b.lamp(0,1.16,-1.68,1.35)
 }})
 const kit={site:{id:search?'customs':'purse-'+gig.port},root:boat,toWorld:(x,z)=>({x:boat.position.x+x,z:boat.position.z+z})}
 const folk=makeFolk(kit,[{id:'hand',as:search?'clerk':'docker',dye:search?red:0x3b6a73,x:0,y:.29,z:1.34,a:PI,pose:'sit',far:170}])
 const frame=(t,eye)=>{
  const s=g.p.ship
  if(search){
   const gap=Math.max(0,s.search.until-t)
   const d=12+gap*1.65
   const a=offset(s,d,4),b=offset(s,-d,4)
   const q=chart.water(a.x,a.z)?a:b
   boat.visible=chart.water(q.x,q.z)
   boat.position.set(q.x,0,q.z)
   boat.rotation.y=-s.yaw
  }else boat.position.set(gig.x,0,gig.z)
  boat.bob(t)
  boat.position.y+=g.seaWave?.(boat.position.x,boat.position.z,g.clock)||0
  folk.update({t:g.clock,g,camera:{position:eye},night:1-(g.day??1)})
 }
 frame.close=()=>{
  folk.dispose()
  boat.removeFromParent()
  boat.traverse(o=>{
   if(o.isGoods||o.userData.shared)return
   o.geometry?.dispose()
   if(o.userData.own)o.material.dispose()
  })
 }
 return frame
}

// Only the active stretch of the job owns geometry. Retire it on step
// change, abandonment, streaming out, or loss of the lake.
export function shoalMarks(scene,chart,g,palette){
 const came=newGround((chart.source||chart).country,150,600)
 const root=new T.Group()
 scene.add(root)
 const hint=document.createElement('div')
 hint.className='shoal-watch';hint.hidden=true
 document.getElementById('hud').append(hint)
 let frame,key='',pick
 function clear(){
  hint.hidden=true
  frame?.close?.()
  root.traverse(o=>{
   if(o.isGoods||o.userData.shared)return
   o.geometry?.dispose()
   if(o.userData.own)o.material.dispose()
  })
  g.searchLamp=null
  root.clear();key='';frame=null
 }
 function draw(e,target){
  const q=g.walker||g.p.ship
  if(!q||hypot(target.x-q.x,target.z-q.z)>max(92,target.r+50))return
  // A port can hold a story scene and a local mark. Construct only the
  // tracked scene in range, otherwise the nearest one.
  const gap=hypot(target.x-q.x,target.z-q.z)
  if(e.step.trick==='duel'&&gap>target.r)return
  const distance=e.step.trick==='duel'?-2:g.p.jobs.track===e.id?-1:gap
  if(!pick||distance<pick.distance)pick={e,target,distance}
 }
 function show({e,target}){
  const k=e.step.trick,r=e.record,q=g.walker||g.p.ship,w=g.w,t=w.time
  const id=[e.id,e.index,e.step.gaff,target.wreck,e.step.frozen,k,r.cut,r.impound,r.lostGlass,r.stripped,r.forfeit,target.ring,['stern','rope','lace'].includes(k)&&lee(w).s.hull].join()
  if(came()?.(target.x-120,target.z-120,240)||id!==key){
   clear();key=id
   if(e.job.order==='wakewrights')frame=slipScene({g,e,target,chart,draw:fn=>build(root,palette,fn),pin,buoy})
   else if(e.job.order==='redwake')frame=procession({root,g,e,chart,draw:fn=>build(root,palette,fn),pin,buoy})
   else if(['nets','corks','tags'].includes(k))frame=bird(root,palette,g)
   else if(!r.cut&&['stern','rope','lace'].includes(k))frame=watch(root,palette,g)
   else if(k==='wake'||k==='shutter')frame=nightRun(root,g,k,r,target)
   else if(r.cut){
    pin(build(root,palette,b=>{
     buoy(b)
     for(let i=0;i<4;i++)b.tube('canvas',i===1?yellow:cream,[[0,-2+i*.12,-1.5],[0,-2.16+i*.12,0],[0,-2+i*.12,1.5]],.095)
    }),target)
   }else if(['ice','bolts','legs','scale','pole','hat','quay'].includes(k))props(root,palette,k,target,chart)
   else frame=sceneFor({root,g,e,target,chart,draw:fn=>build(root,palette,fn),pin,buoy})
  }
  frame?.(t,r,target)
  let text=r.held>t?'Search · Stay down for '+Math.ceil(r.held-t)+' s':instruction(k,q,w,r,target,e.step,g.p.tool)||target.name
  if(k==='wet'&&!(r.held>t))text=(pad.on?'Hold B':'Hold X')+' to dive below the yellow boards'
  if(text?.startsWith('Crouch '))text=(pad.on?'Hold B':'Hold V')+' to crouch '+text.slice(7)
  hint.hidden=!k||g.mode!=='play'&&g.mode!=='nav'
  if(hint.textContent!==text)hint.textContent=text
  hint.classList.toggle('spotted',!!r.warn)
 }
 // A search boat can come alongside while a fence or a quest is in
 // view. Keep each hull alive independently until it leaves the area.
 let fence,custom,at
 function end(){
  const s=g.p?.ship,eye=g.walker||s,near=eye&&gigNear(eye,260)
  if(at!==near){
   fence?.close();at=near
   fence=near?yellowBoat(scene,g,near,chart):null
  }
  if(s?.active&&s.search?.until>g.w.time&&hypot(s.x-eye.x,s.z-eye.z)<260){
   custom??=yellowBoat(scene,g,null,chart)
   custom(g.w.time,eye)
  }else if(custom){custom.close();custom=null}
  if(fence)fence(g.w.time,eye)
  if(pick)return show(pick)
  const ship=g.p?.ship,lot=ship?.pocket,run=lot&&runFor(lot.key)
  if(run&&ship.active&&!g.walker&&hypot(ship.x-run.x,ship.z-run.z)<250){
   if(key!==run.key){clear();key=run.key;frame=waitingGig(root,run)}
   frame(g.w.time)
   hint.hidden=g.mode!=='nav'
   hint.classList.toggle('spotted',!!lot.hail)
   const next=lot.hail?'Answer customs first · Orders':hypot(ship.x-run.x,ship.z-run.z)<74?'Slow below 5 mph · Orders to sell':'Look for the yellow pocket on the gig'
   if(hint.textContent!==next)hint.textContent=next
  }else if(key)clear()
 }
 return {draw,begin(){pick=null},end,dispose(){custom?.close();fence?.close();clear();root.removeFromParent();hint.remove()}}
}
