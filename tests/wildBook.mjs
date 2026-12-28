// With the real province mounted, use the camera as a hide. Keep the
// wildlife clock at night for nocturnal animals and expose them by daylight.
import {readFileSync,writeFileSync} from 'node:fs'
import {creatures,roam,awake,habitat} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
import {outing,onWing,outingTime} from '../src/wildfowl.js'
const {hypot,cos,sin,abs,PI,max}=Math
const height={moose:1.08,bear:.55,deer:.83,fox:.27,wolf:.5,skunk:.19,beaver:.07,loon:.17,heron:.78,eagle:0,otter:.13,turtle:.115,hare:.23,raccoon:.22,porcupine:.23,sheep:.5}
export function frames(c,all){
 const out=[]
 for(const kind of (process.env.ONLY?process.env.ONLY.split(','):Object.keys(creatures))){
  const list=all.filter(h=>h.kind===kind&&(kind!=='sheep'||h.local)&&(kind!=='moose'||h.n===1))
  let shot
  for(const h of list.slice(+(process.env.SKIP||0),100)){
   const night=!awake(kind,false),eagle=kind==='eagle',o=eagle&&outing(c,h)
   for(let t=night?1760:485;t<(night?2000:770);t+=2){
    let q=roam(c,h,0,t)
    if(!habitat(c,h,q.x,q.z))continue
    if(eagle){
     const on=o&&onWing(o,outingTime(h,t))
     if(!on||!onWing(o,outingTime(h,t+2)))continue
     q={x:on.p[0],y:on.p[1],z:on.p[2],yaw:Math.atan2(on.v[0],-on.v[2])}
    }else if(!q.speed||!roam(c,h,0,t+2).speed)continue
    const y=eagle?q.y:height[kind]+(['beaver','otter','loon'].includes(kind)?0:c.height(q.x,q.z))
    if(!eagle&&nearbyGrove(c.source,q.x,q.z,2).some(o=>o.type==='tree'||o.type==='rock'))continue
    let best
    for(const f of [-1,1])for(const angle of [1.27,1.57,1.03,1.8]){
     const a=q.yaw+angle*f,dx=sin(a),dz=-cos(a)
     let cost=abs(1.27-angle)
     if(!eagle)for(let j=1;j<h.n;j++){
      const b=roam(c,h,j,t),u=b.x-q.x,v=b.z-q.z
      if(dx*u+dz*v>0&&abs(u*dz-v*dx)<1.2)cost+=6
     }
     for(let i=2;i<=40;i+=2){
      const X=q.x+dx*i,Z=q.z+dz*i
      if(c.height(X,Z)>y+.06+i*.023)cost+=2
      if(!eagle&&nearbyGrove(c.source,X,Z,1.6).some(o=>o.type==='tree'||o.type==='rock'))cost+=2
     }
     if(!best||cost<best.cost)best={cost,dx,dz}
    }
    if(!shot||best.cost<shot.cost)shot={...best,h,kind,night,time:t,y,x:q.x,z:q.z,aim:height[kind]+({otter:.34,beaver:.2}[kind]||0),far:({moose:3.6,deer:3,bear:2.8,heron:2.3,eagle:2.9,sheep:2.2,wolf:2.4,fox:1.7,otter:1.6,loon:1.58})[kind]||1.23}
    break
   }
   if(shot&&shot.cost<1)break
  }
  if(!shot)throw Error('No walk for '+kind)
  out.push(shot)
 }
 return out
}
export async function shoot(page,shots,out){
 await page.evaluate(()=>{
  const update=g.wild.update
  window.wildView=(s,d)=>{
   g.clock+=1;g.options.fov=d===40?27:54
   const q=g.walker={x:s.x+s.dx*d,z:s.z+s.dz*d,y:s.y+.34-1.67,yaw:0,pitch:0,steps:0,lift:0}
   window.wildStep=dt=>{
    const t=[...g.wild.live.values()].find(v=>v.h.id===s.h.id&&v.k===0),a=t?.at
    const {x,z}=a||s,y=a?a.y+s.aim:s.y
    const offset=d<30?Math.max(.47,d*.265):3.6
    q.x=x+s.dx*d;q.z=z+s.dz*d
    q.y=Math.max(y+offset,.37,chart.height(q.x,q.z)+.28)-1.67
    q.yaw=Math.atan2(x-q.x,q.z-z);q.pitch=Math.atan2(y-q.y-1.67,d)
    g.clock+=dt;w.time+=dt
    env.onFoot(dt,q)
    return {d:a?.d,v:a?.speed,visible:t?.body.group.visible,ready:t?.body.mesh?.visible}
   }
   w.time=610
   g.wild.update=(dt,camera)=>{
    const time=w.time,player=g.walker,players=g.players,ship=g.p.ship
    g.walker=null;g.players=[];g.p.ship=null;w.time=s.time+time-610
    try{update(dt,camera)}finally{w.time=time;g.walker=player;g.players=players;g.p.ship=ship}
   }
  }
 })
 for(const s of shots){
  for(const d of [s.far,40]){
   await page.evaluate(async([s,d])=>{
    wildView(s,d)
    for(let i=0;i<105;i++){
     wildStep(i<85?.001:.017)
     if(i%6===0)await new Promise(r=>setTimeout(r,12))
    }
   },[s,d])
   for(const frame of d===40?['40m']:['near','stride']){
    const info=await page.evaluate(async n=>{let a;for(let i=0;i<n;i++)a=wildStep(1/60);return a},frame==='stride'?20:2)
    console.log(s.kind,frame,JSON.stringify(info))
    if(!info.visible||info.ready===false)throw Error(s.kind+' not visible')
    await page.screenshot({path:out+'/'+s.kind+'-'+frame+'.jpg',type:'jpeg',quality:94})
   }
  }
 }
}

export async function sheet(page,out){
 const rows=[]
 for(const [k,c] of Object.entries(creatures)){
  const row={name:c.name}
  for(const pose of ['near','stride','40m'])row[pose]='data:image/jpeg;base64,'+readFileSync(out+'/'+k+'-'+pose+'.jpg').toString('base64')
  rows.push(row)
 }
 const data=await page.evaluate(async rows=>{
  const c=document.createElement('canvas'),w=534,h=317
  c.width=(w*3+32)*2;c.height=(h+55)*8
  const g=c.getContext('2d')
  g.fillStyle='#111918';g.fillRect(0,0,c.width,c.height)
  for(const [i,row] of rows.entries()){
   let x=16+(w*3+32)*Math.floor(i/8),y=42+i%8*(h+55)
   g.font='bold 25px sans-serif';g.fillStyle='#e9daba';g.fillText(row.name,x,y-10)
   for(const [j,k] of ['near','stride','40m'].entries()){
    const pic=new Image();pic.src=row[k];await pic.decode()
    g.drawImage(pic,x,y,w-3,h)
    g.fillStyle='#b1c5c1';g.font='19px sans-serif'
    if(j)g.fillText(j===1?'In motion':'40 m · 27° lens',x,y-10)
    x+=w
   }
  }
  return c.toDataURL('image/jpeg',.94)
 },rows)
 writeFileSync(out+'/all.jpg',Buffer.from(data.split(',')[1],'base64'))
}
