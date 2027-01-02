import {asset} from './asset.js'
// Somebody is reading the title and thinking of a name, which takes a quarter of
// a minute. Only warm the lean startup binaries — never full-res KTX2s or full
// shore/land/props blobs, which are Range-streamed and tiled on demand.
const leanCore=[
 '/lake/base.bin',
 '/props/props.lo.bin',
 '/basis/basis_transcoder.js',
 '/basis/basis_transcoder.wasm',
 '/folk/body.bin'
]
export function ahead(){
 const list=leanCore.filter(u=>asset(u).startsWith('/v/')||u.startsWith('/basis/')||u==='/folk/body.bin')
 const one=()=>{const u=list.shift();if(u)fetch(asset(u),{priority:'low'}).then(r=>r.ok&&r.arrayBuffer()).catch(()=>{}).then(one)}
 for(let i=0;i<3;i++)one()
}
// The title film and the whole lake used to count towards the same
// download. Leave room for the work after the chart arrives, including
// the hidden views on the actual graphics card.
export function loadingStep(g,late,ms){
 if(!g.p)return [.04,'Joining the lake']
 if(!g.shore)return [.13,'Loading the chart']
 if(!g.scenery)return [.24,'Preparing the shore']
 if(g.mode==='loading')return [.34+.4*(late?.survey??0),'Preparing graphics']
 const left=late?.curtain.left(ms)
 // New actors can add work during the first few hidden frames.
 const ready=late?.made?Math.max(0,1-late.pending/late.made):0
 const scene=.76+.1*ready
 if(left)return [scene,`Preparing graphics · ${left} left. This takes longer the first time after an update.`]
 if(late?.people)return [scene,'Preparing the scene']
 if(g.opening?.warming)return [.87+.08*g.opening.progress,'Preparing the approach']
 return [.96,'Preparing the view']
}

export function watchLoading(el,g,graphics){
 const bar=el.querySelector('.line'),label=el.querySelector('#loading-left')
 let shown=0,timer
 function tick(ms){
  const [target,word]=el.classList.contains('lifting')?[1,'']:loadingStep(g,graphics(),ms)
  if(label.textContent!==word)label.textContent=word
  if(target>shown){
   shown=target
   bar.style.setProperty('--k',shown.toFixed(4))
  }
  timer=requestAnimationFrame(tick)
 }
 new MutationObserver(()=>{
  if(el.hidden){
   cancelAnimationFrame(timer)
   timer=undefined
   el.querySelector('.view').replaceChildren()
  }else if(timer===undefined){
   shown=0
   tick(performance.now())
  }
 }).observe(el,{attributes:true,attributeFilter:['hidden']})
 if(!el.hidden)tick(performance.now())
}
