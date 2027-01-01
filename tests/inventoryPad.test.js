import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {vehicle} from '../shared/transport.js'
import {goodsAction,emptyGoods} from '../server/goods.js'

registerHooks({
 load(url,ctx,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true}
  return next(url,ctx)
 }
})

// Minimal DOM & gamepad harness so makeInventory and pad can be tested directly in Node.
let clock=5000,held=[],plugged=true,activeEl=null
const classes=new Set(),css=new Map(),winEvents=new Map()
globalThis.addEventListener=(t,fn)=>{(winEvents.get(t)||winEvents.set(t,[]).get(t)).push(fn)}
globalThis.CSS={escape:s=>String(s)}
Object.defineProperty(performance,'now',{configurable:true,value:()=>clock})
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>plugged?[{index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i),value:+held.includes(i)}))}]:[null]}})

class El{
 constructor(tag,attrs={},parent=null){
  this.tagName=tag.toUpperCase();this.attrs=attrs;this.parentElement=parent;this.children=[];this.listeners=new Map();this.style={};this._html='';this._text='';this.scrollTop=0;this.disabled='disabled' in attrs;this.type=attrs.type||''
  this.dataset={}
  for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v
  const cls=(attrs.class||'').trim().split(/\s+/).filter(Boolean)
  this._cls=new Set(cls)
  this.classList={
   add:c=>this._cls.add(c),remove:c=>this._cls.delete(c),contains:c=>this._cls.has(c),
   toggle:(c,v)=>{const on=v===undefined?!this._cls.has(c):!!v;on?this._cls.add(c):this._cls.delete(c);return on}
  }
 }
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this._text=String(v);this.children=[]}
 get isConnected(){return true}
 get offsetWidth(){return 260}
 get offsetHeight(){return 130}
 getBoundingClientRect(){
  if(this.dataset.cell){
   const [at,i]=this.dataset.cell.split('/'),idx=+i,col=idx%6,row=Math.floor(idx/6)
   const left=(at==='side'?640:20)+col*90,top=100+row*88
   return {left,top,right:left+84,bottom:top+83,width:84,height:83}
  }
  return {left:0,top:0,right:1240,bottom:720,width:1240,height:720}
 }
 focus(){activeEl=this;this.dispatch('focusin',{target:this})}
 scrollIntoView(){}
 addEventListener(t,fn){(this.listeners.get(t)||this.listeners.set(t,[]).get(t)).push(fn)}
 dispatch(t,e){
  let cur=this
  while(cur){
   for(const fn of cur.listeners.get(t)||[])fn(e)
   cur=cur.parentElement
  }
 }
 click(){this.dispatch('click',{target:this,detail:0})}
 contains(el){let cur=el;while(cur){if(cur===this)return true;cur=cur.parentElement}return false}
 matches(sel){
  return sel.split(',').some(part=>{
   const s=part.trim();if(!s)return false
   if(s==='[data-cell]')return 'cell' in this.dataset
   if(s==='[data-cell]:not(.iv-empty)')return 'cell' in this.dataset&&!this._cls.has('iv-empty')
   if(s==='.iv-pop [data-iv]')return 'iv' in this.dataset&&!!this.closest('.iv-pop')
   if(s==='.iv-find input')return this.tagName==='INPUT'&&!!this.closest('.iv-find')
   if(s==='.iv-pop .iv-act:enabled')return this._cls.has('iv-act')&&!this.disabled&&!!this.closest('.iv-pop')
   if(s==='.iv-pop button:enabled')return this.tagName==='BUTTON'&&!this.disabled&&!!this.closest('.iv-pop')
   if(s==='.iv-pop input[type=range]')return this.tagName==='INPUT'&&this.type==='range'&&!!this.closest('.iv-pop')
   const dm=s.match(/^\[data-([a-z-]+)(?:="([^"]*)")?\](?::not\(:disabled\))?$/)
   if(dm){
    const key=dm[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())
    if(!(key in this.dataset))return false
    if(dm[2]!==undefined&&this.dataset[key]!==dm[2])return false
    if(s.endsWith(':not(:disabled)')&&this.disabled)return false
    return true
   }
   const cm=s.match(/^\.([a-z-]+)(?:\.([a-z-]+))?(?::(enabled))?$/)
   if(cm)return this._cls.has(cm[1])&&(!cm[2]||this._cls.has(cm[2]))&&(!cm[3]||!this.disabled)
   return false
  })
 }
 closest(sel){let cur=this;while(cur){if(cur.matches(sel))return cur;cur=cur.parentElement}return null}
 walk(out=[]){for(const c of this.children){out.push(c);c.walk(out)}return out}
 querySelectorAll(sel){
  const all=this.walk()
  if(sel.includes(' ')){
   const parts=sel.trim().split(/\s+/)
   return all.filter(el=>{
    if(!el.matches(parts[parts.length-1]))return false
    let cur=el.parentElement
    for(let i=parts.length-2;i>=0;i--){
     while(cur&&!cur.matches(parts[i]))cur=cur.parentElement
     if(!cur)return false
     cur=cur.parentElement
    }
    return true
   })
  }
  return all.filter(el=>el.matches(sel))
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 get innerHTML(){return this._html}
 set innerHTML(html){
  this._html=html;this._text='';this.children=[]
  const stack=[this]
  const re=/<(\/)?([a-z0-9]+)([^>]*)>|([^<]+)/gi
  let m
  while((m=re.exec(html))){
   if(m[4]){stack[stack.length-1]._text+=m[4];continue}
   const [,close,tag,raw]=m,t=tag.toLowerCase()
   if(close){if(stack.length>1)stack.pop();continue}
   const attrs={}
   for(const am of raw.matchAll(/([a-z0-9-]+)(?:="([^"]*)")?/gi))attrs[am[1]]=am[2]??''
   const el=new El(t,attrs,stack[stack.length-1])
   stack[stack.length-1].children.push(el)
   if(!['img','input','br','hr'].includes(t)&&!raw.trim().endsWith('/'))stack.push(el)
  }
 }
}

const dialogPanel=new El('div',{class:'panel'})
const rootHost=new El('div',{class:'iv'},dialogPanel)
dialogPanel.children.push(rootHost)
globalThis.document={
 hidden:false,
 get activeElement(){return activeEl},
 body:{dataset:{},classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}},
 documentElement:{style:{setProperty:(k,v)=>css.set(k,v)}},
 querySelector(sel){
  if(sel==='#dialog .panel')return dialogPanel
  return dialogPanel.querySelector(sel)
 },
 querySelectorAll(sel){return dialogPanel.querySelectorAll(sel)}
}

const {pad}=await import('../src/pad.js')
const {makeInventory}=await import('../src/inventory.js')

let page='foot'
pad.where(()=>page)
pad.setup({buttons:{},vibration:false})
const step=(ms=16,down=held)=>{clock+=ms;held=down;pad.poll()}
after(()=>{plugged=false;pad.poll()})

function makeGame(container='trunk'){
 const stock={wood:40,stone:30,ore:21,food:12,grain:18,fish:9,sugar:7,cloth:6,furs:5,tools:4}
 const kinds=Object.keys(stock)
 const p={id:'p1',name:'Tester',hp:100,food:80,gold:50,goods:{...emptyGoods()},lay:[],belt:Array(8).fill(null),tool:'hands',gear:{sword:1},issued:{},condition:{sword:100},worn:{},skills:{timber:1},travel:{x:0,y:0,z:0,ride:container==='trunk'?9901:0}}
 const w={time:700,serial:1,workshop:{known:[]},province:{builds:[],piles:[],loot:[],holds:[],hearths:{},vehicles:{},trunks:{}}}
 let target=null
 if(container==='trunk'){
  w.province.vehicles[9901]=vehicle(9901,'wagon',p.id,{x:0,z:0,y:0,yaw:0})
  w.province.trunks[9901]={goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),rack:{}}
  target={at:'chest',id:9901}
 }else if(container==='chest'){
  w.province.builds.push({id:501,kind:'smallChest',done:true,x:1,y:0,z:0,owner:p.id,locked:false,goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),rack:{}})
  target={at:'chest',id:501}
 }else if(container==='loot'){
  w.province.loot.push({id:77,x:0.8,y:0,z:0,by:'bandit',goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),until:9999})
  target={at:'loot',id:77}
 }else if(container==='store'){
  w.province.holds.push({id:88,name:'Pine Landing',x:0,y:0,z:0,owner:p.id,with:[],stock:{...emptyGoods(),...stock},lay:kinds.map(k=>[k,stock[k]])})
  w.province.hearths[88]={stock:w.province.holds[0].stock,kept:{},lay:kinds.map(k=>[k,stock[k]]),rack:{}}
  w.province.builds.push({id:88,kind:'camp',done:true,x:0,y:0,z:0,owner:p.id})
  target={at:'store',hold:88}
 }
 const sent=[],notes=[],used=[]
 const g={w,p,mode:'play',clock:0,players:[p],holding:()=>false}
 const inv=makeInventory(g,{
  modal:(_t,html)=>{g.mode='dialog';dialogPanel.innerHTML=html},
  send:(type,payload)=>sent.push([type,payload]),
  select:k=>used.push(['select',k]),
  resume:()=>{g.mode='play'},
  note:t=>notes.push(t),
  began:()=>{}
 })
 return {g,w,p,inv,sent,notes,used,stock,kinds,target}
}

