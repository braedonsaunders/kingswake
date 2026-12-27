// What it costs to be hit, and what happens when it costs too much. The edges of
// the sight redden, the heart can be heard, and a beaten man goes down on his
// side, is carried off in the dark, and wakes where his crew put him.
import {pad} from './pad.js'
import {holdTool} from '../shared/kit.js'
const {min,max,sin,PI,random}=Math
const step=(t,a,b)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const waking=[
 ['They left you for dead','Your crew had other ideas. You wake at {port} with a sore head and all your gear.'],
 ['Down, but not finished','A fisherman found your boots sticking out of the ferns. The rest of you was attached.'],
 ['The lake keeps its own','Two of the crew carried you to {port}. They have agreed not to say who dropped you.'],
 ['Not today','Somebody at {port} knows how to stitch. Nothing was lost but the argument.'],
 ['A long way down','You remember the sky, and then the quay at {port}. Your purse is still on your belt.']
]
export function makeWounds(g){
 const red=document.createElement('div'),dark=document.createElement('div')
 red.id='wounds';dark.id='beaten';dark.setAttribute('role','status');dark.hidden=true
 document.body.append(red,dark)
 let t=-1,land=null,from=0,shown=-1,beat=0,last=0,felt
 function begin(m,done){
  t=0;land=done;from=random()<.5?-1:1
  const [a,b]=m.steam?['Put ashore','You wake on a mail sack at {port}, with a label tied to your button. It says NOT WANTED ON VOYAGE.'+(m.steam.back?' The Line has taken its '+m.steam.back+' crowns back.':'')]:waking[last=(last+1+(random()*3|0))%waking.length]
  dark.innerHTML='<div><h2>'+a+'</h2><p>'+b.replace('{port}',m.fell||'the landing')+'</p></div>'
  dark.hidden=false;document.body.classList.add('down')
  g.feedback=undefined
 }
 // Seconds in which nothing can be done about it.
 const busy=()=>t>=0&&t<5.1
 function tick(dt){
  if(t<0)return
  t+=dt
  if(t>1.65&&land){const go=land;land=null;go();if(g.p.tool!=='hands')holdTool(g.p,'hands')}
  if(t>4.7)document.body.classList.remove('down')
  dark.style.setProperty('--k',step(t,.7,1.5)*(1-step(t,4.7,5.9)))
  dark.firstChild.style.opacity=step(t,1.7,2.3)*(1-step(t,4.4,4.9))
  if(t>6){t=-1;dark.hidden=true}
 }
 // Knees, then the shoulder, then the ground; and later the other way about.
 function pose(camera,floor){
  if(t<0)return
  if(t<1.7){
   const k=step(t,0,.3),fall=step(t,.24,.86)
   camera.position.y=floor+1.67-.62*k-.84*fall+.05*sin(PI*step(t,.8,1.1))
   camera.position.x+=.5*fall*from*Math.cos(camera.rotation.y);camera.position.z-=.5*fall*from*sin(camera.rotation.y)
   camera.rotation.z-=from*1.24*fall;camera.rotation.x+=.13*k-.05*fall
  }else{
   const up=step(t,4.5,5.8)
   camera.position.y=floor+.55+1.12*up;camera.rotation.x+=.34*(1-up);camera.rotation.z+=.13*from*(1-up)
  }
 }
 function update(dt){
  const p=g.p;if(!p)return
  // What the hands feel when the blade arrives.
  if(g.feedback!==felt){felt=g.feedback;if(felt?.stop&&felt.kind!=='hurt')pad.rumble(Math.min(.9,felt.stop*6),.35+felt.stop*3,60+felt.stop*900)}
  const hit=g.feedback,age=hit&&(hit.kind==='hurt'||hit.kind==='crack')?g.clock-hit.time:9
  const low=p.hp>0&&p.hp<34?1-p.hp/34:0,playing=g.mode==='play'&&t<0
  if(playing&&low>0){
   beat+=dt*(.95+low*.75)
   if(beat>=1){beat-=1;if(g.fight)g.sound?.emit?.('heartbeat',{v:.45+.55*low})}
  }
  const k=playing?min(1,.72*(1-step(age,.03,.55))*min(1,.4+(hit?.n||8)/28)+low*(.24+.2*max(0,sin(PI*min(1,beat*2.6))))):0
  if(Math.abs(k-shown)>.004){red.style.opacity=k;shown=k}
 }
 return {begin,tick,pose,update,get on(){return t>=0},busy,skip(){if(t>2.4&&t<4.4)t=4.4}}
}
