import {fireList,fireRecipe,mealTime,panReady} from '../shared/fireRecipes.js'
import {medicines} from '../shared/medicine.js'
import {cookFire,cookPantry} from '../shared/cookFire.js'
import {benefits,dishes,browned,roastTime} from '../shared/meals.js'
import {cargoNames} from '../shared/goods.js'
import {pad,buttonNames,stickName,cap} from './pad.js'
import {pan} from './meals.js'
import {guardNames} from '../shared/medicine.js'
import './cook.css'

const timer=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const costText=cost=>Object.entries(cost).map(([k,n])=>n+' '+(cargoNames[k]||k)).join(', ')
export function cook(g,send,{modal,dialog,resume,page}={}){
 const watch=document.createElement('div'),rail=document.createElement('div')
 watch.id='roasting';rail.id='meal-times'
 watch.hidden=rail.hidden=true
 watch.innerHTML='<strong></strong><div><i></i><b></b></div><small>Stop in the gold zone for two servings.</small>'
 document.body.append(watch,rail)
 const marker=watch.querySelector('b'),label=watch.querySelector('strong')
 // A shared fire is visible to both cooks. It never stores player data
 // and needs no position updates while a serving is on the coals.
 const pans=new Map()
 function remove(id){
  const mesh=pans.get(id)?.mesh
  if(mesh){mesh.removeFromParent();mesh.children[0].material.dispose()}
  pans.delete(id)
 }
 let job,last='',near=-1,spot=null,held=null
 const start=k=>send('roast',{op:'start',key:k})
 function event(m){
  if(m.type==='eat'){
   if(m.end)g.bite=null
   else if(g.walker&&!g.swim)g.bite={at:g.clock,k:m.k,for:m.for||1.8}
   return
  }
  if(m.type==='dish'||m.type==='dose'){
   if(g.walker&&!g.swim)g.bite={at:g.clock,k:m.k,for:m.type==='dose'?2.4:3.4}
   return
  }
  remove(m.id)
  const q=g.walker
  if(q&&g.scenery&&!m.end&&Math.hypot(q.x-m.x,q.z-m.z)<36){
   const mesh=pan(dishes[m.k]?m.k:'sprucebeer')
   mesh.rotation.y=-m.yaw
   mesh.position.set(m.x+.28*Math.sin(-m.yaw),m.y+.48,m.z+.28*Math.cos(m.yaw))
   g.scenery.add(mesh);pans.set(m.id,{mesh,at:m.at})
  }
  if(m.id!==g.p.id)return
  job=m.end?null:m
  if(job){label.textContent=(dishes[job.k]||medicines[job.k]).name;g.sound.play('sizzle',.55)}
 }
 function openChoice(){
  if(!spot||!modal||!dialog||g.mode!=='play'||job)return false
  const {fire}=spot,{goods,chests,fromChest}=cookPantry(g.w,g.p,fire),list=fireList(g.p,goods)
  if(!list.length)return false
  const sub=chests.length?(fire.label||'Fire')+' · Pack and house chests':(fire.label||'Fire')+' · From your pack'
  const btns=list.map((k,i)=>{
   const d=fireRecipe(g.p,goods,k),from=fromChest(d.cost)?' · from chest':''
   const desc=(d.effect?'+'+d.fill+' food · '+benefits[d.effect][0]+' ('+timer(mealTime(g.p,d))+')':d.desc)+' · '+costText(d.cost)+from
   return `<button class="secondary" data-cook="${k}"><span>${d.name}${i===0?' · Best':''}</span><span class="desc">${desc}</span></button>`
  }).join('')
   +(fire.kind==='pot'&&fire.base?`<button class="secondary" data-cook="workshop"><span>Open Copper range</span><span class="desc">Craft range recipes or arrange furniture</span></button>`:'')
   +`<button class="secondary leave" data-cook="x"><span>Step back.</span></button>`
  page?.('cook')
  modal('Cook',`<div class="letter talk">Choose what to put on the fire.</div><div class="replies">${btns}</div>`,sub)
  dialog().firstChild.classList.add('talk-panel')
  dialog().querySelector('.replies button:not(:disabled)')?.focus({preventScroll:true})
  dialog().querySelector('.replies').onclick=e=>{
   const btn=e.target.closest('[data-cook]');if(!btn||btn.disabled)return
   const op=btn.dataset.cook
   g.sound?.play('page',.5)
   resume?.()
   if(op==='x')return
   if(op==='workshop'&&fire.base){g.workshop?.open(fire.base,fire);return}
   if(list.includes(op))start(op)
  }
  return true
 }
 function cookKey(code){
  if(!dialog)return false
  const list=[...dialog().querySelectorAll('.replies [data-cook]')]
  if(!list.length)return false
  if(/^(Digit|Numpad)[1-9]$/.test(code)){const b=list[+code.at(-1)-1];if(b&&!b.disabled)b.click();return true}
  if(code==='KeyE'){const b=document.activeElement?.matches('[data-cook]')?document.activeElement:list.find(o=>!o.disabled);if(b&&!b.disabled)b.click();return true}
  return false
 }
 function hold(o){
  if(g.holding?.()){held={at:performance.now(),o};return}
  o.go()
 }
 function up(){
  if(!held)return
  const o=held.o;held=null
  if(g.mode==='play'&&!job)o.go()
 }
 function tick(){
  for(const [id,p] of pans){
   const elapsed=g.w.time-p.at
   if(elapsed>roastTime+.2||elapsed<-.5){remove(id);continue}
   p.mesh.children[0].material.color.setRGB(1,.88-.074*elapsed,.75-.081*elapsed)
  }
  if(held){
   if(g.mode!=='play'||job)held=null
   else if(!g.holding?.()){const o=held.o;held=null;o.go()}
   else if(performance.now()-held.at>=350){const o=held.o;held=null;o.choose()}
  }
  if(g.mode==='play'&&!job&&g.clock-near<.25&&pad.hit('guard'))openChoice()
  const show=g.mode==='play'&&!g.clean&&!g.opening.active
  // Good meals and medicines at work, and how long each has left.
  const p=g.p,active=p&&[...(p.eating&&p.eating.until>g.w.time?[{k:p.eating.k,name:'Eating',left:Math.max(1,Math.ceil(p.eating.until-g.w.time))}]:[]),...(p.heal?[{k:'poultice',name:'Healing',left:Math.ceil(p.heal.left/p.heal.rate)}]:[]),...Object.entries(p.guards||{}).filter(([k])=>guardNames[k]).map(([k,left])=>({k:guardNames[k][1],name:guardNames[k][0],left:Math.ceil(left)})),...(p.dishes||[]).map(d=>({k:d.k,name:benefits[dishes[d.k].effect][0],left:d.left}))]
  rail.hidden=!show||!active?.length
  if(!rail.hidden){
   const key=active.map(d=>d.k+d.left).join()
   if(key!==last){
    last=key
    rail.innerHTML=active.map(({k,name,left})=>'<div><img src="/art/gear/'+k+'.webp" alt="">'+name+' <b>'+timer(left)+'</b></div>').join('')
   }
  }
  if(job&&g.w.time>job.at+roastTime+1)job=null
  watch.hidden=!job||!show
  if(!watch.hidden){
   const hint='Press '+(pad.on?stickName(buttonNames[pad.map.interact]):'E')+' in the gold zone for a second serving.'
   if(watch.lastElementChild.textContent!==hint)watch.lastElementChild.textContent=hint
   const t=Math.max(0,g.line.now()-job.at)
   marker.style.left=Math.min(100,t/roastTime*100)+'%'
   if(!job.tapped&&panReady(g.p,t)){job.tapped=true;g.sound?.play('wood',.6)}
   watch.classList.toggle('ready',browned(t))
  }
 }
 function offer(chart,q,add){
  const fire=cookFire(chart,g.w.province,q)
  if(!fire)return
  const {goods,chests,fromChest}=cookPantry(g.w,g.p,fire),list=fireList(g.p,goods)
  if(!list.length)return
  near=g.clock;spot={fire,list,goods,chests,fromChest}
  const best=list[0],d=dishes[best]||medicines[best]
  // Plain "Hold X" is read as the keyboard attack key and relabelled RT.
  const keyName=pad.on?cap(buttonNames[pad.map.interact]):'E'
  const altBtn=pad.on?cap(buttonNames[pad.map.guard]):'right-click'
  const more=list.length>1?' · Hold '+keyName+' or '+altBtn+' to choose':fire.kind==='pot'?' · Hold '+keyName+' or '+altBtn+' for choices':''
  add(2.45,fire,{ahead:true,cook:true,text:(d.effect?'Cook ':'Brew ')+d.name+more,go:()=>start(best),choose:openChoice})
 }
 const finish=()=>job?{still:true,text:'',go:()=>send('roast',{op:'finish',at:job.at})}:null
 return {event,tick,offer,finish,hold,up,openChoice,cookKey,get choice(){return g.clock-near<.25}}
}
