// A second person on the same lake, without a second browser: what a friend's
// game would send, from a few lines. const f=await friend(v,'Iris')
import {wait} from './harness.mjs'
import {heed} from '../shared/tidings.js'
export async function friend(v,name='Iris'){
 const url=v.page.url().replace(/^http/,'ws').replace(/\/[^/]*$/,'')+'/lake'
 const door=await fetch(new URL('/me/new',v.page.url()),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:'red canoe'})});if(!door.ok)throw Error(await door.text())
 const ws=new WebSocket(url,{headers:{Cookie:door.headers.get('set-cookie').split(';')[0]}}),f={state:null,me:null,id:0,heard:[]}
 await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no})
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='welcome')f.id=m.id;if(m.type==='welcome'||m.type==='state'){f.state=heed(f.state,m);f.me=f.state.players.find(p=>p.id===f.id)}else f.heard.push(m)}
 f.send=(type,o={})=>ws.send(JSON.stringify({type,...o}));f.send('join',{v:5})
 f.until=async(test,t=15000)=>{const end=Date.now()+t;while(Date.now()<end){if(f.me&&test(f.me,f.state))return f.me;await wait(60)}throw Error('friend: timeout '+test+JSON.stringify(f.me?.travel))}
 await f.until(p=>p.travel||p.ship)
 f.pose={tool:'hands',guard:false,aim:false,pitch:0}
 f.tick=setInterval(()=>{const q=f.me?.travel;if(q&&!f.me.down)f.send('expedition',{op:'move',x:q.x,z:q.z,yaw:f.yaw??q.yaw,...f.pose})},100)
 // In a straight line, at a walk.
 f.go=async(x,z,near=.4,pace=2.6)=>{for(let i=0;i<900;i++){const q=f.me.travel,dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<near)return;const k=Math.min(d,pace*.1)/d;f.yaw=Math.atan2(dx,-dz);f.send('expedition',{op:'move',x:q.x+dx*k,z:q.z+dz*k,yaw:f.yaw,...f.pose});await wait(100)}throw Error('friend: never got there')}
 f.close=()=>{clearInterval(f.tick);ws.close()}
 return f
}
