import {pad,cap} from './pad.js'
// Any page made of buttons, driven with a stick. Things are chosen by where
// they are on the glass, so no page needs to know that this exists.
const {abs,max,min,sign,round}=Math
const pick='button,select,input,textarea,a[href],[role=button],[data-lb],[data-card],[data-nav],[data-do],[data-item],[data-slot],summary'
const seen=el=>{const r=el.getBoundingClientRect();return r.width>3&&r.height>3&&!el.disabled&&el.type!=='hidden'&&el.checkVisibility?.({visibilityProperty:true,opacityProperty:true})!==false?r:null}
const name=el=>el.tagName+JSON.stringify({...el.dataset})+(el.id||'')+(Object.keys(el.dataset).length?'':el.textContent.slice(0,40))
let last=null,page=null,next=0,going='',cursor=null,free=false,grip=null,slide=0,keysUp=null,spin=0,turning=false
let pages=false,looking=false
export const menuHas=()=>({tabs:pages,cursor:looking,keys:!!keysUp})
const dot=document.createElement('div');dot.id='pad-cursor';dot.hidden=true
// A mark to point with, for the pages that do their own pointing.
export function point(x,y,on=true){if(!dot.parentNode)document.body.append(dot);dot.hidden=!on;if(on)dot.style.transform=`translate(${x}px,${y}px)`}
const all=root=>{
 const out=[];for(const el of root.querySelectorAll(pick)){const r=seen(el);if(!r)continue;if(el.tagName!=='BUTTON'&&!el.matches('select,input,textarea,a')&&el.querySelector(pick))continue;out.push({el,r})}
 return out
}
function focus(o){
 if(!o)return
 const el=o.el||o;if(el.tabIndex<0&&!el.hasAttribute('tabindex'))el.tabIndex=-1
 for(const q of document.querySelectorAll('.pad-at'))if(q!==el)q.classList.remove('pad-at')
 el.classList.add('pad-at');el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})
 const r=el.getBoundingClientRect();last={name:name(el),x:r.x+r.width/2,y:r.y+r.height/2,el};el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:last.x,clientY:last.y}))
}
// Straight ahead is best. A little to one side is better than a long way off.
function toward(list,from,dx,dy){
 let best,score=1e9
 for(const o of list){
  if(o.el===from.el)continue
  const r=o.r,f=from.r,cx=r.x+r.width/2,cy=r.y+r.height/2,fx=f.x+f.width/2,fy=f.y+f.height/2
  const ahead=dx?dx*(cx-fx):dy*(cy-fy);if(ahead<4)continue
  const gap=dx?max(0,dx>0?r.left-f.right:f.left-r.right):max(0,dy>0?r.top-f.bottom:f.top-r.bottom)
  const over=dx?max(0,max(r.top,f.top)-min(r.bottom,f.bottom)):max(0,max(r.left,f.left)-min(r.right,f.right))
  const off=dx?abs(cy-fy):abs(cx-fx),beside=dx?(dx>0?r.left<f.right-6:r.right>f.left+6):(dy>0?r.top<f.bottom-6:r.bottom>f.top+6),s=gap+over*2.4+off*.28+ahead*.12+(beside?700:0)
  if(s<score){score=s;best=o}
 }
 return best
}
// The main button, unless getting to it would scroll the page out from under you.
const showing=(root,o)=>{const p=o.el.closest('.panel');return !p||o.r.bottom<=p.getBoundingClientRect().bottom+2}
const first=(root,list)=>(root.id==='pad-keys'&&list.find(o=>o.el.dataset.c==='q'))||list.find(o=>o.el.matches('[data-grid=pack] [data-cell]:not(.iv-empty)'))||list.find(o=>o.el.matches('[data-grid=pack] [data-cell],.q-row[aria-pressed=true],.settings-grid #quality,.mr-two button.on,.hb-goal button,.guide-tabs .active'))||(root.id==='planner'&&list.find(o=>o.el.matches('.card.active,.jh-parts [aria-pressed=true]')))||list.find(o=>o.el.matches('[autofocus],.action,.lb-card .row button')&&showing(root,o))||list.find(o=>!o.el.matches('.close,[aria-label="Close"]'))||list[0]
const tabs=root=>{
 const strip=document.getElementById('ledger');if(strip&&!strip.hidden)return [...strip.querySelectorAll('[data-leaf]')].filter(seen)
 for(const n of root.querySelectorAll('[role=tablist],.tabs,nav:not(#menu)')){const l=[...n.querySelectorAll('button')].filter(seen);if(l.length>1)return l}
 return null
}
const current=l=>max(0,l.findIndex(e=>e.matches('.on,.active,.selected,[aria-selected=true],[aria-pressed=true],[aria-current]:not([aria-current=false])')))
const send=(el,type,x,y,extra={})=>el?.dispatchEvent(new (type.startsWith('pointer')?PointerEvent:type==='wheel'?WheelEvent:MouseEvent)(type,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true,...extra}))
function change(el,by){
 if(el.tagName==='SELECT'){const n=el.options.length;el.selectedIndex=(el.selectedIndex+by+n)%n}
 else{const span=(+el.max||100)-(+el.min||0),step=max(+el.step||1,round(span/25));el.value=min(+el.max||100,max(+el.min||0,+el.value+by*step))}
 for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}));pad.rumble(0,.12,30)
}
// Keep a draft until Done. The counter still validates the available balance
// and a separate press at the counter is required to move any money.
export function coinKeys(input){
 const box=document.createElement('div');box.id='pad-keys'
 let draft=''
 const help='Enter silver, or use S and C for 12s 50c'
 box.innerHTML=`<div><output></output>${['12345','67890'].map(r=>'<p>'+[...r].map(c=>`<button data-c="${c}">${c}</button>`).join('')+'</p>').join('')}<p><button data-c="s" class="w">S · Silver</button><button data-c="c" class="w">C · Copper</button><button data-c="back" class="w">Delete</button><button data-c="done" class="w">Done</button></p><small>${cap('A')} Choose ${cap('X')} Delete ${cap('Menu')} Done ${cap('B')} Cancel</small></div>`
 const out=box.querySelector('output')
 out.textContent=help
 const cancel=()=>{box.remove();keysUp=null;page=null;pad.clear()}
 const type=c=>{
  if(c==='done'){
   if(!draft)return cancel()
   const previous=input.value
   input.value=draft;input.dispatchEvent(new Event('input',{bubbles:true}))
   if(input.validity.valid)return cancel()
   out.textContent=draft+'  ·  '+input.validationMessage
   input.value=previous;input.dispatchEvent(new Event('input',{bubbles:true}))
   return
  }
  if(c==='back')draft=draft.slice(0,-1)
  else if(draft.length<input.maxLength&&/^\d*(s\d*)?c?$/.test(draft+c))draft+=c
  out.textContent=draft||help
 }
 box.onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c)type(c)}
 document.body.append(box);keysUp={box,type,cancel};page=null
}
// --- letters
const rows=['1234567890','qwertyuiop','asdfghjkl-','zxcvbnm\'’.'.slice(0,9)+'/']
export function letters(input){
 const box=document.createElement('div');box.id='pad-keys';const secret=input.type==='password',plain=input.id==='code'||input.name==='password'||input.id==='word';let caps=!input.value&&!plain
 const draw=()=>{box.innerHTML=`<div><output>${(secret?input.value.replace(/.(?=.)/g,'•'):input.value).replace(/[<&]/g,'')||'&nbsp;'}</output>${rows.map(r=>'<p>'+[...r].map(c=>`<button data-c="${c}">${caps?c.toUpperCase():c}</button>`).join('')+'</p>').join('')}<p><button data-c="up" class="w">Shift</button><button data-c=" " class="s">Space</button><button data-c="back" class="w">Delete</button><button data-c="done" class="w action">Done</button></p><small>${cap('X')} Delete ${cap('Y')} Space ${cap('Menu')} Done</small></div>`}
 const type=c=>{
  if(c==='done'){box.remove();keysUp=null;input.dispatchEvent(new Event('change',{bubbles:true}));page=null;focus(input);return}
  if(c==='up')caps=!caps
  else{input.value=c==='back'?input.value.slice(0,-1):input.value.length<(input.maxLength>0?input.maxLength:120)?input.value+(caps?c.toUpperCase():c):input.value;if(c!=='back'&&c!==' ')caps=false;if(!input.value&&!plain)caps=true;input.dispatchEvent(new Event('input',{bubbles:true}))}
  const was=document.activeElement?.dataset?.c;draw();focus(box.querySelector(`[data-c="${CSS.escape(was||'q')}"]`))
 }
 box.onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c)type(c)}
 draw();document.body.append(box);keysUp={box,type};page=null
}
export function leaveMenu(){if(page){page=null;last=null;free=false;dot.hidden=true;grip=null;for(const q of document.querySelectorAll('.pad-at'))q.classList.remove('pad-at')}}
// One turn of it. root is the page on top, back is what B does there.
export function driveMenu(root,dt,{back,skip={},move}={}) {
 if(!dot.parentNode)document.body.append(dot)
 const time=performance.now()
 const chart=!keysUp&&root.querySelector('#lb-map,#nv-map')
 const strip=root.closest?.('#dialog')&&document.querySelector('#ledger:not([hidden])')
 // The bumpers turn the page and View closes the book, whatever is open on it:
 // a trunk, a hold, a collection, a small choice. Nothing on a page takes them.
 if(strip){
  const dir=Number(pad.hit(5))-Number(pad.hit(4))
  if(dir){
   const l=[...strip.querySelectorAll('[data-leaf]')]
   keysUp?.type('done');leaveMenu();going='';l[(current(l)+dir+l.length)%l.length]?.click();pad.rumble(0,.2,40);return
  }
  if(pad.hit('book')){keysUp?.type('done');leaveMenu();return strip.querySelector('[data-exit]')?.click()}
 }
 if(keysUp)root=keysUp.box
 let list=all(root);if(!list.length&&!root.querySelector('canvas')){if(pad.hit('menu')||pad.hit(1))back?.();return}
 let at=list.find(o=>o.el===document.activeElement)
 if(chart?.chartPan){
  const dpad=[12,13,14,15].some(i=>pad.hit(i)),was=chart.buttons
  if(chart.chartPan(dt)&&!chart.drawer)chart.buttons=false
  if(dpad||chart.drawer)chart.buttons=true
  free=false;grip=null;dot.hidden=true;looking=pages=false
  if(chart.chartKeys?.()){at=last=null;return}
  // From the chart to its buttons: the card of what is picked out comes first.
  if(!was&&chart.buttons){last=null;page=root;focus(first(root,list));going='held';next=performance.now()+330;pad.rumble(0,.1,24);return}
  if(!chart.buttons){
   if(at){at.el.classList.remove('pad-at');at.el.blur()}
   if(pad.hit(0))chart.chartPress()
   if(pad.hit(1)||pad.hit(9))back?.()
   return
  }
 }
 if(page!==root){page=root;free=false;dot.hidden=true;last=root.id==='pad-keys'?null:last}
 if(at&&!at.el.classList.contains('pad-at')&&pad.on)focus(at)
 if(!at&&pad.on&&list.length){
  // The page was drawn again underneath. Stay where we were.
  const again=last&&list.find(o=>name(o.el)===last.name)
  at=again||first(root,list);focus(at);at=list.find(o=>o.el===document.activeElement)||at
 }
 const D=k=>pad.hit(k)||pad.down(k)
 const dx=(D(15)?1:0)-(D(14)?1:0)||((!chart||chart.drawer)&&abs(pad.L.x)>.5&&abs(pad.L.x)>abs(pad.L.y)?sign(pad.L.x):0),dy=(D(13)?1:0)-(D(12)?1:0)||((!chart||chart.drawer)&&abs(pad.L.y)>.5&&abs(pad.L.y)>=abs(pad.L.x)?sign(pad.L.y):0)
 const way=dx||dy?dx+','+dy:''
 if(!way)going=''
 else if(going==='held'?time>next:way!==going||time>next){
  next=time+(way!==going?330:105);going=way
  if(free){free=false;dot.hidden=true}
  const el=at?.el
  if(el&&dx&&(el.tagName==='SELECT'||el.type==='range'))change(el,dx)
  else if(move?.(dx,dy)){pad.rumble(0,.1,24)}
  else if(at){const to=toward(list,at,dx,dy);if(to){focus(to);pad.rumble(0,.1,24)}}
 }
 // Something to look at closely gets a pointer. Everything else gets scrolled.
 const spinner=root.querySelector('canvas[data-spin]'),canvas=!spinner&&[...root.querySelectorAll('canvas')].find(c=>{const r=c.getBoundingClientRect();return r.width>220&&r.height>160&&c.checkVisibility?.()!==false})
 if(spinner&&abs(pad.R.x)>.05){spin+=pad.R.x*dt*420;if(!turning){turning=true;spin=0;send(spinner,'pointerdown',0,0,{buttons:1})}send(spinner,'pointermove',spin,0,{buttons:1})}
 else if(turning){turning=false;if(spinner)send(spinner,'pointerup',spin,0)}
 if(skip.look||chart){}
 else if(canvas){
  if(pad.R.d>.05){
   const r=canvas.getBoundingClientRect();cursor??={x:r.x+r.width/2,y:r.y+r.height/2};if(!free&&(cursor.x<r.x||cursor.x>r.right||cursor.y<r.y||cursor.y>r.bottom))cursor={x:r.x+r.width/2,y:r.y+r.height/2}
   free=true;dot.hidden=false;cursor.x=max(r.x+2,min(r.right-2,cursor.x+pad.R.x*dt*780));cursor.y=max(r.y+2,min(r.bottom-2,cursor.y+pad.R.y*dt*780))
   dot.style.transform=`translate(${cursor.x}px,${cursor.y}px)`
   const el=grip||document.elementFromPoint(cursor.x,cursor.y);send(el,'pointermove',cursor.x,cursor.y,{buttons:grip?1:0});send(el,'mousemove',cursor.x,cursor.y,{buttons:grip?1:0})
  }
  const z=pad.value(7)-pad.value(6);if(abs(z)>.1){slide+=z*dt*60;if(abs(slide)>3){const r=canvas.getBoundingClientRect(),x=free?cursor.x:r.x+r.width/2,y=free?cursor.y:r.y+r.height/2;send(canvas,'wheel',x,y,{deltaY:-slide*7});slide=0}}
 }else if(abs(pad.R.y)>.05){
  let s=at?.el||root;while(s&&s!==document.body&&!(s.scrollHeight>s.clientHeight+6&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement
  if(!s||s===document.body)s=[root,...root.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+6&&/auto|scroll/.test(getComputedStyle(e).overflowY))
  if(s)s.scrollTop+=pad.R.y*dt*1100
 }
 if(keysUp){
  if(pad.hit(2)){next=time+420;return keysUp.type('back')}
  if(pad.down(2)&&time>next){next=time+70;return keysUp.type('back')}
  if(pad.hit(3))return keysUp.type(' ')
  if(pad.hit(1))return keysUp.cancel?keysUp.cancel():keysUp.type('done')
  if(pad.hit(9))return keysUp.type('done')
 }
 const l=strip?null:tabs(root),turn=l?(pad.hit(5)?1:0)-(pad.hit(4)?1:0):0
 pages=!!l||!!strip;looking=!!canvas&&!skip.look&&!chart
 if(turn){const t=l[(current(l)+turn+l.length)%l.length];focus(t);t.click();if(root.id==='planner')last=null;pad.rumble(0,.2,40)}
 const cols=!l&&!strip&&root.querySelector('.settings-grid')
 if(cols&&(pad.hit(4)||pad.hit(5))){
  const kids=[...cols.children],i=kids.findIndex(k=>k.contains(at?.el)),other=kids[i===0?1:0]
  const fy=at?at.r.y+at.r.height/2:0,pick=list.filter(o=>other?.contains(o.el)).sort((a,b)=>abs(a.r.y+a.r.height/2-fy)-abs(b.r.y+b.r.height/2-fy))[0]
  if(pick){focus(pick);pad.rumble(0,.15,30);return}
 }
 if(free&&grip&&!pad.down(0)){send(grip,'pointerup',cursor.x,cursor.y);send(grip,'mouseup',cursor.x,cursor.y);send(grip,'click',cursor.x,cursor.y);grip=null}
 if(pad.hit(0)){
  if(free){grip=document.elementFromPoint(cursor.x,cursor.y);send(grip,'pointerdown',cursor.x,cursor.y,{buttons:1});send(grip,'mousedown',cursor.x,cursor.y,{buttons:1})}
  else if(at){
   const el=at.el
   if(el.matches('input:not([type=checkbox]):not([type=range]):not([type=radio]),textarea')&&!el.readOnly)letters(el)
   else if(el.tagName==='SELECT')change(el,1)
   else el.click()
   pad.rumble(.05,.25,45)
  }
 }
 if(pad.hit(1)||pad.hit(9))back?.()
}
