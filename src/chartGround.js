import {margin} from './chartMargin.js'
import {clamp,tau} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {roadLines} from '../shared/roads.js'

// The compass and the sheet share exactly the same survey and pen strokes.
export function* traceGround(chart){
 const land_=(chart.source||chart).country
 const paths=[],ponds=[],brooks=[]
 for(const ring of chart.coast){
  const path=new Path2D()
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let i=0;i<ring.length;i++){
   if(i&&!(i%2048))yield
   const [x,z]=ring[i]
   x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
   path.lineTo(x,z)
  }
  path.closePath()
  paths.push({path,x0,x1,z0,z1})
  if(!(paths.length%16))yield
 }
 yield
 const roads=roadLines.flatMap(r=>{
  if(!r.wide)return [[r.number,r[2],r[3]]]
  const [a,b]=r.wide,p=r[3]
  return [[0,r[2],p.slice(0,a*2+2)],[r.number,4.9,p.slice(a*2,b*2+2)],[0,r[2],p.slice(b*2)]]
 }).map(([number,wide,path])=>{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let i=0;i<path.length;i+=2){const x=path[i],z=path[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  return {number,wide,path,x0,x1,z0,z1}
 })
 roads.sort((a,b)=>(a.number?1:0)-(b.number?1:0))
 yield
 for(const w of land_?.waters||[]){
  if(w.gone)continue
  const path=new Path2D()
  for(const p of w.rings){path.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1]);path.closePath()}
  ponds.push({path,x0:w.box[0],z0:w.box[1],x1:w.box[2],z1:w.box[3],size:Math.sqrt(w.area),name:w.name,kind:w.kind,w})
  if(!(ponds.length%16))yield
 }
 for(const q of land_?.streams||[]){
  const path=new Path2D(),p=q.points
  path.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1])
  brooks.push({path,x0:q.box[0],z0:q.box[1],x1:q.box[2],z1:q.box[3],half:q.half,name:q.name,points:p})
  if(!(brooks.length%32))yield
 }
 // Ponds, rivers and brooks behind the shore.
 function inland(c,scale,a,b,ratio,mini){
  const seen=q=>q.x0<b.x&&q.x1>a.x&&q.z0<b.z&&q.z1>a.z
  c.save();c.setTransform(ratio,0,0,ratio,0,0);c.scale(scale,scale);c.translate(-a.x,-a.z);c.lineJoin=c.lineCap='round'
  if(scale>.022){
   const fine=scale>.09
   for(const q of brooks){
    if(!seen(q)||!fine&&q.half<1.6)continue
    c.lineWidth=Math.max(q.half*2,(q.half>2?1.7:1.1)/scale);c.strokeStyle=mini?'#23505a':q.half>1.6?'#2c5c68':'#33616bb0';c.stroke(q.path)
   }
  }
  for(const q of ponds){
   if(q.size*scale<1.1||!seen(q))continue
   c.fillStyle='#1d4a57';c.fill(q.path,'evenodd')
   if(q.size*scale>5||mini){c.lineWidth=1.1/scale;c.strokeStyle='#cfd8b88c';c.stroke(q.path)}
  }
  c.restore()
 }
 function draw(ctx,w,h,va,vb,scale,ratio,lay){
  const fx=x=>(x-va.x)*scale,fz=z=>(z-va.z)*scale,isMini=!lay
  if(isMini){ctx.fillStyle='#514c3d';ctx.fillRect(0,0,w,h)}
  else{ctx.fillStyle='#424a32';ctx.fillRect(0,0,w,h);lay(ctx,'dry',fx,fz)}
  ctx.save();ctx.scale(scale,scale);ctx.translate(-va.x,-va.z)
  const field=new Path2D()
  for(const p of paths)if(p.x0<vb.x&&p.x1>va.x&&p.z0<vb.z&&p.z1>va.z)field.addPath(p.path)
  if(!isMini){ctx.lineJoin='round';for(const [weight,col]of [[15,'#0a14101c'],[8,'#0a141030'],[4,'#0a141060']]){ctx.lineWidth=weight/scale;ctx.strokeStyle=col;ctx.stroke(field)}}
  const wash=ctx.createLinearGradient(0,va.z,0,vb.z)
  wash.addColorStop(0,'#1c4851');wash.addColorStop(.5,'#10313e');wash.addColorStop(1,'#194654')
  ctx.fillStyle=wash;ctx.fill(field,'evenodd')
  ctx.clip(field,'evenodd');ctx.lineJoin='round'
  if(!isMini&&chart.sounding){
   ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);lay(ctx,'wet',fx,fz);ctx.restore()
  }
  for(const [weight,col] of isMini?[[26,'#68a6a318'],[12,'#75b7ad20'],[4,'#afd4bb38'],[1.5,'#c2ceacba']]:[[22,'#a8e0d012'],[11,'#b4e6d61c'],[4.5,'#d2f0dc30'],[1.3,'#f1e7c4d0']]){
   ctx.lineWidth=weight/scale;ctx.strokeStyle=col;ctx.stroke(field)
  }
  ctx.restore()
  if(land_)inland(ctx,scale,va,vb,ratio,isMini)
  // Pack trails are dashed. Wagon routes carry two fine shoulders.
  ctx.save();ctx.lineJoin=ctx.lineCap='round'
  for(const r of roads){
   if(r.wide<3&&scale<.12||r.x1<va.x||r.x0>vb.x||r.z1<va.z||r.z0>vb.z)continue
   ctx.beginPath()
   for(let i=0;i<r.path.length;i+=2)ctx.lineTo(fx(r.path[i]),fz(r.path[i+1]))
   ctx.setLineDash(r.wide<3?[3,4]:[])
   ctx.strokeStyle='#20150699';ctx.lineWidth=r.wide<3?2:r.number?4.7:r.wide===3.6?2.4:3.4;ctx.stroke()
   ctx.strokeStyle=r.wide<3?'#d8c6a4':r.number?'#ffdb8e':'#efbf83';ctx.lineWidth=r.wide<3?1:r.number?2.45:r.wide===3.6?1.05:1.55;ctx.stroke()
  }
  ctx.restore()
  margin(ctx,w,h,fx,fz,scale)
  if(!isMini&&scale>.24)for(const port of chart.ports)if(!port.own&&port.landX!=null&&fx(port.landX)>-260*scale&&fx(port.landX)<w+260*scale&&fz(port.landZ)>-260*scale&&fz(port.landZ)<h+260*scale)streets(ctx,district(chart.source||chart,port),fx,fz,scale)
 }
 return {draw,ponds,brooks,roads}
}
// A town from straight above, once one is close enough to walk about in it:
// quays, piers, and every roof with the sun on its north-west side.
const roofs={inn:'#a4472f',hall:'#4f6d74',shop:'#7b6a86',warehouse:'#8a7658',barracks:'#6d6a5c',outskirts:'#8d5f41',house:'#96583a'}
function streets(c,d,sx,sz,scale){
 const at=(x,z)=>{const p=d.world(x,z);return [sx(p.x),sz(p.z)]}
 const box=(o,u0,v0,u1,v1,fill,edge)=>{
  const a=o.a||0,s=Math.sin(a),k=Math.cos(a);c.beginPath()
  for(const [u,v] of [[u0,v0],[u1,v0],[u1,v1],[u0,v1]])c.lineTo(...at(o.x+u*k+v*s,o.z-u*s+v*k))
  c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.stroke()}
 }
 const ring=(x,z,r,fill,edge)=>{c.beginPath();c.arc(...at(x,z),Math.max(1,r*scale),0,tau);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.stroke()}}
 c.save();c.lineWidth=clamp(scale*.5,.6,1.6);c.lineJoin='round'
 for(const q of d.decks)if(!['slip','knee'].includes(q.type))box({...q,x:q.x,z:(q.front+q.back)/2||q.z},-q.w/2,-(q.front-q.back)/2||-q.d/2,q.w/2,(q.front-q.back)/2||q.d/2,/pier|jetty/.test(q.type)?'#8b6b48':'#b3a78d','#2a211799')
 if(d.square?.green)ring(d.square.centre,d.square.z,d.square.radius,'#879354','#675633')
 for(const l of d.lots){
  if(l.great){
   for(const [x,z,r] of l.great.towers||[])ring(l.x+x,l.z+z,r*1.15,'#56707a','#1c1712')
   box(l,-l.w/2,-l.d/2,l.w/2,l.d/2,'#c5b792','#1c1712');box(l,-l.w/2+1.4,-l.d/2+1.4,l.w/2-1.4,0,'#6f8a92');box(l,-l.w/2+1.4,0,l.w/2-1.4,l.d/2-1.4,'#4c666f')
   for(const [x,z,r] of l.great.towers||[])ring(l.x+x,l.z+z,r*.8,'#7c97a0','#1c1712')
  }else if(l.type==='house'){
   const tone=roofs[l.use]||roofs.house,long=l.w>=l.d
   box(l,-l.w/2,-l.d/2,l.w/2,l.d/2,tone,'#1c1712')
   // The slope that looks away from the light.
   c.globalAlpha=.3;if(long)box(l,-l.w/2,0,l.w/2,l.d/2,'#0c0a08');else box(l,0,-l.d/2,l.w/2,l.d/2,'#0c0a08');c.globalAlpha=1
  }else if(l.type==='tower'||l.type==='well'||l.type==='monument')ring(l.x,l.z,l.type==='tower'?(l.w||5)/2:l.type==='well'?1.3:1.7,l.type==='tower'?'#7b8a8c':'#d8c79c','#1c1712')
  else if(l.type==='gate')for(const f of [-1,1])box(l,f*l.opening/2,-l.d/2,f*l.w/2,l.d/2,'#a89c80','#1c1712')
  else if(l.type==='wall')box(l,-l.w/2,-l.d/2,l.w/2,l.d/2,'#a89c80','#1c1712')
  else if(l.type==='stall'||l.type==='cart')box(l,-1.6,-1.1,1.6,1.1,'#c9a24f','#1c171288')
  else if(l.type==='planter')box(l,-(l.w||2)/2,-(l.d||2)/2,(l.w||2)/2,(l.d||2)/2,'#6f8a4c')
 }
 c.restore()
}
