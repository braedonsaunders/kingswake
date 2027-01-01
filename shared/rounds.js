// Where everybody in a street is, and why. A round is a string of errands:
// so long to get there, the rest of the time to do it. No two rounds are the
// same, and the clock alone decides them, so the server and every player agree
// on where a person stands without a word being sent about it.
import {streetRandom as seeded} from './streets.js'
import {weatherAt} from './skies.js'
import {calendar} from './season.js'
import {watches} from './anchorStreets.js'
const {hypot,sin,cos,atan2,abs,min,max,floor,ceil,round,PI}=Math
const cell=.75,slot=43,errands=12
// What is worth doing after dark, and what is only worth doing then.
const late={warm:3.4,gaze:1.3,chat:1,browse:.3,read:.15,tend:.1,mend:.4,tally:.6,lift:.6,knock:1.6,draw:.7},early={warm:.3}
const known=new WeakMap()

const flat=(i,j)=>(i+128)*1024+j+640
function ground(d){
 const deck=d.paved,free=new Uint8Array(1<<18),room=new Uint8Array(1<<18)
 // Everybody who never leaves their spot is walked around, not through.
 const fixed=d.npc.map(n=>d.local(n.x,n.z)),hall=d.lots.find(l=>l.hall),great=d.lots.find(l=>l.great)
 function open(x,z){
  if(!deck(x,z))return false
  const y=d.level(x,z);if(y<.6||y<1&&abs(x)<4)return false
  // The room across from the inn is for whoever has come to see it.
  if(hall&&abs(x-hall.x)<hall.w/2+.1&&abs(z-hall.z)<hall.d/2)return false
  if(great&&abs(x-great.x)<great.w/2+.1&&abs(z-great.z)<great.d/2+.2)return false
  for(const n of fixed)if(hypot(n.x-x,n.z-z)<1.15)return false
  for(const [u,v] of [[0,0],[.42,0],[-.42,0],[0,.42],[0,-.42]]){
   const p=d.world(x+u,z+v)
   if(d.blocked(p.x,p.z)||!deck(x+u,z+v)||abs(d.level(x+u,z+v)-y)>.34)return false
  }
  return true
 }
 // Both are worked out where somebody asks, and kept: 0 for not asked yet.
 const at=(i,j)=>{if(i<-128||i>127||j<-640||j>383)return false;const k=flat(i,j);return (free[k]||(free[k]=open(i*cell,j*cell)?2:1))===2}
 // Nobody hugs a wall who could walk down the middle.
 const cost=(i,j)=>{const k=flat(i,j);let v=room[k];if(!v){v=1;for(let n=0;n<4;n++){const a=n<2?1-2*n:0,b=n<2?0:5-2*n;if(!at(i+a,j+b))v+=55;else if(!at(i+2*a,j+2*b))v+=18}room[k]=v}return .99+v*.01}
 const clear=(ax,az,bx,bz)=>{const n=ceil(hypot(bx-ax,bz-az)/.4);for(let k=1;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(!at(round(x/cell),round(z/cell)))return false}return true}
 const near=(x,z,r=2)=>{let best=null;const I=round(x/cell),J=round(z/cell);for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++)if(at(i,j)){const n=hypot(i*cell-x,j*cell-z);if(!best||n<best.n)best={i,j,n}}return best}
 return {at,cost,clear,near}
}
const field={best:new Float64Array(1<<18),back:new Int32Array(1<<18),stamp:new Int32Array(1<<18),rank:new Float64Array(1<<17),item:new Int32Array(1<<17),count:0}
// Shortest pleasant way from one spot to another, then pulled straight.
export function way(map,a,b){
 const from=map.near(a.x,a.z),to=map.near(b.x,b.z);if(!from||!to)return null
 // Flat arrays, stamped with the number of the search, so nothing is cleared.
 const {best,back,stamp}=field,mark=++field.count,goal=flat(to.i,to.j),start=flat(from.i,from.j)
 let size=0,found=false,count=0;const {rank,item}=field
 const push=(f,n)=>{let k=size++;while(k){const p=k-1>>1;if(rank[p]<=f)break;rank[k]=rank[p];item[k]=item[p];k=p}rank[k]=f;item[k]=n}
 const pop=()=>{const top=item[0],f=rank[--size],n=item[size];let k=0;for(;;){let c=2*k+1;if(c>=size)break;if(c+1<size&&rank[c+1]<rank[c])c++;if(rank[c]>=f)break;rank[k]=rank[c];item[k]=item[c];k=c}rank[k]=f;item[k]=n;return top}
 stamp[start]=mark;best[start]=0;back[start]=-1;push(0,start)
 while(size&&count++<9000){
  const k=pop();if(k===goal){found=true;break}
  const i=(k>>10)-128,j=(k&1023)-640,g=best[k]
  for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){
   if(!u&&!v||!map.at(i+u,j+v)||u&&v&&!(map.at(i+u,j)&&map.at(i,j+v)))continue
   const n=flat(i+u,j+v),c=g+(u&&v?1.414:1)*map.cost(i+u,j+v)
   if(stamp[n]!==mark||c<best[n]-1e-6){stamp[n]=mark;best[n]=c;back[n]=k;push(c+hypot(i+u-to.i,j+v-to.j),n)}
  }
 }
 if(!found)return null
 const cells=[];for(let k=goal;k>=0;k=back[k])cells.push([((k>>10)-128)*cell,((k&1023)-640)*cell])
 cells.reverse()
 const line=[[a.x,a.z]];let last=0
 while(last<cells.length-1){let n=last+1;for(let k=min(cells.length-1,last+26);k>n;k--)if(map.clear(...cells[last],...cells[k])){n=k;break}last=n;line.push(cells[n])}
 line[line.length-1]=[b.x,b.z]
 // Corners are walked round, not turned on.
 const out=[line[0]]
 for(let k=1;k<line.length-1;k++){
  const [x,z]=line[k],[px,pz]=line[k-1],[nx,nz]=line[k+1],p=hypot(px-x,pz-z),n=hypot(nx-x,nz-z),r=min(.95,p*.45,n*.45)
  const A=[x+(px-x)*r/p,z+(pz-z)*r/p],B=[x+(nx-x)*r/n,z+(nz-z)*r/n]
  for(let s=0;s<=4;s++){const t=s/4,q=1-t;out.push([q*q*A[0]+2*q*t*x+t*t*B[0],q*q*A[1]+2*q*t*z+t*t*B[1]])}
 }
 out.push(line.at(-1))
 const run=[0];for(let k=1;k<out.length;k++)run.push(run[k-1]+hypot(out[k][0]-out[k-1][0],out[k][1]-out[k-1][1]))
 return {points:out,run,length:run.at(-1)}
}
// Everything in a town that a person might have a reason to stop at.
function reasons(d,map){
 const list=[]
 const add=(act,x,z,lx,lz,weight=1,o={})=>{
  const c=map.near(x,z,1);if(!c)return
  const p={act,x:c.i*cell,z:c.j*cell,weight,...o};if(list.some(q=>hypot(q.x-p.x,q.z-p.z)<1.15))return
  p.a=atan2(p.x-lx,p.z-lz);list.push(p)
 }
 for(const s of d.lots){
  const a=s.a||0,c=cos(a),n=sin(a),at=(u,v)=>[s.x+c*u+n*v,s.z-n*u+c*v]
  if(s.type==='stall'||s.type==='fishbench')for(const u of [-1.05,.75])add('browse',...at(u,s.d/2+.85),...at(u,0),3.2,{trade:1})
  else if(s.type==='well')for(let k=0;k<4;k++)add(k%2?'gaze':'chat',s.x+sin(k*PI/2+.4)*(s.w/2+1.1),s.z+cos(k*PI/2+.4)*(s.w/2+1.1),s.x,s.z,1.5)
  else if(s.type==='fire')add('warm',s.x-Math.sign(s.x||1)*1.15,s.z+.5,s.x,s.z,.7)
  else if(s.type==='cargo'){add('tally',...at(0,s.d/2+.85),s.x,s.z,1.7,{work:1});add('lift',...at(-.6,-s.d/2-.85),s.x,s.z,1.2,{work:1})}
  else if(s.type==='nets'||s.type==='rack')add('mend',...at(0,s.d/2+.85),s.x,s.z,1.6,{work:1})
  else if(s.type==='cart')add('lift',...at(-s.w/2-.8,0),s.x,s.z,1.5,{work:1})
  else if(s.type==='planter')add('tend',...at(0,s.d/2+.75),s.x,s.z,1)
  else if(s.type==='charter')add('read',...at(0,s.d/2+.9),s.x,s.z,1.2,{trade:1})
  else if(s.type==='crane')add('tally',...at(0,s.d/2+.9),s.x,s.z,1,{work:1})
  else if(s.shop){
   const q=s.shop.counters[0]
   const [x,z]=at(0,s.d/2+1.4),step=map.near(x,z,1.5)
   const porch=step&&{x:step.i*cell,z:step.j*cell,a,act:'read'}
   add('browse',...at(q.x,q.z+1.55),...at(q.x,q.z),5,{trade:1,shop:s.shop.id,porch})
  }
  else if(s.type==='house'&&s.use!=='outskirts')add('knock',...at(0,s.d/2+.72),...at(0,0),s.use==='inn'?1.3:.75)
 }
 // Enough of them to be embarrassing, and room in the middle for a pear.
 if(d.boards)for(const [u,v] of [[-1.75,1.7],[1.9,1.45]])add('gaze',d.boards.u+u,d.boards.v+v,d.boards.u,d.boards.v,1.5)
 for(const p of d.piers){const z=p.front-1.7;if(p.y===p.end){add('gaze',p.x-p.w*.25,z,p.x-p.w*.25,z+20,1.8);add('gaze',p.x+p.w*.24,z-9,p.x+30*Math.sign(p.x||1),z-9,1)}}
 for(const s of d.front?.spots||[])add(s.act,s.x,s.z,s.lx,s.lz,s.weight,{work:s.work,trade:s.trade})
 // A few open places where two people who have met can stop and talk.
 const mid=[],z0=d.street-2,z1=d.back+2
 for(const [x,z] of [[-2.2,z0-3],[2.4,(z0+z1)/2],[-3.1,(z0+z1)/2-6],[2.1,z1+3],[-2.3,d.quay?2.6:0],[2.9,1.2],[0,d.high-4],[1.6,d.tip-15],[-1.5,z0-15],[2.5,z1+12]]){
  const c=map.near(x,z,2);if(!c)continue
  const X=c.i*cell,Z=c.j*cell;if(!map.at(c.i+1,c.j)||!map.at(c.i-1,c.j)||mid.some(q=>hypot(q.x-X,q.z-Z)<3.5)||list.some(q=>hypot(q.x-X,q.z-Z)<1.9))continue
  mid.push({act:'chat',x:X,z:Z,ends:[-1,1].map(f=>({act:'chat',x:X+f*.52,z:Z,a:f*PI/2}))})
 }
 return {list,mid}
}
// The doorway, the middle of the bar and the seats by the fire
// must stay clear. Spread the first few out, then fill the gaps on busy days.
function standingRoom(d,map,inn){
 const {bar,table,fireSeats}=inn.room,s=sin(bar.a),c=cos(bar.a),places=[],floor=[]
 const keep=[...fireSeats,[bar.x+1.36*s,bar.z+1.36*c]]
 for(let u=-inn.w/2+.6;u<inn.w/2-.5;u+=.4)for(let v=-inn.d/2+.6;v<inn.d/2-.5;v+=.4){
  const x=inn.x+u,z=inn.z+v,across=(u-bar.x)*c-(v-bar.z)*s,front=(u-bar.x)*s+(v-bar.z)*c
  if(abs(u)<.86&&v>-.2||abs(u-table.x)<table.w/2+.28&&abs(v-table.z)<1.43)continue
  if(abs(across)<bar.w/2+.32&&front<.88||keep.some(([a,b])=>hypot(u-a,v-b)<.82))continue
  const near=map.near(x,z,1)
  if(!near||near.n>.6)continue
  if([[.35,0],[-.35,0],[0,.35],[0,-.35]].some(([a,b])=>{const p=d.world(x+a,z+b);return d.blocked(p.x,p.z)}))continue
  floor.push({x,z,bar:front<1.6&&abs(across)<bar.w/2,gap:1.6})
 }
 const door={x:inn.x,z:inn.z+inn.d/2+1}
 while(places.length<10&&floor.length){
  floor.sort((a,b)=>b.gap-a.gap||b.bar-a.bar)
  const p=floor.shift()
  if(p.gap<.79)break
  if(!way(map,door,p))continue
  places.push(p)
  for(const q of floor)q.gap=min(q.gap,hypot(p.x-q.x,p.z-q.z))
 }
 return places
}

