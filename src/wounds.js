import {boatless} from '../shared/start.js'
import {crowns} from '../shared/purse.js'
// What it costs to be hit, and what happens when it costs too much. The edges of
// the sight redden, the heart can be heard, and a beaten man goes down on his
// side, is carried off in the dark, and wakes where his crew put him.
import {incoming} from '../shared/exchange.js'
import {pad} from './pad.js'
import {holdTool} from '../shared/kit.js'
const {min,max,sin,PI,random}=Math
const step=(t,a,b)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const waking={
 fight:[
  ['They left you for dead','Your crew had other ideas. You wake at {port} with a sore head and all your gear.',true],
  ['Down, but not finished','A fisherman found your boots sticking out of the ferns. The rest of you was attached.'],
  ['The lake keeps its own','Two of the crew carried you to {port}. They have agreed not to say who dropped you.',true],
  ['Not today','Somebody at {port} knows how to stitch. Nothing was lost but the argument.']
 ],
 shot:[
  ['Stopped by lead','Somebody at {port} dug the ball out and bound the hole. Nothing was lost but the argument.'],
  ['Caught in the smoke','Your crew hauled you back out of the line of fire. You wake at {port} with all your gear.',true]
 ],
 arrow:[
  ['Pinned in the brush','Somebody at {port} pulled the shaft clean and stitched the cut. All your gear is beside you.'],
  ['Out of the trees','Two of the crew carried you back to {port} with the arrow still in your coat.',true]
 ],
 beast:[
  ['Mauled, not finished','A fisherman found your boots sticking out of the ferns. The beast had moved on; you wake at {port}.'],
  ['Too close to the teeth','Somebody at {port} knows how to stitch a tear. Nothing was lost but your pride.']
 ],
 fall:[
  ['A long way down','You remember the sky, and then the quay at {port}. Your purse is still on your belt.']
 ]
}
// The last field means the rescue needs a crew. A lone canoeist
// can still be found by a fisherman or wake up on the quay.
export function rescueLines(cause,p){
 const lines=waking[cause]||waking.fight
 return boatless(p)?lines.filter(([, ,crew])=>!crew):lines
}
// However many of them are left, it is enough.
let turn=0
const tossed=n=>(n>3?'Four of them pick you up by the corners and count to three.':n===3?'Three of them pick you up by the corners. There is a corner over, and they use it to wave.':n===2?'Two of them take an end each and swing you, one, two, three.':'The last of them picks you up all alone, to everybody’s surprise, and throws you.')+
 ' You land on your own deck, more or less, and somebody hands you your hat. '+(n>1?many[n]||n:'One')+' of them '+(n>1?'are':'is')+' still standing.</p><p class="tip">'+tips[turn++%tips.length],tips=['Hold your guard just as the blade comes and it glances off, and then they are open.','They take it in turns if you keep one of them in front of the other.','The stairs are narrow. One at a time is a much better number.','A pace back when they lift the blade, and a cut when it has gone by.','Your own hands shoot from the rail. Stay alive a little longer and they will help.'],many=[0,0,'Two','Three','Four','Five','Six']
