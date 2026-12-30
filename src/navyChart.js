import {caves} from '../shared/caves/index.js'
import {badge,iconOf,tints} from './placeIcons.js'
import {ours} from '../shared/clans.js'
import {quests,readQuest} from '../shared/quests.js'
import {camps as allCamps,hideouts} from '../shared/marches.js'
import {companies,factions} from '../shared/factions.js'
import {campStrength} from '../shared/campLife.js'
import {sizes} from '../shared/outlaws.js'
import {captains,courseOf} from '../shared/patrols.js'
import {seaPosts} from '../shared/rovers.js'
import {coves,captainAt} from '../shared/anchorages.js'
import {privateIce} from './iceHulls.js'
import {easternLimit} from '../shared/mattawa.js'
import {surveyEnds} from './chartMargin.js'
import {manifest} from '../shared/market.js'
import {trace} from './resourceChart.js'
import {dealers} from '../shared/dealers.js'
import {townAt} from '../shared/lakeside.js'
import {lettering,chartRatio} from './chartPaper.js'
import {pauseUploads} from './surfaces.js'
import {traceGround} from './chartGround.js'
import {machines} from '../shared/transport.js'
import {pad} from './pad.js'
import {chartAim} from './waypoint.js'
import {races,raceById} from '../shared/races.js'
import {awake,eras} from '../shared/echoes.js'
import {clamp,range,nearest,plot,draught,hulls,channel,tau,pi,windAt,apparentWind,specs,ammo} from '../shared/navy.js'
import {plans} from '../shared/rules.js'
import {roomMap} from '../shared/rooms.js'
import {places} from '../shared/gazetteer.js'
import {oddThings} from '../shared/wonders.js'
import {found} from './wonders/book.js'
import {sites as wonders,siteById,visited} from '../shared/sites.js'
import {mates,whereabouts} from '../shared/crewmates.js'
import {chartTiles,bands,ink} from './chartTiles.js'
import {whereBarge} from '../shared/barges.js'
import {bySleigh} from '../shared/layUp.js'
import {reach} from '../shared/holds.js'
import {harbours} from '../shared/harbours.js'
import {zoom as enlarged} from './zoom.js'

