import './echoes.css'
import * as T from 'three'
import {Mason,tau} from './portsMason.js'
import {boulder} from './backwoods.js'
import {lathe} from './masonry.js'
import {glowball} from './beacons.js'
import {lineKey} from './soundbank.js'
import {awake,echoById,eras,reach} from '../shared/echoes.js'
import {ensureEchoText,prefetchEchoText} from './dialogueStream.js'
import {isNight} from '../shared/talk.js'
const {sin,cos,abs,min,max,hypot,exp,floor,atan2,PI}=Math
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// Some of what they sound like is on this lake already.
const beds={'echo-fire':'bonfire','echo-blaze':'steamer','echo-deep':'deep','echo-torrent':'falls','echo-wind':'canopy'}

// There is another lake, the one on the road map, and in some places it comes
// through: a split stone with light in it, or a lamp on the water where nobody
// has moored one. Touch it and the years behind it stand up in front of you.
export function makeEchoes(scene,chart,g,palette,quality,{send,wave,dusk,hush}){
 const marks=new Map(),shows=new Map(),known=id=>!!g.p?.echoes?.includes(id)
 let stage=null,asked=false,look=0,near=null,playing=null,dream=0,clock=0
 // While somebody is listening, the rest of the world goes a long way off.
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Echo dusk',uniforms:{d:{value:0},tint:{value:new T.Color()}},transparent:true,depthTest:false,depthWrite:false,
  blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform float d;uniform vec3 tint;varying vec2 q;void main(){float r=dot(q,q);gl_FragColor=vec4(mix(vec3(1.),(tint*.4+vec3(.06,.1,.17))*(1.-.38*r),d),1.);}'}))
 veil.frustumCulled=false;veil.renderOrder=890;veil.visible=false;scene.add(veil)
 const el=document.createElement('div');el.id='echo';el.setAttribute('role','status');el.innerHTML='<div class="when"><small></small><b></b></div><p></p>';document.body.append(el)
 const [when,line]=el.children,[year,title]=when.children

 // --- the stone, and the lamp
 // The light in the crack: white where it comes from, and its own colour outside.
 const slit=new T.PlaneGeometry(1.1,1.9);slit.rotateY(PI/2)
 const leak=tint=>new T.ShaderMaterial({name:'Echo seam',uniforms:{power:{value:1},t:{value:0},tint:{value:tint}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;vec4 v=modelMatrix*vec4(0.,position.y,0.,1.);vec2 d=normalize(cameraPosition.xz-v.xz);v.xz+=vec2(d.y,-d.x)*position.z+d*.24;gl_Position=projectionMatrix*viewMatrix*v;}',
  fragmentShader:`uniform float power,t;uniform vec3 tint;varying vec2 q;void main(){
   float bend=.05*sin(q.y*7.+1.)+.03*sin(q.y*17.),x=(q.x-bend)*(1.+.5*q.y),up=(1.-smoothstep(.45,.98,q.y))*smoothstep(-1.,-.5,q.y);
   float run=.8+.2*sin(q.y*9.-t*2.3),hot=exp(-x*x*420.)*run,soft=exp(-x*x*26.)*.34+exp(-x*x*5.)*.1*max(0.,1.-dot(q,q));
   gl_FragColor=vec4((mix(tint,vec3(1.),.75)*hot*2.6+tint*soft)*up*power,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const shaft=new T.PlaneGeometry(1,1);shaft.translate(0,.5,0)
 function ray(tint){
  const m=new T.ShaderMaterial({name:'Echo ray',uniforms:{power:{value:0},t:{value:0},tint:{value:tint}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   vertexShader:'varying vec2 q;void main(){q=uv;vec3 o=modelMatrix[3].xyz;vec2 d=normalize(cameraPosition.xz-o.xz);vec3 p=o+vec3(d.y*position.x*3.2,position.y*34.,-d.x*position.x*3.2);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`uniform float power,t;uniform vec3 tint;varying vec2 q;void main(){float x=abs(q.x*2.-1.),a=(exp(-x*x*26.)*.7+exp(-x*x*5.)*.3-.004)*pow(1.-q.y,1.9)*smoothstep(0.,.05,q.y)*(.82+.18*sin(q.y*22.-t*1.7));gl_FragColor=vec4((tint*.75+.25)*max(0.,a)*power,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
  const o=new T.Mesh(shaft,m);o.frustumCulled=false;o.renderOrder=880;return o
 }
 function mark(e){
  const root=new T.Group(),tint=new T.Color(eras[e.era].tint),wet=e.stand==='water';root.name='Echo stone';root.position.set(e.sx,wet?0:e.sy,e.sz);root.rotation.y=e.yaw
  const b=new Mason(),k=e.index,halves=[]
  if(wet){
   for(let i=0;i<3;i++)b.tube('oak',0x8d8272,[[-1.1,.1,(i-1)*.46],[1.1,.12,(i-1)*.46+.05*sin(k+i)]],.2,9);for(const x of [-.7,.7])b.beam('oak',0x6d5d49,[x,.3,-.75],[x,.3,.75],.12,.08)
   b.beam('oak',0x6d5d49,[0,.2,0],[.03,1.75,0],.1);b.beam('oak',0x6d5d49,[0,1.68,0],[0,1.68,.5],.07)
   lathe(b,'plain',0x2c2a27,0,1.12,.46,[[.16,0],[.16,.05],[.12,.06]],10);lathe(b,'plain',0x2c2a27,0,1.46,.46,[[.15,0],[.17,.03],[.06,.14],[.02,.2]],10);for(let i=0;i<4;i++){const a=i*PI/2+.4;b.beam('plain',0x2c2a27,[.12*sin(a),1.16,.46+.12*cos(a)],[.12*sin(a),1.48,.46+.12*cos(a)],.02)}
  }else{
   for(const f of [-1,1]){const q=new Mason();boulder(q,f*.33,.55,f*.05,.62,1.62+.16*sin(k*3+f),.96,{seed:11+k%7+(f>0?5:0),fine:3,planes:11,a:f*.12+k,moss:.35,tint:f>0?0xb9b0ab:0xa9a5a4});const o=q.finish(palette);o.side=f;halves.push(o);root.add(o)}
   for(let i=0;i<9;i++){const a=i*tau/9+.3*sin(i*5+k),r=1.05+.32*sin(i*3.1+k);boulder(b,r*sin(a),.05,r*cos(a),.3+.14*sin(i*7),.22,.28,{seed:i+k%5,fine:1,moss:.5,a:i})}
  }
  root.add(b.finish(palette))
  const hot=wet?new T.MeshBasicMaterial({color:tint}):leak(tint),seam=new T.Mesh(wet?new T.SphereGeometry(.085,12,9):slit,hot);seam.position.set(0,wet?1.3:.78,wet?.46:0);seam.renderOrder=wet?0:879;if(!wet)seam.frustumCulled=false;root.add(seam)
  const glow=glowball(tint.getHex(),wet?2.4:2.1);glow.position.set(0,wet?1.3:.62,wet?.46:0);root.add(glow)
  const beam=ray(tint);beam.position.y=wet?1.3:.3;root.add(beam)
  root.traverse(m=>{if(m.isMesh&&m!==seam&&m!==glow&&m!==beam)m.castShadow=m.receiveShadow=true})
  scene.add(root);const o={e,root,seam,hot,glow,beam,tint,flare:0,halves,open:0};marks.set(e.id,o);return o
 }
 function unmark(o){o.root.traverse(m=>{if(m.isGoods||m===o.beam||m.geometry===slit)return;m.geometry?.dispose()});o.hot.dispose();o.glow.material.dispose();o.beam.material.dispose();o.root.removeFromParent();marks.delete(o.e.id)}

 // --- what stands behind it
 function show(e){
  if(shows.has(e.id)||!stage)return shows.get(e.id)
  const from=performance.now(),v=stage.makeVision(scene,chart,g,{...e,tint:eras[e.era].tint},palette,quality);let o
  try{o=stage.stages[e.id](v.kit,stage)||{}}catch(err){console.error('Echo '+e.id,err);v.dispose();shows.set(e.id,{e,dead:true});return}
  shows.set(e.id,{e,v,o,k:0,s:0,calm:0,cost:performance.now()-from});return shows.get(e.id)
 }
 function clear(q){q.v?.dispose();shows.delete(q.e.id)}
 const mine=()=>g.walker||(g.mode==='nav'?g.p?.ship:null)
 const away=(e,q)=>min(hypot(q.x-e.sx,q.z-e.sz),max(0,hypot(q.x-e.x,q.z-e.z)-e.half))
 function at(){
  const q=mine();if(!q||!near||playing||g.soar?.on||g.p.flight)return null
  const d=hypot(q.x-near.sx,q.z-near.sz);if(d>reach(near)||g.walker&&(near.stand==='water'||abs(q.y-near.sy)>2.4))return null
  return near
 }
 const verb=e=>known(e.id)?'Listen again':e.stand==='water'?'Listen':'Touch the stone'
 function use(e=at()){if(!e)return false;send('echo',{id:e.id});return true}

 // --- the telling
 const words=e=>[e.text,e.more].filter(Boolean)
 function pieces(e){
  // How long each sentence takes: as long as it was read, or else as long as it takes to read.
  const out=[];let t=0
  for(const [i,text] of words(e).entries()){
   const list=text.match(/(?:[^.!?]|\.(?=\d))+[.!?]+["”’]?\s*/g)||[text],read=(g.sound?.voiceList?.lines[lineKey(text)]||[]).reduce((s,c)=>s+c[1],0),all=read||text.length/15.5,n=text.length
   if(i)t+=1.1
   let hold='';for(const [j,s] of list.entries()){hold+=s;if(hold.length<54&&j<list.length-1)continue;out.push({text:hold.trim(),from:t,more:!!i});t+=hold.length/n*all;hold=''}
  }
  return {list:out,time:t}
 }
 function begin(m){
  const e=echoById.get(m.id);if(!e||playing?.e===e)return
  const go=()=>{
   const q=show(e);if(!q?.v)return
   for(const o of shows.values())if(o!==q)o.wanted=false
   const told=pieces(e);q.s=0;q.t0=g.clock;q.rest=false;q.lead=5.2
   playing={e,q,m,told,end:max(q.lead+told.time+4.5,q.o.time||26),at:-1,said:0,since:g.clock}
   const o=marks.get(e.id);if(o)o.flare=1
   g.sound?.play('echo-wake',1);year.textContent=e.year;title.textContent=e.name;el.style.setProperty('--tint','#'+new T.Color(eras[e.era].tint).lerp(new T.Color(1,1,1),.35).getHexString());line.textContent=''
   el.className='on card';document.body.classList.add('echoing')
   if(!g.walker)g.gaze={x:e.x,z:e.z,until:g.clock+4}
   else if(!g.soar?.on)turn={at:clock,to:atan2(e.x-g.walker.x,-(e.z-g.walker.z)),yaw:g.walker.yaw,pitch:g.walker.pitch}
  }
  const ready=e._h&&!e._loaded?ensureEchoText(e).catch(()=>{}):Promise.resolve()
  const start=()=>{ready.then(()=>go())}
  if(stage)start();else{load();const wait=setInterval(()=>{if(stage){clearInterval(wait);start()}},60)}
 }
 function finish(early){
  const {m,e}=playing;playing=null;el.className='';document.body.classList.remove('echoing');g.gaze=null
  if(early)g.sound?.hushGroup?.('echo')
  if(m.first){
   g.places?.say(m.n===1?'The other lake':e.name,m.n===1?'There is another lake under this one, with the same shores and a different story. In some places it shows. All of it is true.':'',{kind:m.n===1?'An echo':'Now in your Lake Book',big:m.n===1,note:m.n+' of '+m.of+' echoes · +'+7+' crowns',time:m.n===1?9:4.5})
   if(m.rank)g.places?.say(m.rank,'People have started asking you what used to be here.',{big:true,kind:'Listening',note:'+'+m.gold+' crowns',time:6})
  }
 }
 function telling(){
  const p=playing,s=g.clock-p.since,me=mine()
  if(!me||!g.soar?.on&&away(p.e,me)>(p.e.stand==='water'?170:58)||g.fight&&s>2||g.p.hp<=0)return finish(true)
  if(s>4.6&&el.classList.contains('card'))el.classList.remove('card')
  // The voice is offered once. The words keep their own time either way.
  for(const [i,text] of words(p.e).entries())if(p.said===i&&s>p.q.lead-.3+(i?p.told.list.find(q=>q.more).from:0)){p.said++;g.sound?.say(text,{rank:4,subtitle:false,wait:2,group:'echo'})}
  const i=p.told.list.findLastIndex(q=>q.from<=s-p.q.lead)
  if(i!==p.at){p.at=i;line.classList.remove('up');void line.offsetWidth;line.textContent=p.told.list[i]?.text||'';line.classList.toggle('more',!!p.told.list[i]?.more);line.classList.add('up')}
  if(i===p.told.list.length-1&&s>p.q.lead+p.told.time+1.6)line.classList.remove('up')
  if(s>p.end)finish()
 }
 const load=()=>{if(asked)return;asked=true;import('./echoStage.js').then(m=>stage=m,()=>asked=false)}

 function update(dt,camera){
  clock+=dt
  const c=camera.position,q=mine(),night=isNight(g.w?.time||0),day=g.day??1
  if(clock-look>.3){
   look=clock;near=null;let best=1e9
   if(q&&!g.navPaused)for(const e of awake){
    const dx=abs(e.sx-c.x),dz=abs(e.sz-c.z);if(dx>700||dz>700){const o=marks.get(e.id);if(o)unmark(o);const v=shows.get(e.id);if(v)clear(v);continue}
    const d=hypot(e.sx-q.x,e.sz-q.z),D=away(e,q)
    if(d<640&&!marks.has(e.id))mark(e)
    if(d<420||D<420)prefetchEchoText(e)
    if(D<260)load()
    if(D<(e.stand==='water'?150:84)&&stage&&!g.soar?.on)show(e)
    if(d<best){best=d;near=e}
    const v=shows.get(e.id);if(v&&D>(e.stand==='water'?330:190)&&playing?.e!==e)clear(v)
   }
  }
  if(playing)telling()
  // The grass lies down for it, and whoever touched the stone looks up.
  const own=playing||[...shows.values()].reduce((a,q)=>q.k>.01&&(!a||q.k>a.k)?q:a,null)
  if(hush&&own&&own.e.stand!=='water'){const {e}=own,r=max(e.half,e.off*.8)+4,k=playing?ease(dream*1.15):ease(own.k);hush.set(e.x+sin(e.yaw)*e.off*.35,e.z+cos(e.yaw)*e.off*.35,r,k)}else if(hush)hush.w=0
  if(turn){
   const w=g.walker,T=(clock-turn.at)/1.9
   if(!w||T>=1||abs(w.yaw-turn.yaw)>.004||abs(w.pitch-turn.pitch)>.004)turn=null
   else{const k=ease(T)-ease(T-dt/1.9),left=max(1e-4,1-ease(T-dt/1.9));let d=turn.to-w.yaw;d-=tau*Math.round(d/tau);w.yaw+=d*min(1,k/left);w.pitch+=(.05-w.pitch)*min(1,k/left);turn.yaw=w.yaw;turn.pitch=w.pitch}
  }
  dream+=((playing?1:0)-dream)*(1-exp(-dt*(playing?.9:1.3)));if(dream<.002)dream=0
  veil.visible=dream>0;dusk.value=dream;veil.material.uniforms.d.value=dream*(.35+.5*ease(day*1.3));if(playing)veil.material.uniforms.tint.value.setHex(eras[playing.e.era].tint).multiplyScalar(.16)
  let hum=null
  for(const o of marks.values()){
   const {e}=o,d=hypot(e.sx-c.x,e.sz-c.z),been=known(e.id),wet=e.stand==='water',on=playing?.e===e
   o.flare*=exp(-dt*.8);if(wet&&wave){const y=wave(e.sx,e.sz)||0;o.root.position.y=(y.y??y)-.02;o.root.rotation.z=.05*sin(clock*1.3+e.index);o.root.rotation.x=.04*sin(clock*1.1+e.index*2)}
   // It comes apart when it is touched, and never quite closes again.
   const want=on?1:been?.16:0;o.open+=(want-o.open)*(1-exp(-dt*(on?2.1:.9)))
   for(const h of o.halves){h.rotation.z=-h.side*.62*o.open;h.position.set(h.side*.5*o.open,-.62*o.open,0)}
   if(!wet)o.seam.scale.set(1,1-.55*o.open*(on?1:0),1)
   const beat=.78+.22*sin(clock*1.9+e.index),far=ease((d-9)/46)*(1-ease((d-420)/200)),k=(been?.22:1)*(on?.3:1)
   o.beam.material.uniforms.power.value=(far*(.2+.62*(1-day))*k+o.flare*2.2)*beat;o.beam.material.uniforms.t.value=clock%1e3;o.beam.visible=o.beam.material.uniforms.power.value>.004
   if(wet)o.hot.color.copy(o.tint).multiplyScalar((been?.9:2.1)*beat+o.flare*4);else{o.hot.uniforms.power.value=((been?.4:1)*(.75+.5*(1-day))*(on?.6:1)+o.flare*2)*beat;o.hot.uniforms.t.value=clock%1e3}
   o.glow.material.uniforms.power.value=((been?.35:.8)*(.45+.55*(1-day))*(on?.35:1)+o.flare*2.6)*beat
   if(!been&&!on&&d<60&&(!hum||d<hum.d))hum={d,at:{x:e.sx,y:e.sy+.8,z:e.sz,r:34}}
  }
  const bed=beds[playing?.q.o.sound]||playing?.q.o.sound
  if(bed)(g.haunts??=[]).push([bed,.62*dream*(playing.q.o.quiet?.6:1),{x:playing.e.x,y:playing.e.y+2,z:playing.e.z,r:120+playing.e.half*2}])
  else if(hum)(g.haunts??=[]).push(['echo-hum',.3,hum.at])
  for(const v of shows.values()){
   if(!v.v)continue
   const {e}=v,on=playing?.e===e,d=q?away(e,q):999
   // By night the ones that have been heard go on quietly, for anybody who comes back.
   const again=!on&&!playing&&night&&known(e.id)&&d<(e.stand==='water'?120:62),to=on?1:again?.62:0
   v.k+=max(-dt/3.2,min(dt/4.6,to-v.k));if(on||again||v.k>0)v.s+=dt
   if(again&&v.k<=dt/4){v.rest=true;v.s=0}
   const idle=v.v.u.idle;idle.value+=((!on&&!again&&!known(e.id)?.5*(1-ease((d-14)/50)):0)-idle.value)*(1-exp(-dt*1.4))
   v.v.update({dt,t:clock,s:v.s,rest:!!v.rest,k:ease(v.k),camera,power:(on?1:.7)*(.75+.35*day),haze:scene.fog?.density||0,shake:n=>{if(g.fx?.shake)g.fx.shake(n);else jolt=max(jolt,n)}})
  }
  if(playing&&v_(playing.q)>.5&&playing.q.o.feel)jolt=max(jolt,playing.q.o.feel*.16*(.6+.4*sin(clock*3)))
  if(jolt>.001){const a=jolt*.02;camera.rotation.x+=a*sin(clock*31);camera.rotation.z+=a*.7*sin(clock*27+1);camera.updateMatrixWorld();jolt*=exp(-dt*3)}
 }
 let jolt=0,turn=null;const v_=q=>q.k
 function dispose(){for(const o of [...marks.values()])unmark(o);for(const v of [...shows.values()])clear(v);el.remove();document.body.classList.remove('echoing')}
 // Where the nearest one nobody has heard is, for the compass.
 const pull=q=>near&&!known(near.id)&&hypot(near.sx-q.x,near.sz-q.z)<320?{x:near.sx,z:near.sz}:null
 return {update,at,use,verb,pull,face:(x,z)=>{const w=g.walker;if(w)turn={at:clock,to:atan2(x-w.x,w.z-z),yaw:w.yaw,pitch:w.pitch}},event:m=>begin(m),stage:id=>{const e=echoById.get(id);near=e;begin({id,first:false})},stop:()=>playing&&finish(true),dispose,
  state:()=>({near:near?.id,playing:playing?.e.id,s:playing&&+(g.clock-playing.since).toFixed(1),dream:+dream.toFixed(2),marks:marks.size,shows:[...shows.values()].map(v=>[v.e.id,+(v.k||0).toFixed(2),Math.round(v.cost||0),!!v.dead]),load}),shows}
}
