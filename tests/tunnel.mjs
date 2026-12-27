// Stepping out of the skiff inside a tunnel you have bored yourself.
import {voyage,wait} from './harness.mjs'
const v=await voyage('tunnel'+(process.env.X||''),({world,w,p})=>{
 const t=world.t,cut=z=>{const e={x:.3,y:.35,z,r:2.15};if(t.edit(e))world.edits.push(e)}
 for(let z=8;z>-9;z-=.9)cut(z)
 p.gear.drill=true;p.god=false;w.time=700
 let z=0;for(let k=0;k<30;k++){const q=(k%2?1:-1)*k*.2;if(t.canBoat(.3,q)){z=q;break}}
 p.travel=null;const X=+(process.env.X||.3),Z=+(process.env.Z||z);console.log('canBoat',t.canBoat(X,Z));Object.assign(p,{x:X,z:Z,y:0,boat:true,yaw:0})
},{width:1100,height:640,home:true})
const at=()=>v.page.evaluate(()=>{const s=JSON.parse(render_game_to_text());return {x:+s.player.x.toFixed(2),y:+s.player.y.toFixed(2),z:+s.player.z.toFixed(2),boat:s.player.boat,swim:s.swim?.active,prompt:s.prompt}})
try{
 await v.until(s=>s.mode==='play',50000);await wait(1500)
 console.log('aboard',JSON.stringify(await at()));await v.snap('aboard')
 await v.key('KeyE');await wait(900);const out=await at();console.log('out',JSON.stringify(out));await v.snap('out')
 const seen=[]
 for(const k of ['KeyW','KeyS','KeyA','KeyD']){const a=await at();await v.page.keyboard.down(k);await wait(900);await v.page.keyboard.up(k);const b=await at();seen.push(Math.hypot(a.x-b.x,a.z-b.z));console.log(k,seen.at(-1).toFixed(2),JSON.stringify(b))}
 await v.snap('after')
 if(Math.max(...seen)<.5)throw Error('stuck in the tunnel')
 console.log('ok tunnel',v.errors.join().slice(0,300))
}finally{await v.close()}