// A place with a wonder of the same name standing on it is written once.
const bare=s=>s.replace(/^The /,''),twins=new Map(places.flatMap(p=>{const s=wonders.find(s=>!s.small&&bare(s.name)===bare(p.name));return s?[[p.id,s.id]]:[]}))
export const distanceLabel=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'
export const degrees=b=>String((Math.round(b*180/pi)+720)%360).padStart(3,'0')+'°'
const wind8=['N','NE','E','SE','S','SW','W','NW']
export const heading=b=>degrees(b)+' '+wind8[((Math.round(b*4/pi)%8)+8)%8]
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
   return {point:{...route.at(-1),site,name:site.roomName||plans[site.kind]?.name||'Outpost'},route}
  }
  tried.push(q)
  if(tried.length>=3)break
 }
 return null
}
// The chart and compass share one survey. Follow it until the next leg
// opens up, or the helmsman takes us round the other side of an island.
const courses=new WeakMap()
export function pinCourse(chart,s,pin){
 // Only the pilot advances the ship's saved course. When steering by
 // hand a new pin can lead elsewhere without erasing that course.
 if(!pin||!s.active||s.pilotage||s.pilot)return s.route
 let c=courses.get(chart)
 const need=draught(hulls[s.hull]||hulls.swift)
 // A beached boat cannot start a course. Once she has backed off,
 // even a few metres can make the very same pin reachable.
 if(chart.height(s.x,s.z)>-need){courses.delete(chart);return []}
 if(!c||c.id!==s.id||c.hull!==s.hull||range(c.pin,pin)>(pin.track?20:0))c=null
 if(c&&range(c.from,s)<(c.path[1]&&range(s,c.path[0])<48?2:12))return c.path
 if(c){
  const [next]=c.path
  if(next){
   if(range(c.from,s)>200&&range(s,next)>45||!channel(chart,s,next,need))c=null
   else c.from={x:s.x,z:s.z}
  }else if(range(c.from,s)>100)c=null
 }
 if(!c){
  let path=plot(chart,s,pin)
  if(!path.length)path=approach(chart,pin,s)?.route||[]
  c={id:s.id,hull:s.hull,pin:{x:pin.x,z:pin.z},from:{x:s.x,z:s.z},path}
  courses.set(chart,c)
 }
 while(c.path.length>1&&range(s,c.path[0])<45&&channel(chart,s,c.path[1],need))c.path=c.path.slice(1)
 return c.path
}
const colour=n=>'#'+n.toString(16).padStart(6,'0')
function companyFlags(w){
 let flags=''
 for(const f of companies){
  const state=w.factions?.[f.id]
  flags+=state?.inroad||(state?.gone?'x':'-')
 }
 return flags
}
export function mapTools(chart){
 const {minX,maxX,minZ,maxZ}=chart.bounds
 const scaleAt=(width,height,zoom)=>.94*zoom*Math.min(width/(maxX-minX),height/(maxZ-minZ))
 const contacts=[]
 const paper=chart.paper,tiles=chartTiles(chart),memo=new Map(),berths=new Map()
 let grow=1,ground,roads=[],names=[],cache,miniCache,bayKey="",bayMap=new Map(),labels=[],sites=[],piers=[],clock=0,ease=1,beat=0,flock=0
 function baysOf(builds){
  if(!builds.length){bayKey="";if(bayMap.size)bayMap=new Map();return bayMap}
  let sig=String(builds.length)
  for(let i=0;i<builds.length;i++){
   const b=builds[i],j=b.joinery,u=b.upper
   let jc=0,fc=b.furniture?.length||0
   if(j)for(const k in j)jc++
   if(u)for(const k in u)fc+=u[k]?.length||0
   sig+="|"+b.id+","+(b.done?1:0)+","+jc+","+fc
  }
  if(sig!==bayKey){bayKey=sig;bayMap=roomMap(builds,{ground:(x,z)=>chart.height(x,z),wet:(x,z)=>chart.height(x,z)<-.45})}
  return bayMap
 }
 function* traceChart(){
  ground=yield* traceGround(chart)
  roads=ground.roads
  const {ponds,brooks}=ground
  // One label for each named water: the largest piece, or the middle of the
  // longest run of a creek. Nothing smaller than its own name is worth it.
  const best=new Map()
  for(const q of ponds)if(q.name){const k=q.name+Math.round(q.x0/9000);if(!(best.get(k)?.size>q.size)){best.set(k,{name:q.name,size:q.size,...middle(q.w)});yield}}
  for(const q of brooks)if(q.name){const k=q.name,l=Math.hypot(q.x1-q.x0,q.z1-q.z0),n=q.points.length>>2;if(!(best.get(k)?.size>l*.3))best.set(k,{name:q.name,size:l*.3,x:q.points[2*n],z:q.points[2*n+1],creek:true})}
  names=[...best.values()].filter(q=>!places.some(p=>p.name===q.name&&Math.hypot(p.x-q.x,p.z-q.z)<Math.max(4000,q.size*1.5))).sort((a,b)=>b.size-a.size)
 }
 let job=traceChart()
 function survey(ms=2){
  if(!job)return
  const start=performance.now()
  do{
   if(job.next().done){job=null;break}
  }while(performance.now()-start<ms)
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
 if(idle){
  const go=deadline=>{
   if(job)survey(deadline.didTimeout?1:Math.min(2,deadline.timeRemaining()))
   else if(paper&&!paper.failed||tiles.warm(4))return
   idle(go,job?{timeout:120}:undefined)
  }
  idle(go,{timeout:120})
 }
 let inputUntil=0
 const map={x:(minX+maxX)/2,z:(minZ+maxZ)/2,zoom:1}
 const dial={x:0,z:0,zoom:1}
 const point=(view,x,y)=>({x:view.x+(x-view.width/2)/view.scale,z:view.z+(y-view.height/2)/view.scale})
 // The race courses, dotted in as they were laid.
 function buoyed(c,view,width,height,sx,sz,text){
  if(view.zoom<2.2)return
  for(const r of races){
   const [x,z]=r.gates[0],X=sx(x),Y=sz(z);if(X<-200||X>width+200||Y<-200||Y>height+200)continue
   c.save();c.strokeStyle='#ffb79a';c.globalAlpha=.75;c.lineWidth=1.5;c.setLineDash([2,5]);c.lineCap='round';c.beginPath();for(const q of r.way)c.lineTo(sx(q[0]),sz(q[1]));if(r.loop)c.closePath();c.stroke();c.restore()
   c.save();c.translate(X,Y);c.scale(1.55*grow,1.55*grow);c.strokeStyle='#1b1108';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-15);c.stroke();for(let i=0;i<6;i++){c.fillStyle=(i+(i/3|0))%2?'#1b1108':'#fff3dc';c.fillRect(1+(i%3)*4,-15+(i/3|0)*4,4,4)}c.restore()
   if(view.zoom>4)text(r.name,X,Y+19,'#ffcbb3','600 18px "Barlow Condensed"')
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
 function* write(c,sx,sz,width,height){
  let n=0
  for(const [key,m]of memo){
   if(!(++n%4))yield
   if(m.seen!==beat){m.k-=m.k*ease+.004;if(m.k<.02){memo.delete(key);continue}}
   const x=sx(m.o.x)+m.dx,y=sz(m.o.z)+m.dy
   if(x<-90||x>width+90||y<-30||y>height+30){memo.delete(key);continue}
   m.o.write(x,y,m.k)
  }
  c.globalAlpha=1;c.letterSpacing='0px'
 }
 const first=list=>{const kept=[],rest=[];for(const q of list)(memo.get(q[0])?.seen===beat-1?kept:rest).push(q);return kept.concat(rest)}
 // The lakes and creeks inland, each once there is room to write it.
 function* waters(c,view,width,height,sx,sz,text,room,rects){
  let all=0
  for(const [key,q]of first(names.filter(q=>q.size*view.scale>=(q.creek?34:15)).map(q=>['w.'+q.name+q.x,q]))){
   const X=sx(q.x),Y=sz(q.z)
   if(X<20||X>width-20||Y<20||Y>height-20)continue
   yield
   const big=q.size*view.scale>90,size=big?19:16.5,font='italic '+size+'px Lora, Georgia, serif'
   c.font=font;const w=c.measureText(q.name).width/2+2
   const at=hang(key,{x:q.x,z:q.z,X,Y,spots:[5,22,-12],at:d=>[X,Y+d],write:(x,y,k)=>{c.globalAlpha=k;text(q.name,x,y,'#a8cfd2',font)}},(x,y)=>room(x,y,w,size*.55))
   if(at){rects.push({x:at.x,y:at.y,w,water:q});if(++all>90)break}
  }
 }
 // Real names, where they really are. Waters lean and land stands upright, as
 // on any lake chart. The great bays show first and the coves as you close in.
 // Choose a visible stretch of each highway, leaving room for towns
 // and the open book. A long highway can carry another shield further on.
 function* shields(c,view,sx,sz,rects,edge,brow){
  const placed=[],{width,height}=view
  for(const r of roads){
   if(!r.number||sx(r.x1)<edge||sx(r.x0)>width||sz(r.z1)<brow||sz(r.z0)>height)continue
   yield
   const p=r.path,w=r.number>99?16:13
   let gap=0
   for(let i=2;i<p.length;i+=2){
    const u=sx(p[i-2]),v=sz(p[i-1]),dx=sx(p[i])-u,dz=sz(p[i+1])-v,d=Math.hypot(dx,dz)
    for(;gap<d;gap+=26){
     // Highway 535 runs just beside the book at whole-lake scale.
     // Hang the shield inside the margin and lead back to the road.
     const at=u+dx*gap/d,x=at<edge+28?edge+46:at,y=v+dz*gap/d
     if(at<edge||x>width-48||y<brow+20||y>height-56)continue
     if(placed.some(o=>Math.hypot(x-o.x,y-o.y)<(o.number===r.number?Math.min(width*.43,380):75)))continue
     const off=[0,-23,23].find(t=>y+t>brow+16&&!rects.some(o=>Math.abs(o.x-x)<w+o.w+5&&Math.abs(o.y-y-t)<23+(o.h||0)))
     if(off===undefined)continue
     placed.push({x,y,number:r.number});rects.push({x,y:y+off+4,w,h:4,mark:true})
     c.save();c.translate(Math.round(x),Math.round(y+off))
     c.strokeStyle='#ffd18a';c.lineWidth=1.5
     if(off||x!==at){c.beginPath();c.moveTo(0,0);c.lineTo(at-x,-off);c.stroke()}
     c.beginPath();c.moveTo(-w,-10);c.lineTo(w,-10);c.lineTo(w,1)
     c.quadraticCurveTo(w,10,0,13);c.quadraticCurveTo(-w,10,-w,1);c.closePath()
     c.fillStyle='#0a292c';c.strokeStyle='#101917';c.lineWidth=4;c.stroke();c.fill()
     c.strokeStyle='#f5c784';c.lineWidth=1.5;c.stroke()
     c.fillStyle='#ffedc8';c.font='700 16px "Barlow Condensed"';c.textAlign='center';c.fillText(String(r.number),0,6);c.restore()
    }
    gap-=d
   }
  }
 }
 // Put the fixed camp pins down before choosing which side of each
 // harbour to write on. Camp names take the remaining gaps.
 function campPins(game,view,width,height,sx,sz,rects){
  const p=game.p,story=new Set(),pins=[]
  for(const id in p?.quests?.open)if(quests[id]&&!p.quests.done[id]){
   const at=readQuest(id,p.quests).page?.at
   if(at)story.add(at)
  }
  for(const t of allCamps){
   const s=game.w.province?.encounters?.[t.id]
   if(s?.retired)continue
   const x=sx(t.x),y=sz(t.z)
   if(x<10||x>width-10||y<24||y>height-10)continue
   const fort=t.size===2,mid=t.size===1
   const active=game.hunt===t.id||story.has(t.id.replace('road-','')+'.road')
   if(!fort&&!active&&view.zoom<1.65)continue
   rects.push({x,y:y+3,w:(fort?12:mid?9:8)*grow,h:fort?6:4,outlaw:t})
   const rank=active?4:s?.cleared?0:fort?3:mid?2:1
   pins.push({t,x,y,s,fort,mid,rank,show:active||fort||mid&&view.zoom>1.8||view.zoom>2.8})
  }
  for(const t of coves){
   if(view.zoom<1.65&&!t.fort)continue
   const x=sx(t.x),y=sz(t.z)
   if(x<10||x>width-10||y<24||y>height-10)continue
   const s=game.w.fleet.havens?.[t.id],present=t.berths.some((_,i)=>!s?.lost?.[i]),seen=!!p.havens?.[t.id]
   rects.push({x,y:y+3,w:10*grow,h:5,outlaw:t})
   pins.push({t,x,y,s,fort:t.fort,present,seen,rank:!present?0:t.fort?3:seen?2:1,show:seen||view.zoom>1.6})
  }
  return {story,pins}
 }
 function campDetail(game,{t,s,present,seen}){
  if(!t.berths)return campStrength(t)+(s?.cleared?' · Taken':'')
  const enc=game.w.province?.encounters?.[t.id]
  const captain=seen?(s?.lost?.[0]?'Captain defeated':captainAt(t,s?.round||0))+' · ':''
  return (present?captain+campStrength(t,s):'Empty')+(t.fort?(enc?.looted?' · Taken':enc?.cleared?' · Unlocked':' · Fortified'):'')
 }
 function* name(c,view,width,height,sx,sz,rects,game,text,{story,pins},townNames,edge=0,brow=0){
  const p=game.p
  const all=game.reveal&&{includes:()=>true},known=all||p?.places||[],seen=all||p?.sights||[]
  const detail=clamp((view.zoom-1.25)/1.15,0,1)
  buoyed(c,view,width,height,sx,sz,text)
  const room=(x,y,w,h=9)=>!rects.some(r=>Math.abs(r.y-y)<h+9+(r.h||0)&&Math.abs(r.x-x)<r.w+w+5)
  for(const post of seaPosts){
   const x=sx(post.x),y=sz(post.z)
   if(x<edge||x>width||y<brow||y>height)continue
   const r=view.zoom>2?11:8
   c.save();c.translate(x,y);c.scale(r/10,r/10)
   c.fillStyle='#402c38';c.strokeStyle='#efc897';c.lineWidth=1.8
   c.beginPath();c.moveTo(0,-11);c.lineTo(10,-5);c.lineTo(10,5);c.lineTo(0,11);c.lineTo(-10,5);c.lineTo(-10,-5);c.closePath();c.fill();c.stroke()
   c.beginPath();c.moveTo(-2,6);c.lineTo(-2,-6);c.lineTo(6,-4);c.lineTo(-2,-1);c.stroke();c.restore()
   rects.push({x,y:y+5,w:r+3,post})
   if(view.zoom<2)continue
   const font='600 17px "Barlow Condensed"'
   c.font=font
   const w=c.measureText(post.name).width/2+3,dy=[26,-16,45].find(d=>room(x,y+d,w))
   if(dy!=null){text(post.name,x,y+dy,'#ffdda4',font);rects.push({x,y:y+dy,w,post})}
  }
  for(const {t,x,y,s,fort,mid,present} of pins){
   yield
   if(t.berths){
    c.save();c.translate(x,y);c.scale(grow,grow)
    c.fillStyle='#1a100c';c.strokeStyle=present?'#ff7654':'#91cabb';c.lineWidth=2
    c.beginPath();c.arc(0,0,8,0,tau);c.fill();c.stroke()
    c.beginPath();c.moveTo(0,-5);c.lineTo(0,5);c.moveTo(-4,-2);c.lineTo(4,-2);c.moveTo(-4,2);c.quadraticCurveTo(0,6,4,2);c.stroke();c.restore()
    continue
   }
   const company=!s?.cleared&&factions[s?.garrison||t.faction]
   const ink=s?.cleared?'#91cabb':fort?'#ff4f3a':mid?'#ff7853':'#e8944a'
   c.save();c.translate(x,y);c.scale(grow,grow)
   c.strokeStyle=company?colour(company.trim):'#211108';c.lineWidth=fort?2.2:1.8;c.fillStyle=company?colour(company.colour):ink;c.beginPath()
   if(fort){
    c.moveTo(-10,8);c.lineTo(-10,-8);c.lineTo(-6,-8);c.lineTo(-6,-4);c.lineTo(-2,-4);c.lineTo(-2,-9);c.lineTo(2,-9);c.lineTo(2,-4);c.lineTo(6,-4);c.lineTo(6,-8);c.lineTo(10,-8);c.lineTo(10,8)
   }else if(mid){
    c.moveTo(-6,9);c.lineTo(-6,-11);c.lineTo(10,-8);c.lineTo(-3,0);c.lineTo(-3,9)
   }else{
    c.moveTo(-7,6);c.lineTo(0,-8);c.lineTo(7,6)
   }
   c.closePath();c.fill();c.stroke();c.restore()
  }
  // An open story at a port stays marked even when the player follows
  // a different lead. Its house and the pier share the same town badge.
  for(const o of rects)if(story.size&&o.port&&o.h!==undefined&&[...story].some(at=>at.startsWith(o.port.id+'.')&&!at.endsWith('.road'))){
   c.save();c.strokeStyle='#ffda84';c.lineWidth=2.5;c.beginPath();c.arc(o.x,o.y-5,o.w+4,0,tau);c.stroke();c.restore()
  }
  const dense=view.scale*1000
  let count=0
  for(const s of wonders){
   if(!(++count%48))yield
   if(s.uncharted||s.drift||!all&&oddThings.has(s.id)&&!found(p,s))continue
   const active=story.has('site.'+s.id)
   if(!detail&&!active)continue
   if(s.small){
    if(s.gone||s.trade)continue
    const x=sx(s.x),y=sz(s.z);if(x<10||x>width-10||y<24||y>height-10)continue
    const kind=iconOf(s),been=!!all||visited(p,s),town=kind==='village'
    if(detail<1&&!active){
     c.save();c.globalAlpha=detail
     for(const [r,ink] of [[(been?3.4:2.8)*grow+1.3,'#0f1c1d'],[(been?3.4:2.8)*grow,tints[kind]]]){
      c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
     }
     c.restore();continue
    }
    yield
    const r=badge(c,kind,x,y,been,Math.round((view.zoom<4?.9:view.zoom<7?1.1:1.3)*grow*20)/20)
    rects.push({x,y:y+5,w:r,h:r-9,wonder:s})
    const nearHold=s.land?.big&&(game.w.province?.holds||[]).some(h=>(h.x-s.x)**2+(h.z-s.z)**2<400**2)
    if(town?view.zoom>1.7:nearHold?view.zoom>2.5:view.zoom>6&&(been||p?.heard?.includes(s.id))){
     const font=(town?'600 18px':'500 17px')+' "Barlow Condensed"';c.font=font;const w=c.measureText(s.name).width/2
     const dy=[r+15,-r-7,r+32].find(d=>room(x,y+d,w))
     if(dy!=null){text(s.name,x,y+dy,town?'#ffe2ab':'#f0d9b0',font);rects.push({x,y:y+dy,w,wonder:s})}
    }
    continue
   }
   if(s.gone)continue
   const x=sx(s.x),y=sz(s.z),met=seen.includes(s.id)
   if(x<10||x>width-10||y<24||y>height-10)continue
   c.save();c.globalAlpha=active?1:detail;c.translate(x,y)
   c.fillStyle=met?'#ffd98f':'#15292bee';c.strokeStyle=met?'#1b1108':'#ffd98f';c.lineWidth=1.4;c.beginPath()
   for(let i=0;i<16;i++){const r=(i%2?5:i%4?9.5:15.5)*grow,a=i*pi/8;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}
   c.closePath();c.fill();c.stroke();c.restore();rects.push({x,y:y+5,w:11*grow,h:2,wonder:s})
   if(met&&(view.zoom>1.6||s.big)){
    const font='600 19px "Barlow Condensed"';c.font=font;const w=c.measureText(s.name).width/2
    const at=hang('s.'+s.id,{x:s.x,z:s.z,X:x,Y:y,spots:[17*grow+17,-17*grow-5],at:d=>[x,y+d],write:(x,y,k)=>{c.globalAlpha=k;text(s.name,x,y,'#ffe0a3',font)}},(x,y)=>!rects.some(r=>r.wonder!==s&&Math.abs(r.y-y)<18+(r.h||0)&&Math.abs(r.x-x)<r.w+w+5))
    if(at)rects.push({x,y:at.y,w,wonder:s})
   }
  }
  yield* shields(c,view,sx,sz,rects,edge,brow)
  if(view.zoom>1.6)for(const q of caves){
   const x=sx(q.x),y=sz(q.z);if(x<10||x>width-10||y<24||y>height-10)continue
   const kind=q.kind==='Old mine'?'mine':'cave'
   yield
   const r=badge(c,kind,x,y,true,Math.round((view.zoom<2.4?.85:view.zoom<5?1.05:1.25)*grow*20)/20)
   rects.push({x,y:y+5,w:r,h:r-9,cave:q})
   if(view.zoom>1.6){
    const font='600 18px "Barlow Condensed"';c.font=font;const w=c.measureText(q.name).width/2
    const dy=[r+15,-r-7,r+32].find(d=>room(x,y+d,w))
    if(dy!=null){text(q.name,x,y+dy,'#d8edf5',font);rects.push({x,y:y+dy,w,cave:q})}
   }
  }
  // A split stone, in the colour of its time, for everything that has been heard.
  if(view.zoom>1.2)for(const e of awake){
   const met=(all||p?.echoes)?.includes(e.id);if(!met&&!p?.heard?.includes('~'+e.id))continue
   const x=sx(e.sx),y=sz(e.sz);if(x<10||x>width-10||y<24||y>height-10)continue
   c.save();c.translate(x,y);c.scale(1.75*grow,1.75*grow);c.lineWidth=1.1;c.strokeStyle='#150f08';c.fillStyle='#'+eras[e.era].tint.toString(16).padStart(6,'0')
   if(!met)c.globalAlpha=.62
   for(const f of [-1,1]){c.beginPath();c.moveTo(f*.9,-6.5);c.lineTo(f*3.4,-5);c.lineTo(f*4.6,4.4);c.lineTo(f*1.5,5.6);c.closePath();c.fill();c.stroke()}
   c.restore();rects.push({x,y:y+5,w:9*grow,echo:e})
   if(met&&view.zoom>5){const font='500 18px "Barlow Condensed"';c.font=font;const w=c.measureText(e.name).width/2,at=hang('e.'+e.id,{x:e.sx,z:e.sz,X:x,Y:y,spots:[11*grow+17,-11*grow-6],at:d=>[x,y+d],write:(x,y,k)=>{c.globalAlpha=k;text(e.name,x,y,'#cfe8df',font)}},(x,y)=>room(x,y,w));if(at)rects.push({x,y:at.y,w,echo:e})}
  }
  yield
  townNames()
  yield
  // The coast and the road share the same patch of paper. Reserve all
  // their symbols first, then give the story and the forts first choice.
  for(const pin of pins.sort((a,b)=>b.rank-a.rank)){
   yield
   if(!pin.show)continue
   const {t,x,y,fort,seen,rank}=pin
   const ink=!rank?'#ace8d9':seen?'#f2e6cc':fort?'#ffad93':'#ffcd96'
   const font=fort?'600 19px "Barlow Condensed"':'600 18px "Barlow Condensed"'
   c.font=font
   const names=view.zoom>=12?[t.name+' · '+campDetail(game,pin),t.name]:[t.name]
   for(const label of names){
    const w=c.measureText(label).width/2+3
    const dy=[29,-22].find(d=>room(x,y+d,w,11))
    if(dy==null)continue
    text(label,x,y+dy,ink,font)
    rects.push({x,y:y+dy,w,outlaw:t})
    break
   }
  }
  for(const rank of [3,2,1]){
   // As many names as there is room for, and never one on top of another.
   if(dense<[0,52,17,0][rank]){if(rank===1)yield* waters(c,view,width,height,sx,sz,text,room,rects);break}
   if(rank===1)yield* waters(c,view,width,height,sx,sz,text,room,rects)
   for(const [key,q]of first(places.filter(q=>q.weight===rank&&!(twins.has(q.id)&&seen.includes(twins.get(q.id)))).map(q=>['p.'+q.id,q]))){
    const X=sx(q.x),Y=sz(q.z)
    if(X<edge+20||X>width-20||Y<brow+20||Y>height-20)continue
    yield
    const mouth=q.kind==='river',wet=!['village','isle','cape','cliff','falls','rock','beach'].includes(q.kind),big=rank===3&&!mouth
    const label=big&&wet?q.name.toUpperCase():q.name,size=big?Math.min(25,17+dense*.12):rank===2?18.5:17
    const font=(wet?'italic ':'')+size+'px Lora, Georgia, serif',gap=big&&wet?'3px':'0px'
    c.font=font;c.letterSpacing=gap;const w=c.measureText(label).width/2+2
    c.letterSpacing='0px'
    const been=known.includes(q.id)
    const at=hang(key,{x:q.x,z:q.z,X,Y,
     spots:mouth?[[0,4],[0,-17],[0,-31]]:big&&wet?[[0,5],[0,24],[0,-17],[0,43],[0,-36],[-w*.7,5],[w*.7,5],[-w*.7,26],[w*.7,26],[-w*.7,-19],[w*.7,-19],[0,62],[0,-55]]:[[0,5],[0,23],[0,-14],[w+10,6],[-w-10,6],[0,40],[0,-31]],
     at:([dx,dy])=>[clamp(X+dx,edge+w+16,width-w-16),clamp(Y+dy,brow+24,height-14)],
     write:(x,y,k)=>{c.globalAlpha=k*(been?1:.66);c.letterSpacing=gap;text(label,x,y,wet?been?'#d6fbf1':'#a9d6cf':been?'#ffedc8':'#dfcda3',font);c.letterSpacing='0px'}},(x,y)=>room(x,y,w,size*.6))
    if(at)rects.push({x:at.x,y:at.y,w,place:q})
   }
  }
  yield* write(c,sx,sz,width,height)
 }
 // Everything in the part of the book that lies open. A filled mark has been
 // seen, an open one has not, and a broken ring is only a place to start looking.
 function* marks(c,canvas,scale,width,height,sx,sz,text){
  let n=0
  for(const m of canvas.marks||[]){
   if(!(++n%20))yield
   const x=sx(m.x),y=sz(m.z)
   const pad=m.resource?Math.max(20,(m.length||124)*scale*.6):20
   if(x<-pad||x>width+pad||y<-pad||y>height+pad)continue
   if(m.resource)trace(c,m,x,y,scale)
   c.lineWidth=2
   if(m.vague){c.save();c.setLineDash([5,5]);c.lineWidth=2.4;c.strokeStyle=m.tint||'#ffcf86';c.fillStyle='#ffcf8622';c.beginPath();c.arc(x,y,Math.max(17*grow,110*scale),0,tau);c.fill();c.stroke();c.restore();text('?',x,y+7,m.tint||'#ffdf9f','600 21px "Barlow Condensed"');continue}
   c.beginPath();c.arc(x,y,(m.been?9:7.8)*grow,0,tau);c.fillStyle=m.been?m.tint||'#ffd18a':'#0c2226d0';c.fill();c.strokeStyle=m.been?'#1a1208':'#ecd9b0';c.stroke()
  }
 }
 // At rest a crowded shore can take several frames to letter. A
 // gesture takes precedence and cancels an unfinished layout.
 function draw(canvas,s,game,mini=false,chosen,preview,hover){
  if(mini)return paint(canvas,s,game,true).next().value
  const start=performance.now(),pending=canvas.printing
  if(pending&&(start<inputUntil||map.x!==pending.x||map.z!==pending.z||map.zoom!==pending.zoom||pending.marks!==canvas.marks)){
   canvas.printing=null;canvas.stamp=null
  }
  // Reading the canvas size after a transform can make Chrome lay out
  // the whole page. The zoom and pan handlers already have the scale.
  if(start<inputUntil&&canvas.letters&&paper&&!paper.failed){
   const key=[map.x,map.z,map.scale].join('/'),changed=canvas.viewKey!==key||canvas.hover!==hover
   canvas.viewKey=key;canvas.hover=hover;canvas.settling=true
   canvas.letters.reuse(map,start)
   paper.show(canvas,map,null,false,true)
   return changed
  }
  const job=canvas.printing?.job||paint(canvas,s,game,false,chosen,preview,hover)
  do{
   const step=job.next()
   if(step.done){canvas.printing=null;return step.value}
  }while(performance.now()-start<1.4)
  canvas.printing??={job,x:map.x,z:map.z,zoom:map.zoom,marks:canvas.marks}
  return false
 }
 function* paint(canvas,s,game,mini,chosen,preview,hover){
  const view=mini?dial:map
  let width=canvas.clientWidth,height=canvas.clientHeight,mx=0,my=0
  const ratio=mini?Math.min(2*enlarged(),devicePixelRatio):chartRatio(width,game.options?.quality==='low',devicePixelRatio)
  if(!width||!height)return
  if(job&&(mini||!paper||paper.failed)){
   survey()
   if(job&&!mini)return
  }
  const scale=mini?width/(s.passage?3800:940):scaleAt(width,height,view.zoom)
  if(mini){view.x=s.x;view.z=s.z}
  Object.assign(view,{width,height,scale})
  // Whatever stands on the chart grows a little as one leans in.
  if(!mini)grow=clamp(.86+Math.log2(view.zoom)*.09,.86,1.25)
  const a=point(view,0,0),b=point(view,width,height)
  if(canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)){
   canvas.width=width*ratio;canvas.height=height*ratio
  }
  let c
  const sx=x=>(x-a.x)*scale+mx,sz=z=>(z-a.z)*scale+my
  const gold='#ffd18a',cream='#f2e6cc',red='#ff7654',teal='#85f4e3'
  const text=(name,x,y,color=cream,font='18px "Barlow Condensed"')=>{
   c.font=font;c.textAlign='center';c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#081819d9'
   c.strokeText(name,x,y);c.fillStyle=color;c.fillText(name,x,y)
  }
  const line=(ax,ay,bx,by,col,width=1)=>{
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()
  }
  function dot(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  // A town is a round badge with an anchor on it.
  function harbour(x,y,r,fill,ring,ink){
   dot(x,y+1.5,r+3,'#0610138c');dot(x,y,r+1.6,'#0d1512');dot(x,y,r,ring);dot(x,y,r-2,fill)
   c.save();c.translate(x,y);c.scale(r/16,r/16);c.strokeStyle=c.fillStyle=ink;c.lineWidth=2.5;c.lineCap=c.lineJoin='round'
   c.beginPath();c.arc(0,-7.6,2.2,0,tau);c.moveTo(0,-5.2);c.lineTo(0,8.4);c.moveTo(-4.4,-2.2);c.lineTo(4.4,-2.2);c.moveTo(-7.6,1.8);c.quadraticCurveTo(-6.4,8.2,0,8.8);c.quadraticCurveTo(6.4,8.2,7.6,1.8);c.stroke();c.restore()
  }
  // Any vessel, seen from above.
  function vessel(x,y,yaw,k,fill){
   c.save();c.translate(x,y);c.rotate(yaw||0);c.scale(k,k);c.fillStyle=fill;c.strokeStyle='#071b20';c.lineWidth=1.3;c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(5,-1,3.4,7);c.lineTo(-3.4,7);c.quadraticCurveTo(-5,-1,0,-8);c.fill();c.stroke();c.restore()
  }
  const key=[width,height,ratio,scale,a.x,a.z,canvas.frame?.left,canvas.frame?.brief].join('/'),now=performance.now()
  let lay,read
  const layered=!mini&&paper&&!paper.failed
  function reading(){
   if(!read)return
   const {width,height}=view
   if(!hover||hover.x<=0||hover.y<=0||hover.x>=width||hover.y>=height){canvas.reading?.remove();return}
   const q=point(view,hover.x,hover.y),d=chart.water(q.x,q.z)?depthAt(chart,q):0
   // On foot the book already has a hover card. At the helm the
   // captain needs the same warning with the depth and distance.
   const camp=canvas.id==='nv-map'&&named(hover.x,hover.y)?.outlaw
   const pad=camp?124:78,x=clamp(hover.x+pad-8,pad,width-pad),y=clamp(hover.y+29,28,height-(camp?68:12))
   const tip=canvas.reading??=document.createElement('span')
   if(!tip.parentNode){tip.className='chart-reading';canvas.after(tip)}
   tip.classList.toggle('camp',!!camp)
   tip.style.transform='translate('+x+'px,'+y+'px)'
   tip.style.color=d?teal:cream
   const state=camp?.berths&&game.w.fleet.havens?.[camp.id]
   const empty=state&&camp.berths.every((_,i)=>state.lost?.[i])
   const warning=camp?camp.name+'\n'+(empty?'Empty':campStrength(camp,state))+'\n':''
   const value=warning+(d?d.toFixed(1)+' m':'Land')+'   ·   '+distanceLabel(range(s,q))
   if(tip.textContent!==value)tip.textContent=value
  }
  if(!mini){
   if(!layered&&canvas.letters){
    canvas.letters.remove();canvas.letters=null
    canvas.sheet?.canvas.remove();canvas.detail?.canvas.remove()
   }
   // The server holds lake time while everyone reads. At other times
   // keep moving ships on the chart at the rate of the lake reports.
   if(job&&!idle)survey()
   const time=Math.floor(game.w.time*10),pin=game.p.waypoint||game.lakePin
   const stamp=[width,height,ratio,canvas.frame?.left,canvas.frame?.brief,layered?null:time,s.rev,chosen?.x,chosen?.z,chosen?.id,canvas.told,canvas.buttons,pad.on,pin?.x,pin?.z,pin?.name,game.shorePin,game.hunt,game.reveal,companyFlags(game.w),document.fonts.status,!!job,layered].join('/')
   const same=canvas.stamp===stamp&&canvas.entries===canvas.marks&&canvas.preview===preview
   const moved=canvas.viewKey!==key,pointed=canvas.hover!==hover
   if(moved&&canvas.viewKey&&!canvas.settling)pauseUploads()
   canvas.viewKey=key;canvas.hover=hover
   const reuse=layered&&canvas.letters?.reuse(view,now)
   const moving=layered&&canvas.letters&&(now<inputUntil||canvas.letters.moving(now))
   if(layered)paper.show(canvas,view,ratio,!reuse||!same,moving)
   if(moving){
    canvas.settling=true
    return moved||pointed
   }
   read=moved||pointed||!same||canvas.settling
   canvas.settling=false
   const sailing=canvas.time!==time||s.x!==canvas.boatX||s.z!==canvas.boatZ||s.yaw!==canvas.heading
   if(canvas.time!==time){game.steamers?.positions(game.w.time);canvas.time=time}
   if(sailing){canvas.boatX=s.x;canvas.boatZ=s.z;canvas.heading=s.yaw}
   if(same&&reuse){
    reading()
    if(sailing)canvas.letters.sail(view,s)
    return moved||pointed||sailing
   }
   if(!layered&&cache?.still&&same&&!sailing&&!moved&&ease===1){reading();return pointed}
   canvas.stamp=stamp;canvas.entries=canvas.marks;canvas.preview=preview
   ease=layered||same&&!moved||now-clock>400?1:1-Math.exp(-Math.min(.1,(now-clock)/1000)*11);clock=now;beat++
   if(!layered&&(cache?.key!==key||!cache.still)){
    tiles.work(4);lay=tiles.plan(a,b,scale)
   }
  }
  function coastMini(){
   // The compass, course and traffic can be read before the shore is traced.
   // Keep the paper dark until then so it can't be mistaken for open water.
   if(!ground){
    c.fillStyle='#122126';c.fillRect(0,0,width,height)
    return
   }
   // Pan across a 2.5x offscreen tile instead of re-stroking every coast and road at 12 Hz.
   const ok=miniCache&&miniCache.width===width&&miniCache.height===height&&miniCache.scale===scale&&miniCache.ratio===ratio&&Math.abs(view.x-miniCache.x)*scale<width*.7&&Math.abs(view.z-miniCache.z)*scale<height*.7
   if(!ok){
    const mw=width*2.5,mh=height*2.5,pw=Math.floor(mw*ratio),ph=Math.floor(mh*ratio)
    const img=miniCache?.image||document.createElement('canvas')
    if(img.width!==pw||img.height!==ph){img.width=pw;img.height=ph}
    const mc=img.getContext('2d'),ma={x:view.x-mw/(2*scale),z:view.z-mh/(2*scale)},mb={x:view.x+mw/(2*scale),z:view.z+mh/(2*scale)}
    mc.setTransform(ratio,0,0,ratio,0,0)
    ground.draw(mc,mw,mh,ma,mb,scale,ratio)
    miniCache={image:img,x:view.x,z:view.z,ax:ma.x,az:ma.z,width,height,scale,ratio}
   }
   const ox=(a.x-miniCache.ax)*scale*ratio,oy=(a.z-miniCache.az)*scale*ratio
   c.drawImage(miniCache.image,ox,oy,width*ratio,height*ratio,0,0,width,height)
  }
  const measure=()=>[50,100,200,500,1000,2000,5000,10000,20000].find(n=>n*scale>54)||20000
  function grid(step){
   const over=step*(String(step)[0]==='2'?2.5:2),fresh=clamp((step*scale-54)/26,0,1)
   for(let x=Math.ceil((a.x-mx/scale)/step)*step;x<b.x+mx/scale;x+=step){c.globalAlpha=x%over?fresh:1;line(sx(x),0,sx(x),height,'#e6d7a81c')}
   for(let z=Math.ceil((a.z-my/scale)/step)*step;z<b.z+my/scale;z+=step){c.globalAlpha=z%over?fresh:1;line(0,sz(z),width,sz(z),'#e6d7a81c')}
   c.globalAlpha=1
  }
  function coast(){
   if(layered)c.clearRect(0,0,width,height)
   else ground.draw(c,width,height,a,b,scale,ratio,lay)
   const shade=c.createRadialGradient(width*.47,height*.5,20,width*.5,height*.5,width*.6)
   shade.addColorStop(0,'#06131d00');shade.addColorStop(.62,'#04161714');shade.addColorStop(1,'#010a0ea8')
   c.fillStyle=shade;c.fillRect(0,0,width,height)
   const step=measure()
   if(!layered)grid(step)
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
   if(layered)return
   // While anything is still coming in there is no use in keeping a copy.
   const still=!tiles.busy,image=cache?.image||document.createElement('canvas')
   cache={key:still?key:'',still,image}
   if(!still)return
   if(image.width!==canvas.width||image.height!==canvas.height){image.width=canvas.width;image.height=canvas.height}
   image.getContext('2d').drawImage(canvas,0,0)
  }
  if(layered&&canvas.letters)yield
  c=canvas.getContext('2d')
  c.setTransform(ratio,0,0,ratio,0,0)
  if(mini)coastMini()
  else if(layered){
   canvas.letters??=lettering(canvas)
   // The rose, edge shade and depth key stay on the glass while the
   // sheet slides. Only a change of scale or frame need repaint them.
   const f=canvas.frame,glass=[width,height,ratio,scale,f?.left,f?.bottom,f?.brief,pad.on,canvas.buttons].join('/')
   if(canvas.glass!==glass){
    canvas.glass=glass
    coast()
    if(canvas.chartPress)chartAim(c,canvas,width,height)
   }
   yield
   const page=canvas.letters.start(view,ratio)
   c=page.c;mx=page.mx;my=page.my
   width+=2*mx;height+=2*my
   grid(measure())
   yield
  }
  else if(!lay)c.drawImage(cache.image,0,0,width,height)
  else coast()
  const route=preview?.length?preview:s.route
  const course=preview?.length?route:pinCourse(chart,s,game.p?.waypoint||game.lakePin)
  if(course.length){
   c.setLineDash(course===route?[5,4]:[2,4]);let prev=s
   if(!mini)c.lineDashOffset=-game.clock*6
   for(const q of course){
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
  if(F&&!mini){const y=height-my-F.bottom;for(const d of [170,152,134,116,98,80,62])rects.push({x:mx+edge+62,y:y-d,w:48,mark:true});for(const d of [24,8,-8]){rects.push({x:mx+edge+75,y:y-d,w:72,mark:true});if(!F.brief)rects.push({x:width-mx-114,y:y-d,w:106,mark:true})}}
  function contact(q,name,track,id,town){
   if(!mini)contacts.push({x:sx(q.x),y:sz(q.z),target:{x:q.x,z:q.z,name,track,id,town}})
  }
  for(const port of chart.ports){
   const current=chosen?.id===port.id,unlocked=s.known.includes(port.id),to=s.bill?.to===port.id||game.p.realm?.bale?.to===port.id
   const x=sx(port.x),y=sz(port.z),col=to?teal:current?gold:unlocked?cream:'#c49c6d'
   if(x<-64||x>width+64||y<-30||y>height+30)continue
   if(mini){dot(x,y,current?10:6,'#1a1816');dot(x,y,current?8:4,col);if(!unlocked)dot(x,y,2,'#142e31');continue}
   const r=(current?19:15.5)*grow
   tags.push({port,x,y,r,col,current,open:unlocked||to})
   rects.push({x,y:y+5,w:r,h:r-9,port})
  }
  // Names keep off whoever is sailing about: one's own ship, the Magpies, and the roofs of one's own towns.
  const pies=game.magpies?.now(),thieves=pies&&!(game.p.first?.s<2)?pies:null
  if(!mini)for(const [q,r] of [[s,16],[thieves,18],...(game.w.province?.holds||[]).map(h=>[h,20])])if(q)rects.push({x:sx(q.x),y:sz(q.z)+5,w:r,mark:true})
  if(layered)yield
  const camps=!mini&&campPins(game,view,width,height,sx,sz,rects)
  // A tankard over the inn of whichever town one is in, a horseshoe at each
  // livery, a wheel at each motor works and the player's own parked vehicles.
  const active=dealers.filter(d=>!siteById.get(d.id).gone)
  const bases=active.filter(d=>d.kind==='hangar').map(d=>({x:d.x,z:d.z,name:d.name,kind:'plane',base:true}))
  const stables=active.filter(d=>d.kind!=='hangar').map(d=>({x:d.x,z:d.z,name:d.name,kind:{livery:'horse',motor:'car'}[d.kind]}))
  const foot=game.walker||s,town=scale>.22&&townAt(chart,foot.x,foot.z),bar=town&&town.lots.find(l=>l.room)
  if(town)for(const l of town.shops)stables.push({...town.world(l.x,l.z),name:l.shop.name,kind:l.shop.kind,shop:true})
  if(bar)stables.push({...town.world(bar.x,bar.z),kind:'inn',name:'The inn'})
  const parked=Object.values(game.w.province?.vehicles||{}).filter(v=>ours(v.owner,game.p)&&v.id!==game.walker?.ride)
  const nudges=[[0,0],[24,-15],[-24,-15],[24,17],[-24,17],[0,-26],[0,26],[32,0],[-32,0]]
  for(const v of [...parked,...(mini||view.zoom>1.65?bases:[]),...(scale>.22?stables:[])]){
   const x0=sx(v.x),y0=sz(v.z),r=mini?4:(v.base?Math.max(9.5,11*grow):11*grow),col=v.owner?teal:gold
   if(x0<edge+r||y0<brow+r||x0>width-r||y0>height-r)continue
   let x=x0,y=y0
   if(!mini){
    const hit=(px,py)=>rects.some(o=>Math.abs(o.x-px)<o.w+r&&Math.abs(o.y-py)<r+(o.h||0)+7)
    if(v.base){
     const pick=nudges.find(([dx,dy])=>!hit(clamp(x0+dx*grow,edge+r+2,width-r-2),clamp(y0+dy*grow,brow+r+2,height-r-2)))
     if(pick){x=clamp(x0+pick[0]*grow,edge+r+2,width-r-2);y=clamp(y0+pick[1]*grow,brow+r+2,height-r-2)}
     if(Math.hypot(x-x0,y-y0)>2)line(x0,y0,x,y,'#e5b77388')
    }else if(hit(x,y))continue
   }
   dot(x,y,r+2,'#201914');dot(x,y,r,col);dot(x,y,r-1.5,'#2c2619')
   if(mini)continue
   c.save();c.lineWidth=2.2;c.strokeStyle=col;c.beginPath()
   if(v.shop){
    c.fillStyle=col
    c.textAlign='center'
    c.font='bold '+Math.round(r*1.45)+'px Georgia'
    c.fillText(({gun:'G',general:'+',cloth:'C',hardware:'H'})[v.kind],x,y+.46*r)
   }else if(v.kind==='inn'){
    c.rect(x-r*.46,y-r*.4,r*.68,r*.92);c.moveTo(x+r*.22,y-r*.18);c.bezierCurveTo(x+r*.68,y-r*.2,x+r*.68,y+r*.32,x+r*.22,y+r*.3);c.moveTo(x-r*.2,y-r*.12);c.lineTo(x-r*.2,y+r*.28)
   }else if(v.kind==='plane'){
    c.moveTo(x,y-r*.7);c.lineTo(x,y+r*.63);c.moveTo(x-r*.64,y-.2*r);c.lineTo(x+r*.64,y-.2*r);c.moveTo(x-r*.28,y+.46*r);c.lineTo(x+r*.28,y+.46*r)
   }else if(v.owner||v.kind==='car'){
    c.arc(x,y,r*.56,0,tau)
    for(let j=0;j<6;j++){c.moveTo(x,y);c.lineTo(x+r*.56*Math.sin(j*pi/3),y+r*.56*Math.cos(j*pi/3))}
   }else{c.moveTo(x-r*.4,y-r*.5);c.bezierCurveTo(x-r*.83,y+r*.9,x+r*.83,y+r*.9,x+r*.4,y-r*.5)}
   c.stroke();c.restore()
   const place={x:v.x,z:v.z,name:v.name||machines[v.kind].name}
   rects.push({x,y:y+6,w:hand(),h:r-8,place})
   const font='600 18px "Barlow Condensed"'
   c.font=font
   const w=c.measureText(place.name).width/2+3
   const dy=[r+22,-r-10].find(d=>!rects.some(o=>o.place!==place&&Math.abs(o.x-x)<o.w+w&&Math.abs(o.y-y-d)<19+(o.h||0)))
   if(dy&&(!v.base||scale>.16)){text(place.name,x,y+dy,col,font);rects.push({x,y:y+dy,w,h:1,place})}
  }
  // The badges first, the ones nobody has been to underneath, and then every name on top.
  for(const {x,y,r,col,open}of [...tags].sort((a,b)=>a.open-b.open))open?harbour(x,y,r,col,'#fff7e2','#1d2a2a'):harbour(x,y,r*.9,'#1b2f30',col,'#e2c08c')
  const step=18+clamp(Math.log2(view.zoom)*.9,0,3)
  function townNames(){
   for(const {port,x,y,r,col,current,open}of tags){
    const font='600 '+(current?step+2:step)+'px "Barlow Condensed"'
    c.font=font;const w=c.measureText(port.name).width/2+2
    // A harbour barely in view still gets its name on this side of
    // the frame. The spare paper must not steal it from the pilot.
    const visible=x>=mx-64&&x<=width-mx+64&&y>=my-30&&y<=height-my+30
    const left=visible?mx+edge:0,right=visible?width-mx:width,top=visible?my+brow:0,bottom=visible?height-my:height
    const spots=[[0,-r-7],[0,r+19],[w+r+5,6],[-w-r-5,6],[w*.7,-r-7],[-w*.7,-r-7],[w*.7,r+19],[-w*.7,r+19],[0,-r-27],[0,r+38],[-w*.8,-r-27],[w*.8,-r-27],[-w*.8,r+38],[w*.8,r+38]],at=([dx,dy])=>[clamp(x+dx,left+w+12,right-w-12),y+dy]
    const fits=([tx,ty])=>!rects.some(r=>r.port!==port&&Math.abs(r.y-ty)<19+(r.h||0)&&Math.abs(r.x-tx)<r.w+w)&&ty>top+18&&ty<bottom-8
    let side=berths.get(port.id)??0
    if(!fits(at(spots[side])))side=Math.max(0,spots.findIndex(q=>fits(at(q))))
    berths.set(port.id,side)
    const [tx,ty]=at(spots[side])
    if(Math.abs(ty-y)>r+22)line(x,y+(ty>y?r:-r),x,ty+(ty>y?-15:4),'#e5b77388')
    text(port.name,tx,ty,open?col:'#e2c08c',font)
    rects.push({x:tx,y:ty,w,port})
   }
  }
  if(layered)yield
  if(!mini)yield* name(c,{...view,width,height},width,height,sx,sz,rects,game,text,camps,townNames,edge,brow)
  if(!mini)yield* marks(c,canvas,scale,width,height,sx,sz,text)
  // Towns of one's own, by name, with the way their barge goes and where she is on it.
  if(layered)yield
  const homes=game.w.province?.holds||[];if(!mini)piers=harbours(game.w.province)
  for(const h of homes){
   const x=sx(h.x),y=sz(h.z)
   for(const [wharf,l] of Object.entries(game.hearths?.[h.id]?.lines||{}))if(l.to&&l.go){
    c.save();c.strokeStyle=mini?'#7fd8c855':'#7fd8c888';c.lineWidth=mini?1:1.4;c.setLineDash([2,5]);c.beginPath();for(let i=0;i<l.go.length;i+=2)c[i?'lineTo':'moveTo'](sx(l.go[i]),sz(l.go[i+1]));c.stroke();c.restore()
   }
   if(x<-40||x>width+40||y<-20||y>height+20)continue
   if(!mini)dot(x,y+1.5,22*grow,'#0610138c');const H=mini?.6:1.65*grow;c.save();c.translate(x,y);c.scale(H,H);c.fillStyle='#0b2a2c';c.strokeStyle=gold;c.lineWidth=1.6;c.beginPath();c.moveTo(-9,7);c.lineTo(-9,-2);c.lineTo(-3,-9);c.lineTo(3,-2);c.lineTo(3,-5);c.lineTo(7,-9);c.lineTo(11,-5);c.lineTo(11,7);c.closePath();c.fill();c.stroke();c.fillStyle=gold;c.fillRect(-4.6,1,3.2,6);c.fillRect(5.6,-1,2.6,2.6);c.restore()
   if(mini)continue
   const own='600 '+(step+1)+'px "Barlow Condensed"',R=18*grow;c.font=own;const w=c.measureText(h.name).width/2+2,free=([tx,ty])=>!rects.some(r=>Math.abs(r.y-ty)<19+(r.h||0)&&Math.abs(r.x-tx)<r.w+w),[tx,ty]=[[x,y-R-7],[x,y+R+18],[x+w+R+6,y+5],[x-w-R-6,y+5],[x,y+R+38]].find(free)||[x,y-R-7]
   text(h.name,tx,ty,gold,own);rects.push({x:tx,y:ty,w,home:h},{x,y:y+5,w:R,h:R-9,home:h})
  }
  const allBuilds=game.w.province?.builds||[],byBay=baysOf(allBuilds)
  const siteName=s=>{const rm=byBay.get(s.id);if(rm?.lodge){const h=homes.find(o=>(o.x-rm.x)**2+(o.z-rm.z)**2<reach**2);return h?h.name+' Lodge':'Lodge'}return rm?.name||plans[s.kind]?.name||'Outpost'}
  const groups=[],seenLodges=new Set()
  for(const site of allBuilds){
   const rm=byBay.get(site.id),lodge=!!rm?.lodge
   if(lodge){if(seenLodges.has(rm.id))continue;seenLodges.add(rm.id)}
   else if(site.id!==game.shorePin&&homes.some(h=>(h.x-site.x)**2+(h.z-site.z)**2<reach**2))continue
   const px=lodge?rm.x:site.x,pz=lodge?rm.z:site.z,x=sx(px),y=sz(pz)
   if(x<0||x>width||y<0||y>height)continue
   const rId=rm?.id??site.id
   const cluster=!lodge&&groups.find(q=>!q.lodge&&(q.x-x)**2+(q.y-y)**2<24**2)
   if(cluster){
    if(!cluster.ids.has(rId)){cluster.ids.add(rId);cluster.count++}
    if(site.id===game.shorePin)Object.assign(cluster,{x,y,site,name:siteName(site)})
   }else groups.push({x,y,site:lodge?{...site,x:px,z:pz}:site,name:siteName(site),lodge,count:1,ids:new Set([rId])})
  }
  if(!mini)sites=groups
  for(const {x,y,site,name,lodge,count} of groups){
   const pin=site.id===game.shorePin
   const col=pin?gold:site.done?teal:cream
   c.save();c.translate(x,y);c.scale(mini?.57:1.55*grow,mini?.57:1.55*grow)
   c.fillStyle='#071b20';c.strokeStyle=col;c.lineWidth=1.5
   c.beginPath();c.moveTo(-7,6);c.lineTo(-7,-2);c.lineTo(0,-9);c.lineTo(7,-2);c.lineTo(7,6);c.closePath();c.fill();c.stroke()
   c.fillStyle=col;c.fillRect(-1.6,0,3.2,6)
   c.restore()
   if(!mini&&(pin||(lodge&&map.zoom>2.5)||map.zoom>5)){
    const label=name+(count>1?'  +'+(count-1):'')
    const font='600 18px "Barlow Condensed"';c.font=font;const w=c.measureText(label).width/2+3
    const spots=[[x,y+28],[x,y-20],[x-w-18,y+6],[x+w+18,y+6],[x,y+46]],free=([tx,ty])=>!rects.some(r=>Math.abs(r.y-ty)<19+(r.h||0)&&Math.abs(r.x-tx)<r.w+w)
    const [tx,ty]=spots.find(free)||[x,y+28]
    text(label,tx,ty,col,font)
    rects.push({x:tx,y:ty,w,site,siteName:name})
   }
  }
  // A place someone has marked in the lake book shows on every chart.
  const pin=game.p?.waypoint||game.lakePin||game.jobs?.pin?.()||game.quests?.guide?.()?.target
  if(pin&&!game.p?.waypoint){
   const x=sx(pin.x),y=sz(pin.z)
   c.strokeStyle='#241509';c.fillStyle=red;c.lineWidth=1.5
   const P=mini?1:1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-6*P,y-12*P);c.arc(x,y-15*P,6.6*P,pi*.85,pi*2.15);c.closePath();c.fill();c.stroke()
   dot(x,y-15*P,2.3*P,'#ffe8c4')
  }
  if(!mini){
   canvas.placeNames=labels=rects.filter(r=>!r.mark).map(r=>({...r}))
   if(chosen){
    const x=sx(chosen.x),y=sz(chosen.z),r=(chosen.id?25:15)*grow+Math.cos(game.clock*4)
    c.strokeStyle='#0d1512';c.lineWidth=5;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();c.strokeStyle=gold;c.lineWidth=2.6;c.stroke()
    if(!chosen.id)dot(x,y,5,gold)
    if(chosen.site){
     c.setLineDash([2,4]);line(x,y,sx(chosen.site.x),sz(chosen.site.z),cream,1.7);c.setLineDash([])
    }
   }
  }
  if(mini)for(const site of coves)if(game.p.havens?.[site.id]){
   const state=game.w.fleet.havens?.[site.id]
   dot(sx(site.x),sz(site.z),4,site.berths.some((_,i)=>!state?.lost?.[i])?red:'#91cabb')
  }
  for(const q of game.w.fleet.wrecks){const x=sx(q.x),y=sz(q.z);if(mini)dot(x,y,3,gold);else{const k=6*grow;for(const [w,col]of [[6,'#1d1206'],[3,gold]]){line(x-k,y-k,x+k,y+k,col,w);line(x+k,y-k,x-k,y+k,col,w)}}}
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
  if(game.p?.waypoint||mini&&game.lakePin&&course.length){
   const aim=mini&&course[0]||pin
   const dx=sx(aim.x)-width/2,dy=sz(aim.z)-height/2
   const ratio=mini?Math.min(1,(width/2-17)/Math.hypot(dx,dy)):1
   const x=width/2+dx*ratio,y=height/2+dy*ratio
   c.save();c.translate(x,y);if(mini)c.rotate(Math.atan2(dy,dx)+pi/2)
   c.fillStyle=gold;c.strokeStyle='#201509';c.lineWidth=2;c.beginPath()
   if(mini){c.moveTo(0,-9);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6)}
   else{c.scale(1.6,1.6);c.moveTo(0,0);c.arc(0,-16,8,pi*.85,pi*2.15)}
   c.closePath();c.fill();c.stroke();c.restore()
   if(!mini){dot(x,y-25.6,4.8,'#483219');if(!canvas.told&&x>0&&x<width&&y>0&&y<height+20)text(pin.name+' · '+distanceLabel(range(s,pin)),clamp(x,86,width-86),Math.max(22,y-48),gold,'600 19px "Barlow Condensed"')}
  }
  // A steamer going by should never lay out the names of the lake again.
  function traffic(s){
   const old=rects.length
   if(!mini)contacts.length=0
   // The steamers, each in the colour of her round. They pass under the badges and
   // the names, and one that lies at a pier lies beside its badge.
   const under=[]
   for(const l of game.steamers?.list||[]){
    const q=l.at,x=sx(q.x),y=sz(q.z);if(!(x>-20&&x<width+20&&y>-20&&y<height+20))continue
    contact(q,l.s.name,'steamer',l.s.id);under.push({l,x,y})
    const k=mini?.8:clamp(1.15+Math.log2(view.zoom)*.22,1.15,1.95),by=!mini&&q.port&&view.zoom<9?15*grow+9:0;c.save();c.translate(x+by,y+by*.3);c.rotate(by?0:q.yaw);c.scale(k,k);c.strokeStyle='#071b20';c.lineWidth=1
    c.fillStyle='#f6efe0';c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(4,-4,3,9);c.lineTo(-3,9);c.quadraticCurveTo(-4,-4,0,-10);c.fill();c.stroke()
    c.fillStyle='#'+l.s.round.sash.toString(16).padStart(6,'0');c.fillRect(-5.4,-3,2.8,6);c.fillRect(2.6,-3,2.8,6);c.strokeRect(-5.4,-3,2.8,6);c.strokeRect(2.6,-3,2.8,6);c.restore()
   }
   // A steamer's name, where nothing else is written.
   if(!mini&&view.zoom>1.9)for(const {l,x,y}of under)if(!l.at.port){
    const font='500 18px "Barlow Condensed"';c.font=font;const w=c.measureText(l.s.name).width/2+2,d=[34,-24,53].find(d=>!rects.some(r=>Math.abs(r.y-y-d)<19+(r.h||0)&&Math.abs(r.x-x)<r.w+w))
    if(d){text(l.s.name,x,y+d,'#f6e8d0',font);rects.push({x,y:y+d,w,mark:true})}
   }
   for(const h of homes)for(const [wharf,l] of Object.entries(game.hearths?.[h.id]?.lines||{}))if(l.to&&l.go){
    const q=whereBarge(l,game.w.time,barge),bx=sx(q.x),by=sz(q.z)
    if(q.leg!=='home'&&!bySleigh(game.shore,l,game.w.time)){contact(q,l.name,'barge',wharf,h.id);vessel(bx,by,q.yaw,mini?.9:1.5*grow,'#e9f6ef');if(!mini&&map.zoom>2.4){
     const label=l.name+' · '+manifest(l),font='italic 500 18px "Barlow Condensed"'
     c.font=font
     const w=c.measureText(label).width/2+5,tx=clamp(bx,w,width-w),ty=by+34>height-14?by-23:by+34
     if(bx>=0&&bx<=width&&by>=0&&by<=height){
      text(label,tx,ty,teal,font);rects.push({x:tx,y:ty-6,w,h:12})
     }
    }}
   }
   // And what one of us has just pointed at.
   for(const o of game.players||[]){
    if(!o.ping)continue
    const x=sx(o.ping.x),y=sz(o.ping.z),r=(performance.now()/1100)%1
    c.save();c.strokeStyle='#ffd98a';c.lineWidth=2;c.globalAlpha=1-r;c.beginPath();c.arc(x,y,4+r*(mini?12:32),0,tau);c.stroke();c.restore()
    dot(x,y,mini?3.4:8,'#241509');dot(x,y,mini?2.4:6,'#ffd98a');if(!mini)text(o.id===game.p.id?'You':o.name,x,y-16,'#ffd98a','600 19px "Barlow Condensed"')
   }
   const thieves=game.p.first?.s<2?null:game.magpies?.now()
   if(thieves){
    const x=sx(thieves.x),y=sz(thieves.z),k=mini?.8:1.7*grow
    if(x>-20&&y>-20&&x<width+20&&y<height+20){
     dot(x,y,mini?8:18*grow,'#0b0d10e6');dot(x,y,mini?6.8:15.8*grow,'#e9e3d2')
     c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#14171c'
     c.beginPath();c.moveTo(6.5,-1.5);c.quadraticCurveTo(3,-4,1,-1.5);c.quadraticCurveTo(-1,-7,-6,-6.5);c.quadraticCurveTo(-4,-3,-2.6,.2);c.lineTo(-7.5,4.6);c.lineTo(-5.6,5.4);c.lineTo(-1,2.4);c.quadraticCurveTo(3,3,4.4,-.4);c.closePath();c.fill();c.restore()
     if(!mini){
      c.font='600 19px "Barlow Condensed"';const w=c.measureText('The Magpies').width/2+2,R=18*grow,spots=[[0,R+18],[0,-R-7],[w+R+5,6],[-w-R-5,6],[0,R+38]],free=([dx,dy])=>!rects.some(r=>Math.abs(r.y-y-dy)<19+(r.h||0)&&Math.abs(r.x-x-dx)<r.w+w)
      if(!spots[flock]||!free(spots[flock]))flock=spots.findIndex(free)
      if(flock>=0)text('The Magpies',x+spots[flock][0],y+spots[flock][1],'#efe7d2','600 19px "Barlow Condensed"')
     }
    }
   }
   if(!mini)for(const r of captains)if(game.p.hunts?.[r.id]){
    const off=game.w.fleet.hunts?.[r.id]?.lost?.[0],live=game.w.fleet.enemies.find(e=>e.hunt===r.id&&!e.post)
    const q=live||courseOf(game.w.fleet,r,game.w.time),x=sx(q.x),y=sz(q.z)
    const name=r.name+' · '+(off?'Defeated':live?.iced?'Frozen in':live?'In sight':q.speed?'Expected course':'At anchor')
    if(!live&&!off)vessel(x,y,q.yaw,1.5*grow,red)
    if(x>0&&y>0&&x<width&&y<height)text(name,x,y-16,cream,'600 16px "Barlow Condensed"')
    contact(q,name,live?'enemy':off?null:'hunt',live?.id||r.id)
   }
   if(!privateIce(game))for(const enemy of game.w.fleet.enemies){if(enemy.haven&&!game.p.havens?.[enemy.haven]||enemy.hunt&&!game.p.hunts?.[enemy.hunt])continue;if(mini)dot(sx(enemy.x),sz(enemy.z),4,red);else vessel(sx(enemy.x),sz(enemy.z),enemy.yaw,1.6*grow,red);contact(enemy,enemy.name,'enemy',enemy.id)}
   for(const o of mates(game)){
    const at=whereabouts(o);if(!at||at.ship&&privateIce(game))continue
    const x=sx(at.x),y=sz(at.z)
    contact(at,at.ship?o.ship.name:o.name,'mate',o.id)
    dot(x,y,mini?4:10*grow,'#08201f');dot(x,y,mini?3:7.6*grow,teal)
    if(mini||x< -20||y< -20||x>width+20||y>height+20)continue
    const font='600 19px "Barlow Condensed"'
    if(!o.air){text(o.name,x,y+30,'#bdf5e6',font);continue}
    const label=o.name+' · '+Math.round(at.y)+' m up'
    c.font=font
    const w=c.measureText(label).width/2+4
    const [tx,ty]=[[x,y+30],[x,y-18],[x-w-16,y+6],[x+w+16,y+6],[x,y+50],[x,y-38]].find(([a,b])=>
     a>w&&a<width-w&&b>18&&b<height-5&&!rects.some(r=>Math.abs(r.y-b)<19+(r.h||0)&&Math.abs(r.x-a)<r.w+w))||[x,y+30]
    text(label,tx,ty,'#bdf5e6',font);rects.push({x:tx,y:ty,w,mark:true})
   }
   if(!mini){const r=20*grow+1.5*Math.sin((game.clock||0)*2.6);dot(sx(s.x),sz(s.z),r,'#85f4e32e');c.strokeStyle='#85f4e3a0';c.lineWidth=1.6;c.beginPath();c.arc(sx(s.x),sz(s.z),r,0,tau);c.stroke()}
   c.save();c.translate(sx(s.x),sz(s.z));c.rotate(s.yaw);if(!mini)c.scale(1.6*grow,1.6*grow)
   c.strokeStyle='#0d1718';c.fillStyle=teal;c.lineWidth=2
   c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.closePath();c.stroke();c.fill();c.restore()
   rects.length=old
  }
  if(layered){
   canvas.letters.finish(view,[...labels,...sites],contacts,(ctx,ship)=>{c=ctx;traffic(ship)},s)
  }else{
   traffic(s)
   if(!mini&&canvas.chartPress)chartAim(c,canvas,width,height)
  }
  reading()
  return true
 }
 // Leave the whole survey visible beside the open resource list.
 const fit=()=>map.inset&&map.width?Math.max(.25,1-map.inset/map.width):1
 function zoom(x,y,d){
  if(d!==1){inputUntil=performance.now()+120;pauseUploads()}
  const p=point(map,x,y),z=map.zoom
  map.zoom=clamp(map.zoom*d,fit(),100)
  if(map.scale)map.scale*=map.zoom/z
  map.x=p.x-(p.x-map.x)*z/map.zoom;map.z=p.z-(p.z-map.z)*z/map.zoom
  if(map.zoom===fit())center()
 }
 function center(s,race,view=map){
  view.x=s?.x??(minX+maxX)/2;view.z=s?.z??(minZ+maxZ)/2;view.zoom=s?8:fit()
  if(!s&&view.inset&&view.width)view.x-=view.inset/2*(maxX-minX)/(.94*view.width*view.zoom)
  // In a race the chart opens on the course.
  const c=race&&raceById.get(race.id)
  if(c){const xs=c.gates.map(q=>q[0]),zs=c.gates.map(q=>q[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...zs)-Math.min(...zs)
   view.x=(Math.max(...xs)+Math.min(...xs))/2;view.z=(Math.max(...zs)+Math.min(...zs))/2;view.zoom=clamp(.72*Math.min((maxX-minX)/w,(maxZ-minZ)/h),1,60)}
 }
 // Prepare the view the helm opens on without changing a chart that
 // someone is still reading. The worker keeps it until we sail off it.
 function prepare(s,race,low){
  if(!paper)return
  const view={width:innerWidth,height:innerHeight}
  center(race?null:s,race,view)
  prepareView(view,low)
 }
 function prepareView({x,z,zoom,width=map.width,height=map.height},low){
  if(!paper||!width||!height)return
  paper.prepare({x,z,width,height,scale:scaleAt(width,height,zoom)},chartRatio(width,low,devicePixelRatio))
 }
 function pan(dx,dz){
  if(dx||dz){inputUntil=performance.now()+120;pauseUploads()}
  map.x=clamp(map.x-dx/map.scale,Math.min(minX,surveyEnds.west),easternLimit(-7600,maxX));map.z=clamp(map.z-dz/map.scale,Math.min(minZ,-19200),Math.max(maxZ,surveyEnds.south))
 }
 function select(x,y){
  const p=point(map,x,y),port=nearest(p,chart.ports),pier=piers.find(q=>Math.hypot(q.landX-p.x,q.landZ-p.z)*map.scale<hand()||range(q,p)*map.scale<hand())
  if(pier)return pier
  const label=labels.find(r=>Math.abs(x-r.x)<r.w&&Math.abs(y-r.y+6)<12+(r.h||0))
  if(label?.post||label?.place||label?.wonder||label?.cave){
   const q=label.post||label.place||label.wonder||label.cave
   return chart.water(q.x,q.z)?{x:q.x,z:q.z,name:q.name}:{x:p.x,z:p.z,name:q.name,land:q}
  }
  const site=sites.find(q=>Math.hypot(x-q.x,y-q.y)<hand())?.site||label?.site
  return site?{site}:range(port,p)*map.scale<hand()?port:label?.port||(chart.water(p.x,p.z)?p:null)
 }
 function route(s,p){
  const path=plot(chart,s,p)
  return path.length&&path.length<=48?path:[]
 }
 // How near the pointer has to be to a thing to mean it.
 function hand(){return 17*grow}
 const named=(x,y)=>labels.find(r=>Math.abs(x-r.x)<r.w&&Math.abs(y-r.y+6)<13+(r.h||0))
 function marked(x,y,m){
  if(!m)return false
  const dx=x-map.width/2-(m.x-map.x)*map.scale,dy=y-map.height/2-(m.z-map.z)*map.scale
  return Math.hypot(dx,dy)<9||Math.hypot(dx,dy+25)<15
 }
 function target(x,y){
  const raw=point(map,x,y),hit=named(x,y)
  // A harbour badge is painted above the ships, including steamers at
  // the same coordinates. Hit-test it in that same order.
  if(hit?.port||hit?.post){
   const {x,z,name}=hit.port||hit.post
   return {x,z,name}
  }
  const ship=contacts.findLast(o=>Math.hypot(x-o.x,y-o.y)<15*grow)
  if(ship)return ship.target
  const foundSite=sites.find(o=>Math.hypot(o.x-x,o.y-y)<hand()),site=hit?.site||foundSite?.site
  if(site)return {x:site.x,z:site.z,name:hit?.siteName||foundSite?.name||plans[site.kind]?.name||'Outpost',site}
  if(hit?.echo)return {x:hit.echo.sx,z:hit.echo.sz,name:hit.echo.name}
  const q=hit?.outlaw||hit?.place||hit?.wonder||hit?.cave||hit?.port||hit?.home
  if(q)return {name:q.name,x:q.x,z:q.z}
  return {name:'Waypoint',x:clamp(raw.x,minX,easternLimit(raw.z,maxX)),z:clamp(raw.z,minZ,maxZ)}
 }
 return {draw,survey,prepare,prepareView,pan,zoom,hand,select,route,center,map,named,target,marked,at:(x,y)=>point(map,x,y)}
}
