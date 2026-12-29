import {places} from '../shared/places.js'
import {kinds} from '../shared/gazetteer.js'
import {sites,visited} from '../shared/sites.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const length=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m'
const names=['N','NE','E','SE','S','SW','W','NW']
// A brass glass for reading the lake. It draws the far shore in, thins the
// haze and writes the name of whatever stands on the bearing.
export function makeSpyglass(g){
 const canvas=document.createElement('canvas')
 canvas.id='spyglass';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');document.body.append(canvas)
 const q={on:false,k:0,power:1,yaw:0,pitch:0,target:null}
 const strong=()=>g.p?.keeps?.includes('glass')
 const usable=()=>!g.night?.on&&(g.mode==='play'&&g.walker&&!g.swim&&!g.haul||g.mode==='nav'&&g.p.ship?.active)
 function set(on){
  if(on&&!usable())return
  if(on===q.on)return
  q.on=on
  if(on){
   q.power=1
   if(g.mode==='nav'){q.yaw=g.helm?.view??g.p.ship.yaw;q.pitch=-.012}
  }
  g.sound?.play(on?'glass-open':'glass-shut',.7)
 }
 q.set=set
 // Held, it comes down when it is let go. A tap leaves it up until the next one.
 let since=0,tapped=false
 q.key=down=>{
  if(down){tapped=q.on;since=performance.now();set(!q.on)}
  else if(!tapped&&performance.now()-since>280)set(false)
 }
 q.reach=()=>(strong()?9:4.5)*q.power
 // Called by whichever camera is live, after it has chosen its own view.
 q.lens=(dt,fov)=>{
  if(q.on&&!usable())q.on=false
  q.k+=((q.on?1:0)-q.k)*(1-Math.exp(-dt*(q.on?9:14)))
  if(q.k<.004)q.k=0
  const far=2*Math.atan(Math.tan(fov*Math.PI/360)/q.reach())*180/Math.PI
  return fov+(far-fov)*q.k*q.k*(3-2*q.k)
 }
 q.zoom=d=>{q.power=clamp(q.power*(d>0?1.28:1/1.28),.55,2.2);g.sound?.play('page',.3)}
 // A stick steers it at the helm. Ashore it goes where you are looking.
 q.look=(x,y)=>{q.yaw+=x*q.turn();q.pitch=clamp(q.pitch-y*q.turn(),-.5,.5)}
 q.turn=()=>1-(1-1/q.reach()*1.35)*q.k
 // At the helm the lookout goes to the masthead, clear of your own canvas.
 q.aloft=(camera,x,y,z)=>{
  if(q.k<.02)return false
  camera.position.set(x,y,z);camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
  return true
 }
 addEventListener('pointermove',e=>{
  if(!q.on||g.mode!=='nav')return
  const s=.0021*q.turn()
  q.yaw+=e.movementX*s;q.pitch=clamp(q.pitch-e.movementY*s,-.5,.5)
 })
 addEventListener('wheel',e=>{
  if(!q.on)return
  q.power=clamp(q.power*Math.exp(-clamp(e.deltaY,-300,300)*.0016),.55,2.2)
  e.stopImmediatePropagation();e.preventDefault()
 },{capture:true,passive:false})
 function view(camera){
  const eye=camera.position,yaw=g.walker?g.walker.yaw:q.yaw,pitch=g.walker?g.walker.pitch:q.pitch
  const w=innerWidth,h=innerHeight,r=Math.min(w,h)*.455,f=h/2/Math.tan(camera.fov*Math.PI/360)
  const known=g.p.places||[],seen=g.p.sights||[],list=[]
  const add=(o,name,kind,rank,been,y=6)=>{
   const dx=o.x-eye.x,dz=o.z-eye.z,d=Math.hypot(dx,dz),off=wrap(Math.atan2(dx,-dz)-yaw)
   if(d<140||d>15000||Math.abs(off)>.6)return
   const x=Math.tan(off)*f
   if(Math.abs(x)>r*.93)return
   list.push({x,d,name,kind,been,rank,o,y:-(Math.atan2(y-eye.y,d)-pitch)*f})
  }
  for(const p of places)add(p,p.name,kinds[p.kind],p.weight,known.includes(p.id))
  for(const p of g.ports||[])add(p,p.name,'Port',3.5,true,12)
  for(const s of sites){
   const met=s.way?visited(g.p,s):(s.small?g.p.odd||[]:seen).includes(s.id)
   if(s.gone||s.secret&&!met||s.small&&Math.hypot(s.x-eye.x,s.z-eye.z)>1100)continue
   add(s,met?s.name:s.far||'Something strange',met?s.kind:'Unknown',s.small?2:5,met,s.y+(s.tall||(s.small?3:12)))
  }
  for(const p of g.players||[]){
   const s=p.id!==g.p.id&&(p.travel||p.ship?.active&&p.ship)
   if(s)add(s,p.name,'Friend',6,true,8)
  }
  // Nearer and greater things are written first. The rest wait their turn.
  list.sort((a,b)=>b.rank-b.d/3400-(a.rank-a.d/3400))
  return {list,w,h,r,f,yaw}
 }
 q.draw=camera=>{
  canvas.hidden=q.k<.05
  document.body.classList.toggle('scoped',!canvas.hidden)
  q.target=null
  if(canvas.hidden)return
  const dpr=Math.min(1.5,devicePixelRatio),{list,w,h,r,f,yaw}=view(camera)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  const c=canvas.getContext('2d'),a=clamp(q.k*1.6-.35,0,1)
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.globalAlpha=a
  const R=r+(1-a)*h*.5
  // The tube, then the brass, then the soft edge of the glass itself.
  c.fillStyle='#050302';c.beginPath();c.rect(0,0,w,h);c.moveTo(w/2+R,h/2);c.arc(w/2,h/2,R,0,2*Math.PI);c.fill('evenodd')
  for(const [o,t,col] of [[7,16,'#3a2411'],[4,9,'#9a6a2c'],[2.4,3.2,'#f3cd86'],[12,2.4,'#6b4419'],[15,1.4,'#d9a95c']]){
   c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.arc(w/2,h/2,R+o,0,7);c.stroke()
  }
  const edge=c.createRadialGradient(w/2,h/2,R*.7,w/2,h/2,R)
  edge.addColorStop(0,'#0a0d0c00');edge.addColorStop(.8,'#0a0d0c44');edge.addColorStop(1,'#050504e6')
  c.fillStyle=edge;c.beginPath();c.arc(w/2,h/2,R,0,7);c.fill()
  c.save();c.beginPath();c.arc(w/2,h/2,R-3,0,7);c.clip();c.translate(w/2,h/2)
  const text=(s,x,y,col,font,align='center')=>{
   c.font=font;c.textAlign=align;c.lineJoin='round';c.lineWidth=3.6;c.strokeStyle='#04100fd9';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
  }
  // A bearing scale lies along the bottom of the glass.
  c.strokeStyle='#ffe3b0c0';c.lineWidth=1.2;c.beginPath()
  const base=R*.7,step=f>3200?Math.PI/360:Math.PI/180,from=Math.ceil((yaw-.3)/step)
  for(let i=from;i*step<yaw+.3;i++){
   const x=Math.tan(i*step-yaw)*f
   if(Math.abs(x)>R*.7)continue
   const deg=((Math.round(i*step*180/Math.PI*2)/2)%360+360)%360,big=deg%5===0
   c.moveTo(x,base);c.lineTo(x,base-(big?11:5))
   if(big)text(deg%45===0?names[deg/45]:deg+'°',x,base+17,'#ffe3b0','500 15px "Barlow Condensed"')
  }
  c.stroke()
  c.strokeStyle='#ffe9c266';c.lineWidth=1;c.beginPath();c.moveTo(-13,0);c.lineTo(-4,0);c.moveTo(4,0);c.lineTo(13,0);c.moveTo(0,-13);c.lineTo(0,-4);c.moveTo(0,4);c.lineTo(0,13);c.stroke()
  const rows=[]
  let n=0
  for(const o of list){
   if(n>=8)break
   const font=(o.kind==='Unknown'?'italic ':'')+'17px Lora, Georgia, serif'
   c.font=font
   const half=c.measureText(o.name).width/2+8,top=Math.max(-R*.72,Math.min(-R*.14,o.y-R*.2))
   let y=top
   while(rows.some(k=>Math.abs(k.y-y)<37&&Math.abs(k.x-o.x)<k.half+half)&&y>-R*.86)y-=13
   if(y<=-R*.86||Math.hypot(Math.abs(o.x)+half*.8,y)>R*.97)continue
   rows.push({x:o.x,y,half});n++
   const col=o.kind==='Unknown'?'#ffb27a':o.kind==='Friend'?'#9df5e5':o.been?'#fff1cf':'#d6cdb4'
   c.strokeStyle=col+'77';c.lineWidth=1;c.beginPath();c.moveTo(o.x,y+19);c.lineTo(o.x,Math.max(y+22,o.y-5));c.stroke()
   text(o.name,o.x,y,col,font)
   text(o.kind+' · '+length(o.d),o.x,y+15,'#d9c79c','500 13px "Barlow Condensed"')
   if(Math.abs(o.x)<R*.13&&(!q.target||Math.abs(o.x)<Math.abs(q.target.x)))q.target=o
  }
  if(q.target)text('E  mark '+(q.target.kind==='Unknown'?'this bearing':q.target.name),0,R*.88,'#ffd98f','500 16px "Barlow Condensed"')
  c.restore();c.globalAlpha=1
 }
 q.mark=()=>{
  if(!q.on||!q.target)return false
  const {o,name}=q.target
  g.lakePin={x:o.x,z:o.z,name}
  g.sound?.play('page',.8)
  return name
 }
 return q
}
