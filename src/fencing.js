import {predictFinish,canGuard,canSwitch,tempo,duelRules,feintWindow,zoneOf,zones} from '../shared/duel.js'
import {impactTime,swingTime} from '../shared/reach.js'
import {bayLesson} from '../shared/start.js'

// The guard edge uses lake time, independently of interpolated reach.
// Never predict beyond the tick following the last received snapshot.
export function pressTime(g){
 const t=g.line?.confirmed
 return t>=0?Math.min(g.w.time,t+duelRules.tick):g.w.time
}

// Read the gesture before sensitivity, camera inversion or a long frame can
// change its direction. A resting thumb and a slow drift are not gestures.
export function zoneInput(change){
 let x=0,y=0,since=-1,latch=''
 const choose=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'top':'low'
 return {
  mouse(dx,dy,t){
   if(t-since>.092||t<since){x=y=0;since=t}
   x+=dx;y+=dy
   if(Math.max(Math.abs(x),Math.abs(y))<9)return
   change(choose(x,y))
   x=y=0;since=t
  },
  stick(dx,dy){
   const d=Math.hypot(dx,dy)
   if(d<.27){latch='';return}
   if(d<.52||Math.abs(Math.abs(dx)-Math.abs(dy))<.12)return
   const z=choose(dx,dy)
   if(z!==latch){latch=z;change(z)}
  }
 }
}
export function chooseZone(g,z,send,pose){
 if(g.mode!=='play'||!canGuard(g.p?.tool)||g.walker?.ride||g.swim||g.scope?.on||g.angling?.active)return
 if(g.zone===z)return
 g.zone=z
 if(g.lesson)g.lesson.changed=true
 const c=g.cut,age=c&&g.clock-c.start
 if(g.swing&&c&&c.tool===g.p.tool&&!c.hit&&!c.missed&&!c.cancel&&!c.reply&&!c.fromZone&&
    age>=0&&age<c.contact){
  c.pending=c.zone===z?null:z
  if(c.pending)commitFeint(g,send)
 }else if(g.p.guard)pose()
}
export function forecast(g){
 const c=g.cut
 c.finisher=predictFinish(g.p,c.zone,c.pair,g.w.time+Math.max(0,c.contact-(g.clock-c.start)))
}
export function commitFeint(g,send){
 const c=g.cut,left=c.contact-(g.clock-c.start)
 if(!g.swing||!canSwitch(g.p,left)||c.hit||c.cancel||c.missed||c.tool!==g.p.tool){c.pending=null;return}
 if(left>feintWindow(g.p))return
 c.fromZone=c.zone;c.zone=c.pending;c.pending=null;c.feintAt=g.clock
 forecast(g)
 send('combat',{move:'feint',zone:c.zone,seen:g.w.time})
 g.sound?.play('draw-false',.58)
}
function contact(tool,power,reply,pair,pace){
 if(reply)return duelRules.replyTime
 if(pair)return pace*duelRules.pair.contact
 if(tool==='hands')return pace*duelRules.hands[power?'heavy':'contact']
 return pace*impactTime(tool,power)
}
export const contactOf=(p,pair=p.cutAt!=null&&p.pairAt===p.cutAt,reply=p.cutAt!=null&&p.replyAt===p.cutAt)=>
 contact(p.tool,p.heavyAt===p.cutAt,reply,pair,tempo(p,pair))
export function stroke(tool,power,reply,pair,p={tool}){
 const pace=tempo(p,pair)
 const r=pair?duelRules.pair:tool==='hands'?duelRules.hands:null
 return {tool,power,reply,pair,contact:contact(tool,power,reply,pair,pace),
  period:pace*(r?r[power?'power':'delay']:swingTime(tool,power))}
}
export function practiceReady(g){
 const q=g.walker
 return !!(g.p.practice||q&&(g.townAt?.()||bayLesson(g.p,q))&&!q.row&&!q.ride&&!q.deck&&!q.swim&&!q.rung&&!g.p.spar&&!g.p.down&&!g.p.justice?.level)
}

// The cutlass is hardly cold when Annis asks to see it held.
export function annisLesson(g){
 if(g.mode!=='play'||g.p.practice||!g.walker||!bayLesson(g.p,g.walker)||!practiceReady(g))return
 g.converse({id:'shanty-bay'},{id:'annis',talk:{name:'Annis Holt',nodes:{first:{
  text:'“Stop there. You hold that like a ladle. Before you take it up the Cut, let me see you stop a blow with it.” She lifts the old hanger down from her door.',
  choices:[{say:'Show me.',train:true}]
 }}},pick(){g.practice();return true}},'first')
}

