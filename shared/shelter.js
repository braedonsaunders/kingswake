// What a street does when the sky opens. Some have a hood, some have a job, and
// everybody else makes for the nearest awning or their own front door, and
// comes out again a little after it stops, one at a time.
import {rounds,way} from './rounds.js'
import {weatherAt} from './skies.js'
import {downpour} from './attend.js'
const {hypot,sin,cos,atan2,max,min,PI,abs}=Math
const frac=v=>v-Math.floor(v)
const turned=r=>{const points=r.points.slice().reverse(),run=[0];for(let i=1;i<points.length;i++)run.push(run[i-1]+max(.001,hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])));return {points,run,length:run.at(-1)}}
export function makeShelter(d){
 const {map,ok}=rounds(d),{landX:X,landZ:Z}=d.port,spots=[],doors=ok.filter(p=>p.act==='knock')
 // Under a striped awning there is room for one on either side of the door.
 for(const l of d.lots)if(l.type==='house'&&l.use==='shop'){
  const a=l.a||0,c=cos(a),s=sin(a),wide=min(5,l.w-.6)/2-.5
  for(const u of [-wide,-wide+.95,wide-.95,wide]){if(abs(u)<.9)continue;const v=l.d/2+.62,x=l.x+c*u+s*v,z=l.z-s*u+c*v;if(map.near(x,z,1))spots.push({x,z,a:a+PI})}
 }
 const sky=new Map()
 // Sample the same rain front even when arriving halfway through a storm.
 function rain(t){
  if(!sky.has(t)){
   if(sky.size>4096)sky.clear()
   sky.set(t,weatherAt(t,X,Z).rain>downpour)
  }
  return sky.get(t)
 }
 let wet,since,last
 const paths=new Map()
 return {
  look(t){
   const sample=Math.floor(t/2)*2
   if(sample===last)return
   last=sample;since=sample;wet=rain(since)
   const limit=wet?4800:130
   while(since>sample-limit&&rain(since-2)===wet)since-=2
  },
  position(id,time,plan,o){
   this.look(time)
   const p=plan(time),r=frac(o.key*.6180339+.137),q=frac(o.key*.3819+.71)
   if(q<(o.brave||0)||!wet&&time-since>=130)return p
   const dry=wet?Infinity:since+4.01+q*26
   let start=since
   if(!wet){
    if(!rain(start-2))return p
    while(start>since-4800&&rain(start-2))start-=2
   }
   const leave=start+1.01+r*9
   if(time<leave||leave>=since&&!wet)return p
   let row=paths.get(id)
   if(row?.leave!==leave){
    const h={},actual=wet
    wet=true
    const old=since;since=start
    this.seek(h,plan(leave),leave,plan,o);since=old
    wet=actual
    paths.set(id,row={leave,trip:h.cover})
   }
   if(!row.trip)return p
   const h={cover:{...row.trip}}
   const end=max(dry,leave+row.trip.path.length/row.trip.v+.01)
   if(time>=end){
    if(row.end!==end){
     this.seek(h,plan(end),end,plan,o)
     row.end=end;row.back=h.cover
    }
    if(!row.back)return p
    h.cover={...row.back}
   }
   return this.seek(h,p,time,plan,o)
  },
  get wet(){return wet},
  // Where somebody really is, who would be at p if the weather had held.
  // plan(t) is where they would be at another time. key: the same number for the same person.
  seek(h,p,time,plan,{key,slow=false,brave=0,seen=true,own=null,held=0}={}){
   let s=h.cover;const r=frac(key*.6180339+.137),q=frac(key*.3819+.71)
   // Whoever is stopped on the way has not come any further.
   if(s&&held&&s.t0!==undefined)s.t0+=held
   if(s)s.last=time
   if(!s){
    if(!wet||!p||q<brave)return p
    const late=time-since-1-r*9
    if(late<0)return p
    let best=null,far=17
    // Somebody with a house of their own behind them goes into that.
    if(!own)for(const o of spots){const n=hypot(o.x-p.x,o.z-p.z);if(n<far){far=n;best=o}}
    let to=best||own&&{x:own.points[0][0],z:own.points[0][1],a:0};if(!to)for(const o of doors){const n=hypot(o.x-p.x,o.z-p.z);if(!to||n<hypot(to.x-p.x,to.z-p.z))to=o}
    if(!to)return p
    // Whoever has just walked into town finds them there already.
    if(late>24||!seen){h.cover=s={mode:'in',last:time,spot:best,to};}
    else{

     const path=own?turned(own):way(map,p,to);if(!path)return p
     h.cover=s={mode:'go',path,t0:time,v:slow?1.5:2.5+r*.7,last:time,spot:best,to};
    }
   }
   const {to,spot}=s,along=(run,dir)=>{
    const {points,run:at}=s.path;let i=1;while(i<at.length-1&&at[i]<run)i++
    const f=min(1,max(0,(run-at[i-1])/max(.001,at[i]-at[i-1]))),[ax,az]=points[i-1],[bx,bz]=points[i]
    return {x:ax+(bx-ax)*f,z:az+(bz-az)*f,a:dir,at:atan2(ax-bx,az-bz)}
   }
   if(s.mode==='go'){
    const run=(time-s.t0)*s.v;if(run>=s.path.length)s.mode='in'
    else{const o=along(run);return {x:o.x,z:o.z,a:o.at,clip:slow?'walk':'run',run,thing:null,walking:true}}
   }
   if(s.mode==='in'){
    if(!wet&&time-since>4+q*26){
     const T=time+max(6,hypot((p?.x??to.x)-to.x,(p?.z??to.z)-to.z)/1.05),next=plan(T),path=next&&next.x!==undefined&&(own||way(map,to,next))
     if(!path){h.cover=null;return p}
     Object.assign(s,{mode:'back',path,t0:time,span:max(1,T-time)})
    }else return spot?{x:spot.x,z:spot.z,a:spot.a+.25*sin(key*7),clip:['gaze','chat','hear','idle','gaze'][Math.floor(q*5)],run:time-(s.t0||0),thing:null,covered:true}:null
   }
   const f=(time-s.t0)/s.span;if(f>=1){h.cover=null;return p}
   const o=along(f*s.path.length);return {x:o.x,z:o.z,a:o.at,clip:'walk',run:f*s.path.length,thing:null,walking:true}
  }
 }
}

// Cache the path, never the progress along it. Reconstruct departure from the
// weather transition so a newly connected observer sees the same journey.
const caches=new WeakMap()
export function sheltered(d,id,time,plan,options){
 let cache=caches.get(d)
 if(!cache){cache=makeShelter(d);caches.set(d,cache)}
 return cache.position(id,time,plan,options)
}
