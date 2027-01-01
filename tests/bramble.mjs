// Walk through a wood as a player does, with the picture settled at every stop.
//  AT="x,z,yaw" TO=12 EVERY=1 node tests/bramble.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
const env=process.env,atlas=loadAtlas(),[X,Z,yaw]=(env.AT||'5160,-11304,1.2').split(',').map(Number)
const v=await voyage('bramble',({p,w})=>{w.time=+env.CLOCK||700;p.god=true;p.shipless=false;p.travel={x:X,z:Z,y:atlas.height(X,Z),yaw,pitch:0,steps:0};p.district=''},{quality:env.QUALITY||'balanced'})
try{
 await wait(4500);await v.page.keyboard.press('F2').catch(()=>{});await wait(300)
 for(let i=0;i<(+env.N||8);i++){await v.snap('p'+i);await v.key('KeyW',+env.MS||260);await wait(350);const q=(await v.state()).travel;console.log(i,q.x.toFixed(2),q.z.toFixed(2))}
}finally{await v.close()}
