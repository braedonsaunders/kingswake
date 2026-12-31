import {asset,rawAsset} from './asset.js'
// What to look at while the lake comes down the wire. The bar is honest: it
// counts what has arrived against what it took the last time.
const usual=22e6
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
export function watchLoading(el){
 const bar=el.querySelector('.line')
 let got=0,shown=0,timer=0
 const files=new Map(),sum=list=>{for(const e of list){const u=rawAsset(new URL(e.name).pathname);if(files.has(u))continue;files.set(u,e.encodedBodySize||0);got+=e.encodedBodySize||0}}
 try{new PerformanceObserver(l=>sum(l.getEntries())).observe({type:'resource',buffered:true})}catch{}
 let on=false,full=usual
 function tick(){
  if(el.hidden){timer=0;return}
  shown=Math.max(shown,shown+(Math.min(.97,got/full)-shown)*.12)
  bar.style.setProperty('--k',shown.toFixed(4))
  timer=requestAnimationFrame(tick)
 }
 function change(){
  if(!el.hidden&&!timer){
   try{const saved=+localStorage.kwWeight;if(saved>=8e6&&saved<=60e6)full=saved}catch{}
   on=true;timer=requestAnimationFrame(tick)
  }else if(el.hidden&&on){
   el.querySelector('.view').replaceChildren()
   if(got>8e6)try{localStorage.kwWeight=Math.round(got)}catch{}
  }
 }
 new MutationObserver(change).observe(el,{attributes:true,attributeFilter:['hidden']})
 change()
}