// Only daytime errands draw from this list. Families, the night watch,
// shopkeepers and named appointments keep their own timetables.
function company(d,who,places,evening,yearStart){
 const {landX,landZ}=d.port,storm=weatherAt(evening*2400+1330,landX,landZ).storm
 // A weekly market staggered by port and a feast every three lake months.
 const {month,day}=calendar({time:evening*2400+1330,yearStart})
 const busy=(evening+d.seed)%7===0||day===1&&month%3===0
 const rnd=seeded((d.seed^Math.imul(evening+1,0x9e3779b1))>>>0)
 const count=min(places.length,busy?10:7+floor(rnd()*2))-(storm>.65?3:0)
 const list=who.filter(w=>w.home&&w.kind!=='guard').map(w=>{
  const regular=seeded((d.seed^Math.imul(w.index+1,0x85ebca6b))>>>0)()<.24
  return {w,rank:regular?-1:rnd()}
 }).sort((a,b)=>a.rank-b.rank).slice(0,max(0,count))
 const visits=new Map(),free=places.slice(0,list.length)
 for(let i=0;i<list.length;i+=2){
  const p=free.shift(),gap=q=>hypot(p.x-q.x,p.z-q.z)
  free.sort((a,b)=>gap(a)-gap(b))
  const q=free.shift(),turn=evening*10+i
  function invite(j,here,there){
   const a=atan2(here.x-there.x,here.z-there.z)
   const pair=q&&{turn,mate:list[j^1].w.k,first:j===i}
   visits.set(list[j].w.k,{p:here,a,pair,start:1280+(j+rnd())*98/list.length,stay:j===list.length-1?200:80+rnd()*120})
  }
  invite(i,p,q||places[0])
  if(q)invite(i+1,q,p)
 }
 return visits
}

