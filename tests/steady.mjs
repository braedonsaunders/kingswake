// Whether somebody holds still while they are talked to. Prints how far a head
// moves from one picture to the next, and how often it goes back on itself.
// WALK=1 stops them on their way home in the evening.
//  WHO=cairn:court,cairn:market,cairn:local node tests/steady.mjs
process.env.VITE_DIAG='1'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
const {voyage,wait}=await import('./harness.mjs'),atlas=loadAtlas(),list=(process.env.WHO||'cairn:court,cairn:market,cairn:local').split(','),port=list[0].split(':')[0]
const d=district(atlas,atlas.ports.find(p=>p.id===port)),spot=role=>{const n=d.npc.find(q=>q.role===role);for(let r=1.7;r<3;r+=.3)for(let k=0;k<16;k++){const a=k*Math.PI/8,x=n.x+Math.sin(a)*r,z=n.z+Math.cos(a)*r;if(!d.blocked(x,z)&&Math.abs(d.ground(x,z)-n.y)<.3)return {x,z,y:d.ground(x,z),yaw:Math.atan2(-Math.sin(a),Math.cos(a))}}}
let bad=0
// When they set off for the night, and are well on their way.
const leaves=role=>{const n=d.npc.find(q=>q.role===role);for(let t=1380;t<1700;t+=1){attend(d,t);if(n.walk){attend(d,t+9);if(n.walk)return t+4}}return 700}
for(const who of list){
 const role=who.split(':')[1],clock=process.env.WALK?leaves(role):+process.env.CLOCK||700;attend(d,clock+(process.env.WALK?3:0));const at=spot(role),v=await voyage('steady-'+port+'-'+role,({p,w,ashore})=>{w.time=clock;ashore(at.x,at.z,at.y,at.yaw);p.district=port;p.tool='hands'}),{page}=v
 try{
  await wait(2500);await page.keyboard.press('KeyE');await wait(2600);if(process.env.SNAP)await v.snap('talk')
  const r=await page.evaluate(([port,i])=>new Promise(done=>{
   const g=window.kw,a=g.towns.person(port,i).actor,head=a.group.getObjectByName('head'),P=head.position.clone(),Q=head.quaternion.clone(),out=[];let n=0
   const look=()=>{a.group.updateMatrixWorld(true);head.getWorldPosition(P);head.getWorldQuaternion(Q);const e=[P.x,P.y,P.z,2*Math.asin(Q.y)];out.push(e);if(++n<150)requestAnimationFrame(look);else done({name:document.querySelector('.pl-who strong')?.textContent,on:g.parley.on,out})}
   look()}),[port,d.npc.findIndex(q=>q.role===role)])
  const s=r.out.slice(1).map((e,i)=>e.map((x,k)=>x-r.out[i][k])),big=k=>Math.max(...s.map(e=>Math.abs(e[k]))),flips=k=>s.slice(1).filter((e,i)=>e[k]*s[i][k]<0&&Math.min(Math.abs(e[k]),Math.abs(s[i][k]))>(k<3?.0008:.002)).length
  const f=[0,1,2,3].map(flips),shaky=f.some(n=>n>6);bad+=shaky
  console.log(who,'at '+clock,r.name,r.on,'largest step mm',[0,1,2].map(k=>(big(k)*1000).toFixed(1)).join(' '),'turn',(big(3)*57.3).toFixed(2)+'°','back and forth',f.join(' '),shaky?'SHAKES':'steady')
  // And the picture itself: how much of it is different from one frame to the next.
  const d2=await page.evaluate(()=>new Promise(done=>{
   const src=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0],c=document.createElement('canvas');c.width=240;c.height=140;const x=c.getContext('2d',{willReadFrequently:true});let last=null,n=0;const list=[]
   const look=()=>{x.drawImage(src,0,0,240,140);const d=x.getImageData(20,30,110,100).data;if(last){let s=0;for(let i=0;i<d.length;i+=4)s+=Math.abs(d[i]-last[i]);list.push(s/(d.length/4))}last=d;if(++n<90)requestAnimationFrame(look);else done(list)}
   look()}))
  console.log('  picture changes by',(d2.reduce((a,b)=>a+b,0)/d2.length).toFixed(2),'most',Math.max(...d2).toFixed(2))
 }finally{await v.close()}
}
process.exit(bad?1:0)
