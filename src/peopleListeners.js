import {mannerOf} from './greetings.js'
// Play something in the street and people stop for it. First one of them, who has
// time anyway, and then the others, because the first one did. If it is played to
// the end they clap, and then they remember what they were on their way to.
const {hypot,random,floor}=Math,REACH=9,MOST=7
export function listeners(g,each){
 let tune=null,next=0,asked=0;const there=new Map(),claps=[]
 function about(q){
  const list=[]
  each(q,REACH+3,p=>{
   const w=p.who
   if(!w.hail||w.down||w.fear>.2||p.role==='guard'||['lute','fiddle','drum','sleep'].includes(p.doing))return
   list.push({w,d:hypot(p.at.x-q.x,p.at.z-q.z),as:p.kind,b:p.at})
  })
  return list.filter(o=>o.d<REACH+3&&o.d>.5).sort((a,b)=>a.d-b.d)
 }
 const listen=(o,first)=>{const secs=4.6+random()*1.8,k=random();there.set(o.w,g.clock+secs-.5);o.w.hail(secs,g.clock,{hears:true,far:REACH+4,manner:mannerOf({as:o.as}),smile:.75,gesture:first?k<.5?'nods':'chin':k<.45?'sway':k<.8?'beat':'nods'})}
 function update(){
  while(claps[0]&&g.clock>=claps[0].at){const {o}=claps.shift();if(!o.w.down)o.w.hail(3.3+random()*.8,g.clock,{hears:true,far:REACH+4,smile:1,gesture:'clap'})}
  if(g.clock-asked<.25)return;asked=g.clock
  const q=g.walker,on=q&&g.p?.tune&&g.p.tuneEnd>g.w.time&&!g.p.flight&&!g.p.justice?.level&&!g.fight
  if(on){
   if(tune?.id!==g.p.tune||tune.end!==g.p.tuneEnd){tune={id:g.p.tune,end:g.p.tuneEnd};there.clear();next=g.clock+1.4}
   tune.left=g.p.tuneEnd-g.w.time
   const list=about(q);for(const o of list)if(there.has(o.w)&&g.clock>there.get(o.w))listen(o)
   for(const w of there.keys())if(!list.some(o=>o.w===w))there.delete(w)
   if(g.clock>next&&there.size<MOST){const fresh=list.filter(o=>!there.has(o.w)),o=fresh[floor(random()**2*fresh.length)];if(o)listen(o,true);next=g.clock+1.2+random()*2.6}
   return
  }
  if(!tune)return
  // Broken off in the middle, and there is nothing to clap for.
  if(q&&tune.left<1){
   const list=about(q).slice(0,MOST+3);list.forEach(o=>claps.push({o,at:g.clock+.15+o.d*.05+random()*.5}));claps.sort((a,b)=>a.at-b.at)
   if(list.length)g.sound?.emit(list.length>3?'applause':'clap',{v:list.length>3?.9:.7,at:{x:q.x,y:(q.y||0)+1,z:q.z},r:40,delay:.3})
  }
  tune=null;there.clear()
 }
 return {update,state:()=>({tune:tune?.id,there:there.size,claps:claps.length})}
}
