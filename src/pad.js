// One place for the controller. Whatever is plugged in is picked up as soon as
// a button goes down, and every prompt on the screen changes to suit.
const {min,max,abs,hypot}=Math
export const layout={jump:0,dodge:1,interact:2,wheel:3,prev:4,next:5,guard:6,attack:7,book:8,menu:9,run:10,scope:11,food:12,survey:13,map:14,quests:15}
export const actions={jump:'Jump',dodge:'Dodge  ·  hold crouch',interact:'Use, talk, reload',wheel:'Wheel  ·  tap for hands',prev:'Previous  ·  hold arms',next:'Next tool  ·  hold to cast',guard:'Aim, guard',attack:'Strike, shoot, work',book:'Inventory',menu:'Pause',run:'Run',scope:'Heavy, arrows, spyglass',food:'Eat',survey:'Build',map:'Map',quests:'Quests'}
export const stickName=n=>n==='L3'?'LS':n==='R3'?'RS':n
export const buttonNames=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right']
let settings={},now=0,index=-1,device=null,travel=0,travelAt=0
const b=Array(17).fill(false),stale=Array(17).fill(false),lastHeld=Array(17).fill(0),value=Array(17).fill(0),since=Array(17).fill(0),spent=Array(17).fill(true),tapped=Array(17).fill(-1e9)
// Drivers that have never heard of the standard layout number things their own
// way. This is the usual one for a pad on Linux, and for old ones elsewhere.
function read(c){
 const v=c.buttons.map(x=>typeof x==='number'?x:x.value||(x.pressed?1:0)),a=c.axes
 if(c.mapping==='standard'||a.length<6)return {v,a:[a[0]||0,a[1]||0,a[2]||0,a[3]||0]}
 const t=x=>(x+1)/2,hat=a.length>7?[a[7]<-.5,a[7]>.5,a[6]<-.5,a[6]>.5].map(Number):[v[11],v[12],v[13],v[14]].map(x=>x||0)
 return {v:[v[0],v[1],v[2],v[3],v[4],v[5],t(a[2]),t(a[5]),v[6],v[7],v[9],v[10],...hat,v[8]],a:[a[0],a[1],a[3],a[4]]}
}
const stick=(x,y,curve)=>{
 const d=hypot(x,y),dead=.16;if(d<dead)return {x:0,y:0,d:0}
 const k=min(1,(d-dead)/(.97-dead)),m=k**curve;return {x:x/d*m,y:y/d*m,d:m}
}
let timer=null,fresh=false,waitL=false,waitR=false
function sample(){
 now=performance.now()
 const list=[...navigator.getGamepads?.()||[]].filter(c=>c&&c.connected!==false&&c.buttons.length>=6)
 // The browser says nothing of a controller until a button goes down. That first
 // press only says hello.
 // Whichever one somebody is holding. Not whichever was found first.
 for(const c of list)if(c.index!==index&&(c.buttons.some(x=>x.pressed||x.value>.5)||c.mapping==='standard'&&c.axes.slice(0,4).some(x=>abs(x)>.6)))index=c.index
 const known=device
 device=list.find(c=>c.index===index)||list.find(c=>c.mapping==='standard')||list[0]||null
 if(!device){
  waitL=waitR=false
  clearInterval(timer);timer=null
  b.fill(false);value.fill(0);spent.fill(true);pad.L=pad.R={x:0,y:0,d:0};if(pad.on)swap(false)
  return false
 }
 index=device.index
 const {v,a}=read(device);let busy=false
 for(let i=0;i<17;i++){
  const on=(v[i]||0)>(b[i]?.3:.45);value[i]=v[i]||0
  if(on&&!b[i]){since[i]=now;spent[i]=!known;fresh=busy=true}
  if(!on&&b[i]){lastHeld[i]=now-since[i];if(!spent[i]&&!stale[i])tapped[i]=now;stale[i]=false}
  b[i]=on
 }
 const w=pad.map.wheel,k=b[w]&&!stale[w]&&!spent[w]?min(1,(now-since[w])/holdFor):0;if(k!==ring){ring=k;document.documentElement.style.setProperty('--held',k.toFixed(2))}
 pad.L=stick(a[0],a[1],1.25);pad.R=stick(a[2],a[3],1.75)
 if(waitL){waitL=pad.L.d>.1;pad.L=stick(0,0)}
 if(waitR){waitR=pad.R.d>.1;pad.R=stick(0,0)}
 return busy
}
const id=k=>typeof k==='number'?k:pad.map[k]
let ring=0,quake={until:0,s:0},listeners=[],context=()=>'foot',lastContext=''
export const pad={
 on:false,pressed:false,L:{x:0,y:0,d:0},R:{x:0,y:0,d:0},map:layout,
 get live(){return !!device},
 // Held at the moment, and by how much. A button that was already down when the
 // page changed belongs to the last page until it comes up.
 holding:k=>b[id(k)],
 down:k=>b[id(k)]&&!stale[id(k)],value:k=>stale[id(k)]?0:value[id(k)],
 // Gone down just now, and nobody has answered it yet.
 // A complete press can land between frames. Once released, its down edge
 // and its tap describe the same action. A newer held press is independent.
 hit(k){const i=id(k);if(stale[i]||spent[i]||now-since[i]>260)return false;spent[i]=true;if(!b[i])tapped[i]=-1e9;return true},
 tap(k,longest=holdFor){const i=id(k);if(now-tapped[i]>260||lastHeld[i]>=longest)return false;tapped[i]=-1e9;if(!b[i])spent[i]=true;return true},
 held:k=>{const i=id(k);return b[i]&&!stale[i]&&!spent[i]?now-since[i]:0},
 take(k){spent[id(k)]=true},
 // A wheel selection ends when the thumb comes back to centre. Until then
 // that lean must not steer the ship, walk the player or move menu focus.
 releaseWheel(){
  waitL=pad.L.d>.1;waitR=pad.R.d>.1
  pad.L=pad.R=stick(0,0)
 },
 // Which of the sixteen went down, for the page where they are chosen.
 clear(){for(let i=0;i<b.length;i++){stale[i]=b[i];spent[i]=true;tapped[i]=-1e9}},
 any(){for(let i=0;i<16;i++)if(pad.hit(i))return i;return -1},
 setup(o){settings=o;pad.map={...layout,...o.buttons}},
 where(fn){context=fn},
 onchange(fn){listeners.push(fn)},
 rumble(strong,weak=strong,ms=120){
  if(!pad.on||settings.vibration===false||!device||document.hidden)return
  const t=performance.now();if(t<quake.until&&max(strong,weak)<quake.s*.8)return
  quake={until:t+ms,s:max(strong,weak)}
  try{const a=device.vibrationActuator;if(a?.playEffect)a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:min(1,strong),weakMagnitude:min(1,weak)})?.catch?.(()=>{})
   else device.hapticActuators?.[0]?.pulse?.(min(1,max(strong,weak)),ms)}catch{}
 },
 // Once a frame. Between frames a timer keeps an eye on the buttons, so a quick
 // tap is never lost to a slow picture.
 poll(){
  const busy=sample()
  if(!device)return
  timer??=setInterval(sample,7)
  pad.pressed=fresh;fresh=false
  if(pad.pressed||busy||pad.L.d>.3||pad.R.d>.3)swap(true)
  const c=context();if(c!==lastContext){lastContext=c;document.body.dataset.pad=c;for(let i=0;i<17;i++){stale[i]=b[i];if(!b[i])spent[i]=true;tapped[i]=-1e9}if(pad.on)relabel()}
 },
 wake(){sample();if(device)swap(true)},
 refresh:()=>relabel()
}
function swap(on){
 if(pad.on===on)return
 pad.on=on;document.body.classList.toggle('pad',on);relabel();for(const f of listeners)f(on)
}
// --- which button stands for which key
// Keys with no button of their own are on the wheel.
const W='Wheel'
// How long a button is held before it means more than a tap.
export const holdFor=250
const keys={
 foot:{E:'X',Space:'A',Shift:'L3',V:'B',T:'R3',J:'View',M:'Left',B:'Down',I:'View',Q:'Up',0:'Y',P:'Left',X:'RT',A:'LS',D:'LS',Y:'Y',Esc:'Menu',N:W,L:'Right',C:W,K:W,O:W,U:W,G:W,H:W,R:'Up','[':'Left',']':'Right'},
 helm:{Space:'A',B:'B',F:'X',E:'RB','Shift E':'RB',Q:'LB',X:'RT',G:'LT',RMB:'LT',Click:'RT',L:'View',V:W,T:'R3',W:'LS',S:'LS',M:'Left',R:'Right',P:W,Shift:'L3',Tab:W,C:W,J:'View',Z:W,H:W,N:W,Y:'Y',U:W,Esc:'Menu',A:'LS',D:'LS'},
 menu:{E:'A',Enter:'A',Space:'A',Esc:'B',L:'B',M:'B',N:'B',Tab:'B',H:'B',J:'B',X:'X',1:'X',2:'Y',3:'B'},
 cards:{1:'X',2:'Y',3:'B',X:'View',Enter:'A',Esc:'B'},
 survey:{R:'X',B:'B',T:'Y','[':'Down',']':'Up',Enter:'A',Esc:'B'},
 workshop:{R:'X',Enter:'A',Esc:'B',O:'B'},
 fish:{E:'A'}
}
keys.swim={...keys.foot,X:'B'}
const lookup=k=>(keys[lastContext]||keys.foot)[k]??(lastContext==='fish'&&(buttonNames.includes(k)||k==='LS'||k==='RS')?k:k==='D-pad'?'Pad':null)
const arms={Up:'M10 3.4h4v5h-4z',Down:'M10 15.6h4v5h-4z',Left:'M3.4 10h5v4h-5z',Right:'M15.6 10h5v4h-5z'}
export function glyph(n){
 if(arms[n])return `<svg viewBox="0 0 24 24"><path class="q" d="M9 2.4h6V9h6.6v6H15v6.6H9V15H2.4V9H9z"/><path class="z" d="${arms[n]}"/></svg>`
 if(n==='Pad')return '<svg viewBox="0 0 24 24"><path class="q" d="M9 2.4h6V9h6.6v6H15v6.6H9V15H2.4V9H9z"/></svg>'
 // What an Xbox pad calls its sticks when they are pushed in, and what has to be held.
 // The ring round it fills for as long as it is held down.
 if(n===W)return 'Y'
 if(n==='L3'||n==='R3')return '<i>Press</i> '+n[0]+'S'
 if(n==='View')return '<svg viewBox="0 0 24 24"><circle class="q" cx="12" cy="12" r="10"/><path class="l" d="M7.4 7.4h6.4v5.6H7.4zM10.4 13v3.4h6.4v-5.6h-3"/></svg>'
 if(n==='Menu')return '<svg viewBox="0 0 24 24"><circle class="q" cx="12" cy="12" r="10"/><path class="l" d="M7.4 8.4h9.2M7.4 12h9.2M7.4 15.6h9.2"/></svg>'
 return n
}
const kind=n=>n===W?'pb-y pb-ring':/^[LR]3$/.test(n)?'pb-t pb-w':/^[ABXY]$/.test(n)?'pb-'+n.toLowerCase():arms[n]||['View','Menu','Pad'].includes(n)?'pb-i':/^[LR][3S]$/.test(n)?'pb-s':'pb-t'
export const cap=n=>`<kbd class="pb ${kind(n)}" data-pad="${n}">${glyph(n)}</kbd>`
function label(el){
 if(el.dataset.pad)return
 const was=el.dataset.key??=el.textContent.trim(),to=pad.on&&lookup(was)
 if(to){if(el.dataset.now!==to){el.dataset.now=to;el.innerHTML=glyph(to);el.className='pb '+kind(to)}}
 else if(el.dataset.now){delete el.dataset.now;el.textContent=was;el.className=''}
}
function relabel(){for(const el of document.querySelectorAll('kbd'))label(el);tidy(document.body)}
// "Quests · L" on a button is only news to somebody with an L.
const trailing=/(\s{2,}|\s*·\s+)([A-Z0-9]|F\d+|Enter|Esc)$/
function tidy(root){
 if(!pad.on)return
 const list=[];if(root.matches?.('button,.label,small'))list.push(root);for(const e of root.querySelectorAll?.('button,.label')||[])list.push(e)
 for(const e of list)for(const n of e.childNodes)if(n.nodeType===3){
  const m=n.data.match(trailing);if(!m)continue
  const s=document.createElement('span');s.className='hk';s.textContent=m[0];n.data=n.data.slice(0,-m[0].length);n.after(s)
 }
}
// The same thing for a line of plain words.
export function words(s){
 if(!pad.on||typeof s!=='string')return s
 s=s.replace('Minus or the wheel to call','Hold Y and choose Call horse')
  .replace(/Backslash or the wheel to wait (?:or|and) come/,'Hold Y and choose Wait here or Call dog')
  .replace('Hold R or LB','Hold LB')
  .replace(/(tap|hold) comma/gi,(_,how)=>(how===how.toLowerCase()?'open':'Open')+' the Y wheel and '+how.toLowerCase()+' RB')
 return s.replace(/^([A-Z])(?=\s+·)/,(m,k)=>{const n=lookup(k);return n?({Wheel:'Hold Y',L3:'Press LS',R3:'Press RS'}[n]||n):m}).replace(/((?:^|·)\s*|\b[Pp]ress |\b[Hh]old |\bwith )(Space|Shift|Tab|[A-Z0-9])(?=$|<|[.,]| +(?:to|for|and|or|there|anywhere|at|beside|near|close|again|there|in)\b)/g,(m,a,k)=>{const n=lookup(k);return n?a+({Up:'D-pad up',Down:'D-pad down',Left:'D-pad left',Right:'D-pad right',Wheel:'Y wheel',LS:'left stick',L3:'left stick',R3:'right stick'}[n]||n):m})
}
export const prompted=s=>words(s).replace(/\bHold to /,'Hold '+cap(buttonNames[pad.map.attack])+' to ').replace('WASD lean out','Lean out')
export function watchPrompts(){
 new MutationObserver(list=>{
  if(!pad.on)return
  for(const m of list)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='KBD')label(n);else for(const k of n.getElementsByTagName('kbd'))label(k);tidy(n)}
 }).observe(document.body,{childList:true,subtree:true})
 // A hand back on the keyboard or the mouse, and the prompts follow it.
 addEventListener('keydown',e=>{if(e.isTrusted)swap(false)},true)
 addEventListener('mousedown',e=>{if(e.isTrusted)swap(false)},true)
 let lastX=null,lastY=null
 addEventListener('mousemove',e=>{if(!e.isTrusted||!pad.on){lastX=e.clientX;lastY=e.clientY;return}const t=performance.now();if(t-travelAt>350)travel=0;travelAt=t;const dx=e.movementX||(lastX==null?0:e.clientX-lastX),dy=e.movementY||(lastY==null?0:e.clientY-lastY);lastX=e.clientX;lastY=e.clientY;travel+=abs(dx)+abs(dy);if(travel>60)swap(false)},true)
}
// The same key a player would have pressed, for everything that listens for one.
export function strike(code,hold=60,extra={}){
 const at=document.activeElement&&document.activeElement!==document.body&&!document.activeElement.matches('input,select')?document.activeElement:document.body
 at.dispatchEvent(new KeyboardEvent('keydown',{code,key:code.replace(/^(Key|Digit)/,''),bubbles:true,cancelable:true,...extra}))
 setTimeout(()=>at.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true})),hold)
}
// Nothing real is being held when the stick is doing the pointing.
if(globalThis.Element){const own=Element.prototype.setPointerCapture;Element.prototype.setPointerCapture=function(id){if(!pad.on)try{own.call(this,id)}catch{}}}
// What the hands feel, by the sound that goes with it.
const touch={swing:[.12,.3,70],chop:[.45,.35,90],pick:[.5,.5,80],metal:[.35,.7,90],dig:[.4,.2,110],bank:[.3,.2,110],build:[.35,.4,70],hammer:[.35,.4,70],rotary:[.15,.4,120],treefall:[.8,.5,420],split:[.6,.5,140],hit:[.95,.7,230],splash:[.45,.3,170],plunge:[.7,.4,260],plop:[.12,.2,60],success:[.2,.45,160],coin:[0,.25,60],mark:[.15,.4,110],wood:[.12,.15,50],grapple:[.3,.5,140],cast:[.15,.35,110],reel:[.05,.2,50],snap:[.7,.8,180],catch:[.3,.6,240],landed:[.5,.6,300],anchor:[.6,.3,380],gust:[.25,.3,300]}
export function feel(k,amount=1){const f=touch[k];if(f)pad.rumble(f[0]*min(1,amount*1.2),f[1]*min(1,amount*1.2),f[2])}
