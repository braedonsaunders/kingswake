import {friendlySight} from './bodySpace.js'
import {dens,galeTrack} from '../shared/greatBeasts.js'
import {bowLike} from '../shared/weapons.js'
import {will} from '../shared/will.js'
import {hitPerson} from './humanImpact.js'
import {activeBell,drawBell} from './bell.js'
import {summitWind,nearbyGrove} from '../shared/grove.js'
import {barrel,obstacle,shotResult} from '../shared/cover.js'
import {sight} from './shotView.js'
import {ownShot} from './ownShot.js'
import {fieldView} from './field.js'
import {weaponHand} from './armsHands.js'
import {isThrown,melee,ammo,arrowName,thrown} from '../shared/weapons.js'
import {animalSpec,attacks,bodyHeight,threats} from '../shared/hunt.js'
import {pad} from './pad.js'
import {blows as tells} from '../shared/combat.js'
import {guns,isGun,rounds,spare} from '../shared/arms.js'
import {edgeContact,parryCue} from './edgeFeel.js'
import {kicks} from './gunPlay.js'
import {gunEffects} from './gunEffects.js'
import * as T from 'three'
import {makeCamp} from './camps.js'
import {arc as trajectory,looseArrow,arrowSpeed,bowVelocity,chainWindow,costs,fighters,focusTime,gravity,parryWindow,replyWindow} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {FLASH,GLOW,SMOKE,vapour} from './vapour.js'

const {sin,cos,PI,max,min,atan2}=Math
const {smoothstep,damp,clamp}=T.MathUtils
const V=(x,y,z)=>new T.Vector3(x,y,z)
const up=V(0,1,0)
const iron=0x333133,cedar=0x774125

// Batch the entire camp into one shadow caster. Vertex pigment follows the
// cloth folds, stained hems, split wood and the scorched faces of the stones.
const pole=new T.CylinderGeometry(1,1,1,8),block=new T.BoxGeometry()
function workshop(){
  const positions=[],colors=[],indices=[],paint=new T.Color()
  function add(geo,tint,shade){
    const start=positions.length/3,attr=geo.attributes.position
    const v=V(),base=new T.Color(tint)
    for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i)
      paint.copy(base)
      if(shade)shade(v,paint,i)
      positions.push(v.x,v.y,v.z);colors.push(paint.r,paint.g,paint.b)
    }
    for(let i=0;i<(geo.index?.count??attr.count);i++)indices.push(start+(geo.index?geo.index.getX(i):i))
  }
  function timber(a,b,r,c=cedar,end=r){
    const axis=V().subVectors(b,a)
    const rot=new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize())
    const center=a.clone().lerp(b,.5),len=axis.length()
    add(pole,c,(p,color,i)=>{
      const radius=p.y<0?r:end
      p.set(p.x*radius,p.y*len,p.z*radius).applyQuaternion(rot).add(center)
      color.multiplyScalar(.85+.22*sin(7*i))
    })
  }
  function box(x,y,z,w,h,d,tint,a=0){
    const c=cos(a),s=sin(a)
    add(block,tint,p=>p.set(x+c*w*p.x-s*h*p.y,y+s*w*p.x+c*h*p.y,z+d*p.z))
  }
  function mesh(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    const obj=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.83}))
    obj.castShadow=obj.receiveShadow=true
    return obj
  }
  return {add,timber,box,mesh}
}
// Short transient sounds sit below the game's existing recordings. Reuse
// the unlocked master gain (including mute) and stop every voice at source.
function foley(game) {
  let noise
  return m=>{
    const {ctx,master}=game.sound||{}
    if(!ctx||!master||ctx.state!=='running')return
    const at=m.at||m.pos||game.players?.find(p=>p.id===m.id)
    const dist=m.id===game.p.id?0:at?distance(at,game.p):20
    if(dist>15)return
    const scale=.72/(1+.13*dist),now=ctx.currentTime
    if(!noise){
      noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.33),ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    const pulse=(start,end,duration,gain,band=false)=>{
      const env=ctx.createGain(),source=band?ctx.createBufferSource():ctx.createOscillator()
      const node=band?ctx.createBiquadFilter():source
      if(band){source.buffer=noise;node.type='bandpass';node.Q.value=.73;source.connect(node)}
      node.frequency.setValueAtTime(start,now)
      node.frequency.exponentialRampToValueAtTime(end,now+duration)
      node.connect(env);env.connect(master)
      env.gain.setValueAtTime(.0001,now)
      env.gain.linearRampToValueAtTime(gain*scale,now+.004)
      env.gain.exponentialRampToValueAtTime(.0001,now+duration)
      source.start(now);source.stop(now+duration+.01)
      source.onended=()=>{source.disconnect();node.disconnect();env.disconnect()}
    }
    if(m.wound?.ball){
      // The crack of a seam above the report. No pitch cue or echo.
      const k=m.wound.ball
      pulse(2600+1100*k,810,.052,.23+.16*k,true)
      if(m.wound.hard)pulse(640,130,.088,.22+.24*k,true)
    }else if(m.kind==='arrow'){
      pulse(310,124,.14,.19);pulse(1200,4360,.166,.21,true)
    }else if(['parry','block','break','deflect','riposte'].includes(m.kind)){
      const pitch=m.kind==='parry'?1.19:.86
      pulse(960*pitch,818*pitch,.18,.064);pulse(1945*pitch,1916*pitch,.34,.048)
      pulse(2760*pitch,2560*pitch,.19,.036);pulse(3700,1900,.15,.21,true)
    }else if(['miss','bash','dodge'].includes(m.kind)){
      pulse(612,174,.29,.28,true)
    }else if(m.n){
      pulse(144,41,m.fatal?.31:.21,.24)
      pulse(810,84,.18,.38,true)
    }
  }
}

// How hard each kind of blow lands: what it does to the man, how long the blade
// is held in him, and what it throws off.
const blows={
  cut:{force:3,stop:.055,power:1},heavy:{force:4.7,stop:.11,power:1.65},counter:{force:4.4,stop:.13,power:1.8},
  finish:{force:4,stop:.12,power:1.6},break:{force:3.4,stop:.1,power:1.3,clash:true},smash:{force:4,stop:.1,power:1.9,blunt:true},
  pierce:{force:3,stop:.04,power:1.15},head:{force:3.3,stop:.06,power:1.7},riposte:{force:3.6,stop:.09,power:1.5},ram:{force:4.6,stop:0,power:2,blunt:true},
  deflect:{stop:.075,power:.35,clash:true},parry:{stop:.13,power:1.5,clash:true},block:{stop:.04,power:.4,clash:true},crack:{power:.3,clash:true}
}
const loud=k=>k==='rifle'?.94:1
const mailed=/captain|vanguard|outrider|guard/
// The way a blow is travelling, in the ground plane: away from whoever struck
// it, and across for a cut that comes round from one side.
function course(game,m){
  const p=m.id===game.p.id?game.p:game.players?.map(q=>q.travel?{...q,...q.travel}:q).find(q=>q.id===m.id)||game.p
  const from=m.pos||p,dx=m.at.x-from.x,dz=m.at.z-from.z,d=Math.hypot(dx,dz)||1
  const side=melee(p.tool)&&!['smash','head','pierce'].includes(m.kind)?p.chain===2?1:p.chain===3?0:-1:0
  const x=dx/d+cos(p.yaw||0)*side*.62,z=dz/d+sin(p.yaw||0)*side*.62,l=Math.hypot(x,z)||1
  return m.wound?{x:m.wound.x,z:m.wound.z,side,p}:{x:x/l,z:z/l,side,p}
}

// Camera emphasis for the last blow. Shared bodies are drawn in remains.js.
function fallen(game){
 let slow=-9
 return {event(m){
  if(!m.fatal||m.gun||game.reduceCombat||m.id!==game.p.id)return
  const e=game.w.enemies.find(o=>o.id===m.enemy)
  if(e?.group&&!game.w.enemies.some(o=>o!==e&&o.hp>0&&o.group===e.group))slow=game.clock
 },slow:()=>game.clock-slow}
}