// A harbour can come up fast enough to need its first walker before
// the whole street has been surveyed. The same search can finish in
// one go for an immediate visit. A paused search must not borrow the
// scratch space that way() uses between frames.
const surveys=new WeakMap()
export function prepareRounds(d){
 if(known.has(d))return true
 let job=surveys.get(d)
 if(!job){
  job=survey(d,{stamp:new Uint8Array(field.stamp.length),back:[],count:0})
  surveys.set(d,job)
 }
 return job.next().done
}
export function rounds(d){
 d=d.surveyPlan||d
 const ready=known.get(d)
 if(ready)return ready
 const job=surveys.get(d)||survey(d,field)
 let step
 do step=job.next();while(!step.done)
 return step.value
}
function* survey(d,work){
 const map=ground(d),{list,mid}=reasons(d,map)
 // Which of them can be walked to at all, from the middle of the street.
 const hub=map.near(...(d.square?.hub||[0,(d.street+d.back)/2]),6)
 // A diagonal in way() needs both adjoining squares, so walking the
 // four edges finds exactly the same component. Only build a weighted
 // path later, when somebody actually makes that trip.
 const {stamp,back:queue}=work,mark=++work.count
 if(work!==field)yield
 let end=0
 function visit(i,j){
  const k=flat(i,j)
  if(stamp[k]===mark||!map.at(i,j))return
  stamp[k]=mark;queue[end++]=k
 }
 if(hub)visit(hub.i,hub.j)
 for(let n=0;n<end;n++){
  const k=queue[n],i=(k>>10)-128,j=(k&1023)-640
  visit(i-1,j);visit(i+1,j);visit(i,j-1);visit(i,j+1)
  if(work!==field&&n%128===127)yield
 }
 const reached=p=>{const t=map.near(p.x,p.z);return t&&stamp[flat(t.i,t.j)]===mark}
 const r=itineraries(d,map,list.filter(reached),mid.filter(reached))
 surveys.delete(d);known.set(d,r);return r
}
function itineraries(d,map,ok,talk){
 const who=[],plans=new Map()
 let watch=0
 for(const [k,path] of d.paths.entries()){
  const index=d.npc.length+k,[x,z]=path.points[0],speed=1.02+.075*(index*7%6)
  const near=ok.filter(p=>!p.shop).map(p=>({p,n:hypot(p.x-x,p.z-z)+(path.kind==='guard'&&p.act!=='gaze'?6:0)})).sort((a,b)=>a.n-b.n)
  who.push({k,index,kind:path.kind,speed,shift:(index*13.7)%17,home:near[k%3]?.p||near[0]?.p,legs:new Map()})
  if(d.port.id==='crown'&&path.kind==='guard'){
   const beat=[]
   for(const [x,z,a] of watches[watch++]||[]){
    const p=map.near(x,z,4)
    if(p)beat.push({x:p.i*cell,z:p.j*cell,a,act:'gaze'})
   }
   if(beat.length>1)who.at(-1).beat=beat
  }
 }
 const reach=(slot-9)*1.02/1.3
 // One lap for the whole town: who does what, when, and who meets whom.
 function plan(lap){
  let p=plans.get(lap);if(p)return p
  const rnd=seeded((d.seed^Math.imul(lap+7,0x9e3779b1))>>>0),rows=who.map(()=>[]),busy=Array.from({length:errands+1},()=>new Set())
  for(const [k,w] of who.entries())if(w.home)rows[k][errands]=w.home
  for(let s=0;s<errands;s++){
   const hour=(lap*(errands+1)+s)*slot%2400,taste=hour>1440&&hour<2280?late:early
   const last=k=>s?rows[k][s-1]:who[k].home,left=(errands-s)*reach
   const fit=(k,p)=>(!p.shop||hour>=90&&hour<1200&&who[k].kind!=='guard')&&hypot(p.x-last(k).x,p.z-last(k).z)<reach&&hypot(p.x-who[k].home.x,p.z-who[k].home.z)<left&&!busy[s].has(p)
   const free=who.filter(w=>w.home&&w.kind!=='guard').map(w=>w.k)
   for(const m of talk){
    if(rnd()>.34)continue
    const pair=free.filter(k=>!rows[k][s]&&last(k).act!=='chat'&&fit(k,m));if(pair.length<2)continue
    const a=pair.splice(floor(rnd()*pair.length),1)[0],b=pair[floor(rnd()*pair.length)],turn=floor(rnd()*1e6)
    rows[a][s]={...m.ends[0],mate:b,turn,first:true};rows[b][s]={...m.ends[1],mate:a,turn};busy[s].add(m)
   }
   for(const w of who){
    if(!w.home||w.beat||rows[w.k][s])continue
    let sum=0;const from=last(w.k),choice=ok.filter(p=>p!==from&&fit(w.k,p)&&!(rows[w.k][s-2]===p)).map(p=>{
     const far=hypot(p.x-from.x,p.z-from.z),n=p.weight*(taste[p.act]??1)*(w.kind==='smith'&&p.work?2.2:w.kind==='merchant'&&p.trade?2:w.kind==='guard'?(p.act==='gaze'?3:p.act==='warm'?2:.12):1)*(far<6?.3:far>14?1.5:1)
     sum+=n;return [p,n]})
    let at=rnd()*sum,pick=from;for(const [p,n] of choice){at-=n;if(at<=0){pick=p;break}}
    rows[w.k][s]=pick;busy[s].add(pick)
   }
  }
  plans.set(lap,p=rows);for(const k of plans.keys())if(abs(k-lap)>2)plans.delete(k)
  return p
 }
 // The errand somebody is on at a moment: what it is, and how to get to it.
 // After a robbery the next customers stop outside to read the sign.
 function stop(p,start,shops){
  const b=p.shop&&shops?.[p.shop]
  return p.porch&&b?.until>start&&b.alarm?.at<=start?p.porch:p
 }
 function leg(w,n,shops){
  const count=w.beat?.length||errands+1,lap=floor(n/count),s=n-lap*count,row=w.beat||plan(lap)[w.k],start=n*slot+w.shift
  const to=stop(row[s],start,shops),from=s?stop(row[s-1],start-slot,shops):w.beat?.at(-1)||w.home
  let l=w.legs.get(n)
  if(l&&l.from===from&&l.to===to)return l
  const route=to===from?null:way(map,from,to),pace=route?max(w.speed,route.length/(slot-4)):0
  l={to,from,route,pace,walk:route?route.length/pace+1.1:0}
  w.legs.set(n,l);for(const k of w.legs.keys())if(abs(k-n)>1)w.legs.delete(k)
  return l
 }
 function errand(k,now,shops){
   const w=who[k];if(!w?.home)return null
   const t=now-w.shift,n=floor(t/slot),s=t-n*slot,l=leg(w,n,shops)
   if(!l.route||s>=l.walk)return {x:l.to.x,z:l.to.z,a:l.to.a,walk:0,act:l.to.act,errand:l.to,since:s-l.walk,left:slot-s,n}
   // Off slowly, and slower again for the last step.
   const u=s-1.1*(1-Math.exp(-s*1.7))*.65,run=min(l.route.length,max(0,u*l.pace*l.route.length/max(.01,(l.walk-1.1*.65)*l.pace)))
   const {points,run:at}=l.route;let i=1;while(i<at.length-1&&at[i]<run)i++
   const f=(run-at[i-1])/max(.001,at[i]-at[i-1]),[ax,az]=points[i-1],[bx,bz]=points[i]
   return {x:ax+(bx-ax)*f,z:az+(bz-az)*f,a:atan2(ax-bx,az-bz),nx:(bx-ax)/max(.001,at[i]-at[i-1]),nz:(bz-az)/max(.001,at[i]-at[i-1]),walk:min(1,.25+s),act:'',errand:l.to,left:slot-s,n}
 }
 const inn=d.lots.find(l=>l.room),doors=ok.filter(p=>p.act==='knock')
 let places,visits,night,year
 // A straight last step from the street to a spot by the front wall
 // can cut through the jamb. Turn only after clearing the doorway.
 const inside=inn&&{x:inn.x,z:inn.z+inn.d/2-1.35}
 function viaDoor(a,b){
  const first=way(map,a,inside),last=way(map,inside,b)
  if(!first||!last)return null
  const points=first.points.concat(last.points.slice(1)),run=first.run.concat(last.run.slice(1).map(n=>n+first.length))
  return {points,run,length:run.at(-1)}
 }
 function homeward(a,route=(a,b)=>way(map,a,b)){
  const gap=b=>hypot(b.x-a.x,b.z-a.z)
  for(const q of [...doors].sort((p,q)=>gap(p)-gap(q)).slice(0,6)){
   if(inn&&hypot(q.x-inn.x,q.z-inn.z-inn.d/2)<1.7)continue
   const r=route(a,q)
   if(r?.length)return r
  }
 }
 return {who,ok,talk,map,slot,lap:slot*(errands+1),
  at(k,now,shops,yearStart){
   const w=who[k];if(!w?.home)return null
   const hour=((now+155)%2400+2400)%2400-155,off=1240+k*47%145
   if(w.kind==='guard'){
    const p=errand(k,now)
    if(hour>1300&&!p.walk)p.act=p.act==='warm'?'warm':'gaze'
    return p
   }
   if(hour<=off)return errand(k,now,shops)
   if(hour>=1700)return null
   const evening=floor((now+155)/2400)
   if(night!==evening||year!==yearStart){
    places??=inn?standingRoom(d,map,inn):[]
    visits=company(d,who,places,evening,yearStart)
    night=evening;year=yearStart
   }
   // Finish the shift even if friends got there early. Cache both walks,
   // starting at the actual end of the shift, possibly halfway along a leg.
   const visit=visits.get(k),start=visit?max(off,visit.start):off
   if(hour<=start)return errand(k,now,shops)
   if(w.evening!==evening||w.visit!==visit){
    const a=errand(k,evening*2400+start,shops)
    w.out=visit&&viaDoor(a,visit.p)
    w.back=w.out&&homeward(visit.p,viaDoor)
    if(w.back){
     w.arrive=max(1290,min(1420,start+w.out.length/1.32))
     w.leave=min(1600,max(1421,w.arrive+visit.stay),1699-w.back.length/1.32)
     w.stop={x:visit.p.x,z:visit.p.z,a:visit.a,walk:0,act:visit.pair?'chat':'gaze',errand:visit.pair,n:k,indoors:true}
    }else{
     w.out=null;w.leave=start;w.stop=a;w.back=homeward(a)
    }
    w.visit=visit;w.evening=evening
   }
   let run=(hour-w.leave)*1.32,r=w.back
   if(w.out&&hour<w.leave){
    if(hour>=w.arrive)return {...w.stop,since:hour-1290,left:w.leave-hour}
    run=w.out.length*(hour-start)/(w.arrive-start);r=w.out
   }
   if(!r)return hour>1550?null:{...w.stop,walk:0,act:w.stop.act||'gaze',left:9}
   if(run>=r.length)return null
   let i=1;while(i<r.run.length-1&&r.run[i]<run)i++
   const [x,z]=r.points[i-1],[X,Z]=r.points[i],span=max(.001,r.run[i]-r.run[i-1]),nx=(X-x)/span,nz=(Z-z)/span
   return {x:x+nx*(run-r.run[i-1]),z:z+nz*(run-r.run[i-1]),nx,nz,a:atan2(-nx,-nz),walk:1,act:'',n:0,left:r.length-run,supper:!!w.out}
  }}
}