// A move is named while the trainer is teaching it, and the first few times
// after that. From then on the bodies, the sign and the sound have to say it.
export function moveNames(store){
  const now=new Map()
  let seen,whose
  return (p,label,at)=>{
    if(p.practice)return true
    const key=label+'|'+at
    if(now.has(key))return now.get(key)
    if(whose!==p.name){
      whose=p.name;now.clear()
      try{seen=JSON.parse(store?.['kwMoves:'+whose]||'{}')}catch{seen={}}
    }
    const told=(seen[label]||0)<3
    if(told){
      seen[label]=(seen[label]||0)+1
      try{if(store)store['kwMoves:'+whose]=JSON.stringify(seen)}catch{}
    }
    if(now.size>96)now.clear()
    now.set(key,told)
    return told
  }
}
// Keep a watchman's colours distinct from the player's solid point even
// without colour. Never show the next line ahead of the moving shoulders.
const angle={top:0,left:-Math.PI/2,right:Math.PI/2,low:Math.PI}
export const finishes={knockback:'Driven back',disarm:'Disarmed',gap:'Armour gap',down:'Knocked down'}
export function opponent(game,near){
 const {p,w}=game
 if(!canGuard(p.tool)||p.down||p.disarmed>w.time)return
 let best=0,other
 function consider(e,person=false){
  if(!e||e.hp<=0||e.warn||e.calm||e.down||e.open>w.time||e.move==='arrow'||e.move==='shot')return
  const a=person?e.travel:e
  if(!a)return
  const x=a.x-p.x,z=a.z-p.z,d=Math.hypot(x,z)
  if(d>(e.den?14:8)||d<.08)return
  const dot=(x*Math.sin(p.yaw)-z*Math.cos(p.yaw))/d
  if(dot<.53)return
  const attacking=e.wind>w.time&&e.target===p.id
  if(!person&&!attacking&&e.target!==p.id&&e.trainer!==p.id&&!((e.guard||e.block)&&d<4))return
  const weight=dot+(attacking?3:0)+1/(d+1)
  if(weight>best){best=weight;other=e}
 }
 for(const e of near)consider(e)
 for(const e of w.justice?.guards||[])consider(e)
 if(p.spar)consider(game.players?.find(e=>e.id===p.spar),true)
 return other
}
export function drawGuard(ctx,cx,cy,game,e){
 const z=game.zone||'right',t=game.w.time
 const incoming=e.wind>t||e.cutAt!=null&&!(e.fakeAt>=e.cutAt)&&t-e.cutAt<contactOf(e)
 const shown=incoming&&(e.wind?e.wind-t<(e.duration||.8)-.08:t-e.cutAt>.048)
 const side=(incoming?shown:e.guard||e.block)?e.fromZone&&t-e.feintAt<.066?e.fromZone:zoneOf(e):''
 const scale=Math.max(.89,Math.min(1.9,cy/490))
 ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale)
 ctx.lineJoin='round';ctx.shadowBlur=2
 for(const name of zones){
  ctx.save();ctx.rotate(angle[name])
  const mine=z===name,his=side===name
  ctx.beginPath();ctx.moveTo(-4,-29);ctx.lineTo(0,mine?-20:-26);ctx.lineTo(4,-29);ctx.closePath()
  ctx.lineWidth=2;ctx.strokeStyle='#100e0dd1';ctx.stroke()
  ctx.fillStyle=mine?'#fff1c9':'#e6decb88';ctx.fill()
  if(his){
   ctx.beginPath();ctx.moveTo(-8,-40);ctx.lineTo(0,-34);ctx.lineTo(8,-40)
   ctx.lineWidth=6;ctx.stroke()
   ctx.lineWidth=3;ctx.strokeStyle=incoming?'#ff9766':'#91c8ed';ctx.stroke()
  }
  ctx.restore()
 }
 ctx.restore()
}
export function lessonLine(game,pad){
 const {p,lesson,clock}=game
 if(lesson?.step==='done'&&clock-lesson.at<3)return 'Well met. Practice complete.'
 if(!p.practice)return
 const hit=pad?'RT':'left click',block=pad?'LT':'right click',aim=pad?'Flick the right stick':'Move the mouse'
 if(game.replyUntil>clock)return 'Strike now  ·  '+hit+' to riposte'
 if(lesson?.step==='reply')return 'Guard again. Strike as soon as you parry.'
 if(!lesson?.changed&&clock-(lesson?.at??clock)<1.7)return aim+'  ·  Up, left, right or down. The pale point is yours.'
 return 'Match the orange mark  ·  Tap '+block+' just before the hit'
}