// A streak of light behind an edge that is not ours to swing.
function wakes(scene){
  const pool=[],N=11,index=[]
  for(let i=1;i<N;i++){const k=i*2;index.push(k-2,k-1,k,k,k-1,k+1)}
  const a=V(),b=V()
  function make(){
    const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage),shade=new Float32Array(N*6)
    for(let i=0;i<N;i++){const k=(1-i/(N-1))**1.7;for(let c=0;c<3;c++){shade[i*6+c]=.1*k;shade[i*6+3+c]=k}}
    g.setAttribute('position',position);g.setAttribute('color',new T.BufferAttribute(shade,3));g.setIndex(index)
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
    mesh.name='Blade wake';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
    const w={mesh,position,id:null,n:0,fade:0};pool.push(w);return w
  }
  return (dt,list,now)=>{
    for(const w of pool)w.seen=false
    for(const [e,who] of list){
      const cutting=e.move!=='arrow'&&(now-(e.swung??-9)<.2||e.wind&&e.wind-now<.14)
      if(!cutting||!who.edge?.(a,b))continue
      let w=pool.find(o=>o.id===e.id)||pool.find(o=>o.id===null)
      if(!w){if(pool.length>5)continue;w=make()}
      if(w.id!==e.id){w.id=e.id;w.n=0}
      w.seen=true;w.fade=1
      const p=w.position.array;p.copyWithin(6,0,(N-1)*6);p.set([a.x,a.y,a.z,b.x,b.y,b.z],0)
      w.n=min(N,w.n+1);w.position.needsUpdate=true
      w.mesh.material.color.setHex(e.move==='crush'?0xff7a30:0xbfd2e6)
    }
    for(const w of pool){
      if(w.id===null)continue
      if(!w.seen){
        w.fade-=dt*7
        if(w.fade<=0){w.id=null;w.n=0;w.mesh.visible=false;continue}
      }
      w.mesh.visible=w.n>2;w.mesh.geometry.setDrawRange(0,(w.n-1)*6)
      w.mesh.material.opacity=.5*w.fade
    }
  }
}

function star(){
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d'),im=g.createImageData(128,128)
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const u=Math.abs(x-63.5)/64,v=Math.abs(y-63.5)/64,r=Math.hypot(u,v)
    const k=max(0,1-r)**2*(.03/(u+.03)*.03/(v*.06+.03)+.03/(v+.03)*.03/(u*.06+.03)+.05/(r*r+.05)*.5)
    im.data.set([255,255,255,255*min(1,k)],(y*128+x)*4)
  }
  g.putImageData(im,0,0)
  return new T.CanvasTexture(c)
}

