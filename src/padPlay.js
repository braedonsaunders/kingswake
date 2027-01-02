import {rigOf} from '../shared/iceFleet.js'
import {bowLike} from '../shared/weapons.js'
import {footHints,hints as controls} from './controlHints.js'
import {ownsRail} from '../shared/railFishing.js'
import {melee,isThrown} from '../shared/weapons.js'
import {guns,isGun,armedTool,bayonet,spare} from '../shared/arms.js'
import './pad.css'
import {pad,strike,cap,actions,layout,buttonNames,holdFor} from './pad.js'
import {driveMenu,leaveMenu,menuHas,point} from './padMenu.js'
import {wheel} from './padWheel.js'
import {signs,diagram} from './padArt.js'
import {turnShelf,turnItem,turnPage,turnStuff,stuff} from './buildBook.js'
import {waters} from '../shared/cards.js'
import {shipmates,helmOf} from '../shared/crewmates.js'
// What each button means on each page. The hands do the same things they do for
// a keyboard, so nothing in the world needs to know which one is being held.
const {min,max,abs,sign}=Math,clamp=(v,a,b)=>max(a,min(b,v))
const $=id=>document.getElementById(id)
export function makePad(g,h){
 const settings=h.settings,out={fwd:0,right:0,run:false,jump:false,attack:false,guard:false,dive:false}
 let heldCast=false,running=false,ramp=0,panel=false,next=0,held='',capture='',greeted=false,mute=0,shown='',told='',afloat=false
 if(settings.padLayout!==2){settings.padLayout=2;settings.buttons={}}
 pad.setup(settings)
 const line=document.createElement('div');line.id='padline'
 const help=document.createElement('div');help.id='padhelp';help.hidden=true
 document.body.append(line,help)
 function place(){
  if(g.mode==='dialog')return g.cards.shown&&g.cards.table?'cards':'menu'
  if(g.mode==='workshop')return 'workshop'
  if(g.mode==='survey')return 'survey'
  if(g.angling.active)return 'fish'
  if(g.mode==='nav')return g.deck?.()==='helm'?'helm':'menu'
  if(g.mode==='fly')return 'fly'
  if(g.mode!=='play')return 'menu'
  return g.swim?'swim':'foot'
 }
 pad.where(place)
 pad.onchange(on=>{
  if(on){
   if(!greeted){
    greeted=true;h.note('Controller ready')
    // The first button normally just connects the pad. Opening the
    // chooser is safe even then, and never takes a stroke.
    if(place()==='foot'&&g.p.tool==='shovel'&&pad.holding('food')){
     pad.take('food');g.earthTools.open()
    }
   }
   written=performance.now();hints(place())
  }else{
   wheel.shut();leaveMenu();running=panel=false;point(0,0,false)
   if(!pad.live){greeted=false;h.note('Controller disconnected');if(g.mode==='play')h.press('Escape');else if(g.mode==='nav')strike('Escape')}
  }
 })
 // --- the wheel
 const key=(name,icon,code,note='')=>({name,note,icon:signs[icon],code})
 const ashore=()=>[
  ...(g.p.mount?[key('Call horse','orders','Minus','Whistle to your mount')]:[]),
  ...(g.p.companion?[key(g.p.companion.wait?'Call dog':'Wait here','orders','Backslash','Whistle to your dog')]:[]),
  key('Ship','ship','KeyN','Shipyard and boarding'),key('Fleet','orders','fleet','Crew, officers and ship recall'),key('Quests','quests','KeyL'),key('Map','map','KeyM','And everything else to read'),key('Fish','fish','KeyK','Cast from here'),
  ...(h.canTest()?[key('Fly','stern','F4','Over the whole lake')]:[]),key('Build','build','KeyB'),key('Workshop','workshop','KeyO'),key('Journal','journal','KeyC','Crafting and skills'),key('Inventory','gear','KeyI'),
  ...(g.p.keeps?.includes('lute')?[key('Lute','lute','KeyU','Play something')]:[]),
  ...(g.town.near()&&!g.walker.deck&&!g.balloons?.riding?[key('Town book','book','KeyG','People, work and stores')]:[])]
 const aboard=()=>[
  g.p.deckhand?key('Interact','ship','KeyF','Dock, board or go ashore'):key('Leave helm','ship','KeyE','Walk about the deck'),
  ...(ownsRail(g.p)?[key('Fish','fish','KeyK','Fish over the rail')]:[]),
  ...(g.p.ship.hull==='packet'?[key(g.p.ship.lift&&!g.p.ship.mast?'Land':'Lift','ship','KeyU','Steam and ballast')]:[]),
  key('Pilot','pilot','KeyP',g.p.ship.pilot?'Take the helm back':'Follow the course'),key('Fast passage','passage','KeyN',g.p.ship.passage?'Slow down':'Make time'),key('Chart','map','KeyM'),key('Orders','orders','Tab','Ammunition, crew stations and flags'),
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
  if(!glass&&!swim)g.flick?.stick(R.x,R.y)
  if(R.d)h.turn(R.x*dt*2.8*speed,-R.y*dt*1.9*speed)
  if(pad.hit('run'))running=!running
  if(L.d<.2)running=false
  Object.assign(out,{fwd:-L.y,right:L.x,run:running,jump:pad.down('jump'),guard:!glass&&(isGun(tool)?pad.down('guard'):(armed||spade||tool==='hands')&&pad.down('guard')),dive:swim&&(pad.down('dodge')||pad.down('attack'))})
  out.attack=!swim&&(bowLike(tool)||isGun(tool)||isThrown(tool)?pad.hit('attack'):pad.down('attack'))
  if(pad.hit('book')){g.scope.set(false);return h.press('KeyI')}
  const saddle=g.walker?.ride&&g.w.province.vehicles?.[g.walker.ride]?.kind==='horse'
  if(p.awakened&&(!g.walker?.ride||saddle)&&!swim&&!glass&&!g.galley?.steering()){
   if(pad.held('prev')>195){pad.take('prev');g.quick.open('pad');return}
   if(pad.held('next')>195&&!heldCast){pad.take('next');g.quick.cast();heldCast=true}
   if(!pad.down('next'))heldCast=false
  }
  if(g.walker?.ride){
   out.attack=out.guard=false
   if(!saddle&&pad.hit('prev'))g.transport.stoke()
   if(!saddle&&pad.hit('next'))g.transport.swivel()
   const rig=rigOf(g.w.province.vehicles[g.walker.ride])
   if(rig&&!rig.engine&&p.blood?pad.tap('wheel'):pad.hit('wheel'))g.transport.service()
   if(pad.hit('scope'))g.transport.view()
   if(pad.hit('interact'))h.press('KeyE')
   if(pad.hit('map'))h.press('KeyM')
   if(pad.hit('menu'))h.press('Escape')
   return
  }
  // At the wheel of a galley: the same hands as any other vehicle.
  if(g.galley?.steering()){
   out.attack=out.guard=false
   if(pad.hit('attack'))g.galley.horn()
   if(pad.hit('scope'))g.galley.view()
   if(pad.hit('interact')||pad.hit('dodge'))g.galley.release()
   if(pad.hit('map'))h.press('KeyM')
   if(pad.hit('menu'))h.press('Escape')
   return
  }
  const measured=spade&&!glass&&!g.trackPlan?.track&&['level','ramp','steps'].includes(g.earthTools.id)
  if(measured&&pad.tap('scope',300)){g.setGrade();pad.rumble(.1,.25,50);return}
  // Hold left or right to resize, or to nudge the pinned height.
  if(spade&&(!g.earthTools.kit||g.trackPlan?.track)&&!glass&&!p.justice?.level){
   const up=(pad.down('quests')?1:0)-(pad.down('map')?1:0)
   if(again(up?'blade'+up:'',330,g.trackPlan?.track?45:95)){if(g.trackPlan?.track)h.press(up>0?'BracketRight':'BracketLeft');else{const second=measured&&pad.down('scope');if(second)pad.take('scope');g.adjustTool(up,second)}pad.rumble(0,.12,26)}
   pad.take('map');pad.take('quests')
  }
  if(!measured&&pad.hit('scope')){
   if(!glass&&!swim&&(melee(tool)||tool==='hands'&&(g.fight||p.guard||p.practice||p.spar)||bowLike(tool)||bayonet(p)))h.press('KeyX')
   else g.scope.set(!g.scope.on)
  }
  if(!swim&&pad.hit('dodge'))glass?g.scope.set(false):h.press('KeyV')
  // With nothing before you to use, the same button fills the gun.
  if(pad.hit('interact')){if(!isGun(tool)||swim||g.walker?.rung||g.walker?.row||g.balloons?.riding||g.offered||g.party.near?.()||!g.gun.reload())h.press('KeyE')}
  if(!swim&&!glass&&pad.held('prev')>195){pad.take('prev');g.quick.open('pad');return}
  for(const [k,d]of [['prev',-1],['next',1]])if((k==='prev'||p.awakened)&&!glass?pad.tap(k,195):pad.hit(k))glass?g.scope.zoom(d):swim||h.cycle(d)
  if(pad.hit('menu'))glass?g.scope.set(false):h.press('Escape')
  if(spade){
   if(pad.held('food')>=300){pad.take('food');g.mineStroke();pad.rumble(.1,.25,50)}
   else if(pad.tap('food',300))h.press('KeyR')
  }else if(pad.hit('food'))h.press('KeyQ')
  if(pad.hit('map'))h.press(p.justice?.fine?'KeyP':spade?'BracketLeft':'KeyM')
  if(p.justice?.pursuit?pad.tap('quests',300):pad.hit('quests'))h.press(spade?'BracketRight':'KeyL')
  if(pad.hit('survey'))h.press('KeyB')
  if(pad.tap('wheel'))h.press('KeyY')
 }
 // --- laying out a building
 // The bumpers take the next category, left and right the next thing in it, up and
 // down what it is made of, or how high it stands where there is no choice of that.
 function lay(dt){
  const s=g.survey,{L,R}=pad,t=h.trigger
  if(pad.hit(1)||pad.hit(9)){point(0,0,false);return h.resume()}
  // Held, View changes where one looks from. A stick pressed in by a thumb in a
  // hurry never does.
  if(pad.held(8)>360){pad.take(8);point(0,0,false);t('build-view');pad.rumble(0,.2,40);return}
  if(pad.tap(8,360)){turnPage(g,1,t);pad.rumble(0,.18,34);return}
  if(!s.first&&pad.hit(11)){point(0,0,false);return t('build-view')}
  const fine=pad.value(6)
  if(s.first){
   const steady=1-fine*.72,speed=(settings.padSpeed??100)/100*steady
   if(R.d)h.turn(R.x*dt*2.65*speed,-R.y*dt*1.85*speed)
   out.right=L.x*steady;out.fwd=-L.y*steady;out.jump=pad.down(0)
   if(pad.hit(10)&&L.d<.5)h.press('KeyF')
  }else{
   if(pad.down(10))s.bearing+=R.x*dt*1.65
   else{s.mx=clamp(s.mx+R.x*dt*680,12,innerWidth-12);s.my=clamp(s.my+R.y*dt*680,12,innerHeight-12)}
   point(s.mx,s.my)
   const z=fine-pad.value(7);if(abs(z)>.08)s.zoom=clamp(s.zoom+z*dt*42,12,94)
   out.right=L.x;out.fwd=-L.y
  }
  choosing(s,fine)
 }
 // What is in hand and what becomes of it. The same ashore and in a cabin at sea.
 function choosing(s,fine){
  const t=h.trigger,shelf=(pad.hit(5)?1:0)-(pad.hit(4)?1:0)
  if(shelf){turnShelf(g,shelf,t);pad.rumble(0,.18,34)}
  const side=(D(15)?1:0)-(D(14)?1:0),up=(D(12)?1:0)-(D(13)?1:0)
  if(again(side||up?'b'+side+up:'',330,150)){
   if(side)turnItem(g,side,t)
   else if(s.first&&fine>.4||!stuff(g))t(up>0?'raise':'lower')
   else turnStuff(g,-up,t)
   pad.rumble(0,.12,26)
  }
  if(pad.hit(s.first?7:0)){
   if(s.error&&!(s.remove&&!s.remove.done))pad.rumble(.18,0,40)
   if(s.sea)g.fit.click();else h.plan()
  }
  if(pad.hit(2))t('rotate')
  // Held, the same button takes it down. That is counted where the ring is drawn.
  if(pad.tap(3,260))t('build-copy')
 }
 g.padFit=()=>{
  if(pad.hit(1)||pad.hit(9))return g.fit.end()
  choosing(g.survey,pad.value(6))
  // The rest of the hand is for the ship, and she is not being sailed just now.
  for(const k of [0,2,3,6,7,8,10,11,12,13])pad.hit(k)
 }
 // --- cards
 function deal(){
  const x=across();if(again(x?'c'+x:'',260,150)){g.cards.key(x<0?'ArrowLeft':'ArrowRight');pad.rumble(0,.15,28)}
  for(const [i,b]of [[1,2],[2,3],[3,1]])if(pad.hit(b))g.cards.key('Digit'+i)
  if(pad.hit(0))g.cards.key('Enter')
  if(pad.hit(8))g.cards.key('KeyX')
  if(pad.hit(9))document.querySelector('#cards [data-c=leave]')?.click()
 }
 const bench=dt=>driveMenu($('workshop'),dt,{back:()=>strike('Escape')})
 function menus(dt){
  if(g.mode==='loading')return
  const deck=g.mode==='nav'&&g.deck?.()
  if(deck==='board'&&(g.p.ship?.board?.how!=='marines'||g.p.ship.board.clear)){for(const [b,k] of [[0,'KeyE'],[2,'KeyQ'],[1,'Escape']])if(pad.hit(b))return strike(k);return}
  if(deck==='board')for(const [k,b]of [['Digit1',2],['Digit2',3],['Digit3',1],['KeyE',0],['Escape',9]])if(pad.hit(b))return strike(k)
  if(panel&&pad.hit(8)){panel=false;leaveMenu();return}
  const root=g.mode==='menu'?$('front'):g.mode==='nav'?$('navy'):g.cards.shown?$('ct-end')||g.cards.root:$('dialog')
  if(!root)return
  if(root.querySelector('.sb')&&!menuHas().keys){
   leaveMenu()
   const x=across(),y=x?0:along()
   if(again(x?'sbx'+x:y?'sby'+y:'',260,110)){g.galley.key(x?(x<0?'ArrowLeft':'ArrowRight'):(y<0?'ArrowUp':'ArrowDown'));pad.rumble(0,.14,26)}
   if(pad.hit(0)){g.galley.key('Enter');pad.rumble(.12,.25,45);return}
   if(pad.hit(1)||pad.hit(9)){h.press('Escape');return}
   return
  }
  let move=root.querySelector('#skill-book')?g.skillBook.move:null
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
   // The bumpers belong to the pages. Over to the trunk or the chest is the stick
   // past the last column, or the same stick pressed in.
   if(root.querySelector('[data-grid=side]')&&pad.hit(10)&&inv.padSide()){pad.rumble(0,.15,30);return}
   move=(dx,dy)=>inv.padMove(dx,dy)
  }
  if(root.querySelector('#q-book')&&!menuHas().keys){
   if(pad.hit(2)){const b=root.querySelector('#q-book .q-track');if(b&&!b.disabled){b.click();pad.rumble(.05,.2,35);return}}
   const keep=root.querySelector('#q-book .q-abandon [data-q="keep"]');if(keep&&pad.hit(1)){keep.click();pad.rumble(0,.12,24);return}
  }
  if(g.counter.active&&!menuHas().keys){
   leaveMenu()
   const x=across()
   return g.counter.drive(x,x?0:along(),again)
  }
  driveMenu(root,dt,{move,skip:{look:deck==='yard'||g.mode==='menu'},back:g.mode==='nav'?()=>strike('Escape'):g.cards.shown?()=>g.cards.key('Escape'):()=>h.press('Escape')})
 }
 // --- what is written at the foot of the screen
 const hint=(list)=>list.filter(Boolean).map(([k,t])=>`<span>${k.split(' ').map(cap).join('')} ${t}</span>`).join('')
 function hints(at){
  let a='',b=''
  if(at==='foot'&&g.walker?.ride)a=''
  else if(at==='foot'){
   const name=k=>buttonNames[pad.map[k]]
   const base=g.scope.on?controls(g,'pad/glass',[['LB RB','Zoom'],[name('interact'),'Pin it']]):footHints(g,name)
   const reloadCue=!g.scope.on&&isGun(g.p?.tool)&&!g.swim&&!g.walker?.ride&&!g.walker?.rung&&!g.walker?.row&&!g.balloons?.riding&&!g.gun?.load&&g.gun?.left(g.p.tool)<guns[g.p.tool].holds&&spare(g.p)>0&&!g.offered&&!g.party.near?.()
   a=hint(reloadCue?[...base.filter(h=>h[0]!==name('interact')),[name('interact'),'Reload']]:base)
  }
  else if(at==='cards')b=hint([['Left Right','Card'],['X',waters[0]],['Y',waters[1]],['B',waters[2]],['View','Enough'],['Menu','Leave']])
  else if(at==='workshop'&&!menuHas().keys){
   const w=g.workshop.padInfo?.(),spin=!!document.querySelector('#workshop:not([hidden]) canvas[data-spin]')
   b=hint([['A',w?.primary||'Choose'],w?.alt&&['X',w.alt],['LB RB','Tabs'],spin&&['RS','Turn'],['B','Close']])
  }
  else if(at==='menu'&&g.mode==='nav'&&g.deck?.()==='board')b=''
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .sb'))b=hint([['Left Right','Dial'],['Up Down','Turn'],['A','Try handle'],['B','Close']])
  else if(at==='menu'&&document.querySelector('#lb-map,#nv-map'))b=''
  else if(at==='menu'&&document.body.dataset.leaf==='skills'){
   const confirm=document.activeElement?.hasAttribute('data-spend')
   b=hint([['Up Down','Browse'],['Left Right','Branches and columns'],['A',confirm?'Confirm':'Choose'],['B',confirm?'Cancel':'Close']])
  }
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) #q-book')&&!menuHas().keys){const tr=document.querySelector('#q-book .q-track'),ab=document.querySelector('#q-book .q-abandon');b=hint([['A','Choose'],tr&&['X',tr.getAttribute('aria-pressed')==='true'?'Untrack':'Track'],ab&&['B','Keep']])}
  else if(at==='menu'&&g.counter.active)b=''
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .iv-pop')&&!menuHas().keys){
   const hasAmt=!!document.querySelector('#dialog .iv-pop .iv-amount')
   b=hint([hasAmt&&['Left Right','Amount'],['A','Choose'],['B','Back']])
  }
  else if(at==='menu'&&document.querySelector('#dialog:not([hidden]) .iv-grid')&&!menuHas().keys){
   const active=document.activeElement,onCell=!!active?.matches?.('[data-cell]'),m=g.inventory.moves(active)
   const side=!!document.querySelector('#dialog [data-grid=side]')
   const actA=!onCell&&m.find(q=>q[0]==='A')
   const bulk=m.filter(q=>q[0]==='LT'||q[0]==='RT')
   b=hint([actA&&[actA[0],actA[1]],...bulk.map(q=>[q[0],q[1]]),side&&['L3','Switch side'],document.querySelector('#ledger:not([hidden])')&&['LB RB','Pages'],['B','Close']])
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
  if(g.earthTools.tick()||g.quick.tick())return
  if(!pad.on){
   // A belt key changes the prompts, but the trigger is still held.
   if(g.mode==='play'&&isGun(g.p?.tool)&&!g.scope.on&&!g.walker?.ride)out.guard=pad.down('guard')
   return
  }
  if(pad.pressed)h.wake()
  const at=place()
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
   if(wheel.fleet)return
   // A gift uses RB only on the open wheel. Keep the bumper down to
   // sustain it after closing the wheel, without casting or firing.
   if(wheel.gift&&pad.hit(5)){
    wheel.shut();pad.releaseWheel();g.oldBlood.usePad()
    return
   }
   const q=wheel.drive('wheel')
   if(q?.code==='blood')return h.note(g.oldBlood.cycle())
   if(q)q.code==='fleet'?g.fleet.open():strike(q.code)
   return
  }
  if(at!=='menu'&&at!=='workshop')leaveMenu()
  if(at!=='menu')panel=false
  if(at==='foot'&&g.walker?.ride&&g.p.blood&&pad.held('wheel')>=holdFor){
   const rig=rigOf(g.w.province.vehicles[g.walker.ride])
   if(rig&&!rig.engine){
    pad.take('wheel')
    wheel.show([key('Next gift','hunt','blood'),key('Map','map','KeyM')],g.p.blood)
    return
   }
  }
  if(!g.walker?.ride&&['foot','swim','helm'].includes(at)&&!g.scope.on&&!g.fit.on&&pad.held('wheel')>=holdFor){pad.take('wheel');wheel.show(at==='helm'?aboard():ashore(),g.p.blood);return}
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