function enablePad(){
 plugged=false;step(16,[]);plugged=true
 step(16,[0]);step(40,[])
 assert.equal(pad.on,true)
}

test('opening press never acts on the first square',()=>{
 enablePad()
 const {inv,sent,target}=makeGame('trunk')
 // Simulate A or X being pressed right as inventory opens.
 step(16,[0])
 inv.open(target)
 assert.equal(pad.hit(0),false,'opening press must be cleared so it cannot act on cell 0')
 assert.equal(sent.length,0)
 step(16,[])
 // Next fresh press works immediately.
 step(16,[0])
 assert.equal(pad.hit(0),true)
 step(16,[])
})

test('eight rapid A presses in one second move eight different stacks without losing or doubling',()=>{
 enablePad()
 const {g,w,p,inv,sent,notes,target}=makeGame('trunk')
 const world={w,active:new Map([[p.id,p]]),people:{[p.id]:p},openChests:new Map(),msg:(t)=>notes.push(t)}
 inv.open(target)
 assert.equal(activeEl?.dataset?.cell,'side/0')
 // 8 rapid presses, 90 ms apart (< 100 ms), before server answers any of them!
 const movedKeys=[]
 for(let i=0;i<8;i++){
  clock+=90
  const key=activeEl.dataset.key
  assert.ok(key,'highlighted square should be filled on press '+(i+1))
  movedKeys.push(key)
  activeEl.click()
 }
 assert.equal(new Set(movedKeys).size,8,'must move 8 different stacks')
 const moveMsgs=sent.filter(([t,a])=>t==='goods'&&a.op==='move')
 assert.equal(moveMsgs.length,8)
 assert.deepEqual(moveMsgs.map(([,a])=>a.key),movedKeys)
 // Now deliver all 8 actions to the authoritative server in order.
 for(const [,a] of moveMsgs)goodsAction(world,p,a)
 // Verify exact server totals: 8 moved to pack, 2 left in trunk, nothing lost, nothing doubled.
 for(const k of movedKeys){
  assert.ok(p.goods[k]>0,'server pack has '+k)
  assert.equal(w.province.trunks[9901].goods[k],0,'server trunk emptied '+k)
 }
 assert.equal(w.province.trunks[9901].goods.furs,5)
 assert.equal(w.province.trunks[9901].goods.tools,4)
 // Update reconciles early state cleanly once server catches up.
 inv.update()
 assert.equal(notes.length,0)
})

