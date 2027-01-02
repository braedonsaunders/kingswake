import {maxHealth} from '../shared/growth.js'
import {will} from '../shared/will.js'
import {inUse} from './pocket.js'
// The lake is what there is to look at. Everything laid over it shows when it
// has something new to say, stays long enough to read, and gets out of the way.
const linger={goods:6,bar:5,tool:5,vitals:7,coords:9,keys:22,quest:26}
export function quiet(g,settings){
 const woke={},els={},now=()=>performance.now()/1000
 let mode='',known={}
 try{known=JSON.parse(localStorage.kwKnown||'{}')}catch{}
 const touch=id=>{if(id in linger)woke[id]=now()}
 const wake=()=>{for(const id in linger)touch(id)}
 // A key somebody has used a few times needs no label any more.
 const used=k=>{if((known[k]||0)<3){known[k]=(known[k]||0)+1;localStorage.kwKnown=JSON.stringify(known)}}
 return {touch,wake,used,fresh:k=>settings.hudFull||(known[k]||0)<3,
  update(){
   if(g.mode!==mode){if(g.mode==='play'&&mode!=='survey')wake();mode=g.mode}
   if(mode!=='play')return
   const t=now(),{p}=g,full=settings.hudFull,using=inUse(p).length>0
   const busy={vitals:p.wisp?.until>g.w.time||p.will<will(p).max||p.hp<maxHealth(p)-4||(p.food??100)<45,goods:using,bar:false,tool:p.guard}
   for(const id in linger){
    const el=els[id]??=document.getElementById(id)
    el.classList.toggle('hush',!full&&!busy[id]&&t-(woke[id]??0)>linger[id])
   }
  }}
}
