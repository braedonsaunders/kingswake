import {spellBook as spells,spellPages,purpose,casting,practised,castBlock} from '../shared/spells.js'
import {stitches} from '../shared/stitches.js'
import {will} from '../shared/will.js'
import {gifts,giftHint,knowsGift} from '../shared/greatBeasts.js'
import {earthArt} from './earthArt.js'
import {pad,cap,buttonNames} from './pad.js'
import {owns,title} from '../shared/kit.js'
import {tools} from '../shared/rules.js'
import {arms,arrows,arrowName,ammo,isThrown,trap,weaponTier} from '../shared/weapons.js'
import {isGun} from '../shared/arms.js'
import './quickArms.css'

export function makeQuickArms(g,{send,select,pose,note}){
 const el=document.createElement('div')
 el.id='quick-arms';el.hidden=true;document.body.append(el)
 const toolHint={pick:'Chip rock · Break outcrops',shovel:'Dig earth · Cut tunnels',miner:'Ladders, props and lights'}
 const focusName={hand:'Bare hand',wand:'Wand',staff:'Staff'}
 let foci=[],focusAt=0
 let pending=0,device='',pages=[],page=0,items=[],index=-1,x=0,y=0
 const allowed=()=>g.mode==='play'&&g.p.waking==null&&g.walker&&(!g.walker.ride||g.p.awakened&&g.w.province.vehicles?.[g.walker.ride]?.kind==='horse')&&!g.walker.rung&&!g.opening?.active&&!g.swim&&!g.angling?.active&&(!g.skiffs?.mine()||g.p.awakened)&&!g.balloons?.riding
 const available=()=>arrows.filter(k=>k==='plain'||g.p.goods[k]>0)
 function arrow(k){
  if(!owns(g.p,'bow')&&!owns(g.p,'crossbow'))return
  if(!allowed())return
  select(g.p.tool==='crossbow'||!owns(g.p,'bow')?'crossbow':'bow');pose();send('combat',{move:'arrowKind',k})
  note(arrowName(k)+' arrows'+(k==='plain'?'':' · '+g.p.goods[k]))
 }
 function cycle(){
  if(!allowed())return
  const keys=available()
  if(keys.length===1)return note('You have plain arrows. Make other arrows at a weapons bench.')
  arrow(keys[(keys.indexOf(g.p.arrowKind||'plain')+1)%keys.length])
 }
 function open(input){
  if(!allowed())return
  const p=g.p
  device=input;pending=page=0
  const own=tools.filter(k=>owns(p,k)),gear=own.filter(k=>!isThrown(k)),shots=own.filter(isThrown)
  const group=(name,a)=>a.length?[[name,a]]:[]
  const kit=own.includes('shovel')?['miner']:[]
  pages=[...group('Belt',[...new Set(p.belt.filter(k=>own.includes(k))),...kit]),
   ...group('Weapons',gear.filter(k=>arms[k]||isGun(k)||k==='sword'||k==='bow')),
   ...group('Throws and traps',shots),...group('Arrows',owns(p,'bow')||owns(p,'crossbow')?available():[]),
   ...group('Tools',[...gear.filter(k=>['axe','pick','shovel','hammer','drill','lantern'].includes(k)),...kit])]
  const known=Object.keys(gifts).filter(k=>knowsGift(p,k))
  for(let i=0;i<known.length;i+=8)pages.push(['Old blood',known.slice(i,i+8)])
  if(p.awakened){
   if(g.walker.ride||g.skiffs?.mine())pages=[]
   g.sound?.warm?.('spells')
   foci=Object.keys(focusName).filter(k=>k==='hand'||p.gear[k])
   focusAt=Math.max(0,foci.indexOf(p.focus))
   for(const [name,keys] of spellPages(p))pages.push([name,keys,true])
  }
  const sewing=stitches(p,g.w.time)
  for(let i=0;i<sewing.length;i+=8)pages.push(['Hands and stitches',sewing.slice(i,i+8)])
  el.hidden=false
  draw()
 }
 function draw(){
  const [name,keys,magic]=pages[page],focus=magic&&foci[focusAt]
  const padOn=device==='pad',key=action=>cap(buttonNames[pad.map[action]])
  const swap=focus&&foci.length>1?(padOn?key('interact'):'Tab')+' Focus · ':''
  const hint=focus?focusName[focus]+' · '+Math.floor(will(g.p).now)+' Will':''
  const help=padOn?key('next')+' Next · '+key('dodge')+' Cancel · Release '+key('prev')+' to select':'Scroll pages · Esc cancel · Release R to select'
  x=y=0;index=-1
  items=keys.map(k=>{
   if(name==='Hands and stitches')return {k:k.id,action:k,name:k.name,count:k.price||(k.cost?k.cost+' Will':'Free'),picture:k.picture||k.key||'cloak'}
   if(focus){
    const cost=casting(g.p,k,focus).cost
    return {k,name:spells[k].name,focus,cost,count:spells[k].name}
   }
   if(name==='Old blood')return {k,name:gifts[k].name,count:gifts[k].name,picture:k==='packscent'?'pelt':'moosehide',gift:true}
   if(k==='miner')return {k,name:'Miner’s kit'}
   const a=name==='Arrows',tier=weaponTier(g.p,k==='sword'&&g.p.gear.steel?'steel':k)
   return {k,a,name:a?arrowName(k)+' arrows':title(g.p,k),picture:k==='sword'&&g.p.gear.steel?'steel':k,
    count:k==='plain'?'∞':isThrown(k)||ammo[k]?g.p.goods[k]:tier>1?'T'+tier:''}
  })
  el.innerHTML='<div class="qa-ring">'+items.map(({k,picture,count,focus,cost,gift},i)=>{
   const t=i*2*Math.PI/items.length
   return '<div class="qa-item'+(focus?' qa-spell':gift?' qa-gift':'')+(cost>will(g.p).now?' qa-short':'')+'" data-item="'+k+'" style="left:'+(50+42*Math.sin(t))+'%;top:'+(50-42*Math.cos(t))+'%">'+(focus?'<svg width="62%" viewBox="0 0 24 24" fill="none" stroke="#'+spells[k].colour.toString(16)+'" stroke-width="1.3"><path d="'+spells[k].sign+'"/></svg>':k==='miner'?earthArt('kit'):'<img src="/art/gear/'+picture+'.webp">')+(count?'<small>'+count+'</small>':'')+'</div>'
  }).join('')+'<div class="qa-choice"><small>'+name+' · '+(page+1)+' / '+pages.length+'</small><b>Choose an item</b><span>'+(padOn?'Move the stick':'Move the mouse')+'</span><strong>'+hint+'</strong></div></div><div class="qa-keys">'+swap+help+'</div>'
  el.dataset.hint=hint
 }
 function turn(dx,dy){
  const n=items.length
  const i=Math.hypot(dx,dy)>.28?(Math.round(Math.atan2(dx,-dy)*n/(2*Math.PI))+n)%n:-1
  if(i===index)return
  index=i
  const item=items[i]
  el.querySelectorAll('.qa-item').forEach((o,j)=>o.classList.toggle('selected',j===i))
  el.querySelector('b').textContent=item?.name||'Choose an item'
  el.querySelector('span').textContent=!item?'':item.action?item.action.hint:item.focus?purpose[item.k]:item.gift?(device==='pad'?'Open the Y wheel and '+(gifts[item.k].tap?'tap':'hold')+' RB':'Choose gift · '+(gifts[item.k].tap?'Tap':'Hold')+' comma to use'):item.a?'Equip bow':trap(item.k)?'Place on the ground':isThrown(item.k)?'Throw':toolHint[item.k]||'Take in hand'
  const status=el.querySelector('strong')
  status.classList.remove('qa-warn')
  status.textContent=el.dataset.hint
  if(item?.focus){
   const low=item.cost>will(g.p).now
   status.classList.toggle('qa-warn',low)
   status.textContent=focusName[item.focus]+' · '+item.cost+' / '+Math.floor(will(g.p).now)+' Will'+(low?' · Rest first':item.focus==='staff'&&!practised(g.p)?' · Two hands':'')
  }
  if(device==='pad')pad.rumble(0,.17,28)
 }
 function switchFocus(){
  if(!pages[page][2]||foci.length<2)return
  const dx=x,dy=y
  focusAt=(focusAt+1)%foci.length
  draw()
  if(device==='pad'){const s=pad.R.d>pad.L.d?pad.R:pad.L;turn(s.x,s.y)}
  else{x=dx;y=dy;turn(x/100,y/100)}
 }
 function change(n){page=(page+pages.length+n)%pages.length;draw()}
 function end(accept=false){
  const item=device?items[index]:null
  if(device==='pad')pad.releaseWheel()
  device='';pending=0;el.hidden=true
  if(!accept||!item||!allowed())return
  if(item.action){
   send('magic',{stitch:item.action.id,item:item.action.key})
  }else if(item.focus){
   send('magic',{choose:item.k,focus:item.focus})
   note(item.name+'  ·  '+(pad.on?'Hold RB':'Press /')+(item.k==='light'?'  ·  Look down to keep it near':''))
  }else if(item.gift){send('blood',{choose:item.k});note(giftHint(g.p,item.k))}
  else if(item.a)arrow(item.k)
  else{select(item.k);pose()}
 }
 addEventListener('pointermove',e=>{
  if(device!=='mouse')return
  e.stopImmediatePropagation()
  if(document.pointerLockElement){
   x+=e.movementX;y+=e.movementY
   const f=Math.max(1,Math.hypot(x,y)/135);x/=f;y/=f
  }else{x=e.clientX-innerWidth*.5;y=e.clientY-innerHeight*.5}
  turn(x/100,y/100)
 },true)
 addEventListener('wheel',e=>{if(device){e.stopImmediatePropagation();e.preventDefault();change(Math.sign(e.deltaY))}},{capture:true,passive:false})
 addEventListener('mousedown',e=>{if(device){e.stopImmediatePropagation();if(e.button===2)end()}},true)
 addEventListener('blur',()=>end())
 return {
  cast(){
   const p=g.p,t=g.w.time
   if(device||!p.awakened)return
   const stopped=castBlock(p,t,g.w.province.fields)
   if(stopped)return note(stopped)
   if(!allowed())return note('Free your hands before casting.')
   if(g.priming?.release>t)return note('Finish the spell in hand first.')
   const power=casting(p,p.spell)
   if(will(p).now<power.cost)return note('You need '+power.cost+' Will.')
   g.priming={key:p.spell,...power,start:t,release:t+spells[p.spell].wind}
   pose();send('magic',g.castAim||{})
  },
  cycle,open,cancel:()=>end(),
  get active(){return !!device},
  down(e){
   if(device){if(e.code==='Escape')end();else if(e.code==='Tab'&&!e.repeat)switchFocus();return true}
   if(e.code==='Slash'&&g.p?.awakened&&g.mode==='play'&&g.walker){if(!e.repeat)this.cast();return true}
   if(e.code!=='KeyR'||!allowed())return false
   if(!e.repeat)pending=performance.now()
   return true
  },
  up(e){
   if(e.code!=='KeyR')return false
   if(device==='mouse'){end(true);return false}
   const tap=!!pending&&allowed()&&!g.walker.ride&&!g.skiffs?.mine()
   pending=0;return tap
  },
  tick(){
   if((device||pending)&&!allowed())end()
   if(pending&&performance.now()-pending>=195)open('mouse')
   if(device==='pad'){
    if(!pad.live||pad.hit('dodge'))end()
    else if(pad.hit('next'))change(1)
    else if(pad.hit('interact'))switchFocus()
    else if(!pad.down('prev'))end(true)
    else{const s=pad.R.d>pad.L.d?pad.R:pad.L;turn(s.x,s.y)}
   }
   return !!device
  }
 }
}