test('two-panel controller bindings: A whole stack, X half (and 1 if 1), Y use, LB/RB switch, LT/RT all, R3/Menu popover, no slider in main path',()=>{
 enablePad()
 const {inv,sent,notes,p,w,target}=makeGame('trunk')
 w.province.trunks[9901].goods.furs=1
 w.province.trunks[9901].lay[8]=['furs',1]
 inv.open(target)
 // Amount slider must NOT be in the main path!
 assert.equal(dialogPanel.querySelector('.iv-amount'),null,'amount slider must not be in main footer')
 // Bottom strip inside the panel shows exact buttons for highlighted square (wood x40 in trunk).
 const stripText=dialogPanel.querySelector('.iv-detail .iv-ways').textContent
 assert.match(stripText,/Take/)
 assert.match(stripText,/Take half/)
 assert.match(stripText,/More/)
 // X sends half (20 of 40 wood).
 assert.equal(inv.padDo('X',activeEl),true)
 assert.equal(sent.at(-1)[1].n,20)
 // Move to furs (count 1) and press X -> sends 1 ("one if one").
 const fursCell=dialogPanel.querySelector('[data-cell="side/8"]')
 fursCell.focus()
 assert.equal(inv.padDo('X',fursCell),true)
 assert.equal(sent.at(-1)[1].key,'furs')
 assert.equal(sent.at(-1)[1].n,1)
 // Move to food (edible) -> bottom strip updates to show Y Eat, and Y eats it.
 const foodCell=dialogPanel.querySelector('[data-cell="side/3"]')
 foodCell.focus()
 assert.match(dialogPanel.querySelector('.iv-detail .iv-ways').textContent,/Eat/)
 assert.equal(inv.padDo('Y',foodCell),true)
 assert.equal(sent.at(-1)[0],'use')
 assert.equal(sent.at(-1)[1].kind,'food')
 // R3 opens small popover on the square with amount slider, B closes it.
 assert.equal(inv.padDo('R3',foodCell),true)
 assert.ok(dialogPanel.querySelector('.iv-pop .iv-amount'),'popover has amount slider')
 assert.equal(inv.padBack(),true)
 assert.equal(dialogPanel.querySelector('.iv-pop'),null,'B closes popover')
 // Menu also opens popover, B closes it.
 assert.equal(inv.padDo('Menu',foodCell),true)
 assert.ok(dialogPanel.querySelector('.iv-pop'),'Menu opens popover')
 assert.equal(inv.padBack(),true)
 // The left stick pressed in jumps between the two panels.
 assert.equal(inv.padSide(),true)
 assert.match(activeEl.dataset.cell,/^pack\//)
 assert.equal(inv.padSide(),true)
 assert.match(activeEl.dataset.cell,/^side\//)
 // RT takes everything, LT puts everything in (single press, no hold).
 assert.equal(inv.padDo('RT',activeEl),true)
 assert.equal(sent.at(-1)[1].op,'all')
 assert.equal(sent.at(-1)[1].from,'chest')
 p.goods.wood=10
 inv.update()
 assert.equal(inv.padDo('LT',activeEl),true)
 assert.equal(sent.at(-1)[1].op,'all')
 assert.equal(sent.at(-1)[1].from,'pack')
 // No em dashes in any player-facing text.
 assert.ok(!dialogPanel.innerHTML.includes('—'))
 assert.ok(notes.every(n=>!n.includes('—')))
})

test('D-pad/LS jumps from last column of pack straight into nearest row of side and back',()=>{
 enablePad()
 const {inv,target}=makeGame('chest')
 inv.open(target)
 // Start on pack row 1, last column (cell 11 = row 1, col 5).
 const pack11=dialogPanel.querySelector('[data-cell="pack/11"]')
 pack11.focus()
 assert.equal(inv.padMove(1,0),true)
 assert.equal(activeEl.dataset.cell,'side/6','last column of pack row 1 jumps to side row 1 col 0')
 // Back left jumps to pack row 1 last column (pack/11).
 assert.equal(inv.padMove(-1,0),true)
 assert.equal(activeEl.dataset.cell,'pack/11','first column of side row 1 jumps back to pack row 1 col 5')
 // Pressing down on bottom row stays in grid (never enters detail area).
 const bottom=dialogPanel.querySelector('[data-cell="pack/24"]')
 bottom.focus()
 assert.equal(inv.padMove(0,1),true)
 assert.equal(activeEl.dataset.cell,'pack/24')
})

test('solo inventory controller rules: A main action, X split, Y drop, no amount slider in footer',()=>{
 enablePad()
 const {inv,p,sent}=makeGame('chest')
 p.goods.food=6;p.goods.wood=10
 inv.open(null)
 assert.equal(dialogPanel.querySelector('.iv-amount'),null,'no amount slider in solo main path')
 const foodCell=dialogPanel.querySelector('[data-key="food"]')
 foodCell.focus()
 const strip=dialogPanel.querySelector('.iv-detail .iv-ways').textContent
 assert.match(strip,/Eat/)
 assert.match(strip,/Split/)
 assert.match(strip,/Drop/)
 // A eats, X splits, Y drops.
 foodCell.click()
 assert.equal(sent.at(-1)[0],'use')
 assert.equal(inv.padDo('X',foodCell),true)
 assert.equal(sent.at(-1)[1].op,'arrange')
 assert.equal(inv.padDo('Y',foodCell),true)
 assert.equal(sent.at(-1)[1].op,'drop')
})

test('the first preview in the pack does not arm a drop or a quick slot',()=>{
 plugged=false;step(16,[])
 const {inv,p,sent}=makeGame('chest')
 p.goods.food=6
 inv.open(null)
 assert.match(dialogPanel.querySelector('.iv-detail').textContent,/Point to an item/)
 for(const key of ['Enter','KeyG','Digit1'])assert.equal(inv.key(key),false)
 assert.equal(sent.length,0)
})

test('keyboard arrows navigate across panels and Enter/F send stack across',()=>{
 plugged=false;step(16,[])
 assert.equal(pad.on,false)
 const {inv,sent,target}=makeGame('store')
 inv.open(target)
 // ArrowRight starts navigation and focuses side/0; Enter sends whole stack across.
 assert.equal(inv.key('ArrowRight'),true)
 assert.equal(activeEl.dataset.cell,'side/0')
 assert.equal(inv.key('Enter'),true)
 assert.equal(sent.at(-1)[1].op,'move')
 assert.equal(sent.at(-1)[1].key,'wood')
 // KeyF sends next stack across.
 assert.equal(inv.key('KeyF'),true)
 assert.equal(sent.at(-1)[1].op,'move')
 assert.equal(sent.at(-1)[1].key,'stone')
 // ArrowLeft from side/0 col 0 crosses into pack last col.
 const side0=dialogPanel.querySelector('[data-cell="side/0"]')
 side0.focus()
 assert.equal(inv.key('ArrowLeft'),true)
 assert.equal(activeEl.dataset.cell,'pack/5')
 // KeyV opens popover on multi-item wood stack and Escape closes it.
 const packWood=dialogPanel.querySelector('[data-grid="pack"] [data-key="wood"]')
 packWood.focus()
 assert.equal(inv.key('KeyV'),true)
 assert.ok(dialogPanel.querySelector('.iv-pop .iv-amount'))
 assert.equal(inv.key('Escape'),true)
 assert.equal(dialogPanel.querySelector('.iv-pop'),null)
})

test('refused moves report plain-word reason when pack or container is full',()=>{
 enablePad()
 const {inv,p,notes,target}=makeGame('loot')
 // Fill pack to maximum weight (400).
 p.goods.stone=134
 inv.open(target)
 activeEl.click()
 assert.equal(notes.length,1)
 assert.match(notes[0],/cannot carry/i)
 assert.ok(!notes[0].includes('—'))
})
