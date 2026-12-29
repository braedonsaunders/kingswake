import {cookFire} from '../shared/cookFire.js'
import {benefits,dishes,browned,roastTime} from '../shared/meals.js'
import {pad,buttonNames,stickName} from './pad.js'
import {pan} from './meals.js'
import {guardNames} from '../shared/medicine.js'
import './cook.css'

const timer=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
export function cook(g,send){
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
 let job,other=false,last='',near=-1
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
   const mesh=pan(m.k)
   mesh.rotation.y=-m.yaw
   mesh.position.set(m.x+.28*Math.sin(-m.yaw),m.y+.48,m.z+.28*Math.cos(m.yaw))
   g.scenery.add(mesh);pans.set(m.id,{mesh,at:m.at})
  }
  if(m.id!==g.p.id)return
  job=m.end?null:m
  if(job){label.textContent=dishes[job.k].name;g.sound.play('sizzle',.55)}
 }
 function tick(guard){
  for(const [id,p] of pans){
   const elapsed=g.w.time-p.at
   if(elapsed>roastTime+.2||elapsed<-.5){remove(id);continue}
   p.mesh.children[0].material.color.setRGB(1,.88-.074*elapsed,.75-.081*elapsed)
  }
  other=guard||pad.down('guard')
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
   watch.classList.toggle('ready',browned(t))
  }
 }
 function offer(chart,q,add){
  const {meat,fish}=g.p.goods
  if(!meat&&!fish)return
  const fire=cookFire(chart,g.w.province,q)
  if(!fire)return
  if(meat&&fish)near=g.clock
  const key=meat&&(!fish||!other)?'meat':'fish'
  const alt=meat&&fish&&!other?' · Hold '+(pad.on?stickName(buttonNames[pad.map.guard]):'right mouse')+' for fish':''
  add(fire.kind==='pot'?.6:2.4,fire,{ahead:true,text:'Roast '+key+alt,go:()=>send('roast',{op:'start',key})})
 }
 const finish=()=>job?{still:true,text:'',go:()=>send('roast',{op:'finish',at:job.at})}:null
 return {event,tick,offer,finish,get choice(){return g.clock-near<.25}}
}
