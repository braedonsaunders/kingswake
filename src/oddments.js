import './oddments.css'
import * as T from 'three'
import {curios,curioRanks,lureTree,chessGame,chessBoard} from '../shared/curios.js'
import {siteById,toWorld,toLocal} from '../shared/sites.js'
const {sin,cos,PI,abs,min,max,atan2,hypot,sqrt,exp,random,floor}=Math
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// What your hands, your balance and your better judgement do at the small
// things along the shore. The server decides what came of it.
export function makeOddments(g,{send,note,modal,resume,page}){
 const sound=(k,v=.8)=>g.sound?.play(k,v),say=(...a)=>g.places.say(...a)
 const steam=document.createElement('div');steam.id='steam';document.body.append(steam)
 const slate=document.createElement('div');slate.id='birl';slate.innerHTML='<svg viewBox="0 0 220 74"><path class="arc" d="M14 62A128 128 0 0 1 206 62"/><path class="edge" d="M14 62A128 128 0 0 1 34 44M206 62A128 128 0 0 0 186 44"/><g><path class="pin" d="M110 8l7 14h-14z"/></g></svg><b></b><span><kbd>A</kbd> <kbd>D</kbd> keep your feet</span>';document.body.append(slate)
 const o={fling:null,seat:null,birl:null,heat:0,
  get busy(){return !!(o.fling||o.birl||o.seat)}
 }
 // --- pages
 function roll(site){
  const mine=g.p.name,others=(g.players||[]).filter(p=>p.id!==g.p.id).map(p=>p.name)
  page('The names',`Every boat that has ever found it, in order. Some of them found it twice.<br><br><i>The last line is in fresh paint.</i><br><b>${esc(mine).toUpperCase()}</b><br><i>You have not hit it. You check again. The brush is still wet, and there is nobody about.</i>${others.length?`<br><br><i>Under that, somebody has left a space, and written very small:</i> ${esc(others[0])}?`:''}`,site.name)
 }
 function board(site){
  const list=g.w.province?.slate?.[site.id]||[]
  page('The slate',list.length?`<div class="slate">${list.map((q,i)=>`<p><b>${i+1}. ${esc(q.name)}</b><span>${q.t.toFixed(1)}</span></p>`).join('')}</div><i>Seconds, stood up. Nobody is asking you to beat it. It is only written down.</i>`:'It is quite clean. Somebody has written <b>GO ON THEN</b> along the bottom, and underlined it.',site.name)
 }
 const men={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},sq=s=>s.charCodeAt(0)-97+(8-s[1])*8
 let table=null
 function chess(site,mark,n=g.w.province?.sites?.state?.[site.id+'.'+mark.id]||0,m={}){
  table={site,mark}
  const at=g.w.province?.sites?.state?.[site.id+'.'+mark.id+'.t']||0
  if(n%2&&g.w.time-at>240&&n<chessGame.length*2-1&&m.chess===undefined)n++
  const last=n?chessGame[(n-1)>>1][(n-1)%2?2:0]:null,b=chessBoard(n),over=n>=chessGame.length*2-1,yours=n%2===0&&!over
  const text=over?m.won?chessGame.at(-1)[1]+' His king is lying on its side. Beside it, carved out of deadwood, there is a small one, for you to keep. The note says: <i>“Same time tomorrow?”</i>':'The pieces are still where you left them. Nobody wants to be the one to put them away.':n===0?'All the pieces are out, and nobody has touched them. You have white. White goes first.':yours?chessGame[(n>>1)-1][3]:chessGame[n>>1][1]+' <i>There is nobody here to answer it. You could come back.</i>'
  modal('The game',`<div class="game"><div class="board">${[...b].map((c,i)=>`<i class="${(i+(i>>3))%2?'d':'l'} ${last&&(i===sq(last)||i===sq(last.slice(2)))?'was':''}">${c==='.'?'':`<b class="${c===c.toUpperCase()?'w':'b'}">${men[c.toLowerCase()]}&#xFE0E;</b>`}</i>`).join('')}</div><div class="letter"><p>${text}</p>${yours?'<button class="action" data-odd="move">Make your move</button>':''}<button class="secondary" data-odd="go">Leave it there</button></div></div>`,site.name)
  const d=document.getElementById('dialog');d.firstChild.classList.add('chess-panel')
  d.querySelector('.game').onclick=e=>{const k=e.target.closest('[data-odd]')?.dataset.odd;if(k==='move'){send('site',{site:site.id,mark:mark.id});e.target.disabled=true}if(k==='go')resume()}
 }
 // Any other seat in the world. top: how high the board of it is.
 function sit({x,z,top,yaw,table,done}){
  if(o.busy||!g.walker)return false
  o.seat={at:g.clock,k:0,x,z,yaw,top,y:top-.42,free:table?1.75:2.5,table,done,hp:g.p.hp,from:{x:g.walker.x,z:g.walker.z}}
  g.walker.yaw=yaw;g.walker.pitch=table?-.12:-.03;sound('step-wood',.45);send('doing',{k:'sit',x,y:top,z,yaw,table});return true
 }
 // --- hands
 function use(site,mark){
  if(o.busy)return true
  if(mark.sit){
   const p=toWorld(site,0,.02),far=toWorld(site,0,40);o.seat={site,mark,at:g.clock,k:0,x:p.x,z:p.z,yaw:atan2(far.x-p.x,p.z-far.z),y:g.walker.y,said:0,from:{x:g.walker.x,z:g.walker.z}}
   g.walker.yaw=o.seat.yaw;g.walker.pitch=-.03;sound('step-wood',.5);send('doing',{k:'sit',x:p.x,y:g.walker.y+.42,z:p.z,yaw:o.seat.yaw});send('site',{site:site.id,mark:mark.id});return true
  }
  if(mark.roll){send('site',{site:site.id,mark:mark.id});roll(site);return true}
  if(mark.board){board(site);return true}
  if(mark.chess){chess(site,mark);sound('page',.4);return true}
  if(mark.fling||mark.lures||mark.berries||mark.sweat||mark.ring||mark.birl){send('site',{site:site.id,mark:mark.id});return true}
  return false
 }
 const morsels=['Warm from the sun.','That one was not ready.','Your fingers have gone blue.','You were only going to have a few.','','','Something on the other side of the patch is also eating.','It has stopped. So have you.','It has started again. You carry on. So does it.','It is closer than it was.','“Hrmmf.”']
 const rung={bell1:['Every gull on the shore has an opinion.','A voice, a long way off: “<b>WHO KEEPS DOING THAT?</b>”','“<b>I CAN SEE YOU.</b>” They cannot.','“<b>FINE.</b>”'],bell2:['Out on the water, something laughs.','Two of them now.','That is all of them. That is every loon on the lake.','They have decided that you are one of them.'],bell3:['A long way off, across the water, another bell rings. Once.','It answers. It is always one behind.','You wait. It waits.','It rings first, this time.']}
 function event(m){
  if(m.type==='odd'){
   const s=siteById.get(m.id);if(!s)return
   say(s.name,s.line,{kind:'An odd thing',note:m.n+' of '+curios.length+' found',time:6.5});sound('page',.7)
   if(m.rank)say(m.rank,m.n===curios.length?'There is nothing on this shore that you have not poked.':'You have seen '+m.n+' things that are not on any chart, and you stopped for every one of them.',{big:true,kind:'You do like a detour',note:'+'+m.gold+' crowns',time:6})
   return
  }
  if(m.type==='cooled'){
   if(m.id!==g.p.id)return
   o.heat=0;o.shock=1;sound('plunge',1);setTimeout(()=>sound('success',.6),500)
   if(m.first)say('There is nothing wrong with anybody','It is a matter of getting it in the right order. Hot, and then cold, and then quiet.',{big:true,kind:'Hot, and then cold',note:'+4 crowns · as good as new',time:8});else note('As good as new')
   return
  }
  if(m.type==='fell'){
   const s=siteById.get(m.site),me=m.id===g.p.id,p=toWorld(s,s.log.x+1.4,s.log.z);g.sound?.near?.('plunge',{x:p.x,y:0,z:p.z},g.walker||p)
   if(me){const t=m.t.toFixed(1);if(m.first&&m.t>=10)say(t+' seconds','Nobody has stood on it for longer. It is chalked up on the slate, for as long as that lasts.',{big:true,kind:s.name,note:'+12 crowns',time:6});else note(m.t<2?'That barely counts':t+' seconds on the log'+(m.best>m.t?'  ·  your best is '+m.best.toFixed(1):''))}
   return
  }
  if(m.type!=='site')return
  const s=siteById.get(m.site);if(!s?.small||s.way)return
  const me=m.id===g.p.id,here=g.walker&&hypot(g.walker.x-s.x,g.walker.z-s.z)<140
  if(m.fling){
   if(me){const [x0,z0,x1,z1]=m.fling;o.fling={site:s,at:g.clock,x0,z0,x1,z1,yaw:0,n:m.n,said:s.marks[0].said,theta:-.6,speed:0,loose:false};sound('rope',.8);g.walker.pitch=.02}
   else if(here)g.sound?.near('cheer',{x:s.x,y:1,z:s.z},g.walker)
  }
  if(m.lure!==undefined&&me){const [n,t,gold]=lureTree.found[m.lure];say(n,t,{kind:'Off the hook',note:'+'+gold+' crowns · '+(m.left?m.left+' more to be had':'that is all of them'),time:5});sound('pluck',.7);setTimeout(()=>sound('coin',.5),350)}
  if(m.berries!==undefined){if(me){sound('food',.8);const t=morsels[m.berries-1];if(t)note(t)}if(m.berries===7&&here)setTimeout(()=>sound('munch',.35),1100);if(m.berries===9&&here)setTimeout(()=>sound('huff',.35),700);if(m.berries===11&&here){setTimeout(()=>sound('huff',1),350);if(me)setTimeout(()=>say('You are both quite surprised','It has blue all round its mouth. So have you.',{kind:'At the berry patch',time:5}),4200)}}
  if(m.sweat&&me){o.heat=1;o.ladled=g.clock;sound('sizzle',1);note(g.p.tales?.includes('sauna')?'Now the lake':'Too hot to think. The lake is right there')}
  if(m.ring!==undefined){
   const p={x:s.x,y:s.y+2,z:s.z},ear=g.walker||g.p.ship;if(ear&&hypot(ear.x-s.x,ear.z-s.z)<420)g.sound?.near('bell-ship',p,ear)
   const far=k=>{const a=(s.yaw||0),x=s.x+260*sin(a),z=s.z+260*cos(a);return ear&&g.sound?.near(k,{x:ear.x+(x-ear.x)*.12,y:4,z:ear.z+(z-ear.z)*.12},ear)},n=(m.ring-1)%4
   if(here){if(s.id==='bell1')setTimeout(()=>{far('gull');setTimeout(()=>far('gull'),240);setTimeout(()=>far('raven'),600)},900);if(s.id==='bell2')for(let i=0;i<=n;i++)setTimeout(()=>far('loon'),1500+i*1500);if(s.id==='bell3')for(let i=0;i<(n===3?2:1);i++)setTimeout(()=>far('bell-town'),2600+i*1300);if(me)setTimeout(()=>note(rung[s.id][n]),s.id==='bell1'?1700:3300)}
  }
  if(m.birl&&me){const p=toWorld(s,s.log.x,s.log.z),far=toWorld(s,s.log.x,s.log.z+20);o.birl={site:s,at:g.clock,a:.04*(random()<.5?-1:1),v:0,spin:0,w:0,gust:0,next:2.2,x:p.x,z:p.z,yaw:atan2(far.x-p.x,p.z-far.z)};g.walker.yaw=o.birl.yaw;g.walker.pitch=-.32;sound('creak',.8)}
  if(m.chess!==undefined&&me){sound(m.won?'success':'wood',.7);if(table)chess(table.site,table.mark,m.chess,m)}
 }
 // Takes the feet away while hands or balance are busy. True when it has.
 function step(input,dt){
  if(o.seat){const s=o.seat;if(s.hp&&g.p.hp<s.hp-1)s.up??=g.clock;if(g.clock-s.at>.9&&(input.fwd||input.right||input.jump)&&!s.up)s.up=g.clock;return true}
  if(o.fling)return true
  const r=o.birl;if(!r)return false
  if(r.off)return true
  const t=g.clock-r.at
  // A person on a log is a pencil on its end. The lake helps.
  if(t>r.next){r.gust=(random()<.5?-1:1)*(.55+min(2.6,t*.045))*(.7+.6*random());r.next=t+max(.7,2.4-t*.03)*(.7+.6*random());if(abs(r.gust)>.8)sound('creak',.35)}
  r.gust*=exp(-dt*2.1)
  const lean=input.right||0
  r.w+=(-lean*5.2+r.a*3.4-r.w*1.5)*dt;r.spin+=r.w*dt
  r.v+=(r.a*(2.6+t*.055)+r.gust*1.7+.16*sin(t*2.1)+lean*3.5-r.v*.55)*dt;r.a+=r.v*dt
  if(abs(r.w)>2.2&&g.clock-(r.foot||0)>.24){r.foot=g.clock;sound('step-wood',.3)}
  if(abs(r.a)>.62||input.jump&&t>1){r.off=g.clock;r.side=Math.sign(r.a)||1;sound('splash',.2);send('off')}
  return true
 }
 function interact(){
  if(o.seat){if(g.clock-o.seat.at>.9&&!o.seat.up)o.seat.up=g.clock;return true}
  return !!(o.fling||o.birl)
 }
 const v=new T.Vector3()
 // The camera, when it is not on a pair of feet.
 function pose(camera,q,dt){
  const f=o.fling,s=o.seat,r=o.birl
  if(f){
   const t=g.clock-f.at,P=[0,8,4.2],L=7,A=-.6,B=.5,T0=.65,T1=1.95,site=f.site
   let x=f.x0,y=1.67,z=f.z0,roll=0,pitch=0
   const hands=a=>[P[0],P[1]-L*cos(a)-.18,P[2]+L*sin(a)]
   if(t<T0){const k=ease(t/T0);f.theta=A-.1*k;const h=hands(f.theta);x=f.x0*(1-k)+h[0]*k;y=(site.gy??=0)+1.67*(1-k)+h[1]*k;z=f.z0*(1-k)+h[2]*k;pitch=.05*k}
   else if(t<T1){const u=(t-T0)/(T1-T0),k=.5-.5*cos(PI*u*.86);f.theta=A-.1+(B-A+.1)*k/.95;const h=hands(f.theta);[x,y,z]=h;roll=.05*sin(u*7);pitch=-.1+.3*u*u;if(!f.whoosh&&u>.25){f.whoosh=1;sound('rush',.9)}}
   else{
    if(!f.loose){f.loose=true;f.speed=1.6;const h=hands(f.theta);f.h=h;f.drop=h[1]+site.y;const up=4.4;f.up=up;f.T=(up+sqrt(up*up+2*9.8*(f.drop+.15)))/9.8}
    const u=t-T1,k=min(1,u/f.T);x=0;y=f.h[1]+f.up*u-4.9*u*u;z=f.h[2]+(f.z1-f.h[2])*k;pitch=.2-.95*k*k;roll=.16*sin(k*PI)
    if(k>=1){sound('plunge',1);g.sound?.play('splash',.9);g.ripple?.(q.x,q.z,1);const n=f.said[(f.n-1)%f.said.length];setTimeout(()=>note(n),900);o.fling=null;q.pitch=-.05;q.depth=.55;o.shock=.7;return}
   }
   const p=toWorld(site,x,z),far=toWorld(site,x,z+10),yaw=atan2(far.x-p.x,p.z-far.z)
   camera.position.set(p.x,site.y+y,p.z);camera.rotation.set(pitch,-yaw,roll,'YXZ');q.yaw=yaw;return
  }
  if(s){
   const t=g.clock-s.at
   s.k=T.MathUtils.damp(s.k,s.up?0:1,s.up?5:2.6,dt)
   const lim=(a,b)=>max(-b,min(b,atan2(sin(a),cos(a))));q.yaw=s.yaw+lim(q.yaw-s.yaw,s.free||1.7)
   const breath=.012*sin(t*1.15)*s.k
   camera.position.x+=(s.x-camera.position.x)*s.k;camera.position.z+=(s.z-camera.position.z)*s.k;camera.position.y+=(s.y+1.13+breath-camera.position.y)*s.k;camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
   if(s.free){document.body.classList.toggle('resting',!s.up&&t>(s.table?7:3.4));g.resting=!s.up&&t>1.2;if(s.up&&s.k<.03){o.seat=null;g.resting=false;send('doing');s.done?.()}return}
   if(!s.said&&t>2.6){s.said=1;say(s.mark.sit[0],'',{kind:'Cut into the wood',time:5})}
   if(s.said===1&&t>17){s.said=2;say(s.site.name,s.mark.sit[1],{time:7})}
   document.body.classList.toggle('resting',!s.up&&t>1.6);g.resting=!s.up&&t>1.2
   if(s.up&&s.k<.03){o.seat=null;g.resting=false;send('doing')}
   return
  }
  if(r){
   const t=g.clock-r.at,k=r.off?min(1,(g.clock-r.off)/.55):0,a=r.off?r.a+r.side*1.15*k*k:r.a
   const side=sin(a)*1.7,p={x:r.x+side*cos(r.yaw),z:r.z+side*sin(r.yaw)}
   camera.position.set(p.x,max(.25,.17+1.67*cos(a)+.02*sin(t*2.3)),p.z);q.yaw=r.yaw+max(-.8,min(.8,atan2(sin(q.yaw-r.yaw),cos(q.yaw-r.yaw))))
   camera.rotation.set(q.pitch,-q.yaw,-a*.72,'YXZ')
   if(k>=1){o.birl=null;o.shock=.6;q.pitch=-.05}
  }
 }
 const pin=slate.querySelector('g'),clockface=slate.querySelector('b')
 function update(dt){
  // Steam on the inside of your head. It goes when the lake does its part.
  const hot=o.heat>0&&(g.p.hot>g.w.time||g.clock-(o.ladled||0)<3);if(!hot)o.heat=0
  const since=g.clock-(o.ladled??-99),fog=hot?.3+.62*exp(-max(0,since-.6)*.55)*min(1,since*1.6):0
  o.fog=T.MathUtils.damp(o.fog||0,fog,4,dt);o.shock=max(0,(o.shock||0)-dt*.8)
  steam.hidden=o.fog<.01&&!o.shock
  if(!steam.hidden){steam.style.setProperty('--fog',o.fog.toFixed(3));steam.style.setProperty('--cold',(o.shock*.8).toFixed(3))}
  const r=o.birl;slate.classList.toggle('on',!!r&&!r.off)
  if(r){pin.setAttribute('transform',`rotate(${(max(-1,min(1,r.a/.62))*43).toFixed(1)} 110 142)`);const s=(r.off||g.clock)-r.at;clockface.textContent=s.toFixed(1)}
  if(!o.seat)document.body.classList.remove('resting')
  if((o.fling||o.birl||o.seat)&&(!g.walker||g.p.hp<=0)){if(o.seat)send('doing');o.fling=o.birl=o.seat=null;g.resting=false}
 }
 return Object.assign(o,{use,sit,event,step,interact,pose,update,state:()=>({seat:!!o.seat,fling:!!o.fling,birl:o.birl&&{a:o.birl.a,v:o.birl.v,t:g.clock-o.birl.at,off:!!o.birl.off},hot:o.heat>0,found:g.p.odd?.length||0})})
}
export {curioRanks}
