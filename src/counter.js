import {crowns,fromSilver,readAmount,pileOf,copper} from '../shared/purse.js'
import './counter.css'
import {icon} from './icons.js'
import {turntable} from './pack.js'
import {pad,cap,buttonNames} from './pad.js'
import {letters,leaveMenu,coinKeys,menuHas} from './padMenu.js'
import {zoom} from './zoom.js'
import {asset} from './asset.js'

const {min,max,floor}=Math
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n==null?'':crowns(n,true)+' '+icon(pileOf(copper(n)))
const short=s=>(s||'').match(/[^.!?]+[.!?]?/g)?.slice(0,2).join('')||''
const art=i=>{
 const k=String(i.art||i.id)
 if(i.art&&k.startsWith('<'))return k
 const url=k.includes('/')?k:'/art/gear/'+k+'.webp'
 return '<img alt="" draggable="false" src="'+esc(asset(url))+'">'
}
const button=(act,name,extra='')=>'<button type="button" data-ct="'+esc(act)+'" '+extra+'>'+name+'</button>'
const here=b=>b?'aria-pressed="true"':'aria-pressed="false"'
const labels={buy:'Buy',sell:'Sell',try:'Try on'}
const holdTime=650

// One counter for both sides of a deal. A changing source returns fresh data,
// never DOM. Keep the clerk's replies and stock updates out of the search box.
export function makeCounter(g,{modal,page,resume,turn}){
 let adjusting
 let root,grid,find,source,s,section,mode,order,rows,index,amount,model,showing,stamp,held,trying,compared,inTabs
 const get=k=>root.querySelector('.ct-'+k)
 const active=()=>g.mode==='dialog'&&!!root?.isConnected&&!root.parentElement.hidden
 const item=()=>rows[index]
 const sellable=i=>i.actions?.sell!==false&&(i.sell!=null||i.actions?.sell)&&i.have>=(i.lot||1)
 const trade=(i,op)=>op==='sell'?sellable(i):i.actions?.buy!==false&&!i.onlySell
 const label=(i,op)=>i.actions?.[op]||labels[op]
 function price(i,op,n){
  if(i.quote)return i.quote(op,n)
  const value=op==='sell'?i.sell:i.price
  return value==null?null:value*n
 }
 function limit(i,op){
  if(op==='sell')return min(floor(i.have/(i.lot||1)),i.want??Infinity)
  if(i.preview)return 1
  const room=i.limit??i.stock??s.amounts?.at(-1)??1
  return min(i.stock??room,room,i.quote||!i.price||s.purse==null?room:floor(s.purse/i.price))
 }
 // Both directions share one field. A full offer still has money to
 // remove, even when there is nothing left in the purse to add.
 const fieldLimit=i=>i.formatQty&&mode==='buy'&&trade(i,'sell')?max(limit(i,'buy'),limit(i,'sell')):limit(i,mode)
 function why(i,op,n){
  if(i.formatQty&&n>limit(i,op))return i.disabled||'Check amount'
  if(op==='sell')return i.refuse||(!limit(i,op)?'Not wanted':i.quote&&!price(i,op,n)?'Too few':'')
  if(i.preview)return ''
  return i.disabled||(i.stock===0?'Sold out':price(i,op,n)>s.purse?'Not enough coin':!limit(i,op)?'No room':'')
 }
 function open(data){
  source=data;s=typeof data==='function'?data():data
  section=s.section??0;mode=s.mode||'buy';order='kind';rows=[];index=0;amount=s.amounts?.[0]||1
  inTabs=trying=compared=false;held=null;stamp=showing=''
  page(s.page||'counter')
  modal('','','')
  root=document.querySelector('#dialog').firstElementChild
  root.className='ct'
  root.innerHTML=`<header><h2></h2><b class="ct-keeper"></b><span class="ct-line" role="status"></span><span class="ct-hours"></span><strong class="ct-purse"></strong>${button('close','×','aria-label="Close"')}</header>
   <aside><div class="ct-modes"></div><nav class="ct-tabs"></nav><p class="ct-note"></p><div class="ct-controls"></div></aside>
   <main><div class="ct-tools"><label><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" placeholder="Find an item" aria-label="Search stock" maxlength="64"></label><span class="ct-count"></span>${button('sort','')}</div><div class="ct-grid"></div></main>
   <section><div class="ct-picture"></div><div class="ct-detail"></div><div class="ct-actions"></div></section><footer class="ct-help"></footer>`
  grid=get('grid');find=get('tools').querySelector('input')
  find.oninput=()=>{section=0;list(true)}
  grid.onscroll=count
  root.onclick=e=>{
   const b=e.target.closest('[data-ct]')
   if(!b||b.disabled)return
   const k=b.dataset.ct
   if(k==='buy'||k==='sell'){
    if(e.detail===0)act(k)
    return
   }
   if(k==='close')close()
   else if(k==='sort')sort()
   else if(k==='try')act(k)
   else if(k==='mode')switchTo(mode==='buy'?'sell':'buy')
   else if(k==='less'||k==='more'){if(!item()?.formatQty||!e.detail)step(k==='less'?-1:1)}
   else if(k==='compare'){compared=!compared;detail()}
   else if(k.startsWith('control'))s.controls[+k.slice(7)].run(item(),step)
   else if(k.startsWith('tab')){focusTabs(false);tab(+k.slice(3))}
   else{focusTabs(false);select(+k)}
  }
  root.onpointerdown=e=>{
   const b=e.target.closest('button'),op=b?.dataset.ct
   if(!e.button&&item()?.formatQty&&(op==='less'||op==='more')){
    e.preventDefault();root.setPointerCapture(e.pointerId)
    adjusting={dir:op==='more'?1:-1,time:performance.now(),id:item().id}
    return
   }
   if(e.button||b?.disabled||!['buy','sell'].includes(op))return
   e.preventDefault();root.setPointerCapture(e.pointerId);start(op,'pointer')
  }
  root.onpointerup=e=>{
   if(adjusting){
    const {id,time,dir}=adjusting;adjusting=null
    if(item()?.id===id&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.ct-step'))step(dir,false,performance.now()-time>=holdTime)
    return
   }
   if(held?.from!=='pointer')return
   if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')?.dataset.ct===held.op)release('pointer')
   else cancel()
  }
  root.onpointercancel=cancel
  refresh()
  if(s.search&&!pad.on)find.focus()
 }
 function close(){
  const back=s.on?.close
  leaveMenu();cancel();root=null;source=null
  if(back)back()
  else resume()
 }
 function refresh(){
  if(!active())return
  const wide=innerWidth*zoom()>=2300
  root.classList.toggle('ct-wide',wide)
  const next=JSON.stringify([s.revision??s,pad.on,innerWidth,innerHeight,wide])
  if(next===stamp)return
  stamp=next
  root.querySelector('h2').textContent=s.title
  for(const k of ['keeper','line','hours'])get(k).textContent=s[k]||''
  get('note').textContent=s.note||''
  get('purse').innerHTML=s.purse==null?'':money(s.purse)
  get('controls').innerHTML=(s.controls||[]).map((c,j)=>button('control'+j,(pad.on&&c.key?cap(c.key)+' ':!pad.on&&c.code?esc(c.code.replace('Key',''))+' · ':'')+esc(c.label),c.disabled?'disabled':'')).join('')
  list(false)
 }
 function count(){
  const below=grid.scrollHeight-grid.scrollTop-grid.clientHeight>2
  get('count').textContent=rows.length+(rows.length===1?' item':' items')+(below?'  ·  More ↓':'')
 }
 function list(reset){
  const old=reset?null:item()?.id,query=find.value.trim().toLowerCase()
  const groups=s.sections.map(t=>({...t,items:t.items.filter(i=>trade(i,mode)&&(!query||[i.name,i.id,t.name].join(' ').toLowerCase().includes(query)))}))
  if(section>groups.length)section=0
  const all=groups.flatMap(t=>t.searchOnly&&!query?[]:t.items)
  if(s.recent?.length&&!query){
   const rank=new Map(s.recent.map((id,j)=>[id,j]))
   all.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity))
  }
  const tabs=[{name:s.all||'All',items:all},...groups]
  rows=tabs[section].items
  if(order==='name')rows.sort((a,b)=>a.name.localeCompare(b.name))
  if(order==='price')rows.sort((a,b)=>price(a,mode,a.unit||1)-price(b,mode,b.unit||1))
  if(s.search&&query){
   const exact=i=>Number(String(i.id).toLowerCase().split(/[.:/]/).at(-1)===query)
   rows.sort((a,b)=>exact(b)-exact(a))
   if(s.limit)rows=rows.slice(0,s.limit)
  }
  get('modes').innerHTML=s.on?.sell&&s.on?.buy?['buy','sell'].map(k=>button('mode',esc(s.labels?.[k]||labels[k]),here(k===mode)+(k===mode?' disabled':''))).join(''):''
  get('tabs').innerHTML=tabs.map((t,j)=>button('tab'+j,'<span>'+esc(t.name)+'</span><b>'+t.items.length+'</b>',here(j===section))).join('')
  get('tools').lastElementChild.textContent='Sort · '+order+'  ↕'
  const scroll=grid.scrollTop
  grid.innerHTML=rows.map((i,j)=>{
   const value=mode==='sell'?i.sell:i.price,bad=mode==='buy'&&price(i,mode,1)>s.purse
   const offer=mode==='buy'&&(i.disabled||i.stock===0&&'Sold out')||i.badge
   const lot=i.lot>1?' ×'+i.lot:''
   return button(j,`<span class="ct-art">${art(i)}</span><span class="ct-name">${esc(i.name+lot)}</span><span class="ct-cost">${offer?esc(offer):money(value)}${i.unit?' / '+esc(i.unit):''}</span>${i.have?'<small>×'+esc(i.formatQty?i.formatQty(i.have):i.have)+'</small>':''}`,`class="ct-tile${bad?' costly':''}${offer?' marked':''}" data-item="${esc(i.id)}" title="${esc(i.name+lot)}"`)
  }).join('')||'<p>'+(query?'No matches':mode==='sell'?'Nothing to sell here.':'Nothing on this shelf.')+'</p>'
  s.paint?.(grid)
  const at=rows.findIndex(i=>i.id===old)
  grid.scrollTop=reset?0:scroll
  select(at<0?reset?0:min(index,rows.length-1):at,at<0,reset)
  count()
 }
 function select(j,reset=true,move=true){
  if(reset){cancel();trying=compared=false}
  index=max(0,min(j,rows.length-1))
  if(reset)amount=item()?.formatQty?fromSilver(1):s.amounts?.[0]||s.amount||1
  grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
  const el=grid.children[index]
  el?.setAttribute('aria-pressed','true')
  if(move)el?.scrollIntoView({block:'nearest'})
  detail()
 }
 function detail(){
  const i=item(),host=get('picture'),text=get('detail')
  if(!i){showing='';host.replaceChildren();text.replaceChildren();actions();return}
  const style=trying?i.fit:i.model,key=JSON.stringify([i.id,style,i.grade,i.art])
  if(key!==showing){
   showing=key;host.replaceChildren()
   if(style){
    model??=turntable()
    const p=style.player||g.p
    model.attach(host,style.kind||style,i.tier&&!trying?{[i.id]:i.tier}:p.gear,p,true)
   }else{host.innerHTML=art(i);s.paint?.(host)}
  }
  const stats=(i.stats||[]).map(({name,value,compare,unit='',lower})=>{
   const change=compare!=null&&value!==compare
   const better=lower?value<compare:value>compare
   return '<div>'+esc(name)+'<b>'+(compared&&compare!=null?esc(compare)+' → ':'')+esc(value+unit)+(change?'<em class="'+(better?'better':'worse')+'">'+(value>compare?' ↑':' ↓')+'</em>':'')+'</b></div>'
  }).join('')
  text.innerHTML=`<small>${esc([i.grade,i.stock!=null?i.stock+' in stock':'',i.op==='give'||i.op==='ask'?i.badge:i.have!=null?'You have '+i.have:''].filter(Boolean).join('   ·   '))}</small><h3>${esc(i.name)}${i.lot>1?' × '+esc(i.lot):''}</h3><div class="ct-stats">${stats}</div><p>${esc(short(i.text))}</p>`
  text.scrollTop=0
  actions()
 }
 function actions(){
  const i=item(),box=get('actions')
  const hint=(p,k,v)=>(pad.on?p.split(' ').map(cap).join(''):'<kbd>'+k+'</kbd>')+' '+esc(v)
  const hints=[hint('LB RB','Q E',s.page?'Pages':'Sections'),hint('Left Right','← ↑ ↓ →','Choose')]
  let html=''
  if(i){
   const room=fieldLimit(i),n=max(1,room),steps=s.amounts
   amount=min(amount,n)
   if(i.formatQty&&room>0){
    html+='<div class="ct-step">'+button('less','−','aria-label="Less silver"')+'<input aria-label="Coin amount" class="ct-amount" maxlength="24" value="'+i.formatQty(amount)+'">'+button('more','+','aria-label="More silver"')+'</div>'
    hints.push(hint('LT RT','Hold ±','10 silver'))
    if(pad.on)hints.push(hint('Y','','Enter amount'))
   }else if(n>1){
    html+='<div class="ct-step">'+button('less','−','aria-label="Fewer"')+'<b>'+amount+(i.lot>1?' × '+esc(i.lot):'')+'</b>'+button('more','+','aria-label="More"')+'</div>'
    hints.push(hint('LT RT','− +','Amount'))
   }
   for(const op of ['buy','sell']){
    if(!s.on?.[op]||!trade(i,op)||mode==='sell'&&op==='buy')continue
    if(i.payout&&op!==mode)continue
    const qty=i.formatQty?amount:min(amount,max(1,limit(i,op))),reason=why(i,op,qty),name=label(i,op)
    const value=i.payout?i.payout*qty:price(i,op,qty)
    html+=button(op,esc(reason||name+(i.formatQty?' '+i.formatQty(qty):qty>1?' × '+qty:''))+(reason||value==null?'':' · '+money(value)),(reason?'disabled ':'')+(op===mode?'class="ct-primary"':''))
    hints.push(hint(op==='buy'?'A':'X',op==='buy'?'Enter':'X',name))
   }
   const fit=i.fit||i.actions?.try||s.on?.try&&i.actions?.try!==false,compare=i.stats?.some(v=>v.compare!=null)
   if(fit||compare){
    const name=fit?trying?'Take off':label(i,'try'):compared?'Hide comparison':'Compare'
    html+=button(fit?'try':'compare',esc(name))
    hints.push(hint('Y','Y',name))
   }
   if(n>1&&!steps)hints.push('Hold for all')
  }
  const previous=get('amount'),editing=previous&&previous===document.activeElement&&previous.dataset.id===i?.id
  box.innerHTML=html
  const field=get('amount')
  if(field){
   field.dataset.id=i.id
   field.onfocus=()=>field.select()
   field.oninput=()=>{
    const v=readAmount(field.value)
    field.setCustomValidity(!v?'Try 12s 50c or 3c.':v>fieldLimit(i)?'More than available.':'')
    field.setAttribute('aria-invalid',String(!field.validity.valid))
    for(const op of ['buy','sell']){
     const b=box.querySelector('[data-ct="'+op+'"]')
     if(!b)continue
     b.disabled=!field.validity.valid||!!why(i,op,v)
     b.textContent=b.disabled?'Check amount':label(i,op)+' '+i.formatQty(min(v,limit(i,op)))
    }
    if(field.validity.valid)amount=v
   }
   if(editing){field.value=previous.value;field.focus();field.setSelectionRange(previous.selectionStart,previous.selectionEnd);field.oninput()}
  }
  if(s.on?.sell&&s.on?.buy)hints.push(hint('Menu','Tab',mode==='sell'?'Buy list':'Sell list'))
  if(!s.controls?.some(c=>c.key==='L3'))hints.push(hint('L3','S','Sort'))
  hints.push(hint(s.search?'Y':'R3','/','Search'))
  hints.push(hint('B','Esc','Back'))
  get('help').innerHTML=hints.map(h=>'<span>'+h+'</span>').join('')
 }
 function act(op,all=false){
  const i=item()
  if(inTabs){focusTabs(false);return}
  if(!i)return
  if(op==='try'){
   if(i.fit){trying=!trying;detail()}
   else if(s.on?.try&&i.actions?.try!==false)s.on.try(i)
   else{compared=!compared;detail()}
   return
  }
  if(op==='buy'&&mode==='sell')op='sell'
  if(!trade(i,op))return
  if(!all&&i.formatQty&&!get('amount')?.reportValidity())return
  const n=limit(i,op)
  if(!n||why(i,op,all?n:i.formatQty?amount:min(amount,n)))return
  s.on?.[op]?.(i,all?n:min(amount,n),all)
 }
 function cancel(){
  if(held?.from==='pad')pad.take(held.k)
  adjusting=null;held=null;root?.style.removeProperty('--progress');root?.removeAttribute('data-hold')
 }
 function start(op,from,k){
  if(held||!item()||!trade(item(),op))return
  held={op,from,k,time:performance.now(),id:item().id}
  root.dataset.hold=op
 }
 function release(from){
  if(held?.from!==from)return
  const {op,id,time}=held
  cancel()
  if(active()&&item()?.id===id)act(op,!s.amounts&&performance.now()-time>=holdTime)
 }
 function step(d,wrap=false,large=false){
  if(!item())return
  const n=max(1,fieldLimit(item())),a=s.amounts?.filter(q=>q<=n)
  if(item().formatQty){
   get('amount')?.blur()
   amount=min(n,max(min(n,fromSilver(1)),amount+d*fromSilver(large?10:1)))
   return actions()
  }
  if(a?.length){
   const j=a.indexOf(amount)+d
   amount=a[wrap?(a.length+j)%a.length:max(0,min(a.length-1,j))]
  }else amount=max(1,min(n,amount+d))
  actions()
 }
 function tab(j){section=(j+s.sections.length+1)%(s.sections.length+1);list(true);get('tabs').children[section]?.scrollIntoView({block:'nearest'})}
 function sort(){order={kind:'price',price:'name',name:'kind'}[order];list(true)}
 function switchTo(k){mode=k;tab(0)}
 function focusTabs(b){inTabs=b;root.classList.toggle('ct-in-tabs',b)}
 function move(dx,dy){
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
  if(inTabs){
   if(dy)tab(section+dy)
   if(dx>0)focusTabs(false)
   return
  }
  if(dx<0&&index%cols===0)return focusTabs(true)
  select(index+dx+dy*cols)
 }
 function key(e){
  const k=e.code
  if(e.target===get('amount')){
   if(k==='Enter'||k==='Escape'){
    e.preventDefault()
    if(k==='Enter'&&!e.target.reportValidity())return true
    e.target.blur()
    if(k==='Enter')act(mode)
    else actions()
   }
   return true
  }
  if(e.target===find){
   if(['Enter','Escape','ArrowDown'].includes(k)){
    find.blur();e.preventDefault();focusTabs(false)
    if(s.search&&k==='Enter'&&!e.repeat)act(mode)
   }
   return true
  }
  const control=s.controls?.find(c=>c.code===k)
  if(control){if(!control.disabled&&!e.repeat)control.run(item(),step);e.preventDefault();return true}
  if(/^Arrow/.test(k))move(Number(k==='ArrowRight')-Number(k==='ArrowLeft'),Number(k==='ArrowDown')-Number(k==='ArrowUp'))
  else if(k==='Minus'||k==='Equal')step(k==='Minus'?-1:1,false,e.repeat||e.shiftKey)
  else if(e.repeat){e.preventDefault();return true}
  else if(k==='KeyQ'||k==='KeyE'){if(s.page)return false;tab(section+(k==='KeyQ'?-1:1))}
  else if(k==='Slash')find.focus()
  else if(k==='KeyY')act('try')
  else if(k==='KeyS')sort()
  else if(k==='Tab'&&s.on?.sell&&s.on?.buy)switchTo(mode==='sell'?'buy':'sell')
  else if(k==='Enter'||k==='KeyX')start(k==='Enter'?mode:'sell',k)
  else return false
  e.preventDefault();return true
 }
 function drive(x,y,again){
  if(pad.hit(1))return inTabs?focusTabs(false):close()
  for(const c of s.controls||[])if(c.key&&pad.hit(buttonNames.indexOf(c.key))){if(!c.disabled)c.run(item(),step);return}
  if(pad.hit(8))return close()
  if(pad.hit(s.search?3:11)){letters(find);return}
  if(pad.hit(3)){
   const field=get('amount')
   if(field){cancel();coinKeys(field)}else act('try')
   return
  }
  if(pad.hit(10))return sort()
  if(pad.hit(9)&&s.on?.sell&&s.on?.buy)switchTo(mode==='buy'?'sell':'buy')
  const d=Number(pad.hit(5))-Number(pad.hit(4))
  if(d)return s.page?turn(d):tab(section+d)
  const z=Number(pad.down(7))-Number(pad.down(6))
  if(again(z?'ctz'+z:x?'ctx'+x:y?'cty'+y:''))z?step(z,false,true):move(x,y)
  for(const [k,op] of [[0,mode],[2,'sell']]){
   if(pad.held(k)>=holdTime&&!s.amounts){pad.take(k);if(held?.id===item()?.id&&held?.op===op)act(op,true);cancel();return}
   if(pad.tap(k,holdTime)){act(op);cancel();return}
   if(pad.tap(k,Infinity)){act(op,!s.amounts);cancel();return}
   if(pad.held(k)>0&&!held)start(op,'pad',k)
  }
 }
 return {open,close,key,release,cancel,drive,get active(){return active()},
  update(){
   if(!active())return
   if(menuHas().keys&&get('amount'))return
   if(typeof source==='function')s=source()
   refresh()
  },
  render(){
   if(held)root.style.setProperty('--progress',min(100,(performance.now()-held.time)*100/holdTime)+'%')
   model?.render(g.clock)
  }}
}
