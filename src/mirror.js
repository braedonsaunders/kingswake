import {peoples,settled} from '../shared/peoples.js'
import {tidyLook,decent,outerwear,lookOf,faces,hats,wardrobe,kindOf,slotOf,hairStyles,beards,spectacles,canWearHat,hasHair} from '../shared/looks.js'
import {chest,outfit} from './wardrobe.js'
import {kinds,styleOf,drawn} from './kinds.js'
import {dressed,paint,same,eldest,bodyOf} from './dress.js'
import {hatFor} from './hats.js'
import {dyed} from './figures.js'
import {outfitted} from './cloth.js'
import {makeStage} from './mirrorStage.js'
import {dyeSleeve} from './props.js'
import {paintCards} from './wearCards.js'
import {portrait} from './portrait.js'
import {studioReady} from './easel.js'
import {pad,cap} from './pad.js'
import './mirror.css'
// Seeing oneself: a room with a painted lake in it, where one may be taller,
// broader, older, somebody else altogether, and try on everything in the chest.
const {min,max,exp,random,floor,round,abs}=Math,hex=v=>'#'+v.toString(16).padStart(6,'0'),some=l=>l[floor(random()*l.length)],leather=[0x1c1714,0x33241a,0x4c3321,0x6b4a2e,0x8a6843,0x4a201b]
const choosePeople=false
const tabs=[['body','Body'],['face','Face'],['hair','Hair & hat'],['clothes','Clothes']]
const figure=[['tall','Height'],['weight','Weight','Thin','Heavy'],['muscle','Muscle','Slight','Strong'],['age','Age','Young','Old'],['shoulders','Shoulders','Narrow','Broad'],['belly','Belly','Flat','Round'],['hips','Hips','Narrow','Wide'],['bust','Bust','Flat','Full'],['neck','Neck','Slim','Thick']]
const features=[['jaw','Jaw','Narrow','Wide'],['chin','Chin','Small','Strong'],['cheeks','Cheeks','Hollow','Full'],['bones','Cheekbones','Soft','High'],['brow','Brow','Light','Heavy'],['nose','Nose size','Small','Large'],['noseWidth','Nose width','Narrow','Wide'],['noseLength','Nose length','Short','Long'],['hump','Nose bridge','Dipped','Arched'],['lips','Lips','Thin','Full'],['mouth','Mouth width','Narrow','Wide'],['ears','Ears','Small','Large']]
const builds=[['Slim',{weight:-.6,muscle:-.1}],['Average',{}],['Athletic',{weight:-.15,muscle:.5,shoulders:.2}],['Strong',{weight:.15,muscle:.95,shoulders:.5}],['Stocky',{weight:.4,muscle:.35,tall:-.5}],['Heavy',{weight:.9,belly:.5}]]
const slots={top:['Shirts & tops'],legs:['Trousers','Skirts & trousers'],whole:['Suits','Dresses & suits'],over:['Coats & more'],feet:['Boots & shoes']}
const hatNames={felt:'Felt hat',straw:'Straw hat',tricorne:'Tricorne',topper:'Top hat',tuque:'Tuque',bonnet:'Flat cap',peaked:'Peaked cap',souwester:'Sou’wester',fur:'Fur hat',kettle:'Iron hat'},dyedHats=['felt','bonnet','tuque']
const views={body:{y:.95,h:2.2},face:{y:1.66,h:.5},hair:{y:1.62,h:.72},top:{y:1.2,h:1.25},legs:{y:.62,h:1.5},whole:{y:.92,h:2.1},over:{y:1.05,h:1.6},feet:{y:.24,h:.8}}
const wears=Object.keys(wardrobe)
// The dye of whatever comes to the wrist: the coat, or else the shirt.
const cuff=l=>{const over=l.wear?.find(n=>kindOf(n)==='coat'),whole=l.wear?.find(n=>slotOf(n)==='whole');return over?l.second:whole&&whole!=='robe'&&kindOf(whole)==='gown'&&whole!=='gown'?l.bottom:l.top}
export function makeMirror(g,{send,modal,resume,page,renderer}){
 let look=null,me=null,stage,worn=null,saved='',first=null,tab='body',slot='top',turn=0,spin=0,zoom=1,drag=null,away={},veil=null,since=0,order=null
 const $=q=>document.querySelector('#dialog.mirror '+q)
 const mine=()=>({id:g.p.id,look,gear:g.p.gear||{},skills:g.p.skills||{},tool:'hands'})
 const hintText=()=>pad.on?(first?`You can change this later: ${cap('Menu')}, then How you look.`:''):`Drag to turn. Scroll to zoom.${first?' You can change this later: Esc, then How you look.':''}`
 const syncHint=()=>{const el=$('.mr .hint');if(!el)return;const h=hintText();el.innerHTML=h;el.hidden=!h}
 pad.onchange(syncHint)
 // The first time is on the pier, before anybody has said a word; then says what comes next.
 function open(o={}){
  if(g.p.down||g.p.flight||!renderer())return false
  g.stowTool?.();look=tidyLook(lookOf(g.p,eldest(g.players,g.p)))||lookOf({},true);first=o.then||null;saved=JSON.stringify(look);away={};tab='body';slot='top';turn=0;spin=.6;zoom=1;stage??=makeStage();since=g.clock
  order=null
  page('mirror');modal(first?'New character':'How you look',`<div class="mr"><div class="tabs mr-tabs"></div><div class="mr-page"></div><div class="mr-foot"><button class="secondary" data-mr="deal/">Surprise me</button><button class="action" data-mr="done/">${first?'Start':'Done'}</button></div><p class="hint"></p></div>`,first?'Who you are on the lake':'Kingswake')
  const d=document.getElementById('dialog');d.classList.add('mirror');veil=document.createElement('div')
  veil.className='mr-veil';veil.setAttribute('role','status');veil.textContent='Loading character…';d.append(veil)
  const face=document.createElement('i')
  face.style.cssText=portrait(look.face);veil.prepend(face)
  syncHint()
  const root=$('.mr');root.onclick=e=>{const b=e.target.closest('[data-mr]');if(b)pick(...b.dataset.mr.split('/'))}
  root.oninput=e=>{const k=e.target.dataset?.slide;if(k)slide(k,e.target)}
  root.ondblclick=e=>{const l=e.target.closest('.mr-slide');if(l){const i=l.querySelector('input');i.value=0;slide(i.dataset.slide,i)}}
  fill();return true
 }
 // A hat keeps the dye one has chosen, and otherwise comes as it does off the shelf.
 const shelf={felt:0x5a4c40,tuque:0xa33a30,bonnet:0x5c6e78},tintOf=n=>!dyedHats.includes(n)?null:look.hat&&dyedHats.includes(look.hat.name)?look.hat.tint??null:shelf[n]
 const change=o=>{look=tidyLook({...look,...o})||look}
 const ownFaces=sex=>faces.filter(f=>f.sex===sex&&(f.people||'human')===(look.people||'human'))
 const height=()=>peoples[look.people]?.height||1
 const tallness=()=>{const inch=round((look.sex==='w'?66:70.5)*height()*(1+.07*(look.body.tall||0)));return floor(inch/12)+'′ '+inch%12+'″'}
 function slide(k,i){const v=+i.value/100;if(k==='tan')change({tan:v});else change({body:{...look.body,[k]:v}});i.classList.toggle('set',!!v);if(k==='tall')i.parentElement.querySelector('output').textContent=tallness()}
 const bar=([k,label,less='',more=''],v=look.body[k]||0)=>`<label class="mr-slide"><span>${label}</span><input type="range" min="${k==='age'?0:-100}" max="100" value="${round(v*100)}" data-slide="${k}" class="${v?'set':''}" aria-label="${label}">${k==='tall'?`<output>${tallness()}</output>`:`<small>${less}</small><small>${more}</small>`}</label>`
 const dyes=(part,label,list,now,none='Natural colour')=>`<div class="mr-row"><span>${label}</span><div class="mr-dyes"><button class="none ${now==null?'on':''}" data-mr="${part}/" aria-label="${none}" title="${none}"></button>${list.map(v=>`<button style="--c:${hex(v)}" class="${now===v?'on':''}" data-mr="${part}/${v}" aria-label="${hex(v)}"></button>`).join('')}</div></div>`
 const card=(act,label,on,pic,kind='')=>`<button class="mr-card ${kind} ${on?'on':''}" data-mr="${act}" title="${label}" aria-label="${label}">${pic&&pic.startsWith('data-')?`<canvas ${pic}></canvas>`:`<i style="${pic}"></i>`}${kind==='head'?'':`<b>${label}</b>`}</button>`
 const chips=(part,list,now,noneLabel='None')=>`<div class="mr-chips"><button class="${!now?'on':''}" data-mr="${part}/">${noneLabel}</button>${list.map(([k,t])=>`<button class="${now===k?'on':''}" data-mr="${part}/${k}">${t}</button>`).join('')}</div>`
 const face=()=>faces.find(f=>f.id===look.face)
 const pages={
  body:()=>`${choosePeople?`<div class="mr-chips">${settled.map(id=>`<button class="${(look.people||'human')===id?'on':''}" data-mr="people/${id}">${peoples[id].name}</button>`).join('')}</div>`:''}<div class="mr-two">${[['m','Man'],['w','Woman']].map(([k,t])=>`<button class="${look.sex===k?'on':''}" data-mr="sex/${k}">${t}</button>`).join('')}</div><div class="mr-chips three">${builds.map(([t],i)=>`<button data-mr="build/${i}">${t}</button>`).join('')}</div>${figure.filter(f=>f[0]!=='bust'||look.sex==='w').map(f=>bar(f)).join('')}${bar(['tan','Skin','Lighter','Darker'],look.tan||0)}`,
  face:()=>`<div class="mr-faces">${ownFaces(look.sex).map((f,i)=>card('face/'+f.id,'Face '+(i+1),look.face===f.id,portrait(f.id),'head')).join('')}</div>${bar(['tan','Skin','Lighter','Darker'],look.tan||0)}<div class="mr-fine">${features.map(f=>bar(f)).join('')}</div>`,
  hair:()=>{
   const styles=hairStyles[look.sex]||[],onStyle=look.hairStyle||null,colourable=hasHair(look.face,onStyle,look.beard),fitsHat=canWearHat(look.face,onStyle)
   return `<h3>Hairstyle</h3>${chips('hairStyle',styles,onStyle,'Natural')}${colourable?dyes('hair','Hair colour',chest.hair,look.hair):'<p class="hint">No hair to colour.</p>'}${look.sex==='m'?`<h3>Beard</h3>${chips('beard',beards,look.beard||null,'None')}`:''}<h3>Glasses</h3>${chips('glasses',spectacles,look.glasses||null,'None')}<h3>Hat</h3>${fitsHat?`<div class="mr-cards">${card('hat/','No hat',!look.hat,'','nothing')}${hats.map((n,i)=>card('hat/'+n,hatNames[n],look.hat?.name===n,`data-h="${i}" data-t="${tintOf(n)??''}"`)).join('')}</div>${look.hat&&dyedHats.includes(look.hat.name)?dyes('tint','Hat colour',chest.wool,look.hat.tint):''}`:'<p class="hint">This hairstyle does not fit under a hat. Choose another hairstyle to wear one.</p>'}`
  },
  clothes(){
   const on=look.wear.find(n=>slotOf(n)===slot),w=wardrobe[on],vat={top:'top',bottom:'bottom',second:'second'},names={top:'Jacket',bottom:'Trousers',second:'Waistcoat'},rows=[]
   const wrap=outerwear[look.people]
   if(wrap&&slot==='over'){
    rows.push(chips('wrap',[[wrap,{leaves:'Leaf cloak',girdle:'Leather belt',pelt:'Fur mantle'}[wrap]]],look.wear.includes(wrap)?wrap:null))
    if(look.wear.includes(wrap)&&w?.slot!=='second')rows.push(dyes('second','Outer layer',chest.wool,look.second))
   }
   if(w){if(w.slot==='fixed')rows.push(dyes('fixed','Leather',leather,look.fixed));else{const many=(w.also||[]).filter(k=>vat[k]);rows.push(dyes(w.slot,many.length?names[w.slot]:'Colour',chest.wool,look[w.slot]));for(const k of many)rows.push(dyes(k,names[k],chest.wool,look[k]))}}
   return `<div class="mr-chips">${Object.entries(slots).map(([k,t])=>`<button class="${slot===k?'on':''}" data-mr="slot/${k}">${look.sex==='w'&&t[1]||t[0]}</button>`).join('')}</div><div class="mr-cards">${slot==='over'||slot==='whole'?card('off/'+slot,'None',!on,'','nothing'):''}${wears.filter(n=>slotOf(n)===slot&&!wardrobe[n].arms&&wardrobe[n].sex.includes(look.sex)).map(n=>card('wear/'+n,wardrobe[n].label,look.wear.includes(n),`data-w="${n}"`)).join('')}</div>${rows.join('')}`
  }
 }
 function fill(top=false){
  const root=$('.mr');if(!root)return
  const now=document.activeElement?.dataset?.mr,p=root.querySelector('.mr-page'),at=p.scrollTop
  root.querySelector('.mr-tabs').innerHTML=tabs.map(([k,t])=>`<button class="${tab===k?'active':''}" data-mr="tab/${k}">${t}</button>`).join('')
  p.innerHTML=pages[tab]();paintCards(p,look);p.scrollTop=top?0:at
  if(now)root.querySelector(`[data-mr="${now}"]`)?.focus({preventScroll:true})
 }
 // A thing put on takes off whatever it cannot be worn with, and what was there before it is kept to hand.
 function put(n){
  const k=slotOf(n),whole=look.wear.find(w=>slotOf(w)==='whole');let list=look.wear.filter(w=>slotOf(w)!==k)
  for(const w of look.wear)away[slotOf(w)]=w
  if(whole&&(k==='legs'||k==='top'&&!(whole==='gown'&&['blouse','peasant'].includes(n))||k==='over'&&(kindOf(whole)==='suit'||whole==='frockdress')))list=[...list.filter(w=>w!==whole),...['top','legs'].filter(s=>s!==k).map(s=>away[s]).filter(Boolean)]
  change({wear:decent([n,...list],look.sex,look.people)})
 }
 function off(k){away[k]=look.wear.find(w=>slotOf(w)===k);const list=look.wear.filter(w=>slotOf(w)!==k);change({wear:decent(k==='whole'?[...list.filter(w=>slotOf(w)!=='top'),away.top,away.legs].filter(Boolean):list,look.sex,look.people)})}
 function become(sex){
  if(sex===look.sex)return
  away['face'+look.sex]=look.face;const {bust,...body}=look.body,id=away['face'+sex]||some(ownFaces(sex)).id
  // The same clothes where they fit, and a blouse for a shirt.
  const other=sex==='w'?{shirt:'blouse'}:{blouse:'shirt',peasant:'shirt',skirt:'trousers',clogs:'shoes',wintercoat:'jacket'};look=tidyLook({...look,sex,body,face:id,hairStyle:null,beard:null,wear:decent(look.wear.map(n=>other[n]||n),sex,look.people)})
 }
 // Somebody one might meet on the quay, but nobody in particular.
 function deal(){
  const sex=random()<.5?'m':'w',kind=some(Object.keys(kinds).filter(k=>kinds[k].sex===sex&&!['guard','raider','brute','abbess','archer'].includes(k))),o=outfit(kind,random,look.people),body={...drawn(o.shape)},own=kinds[kind].shape
  for(const k of ['tall','weight','muscle','shoulders','belly','hips'])body[k]=max(-1,min(1,(own[k]||0)+(random()+random()-1)*.7));body.age=own.age||0
  const id=some(ownFaces(sex)).id,hairStyle=random()<.45?some(hairStyles[sex])[0]:null,beard=sex==='m'&&random()<.35?some(beards)[0]:null,glasses=random()<.18?some(spectacles)[0]:null
  const hat=hatFor(kind,{...o,face:id,hairStyle});look=tidyLook({people:look.people,sex,face:id,hairStyle,beard,glasses,body,wear:o.wear||styleOf(kind,{style:o.style}),top:o.top,bottom:o.bottom,second:o.second,hair:random()<.3?some(chest.hair):null,tan:(random()-.5)*.5,hat:hat&&{name:hat.name,tint:hat.tint}})
 }
 function pick(part,v){
  if(part==='done'){
   if(!first){close();return resume()}
   // The room goes dark first, and only then is it taken down.
   if(document.querySelector('.mr-gone'))return
   const dark=document.createElement('i');dark.className='mr-gone';document.body.append(dark);dark.offsetWidth;dark.classList.add('on')
   setTimeout(()=>{if(look){close();resume()}setTimeout(()=>{dark.classList.remove('on');setTimeout(()=>dark.remove(),900)},500)},380);return
  }
  let top=false
  if(part==='tab'){tab=v;zoom=1;top=true}else if(part==='slot'){slot=v;zoom=1;top=true}
  else if(part==='people'&&choosePeople){
   away={};change({people:v,face:faces.find(f=>f.sex===look.sex&&(f.people||'human')===v).id,hairStyle:null,beard:null})
  }
  else if(part==='sex')become(v)
  else if(part==='build'){const {weight,muscle,shoulders,belly,tall,hips,...rest}=look.body;change({body:{...rest,...(tall?{tall}:{}),...builds[+v][1]}})}
  else if(part==='face')change({face:v})
  else if(part==='hairStyle')change({hairStyle:v||null})
  else if(part==='beard')change({beard:v||null})
  else if(part==='glasses')change({glasses:v||null})
  else if(part==='hat')change({hat:v?{name:v,tint:tintOf(v)}:null})
  else if(part==='tint')change({hat:{...look.hat,tint:v===''?null:+v}})
  else if(part==='wrap')change({wear:[...look.wear.filter(n=>n!==outerwear[look.people]),v]})
  else if(part==='wear')put(v);else if(part==='off')off(v)
  else if(part==='deal'){deal();turn=0;spin=-1.1}
  else change({[part]:v===''?null:+v})
  if(!['tab','slot'].includes(part))g.sound?.play?.('cloth',.5);fill(top)
 }
 function close(){
  if(!look)return
  if(first||JSON.stringify(look)!==saved){g.p.look=look;send('look',look)}
  const f=first;first=null;look=null;me?.hat?.release?.();me?.glasses?.release?.();me?.group.removeFromParent();me=null;stage.dispose();order=null;document.querySelectorAll('.mr-veil').forEach(e=>e.remove());f?.()
 }
 function update(dt,held){
  const coat=cuff(look||(g.p?lookOf(g.p,eldest(g.players,g.p)):{}))??null;if(coat!==worn)dyeSleeve(worn=coat)
  if(!look)return
  const d=document.getElementById('dialog');if(d.hidden||!d.classList.contains('mirror'))return close()
  if(document.activeElement?.type!=='range')turn+=((held('ArrowRight')||held('KeyD')?1:0)-(held('ArrowLeft')||held('KeyA')?1:0))*dt*2.6
  if(pad.on){
   if(abs(pad.R.x)>.08)turn+=pad.R.x*dt*2.6
   const z=pad.value(6)-pad.value(7);if(abs(z)>.08)zoom=min(1.5,max(.35,zoom*exp(z*dt*1.3)))
  }
 }
 function draw(dt){
  if(!look)return
  // One order at a time at the tailor's. Whoever keeps pulling a slider gets the
  // newest measure as soon as the last one is off the table.
  if(!me||!same(me,mine(),false)){
   if(!order||order.userData.cut.ready)order=dyed(bodyOf(look),look)
   // Keep the previous outfit together until the new cut has its own
   // skin and dyes. A half changed face is particularly visible here.
   if(!me||outfitted(order)&&order.userData.cut.ready){
    if(me&&me.sex!==look.sex){
     me.hat?.release?.();me.glasses?.release?.();me.group.removeFromParent();me=null
    }
    if(!me){
     me=dressed(mine(),false);me.sex=look.sex
     stage.stand.add(me.group);me.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false})
    }else paint(me,look)
    order=null
   }
  }
  const body=me.group.children[0],ready=outfitted(body.material,true)
  spin+=(turn-spin)*(1-exp(-dt*7));me.group.rotation.y=spin+.2
  const v=views[tab==='clothes'?slot:tab],wide=innerWidth>innerHeight*1.05,s=(me.size||1)*height(),high=wide?1:1.15
  stage.aim({y:v.y*s,h:v.h*zoom*high*max(1,height())},g.clock-since<.1?0:dt,wide?{side:min(.42,440/innerWidth+.04)}:{low:.5})
  me.update(g.clock,0,0,false,mine(),g.w.time)
  const r=renderer()
  if(!veil)return stage.draw(r)
  const whole=studioReady(r,()=>stage.draw(r))
  if(ready&&body.userData.cut&&body.visible&&whole&&g.clock-since>.25||g.clock-since>3){veil.setAttribute('aria-hidden','true');veil.classList.add('off');veil=null}
 }
 const inside=e=>look&&!e.target.closest?.('.panel')
 addEventListener('pointerdown',e=>{if(inside(e))drag=e.clientX})
 addEventListener('pointermove',e=>{if(drag!=null&&look){turn-=(e.clientX-drag)*.011;drag=e.clientX}})
 addEventListener('pointerup',()=>drag=null)
 addEventListener('wheel',e=>{if(inside(e))zoom=min(1.5,max(.35,zoom*exp(e.deltaY*.0011)))},{passive:true})
 return {open,close,update,draw,get on(){return !!look},get look(){return look},change(o){change(o);fill()}}
}