// A flight is laid out once, in street coordinates. The hands that check
// a shot and the eyes that see it read the same clock and the same bends.
export function flightAt(f,now,out){
 if(!f||now<f.at)return null
 const t=now-f.at,back=now-f.until
 const left=back>0?f.len-back*1.12:min(f.len,t*4.25)
 if(left<0)return null
 const path=f.path,e=f.errand
 if(e&&now>=e.at){
  const elapsed=now-e.at,home=elapsed-e.len/2.4-6
  const run=home>0?e.len-home*1.25:min(e.len,elapsed*2.4)
  if(run>0){
   const dx=e.x-path[3],dz=e.z-path[4]
   out.x=path[3]+dx*run/e.len;out.z=path[4]+dz*run/e.len
   out.a=atan2(-dx,-dz)+(home>0?PI:0)
   out.clip=run===e.len?'knock':home>0?'walk':'run';out.run=run===e.len?elapsed:home>0?e.len-run:run
   return out
  }
 }
 let i=3
 while(i<path.length-3&&path[i+2]<left)i+=3
 const dx=path[i]-path[i-3],dz=path[i+1]-path[i-2],u=(left-path[i-1])/max(.001,path[i+2]-path[i-1])
 out.x=path[i-3]+dx*u;out.z=path[i-2]+dz*u
 const moving=left<f.len
 out.a=moving?atan2(-dx,-dz)+(back>0?PI:0):f.face
 out.clip=moving?back>0?'walk':'run':back>-15?f.after:t>7&&f.pose==='clap'?'huddle':f.pose
 out.run=moving?back>0?f.len-left:left:t
 return out
}

// A missed errand waits. Make up the time gradually on the next round.
export function streetTime(law,key,now){
 const stop=law?.stops?.[key]
 if(stop&&now>=stop.at)return now-max(0,min(now,stop.until)-stop.resume-max(0,now-stop.until)*.32)
 const late=law?.late?.[key]
 return late?now-max(0,(late-now)*.32):now
}

export function stopped(law,key,time){
 const o=law?.stops?.[key]
 return o&&time>=o.at&&time<o.until?o:null
}
