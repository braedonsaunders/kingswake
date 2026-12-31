// What a fight looked like, frame by frame: where each foe is DRAWN, where his
// blade is, what the line brought, what was heard and felt, and the pictures.
import {mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

export const tape=()=>{
 const log=window.__tape={frames:[],events:[],sounds:[],on:false}
 const Socket=window.WebSocket
 window.WebSocket=class extends Socket{constructor(...a){
  super(...a)
  this.addEventListener('message',e=>{
   if(typeof e.data!=='string'||!e.data.includes('"combat"'))return
   const m=JSON.parse(e.data)
   if(m.type==='combat'&&log.on)log.events.push({...m,t:performance.now()})
  })
 }}
 let heard
 const r=n=>Math.round(n*1000)/1000
 // The nearest the drawn edge comes to a body standing at a spot.
 const reach=(a,b,q)=>{
  let best=9
  for(let i=0;i<=8;i++){
   const x=a.x+(b.x-a.x)*i/8,y=a.y+(b.y-a.y)*i/8,z=a.z+(b.z-a.z)*i/8
   best=Math.min(best,Math.hypot(Math.max(0,Math.hypot(x-q.x,z-q.z)-.3),Math.max(0,q.y-y,y-q.y-1.8)))
  }
  return best
 }
 function sample(){
  const g=window.kw
  if(g?.sound&&heard!==g.sound){
   heard=g.sound
   for(const k of ['play','emit','clash']){
    const own=heard[k];if(!own)continue
    heard[k]=function(n,...a){if(log.on)log.sounds.push({t:performance.now(),k,n:typeof n==='string'?n:n?.kind});return own.call(this,n,...a)}
   }
  }
  if(!log.on||!g?.walker||!g.w?.province)return
  const me=g.walker,actors=[],seen=new Set()
  const add=(e,a)=>{
   if(!a?.group||seen.has(e.id))return
   seen.add(e.id)
   // What the figure was last told, so that a jump can be traced to its cause.
   if(!a.taped){a.taped=true;const own=a.update;a.update=function(...x){a.fed=x;return own.apply(this,x)}}
   const o=a.group.position,q={id:e.id,hp:e.hp,x:r(o.x),y:r(o.y),z:r(o.z),yaw:r(a.group.rotation.y),sx:r(e.x),sz:r(e.z),wind:e.wind?r(e.wind-g.w.time):0,swung:e.swung,since:e.swung?r(g.w.time-e.swung):null,stun:e.stun>g.w.time,move:e.move}
   if(a.edge){
    const A=o.clone(),B=o.clone()
    if(a.edge(A,B))q.blade=r(reach(A,B,me))
   }
   const at=name=>{const b=a.bones?.[name];if(!b)return;const v=o.clone();b.getWorldPosition(v);return [r(v.x),r(v.y),r(v.z)]}
   const x=a.fed,t=x?.[4]
   if(t)q.fed={now:r(x[0]),attack:r(x[2]||0),wind:t.wind?r(t.wind-x[0]):0,since:t.swung?r(x[0]-t.swung):null,move:t.move,stun:r(Math.max(0,(t.stun||0)-x[0]))}
   q.feet=[at('foot1'),at('foot-1')]
   q.pose=['head','hand1','hand-1'].map(n=>{const v=at(n);return v&&[r(v[0]-o.x),r(v[1]-o.y),r(v[2]-o.z)]})
   actors.push(q)
  }
  for(const [e,a] of g.watchmen||[])add(e,a)
  for(const e of g.w.province.enemies||[])add(e,g.actorOf?.(e.id))
  for(const [id,a] of g.wild?.live||[]){const e=g.w.province.tracks?.[id];if(e)add(e,a.body)}
  log.frames.push({t:performance.now(),me:[r(me.x),r(me.y),r(me.z),r(me.yaw),r(me.pitch)],hp:g.p.hp,tool:g.p.tool,
   reload:g.p.reload?{k:g.p.reload.k,left:r(g.p.reload.end-g.w.time)}:null,loaded:g.p.loaded?.[g.p.tool],ammo:g.p.goods?.ammo,
   fb:g.feedback?{kind:g.feedback.kind,time:g.feedback.time,n:g.feedback.n}:null,felt:window.__felt?.length||0,actors})
 }
 const loop=()=>{try{sample()}catch(e){if(!log.fault)console.error('tape',e.stack);log.fault=e.message}requestAnimationFrame(loop)}
 addEventListener('load',()=>requestAnimationFrame(loop))
}

export async function record(v,out,film=true){
 mkdirSync(out,{recursive:true})
 const cdp=await v.page.context().newCDPSession(v.page),shots=[]
 cdp.on('Page.screencastFrame',f=>{
  shots.push({t:f.metadata.timestamp*1000,data:f.data})
  cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})
 })
 const origin=await v.page.evaluate(()=>performance.timeOrigin)
 if(film)await cdp.send('Page.startScreencast',{format:'jpeg',quality:72,maxWidth:960,maxHeight:540,everyNthFrame:1})
 await v.page.evaluate(()=>{const t=window.__tape;t.frames.length=t.events.length=t.sounds.length=0;t.on=true})
 return async()=>{
  const log=await v.page.evaluate(()=>{window.__tape.on=false;return {...window.__tape,felt:window.__felt}})
  if(film)await cdp.send('Page.stopScreencast');await cdp.detach()
  writeFileSync(out+'/tape.json',JSON.stringify(log))
  log.shots=shots;log.origin=origin;log.out=out
  return log
 }
}
// Every picture from just before a moment to just after it, on one sheet.
export function sheet(log,name,t,{before=60,after=330,cols=4,rows=5,width=480}={}){
 let list=log.shots.filter(s=>s.t-log.origin>=t-before&&s.t-log.origin<=t+after)
 const most=cols*rows
 if(list.length>most)list=Array.from({length:most},(_,i)=>list[Math.round(i*(list.length-1)/(most-1))])
 if(!list.length)return
 const tmp=log.out+'/.sheet';rmSync(tmp,{recursive:true,force:true});mkdirSync(tmp)
 list.forEach((s,i)=>writeFileSync(tmp+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(s.data,'base64')))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',tmp+'/%03d.jpg','-vf','scale='+width+':-1,tile='+cols+'x'+Math.ceil(list.length/cols),'-frames:v','1','-q:v','3',log.out+'/'+name+'.jpg'])
 rmSync(tmp,{recursive:true,force:true})
 return list.map(s=>Math.round(s.t-log.origin-t))
}
const d3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// The numbers behind the pictures.
export function judge(log,me){
 const F=log.frames,out={frames:F.length,pictures:log.shots.length,seconds:F.length?+((F.at(-1).t-F[0].t)/1000).toFixed(1):0,foes:{}}
 out.fps=+(F.length/Math.max(.1,out.seconds)).toFixed(0)
 for(let i=1;i<F.length;i++){
  const dt=(F[i].t-F[i-1].t)/1000
  for(const q of F[i].actors){
   const was=F[i-1].actors.find(o=>o.id===q.id);if(!was||q.hp<=0)continue
   const s=out.foes[q.id]??={step:0,snaps:0,worstSnap:0,slide:0,planted:0,seen:0}
   s.seen++
   const step=Math.hypot(q.x-was.x,q.z-was.z);s.step=Math.max(s.step,+step.toFixed(2))
   // A head or a hand that jumps further than any swing carries it in a frame.
   for(let k=0;k<3;k++)if(q.pose[k]&&was.pose[k]){const j=d3(q.pose[k],was.pose[k]);if(j>Math.max(.3,13*dt)){s.snaps++;s.worstSnap=Math.max(s.worstSnap,+j.toFixed(2))}}
   // The lower foot is the one with the weight on it. It should not travel.
   if(q.feet[0]&&q.feet[1]&&was.feet[0]&&was.feet[1]){
    const k=q.feet[0][1]<q.feet[1][1]?0:1
    if(Math.abs(q.feet[0][1]-q.feet[1][1])>.04&&was.feet[k][1]<=was.feet[1-k][1]){
     const moved=Math.hypot(q.feet[k][0]-was.feet[k][0],q.feet[k][2]-was.feet[k][2])
     s.planted++;s.slide+=moved/Math.max(.001,dt)
    }
   }
  }
 }
 for(const s of Object.values(out.foes))s.slide=+(s.slide/Math.max(1,s.planted)).toFixed(2)
 // Every blow and every ball: how it was shown to me, and how long after word came.
 out.events=log.events.filter(m=>!['report','swing','miss','arrow','stick','surface'].includes(m.kind)||m.kind==='report').map(m=>{
  const mine=m.id===me,i=F.findIndex(f=>f.t>=m.t),e={t:Math.round(m.t),kind:m.kind,mine,enemy:m.enemy,n:m.n,fatal:m.fatal||undefined}
  if(i<0)return e
  if(m.kind==='hurt'||m.kind==='crack'){
   const near=F.slice(Math.max(0,i-6),i+4).map(f=>f.actors.find(q=>q.id===m.enemy)).filter(Boolean)
   e.blade=near.length?Math.min(...near.map(q=>q.blade??9)):null
   const f=F[i],q=f.actors.find(q=>q.id===m.enemy)
   e.body=q?+Math.hypot(q.x-f.me[0],q.z-f.me[2]).toFixed(2):null
  }
  return e
 })
 return out
}
