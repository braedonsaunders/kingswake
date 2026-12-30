import {footHints,hints as controls} from './controlHints.js'
import {ownsRail} from '../shared/railFishing.js'
import {melee,isThrown} from '../shared/weapons.js'
import {isGun,armedTool,bayonet,spare} from '../shared/arms.js'
import './pad.css'
import {pad,strike,cap,actions,layout,buttonNames,holdFor} from './pad.js'
import {driveMenu,leaveMenu,menuHas,point} from './padMenu.js'
import {wheel} from './padWheel.js'
import {signs,diagram} from './padArt.js'
import {panelWheel} from './buildView.js'
import {strokes} from '../shared/rules.js'
import {waters} from '../shared/cards.js'
import {shipmates,helmOf} from '../shared/crewmates.js'
// What each button means on each page. The hands do the same things they do for
// a keyboard, so nothing in the world needs to know which one is being held.
const {min,max,abs,sign,round}=Math,clamp=(v,a,b)=>max(a,min(b,v))
const $=id=>document.getElementById(id)
export function makePad(g,h){
 const settings=h.settings,out={fwd:0,right:0,run:false,jump:false,attack:false,guard:false,dive:false}
 let running=false,ramp=0,panel=false,next=0,held='',capture='',greeted=false,mute=0,shown='',told='',afloat=false
 if(settings.padLayout!==2){settings.padLayout=2;settings.buttons={}}
 pad.setup(settings)
 const line=document.createElement('div');line.id='padline'
 const help=document.createElement('div');help.id='padhelp';help.hidden=true
 document.body.append(line,help)
 function place(){
  if(g.mode==='dialog')return g.cards.shown&&g.cards.table?'cards':'menu'
  if(g.mode==='workshop')return 'workshop'
  if(g.mode==='survey')return (g.survey.first?g.survey.palette:panel)?'menu':'survey'
  if(g.angling.active)return 'fish'
  if(g.mode==='nav')return g.deck?.()==='helm'?'helm':'menu'
  if(g.mode==='fly')return 'fly'
  if(g.mode!=='play')return 'menu'
  return g.swim?'swim':'foot'
 }
 pad.where(place)
 pad.onchange(on=>{
  if(on){
   if(!greeted){greeted=true;h.note('Controller ready')}
   written=performance.now();hints(place())
  }else{
   wheel.shut();leaveMenu();running=panel=centring=false;point(0,0,false)
   if(!pad.live){greeted=false;h.note('Controller disconnected');if(g.mode==='play')h.press('Escape');else if(g.mode==='nav')strike('Escape')}
  }
 })
 // --- the wheel
 const key=(name,icon,code,note='')=>({name,note,icon:signs[icon],code})
 const ashore=()=>[
  key('Ship','ship','KeyN','Shipyard and boarding'),key('Recall ship','orders','fleet','Choose a ship to sail here'),key('Quests','quests','KeyL'),key('Map','map','KeyM','And everything else to read'),key('Fish','fish','KeyK','Cast from here'),
  ...(h.settings.flying?[key('Fly','stern','F4','Over the whole lake')]:[]),key('Build','build','KeyB'),key('Workshop','workshop','KeyO'),key('Journal','journal','KeyC','Crafting and skills'),key('Inventory','gear','KeyI'),
  ...(g.p.keeps?.includes('lute')?[key('Lute','lute','KeyU','Play something')]:[])]
 const aboard=()=>[
  g.p.deckhand?key('Interact','ship','KeyF','Dock, board or go ashore'):key('Leave helm','ship','KeyE','Walk about the deck'),
  ...(ownsRail(g.p)?[key('Fish','fish','KeyK','Fish over the rail')]:[]),
  key('Pilot','pilot','KeyP',g.p.ship.pilot?'Take the helm back':'Follow the course'),key('Fast passage','passage','KeyN',g.p.ship.passage?'Slow down':'Make time'),key('Chart','map','KeyM'),key('Orders','orders','Tab','Choose ammunition and crew stations'),
  key('View','spyglass','KeyV','Chase, helm or overhead'),key('Crew','crew','KeyC',helmOf(g.players,g.p.ship)===g.p.id?'Next station':'Choose a job'),key('Stern','stern','KeyZ','Use the stern equipment'),key('Hold','ship','Hold','Open cargo'),key('Hunt','hunt','KeyI','Look for a fight'),key('Controls','guide','KeyH'),...(shipmates(g).length?[key('Helm','ship','Helm','Take the helm, or hand it over')]:[])]
 // Going again while it is held, slowly and then not.
 function again(way,first=300,then=95){
  const t=performance.now()
  if(!way){held='';return false}
  if(way===held&&t<next)return false
  next=t+(way===held?then:first);held=way;return true
 }
 const D=k=>pad.hit(k)||pad.down(k)
 const across=()=>(D(15)?1:0)-(D(14)?1:0)||(abs(pad.L.x)>.5&&abs(pad.L.x)>abs(pad.L.y)?sign(pad.L.x):0)
 const along=()=>(D(13)?1:0)-(D(12)?1:0)||(abs(pad.L.y)>.5&&abs(pad.L.y)>=abs(pad.L.x)?sign(pad.L.y):0)
 // --- on your feet
 function walk(dt,swim){
  const p=g.p,tool=p.tool,glass=g.scope.on,{L,R}=pad,spade=tool==='shovel'&&!swim,armed=armedTool(tool)
  // Hard over for a moment turns faster. Aiming is slow and careful.
  ramp=R.d>.96?min(1,ramp+dt*1.7):max(0,ramp-dt*5)
  const speed=(settings.padSpeed??100)/100*(g.aim&&!g.sight?.5:1)*(g.aim?1:1+ramp*.6)
  if(R.d)h.turn(R.x*dt*2.8*speed,-R.y*dt*1.9*speed)
  if(pad.hit('run'))running=!running
  if(L.d<.2)running=false
  Object.assign(out,{fwd:-L.y,right:L.x,run:running,jump:pad.down('jump'),guard:!glass&&(isGun(tool)?pad.down('guard'):(armed||spade)&&pad.down('guard')),dive:swim&&(pad.down('dodge')||pad.down('attack'))})
  out.attack=!swim&&(tool==='bow'||isGun(tool)||isThrown(tool)?pad.hit('attack'):pad.down('attack'))
  if(g.workshop?.placing()){
   out.attack=out.guard=false
   if(pad.hit('attack')){g.workshop.placeConfirm();pad.rumble(.16,.32,60);return}
   if(pad.hit('interact')){g.workshop.placeRotate();pad.rumble(0,.14,28);return}
   if(pad.hit('book')){g.workshop.placeToPlan();pad.rumble(0,.12,24);return}
   if(pad.hit('dodge')||pad.hit('menu')){g.workshop.placeCancel();pad.rumble(0,.12,24);return}
   return
  }
  if(pad.hit('book')){g.scope.set(false);return h.press('KeyI')}
  if(g.walker?.ride){
   out.attack=out.guard=false
   if(pad.hit('wheel'))g.transport.service()
   if(pad.hit('scope'))g.transport.view()
   if(pad.hit('interact'))h.press('KeyE')
   if(pad.hit('map'))h.press('KeyM')
   if(pad.hit('menu'))h.press('Escape')
   return
  }
  // At the wheel of a steamer: the same hands as any other vehicle.
  if(g.steam?.steering()){
   out.attack=out.guard=false
   if(pad.hit('attack'))g.steam.whistle()
   if(pad.hit('scope'))g.steam.view()
   if(pad.hit('interact')||pad.hit('dodge'))g.steam.release()
   if(pad.hit('map'))h.press('KeyM')
   if(pad.hit('menu'))h.press('Escape')
   return
  }
  if(pad.hit('scope')){
   if(!glass&&!swim&&(melee(tool)||tool==='bow'||bayonet(p)))h.press('KeyX')
   else g.scope.set(!g.scope.on)
  }
  if(!swim&&pad.hit('dodge'))glass?g.scope.set(false):h.press('KeyV')
  // With nothing before you to use, the same button fills the gun.
  if(pad.hit('interact')){if(!isGun(tool)||swim||g.walker?.rung||g.walker?.row||g.balloons?.riding||g.offered||g.party.near?.()||!g.gun.reload())h.press('KeyE')}
  if(!swim&&!glass&&pad.held('prev')>195){pad.take('prev');g.quick.open('pad');return}
  for(const [k,d]of [['prev',-1],['next',1]])if(k==='prev'&&!glass?pad.tap(k,195):pad.hit(k))glass?g.scope.zoom(d):swim||h.cycle(d)
  if(pad.hit('menu'))glass?g.scope.set(false):h.press('Escape')
  if(pad.hit('food'))h.press(spade?'KeyR':'KeyQ')
  if(pad.hit('map'))h.press(p.justice?.level?'KeyP':spade?'BracketLeft':'KeyM')
  if(pad.hit('quests'))h.press(spade?'BracketRight':'KeyL')
  if(pad.hit('survey'))h.press('KeyB')
  if(pad.tap('wheel'))h.press('KeyY')
 }
 // --- laying out a building
 let centring=false
 function lay(dt){
  const s=g.survey,{L,R}=pad,part=s.house&&!s.house.base
  if(pad.hit(11)){point(0,0,false);panel=s.menu=false;h.trigger('build-view');return}
  if(pad.hit(8)){if(s.first)h.trigger('build-menu');else s.menu=panel=true;return}
  if(pad.hit(1)||pad.hit(9)){point(0,0,false);return h.resume()}
  if(centring){
   if(L.d>.24||R.d>.24)return
   centring=false
  }
  if(s.first){
   if(pad.hit(3)){wheel.show(panelWheel);return}
   const steady=1-pad.value(6)*.72,speed=(settings.padSpeed??100)/100*steady
   if(R.d)h.turn(R.x*dt*2.65*speed,-R.y*dt*1.85*speed)
   out.right=L.x*steady;out.fwd=-L.y*steady;out.jump=pad.down(0)
   if(pad.hit(10))h.press('KeyF')
   if(part){
    if(pad.hit(14))h.press('KeyQ')
    if(pad.hit(15))h.press('KeyE')
    if(pad.hit(13))h.trigger('build-copy')
   }else if(s.pin){
    const dir=[12,15,13,14].findIndex(k=>!(s.remove&&k===12)&&D(k))
    if(again(dir<0?'':'pin'+dir,290,140))h.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][dir])
   }else{
    if(pad.hit(14))h.trigger('snap')
    if(pad.hit(15))h.trigger('trestles')
   }
  }else{
   if(pad.down(10))s.bearing+=R.x*dt*1.65
   else{s.mx=clamp(s.mx+R.x*dt*680,12,innerWidth-12);s.my=clamp(s.my+R.y*dt*680,12,innerHeight-12)}
   point(s.mx,s.my)
   const z=pad.value(6)-pad.value(7);if(abs(z)>.08)s.zoom=clamp(s.zoom+z*dt*42,12,94)
   out.right=L.x;out.fwd=-L.y
   if(pad.hit(3))h.trigger(part?'join-cut':'trestles')
  }
  const bump=(pad.hit(5)?1:0)-(pad.hit(4)?1:0)
  if(!s.first&&bump){
   const tabs=[...document.querySelectorAll('#planner .hold-tabs button')]
   const i=tabs.findIndex(t=>t.classList.contains('active'))
   if(tabs.length)h.trigger(tabs[(i+tabs.length+bump)%tabs.length].dataset.do)
   pad.rumble(0,.15,30)
   return
  }
  const turn=s.first?bump:(pad.hit(15)?1:0)-(pad.hit(14)?1:0)
  if(turn){
   if(s.house)h.trigger(turn>0?'join-next':'join-prev')
   else{
    const list=[...document.querySelectorAll('#planner [data-do^=choose-].card')].map(e=>e.dataset.do.slice(7))
    const ks=list.length?list:g.town.catalog
    h.choose(ks[(ks.indexOf(s.kind)+ks.length+turn)%ks.length])
    document.querySelector('#planner .card.active')?.scrollIntoView({block:'nearest'})
   }
   pad.rumble(0,.15,30)
  }
  if(pad.hit(s.first?7:0)){
   if(s.error)pad.rumble(.18,0,40)
   h.plan()
  }
  if(pad.hit(2))h.trigger('rotate')
  if(!part&&!s.pin){
   if(!s.remove&&pad.hit(12))h.trigger('raise')
   if(pad.hit(13))h.trigger('lower')
  }
 }
 // --- cards
 function deal(){
  const x=across();if(again(x?'c'+x:'',260,150)){g.cards.key(x<0?'ArrowLeft':'ArrowRight');pad.rumble(0,.15,28)}
  for(const [i,b]of [[1,2],[2,3],[3,1]])if(pad.hit(b))g.cards.key('Digit'+i)
  if(pad.hit(0))g.cards.key('Enter')
  if(pad.hit(8))g.cards.key('KeyX')
  if(pad.hit(9))document.querySelector('#cards [data-c=leave]')?.click()
 }
 function bench(dt){
  if(!g.workshop.state()?.ghost){
   if(pad.hit(2)&&g.workshop.padAlt?.()){pad.rumble(.05,.22,38);return}
   return driveMenu($('workshop'),dt,{back:()=>strike('Escape')})
  }
  leaveMenu()
  const x=across(),y=x?0:along(),fast=pad.L.d>.8
  if(again(x||y?'w'+x+y:'',190,80))strike(x?x<0?'ArrowLeft':'ArrowRight':y<0?'ArrowUp':'ArrowDown',30,{shiftKey:fast})
  if(pad.hit(2))strike('KeyR')
  if(pad.hit(0)){strike('Enter');pad.rumble(.2,.4,70)}
  if(pad.hit(1)||pad.hit(9))strike('Escape')
 }
 function menus(dt){
  if(g.mode==='loading')return
  const deck=g.mode==='nav'&&g.deck?.()
  if(deck==='board'&&(g.p.ship?.board?.how!=='marines'||g.p.ship.board.clear)){for(const [b,k] of [[0,'KeyE'],[2,'KeyQ'],[1,'Escape']])if(pad.hit(b))return strike(k);return}
  if(deck==='board')for(const [k,b]of [['Digit1',2],['Digit2',3],['Digit3',1],['KeyE',0],['Escape',9]])if(pad.hit(b))return strike(k)
  if(g.mode==='survey'&&pad.hit(11)){panel=g.survey.menu=false;leaveMenu();h.trigger('build-view');return}
  if(g.mode==='survey'&&g.survey.palette&&(pad.hit(8)||pad.hit(1)||pad.hit(9))){leaveMenu();h.trigger('build-menu');return}
  if(panel&&pad.hit(8)){panel=false;if(g.survey)g.survey.menu=false;leaveMenu();return}
  const root=g.mode==='menu'?$('front'):g.mode==='survey'?$('planner'):g.mode==='nav'?$('navy'):g.cards.shown?$('ct-end')||g.cards.root:$('dialog')
  if(!root)return
  if(root.querySelector('.sb')&&!menuHas().keys){
   leaveMenu()
   const x=across(),y=x?0:along()
   if(again(x?'sbx'+x:y?'sby'+y:'',260,110)){g.steam.key(x?(x<0?'ArrowLeft':'ArrowRight'):(y<0?'ArrowUp':'ArrowDown'));pad.rumble(0,.14,26)}
   if(pad.hit(0)){g.steam.key('Enter');pad.rumble(.12,.25,45);return}
   if(pad.hit(1)||pad.hit(9)){h.press('Escape');return}
   return
  }
  let ivMove=null
  if(root.querySelector('.iv')&&!menuHas().keys){
   const inv=g.inventory,pop=root.querySelector('.iv-pop'),at=document.activeElement
   if(!document.querySelector('#ledger:not([hidden])')&&pad.hit('book')){leaveMenu();h.press('Escape');return}
   if(pad.hit(1)){if(inv.padBack())pad.rumble(0,.12,24);else{leaveMenu();h.press('Escape')}return}
   if(pop){
    if(pad.hit(9)){if(inv.padBack())pad.rumble(0,.12,24);return}
    driveMenu(pop,dt,{back:()=>{if(inv.padBack())pad.rumble(0,.12,24)}})
    return
   }
   if(pad.hit(9)){if(inv.padDo('Menu',at))pad.rumble(.05,.2,34);return}
   for(const [b,name] of [[2,'X'],[3,'Y'],[6,'LT'],[7,'RT'],[11,'R3']])if(pad.hit(b)&&inv.padDo(name,at)){pad.rumble(.05,.22,38);return}
   // With two panels open, LB/RB always jump between the two panels.
   if(root.querySelector('[data-grid=side]')&&(pad.hit(4)||pad.hit(5))&&inv.padSide()){pad.rumble(0,.15,30);return}
   ivMove=(dx,dy)=>inv.padMove(dx,dy)
  }
  if(root.querySelector('#q-book')&&!menuHas().keys){
   if(pad.hit(2)){const b=root.querySelector('#q-book .q-track');if(b&&!b.disabled){b.click();pad.rumble(.05,.2,35);return}}
   const keep=root.querySelector('#q-book .q-abandon [data-q="keep"]');if(keep&&pad.hit(1)){keep.click();pad.rumble(0,.12,24);return}
  }
  if(root.querySelector('.shop-list')&&!menuHas().keys){
   const row=document.activeElement?.closest?.('.shop-row'),k=row?.dataset?.shelf,info=k&&g.shops?.rowInfo(k)
   for(const r of root.querySelectorAll('.shop-row.shop-hold'))if(r!==row){r.classList.remove('shop-hold');r.style.removeProperty('--sell-hold')}
   if(info?.cloth){
    if(pad.hit(2)){g.shops.tryOn(k);pad.rumble(0,.14,26);return}
   }else if(info?.canSell){
    if(info.haveLots>1){
     const heldMs=pad.held(2)
     if(heldMs>0){
      row.classList.add('shop-hold');row.style.setProperty('--sell-hold',min(1,heldMs/380).toFixed(2))
      if(heldMs>=380){pad.take(2);row.classList.remove('shop-hold');row.style.removeProperty('--sell-hold');g.shops.sellAll(k);pad.rumble(.16,.35,75);return}
     }else{
      row.classList.remove('shop-hold');row.style.removeProperty('--sell-hold')
      if(pad.tap(2,380)){g.shops.sell(k);pad.rumble(.05,.22,40);return}
      if(pad.tap(2,1e9)){g.shops.sellAll(k);pad.rumble(.16,.35,75);return}
     }
    }else if(pad.hit(2)){g.shops.sell(k);pad.rumble(.05,.22,40);return}
   }
  }
  driveMenu(root,dt,{move:ivMove,skip:{look:deck==='yard'||g.mode==='menu'},back:g.mode==='survey'?()=>{panel=false;if(g.survey)g.survey.menu=false}:g.mode==='nav'?()=>strike('Escape'):g.cards.shown?()=>g.cards.key('Escape'):()=>h.press('Escape')})
 }
 // --- what is written at the foot of the screen
 const hint=(list)=>list.filter(Boolean).map(([k,t])=>`<span>${k.split(' ').map(cap).join('')} ${t}</span>`).join('')
 function hints(at){
  let a='',b=''
  if(at==='foot'&&g.workshop?.placing())a=hint([['RT','Place'],['X','Turn'],['View','Floor plan'],['B','Cancel']])
  else if(at==='foot'&&g.walker?.ride)a=''
  else if(at==='foot'){
   const name=k=>buttonNames[pad.map[k]]
   const base=g.scope.on?controls(g,'pad/glass',[['LB RB','Zoom'],[name('interact'),'Pin it']]):footHints(g,name)
   const reloadCue=!g.scope.on&&isGun(g.p?.tool)&&!g.swim&&!g.walker?.ride&&!g.walker?.rung&&!g.walker?.row&&!g.balloons?.riding&&!g.gun?.load&&g.gun?.left(g.p.tool)===0&&spare(g.p)>0&&!g.offered&&!g.party.near?.()
   a=hint(reloadCue?[...base.filter(h=>h[0]!==name('interact')),[name('interact'),'Reload']]:base)
  }else if(at==='survey'&&!g.survey.first){
   const part=g.survey.house&&!g.survey.house.base
   a=hint([['A','Place'],['R3','On foot'],['X','Turn'],['Y',part?'Cutaway':'Trestles'],(g.survey.trestle||g.survey.house?.kind==='block')&&['Up Down','Height'],['LB RB','Category'],['Left Right','Plan'],['LT RT','Zoom'],['View','Plans'],['B','Done']])
  }
  else if(at==='cards')b=hint([['Left Right','Card'],['X',waters[0]],['Y',waters[1]],['B',waters[2]],['View','Enough'],['Menu','Leave']])
  else if(at==='workshop'&&g.workshop.state()?.ghost)b=hint([['LS','Move'],['Pad','Nudge'],['X','Turn'],['A','Place'],['B','Cancel']])
  else if(at==='workshop'&&!menuHas().keys){
   const w=g.workshop.padInfo?.(),spin=!!document.querySelector('#workshop:not([hidden]) canvas[data-spin]')
   b=hint([['A',w?.primary||'Choose'],w?.alt&&['X',w.alt],['LB RB','Tabs'],spin&&['RS','Turn'],['B','Close']])
  }
  else if(at==='menu'&&g.mode==='nav'&&g.deck?.()==='board')b=''
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .sb'))b=hint([['Left Right','Dial'],['Up Down','Turn'],['A','Try handle'],['B','Close']])
  else if(at==='menu'&&document.querySelector('#lb-map,#nv-map'))b=''
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) #q-book')&&!menuHas().keys){const tr=document.querySelector('#q-book .q-track'),ab=document.querySelector('#q-book .q-abandon');b=hint([['A','Choose'],tr&&['X',tr.getAttribute('aria-pressed')==='true'?'Untrack':'Track'],ab&&['B','Keep']])}
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .shop-list')&&!menuHas().keys){
   const k=document.activeElement?.closest?.('.shop-row')?.dataset?.shelf,info=k&&g.shops?.rowInfo(k),tabs=document.querySelectorAll('#dialog .shop-tabs button').length>1
   b=hint([tabs&&['LB RB','Sections'],info?.maxLots>1&&['Left Right','How many'],['A',info?.cloth?(info.mine?'Wear':'Buy'):info?.sellOnly||(!info?.canBuy&&info?.canSell)?'Sell':'Buy'],info?.cloth&&['X','Try on'],info?.cloth&&['RS','Turn'],info?.canSell&&(info.haveLots>1?['X','Sell / Hold sell all']:['X','Sell']),['B','Back']])
  }
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .iv-pop')&&!menuHas().keys){
   const hasAmt=!!document.querySelector('#dialog .iv-pop .iv-amount')
   b=hint([hasAmt&&['Left Right','Amount'],['A','Choose'],['B','Back']])
  }
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .iv-grid')&&!menuHas().keys){
   const active=document.activeElement,onCell=!!active?.matches?.('[data-cell]'),m=g.inventory.moves(active)
   const side=!!document.querySelector('#dialog [data-grid=side]')
   const actA=!onCell&&m.find(q=>q[0]==='A')
   const bulk=m.filter(q=>q[0]==='LT'||q[0]==='RT')
   b=hint([actA&&[actA[0],actA[1]],...bulk.map(q=>[q[0],q[1]]),side?['LB RB','Switch side']:document.querySelector('#ledger:not([hidden])')&&['LB RB','Pages'],['B','Close']])
  }
  else if((at==='menu'||at==='workshop')&&g.mode!=='loading'){const m=menuHas(),spin=!!document.querySelector('#workshop:not([hidden]) canvas[data-spin]'),mir=!!document.querySelector('#dialog.mirror:not([hidden])'),cols=!!document.querySelector('#dialog:not([hidden]) .settings-grid'),adj=!!document.activeElement?.matches?.('select,input[type=range]');b=m.keys?'':hint([['A','Choose'],adj&&['Left Right','Adjust'],g.mode!=='menu'&&!document.body.classList.contains('ledger-on')&&['B','Back'],m.tabs&&!document.body.classList.contains('ledger-on')&&['LB RB','Pages'],cols&&['LB RB','Column'],(spin||mir)&&['RS','Turn'],mir&&['LT RT','Zoom'],m.cursor&&['RS','Point'],m.cursor&&['LT RT','Zoom']])}
  if(a!==shown){shown=a;line.innerHTML=a}
  if(b!==told){told=b;help.innerHTML=b;help.hidden=!b}
 }
 let written=0
 function update(dt){
  pad.poll()
  Object.assign(out,{fwd:0,right:0,run:false,jump:false,attack:false,guard:false,dive:false})
  if(g.waking){pad.clear();return}
  if(g.tender?.active){
   if(pad.live&&pad.pressed){pad.clear();g.tender.skip()}
   return
  }
  if(g.opening?.active){
   if(pad.live&&pad.pressed){pad.clear();h.wake();g.opening.skip()}
   return
  }
  // Asleep, every button means the same thing.
  if(g.night.on){if(pad.live&&pad.pressed){pad.clear();g.night.up()}return}
  if(g.quick.tick())return
  if(!pad.on){
   // A belt key changes the prompts, but the trigger is still held.
   if(g.mode==='play'&&isGun(g.p?.tool)&&!g.scope.on&&!g.walker?.ride)out.guard=pad.down('guard')
   if(g.mode==='survey')g.survey.menu=false
   return
  }
  if(pad.pressed)h.wake()
  const at=place()
  if(g.mode==='survey')g.survey.menu=panel||wheel.open
  if(capture){
   const i=pad.any()
   if(i>=0){
    const was=Object.keys(pad.map).find(k=>pad.map[k]===i)
    if(was)settings.buttons[was]=pad.map[capture]
    settings.buttons[capture]=i;capture='';pad.setup(settings);h.save();page()
   }
   return
  }
  if(wheel.open){
   if(wheel.items===panelWheel){
    if(at!=='survey'||!g.survey.first){wheel.shut();return}
    const q=wheel.drive(3)
    if(!wheel.open)centring=true
    if(q){
     if(!g.survey.house)h.trigger('house')
     h.trigger('join-tool-'+q.kind)
    }
   }else{
    const q=wheel.drive('wheel')
    if(q)q.code==='fleet'?g.fleet.open():strike(q.code)
   }
   return
  }
  if(at!=='menu'&&at!=='workshop')leaveMenu()
  if(at!=='survey'&&at!=='menu')panel=false
  if(!g.walker?.ride&&['foot','swim','helm'].includes(at)&&!g.scope.on&&pad.held('wheel')>=holdFor){pad.take('wheel');wheel.show(at==='helm'?aboard():ashore());return}
  if(at==='foot'||at==='swim')walk(dt,at==='swim')
  else if(at==='fly')g.soar.hands(dt,out,h.turn,(settings.padSpeed??100)/100)
  else if(at==='survey')lay(dt)
  else if(at==='cards')deal()
  else if(at==='workshop')bench(dt)
  else if(at==='menu')menus(dt)
  const t=performance.now()
  if(t-written>90){written=t;hints(place())}
 }
 // --- the page where it is all written down
 const rows=()=>Object.keys(layout).map(k=>h.btn(actions[k].split('  ·')[0]+'<span class="desc">'+(capture===k?'Press a button':cap(buttonNames[pad.map[k]]))+'</span>','bind-'+k,'card'+(capture===k?' on':''))).join('')
 function page(){
  h.page('bind')
  h.modal('Controller',`<div class="tabs">${h.btn('Ashore','bindshore',afloat?'':'active')+h.btn('At sea','bindsea',afloat?'active':'')}</div>${diagram(pad.map,afloat)}<p class="desc">Plug in or pair a controller and press any button. Hold ${cap('Y')} and lean the stick for everything else.</p>
  ${afloat?'':`<h3>Change a button</h3><div class="grid pad-rows">${rows()}</div>`}<hr>${(afloat?'':h.btn('Reset layout','reset-bind'))+h.btn('Done','back','action')}`,'Kingswake',true)
 }
 return {out,update,page,
  shore(v){afloat=!v;page()},
  bind(k){capture=k;page()},cancel(){capture=''},
  reset(){settings.buttons={};pad.setup(settings);h.save();page()}
 }
}
