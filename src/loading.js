import first from './ahead.json'
import {asset,rawAsset} from './asset.js'
// What to look at while the lake comes down the wire. The bar is honest: it
// counts what has arrived against what it took the last time.
const words=[
 'Red on the right.','The fog comes from the west. It is not in a hurry.','Every name on this chart is real, and so is every shore.',
 'If someone in an inn has a pack of cards, they are looking at you.','A lamp on a dock is somebody saying: this is a dock.',
 'It is a shallow lake. It stands up all at once.','Never follow the lights in Cache Bay. Follow the lights in Cache Bay.',
 'Straight through the middle of the gate, and the wind is kinder.','The bear is not angry. The bear wants the fish.',
 'If a boat is going round in circles, there is probably a story.','Put the plug in.','Anything floating is worth turning round for.',
 'Three skunks. Single file. Let them finish.','You can hear the lake booming in winter from up on the cliffs.','The best place in the camp is not on the sign.'
]
const usual=143e6
// Somebody is reading the title and thinking of a name, which takes a quarter of
// a minute. The town may as well be on its way. What came last time is
// remembered; for the first time there is the list tools/ahead.mjs wrote down.
let under=false
function ahead(){
 let list=first;try{list=JSON.parse(localStorage.kwAhead||'null')||first}catch{}
 // Voice index is split into per-speaker shards and never fetched whole.
 list=list.filter(u=>u!=='/sound/voice/index.json')
 const one=()=>{const u=!under&&list.shift();if(u)fetch(asset(u),{priority:'low'}).then(r=>r.ok&&r.arrayBuffer()).catch(()=>{}).then(one)}
 for(let i=0;i<6;i++)one()
}
export function watchLoading(el){
 const p=el.querySelector('p'),bar=el.querySelector('.line'),tip=document.createElement('em');el.append(tip)
 let got=0,at=Math.floor(Math.random()*words.length),shown=0,timer=0
 const files=new Map(),sum=list=>{for(const e of list){const u=rawAsset(new URL(e.name).pathname);if(files.has(u))continue;files.set(u,e.encodedBodySize||0);got+=e.encodedBodySize||0}}
 try{new PerformanceObserver(l=>sum(l.getEntries())).observe({type:'resource',buffered:true})}catch{}
 const next=()=>{at=(at+1)%words.length;tip.style.opacity=0;setTimeout(()=>{tip.textContent=words[at];tip.style.opacity=1},260)}
 let since=0,on=false
 function tick(){
  if(el.hidden){timer=0;return}
  let full=usual;try{full=+localStorage.kwWeight||usual}catch{}
  // Never quite there until it is, and never backwards.
  shown=Math.max(shown,shown+(Math.min(.97,got/full)-shown)*.12)
  bar.style.setProperty('--k',shown.toFixed(4))
  if(performance.now()-since>5200){since=performance.now();next()}
  timer=requestAnimationFrame(tick)
 }
 new MutationObserver(()=>{
  if(!el.hidden&&!timer){on=under=true;since=performance.now()-5200;timer=requestAnimationFrame(tick)}
  else if(el.hidden&&on&&got>4e7)try{localStorage.kwWeight=Math.round(got);localStorage.kwAhead=JSON.stringify([...files].filter(([u,n])=>n>4e4&&!/^\/(assets|sound|art)/.test(u)).sort((a,b)=>b[1]-a[1]).map(a=>a[0]).slice(0,200))}catch{}
 }).observe(el,{attributes:true,attributeFilter:['hidden']})
 if(el.hidden)setTimeout(ahead,1200)
 return {say:t=>p.textContent=t}
}
