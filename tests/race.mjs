// A whole race with the keyboard: the line, the buoys, a boat to chase, the finish.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {raceById,gateAt} from '../shared/races.js'
import {bearing,wrap} from '../shared/navy.js'
const id=process.argv[2]||'town',c=raceById.get(id),[x,z,yaw]=c.gates[0],stop=+process.env.GATES||99
const v=await voyage('race-'+id,({p,w,world})=>{
 const s=p.ship;p.shipless=false;p.travel=null;p.atYard=false;w.time=+process.env.CLOCK||860;p.keeps=['lute']
 Object.assign(s,{active:true,anchor:false,sail:2,canvas:.6,x:x-Math.sin(yaw)*170,z:z+Math.cos(yaw)*170,yaw,speed:5,grace:1e9,ambush:1e9,total:0})
 const path=[];let a=0;for(let i=0;i<c.way.length;i++){const A=c.way[i],B=c.way[(i+1)%c.way.length],n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/11.4));for(let k=0;k<n;k++)path.push([A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n,bearing({x:A[0],z:A[1]},{x:B[0],z:B[1]})])}
 w.province.races={[id]:[{name:'Jory',t:path.length,ship:'Gull'}]};world.ghosts={[id]:{name:'Jory',t:path.length,splits:c.gates.map((_,i)=>path.length*(i+1)/c.gates.length),path,hull:'heron',fit:{...s.fit}}}
})
let held=''
const helm=async k=>{if(k===held)return;if(held)await v.page.keyboard.up(held);if(k)await v.page.keyboard.down(k);held=k}
try{
 await wait(3000);await v.snap('0');await v.page.keyboard.press('KeyW')
 let g=0,shot=0,end=Date.now()+420000,done=false
 while(Date.now()<end){
  const st=await v.state(),s=st.nav.ship,r=st.race?.on
  if(g&&!r){done=true;break}
  const n=r?.g||0;if(n!==g){g=n;await v.snap('g'+g);if(g>=stop)break}
  if(r&&g===1&&!shot&&Date.now()){shot=1;await wait(1500);await v.snap('chase')}
  const [gx,gz,gy]=gateAt(c,n),fx=Math.sin(gy),fz=-Math.cos(gy),ahead=(s.x-gx)*fx+(s.z-gz)*fz,off=(s.x-gx)*Math.cos(gy)+(s.z-gz)*Math.sin(gy),lead=ahead>0?-90:Math.min(45,ahead+Math.max(38,Math.abs(off)*1.1+22))
  const e=wrap(bearing(s,{x:gx+fx*lead,z:gz+fz*lead})-s.yaw)*2.4-s.turn*.8
  await helm(e>.16?'KeyD':e<-.16?'KeyA':'');await wait(40)
 }
 await helm('');if(stop>50){assert.ok(done,'never came in');await wait(700);await v.snap('end');await wait(2500);await v.snap('end2')}
 assert.deepEqual(v.errors,[]);console.log('ok race',id)
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