function effects(scene,game) {
  const arrows=new Map(),bits=[],drops=[],dust=[],work=workshop()
  work.timber(V(0,-.77,0),V(0,0,0),.009,0xc08e4d)
  work.timber(V(0,-.058,0),V(0,.034,0),.027,iron,.001)
  for(const s of [-1,1])work.box(s*.012,-.716,0,.025,.106,.006,0xe4c99e,s*-.115)
  const arrow=work.mesh()
  const many=(geo,material,n,name)=>{
    const m=new T.InstancedMesh(geo,material,n)
    m.name=name;m.frustumCulled=false;m.count=0;m.visible=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m)
    return m
  }
  const sparks=many(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),170,'Sparks')
  const wet=many(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.42}),90,'Drops')
  const air=vapour(90,{close:true});scene.add(air.mesh)
  let firstAir=true
  const wake=wakes(scene),shine=star(),glints=[]
  const dummy=new T.Object3D(),color=new T.Color(),d=V(),eye=V()
  const rnd=()=>Math.random()-.5
  const puff=(kind,x,y,z,v,tint,size,time,o={})=>dust.length<90&&dust.push({kind,x,y,z,vx:v[0],vy:v[1],vz:v[2],tint,size,time,age:0,seed:Math.random(),alpha:1,grow:1.6,drag:3,...o})
  // Earth and leaf mould knocked up by something heavy.
  const fields=fieldView(scene,game,puff)
  function dirt(x,y,z,k=1){
    for(let i=0;i<4;i++)puff(SMOKE,x+rnd()*.7,y+.1,z+rnd()*.7,[rnd()*1.6*k,.35+.4*Math.random(),rnd()*1.6*k],[.52,.43,.32],.2+.16*k,.9+.5*Math.random(),{alpha:.3,grow:2.2})
  }
  game.coldMist=(x,y,z,k,dx,dz)=>puff(SMOKE,x,y,z,[dx,.17,dz],[.72,.85,.91],k,1.64,{alpha:.26,grow:2.42,drag:1.16})
  game.rockDust=(x,y,z,k)=>{
    for(let i=0;i<3;i++)puff(SMOKE,x+rnd(),y+.34,z+rnd(),[k*(1.4+2*rnd()),k*(.6+Math.random()),2*k*rnd()],
     [.79,.62,.54],k*(.68+.56*Math.random()),1.02+.51*Math.random(),{alpha:.47,grow:1.94,drag:1.45})
  }
  function shower(o,way,n,speed){
    for(let i=0;i<n;i++){
      const v=V().randomDirection().multiplyScalar(speed*(.25+Math.random()*.75))
      v.x+=way.x*speed*.45;v.z+=way.z*speed*.45;v.y+=1.5
      bits.push({v,p:o.clone(),life:.16+Math.random()**2*.62,paint:i%4===0?0xfff3d0:i%2?0xffb84c:0xff8a2a})
    }
    if(bits.length>170)bits.splice(0,bits.length-170)
  }
  function bleed(o,way,n,speed){
    if(game.options?.blood===false)return
    for(let i=0;i<n;i++){
      const v=V(way.x+rnd()*.8,.35+Math.random()*.5,way.z+rnd()*.8).multiplyScalar(speed*(.3+Math.random()))
      drops.push({v,p:o.clone(),life:.9,size:.006+.011*Math.random()**2})
    }
    if(drops.length>90)drops.splice(0,drops.length-90)
    puff(SMOKE,o.x,o.y,o.z,[way.x*1.1,.25,way.z*1.1],[.34,.03,.02],.1,.32,{alpha:.36,grow:1.8})
  }
  const flash=(o,k,warm=true)=>{
    puff(FLASH,o.x,o.y,o.z,[0,0,0],[1,1,1],.28*k,.09,{alpha:.55,grow:.8})
    puff(GLOW,o.x,o.y,o.z,[0,0,0],warm?[1.5,.7,.2]:[.7,.8,1],1.1*k,.13,{alpha:.5,grow:.4})
  }
  function event(m){
    if(m.kind==='burst'){
      if(game.reduceCombat||distance(game.p,m.at)>62)return
      const {x,y,z}=m.at
      flash({...m.at,y:y+.4},3,true)
      for(let i=0;i<16;i++)puff(SMOKE,x,y+.4,z,[rnd()*11,Math.random()*6,rnd()*11],[.4,.36,.31],1.25,1.35,{alpha:.63,grow:2})
      return
    }
    if(m.kind==='arrow'){
      const object=ammo[m.arrow]?new T.Group():arrow.clone()
      if(ammo[m.arrow]){const shaft=weaponHand(m.arrow);shaft.rotation.x=PI/2;object.add(shaft)}
      scene.add(object)
      arrows.set(m.shot,{object,...m,t:0})
    }else if(m.kind==='stick'){
      const shot=arrows.get(m.shot)
      if(!shot)return
      if(m.ground){
        shot.embedded=5
        shot.object.position.copy(m.at)
      }else{
        scene.remove(shot.object);arrows.delete(m.shot)
      }
    }else if(!game.reduceCombat&&m.at&&distance(game.p,m.at)<(m.gun?210:35)&&m.kind!=='miss'){
      const blow=blows[m.kind],foe=game.w.enemies.find(e=>e.id===m.enemy)||game.w.justice?.guards?.find(e=>e.id===m.enemy)
      const taken=m.kind==='hurt'||m.kind==='crack',way=course(game,m)
      const origin=V().copy(m.at)
      // Where the edge meets him, which is on our side of him.
      if(m.from)origin.lerp(m.from,min(.52,.82/max(.1,distance(m.at,m.from))))
      else if(m.kind!=='pierce'&&m.kind!=='head'){
        const to=distance(way.p,m.at)||1
        origin.x+=(way.p.x-m.at.x)/to*.24;origin.z+=(way.p.z-m.at.z)/to*.24;origin.y+=.06+rnd()*.2
      }
      if(taken&&m.kind==='hurt'&&m.id===game.p.id)return
      const heavy=m.wound?.hard||blow?.power>1.4
      if(m.wood){
        puff(SMOKE,origin.x,origin.y,origin.z,[way.x,.4,way.z],[.67,.42,.2],.2,.28,{alpha:.45,grow:1.6})
      }else if(blow?.clash){
        shower(origin,way,heavy?38:24,heavy?7:5.4);flash(origin,heavy?1.25:.8)
      }else if(m.wound?.ball){
        // Fibres kick out towards the eye. A few darker flecks carry
        // through the coat in the direction the ball was travelling.
        const k=m.wound.ball,r=min(1.54,1+distance(game.p,origin)*.009)
        const speed=1.1+2*k,at=origin.addScaledVector(V(way.x,0,way.z),-.07)
        for(let i=-1;i<=1;i++){
          const across=i*speed*.55
          puff(SMOKE,at.x,at.y,at.z,[-way.x+way.z*across,.44+rnd(),-way.z-way.x*across],
            i?[.47,.36,.25]:[.8,.73,.58],(.063+.071*k)*r,.14+.07*k,{alpha:i?.24:.42,grow:1.48,drag:5})
        }
        for(let i=0;i<3+5*k&&drops.length<86;i++){
          const v=V(rnd()*3-way.x,.32+Math.random(),rnd()*3-way.z).multiplyScalar(.7+k)
          drops.push({p:at.clone(),v,life:.17+.08*Math.random(),size:.009*r,aspect:2,flat:.32,tint:i%2?0x594333:0xbeac8c})
        }
        if(m.wound.hard)bleed(at,way,Math.round(2+3*k),speed*.68)
      }else{
        if(!blow?.blunt)bleed(origin,way,m.fatal?20:heavy?15:9,heavy?3.4:2.6)
        if(foe&&mailed.test(foe.kind||''))shower(origin,way,heavy?16:9,4.6)
        puff(SMOKE,origin.x,origin.y,origin.z,[way.x*.9,.2,way.z*.9],[.62,.55,.45],heavy?.15:.1,.4,{alpha:.13,grow:2})
        if(heavy)flash(origin,.7)
      }
    }
  }
  // The instant to answer is written on the blade.
  function glint(who,tip,harsh){
    const m=new T.Sprite(new T.SpriteMaterial({map:shine,color:harsh?0xff5a2a:0xfff0c0,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}))
    m.renderOrder=40;m.name='Glint';scene.add(m);glints.push({m,who,age:0,harsh});m.position.copy(tip)
  }
  const warned=new Map(),tip=V(),hilt=V()
  function update(dt){
    fields(dt)
    const crag=game.wild?.live.get(galeTrack)
    if(crag&&game.walker&&game.clock>=(crag.drift||0)){
      const q=game.walker,wind=summitWind(game.w,game.t,q,game.w.time,true)
      crag.drift=game.clock+.058
      if(wind){
        const run=wind.warning?5:13
        // Lift litter from the ground ahead of the eye, so a hunter
        // facing into the gust sees the first rush even on bare stone.
        for(let i=0;i<6;i++){
          const side=rnd()*10,lead=3+Math.random()*5
          const x=q.x+sin(q.yaw)*lead+cos(q.yaw)*side-wind.x*1.7
          const z=q.z-cos(q.yaw)*lead+sin(q.yaw)*side-wind.z*1.7
          const y=game.t.height(x,z)+.22,vx=wind.x*run,vz=wind.z*run
          if(i<2)puff(SMOKE,x,y,z,[vx,1.5,vz],[.74,.67,.52],1.36,.92,{alpha:.42,grow:1.68,drag:.5})
          if(drops.length<90)drops.push({p:V(x,y,z),v:V(vx+rnd()*4,3.9+Math.random()*3,vz+rnd()*4),life:.88,size:.022,aspect:5,flat:.6,tint:i%2?0xb48442:0x595829})
        }
      }
    }
    const cinder=game.wild?.live.get('den:cinderback/0')
    if(cinder?.at?.d<84&&game.clock>=(cinder.ash||0)){
      const {x,y,z,speed}=cinder.at,heat=cinder.heat||0
      cinder.ash=game.clock+.106
      const dx=rnd()*1.65,dz=rnd()*1.7
      if(cinder.cooled){
        puff(SMOKE,x+dx,y+3.18,z+dz,[.5,1.8,.3],[.87,.88,.84],.73,1.62,{alpha:.54,grow:1.69,drag:.65})
      }else if(heat>.12){
        puff(SMOKE,x+dx,y+3.28,z+dz,[.43,1.18,.11],[.22,.19,.17],.58,2.37,{alpha:.24,grow:1.8,drag:.47})
        for(const s of [-1,1]){
          const a=cinder.yaw
          puff(GLOW,x+s*Math.cos(a)*1.04,y+2.38+dx*.61,z+s*Math.sin(a)*1.04,[0,.18,0],[1.55,.32,.053],.93,.28,{alpha:.31*heat})
        }
      }
      puff(SMOKE,x+dx*5,y+3.04,z+dz*5,[.36,-1,.11],[.56,.54,.49],.052,2.9,{alpha:.79,grow:-.41,drag:.23})
      if(speed>.2)for(let j=0;j<3;j++)puff(SMOKE,x+dx+rnd(),y+1.4+rnd(),z+dz,[rnd(),-.93,rnd()],[.55,.53,.48],.054,1.68,{alpha:.87,grow:-.38,drag:.34})
    }
    for(const [id,a] of arrows){
      if(a.embedded!=null){
        a.embedded-=dt
        if(a.embedded>0)continue
      }else if(a.t<a.life+.24){
        a.t+=dt
        const t=min(a.life,a.t)
        a.object.position.copy(trajectory(a.pos,a.v,t))
        d.copy(a.v);d.y-=gravity*t
        a.object.quaternion.setFromUnitVectors(up,d.normalize())
        continue
      }
      scene.remove(a.object);arrows.delete(id)
    }
    const now=game.w.time,list=game.fighters?.()||[]
    if(!game.reduceCombat)wake(dt,list,now)
    for(const [e,who] of list){
      if((e.danger||e.kind==='mauler')&&distance(e,game.p)<24){
        const slam=e.move==='crush'&&e.kind==='mauler'&&now-e.swung<.26&&who.slam!==e.swung
        const foot=e.danger&&e.walk>.3&&!(who.footAt>game.clock)
        if(foot||slam){
          who.footAt=game.clock+.42
          const x=e.x-(slam?sin(e.angle)*1.7:0),z=e.z-(slam?cos(e.angle)*1.7:0)
          if(!e.deck)dirt(x,e.y,z,slam?1.5:.29)
          game.sound?.emit?.(slam?'thud':'stamp',{at:{x,y:e.y,z},v:slam?1.2:.45})
          if(slam){
            who.slam=e.swung
            const force=1-distance(e,game.p)/9
            if(force>0&&!game.reduceCombat){
              game.maulAt=game.clock;game.maulForce=force
              pad.rumble(.56*force,.27*force,135)
            }
          }
        }
      }
      const left=e.wind-now,due=e.wind&&e.target===game.p.id&&e.move!=='arrow'&&parryCue(game.p,e.move,left,atan2(e.x-game.p.x,game.p.z-e.z)-game.p.yaw)
      if(!game.reduceCombat&&due&&warned.get(e.id)!==e.wind&&who.edge?.(hilt,tip)){
        warned.set(e.id,e.wind);glint(who,tip,e.move==='crush');game.sound?.emit?.('glint',{v:e.move==='crush'?.75:.5,at:{x:e.x,y:e.y+1.4,z:e.z}})
      }
    }
    if(warned.size>40)warned.clear()
    for(let i=glints.length-1;i>=0;i--){
      const q=glints[i];q.age+=dt
      const u=q.age/.26
      if(u>=1){scene.remove(q.m);q.m.material.dispose();glints.splice(i,1);continue}
      if(q.who.edge?.(hilt,tip))q.m.position.copy(tip)
      const k=sin(PI*min(1,u*1.05))**.6*(q.harsh?1.15:.9);q.m.scale.setScalar(max(.01,k));q.m.material.rotation=.5*u;q.m.material.opacity=min(1,k*1.2)
    }
    let n=0
    for(const b of bits){
      b.life-=dt
      if(b.life<=0)continue
      b.p.addScaledVector(b.v,dt);b.v.y-=dt*11;b.v.multiplyScalar(1-dt*1.1)
      const g=game.t.height(b.p.x,b.p.z)+.01
      if(b.p.y<g&&b.v.y<0){b.p.y=g;b.v.y*=-.42;b.v.x*=.7;b.v.z*=.7}
      const fade=min(1,b.life*5)
      dummy.position.copy(b.p)
      dummy.scale.set(.0055*fade,min(.13,.0135*b.v.length())*fade,.0055*fade)
      dummy.quaternion.setFromUnitVectors(up,d.copy(b.v).normalize())
      dummy.updateMatrix()
      sparks.setMatrixAt(n,dummy.matrix)
      sparks.setColorAt(n,color.setHex(b.paint).multiplyScalar(2.6*fade))
      bits[n++]=b
    }
    bits.length=sparks.count=n
    sparks.visible=!!n
    if(n)sparks.instanceColor.needsUpdate=sparks.instanceMatrix.needsUpdate=true
    n=0
    for(const b of drops){
      b.life-=dt
      if(b.life<=0)continue
      if(b.leaf){b.v.x+=dt*5*cos(b.life*10);b.v.y=-1.55}
      else b.v.y-=dt*9.8
      b.p.addScaledVector(b.v,dt)
      if(b.p.y<game.t.height(b.p.x,b.p.z))continue
      const l=b.v.length()
      dummy.position.copy(b.p);dummy.scale.set(b.size,b.size*(b.aspect||1+l*.42),b.size*(b.flat||1))
      dummy.quaternion.setFromUnitVectors(up,d.copy(b.v).normalize());dummy.updateMatrix()
      wet.setMatrixAt(n,dummy.matrix);wet.setColorAt(n,color.setHex(b.tint??0x4c0705));drops[n++]=b
    }
    drops.length=wet.count=n;wet.visible=!!n
    if(n)wet.instanceColor.needsUpdate=wet.instanceMatrix.needsUpdate=true
    n=0
    for(const p of dust){
      if((p.age+=dt)>=p.time)continue
      const k=Math.exp(-dt*p.drag)
      p.vx=p.vx*k+(p.wx||0)*(1-k);p.vz=p.vz*k+(p.wz||0)*(1-k);p.vy*=k
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
      dust[n++]=p
    }
    dust.length=n;air.begin()
    for(const p of dust){
      const u=p.age/p.time,size=p.size*(1+p.grow*(1-(1-u)**2.6))
      air.add(p.kind,p.x,p.y,p.z,size,p.seed,u,p.alpha*(p.kind===SMOKE?min(1,p.age*18)*(1-u*u):1-u),p.tint)
    }
    // Compile the shared dust and spray pass on landing, well before
    // the first rock comes down. The first billow has no area or ink.
    if(firstAir){air.add(SMOKE,0,0,0,0,0,0,0,[0,0,0]);firstAir=false}
    air.end()
  }
  // The archer commits to a line before shooting. Track time to contact
  // along that line, removing the warning as soon as a sidestep clears it.
  function incoming(p){
    let threat
    for(const shot of arrows.values()){
      if(!shot.hostile||shot.embedded)continue
      const {pos,v}=shot
      const t=((p.x-pos.x)*v.x+(p.z-pos.z)*v.z)/(v.x*v.x+v.z*v.z)
      if(!(t>shot.t)||t>shot.life||threat&&t-shot.t>=threat.remain)continue
      const q=trajectory(pos,v,t)
      if(distance(q,p)<.84&&q.y>p.y-.18&&q.y<p.y+2.2)threat={pos,remain:t-shot.t}
    }
    return threat
  }
  return {event,update,incoming,dirt,puff,shower,drops}
}