export function makeWounds(g){
 const red=document.createElement('div'),dark=document.createElement('div')
 red.id='wounds';dark.id='beaten';dark.setAttribute('role','status');dark.hidden=true
 document.body.append(red,dark)
 const log=document.createElement('div'),rows=[]
 log.id='exchange';document.querySelector('#hud').append(log)
 // Chat sits above the blows, including any that wrap onto another line.
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>document.body.style.setProperty('--hits',log.offsetHeight+'px')).observe(log)
 function record(m){
  const tick=m.type==='exchange'
  if(!tick&&(!m.from||!['hurt','block','parry','crack'].includes(m.kind)))return
  const watch=!m.blow&&!tick&&g.w.province?.justice?.guards?.find(e=>e.id===m.enemy)
  const {who,weapon,side,blocked}=m.blow||(tick?{}:incoming({...m.at,yaw:g.walker?.yaw??g.p.yaw},
   {...m.from,gun:watch?.gun,name:watch?.name||(m.enemy===-990?'Impact':'Watch')},m.move))
  const prev=rows.at(-1),n=(m.n||0)+(tick&&prev?.kind===m.kind&&g.clock-prev.time<3?rows.pop().n:0)
  const label=tick?m.kind:who+' · '+weapon+' · '+side
  const result=(blocked?'blocked '+blocked:['parry','block'].includes(m.kind)?m.kind:'')+(n?' −'+(+n.toFixed(2)):'')
  rows.push({kind:m.kind,n,time:g.clock,fatal:m.fatal,line:label+'   '+result})
  if(rows.length>3)rows.shift()
  log.textContent=rows.map(r=>r.line).join('\n')
 }
 let lying=null,rise=0,stoop=0
 let t=-1,land=null,from=0,shown=-1,beat=0,last=0,felt
 function begin(m,done){
  // Already on the ground, with a friend who did not get there.
  t=lying?.95:0;land=done;from=lying?.from||(random()<.5?-1:1);lying=null
  const pool=rescueLines(m.cause,g.p)
  const [a,b]=m.boarders?['Thrown back',tossed(m.boarders.left)]:m.galley?['Put ashore','You wake on a mail sack at {port}, with a label tied to your button. It says NOT WANTED ON VOYAGE.'+(m.galley.back?' The Line has taken its '+crowns(m.galley.back)+' back.':'')]:pool[last=(last+1+(random()*3|0))%pool.length]
  dark.innerHTML='<div><h2></h2><p></p></div>'
  dark.firstChild.firstChild.textContent=a
  dark.firstChild.lastChild.textContent=b.replace('{port}',()=>m.fell||'the landing')
  const defeat=rows.at(-1)
  if(defeat?.fatal||defeat&&m.boarders&&g.clock-defeat.time<1){
   const recap=document.createElement('div')
   recap.className='recap';recap.textContent=rows.map(r=>(r===defeat?'Final blow   ':'')+r.line).join('\n')
   dark.firstChild.append(recap)
  }
  log.textContent='';rows.length=0
  dark.hidden=false;document.body.classList.add('down')
  g.feedback=undefined
 }
 // Seconds in which nothing can be done about it.
 const busy=()=>t>=0||!!lying
 // Down, but not gone: sat in the dirt, watching for somebody.
 function fall(){lying={at:g.clock,from:random()<.5?-1:1};g.feedback=undefined;g.sound?.play?.('collapse',.8);pad.rumble(.9,.8,340)}
 function up(){if(!lying)return;rise=1;stoop=0;from=lying.from;lying=null;g.sound?.play?.('cloth',.7)}
 function tick(dt){
  if(rows.length&&!lying&&g.clock-rows[0].time>8){
   rows.shift();log.textContent=rows.map(r=>r.line).join('\n')
  }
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
  if(lying||rise>0){
   const s=lying?step(g.clock-lying.at,0,.75):step(rise,0,1),helped=lying&&g.p.down?.by?.18+.3*(g.p.down.k||0):0,sway=sin(g.clock*1.1)*.018,side=lying?.from||from
   camera.position.y+=(floor+.66+helped+.012*sin(g.clock*2.1)-camera.position.y)*s;camera.rotation.z-=side*(.2-helped*.3+sway)*s;camera.rotation.x+=(.06+.05*sin(PI*step(g.clock-(lying?.at??-9),.5,1.1)))*s;return
  }
  if(stoop>.002&&t<0){camera.position.y-=.62*step(stoop,0,1);return}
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
  g.view?.canvas?.classList.toggle('drowsy',g.p?.guards?.drowsy>0&&g.mode==='play')
  const p=g.p;if(!p)return
  if(rise>0)rise=max(0,rise-dt/.95)
  stoop+=((g.party?.helping?1:0)-stoop)*(1-Math.exp(-dt*9))
  // What the hands feel when the blade arrives.
  if(g.feedback!==felt){felt=g.feedback;if(felt?.stop&&felt.kind!=='hurt')pad.rumble(Math.min(.9,felt.stop*6),.35+felt.stop*3,60+felt.stop*900)}
  const hit=g.feedback,age=hit&&(hit.kind==='hurt'||hit.kind==='crack')?g.clock-hit.time:9
  const low=lying?1:p.hp>0&&p.hp<34?1-p.hp/34:0,playing=g.mode==='play'&&t<0
  if(playing&&low>0){
   beat+=dt*(.95+low*.75)
   if(beat>=1){beat-=1;if(g.fight||lying)g.sound?.emit?.('heartbeat',{v:.45+.55*low})}
  }
  const k=playing?min(1,.72*(1-step(age,.03,.55))*min(1,.4+(hit?.n||8)/28)+low*(.24+.2*max(0,sin(PI*min(1,beat*2.6))))):0
  if(Math.abs(k-shown)>.004){red.style.opacity=k;shown=k}
 }
 return {record,begin,tick,pose,update,fall,up,get down(){return !!lying},get on(){return t>=0||!!lying||rise>0||stoop>.002},busy,skip(){if(t>2.4&&t<4.4)t=4.4}}
}
