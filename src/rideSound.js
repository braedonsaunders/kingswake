import {rigOf,rigs} from '../shared/iceFleet.js'
import {wheelBeds} from './soundbank.js'
import {seasonAt} from '../shared/season.js'
import {rideSurface} from './rideSurface.js'
const hoof={board:'hoof-board',snow:'hoof-snow',water:'step-shallow',dirt:'hoof',road:'hoof-road'}
// What a vehicle sounds like while it goes: the engine at its own speed, wheels
// on what they roll over, hooves in time with the legs, and the wind past it all.
const {abs,min}=Math
export function rideSound(g){
 const layers=new Map();let beat=0,foot=0
 function layer(k){
  let l=layers.get(k);if(l)return l
  const snd=g.sound,ctx=snd?.ctx;if(!ctx||ctx.state!=='running'||!snd.beds)return null
  l={gain:ctx.createGain(),soft:ctx.createBiquadFilter(),source:null,idle:0};l.gain.gain.value=0;l.soft.type='lowpass';l.soft.frequency.value=9000
  l.gain.connect(l.soft).connect(snd.beds);layers.set(k,l)
  snd.index('fx').then(async list=>{const [a,z]=list?.[k]?.loop||[];if(!z)return;const b=await snd.buffer('fx/'+k);if(layers.get(k)!==l)return;const s=l.source=ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=z;s.connect(l.gain);s.start(ctx.currentTime+.02,a)}).catch(()=>{l.dead=true})
  return l
 }
 function set(k,v,rate=1,cut=9000){
  if(v<.01&&!layers.has(k))return
  const l=layer(k);if(!l)return
  const now=g.sound.ctx.currentTime;l.gain.gain.setTargetAtTime(v<.01?0:v,now,.09);l.soft.frequency.setTargetAtTime(cut,now,.12);l.source?.playbackRate.setTargetAtTime(rate,now,.08);if(v>=.01)l.idle=now
 }
 // An impact is heard from the driver's seat even with the camera far back.
 function impact(kind,material,k){
  const snd=g.sound,metal=kind==='wagon'||rigs[kind]?.engine,horse=kind==='horse'
  const play=(key,v=1,delay=0)=>snd.emit(key,{v:v*(.5+.85*k),delay})
  if(material==='person'){play('thump');return}
  play(horse?'thump':k<.25?'ride-bump':metal?'ride-crash':'split')
  const hit={water:'plunge',ice:'iceboom',rock:'rockfall',wall:'stone',vehicle:metal?'metal':'ride-crash',tree:'creak',fence:'snap'}[material]
  if(hit&&k>.12)play(hit,.78,.04)
  if(metal&&k>.4&&material!=='water'&&material!=='vehicle')play('metal',.75,.08)
  if(!rigs[kind]&&!metal&&k>.35)play('horse',.6,.15)
 }
 return {impact,update(dt,s,m,volume=1){
  const wanted=new Set(),use=(k,v,...a)=>{wanted.add(k);set(k,v*volume,...a)}
  if(s&&g.sound?.ctx){
   const v=abs(s.u),wagon=s.kind==='wagon',at=m.at
   const onIce=m.see.onIce,snow=seasonAt(g.w).snow>.25
   const surface=(along=0)=>rideSurface(g.shore,at.x+Math.sin(at.yaw)*along,at.y,at.z-Math.cos(at.yaw)*along,onIce,snow).kind
   if(wagon||s.kind==='dread'||m.see.fuel>0){
    const load=min(1,abs(s.pull??s.throttle??0))
    use('ride-steam',.18+.54*load+.1*min(1,v/20),.72+v*.042+.18*load,2200+4800*load)
   }
   if(rigOf(s)){
    const draw=abs(s.pull??s.throttle??0)
    use('ride-snow',min(.63,v*.083),1.03+v*.047,2900+v*245)
    if(!rigOf(s).engine){
     if(draw>.1&&!m.filled)g.sound.emit('sail',{v:.45,at})
     if(!draw&&m.filled)g.sound.emit('luff',{v:.52,at})
     m.filled=draw>.1
     if(v>3&&(m.creak??0)<g.clock){g.sound.emit('rope',{v:.36,at});m.creak=g.clock+1.9+1.1*Math.sin(g.clock)}
    }
   }else if(s.kind!=='horse'&&!s.air&&v>.1){
    const path=surface(-1),k=wheelBeds[path]||'ride-wagon'
    use(k,min(wagon?.55:.62,v*(wagon?.035:.085)),wagon?.8+v*.018:.72+v*.045,path==='dirt'?1600:path==='snow'?3500:5200)
   }
   if(!rigOf(s)&&s.kind!=='wagon'&&v>.3&&!s.air){
    // Four feet: a walk is even, a trot goes in pairs, a gallop comes in threes.
    foot-=dt*v;if(foot<=0){const run=v>7.4,trot=v>2.7;beat=(beat+1)%(run?4:2);foot+=run?(beat===3?2.1:.62):trot?1.25:.62
     if(!(run&&beat===3)){
      const lead=s.kind==='buggy'?2.3:s.kind==='carriage'?3.2:0
      g.sound.emit(hoof[surface(lead)],{v:.5+.25*Math.random()+(run?.25:0),rate:.9+.2*Math.random(),at:{x:at.x+Math.sin(at.yaw)*lead,y:at.y,z:at.z-Math.cos(at.yaw)*lead}})
     }
    }
   }
   if(volume===1&&v>7)use('gale',min(.3,(v-7)*.016),1.05,1500)
  }
  for(const [k,l] of layers){
   if(!wanted.has(k))set(k,0)
   if(!wanted.has(k)&&g.sound.ctx.currentTime-l.idle>4){l.source?.stop();l.gain.disconnect();layers.delete(k)}
  }
 }}
}