const ivory='#f9ecc7',hazard='#ff9259',accent='#ffc56b',safe='#84e0cc'
const cues={finish:'MARK CONSUMED',evade:'EVADED',smash:'STAGGER',parry:'PARRY',counter:'COUNTER',block:'BLOCK',break:'GUARD BROKEN',
  crack:'GUARD HIT',deflect:'DEFLECTED',head:'MARKSMAN',riposte:'RIPOSTE'}
// The rifle's telescope, once the eye is at it: a black ring, a wire and nothing else.
function scopeGlass(hud){
  if(!hud?.append)return()=>{}
  const el=document.getElementById('gun-glass')||document.createElement('div');el.id='gun-glass';el.hidden=true;el.style.cssText='position:absolute;inset:0;pointer-events:none'
  el.innerHTML='<svg style="width:100%;height:100%" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="gun-rim"><stop offset=".9" stop-opacity="0"/><stop offset=".965" stop-opacity=".55"/><stop offset="1" stop-opacity="1"/></radialGradient></defs><circle r="86" fill="url(#gun-rim)"/><path fill="#020202" fill-rule="evenodd" d="M-1000-1000H1000V1000H-1000ZM85 0A85 85 0 1 0-85 0A85 85 0 1 0 85 0Z"/><path stroke="#0b0b0b" stroke-width=".34" d="M-85 0H-3M3 0H85M0-85V-3M0 3V85"/><path stroke="#0b0b0b" stroke-width="1.6" d="M-85 0H-34M34 0H85M0 34V85"/><circle r=".5" fill="#0b0b0b"/><path stroke="#0b0b0b" stroke-width=".34" d="M-3 9H3M-2.2 18H2.2M-1.5 27H1.5"/></svg>'
  hud.prepend(el);let last=0
  return k=>{const v=k>.72?Math.min(1,(k-.72)/.2):0;if(v===last)return;last=v;el.hidden=!v;el.style.opacity=v}
}
// Resolve wounded non-combatants through the same ids used in sight().
// No extra position messages or floating labels over healthy townspeople.
function wounded(scene,w,p,near){
 const keys=new Map()
 for(const id in w.casualties){
  const c=w.casualties[id]
  if(c.hp>0&&c.heal>w.time)keys.set(id,c)
 }
 for(const v of w.traffic||[])if(v.hp>0)keys.set(v.id,v)
 if(!keys.size)return
 const matrix=scene.matrix.clone()
 function append(id,m){
  const c=keys.get(id)
  if(!c)return
  const e=m.elements,x=e[12],z=e[14]
  if(Math.hypot(p.x-x,p.z-z)<18)near.push({id,x,y:e[13],z,hp:c.hp,full:c.full||57,name:c.name||'',civilian:true})
  keys.delete(id)
 }
 scene.traverseVisible(o=>{
  if(o.shotId!=null)append(o.shotId,o.matrixWorld)
  if(o.shotCrowd)for(let i=0;i<o.count;i++)if(keys.has(o.shotIds[i])){
   o.getMatrixAt(i,matrix);append(o.shotIds[i],matrix.premultiply(o.matrixWorld))
  }
 })
}
function combatHUD(game,scene) {
  const hud=document.querySelector('#hud')
  const canvas=document.getElementById('combat-cues')||document.createElement('canvas'),glass=scopeGlass(hud)
  canvas.id='combat-cues'
  canvas.style.pointerEvents='none'
  if(hud)hud.append(canvas)
  const ctx=canvas.getContext('2d'),coord=V(),lag=new Map(),tally=[]
  // While a gun is out: where the shots will go, and how many are left. Down the
  // sights the sights themselves say it.
  let bar={x:0,y:0},measured=-9,shy=1,dotless=false,still=null
  function gunHUD(dt,camera,text){
    const {p,gun,clock}=game,k=p.tool,g=guns[k],n=gun?gun.left(k):rounds(p,k),more=spare(p),cy=innerHeight/2
    shy=damp(shy,game.aim||gun?.load||game.lean?.run&&game.pace>.65?1:0,14,dt)
    if(shy<.97&&!p.guard){
      const spread=Math.tan(g.wide)*cy/Math.tan(camera.fov*PI/360)+90*(gun?.gun.x||0),r=clamp(spread,7,cy*.3)
      ctx.globalAlpha=.85*(1-shy)
      ctx.strokeStyle=ivory;ctx.lineWidth=1.8;ctx.beginPath()
      for(let i=0;i<4;i++){const a=i*PI/2,x=innerWidth/2;ctx.moveTo(x+r*cos(a),cy+r*sin(a));ctx.lineTo(x+(r+7)*cos(a),cy+(r+7)*sin(a))}
      ctx.stroke();ctx.globalAlpha=1
    }
    if(clock-measured>.5||clock<measured){
      measured=clock;const b=document.getElementById('bar')?.getBoundingClientRect()
      bar=b?.width?{x:b.right+16,y:b.top+b.height/2}:{x:innerWidth/2+230,y:innerHeight-40}
    }
    ctx.textAlign='left';ctx.fillStyle=n?ivory:hazard;ctx.font='600 26px "Barlow Condensed",sans-serif'
    ctx.fillText(n,bar.x,bar.y+8)
    const w=ctx.measureText(n).width;ctx.font='500 15px "Barlow Condensed",sans-serif';ctx.fillStyle=more?'#d8cbaacc':hazard
    ctx.fillText('/ '+more,bar.x+w+6,bar.y+8)
    if(gun?.load?.k===k){
      const frac=clamp(gun.load.t/max(.01,gun.load.T),0,1),cx=innerWidth/2
      ctx.beginPath();ctx.arc(cx,cy,15,0,PI*2);ctx.lineWidth=3;ctx.strokeStyle='#1914109c';ctx.stroke()
      ctx.beginPath();ctx.arc(cx,cy,15,-PI/2,-PI/2+frac*PI*2);ctx.lineWidth=2;ctx.strokeStyle=accent;ctx.stroke()
      ctx.font='600 13px "Barlow Condensed",sans-serif';ctx.fillStyle=accent;ctx.fillText('Reloading',bar.x,bar.y-14)
    }
    ctx.textAlign='center'
    if(!n&&!more&&clock-(gun?.dry??-9)<2)text('No Ammo',innerWidth/2,cy+88,hazard,15)
  }
  function draw(dt,camera,charge,incoming){
    const {p,w,clock,feedback}=game
    const t=w.time
    const cx=innerWidth/2,cy=innerHeight/2
    const hit=clock-(feedback?.mark??feedback?.time??-20)
    const near=w.enemies.concat(threats(w),Object.values(w.tracks||{}).filter(e=>!e.target&&e.hp>0&&e.hp<(animalSpec(e.kind)?.hp||0))).filter(e=>distance(e,p)<(e.danger||e.den?45:18)&&e.hp>0&&!e.calm)
    wounded(scene,w,p,near)
    const bell=activeBell(game)
    const inHand=!p.down&&!game.swim&&!game.walker?.ride&&!game.walker?.rung&&(!game.walker?.row||game.skiffs?.armed())&&!game.balloons?.riding&&!game.scope?.on
    const blood=p.blood&&(p.untilBlood>t||will(p).now<will(p).max||t-p.gifts?.[p.blood]?.at<3.2)
    const shown=game.mode==='play'&&(blood||bell||tally.length||p.stamina<100||near.length||inHand&&(isGun(p.tool)||isThrown(p.tool)||bowLike(p.tool))||hit<.73||incoming)
    canvas.hidden=!shown
    document.getElementById('reticle')?.classList.toggle('friendly',game.mode==='play'&&!p.down&&friendlySight(scene,camera,w))
    // The sights are the mark then, and the dot would only lie on top of them.
    const sighted=game.mode==='play'&&inHand&&!!game.aim&&isGun(p.tool)&&(guns[p.tool].scope||!game.gun?.load);if(sighted!==dotless){dotless=sighted;document.getElementById('reticle')?.style.setProperty('visibility',sighted?'hidden':'')}
    glass(game.mode==='play'&&!game.clean&&inHand?game.gun?.scoped||0:0)
    if(!shown){still=null;return}
    const ratio=min(devicePixelRatio,1.5)
    if(canvas.width!==Math.round(2*cx*ratio)||canvas.height!==Math.round(2*cy*ratio)){
      canvas.width=Math.round(2*cx*ratio);canvas.height=Math.round(2*cy*ratio)
      still=null;canvas.style.width='100%';canvas.style.height='100%'
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    // A steady reticle and an unchanged round count can stay on the glass.
    const gun=game.gun
    if(gun&&inHand&&isGun(p.tool)&&!game.aim&&!p.guard&&!gun.load&&!game.lean?.run&&shy<.001&&!gun.gun.x&&clock-gun.dry>2&&
      !blood&&!bell&&!near.length&&!tally.length&&p.stamina>=100&&hit>=.73&&!incoming){
      const n=gun.left(p.tool),more=spare(p)
      if(still&&still.k===p.tool&&still.n===n&&still.more===more&&still.fov===camera.fov&&clock>=measured&&clock-measured<=.5)return
      still={k:p.tool,n,more,fov:camera.fov}
    }else still=null
    ctx.clearRect(0,0,innerWidth,innerHeight)
    ctx.lineCap='round';ctx.shadowBlur=4;ctx.shadowColor='#100b08'
    const arc=(r,a,b,c,thickness)=>{
      ctx.beginPath();ctx.arc(cx,cy,r,a,b)
      ctx.lineWidth=thickness;ctx.strokeStyle=c;ctx.stroke()
    }
    const text=(msg,x,y,color,size=15,avoid)=>{
      ctx.font='600 '+size+'px "Barlow Condensed",sans-serif';ctx.textAlign='center'
      if(avoid?.width){
        const m=ctx.measureText(msg)
        if(x+m.actualBoundingBoxRight>avoid.left&&x-m.actualBoundingBoxLeft<avoid.right&&
           y+m.actualBoundingBoxDescent>avoid.top&&y-m.actualBoundingBoxAscent<avoid.bottom)y=avoid.bottom+m.actualBoundingBoxAscent+5
      }
      ctx.fillStyle=color;ctx.fillText(msg,x,y)
    }
    for(const id of lag.keys())if(!near.some(e=>e.id===id))lag.delete(id)
    const boxes=[]
    let warning,deadline=Infinity
    const warn=(from,remaining,move,r,progress)=>{
      const bearing=atan2(from.x-p.x,p.z-from.z)-p.yaw-PI/2
      if(remaining<=0)return
      // A roll on foot is no help in a canoe. Keep the actual
      // manoeuvre on screen right through the last beat.
      const water=dens[from.den]?.water
      const timed=!water&&parryCue(p,move,remaining,bearing+PI/2)
      const color=timed?safe:move==='crush'?hazard:accent
      const off=bearing+PI/2-Math.round((bearing+PI/2)/(2*PI))*2*PI
      arc(r,bearing-.61,bearing+.61,'#180f09cc',timed?9:5)
      if(timed){
        const span=.61*remaining/parryWindow
        arc(r,bearing-span,bearing+span,color,6)
      }else arc(r,bearing-.61,bearing-.61+progress*1.22,color,3)
      arc(r,bearing-.014,bearing+.014,ivory,6)
      // Somebody who cannot be seen is said again, further out and larger, where
      // the eye is not busy.
      if(Math.abs(off)>.8){
        const R=min(cx,cy)*.62,k=.3+.7*progress
        arc(R,bearing-.3,bearing+.3,'#180f09cc',13)
        arc(R,bearing-.3*k,bearing+.3*k,color,8)
        const x=cx+(R+22)*cos(bearing),y=cy+(R+22)*sin(bearing)
        ctx.save();ctx.translate(x,y);ctx.rotate(bearing);ctx.fillStyle=color
        ctx.beginPath();ctx.moveTo(-9,-13);ctx.lineTo(10,0);ctx.lineTo(-9,13);ctx.closePath();ctx.fill();ctx.restore()
      }
      if(remaining>=deadline)return
      deadline=remaining
      const label=(attacks[move]?.label||tells[move]?.[4]||'').toUpperCase()
      const dodge=!water&&!['crosswind','stoop','wingbeat'].includes(move)&&(move==='shot'||!melee(p.tool)||!timed&&remaining<=parryWindow)
      warning={side:Math.abs(off)<.8?'':Math.abs(off)>2.3?'BEHIND · ':off>0?'RIGHT · ':'LEFT · ',label:timed?'PARRY':dodge?'DODGE':label,color}
    }
    if(incoming)warn(incoming.pos,incoming.remain,'arrow',69,1-clamp(incoming.remain,0,1))
    near.sort((a,b)=>distance(a,p)-distance(b,p))
    game.oldBlood?.draw(ctx,camera,text,near.find(e=>e.den&&!e.index))
    for(const e of near){
      const d=distance(e,p)
      const raised=e.beast&&e.kind==='bear'&&(e.warn||e.move==='maul'&&e.wind)
      coord.set(e.x,e.y+bodyHeight(e)*(raised?1.67:e.danger?e.size:1)+.21,e.z).project(camera)
      const danger=e.move==='rockfall'&&d<16||(e.move==='heave'||e.move==='caststake')&&e.aim&&distance(e.aim,p)<4
      const active=e.target===p.id||danger
      if(e.warn&&near.some(o=>o.target===p.id&&!o.warn))continue
      if(active&&e.warn&&!warning)warning={side:'',label:e.kind==='wolf'?'WOLVES · KEEP THEM IN SIGHT':e.name.toUpperCase()+' · BACK AWAY',color:accent}
      // The server locks a charge to a line, not a distance. Closing
      // on the animal brings contact forward from the first estimate.
      const rush=e.den&&e.wind&&attacks[e.move]?.speed
      const remain=rush?max(0,e.launch-t)+max(0,d-attacks[e.move].reach)/rush:e.wind-t
      const progress=clamp(1-remain/(e.duration||.8),0,1)
      const color=parryCue(p,e.move,remain,atan2(e.x-p.x,p.z-e.z)-p.yaw)?safe:e.move==='crush'?hazard:accent
      const aimed=active&&e.wind&&remain>-.04
      // In the gap between Grubb's two cuts there is still time to
      // step away. Only the actual wind-up gets the parry signal.
      if(active&&e.group==='den-keep'&&e.move==='pair'&&!e.wind&&e.follow>t&&d<2.28)warn(e,tells.return[0],'return',56,0)
      if(aimed&&e.move!=='arrow')warn(e,remain,e.move,56,progress)
      if(aimed&&e.move==='arrow'&&!incoming)warn(e,remain+d/17,e.move,69,progress*.48)
      if(e.den||e.warn||coord.z<0||coord.z>1||Math.abs(coord.x)>1||d<.6)continue
      const x=(1+coord.x)*cx
      let y=(1-coord.y)*cy
      const maxHP=e.full||animalSpec(e.kind)?.hp||fighters[e.kind]?.hp||80
      if(d>(e.danger||w.encounters?.[e.group]?.runner===e.id?45:10)&&!e.target&&e.hp>=maxHP)continue
      const eye=camera.position
      coord.set(e.x,e.y+(e.beast?bodyHeight(e)*.8:1.44),e.z)
      if(obstacle(game,eye,coord,[]))continue
      for(let i=0;i<3&&boxes.some(q=>Math.abs(q.x-x)<111&&Math.abs(q.y-y)<44);i++)y-=46
      if(y<61||y>cy*1.76)continue
      boxes.push({x,y})
      const alarm=w.encounters?.[e.group]
      const runner=alarm?.runner===e.id&&!alarm.rang&&!alarm.silent&&alarm.hunt>t
      const label=runner?'BELL RUNNER':e.danger?'Dangerous · '+e.name:e.name
      // Leave the names over the watch and their opponent's captain.
      if(e.boss||!e.group?.startsWith?.('raid:'))text((label||'')+(e.hp<maxHP?'  '+e.hp+' / '+maxHP:''),x,y-7,runner?hazard:ivory,15)
      const width=clamp(cy*.26,58,102)*min(1,11/d)
      const tail=damp(lag.get(e.id)??e.hp,e.hp,4.4,dt)
      lag.set(e.id,tail)
      ctx.fillStyle='#150d0cd1';ctx.fillRect(x-width/2-1,y-1,width+2,6)
      ctx.fillStyle=ivory;ctx.fillRect(x-width/2,y,width*tail/maxHP,4)
      ctx.fillStyle=e.open>t?safe:e.guard?'#96b4be':'#d05239'
      ctx.fillRect(x-width/2,y,width*e.hp/maxHP,4)
      if(e.wind||e.guard||e.open>t){
        if(e.wind){
          ctx.fillStyle=color;ctx.fillRect(x-width/2,y+6,width*progress,2)
        }
        if(d<9&&e.open>t)text('OPEN',x,y+22,safe,13)
      }
    }
    if(hit<.73){
      // Leave clear air around the floating hit result.
      for(const box of boxes)if(Math.abs(box.x-cx)<98&&Math.abs(box.y-cy+79)<37)box.conflict=true
    }
    if(!p.down&&(p.stamina<100||near.length&&(melee(p.tool)||bowLike(p.tool)))){
      const y=Math.round(cy*1.53),width=122
      const stamina=p.stamina??100
      ctx.fillStyle='#080b0bb0';ctx.fillRect(cx-width/2-2,y-2,width+4,8)
      ctx.fillStyle=stamina<costs.dodge?hazard:safe
      ctx.fillRect(cx-width/2,y,stamina*width/100,4)
      for(let i=1;i<=3;i++){
        ctx.fillStyle='#101813';ctx.fillRect(cx-width/2+i*width*.25,y,2,4)
      }
      if(p.tool==='sword'&&game.replyUntil>clock){
        text('RIPOSTE',cx,y-6,safe,13)
      }else if(melee(p.tool)&&p.guard&&p.skills?.fighting>=2){
        const delay=(p.bashAt??-5)+2.3-t
        text(delay>0?'BASH  '+delay.toFixed(1):stamina>=costs.bash?'BASH READY':'RECOVER',cx,y-6,ivory,13)
      }else if(melee(p.tool)&&p.chain&&p.cutAt+chainWindow>t){
        ctx.globalAlpha=1-smoothstep(t-p.cutAt,.69,chainWindow)
        for(let i=0;i<3;i++){
          const x=cx-17+i*17
          ctx.beginPath()
          ctx.moveTo(x-4,y-11);ctx.lineTo(x,y-16);ctx.lineTo(x+4,y-11);ctx.lineTo(x,y-6);ctx.closePath()
          ctx.fillStyle=i<p.chain?i===2?accent:ivory:'#160d0bcc'
          ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=i===2&&p.chain===2?accent:'#edddbcaa';ctx.stroke()
        }
        ctx.globalAlpha=1
      }
    }
    if(inHand&&isGun(p.tool))gunHUD(dt,camera,text)
    if(inHand&&!game.quick?.active&&isThrown(p.tool)){
      text(thrown[p.tool].name+'  × '+p.goods[p.tool],cx,cy+94,ivory)
    }
    if(inHand&&bowLike(p.tool)){
      const k=p.arrowKind||'plain'
      if(!warning&&!p.down&&!game.quick?.active&&(!charge||k!=='plain'))text(arrowName(k)+' arrows  '+(k==='plain'?'∞':p.goods[k]),cx,cy+98,ivory)
      const settled=charge>=1
      const radius=8+9*(1-charge)
      for(let i=0;i<4;i++){
        const a=i*PI/2
        arc(radius,a-.28,a+.28,settled?accent:ivory,1.6)
      }
      if(game.aim){
        const range=game.t.ray(camera.position,camera.getWorldDirection(coord),30)
        let far=range?camera.position.distanceTo(range):30
        function measure(e,height){
          coord.set(e.x,e.y+height,e.z).project(camera)
          const d=distance(e,p)
          if(coord.z<1&&Math.abs(coord.x)*d*camera.aspect<.54&&Math.abs(coord.y)*d<1.56)far=min(far,Math.hypot(d,e.y-p.y))
        }
        for(const e of w.enemies)if(e.hp>0)measure(e,1.09)
        for(const a of game.wild?.live.values()||[])if(a.at?.height&&a.body.group.visible)measure(a.at,a.at.height*.72)
        arc(22,PI*.55,PI*1.45,'#1914109c',3)
        arc(22,PI*.55,PI*(.55+charge*.9),settled?accent:ivory,1.7)
        // At the butts there is a pin for every fifteen paces, and nobody to
        // say which one to use.
        if(game.sight){
          const speed=p.tool==='crossbow'?64:p.keeps?.includes('gilt')?48:arrowSpeed
          for(const d of [30,45,60,75]){
            const at=trajectory(camera.position,bowVelocity(p.yaw,p.pitch,speed),d/speed/Math.cos(p.pitch))
            const down=-coord.copy(at).project(camera).y*cy,main=d===30||d===60
            ctx.fillStyle='#12100c99';ctx.fillRect(cx-(main?9:6),cy+down-1.3,main?18:12,3.4)
            ctx.fillStyle=main?accent:ivory;ctx.fillRect(cx-(main?8:5),cy+down-.5,main?16:10,1.7)
            text(String(d),cx+22,cy+down+4,ivory,11)
          }
          return
        }
        // The small pin follows arrow drop at the measured range, so
        // both sticks and a mouse can place a shot on a small animal.
        const {v}=looseArrow(p,p.kindled>w.time?'firearrow':p.arrowKind,summitWind(w,game.t,p,w.time))
        const along=v.x*sin(p.yaw)-v.z*cos(p.yaw)
        if(along<0){text('Headwind',cx,cy+54,ivory,13);return}
        const pin=trajectory(camera.position,v,max(1,far)*cos(p.pitch)/max(1,along))
        coord.copy(pin).project(camera)
        const offset=clamp(-coord.y*cy,-cy*.12,cy*.2),at=cx+clamp(coord.x,-.72,.72)*cx
        ctx.fillStyle='#140d0c';ctx.fillRect(at-3,cy+offset-1,6,4)
        ctx.fillStyle=accent;ctx.fillRect(at-2,cy+offset,4,2)
        text((far<30?Math.ceil(far):'30+')+' m',cx,cy+max(48,offset+17),ivory,13)
      }
    }
    // What each blow was worth, knocked loose from where it landed.
    // The fine can be a narrow badge or a full banner. Measure it only
    // while numbers are rising, once for the whole volley.
    const banner=tally.length&&document.querySelector('.watch-status:not([hidden])')?.getBoundingClientRect()
    for(let i=tally.length-1;i>=0;i--){
      const o=tally[i],age=clock-o.time
      if(age>.95||age<0){tally.splice(i,1);continue}
      if(o.purse){
        ctx.globalAlpha=smoothstep(age,0,.1)*(1-smoothstep(age,.6,.95))
        text(o.n,cx,cy*1.42-18*age,accent,20);ctx.globalAlpha=1
        continue
      }
      coord.set(o.at.x,o.at.y+.62*(1-(1-min(1,age/.7))**3),o.at.z).project(camera)
      if(coord.z>1)continue
      const pop=1+.75*(1-smoothstep(age,0,.13)),x=(1+coord.x)*cx+o.lean*70*min(1,age*3),y=(1-coord.y)*cy
      let top=y
      for(const box of boxes)if(Math.abs(box.x-x)<87&&Math.abs(box.y-top)<40)top=box.y-40
      ctx.globalAlpha=1-smoothstep(age,.55,.95)
      text(String(o.n),x,top,o.fatal?hazard:o.big?accent:ivory,Math.round((o.big?31:22)*pop),banner)
      ctx.globalAlpha=1
    }
    if(hit<.73){
      const {kind,n,fatal}=feedback
      const color=kind==='parry'||kind==='counter'?safe:kind==='hurt'||fatal?hazard:ivory
      ctx.globalAlpha=1-smoothstep(hit,.31,.73)
      if(hit<.26){
        if(feedback.head)arc(9,0,PI*2,accent,2)
        const big=feedback.head||fatal?1.6:1
        for(let i=0;i<4;i++){
          const a=(i+.5)*PI/2,r=(10+hit*28)*(big>1?1.15:1)
          ctx.strokeStyle=feedback.head?accent:color;ctx.lineWidth=2*big;ctx.beginPath()
          ctx.moveTo(cx+r*cos(a),cy+r*sin(a))
          ctx.lineTo(cx+(r+7*big)*cos(a),cy+(r+7*big)*sin(a));ctx.stroke()
        }
      }
      if(feedback.direction!=null){
        const angle=feedback.direction-p.yaw-PI/2
        const bad=kind==='hurt'||kind==='crack'
        arc(97,angle-.36,angle+.36,color,bad?6:3)
        arc(bad?106:102,angle-.18,angle+.18,color,bad?4:1)
      }
      const label=cues[kind]||''
      if(label||kind==='hurt'&&n)text(label||'-'+n,
        cx+(boxes.some(b=>b.conflict)?108:0),cy-73-24*hit,color,label?19:17)
      ctx.globalAlpha=1
    }
    if(inHand&&isGun(p.tool)){
      const elapsed=clock-(game.lastBall?.time??-9)
      if(clock>=(draw.check??0)){
        draw.check=clock+.065
        const eye=camera.position,nodes=nearbyGrove(game.t.source,eye.x,eye.z,6).map(o=>o.type==='tree'?{...o,type:'pine'}:o)
        draw.stop=barrel(game,eye,camera.getWorldDirection(coord),game.aim,nodes)
      }
      if(elapsed<.55&&game.lastBall.label==='hit'){
        ctx.globalAlpha=1-smoothstep(elapsed,.2,.55)
        for(let i=0;i<4;i++)arc(13,i*PI/2+.6,i*PI/2+.97,ivory,3)
        ctx.globalAlpha=1
      }
      if(!draw.hinted&&(draw.stop||elapsed<.3&&game.lastBall.label==='cover')){
        draw.hinted=true;draw.hintUntil=clock+1.5
      }
      if(draw.hintUntil>clock)text('Barrel blocked',cx,cy-37,hazard,16)
      if(draw.stop)arc(9,0,2*PI,hazard,2)
    }
    if(bell)drawBell(ctx,game,bell,camera,cx,cy,text)
    if(warning){
      ctx.fillStyle='#140e09ed';ctx.fillRect(cx-128,cy+69,256,27)
      text(warning.side+warning.label,cx,cy+88,warning.color,16)
    }
  }
  draw.tally=tally
  return draw
}

// Create once per world. Forward combat packets to event(), then call
// update(dt,camera) after setting the base view and before rendering. The
// regular actor pass owns every live enemy and selects e.kind.
// Pass the same game to makeHands().update for draw, bash and impact poses.
export function makeCombat(scene,game) {
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const heard=new Map()
  let shots=game.gun?.shots||0
  const fx=effects(scene,game),draw=combatHUD(game,scene),shooting=gunEffects(scene,game,{puff:fx.puff,bits:fx.shower,drops:fx.drops}),tip=V(),way=V()
  const ring=foley(game),bodies=fallen(game)
  const built=new Map(),tally=draw.tally
  // Money is counted at the belt it goes into.
  game.tally=n=>tally.push({n,purse:true,time:game.clock,lean:0})
  let zoom=0,held=0,prev=0,punch=0
  // The man it landed on, or the man whose blade was turned.
  function answer(m){
    const blow=blows[m.kind]
    if(!blow||m.enemy==null)return
    const who=(game.fighters?.()||[]).find(([e])=>e.id===m.enemy)?.[1]
    if(!who?.struck)return
    const defended=['parry','block'].includes(m.kind)
    if(defended){
      const x=who.group.position.x-m.at.x,z=who.group.position.z-m.at.z,l=Math.hypot(x,z)||1
      who.struck(x/l,z/l,blow.power,m.kind==='parry'?.12:.05)
    }else if(m.kind!=='crack'){
      const way=course(game,m),edge=edgeContact(way.p.tool,m.kind)
      const stop=m.gun?0:edge?edge.stop:m.wound?0:blow.stop
      who.struck(way.x,way.z,m.wound?.hard?1.38:blow.power,stop,m.wound)
    }
  }
  // Where one's own barrel ends, as it stands on the screen, out in the world.
  let lastCamera,drawn,drawnActor
  if(game.gun)game.gun.sight=k=>lastCamera&&sight(scene,lastCamera,drawn,k,drawnActor)
  const reach={pistol:.8,scatter:1.15,repeater:1.2,rifle:1.35,musket:1.45}
  function muzzle(camera,k){
    const at=game.gun?.tip
    if(!camera||!at||!at.z)return null
    return tip.set(at.x,at.y,.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(reach[k]).add(camera.position)
  }
  const own=ownShot(game)
  if(game.gun)game.gun.land=round=>{
    if(game.mode&&game.mode!=='play')return
    const shot=own.fire(round)
    if(!shot)return
    const {report,events}=shot
    game.lastBall={time:game.clock,label:shotResult(report)}
    shooting.report(report,muzzle(lastCamera,report.gun)||report.at)
    for(const m of events)event(m)
  }
  function event(m){
    if(m.kind==='alarm'){
      if(m.bell)game.sound?.emit?.('bell-alarm',{at:m.at})
      else game.sound?.bark?.('watch-fort','strike',{at:m.at,rank:3})
      return
    }
    if(m.kind==='burst')return fx.event(m)
    if(m.kind==='report'){
      const local=m.id===game.p.id,seen=local&&own.answer(m)
      if(local&&m.what)game.lastBall={time:seen?seen.time:game.clock,label:shotResult(m)}
      // One's own shot was seen and heard when the trigger was pulled.
      if(!local||!game.gun?.answered())game.sound?.emit?.(guns[m.gun].sound,{at:local?undefined:m.at,rate:loud(m.gun)})
      return shooting.report(m,local?(muzzle(lastCamera,m.gun)||m.at):null,seen?.report)
    }
    const local=m.id===game.p.id,told=local&&!m.early&&own.shown(m)||null
    if(told)m={...m,told}
    if(!told&&m.wound?.ball&&!game.actorOf?.(m.enemy)&&!game.w.justice?.guards?.some(e=>e.id===m.enemy))hitPerson(scene,m,game.w.time,game.w.traffic)
    else if(!told&&(!game.reduceCombat||m.wound?.ball))answer(m)
    bodies.event(m)
    const voiced=game.sound?.clash?.(m)
    if(!told&&(!voiced||local&&m.wound?.ball))ring(m)
    const play=(k,v)=>voiced||game.sound?.play(k,v)
    if(m.kind==='dodge'||m.kind==='bash'){
      if(local){
        if(m.kind==='dodge'){
          game.dodge={x:m.x,z:m.z,r:m.r,time:game.clock}
          held=0
        }else game.bash=game.clock
        play('swing',.68)
      }
      return
    }
    if(m.kind!=='evade'&&!told)fx.event(m)
    if(m.kind==='arrow'){
      if(local)held=0
      if(distance(m.pos,game.p)<18)play('swing',local?.51:.31)
    }else if(m.kind==='stick'){
      if(m.ground&&distance(game.p,m.at)<14)play('chop',.35)
    }else if(m.kind==='miss'){
      if(distance(game.p,m.at)<7)play('swing',.75)
    }else{
      if(distance(game.p,m.at)<12){
        if(cues[m.kind]&&!['head','evade'].includes(m.kind))play('metal',m.kind==='parry'?1.2:.68)
        if(m.kind==='hurt'||m.kind==='crack')play('hit',.87)
      }
      if(local){
        const strength=m.kind==='hurt'||m.kind==='parry'||m.kind==='heavy'?1:m.kind==='pierce'||m.kind==='head'?.18:.64
        const direction=m.from?atan2(m.from.x-game.p.x,game.p.z-m.from.z):null
        const blow=blows[m.kind]
        const weapon=!m.gun&&game.swing?game.p.tool:null,edge=edgeContact(weapon,m.kind)
        const stop=game.reduceCombat||m.kind==='hurt'?0:edge?edge.stop:blow?.stop||.04
        // Wounds already sends the blade's stop to the controller.
        if(!game.reduceCombat&&blow&&!told&&!edge)pad.rumble(.37*strength,m.kind==='parry'?.96:.48,m.kind==='parry'?180:82)
        if(m.kind==='parry'&&m.move!=='arrow')game.replyUntil=game.clock+replyWindow
        if(m.kind==='crack')game.replyUntil=0
        const c=game.cut
        if(c&&!c.hit&&!c.cancel&&game.p.tool==='sword'&&game.swing&&['cut','heavy','counter','break','deflect'].includes(m.kind)){
          c.hit=game.clock;c.stop=stop;c.turned=m.kind==='deflect'
          if(!c.turned&&m.n&&m.kind!=='break')c.blood=true
        }
        // Shown when it was fired. A kill, or a head nobody saw, is marked again.
        if(told&&game.feedback?.shot===told)game.feedback={...game.feedback,kind:m.kind,head:m.head,n:m.n,fatal:m.fatal,stop:0,mark:m.fatal||m.head&&!told.head?game.clock:game.feedback.mark}
        else game.feedback={kind:m.kind,head:m.head,n:m.n,fatal:m.fatal,time:game.clock,mark:game.clock,shot:m.early?m:null,strength,direction,stop,weapon:edge?weapon:null,side:blow&&m.kind!=='hurt'?course(game,m).side:0}
        if(m.n&&m.kind!=='hurt'&&m.kind!=='crack'){
          tally.push({n:m.n,at:{x:m.at.x,y:m.at.y+.35,z:m.at.z},big:blow?.power>1.4||m.fatal||m.head,fatal:m.fatal,time:game.clock,lean:Math.random()-.5})
          if(tally.length>8)tally.shift()
        }
        if(direction!=null&&(m.kind==='hurt'||m.kind==='crack')){
          const weight=m.kind==='crack'?1.6:m.move==='crush'?4.8:m.move==='arrow'?.76:2.3
          game.recoil={x:-sin(direction)*weight,z:cos(direction)*weight,time:game.clock}
        }
      }
    }
  }
  function update(dt,camera){
    const {clock,p,aim,feedback}=game
    game.reduceCombat=!!reduced?.matches
    const now=game.w.time
    for(const [e] of game.fighters?.()||[]){
      const key=tells[e.move]?.[3]
      if(key&&e.wind>now&&heard.get(e.id)!==e.wind&&distance(p,e)<24){
        heard.set(e.id,e.wind)
        game.sound?.emit?.(key,{at:{x:e.x,y:e.y+1.4,z:e.z}})
      }
    }
    if(heard.size>128)for(const [id,end] of heard)if(now>end)heard.delete(id)
    const gun=game.gun,armed=isGun(p.tool);lastCamera=camera;drawn=game.w.time;drawnActor=game.actorTime
    gun?.update(dt)
    if(game.swing&&(!prev||prev>game.swing))held=0
    prev=game.swing
    const aiming=aim&&(bowLike(p.tool)||armed)&&game.mode==='play'
    held=aiming?min(1,held+dt/(isGun(p.tool)?.32:focusTime)):0
    game.drawWeight=damp(game.drawWeight||0,smoothstep(held,0,.87),17,dt)
    zoom=damp(zoom,aiming?1:0,armed?kicks[p.tool].aim:12,dt)
    // Through the telescope one sees four times as far. The gun itself is out of sight then.
    const glass=armed&&guns[p.tool].scope&&game.mode==='play'
    if(gun)gun.scoped=glass?zoom:0
    if(game.mode==='play'){
      const age=clock-(feedback?.time??-3),given=feedback&&feedback.kind!=='hurt'&&feedback.kind!=='crack'
      // A good blow draws the eye in; the last one of a fight holds it there.
      const lean=given&&feedback.stop>.08&&age<.5?1-smoothstep(age,.06,.5):0,end=bodies.slow()
      punch=damp(punch,2.6*lean+(end>=0&&end<1.1?6.5*(1-smoothstep(end,.5,1.1)):0),18,dt)
      if(game.reduceCombat)punch=0
      else if(clock-game.maulAt<.28){
        const u=clock-game.maulAt
        camera.rotation.x+=.021*game.maulForce*(1-u/.28)*sin(u*59)
      }
      if(zoom>.001||punch>.01){
        if(glass)camera.fov+=(2*Math.atan(Math.tan(camera.fov*PI/360)/4.2)*180/PI-camera.fov)*zoom**3
        else camera.fov-=zoom*(armed?p.tool==='pistol'?13:p.tool==='scatter'?11:17:12+(game.sight||0))
        camera.fov-=punch
        camera.updateProjectionMatrix()
      }
      if(gun?.view.x){
        // Thrown up, and let down again. Less of it shows where everything is four times as large.
        const kick=gun.view.x*(glass?1-.6*zoom:1-.25*zoom)
        camera.rotation.x+=kick;camera.rotation.y+=kick*gun.lean*.35;camera.rotation.z-=kick*.3*gun.lean
      }
      if(!game.reduceCombat&&age<.34){
        const kick=(feedback.strength||0)*(1-smoothstep(age,0,.34))
        if(given){
          // Thrown the way the blade went, and back.
          const swing=sin(PI*min(1,age/.2))
          camera.rotation.z+=.02*kick*(feedback.side||0)*swing+.006*kick*sin(age*61)
          camera.rotation.x-=(feedback.side?.008:.024)*kick*swing-.005*kick*cos(age*57)
        }else{
          camera.rotation.z+=.034*kick*sin(age*31)
          camera.rotation.x+=.024*kick*cos(age*43)
        }
      }
      if(!game.reduceCombat&&game.dodge){
        const age=clock-game.dodge.time
        const weight=sin(PI*clamp(age/.41,0,1))
        camera.rotation.z-=.063*weight*game.dodge.r
        camera.position.y-=.17*weight
      }
      camera.updateMatrixWorld(true)
    }
    if(gun&&gun.shots!==shots){
      shots=gun.shots;camera.updateMatrixWorld();const at=muzzle(camera,p.tool)||V().copy(camera.position)
      if(armed){
        shooting.blast(p.tool,at,camera.getWorldDirection(way),.35+.65*zoom)
      }
    }
    shooting.update(dt)
    for(const site of game.camps){
      const d=distance(site,p),keep=site.radius?310:185
      if(!built.has(site.id)&&d<(site.radius?214:112))built.set(site.id,makeCamp(scene,game,site))
      else if(built.has(site.id)&&d>keep){built.get(site.id).dispose?.();built.delete(site.id)}
    }
    for(const update of built.values())update(dt,camera)
    fx.update(dt);draw(dt,camera,held,fx.incoming(p))
  }
  return {event,update}
}

// Feed the burst through normal step, wall, slope and water collision.
export function dodgeStep(game,dx,dz){
  const dodge=game.dodge
  if(game.mode!=='play'||game.swim)return [dx,dz]
  if(game.recoil){
    const elapsed=game.clock-game.recoil.time
    if(elapsed<.24){
      const power=1-smoothstep(elapsed,0,.24)
      dx+=game.recoil.x*power;dz+=game.recoil.z*power
    }else game.recoil=null
  }
  // A step into the blow, for anybody who is only just out of reach.
  const lunge=game.lunge
  if(lunge){
    const t=(game.clock-lunge.time)/lunge.seconds
    if(t>=0&&t<1){const k=lunge.speed*(1-smoothstep(t,.55,1));dx=dx*.06+lunge.x*k;dz=dz*.06+lunge.z*k}
  }
  if(!dodge)return [dx,dz]
  const t=(game.clock-dodge.time)/.3
  if(t<0||t>=1)return [dx,dz]
  const speed=11.4*(1-smoothstep(t,.4,1))
  return [dodge.x*speed+dx*.14,dodge.z*speed+dz*.14]
}
