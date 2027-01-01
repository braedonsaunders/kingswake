// Everybody drawn in a town, and what is under their feet. PART=0|1|2 takes a third
// of the towns each, T=clock. Names whoever stands on air, on water or in the ground.
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
process.env.VITE_DIAG='1'
const part=+(process.env.PART||0),parts=+(process.env.PARTS||3);let towns
const v=await voyage('footing-'+part,({world,p,w,ashore})=>{
 towns=world.atlas.ports.map(port=>{const d=district(world.atlas,port),s=d.local(d.spawn.x,d.spawn.z),hub=d.world(1.2,(d.street+d.back)/2);return {id:port.id,spots:[d.world(s.x,s.z-14),hub]}}).filter((_,i)=>process.env.TOWN?_.id===process.env.TOWN:i%parts===part)
 w.time=+(process.env.T||620);p.shipless=false;p.ship.active=false;const q=towns[0].spots[0];ashore(q.x,q.z);p.district='';p.tool='hands'
},{quality:'balanced',options:{god:true},width:960,height:540})
const {page}=v,found=new Map();let all=0
try{
 for(const {id,spots} of towns)for(const [n,s] of spots.entries()){
  await page.evaluate(s=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x:s.x,z:s.z,yaw:0}),150)},s);await wait(n?1100:2600)
  for(let k=0;k<3;k++){
   const r=await page.evaluate(()=>{
    const g=window.kw,d=g.towns.plans().sort((a,b)=>Math.hypot(a.port.landX-g.walker.x,a.port.landZ-g.walker.z)-Math.hypot(b.port.landX-g.walker.x,b.port.landZ-g.walker.z))[0],out=[];let n=0
    if(!d)return {n,out};const id=d.port.id
    const look=(kind,as,x,y,z,clip)=>{const l=d.local(x,z);if(Math.hypot(l.x,l.z)>150)return;n++;const gap=y-d.level(l.x,l.z);if(gap>.3||gap<-.25)out.push({kind,as,clip,at:l.x.toFixed(1)+','+l.z.toFixed(1),wx:+x.toFixed(1),wz:+z.toFixed(1),y:+y.toFixed(2),gap:+gap.toFixed(2),wet:d.level(l.x,l.z)<.2})}
    for(const q of g.towns.throng.people)if(q.shown)look('throng',q.kind,q.x,q.y,q.z,q.clip)
    for(let i=0;i<200;i++){let q;try{q=g.towns.person(id,i)}catch{}if(q?.visible)look('named',q.actor?.as||i,q.x,q.y,q.z,q.actor?.act||'')}
    return {id,n,out}
   });all+=r.n
   for(const o of r.out){const key=[r.id,o.kind,o.as,o.clip,o.wet?'wet':'dry',Math.round(o.gap*4)/4].join(' ');const f=found.get(key)||{n:0,o};f.n++;found.set(key,f)}
   await wait(500)
  }
 }
 // The crews of boats stand over water by trade. They do not walk there.
 const list=[...found].filter(([,f])=>!f.o.wet||/walk|crate|pail|sack|haul|barrow|shoulder|cradle|run/.test(f.o.clip))
 console.log(all,'people looked at,',list.length,'kinds of trouble,',found.size-list.length,'aboard something');for(const [k,f] of list.slice(0,60))console.log(k,'x'+f.n,f.o.at,'world',f.o.wx,f.o.wz,'y',f.o.y)
 console.log('footing errors',v.errors.length)
}finally{await v.close()}
