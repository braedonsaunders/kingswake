import {chartAim} from './waypoint.js'
import {races,raceById} from '../shared/races.js'
import {awake,eras} from '../shared/echoes.js'
import {clamp,range,nearest,plot,draught,hulls,channel,tau,pi,windAt,apparentWind,specs,ammo} from '../shared/navy.js'
import {plans} from '../shared/rules.js'
import {places} from '../shared/gazetteer.js'
import {sites as wonders} from '../shared/sites.js'
import {mates,whereabouts} from '../shared/crewmates.js'
import {chartTiles,bands,ink} from './chartTiles.js'
import {whereBarge} from '../shared/barges.js'
import {reach} from '../shared/holds.js'
import {harbours} from '../shared/harbours.js'

// A place with a wonder of the same name standing on it is written once.
const bare=s=>s.replace(/^The /,''),twins=new Map(places.flatMap(p=>{const s=wonders.find(s=>!s.small&&bare(s.name)===bare(p.name));return s?[[p.id,s.id]]:[]}))
export const distanceLabel=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'
export const degrees=b=>String((Math.round(b*180/pi)+720)%360).padStart(3,'0')+'°'
// Keep the hydrographic reading separate from the survey used for collision.
const barge={}
export function depthAt(chart,q){
 const d=chart.sounding?.(q.x,q.z)
 return Number.isFinite(d)?Math.max(0,d):Math.max(0,-chart.height(q.x,q.z))
}
// An inland worksite belongs on the chart at its true position. The course
// itself runs to nearby open water with room to turn and drop anchor.
export function approach(chart,site,s){
 const possible=[]
 let reach=24000
 for(let i=0;i<72;i++){
  const a=i*tau/72,dx=Math.sin(a),dz=Math.cos(a)
  for(let d=8;d<reach;d+=d<650?7:Math.min(90,d*.012)){
   const x=site.x+d*dx,z=site.z+dz*d
   if(chart.fast&&chart.fast(x,z)>-2||chart.height(x,z)>-4.85||!chart.water(x,z))continue
   const q={x,z,d}
   possible.push(q)
   reach=Math.min(reach,d+420)
   break
  }
 }
 const score=q=>q.d+range(q,s)*.045
 possible.sort((a,b)=>score(a)-score(b))
 const tried=[]
 for(const q of possible){
  if(tried.some(p=>range(p,q)<85))continue
  const route=plot(chart,s,q)
  if(route.length&&route.length<=48){
   // The survey clearance can deliberately understate a shallow bay.
   // Walk down the final approach until 32 m short of the actual beach.
   const at=d=>({x:q.x+(site.x-q.x)*d/q.d,z:q.z+(site.z-q.z)*d/q.d})
   const need=draught(hulls[s.hull]||hulls.swift)
   let wet=0
   for(let i=2;i<Math.min(240,q.d+32);i+=2){
    const p=at(i)
    if(!chart.water(p.x,p.z)||chart.height(p.x,p.z)>-need)break
    wet=i
   }
   const berth=at(Math.max(0,wet-32))
   if(range(q,berth)>2&&route.length<48&&channel(chart,q,berth,need))route.push(berth)
   return {point:{...route.at(-1),site,name:plans[site.kind]?.name||'Outpost'},route}
  }
  tried.push(q)
  if(tried.length>=3)break
 }
 return null
}
export function mapTools(chart){
 const {minX,maxX,minZ,maxZ}=chart.bounds
 const contacts=[]
 const land_=(chart.source||chart).country
 const tiles=chartTiles(chart),memo=new Map(),berths=new Map()
 let paths,ponds=[],brooks=[],names=[],cache,labels=[],sites=[],piers=[],clock=0,ease=1,beat=0,flock=0
 function survey(){
  if(paths)return
  const start=performance.now()
  paths=chart.coast.map(ring=>{
   const path=new Path2D()
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
   for(const [x,z] of ring){
    x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
    path.lineTo(x,z)
   }
   path.closePath()
   return {path,x0,x1,z0,z1}
  })
  if(!land_)return
  ponds=land_.waters.filter(w=>!w.gone).map(w=>{
   const path=new Path2D()
   for(const p of w.rings){path.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1]);path.closePath()}
   return {path,x0:w.box[0],z0:w.box[1],x1:w.box[2],z1:w.box[3],size:Math.sqrt(w.area),name:w.name,kind:w.kind,w}
  })
  brooks=land_.streams.map(q=>{
   const path=new Path2D(),p=q.points
   path.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1])
   return {path,x0:q.box[0],z0:q.box[1],x1:q.box[2],z1:q.box[3],half:q.half,name:q.name,points:p}
  })
  // One label for each named water: the largest piece, or the middle of the
  // longest run of a creek. Nothing smaller than its own name is worth it.
  const best=new Map()
  for(const q of ponds)if(q.name){const k=q.name+Math.round(q.x0/9000);if(!(best.get(k)?.size>q.size))best.set(k,{name:q.name,size:q.size,...middle(q.w)})}
  for(const q of brooks)if(q.name){const k=q.name,l=Math.hypot(q.x1-q.x0,q.z1-q.z0),n=q.points.length>>2;if(!(best.get(k)?.size>l*.3))best.set(k,{name:q.name,size:l*.3,x:q.points[2*n],z:q.points[2*n+1],creek:true})}
  names=[...best.values()].filter(q=>!places.some(p=>p.name===q.name&&Math.hypot(p.x-q.x,p.z-q.z)<Math.max(4000,q.size*1.5))).sort((a,b)=>b.size-a.size)
  performance.measure('ship.chart',{start})
 }
 // A point well inside the water, to hang its name on.
 function middle(w){
  const p=w.rings[0],[x0,z0,x1,z1]=w.box
  let best=null,room=-1
  for(let i=1;i<12;i++)for(let j=1;j<8;j++){
   const x=x0+(x1-x0)*i/12,z=z0+(z1-z0)*j/8
   let inside=false,d=Infinity
   for(let a=p.length-2,b=0;b<p.length;a=b,b+=2){
    if((p[a+1]>z)!==(p[b+1]>z)&&x<p[a]+(p[b]-p[a])*(z-p[a+1])/(p[b+1]-p[a+1]))inside=!inside
    d=Math.min(d,(p[b]-x)**2+(p[b+1]-z)**2)
   }
   if(inside&&d>room){room=d;best={x,z}}
  }
  return best||{x:p[0],z:p[1]}
 }
 // Drawn up while nobody is waiting for it.
 const idle=window.requestIdleCallback
 if(idle){const go=()=>{if(!paths)survey();else if(tiles.warm(4))return;idle(go)};idle(go)}
 const map={x:(minX+maxX)/2,z:(minZ+maxZ)/2,zoom:1}
 const dial={x:0,z:0,zoom:1}
 const point=(view,x,y)=>({x:view.x+(x-view.width/2)/view.scale,z:view.z+(y-view.height/2)/view.scale})
 // Ponds, rivers and brooks behind the shore.
 function inland(c,view,a,b,ratio,mini){
  const scale=view.scale,seen=q=>q.x0<b.x&&q.x1>a.x&&q.z0<b.z&&q.z1>a.z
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
 // The race courses, dotted in as they were laid.
 function buoyed(c,view,width,height,sx,sz,text){
  if(view.zoom<2.2)return
  for(const r of races){
   const [x,z]=r.gates[0],X=sx(x),Y=sz(z);if(X<-200||X>width+200||Y<-200||Y>height+200)continue
   c.save();c.strokeStyle='#ffb79a';c.globalAlpha=.75;c.lineWidth=1.5;c.setLineDash([2,5]);c.lineCap='round';c.beginPath();for(const q of r.way)c.lineTo(sx(q[0]),sz(q[1]));if(r.loop)c.closePath();c.stroke();c.restore()
   c.save();c.translate(X,Y);c.strokeStyle='#1b1108';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-15);c.stroke();for(let i=0;i<6;i++){c.fillStyle=(i+(i/3|0))%2?'#1b1108':'#fff3dc';c.fillRect(1+(i%3)*4,-15+(i/3|0)*4,4,4)}c.restore()
   if(view.zoom>4)text(r.name,X,Y+14,'#ffcbb3','600 14px "Barlow Condensed"')
  }
 }
 // A name keeps the place it was given for as long as it fits there, and comes
 // and goes softly. o: x z of the thing, half width w, height h, the spots it may
 // hang from, and how to write it.
 function hang(key,o,fits){
  let m=memo.get(key)
  let n=-1;const old=m?.seen===beat-1&&m.k>.02?m.slot:-1
  if(old>=0&&old<o.spots.length&&fits(...o.at(o.spots[old])))n=old
  else n=o.spots.findIndex(q=>fits(...o.at(q)))
  if(n<0)return null
  const [x,y]=o.at(o.spots[n]),dx=x-o.X,dy=y-o.Y
  if(!m)memo.set(key,m={k:0,dx,dy})
  if(m.k<.02){m.dx=dx;m.dy=dy}
  m.slot=n;m.seen=beat;m.k+=(1-m.k)*ease;m.dx+=(dx-m.dx)*ease;m.dy+=(dy-m.dy)*ease;m.o=o
  return {x,y,m}
 }
 // Everything that has been hung, and whatever is on its way out.
 function write(c,sx,sz,width,height){
  for(const [key,m]of memo){
   if(m.seen!==beat){m.k-=m.k*ease+.004;if(m.k<.02){memo.delete(key);continue}}
   const x=sx(m.o.x)+m.dx,y=sz(m.o.z)+m.dy
   if(x<-90||x>width+90||y<-30||y>height+30){memo.delete(key);continue}
   m.o.write(x,y,m.k)
  }
  c.globalAlpha=1;c.letterSpacing='0px'
 }
 const first=list=>{const kept=[],rest=[];for(const q of list)(memo.get(q[0])?.seen===beat-1?kept:rest).push(q);return kept.concat(rest)}
 // The lakes and creeks inland, each once there is room to write it.
 function waters(c,view,width,height,sx,sz,text,room,rects){
  let all=0
  for(const [key,q]of first(names.filter(q=>q.size*view.scale>=(q.creek?34:15)).map(q=>['w.'+q.name+q.x,q]))){
   const X=sx(q.x),Y=sz(q.z)
   if(X<20||X>width-20||Y<20||Y>height-20)continue
   const big=q.size*view.scale>90,size=big?16:13.5,font='italic '+size+'px Lora, Georgia, serif'
   c.font=font;const w=c.measureText(q.name).width/2+2
   const at=hang(key,{x:q.x,z:q.z,X,Y,spots:[4,18,-10],at:d=>[X,Y+d],write:(x,y,k)=>{c.globalAlpha=k;text(q.name,x,y,'#a8cfd2',font)}},(x,y)=>room(x,y,w,size*.55))
   if(at){rects.push({x:at.x,y:at.y,w,water:q});if(++all>90)break}
  }
 }
 // Real names, where they really are. Waters lean and land stands upright, as
 // on any lake chart. The great bays show first and the coves as you close in.
 function name(c,view,width,height,sx,sz,rects,game,text,edge=0,brow=0){
  const p=game.p
  const all=game.reveal&&{includes:()=>true},known=all||p?.places||[],seen=all||p?.sights||[]
  buoyed(c,view,width,height,sx,sz,text)
  const room=(x,y,w,h=9)=>!rects.some(r=>Math.abs(r.y-y)<h+8&&Math.abs(r.x-x)<r.w+w+5)
  const dense=view.scale*1000
  for(const s of wonders){
   if(s.small){
    // A small ring where something odd was. No name until the chart is close.
    if(view.zoom<2.4||!(all||p?.odd)?.includes(s.id))continue
    const x=sx(s.x),y=sz(s.z);if(x<10||x>width-10||y<24||y>height-10)continue
    c.save();c.fillStyle='#f3d79a';c.strokeStyle='#1b1108';c.lineWidth=1.2;c.beginPath();c.arc(x,y,3.4,0,7);c.fill();c.stroke();c.restore()
    continue
   }
   if(!seen.includes(s.id))continue
   const x=sx(s.x),y=sz(s.z)
   if(x<10||x>width-10||y<24||y>height-10)continue
   c.save();c.translate(x,y)
   c.fillStyle='#ffd98f';c.strokeStyle='#1b1108';c.lineWidth=1.4;c.beginPath()
   for(let i=0;i<16;i++){const r=i%2?3.1:i%4?6:9.5,a=i*pi/8;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}
   c.closePath();c.fill();c.stroke();c.restore()
   if(view.zoom>1.6||s.big){
    const font='600 16px "Barlow Condensed"';c.font=font;const w=c.measureText(s.name).width/2
    const at=hang('s.'+s.id,{x:s.x,z:s.z,X:x,Y:y,spots:[24,-15],at:d=>[x,y+d],write:(x,y,k)=>{c.globalAlpha=k;text(s.name,x,y,'#ffe0a3',font)}},(x,y)=>room(x,y,w))
    if(at)rects.push({x,y:at.y,w,wonder:s})
   }
  }
  // A split stone, in the colour of its time, for everything that has been heard.
  if(view.zoom>1.2)for(const e of awake){
   const met=(all||p?.echoes)?.includes(e.id);if(!met&&!p?.heard?.includes('~'+e.id))continue
   const x=sx(e.sx),y=sz(e.sz);if(x<10||x>width-10||y<24||y>height-10)continue
   c.save();c.translate(x,y);c.lineWidth=1.2;c.strokeStyle='#150f08';c.fillStyle='#'+eras[e.era].tint.toString(16).padStart(6,'0')
   if(!met)c.globalAlpha=.62
   for(const f of [-1,1]){c.beginPath();c.moveTo(f*.9,-6.5);c.lineTo(f*3.4,-5);c.lineTo(f*4.6,4.4);c.lineTo(f*1.5,5.6);c.closePath();c.fill();c.stroke()}
   c.restore();rects.push({x,y,w:5,echo:e})
   if(met&&view.zoom>5){const font='500 14px "Barlow Condensed"';c.font=font;const w=c.measureText(e.name).width/2,at=hang('e.'+e.id,{x:e.sx,z:e.sz,X:x,Y:y,spots:[20,-12],at:d=>[x,y+d],write:(x,y,k)=>{c.globalAlpha=k;text(e.name,x,y,'#cfe8df',font)}},(x,y)=>room(x,y,w));if(at)rects.push({x,y:at.y,w,echo:e})}
  }
  for(const rank of [3,2,1]){
   // As many names as there is room for, and never one on top of another.
   if(dense<[0,52,17,0][rank]){if(rank===1)waters(c,view,width,height,sx,sz,text,room,rects);break}
   if(rank===1)waters(c,view,width,height,sx,sz,text,room,rects)
   for(const [key,q]of first(places.filter(q=>q.weight===rank&&!(twins.has(q.id)&&seen.includes(twins.get(q.id)))).map(q=>['p.'+q.id,q]))){
    const X=sx(q.x),Y=sz(q.z)
    if(X<edge+20||X>width-20||Y<brow+20||Y>height-20)continue
    const wet=!['isle','cape','cliff','falls','rock','beach'].includes(q.kind),big=rank===3
    const label=big&&wet?q.name.toUpperCase():q.name,size=big?Math.min(21,14+dense*.12):rank===2?15:14
    const font=(wet?'italic ':'')+size+'px Lora, Georgia, serif',gap=big&&wet?'3px':'0px'
    c.font=font;c.letterSpacing=gap;const w=c.measureText(label).width/2+2
    c.letterSpacing='0px'
    const been=known.includes(q.id)
    const at=hang(key,{x:q.x,z:q.z,X,Y,
     spots:big&&wet?[[0,4],[0,20],[0,-14],[0,36],[0,-30],[-w*.7,4],[w*.7,4],[-w*.7,22],[w*.7,22],[-w*.7,-16],[w*.7,-16],[0,52],[0,-46]]:[[0,4],[0,19],[0,-12],[w+8,5],[-w-8,5],[0,33],[0,-26]],
     at:([dx,dy])=>[clamp(X+dx,edge+w+16,width-w-16),clamp(Y+dy,brow+24,height-14)],
     write:(x,y,k)=>{c.globalAlpha=k*(been?1:.66);c.letterSpacing=gap;text(label,x,y,wet?been?'#d6fbf1':'#a9d6cf':been?'#ffedc8':'#dfcda3',font);c.letterSpacing='0px'}},(x,y)=>room(x,y,w,size*.6))
    if(at)rects.push({x:at.x,y:at.y,w,place:q})
   }
  }
  write(c,sx,sz,width,height)
 }
 // Everything in the part of the book that lies open. A filled mark has been
 // seen, an open one has not, and a broken ring is only a place to start looking.
 function marks(c,canvas,scale,width,height,sx,sz,text){
  for(const m of canvas.marks||[]){
   const x=sx(m.x),y=sz(m.z);if(x<-20||x>width+20||y<-20||y>height+20)continue
   c.lineWidth=1.6
   if(m.vague){c.save();c.setLineDash([4,4]);c.lineWidth=2;c.strokeStyle=m.tint||'#ffcf86';c.fillStyle='#ffcf8622';c.beginPath();c.arc(x,y,Math.max(11,110*scale),0,tau);c.fill();c.stroke();c.restore();text('?',x,y+5,m.tint||'#ffdf9f','600 15px "Barlow Condensed"');continue}
   c.beginPath();c.arc(x,y,m.been?5.5:4.5,0,tau);c.fillStyle=m.been?m.tint||'#ffd18a':'#0c2226d0';c.fill();c.strokeStyle=m.been?'#1a1208':'#ecd9b0';c.stroke()
  }
 }
 function draw(canvas,s,game,mini=false,chosen,preview,hover){
  survey()
  const view=mini?dial:map
  const width=canvas.clientWidth,height=canvas.clientHeight,ratio=Math.min(2,window.devicePixelRatio)
  if(!width||!height)return
  const scale=mini?width/(s.passage?3800:940):.94*view.zoom*Math.min(width/(maxX-minX),height/(maxZ-minZ))
  if(mini){view.x=s.x;view.z=s.z}
  Object.assign(view,{width,height,scale})
  const a=point(view,0,0),b=point(view,width,height)
  if(canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)){
   canvas.width=width*ratio;canvas.height=height*ratio
  }
  const c=canvas.getContext('2d'),sx=x=>(x-a.x)*scale,sz=z=>(z-a.z)*scale
  const gold='#ffd18a',cream='#f2e6cc',red='#ff7654',teal='#85f4e3'
  const text=(name,x,y,color=cream,font='15px "Barlow Condensed"')=>{
   c.font=font;c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#081819d9'
   c.strokeText(name,x,y);c.fillStyle=color;c.fillText(name,x,y)
  }
  const line=(ax,ay,bx,by,col,width=1)=>{
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()
  }
  function dot(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  const key=[width,height,scale,a.x,a.z,canvas.frame?.left,canvas.frame?.brief].join('/'),now=performance.now()
  let lay
  if(!mini){
   ease=1-Math.exp(-Math.min(.1,(now-clock)/1000)*11);if(now-clock>400)ease=1;clock=now;beat++
   if(cache?.key!==key||!cache.still){tiles.work(tiles.tiles.size<8?24:7);lay=tiles.plan(a,b,scale)}
  }
  function coast(){
   if(mini){c.fillStyle='#514c3d';c.fillRect(0,0,width,height)}
   else{c.fillStyle='#424a32';c.fillRect(0,0,width,height);lay(c,'dry',sx,sz)}
   c.save();c.scale(scale,scale);c.translate(-a.x,-a.z)
   const field=new Path2D()
   for(const p of paths)if(p.x0<b.x&&p.x1>a.x&&p.z0<b.z&&p.z1>a.z)field.addPath(p.path)
   if(!mini){c.lineJoin='round';for(const [weight,col]of [[15,'#0a14101c'],[8,'#0a141030'],[4,'#0a141060']]){c.lineWidth=weight/scale;c.strokeStyle=col;c.stroke(field)}}
   const wash=c.createLinearGradient(0,a.z,0,b.z)
   wash.addColorStop(0,'#1c4851');wash.addColorStop(.5,'#10313e');wash.addColorStop(1,'#194654')
   c.fillStyle=wash;c.fill(field,'evenodd')
   c.clip(field,'evenodd');c.lineJoin='round'
   if(!mini&&chart.sounding){
    c.save();c.setTransform(ratio,0,0,ratio,0,0);lay(c,'wet',sx,sz);c.restore()
   }
   for(const [weight,col] of mini?[[26,'#68a6a318'],[12,'#75b7ad20'],[4,'#afd4bb38'],[1.5,'#c2ceacba']]:[[22,'#a8e0d012'],[11,'#b4e6d61c'],[4.5,'#d2f0dc30'],[1.3,'#f1e7c4d0']]){
    c.lineWidth=weight/scale;c.strokeStyle=col;c.stroke(field)
   }
   c.restore()
   if(land_)inland(c,view,a,b,ratio,mini)
   if(mini)return
   const shade=c.createRadialGradient(width*.47,height*.5,20,width*.5,height*.5,width*.6)
   shade.addColorStop(0,'#06131d00');shade.addColorStop(.62,'#04161714');shade.addColorStop(1,'#010a0ea8')
   c.fillStyle=shade;c.fillRect(0,0,width,height)
   const step=[50,100,200,500,1000,2000,5000,10000,20000].find(n=>n*scale>54)||20000
   const over=step*(String(step)[0]==='2'?2.5:2),fresh=clamp((step*scale-54)/26,0,1)
   for(let x=Math.ceil(a.x/step)*step;x<b.x;x+=step){c.globalAlpha=x%over?fresh:1;line(sx(x),0,sx(x),height,'#e6d7a81c')}
   for(let z=Math.ceil(a.z/step)*step;z<b.z;z+=step){c.globalAlpha=z%over?fresh:1;line(0,sz(z),width,sz(z),'#e6d7a81c')}
   c.globalAlpha=1
   // Where the chart is the whole screen, its furniture keeps clear of what lies over it.
   const f=canvas.frame,rose=f?[f.left+62,height-f.bottom-112]:[83,78]
   if(!f){c.strokeStyle='#dec59b78';c.lineWidth=1;c.strokeRect(7,7,width-14,height-14)}
   c.save();c.translate(...rose)
   for(const r of [38,31,13]){
    c.lineWidth=1;c.strokeStyle='#c9ab76ab';c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   }
   for(let i=0;i<32;i++){
    c.rotate(pi/16)
    line(0,-32,0,-37,'#e1c18177')
    if(i%4!==3)continue
    for(const side of [-1,1]){
     c.beginPath();c.moveTo(0,0);c.lineTo(side*(i%8===3?3:6),-8);c.lineTo(0,i%8===3?-28:-45);c.closePath()
     c.fillStyle=side<0?'#ac8050':'#f8dfa8';c.fill()
    }
   }
   c.restore();text('N',rose[0],rose[1]-50,gold,'16px Cinzel')
   if(view.zoom<1.45){
    const size=clamp(width*.026,15,46);c.save();c.font=size+'px Cinzel';c.letterSpacing=size*.22+'px'
    c.translate(f?Math.max(width*.27,rose[0]+66+c.measureText('LAKE NIPISSING').width/2):width*.27,f?rose[1]-6:height*.83)
    text('LAKE NIPISSING',0,0,'#f0dba9',size+'px Cinzel')
    c.letterSpacing='2px';text('46° N   ·   80° W',0,size*.86,'#dcc794',Math.max(13,size*.42)+'px "Barlow Condensed"');c.restore()
   }
   const low=f?height-f.bottom-6:height-30,from=f?f.left+22:27
   line(from,low,from+step*scale,low,gold,2)
   text(distanceLabel(step),from+step*scale/2,low-8)
   if(chart.sounding&&width>520&&!f?.brief){
    const x=width-213,y=f?low-6:height-35
    c.fillStyle='#031317c9';c.fillRect(x-10,y-15,205,35)
    bands.forEach((d,i)=>{
     c.fillStyle='rgb('+ink[i].join(',')+')';c.fillRect(x+i*26,y-7,26,21)
     text(String(d),x+i*26+13,y+9,cream,'14px "Barlow Condensed"')
    })
    text('m',x+172,y+9)
   }
   // While anything is still coming in there is no use in keeping a copy.
   const still=!tiles.busy,image=cache?.image||document.createElement('canvas')
   cache={key:still?key:'',still,image}
   if(!still)return
   if(image.width!==canvas.width||image.height!==canvas.height){image.width=canvas.width;image.height=canvas.height}
   image.getContext('2d').drawImage(canvas,0,0)
  }
  c.setTransform(ratio,0,0,ratio,0,0)
  if(!mini&&!lay)c.drawImage(cache.image,0,0,width,height)
  else coast()
  const route=preview?.length?preview:s.route
  if(route.length){
   c.setLineDash([5,4]);let prev=s
   if(!mini)c.lineDashOffset=-game.clock*6
   for(const q of route){
    line(sx(prev.x),sz(prev.z),sx(q.x),sz(q.z),gold,2)
    dot(sx(q.x),sz(q.z),mini?2:2.6,gold);prev=q
   }
   c.setLineDash([])
   dot(sx(prev.x),sz(prev.z),6,cream)
  }
  // The course, while anybody is on it: done, next and still to come.
  const run=game.p.race,round=run&&raceById.get(run.id)
  if(round){
   const n=round.gates.length
   c.save();c.strokeStyle='#ffd58a';c.lineWidth=mini?1.4:2;c.setLineDash([3,5]);c.beginPath();for(const q of round.way)c.lineTo(sx(q[0]),sz(q[1]));if(round.loop)c.closePath();c.stroke();c.restore()
   round.gates.forEach(([x,z,yaw],i)=>{
    const next=run.g%n===i,done=!next&&i<run.g,r=next?(mini?7:10)+Math.sin(game.clock*5)*1.4:mini?3.2:5
    c.save();c.translate(sx(x),sz(z));c.rotate(yaw);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.8,r*.7);c.lineTo(0,r*.3);c.lineTo(-r*.8,r*.7);c.closePath()
    c.fillStyle=next?'#ffcf5e':done?'#5d8f80':'#e9d9b0';c.strokeStyle='#071b20';c.lineWidth=1.2;c.fill();c.stroke();c.restore()
    if(!mini)text(String(i+1),sx(x)+13,sz(z)-7,next?'#ffcf5e':cream,'600 14px "Barlow Condensed"')
   })
  }
  const rects=[],tags=[],F=canvas.frame,edge=F?.left||0,brow=F?.top||0
  // Nothing is written underneath the compass, the scale or the depths.
  if(F&&!mini){const y=height-F.bottom;for(const d of [170,152,134,116,98,80,62])rects.push({x:edge+62,y:y-d,w:48,mark:true});for(const d of [24,8,-8]){rects.push({x:edge+75,y:y-d,w:72,mark:true});if(!F.brief)rects.push({x:width-114,y:y-d,w:106,mark:true})}}
  if(!mini)contacts.length=0
  function contact(q,name,track,id,town){
   if(!mini)contacts.push({x:sx(q.x),y:sz(q.z),target:{x:q.x,z:q.z,name,track,id,town}})
  }
  for(const port of chart.ports){
   const current=chosen?.id===port.id,unlocked=s.known.includes(port.id),to=s.bill?.to===port.id||game.p.realm?.bale?.to===port.id
   const x=sx(port.x),y=sz(port.z),col=to?teal:current?gold:unlocked?cream:'#c49c6d'
   if(x<-64||x>width+64||y<-30||y>height+30)continue
   dot(x,y,current?10:6,'#1a1816');dot(x,y,current?8:4,col)
   if(!unlocked)dot(x,y,2,'#142e31')
   if(mini)continue
   rects.push({x,y:y+5,w:8,port})
   tags.push({port,x,y,col,current})
  }
  // Names keep off whoever is sailing about: one's own ship, the Magpies, and the roofs of one's own towns.
  const pies=game.magpies?.now(),thieves=pies&&!(game.p.first?.s<2)?pies:null
  if(!mini)for(const [q,r] of [[s,9],[thieves,12],...(game.w.province?.holds||[]).map(h=>[h,11])])if(q)rects.push({x:sx(q.x),y:sz(q.z)+5,w:r,mark:true})
  for(const {port,x,y,col,current}of tags){
   const font=current?'600 18px "Barlow Condensed"':'600 16px "Barlow Condensed"'
   c.font=font;const w=c.measureText(port.name).width/2+2
   const spots=[[0,-13],[0,25],[w+11,6],[-w-11,6],[0,-31],[0,42]],at=([dx,dy])=>[clamp(x+dx,edge+w+12,width-w-12),y+dy]
   const fits=([tx,ty])=>!rects.some(r=>r.port!==port&&Math.abs(r.y-ty)<16&&Math.abs(r.x-tx)<r.w+w)&&ty>brow+18&&ty<height-8
   let side=berths.get(port.id)??0
   if(!fits(at(spots[side])))side=Math.max(0,spots.findIndex(q=>fits(at(q))))
   berths.set(port.id,side)
   const [tx,ty]=at(spots[side])
   if(Math.abs(ty-y)>27)line(x,y,x,ty+(ty>y?-13:3),'#e5b77388')
   text(port.name,tx,ty,col,font)
   rects.push({x:tx,y:ty,w,port})
  }
  if(!mini)name(c,view,width,height,sx,sz,rects,game,text,edge,brow)
  if(!mini)marks(c,canvas,scale,width,height,sx,sz,text)
  // The steamers, each in the colour of her round, with her smoke blown astern.
  const liners=game.steamers
  if(liners)for(const l of liners.list){
   const q=l.at,x=sx(q.x),y=sz(q.z);if(!(x>-20&&x<width+20&&y>-20&&y<height+20))continue
   contact(q,l.s.name,'steamer',l.s.id)
   const k=mini?.8:clamp(.62+view.zoom*.12,.7,1.25);c.save();c.translate(x,y);c.rotate(q.yaw);c.scale(k,k);c.strokeStyle='#071b20';c.lineWidth=1
   c.fillStyle='#f6efe0';c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(4,-4,3,9);c.lineTo(-3,9);c.quadraticCurveTo(-4,-4,0,-10);c.fill();c.stroke()
   c.fillStyle='#'+l.s.round.sash.toString(16).padStart(6,'0');c.fillRect(-5.4,-3,2.8,6);c.fillRect(2.6,-3,2.8,6);c.strokeRect(-5.4,-3,2.8,6);c.strokeRect(2.6,-3,2.8,6);c.restore()
   if(!mini&&view.zoom>1.9&&!q.port)text(l.s.name,x,y+23,'#f6e8d0','500 14px "Barlow Condensed"')
  }
  // Towns of one's own, by name, with the way their barge goes and where she is on it.
  const homes=game.w.province?.holds||[];piers=harbours(game.w.province)
  for(const h of homes){
   const x=sx(h.x),y=sz(h.z)
   for(const [wharf,l] of Object.entries(game.hearths?.[h.id]?.lines||{}))if(l.to&&l.go){
    c.save();c.strokeStyle=mini?'#7fd8c855':'#7fd8c888';c.lineWidth=mini?1:1.4;c.setLineDash([2,5]);c.beginPath();for(let i=0;i<l.go.length;i+=2)c[i?'lineTo':'moveTo'](sx(l.go[i]),sz(l.go[i+1]));c.stroke();c.restore()
    const q=whereBarge(l,game.w.time,barge),bx=sx(q.x),by=sz(q.z)
    if(q.leg!=='home'){contact(q,l.name,'barge',wharf,h.id);c.save();c.translate(bx,by);c.rotate(q.yaw);c.fillStyle='#e9f6ef';c.strokeStyle='#071b20';c.lineWidth=1;c.beginPath();c.moveTo(0,-7);c.quadraticCurveTo(4.5,-1,3,6);c.lineTo(-3,6);c.quadraticCurveTo(-4.5,-1,0,-7);c.fill();c.stroke();c.restore();if(!mini&&map.zoom>2.4)text(l.name,bx,by+20,teal,'italic 500 13px "Barlow Condensed"')}
   }
   if(x<-40||x>width+40||y<-20||y>height+20)continue
   c.save();c.translate(x,y);if(mini)c.scale(.6,.6);c.fillStyle='#0b2a2c';c.strokeStyle=gold;c.lineWidth=1.6;c.beginPath();c.moveTo(-9,7);c.lineTo(-9,-2);c.lineTo(-3,-9);c.lineTo(3,-2);c.lineTo(3,-5);c.lineTo(7,-9);c.lineTo(11,-5);c.lineTo(11,7);c.closePath();c.fill();c.stroke();c.fillStyle=gold;c.fillRect(-4.6,1,3.2,6);c.fillRect(5.6,-1,2.6,2.6);c.restore()
   if(mini)continue
   c.font='600 16px "Barlow Condensed"';const w=c.measureText(h.name).width/2+2,free=([tx,ty])=>!rects.some(r=>Math.abs(r.y-ty)<16&&Math.abs(r.x-tx)<r.w+w),[tx,ty]=[[x,y-17],[x,y+24],[x+w+15,y+5],[x-w-15,y+5],[x,y+40]].find(free)||[x,y-17]
   text(h.name,tx,ty,gold,'600 16px "Barlow Condensed"');rects.push({x:tx,y:ty,w,home:h},{x,y:y+5,w:10,home:h})
  }
  const groups=[]
  for(const site of game.w.province?.builds||[]){
   if(homes.some(h=>(h.x-site.x)**2+(h.z-site.z)**2<reach**2))continue
   const x=sx(site.x),y=sz(site.z)
   if(x<0||x>width||y<0||y>height)continue
   const cluster=groups.find(q=>(q.x-x)**2+(q.y-y)**2<15**2)
   if(cluster){
    cluster.count++
    if(site.id===game.shorePin)Object.assign(cluster,{x,y,site})
   }else groups.push({x,y,site,count:1})
  }
  if(!mini)sites=groups
  for(const {x,y,site,count} of groups){
   const pin=site.id===game.shorePin
   const col=pin?gold:site.done?teal:cream
   c.save();c.translate(x,y);c.scale(mini?.57:1,mini?.57:1)
   c.fillStyle='#071b20';c.strokeStyle=col;c.lineWidth=1.5
   c.beginPath();c.moveTo(-7,6);c.lineTo(-7,-2);c.lineTo(0,-9);c.lineTo(7,-2);c.lineTo(7,6);c.closePath();c.fill();c.stroke()
   c.fillStyle=col;c.fillRect(-1.6,0,3.2,6)
   c.restore()
   if(!mini&&(pin||map.zoom>5)){
    const label=(plans[site.kind]?.name||'Outpost')+(count>1?'  +'+(count-1):'')
    text(label,x,y+22,col)
    rects.push({x,y:y+22,w:label.length*3.6,site})
   }
  }
  // A place someone has marked in the lake book shows on every chart.
  const pin=game.p?.waypoint||game.lakePin
  if(pin&&!game.p?.waypoint){
   const x=sx(pin.x),y=sz(pin.z)
   c.strokeStyle='#241509';c.fillStyle=red;c.lineWidth=1.5
   c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y-12);c.arc(x,y-15,6.6,pi*.85,pi*2.15);c.closePath();c.fill();c.stroke()
   dot(x,y-15,2.3,'#ffe8c4')
  }
  // And what one of us has just pointed at.
  for(const o of game.players||[]){
   if(!o.ping)continue
   const x=sx(o.ping.x),y=sz(o.ping.z),r=(performance.now()/1100)%1
   c.save();c.strokeStyle='#ffd98a';c.lineWidth=2;c.globalAlpha=1-r;c.beginPath();c.arc(x,y,4+r*(mini?12:20),0,tau);c.stroke();c.restore()
   dot(x,y,mini?3.4:4.6,'#241509');dot(x,y,mini?2.4:3.4,'#ffd98a');if(!mini)text(o.id===game.p.id?'You':o.name,x,y-12,'#ffd98a','600 16px "Barlow Condensed"')
  }
  if(!mini){
   labels=rects.filter(r=>!r.mark)
   if(chosen){
    const x=sx(chosen.x),y=sz(chosen.z),r=13+Math.cos(game.clock*4)
    c.strokeStyle=gold;c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
    if(!chosen.id)dot(x,y,5,gold)
    if(chosen.site){
     c.setLineDash([2,4]);line(x,y,sx(chosen.site.x),sz(chosen.site.z),cream,1.7);c.setLineDash([])
    }
   }
   if(hover&&hover.x>0&&hover.y>0&&hover.x<width&&hover.y<height){
    const q=point(view,hover.x,hover.y),d=chart.water(q.x,q.z)?depthAt(chart,q):0
    const x=clamp(hover.x+58,67,width-67),y=clamp(hover.y+29,28,height-12)
    c.fillStyle='#031315db';c.fillRect(x-53,y-18,106,24)
    text((d?d.toFixed(1)+' m':'Land')+'   ·   '+distanceLabel(range(s,q)),x,y,d?teal:cream)
   }
  }
  if(thieves){
   const x=sx(thieves.x),y=sz(thieves.z),k=mini?.8:1.15
   if(x>-20&&y>-20&&x<width+20&&y<height+20){
    dot(x,y,mini?8:12,'#0b0d10e6');dot(x,y,mini?6.8:10.4,'#e9e3d2')
    c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#14171c'
    c.beginPath();c.moveTo(6.5,-1.5);c.quadraticCurveTo(3,-4,1,-1.5);c.quadraticCurveTo(-1,-7,-6,-6.5);c.quadraticCurveTo(-4,-3,-2.6,.2);c.lineTo(-7.5,4.6);c.lineTo(-5.6,5.4);c.lineTo(-1,2.4);c.quadraticCurveTo(3,3,4.4,-.4);c.closePath();c.fill();c.restore()
    if(!mini){
     c.font='600 16px "Barlow Condensed"';const w=c.measureText('The Magpies').width/2+2,spots=[[0,27],[0,-18],[w+16,5],[-w-16,5],[0,42]],free=([dx,dy])=>!rects.some(r=>Math.abs(r.y-y-dy)<16&&Math.abs(r.x-x-dx)<r.w+w)
     if(!free(spots[flock]))flock=Math.max(0,spots.findIndex(free))
     text('The Magpies',x+spots[flock][0],y+spots[flock][1],'#efe7d2','600 16px "Barlow Condensed"')
    }
   }
  }
  for(const enemy of game.w.fleet.enemies){dot(sx(enemy.x),sz(enemy.z),4,red);contact(enemy,enemy.name,'enemy',enemy.id)}
  for(const q of game.w.fleet.wrecks)dot(sx(q.x),sz(q.z),3,gold)
  for(const o of mates(game)){
   const at=whereabouts(o);if(!at)continue
   const x=sx(at.x),y=sz(at.z)
   contact(at,at.ship?o.ship.name:o.name,'mate',o.id)
   dot(x,y,mini?4:5.5,'#08201f');dot(x,y,mini?3:4,teal)
   if(!mini&&x>-20&&y>-20&&x<width+20&&y<height+20)text(o.name,x,y+21,'#bdf5e6','600 16px "Barlow Condensed"')
  }
  if(mini){
   const n=width*.5,air=apparentWind(s,windAt(game.w.time))
   c.save();c.translate(n,n);c.rotate(air.rel+s.yaw)
   // The teal arrow travels with the pennant on this north-up dial.
   if(air.speed>.25){
    const y=-n*.66
    for(const [color,size] of [['#04161be0',4.5],[teal,2.3]]){
     line(0,y+11,0,y-7,color,size)
     for(const sign of [-1,1])line(sign*5,y,0,y-7,color,size)
    }
   }
   c.restore()
   text('N',n,15,gold)
   if(game.w.fleet.enemies.some(e=>range(e,s)<320)){
    const radius=specs(s).shot.reach*ammo[s.ammo].reach*scale
    c.save();c.translate(n,n);c.rotate(s.yaw)
    for(const angle of [0,pi]){
     c.fillStyle='#ffd38124';c.strokeStyle='#fdd293a6';c.lineWidth=1
     c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,angle-.53,angle+.53);c.closePath()
     c.fill();c.stroke()
    }
    c.restore()
   }
  }
  if(game.p?.waypoint){
   const dx=sx(pin.x)-width/2,dy=sz(pin.z)-height/2
   const ratio=mini?Math.min(1,(width/2-17)/Math.hypot(dx,dy)):1
   const x=width/2+dx*ratio,y=height/2+dy*ratio
   c.save();c.translate(x,y);if(mini)c.rotate(Math.atan2(dy,dx)+pi/2)
   c.fillStyle=gold;c.strokeStyle='#201509';c.lineWidth=2;c.beginPath()
   if(mini){c.moveTo(0,-9);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6)}
   else{c.moveTo(0,0);c.arc(0,-16,8,pi*.85,pi*2.15)}
   c.closePath();c.fill();c.stroke();c.restore()
   if(!mini){dot(x,y-16,3,'#483219');if(!canvas.told&&x>0&&x<width&&y>0&&y<height+20)text(pin.name+' · '+distanceLabel(range(s,pin)),clamp(x,86,width-86),Math.max(18,y-32),gold,'600 16px "Barlow Condensed"')}
  }
  c.save();c.translate(sx(s.x),sz(s.z));c.rotate(s.yaw)
  c.strokeStyle='#0d1718';c.fillStyle=teal;c.lineWidth=2
  c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.closePath();c.stroke();c.fill();c.restore()
  if(!mini&&canvas.chartPress)chartAim(c,canvas,width,height)
 }
 function zoom(x,y,d){
  const p=point(map,x,y),z=map.zoom
  map.zoom=clamp(map.zoom*d,1,100)
  map.x=p.x-(p.x-map.x)*z/map.zoom;map.z=p.z-(p.z-map.z)*z/map.zoom
  if(map.zoom===1)center()
 }
 function center(s,race){
  map.x=s?.x??(minX+maxX)/2;map.z=s?.z??(minZ+maxZ)/2;map.zoom=s?8:1
  // In a race the chart opens on the course.
  const c=race&&raceById.get(race.id)
  if(c){const xs=c.gates.map(q=>q[0]),zs=c.gates.map(q=>q[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...zs)-Math.min(...zs)
   map.x=(Math.max(...xs)+Math.min(...xs))/2;map.z=(Math.max(...zs)+Math.min(...zs))/2;map.zoom=clamp(.72*Math.min((maxX-minX)/w,(maxZ-minZ)/h),1,60)}
 }
 function pan(dx,dz){
  map.x=clamp(map.x-dx/map.scale,minX,maxX);map.z=clamp(map.z-dz/map.scale,minZ,maxZ)
 }
 function select(x,y){
  const p=point(map,x,y),port=nearest(p,chart.ports),pier=piers.find(q=>Math.hypot(q.landX-p.x,q.landZ-p.z)*map.scale<13||range(q,p)*map.scale<13)
  if(pier)return pier
  const label=labels.find(r=>Math.abs(x-r.x)<r.w&&Math.abs(y-r.y+6)<10)
  if(label?.place||label?.wonder){
   const q=label.place||label.wonder
   return chart.water(q.x,q.z)?{x:q.x,z:q.z,name:q.name}:{x:p.x,z:p.z,name:q.name,land:q}
  }
  const site=sites.find(q=>Math.hypot(x-q.x,y-q.y)<11)?.site||label?.site
  return site?{site}:range(port,p)*map.scale<12?port:label?.port||(chart.water(p.x,p.z)?p:null)
 }
 function route(s,p){
  const path=plot(chart,s,p)
  return path.length&&path.length<=48?path:[]
 }
 const named=(x,y)=>labels.find(r=>Math.abs(x-r.x)<r.w&&Math.abs(y-r.y+6)<11)
 function marked(x,y,m){
  if(!m)return false
  const dx=x-map.width/2-(m.x-map.x)*map.scale,dy=y-map.height/2-(m.z-map.z)*map.scale
  return Math.hypot(dx,dy)<8||Math.hypot(dx,dy+16)<9
 }
 function target(x,y){
  const raw=point(map,x,y),hit=named(x,y)
  const ship=contacts.findLast(o=>Math.hypot(x-o.x,y-o.y)<9)
  if(ship)return ship.target
  const site=hit?.site||sites.find(o=>Math.hypot(o.x-x,o.y-y)<10)?.site
  if(site)return {x:site.x,z:site.z,name:plans[site.kind]?.name||'Outpost',site}
  if(hit?.echo)return {x:hit.echo.sx,z:hit.echo.sz,name:hit.echo.name}
  const q=hit?.place||hit?.wonder||hit?.port||hit?.home
  if(q)return {name:q.name,x:q.x,z:q.z}
  return {name:'Waypoint',x:clamp(raw.x,minX,maxX),z:clamp(raw.z,minZ,maxZ)}
 }
 return {draw,survey,pan,zoom,select,route,center,map,named,target,marked,at:(x,y)=>point(map,x,y)}
}
