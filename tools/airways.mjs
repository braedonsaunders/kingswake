// The ways of the seaplanes: where each lies, the run she takes off along and
// comes in on, and how high she goes between them. Writes shared/airWays.js.
//   node tools/airways.mjs [--fields]        (looks for the moorings and runs again)
//   node tools/airways.mjs --field west out  (looks for those of one base only)
import {writeFileSync,existsSync} from 'node:fs'
const out=new URL('../shared/airWays.js',import.meta.url)
if(!existsSync(out))writeFileSync(out,'export const fields={},routes={}\n')
const {World}=await import('../server/world.js'),{lanes}=await import('../shared/lanes.js'),{boatsOf,size}=await import('../shared/traffic.js'),{clear}=await import('../shared/steamCourse.js'),{headOf}=await import('../shared/ferries.js'),{ways}=await import('../shared/steamWays.js')
const {dealerById,place}=await import('../shared/dealers.js'),{ahead,run,course,along}=await import('../shared/flights.js'),{turns}=await import('../shared/steamCourse.js')
const {sin,cos,hypot,atan2,ceil,round,abs,max,min,PI}=Math
const chart=new World().atlas,port=id=>chart.ports.find(p=>p.id===id),pack=o=>[round(o.x*10),round(o.z*10),round(o.yaw*1000)],wrap=a=>atan2(sin(a),cos(a))
const deep=(x,z,d=.9)=>chart.water(x,z)&&chart.height(x,z)<-d
// Whatever else goes about on the water, as points to keep away from.
function busy(x,z,R){
 const p=[];const add=(a,b)=>{if(hypot(a-x,b-z)<R)p.push([a,b])}
 const walk=(a,b,c,d)=>{const n=ceil(hypot(c-a,d-b)/20)||1;for(let i=0;i<=n;i++)add(a+(c-a)*i/n,b+(d-b)*i/n)}
 for(const l of lanes)for(let i=2;i<l[2].length;i+=2)walk(l[2][i-2],l[2][i-1],l[2][i],l[2][i+1])
 for(const list of Object.values(ways))for(const [,f] of list)for(let i=3;i<f.length;i+=3)walk(f[i-3]/10,f[i-2]/10,f[i]/10,f[i+1]/10)
 for(let i=Math.floor((x-R)/size);i<=Math.floor((x+R)/size);i++)for(let j=Math.floor((z-R)/size);j<=Math.floor((z+R)/size);j++)for(const b of boatsOf(chart,i,j))for(const q of b.loop.p)add(q[0],q[1])
 return p
}
const cleared=(near,x,z,r)=>{for(const [a,b] of near)if(abs(a-x)<r&&abs(b-z)<r&&hypot(a-x,b-z)<r)return false;return true}
// How high whatever stands there reaches. Every wood is taken to be a tall one.
// Boats she can see from far off, and near the run she looks where she is going.
const tops=(x,z,low)=>{const b=chart.bounds;if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return 0;const h=chart.height(x,z);return h>-.4?h+26:low?-9:16}
function field(id){
 const s=dealerById.get('hangar.'+id),near=busy(s.x,s.z,2300),heads=chart.ports.filter(p=>hypot(p.x-s.x,p.z-s.z)<2000).map(p=>headOf(chart,p.id)).filter(Boolean)
 const free=o=>heads.every(h=>clear(h,o)),taken=[...s.bays,...s.out]
 const moors=[]
 for(let u=-100;u<=100;u+=5)for(let v=-30;v>=-250;v-=5)for(const lean of [0,.6,-.6,1.2,-1.2]){
  const o={...place(s,u,v),yaw:wrap(lean-s.yaw)};if(!free(o)||taken.some(b=>hypot(b.x-o.x,b.z-o.z)<14))continue
  let ok=true;for(let a=0;a<12&&ok;a++)for(const r of [3,8])ok&&=deep(o.x+r*sin(a*PI/6),o.z-r*cos(a*PI/6),1)
  if(ok)moors.push({o,cost:hypot(u-24,v+36)+abs(lean)*9})
 }
 moors.sort((a,b)=>a.cost-b.cost)
 const way=(p,q,past=()=>true)=>{let best=null;for(const R of [22,16,12]){let k=-1;for(const c of turns(p,q,R)){k++;if(best&&c.L>=best.L)continue;let ok=true;const n=ceil(c.L/5);for(let i=0;i<=n&&ok;i++){const o=c.at(c.L*i/n);ok=free(o)&&deep(o.x,o.z)&&deep(o.x+4*cos(o.yaw),o.z+4*sin(o.yaw))&&deep(o.x-4*cos(o.yaw),o.z-4*sin(o.yaw))&&taken.every(b=>hypot(b.x-o.x,b.z-o.z)>9)}if(ok&&past(c))best={L:c.L,R,k,at:c.at}}if(best)break}return best}
 const strip=(landing,cost)=>{
  const list=[]
  for(let dx=-1300;dx<=1300;dx+=50)for(let dz=-1300;dz<=1300;dz+=50){
   const x=s.x+dx,z=s.z+dz;if(!deep(x,z,1.2))continue
   for(let h=0;h<24;h++){
    const o={x,z,yaw:wrap(h*PI/12)},a=landing?run.touch-20:-10,b=landing?run.out+15:run.off+45;let ok=free(o)&&free(ahead(o,b))
    for(let d=a;d<=b&&ok;d+=12)for(const w of [-16,0,16]){const q=ahead(o,d);if(!deep(q.x+w*cos(o.yaw),q.z+w*sin(o.yaw),1.2)){ok=false;break}}
    if(landing)for(let d=40;d<900&&ok;d+=20){const q=ahead(o,run.touch-d);for(const w of [-22,0,22])ok&&=tops(q.x+w*cos(o.yaw),q.z+w*sin(o.yaw),d<420)<d*d*.082/(d+70)-(d<420?1:4)}
    else for(let d=20;d<900&&ok;d+=20){const q=ahead(o,run.off+d);for(const w of [-22,0,22])ok&&=tops(q.x+w*cos(o.yaw),q.z+w*sin(o.yaw),d<360)<d*d*.105/(d+70)-(d<360?1:4)}
    if(!ok)continue
    let crossed=0;for(let d=max(0,a);d<=b;d+=14){const q=ahead(o,d);if(!cleared(near,q.x,q.z,24))crossed++}
    const e=landing?ahead(o,run.out):o;list.push({o,crossed,cost:hypot(e.x-s.x,e.z-s.z)+crossed*90})
   }
  }
  return list.sort((a,b)=>a.cost-b.cost)
 }
 const offs=strip(false),ins=strip(true),within=(list,go)=>{let won=null;for(const r of list.slice(0,400)){if(won&&r.crossed*90>won.cost)continue;const w=go(r.o);if(w&&w.L<1500&&(!won||w.L+r.crossed*90<won.cost))won={...r,w,cost:w.L+r.crossed*90}}return won}
 // Three of them can lie there at once, and nobody has to taxi through anybody.
 let slots=[],go,back
 for(let first=0;first<moors.length&&slots.length<3;first+=9){
  go=within(offs,o=>way(moors[first].o,o));back=go&&within(ins,o=>way(ahead(o,run.out),moors[first].o));slots=[];if(!back)continue
  const lines=[],past=w=>slots.every(q=>{for(let s=0;s<=w.L;s+=3){const o=w.at(s);if(hypot(o.x-q.o.x,o.z-q.o.z)<13)return false}return true})
  for(const m of moors.slice(first)){
   if(slots.length===3)break
   if(slots.some(q=>hypot(q.o.x-m.o.x,q.o.z-m.o.z)<17)||lines.some(l=>l.some(q=>hypot(q.x-m.o.x,q.z-m.o.z)<13)))continue
   const a=way(m.o,go.o,past),b=a&&way(ahead(back.o,run.out),m.o,past);if(!b)continue
   slots.push({o:m.o,a,b});lines.push([a,b].flatMap(w=>Array.from({length:ceil(w.L/3)},(_,i)=>w.at(i*3))))
  }
  if(first>150)break
 }
 if(slots.length===3){
  console.log(id,'· off',pack(go.o).join(),'crossed',go.crossed,'· in',pack(back.o).join(),'crossed',back.crossed,'· moorings',slots.map(q=>pack(q.o).join()+' taxi '+round(q.a.L)+' and '+round(q.b.L)).join(' · '))
  return {run:pack(go.o),land:pack(back.o),moor:slots.map(q=>pack(q.o)),out:slots.map(q=>[q.a.R,q.a.k]),back:slots.map(q=>[q.b.R,q.b.k])}
 }
 throw new Error('Nowhere to land at '+id+' · '+moors.length+' moorings, '+offs.length+' ways off, '+ins.length+' ways in')
}
if(process.argv[2]==='--field'){writeFileSync(process.argv[4],JSON.stringify(field(process.argv[3])));process.exit()}
const kept=(await import('../shared/airWays.js')).fields,fields={};for(const id of ['west','drift','tarn','crown'])fields[id]=kept[id]&&!process.argv.includes('--fields')?kept[id]:field(id)
writeFileSync(out,'export const fields='+JSON.stringify(fields)+',routes={}\n')
// Between two of them she passes over a town or two, and turns where she can.
const R=280
const to=(a,b)=>atan2(b.x-a.x,-(b.z-a.z))
function flight(a,b,names,low=62,slot=[0,0]){
 const A=fields[a],B=fields[b],un=q=>({x:q[0]/10,z:q[1]/10,yaw:q[2]/1000}),from=ahead(un(A.run),run.turn),last=ahead(un(B.land),run.touch-run.final)
 const pts=names.map(n=>typeof n==='string'?{x:port(n).x,z:port(n).z}:n),via=pts.map((p,i)=>{const w=pts[i-1]||from,e=pts[i+1]||last;return {x:p.x,z:p.z,yaw:p.yaw??to(w,e)}})
 const f={a,b,slot,via:via.map(pack),turn:[],R,h:0};let q=from
 // The shortest way round that has nothing standing in it, up from the water and down to it.
 const stops=[...f.via.map(un),last]
 for(const [i,p] of stops.entries()){
  let k=-1;const all=[];for(const c of turns(q,p,R)){k++;let bad=0;const o={}
   for(let s=0;s<c.L;s+=20){Object.assign(o,c.at(s));const up=i?1e9:run.turn-run.off+s,dn=i<stops.length-1?1e9:c.L-s+run.final;const y=min(200,up*up*.105/(up+70),dn*dn*.082/(dn+70));for(const w of [-22,0,22])if(y<tops(o.x+w*cos(o.yaw),o.z+w*sin(o.yaw),min(up,dn)<400))bad++}
   all.push({k,cost:c.L+bad*400})}
  all.sort((a,b)=>a.cost-b.cost);f.turn.push(all[0].k);q=p
 }
 for(f.h=low;f.h<330;f.h+=6){
  const c=course(f,A,B),o={};let ok=true,low=1e9
  for(let s=c.off+60;s<c.touch-60&&ok;s+=16){c.find(s,o);for(const w of [-22,0,22]){const near=s<c.off+340||s>c.touch-400,y=c.high(s)-tops(o.x+w*cos(o.yaw),o.z+w*sin(o.yaw),near);low=min(low,y);if(y<(near?0:s<c.off+900||s>c.touch-1000?3:12)){ok=false;f.bad=[round(s),round(c.L),round(y),round(o.x),round(o.z)]}}}
  if(ok){delete f.bad;if(a!==b)console.log(a+'>'+b,names.map(n=>n.id||n.name||n).join(' '),'·',(c.L/1000).toFixed(1)+' km',round(c.T)+' s at '+f.h+' m');return f}
 }
 throw new Error('Too low from '+a+' to '+b+' · '+f.bad)
}
// A turn round a town, for the pleasure of it.
const round_=(id,r,hand,first=0,n=4)=>{const p=port(id);return Array.from({length:n},(_,i)=>{const a=first+hand*i*2*PI/4;return {name:id+i,x:p.x+r*sin(a),z:p.z-r*cos(a),yaw:wrap(a+hand*PI/2)}})}
const best=(id,extra,options)=>{let won=null;for(const v of options){let f;try{f=flight(id,id,[...extra,...v])}catch{continue}const c=course(f,fields[id],fields[id]);if(!won||f.h*6+c.T<won.cost)won={f,cost:f.h*6+c.T}}if(!won)throw new Error('No turn over '+id);console.log('round',id,round(course(won.f,fields[id],fields[id]).T)+' s at '+won.f.h+' m');return won.f}
const circles=(id,r)=>[1,-1].flatMap(h=>[0,PI/2,PI,-PI/2].map(a=>round_(id,r,h,a)))
const routes={
 mail:{stay:70,legs:[flight('west','drift',['oak','elm'],86,[1,1]),flight('drift','tarn',['kiln'],86,[1,1]),flight('tarn','crown',['pine','bell'],86,[1,1]),flight('crown','tarn',['white'],86,[1,2]),flight('tarn','drift',['rook','ash'],86,[2,2]),flight('drift','west',['salt','saint','lamp','cairn'],86,[2,1])]},
 // Over Bear Landing and home by the narrows.
 west:{stay:40,legs:[best('west',[{name:'Bear Landing',x:-19660,z:-860,yaw:PI/2}],circles('west',600).map(c=>[c[0],c[2]]))]},
 drift:{stay:40,legs:[best('drift',[],circles('drift',620))]},
 tarn:{stay:40,legs:[best('tarn',[],circles('tarn',560))]},
 crown:{stay:40,legs:[best('crown',[],circles('crown',600))]}
}
// When each of them sets out, so that nobody meets the mail on the water.
Object.assign((await import('../shared/airWays.js')).fields,fields);Object.assign((await import('../shared/airWays.js')).routes,routes)
const {flights,flightAt,routeOf}=await import('../shared/flights.js'),mail=flights.filter(f=>f.line==='mail'),step=routeOf('mail').P/mail.length
for(const f of flights)if(f.line!=='mail'){
 const r=routeOf(f.line),post=[];for(let t=0;t<step;t+=.5)post.push(mail.map(m=>flightAt(chart,m,t,{},{})).filter(o=>!o.air||o.y<30).map(o=>({x:o.x,z:o.z})))
 const way=[],fly=r.parts[1];for(let q=0;q<r.P;q+=.5)way.push(q<fly.t?null:along(fly.c,q-fly.t,{}))
 let won=null
 for(let late=0;late<r.P;late+=6){
  let least=1e9;for(let i=0;i<post.length&&least>(won?.least||0);i++){const o=way[Math.floor(((i*.5+late)%r.P)*2)%way.length];if(o&&o.y<30)for(const m of post[i])least=min(least,hypot(o.x-m.x,o.z-m.z))}
  if(!won||least>won.least)won={late,least}
 }
 routes[f.line].late=won.late;console.log(f.line,'sets out',won.late,'s in, never nearer to the mail than',round(won.least)+' m')
}
writeFileSync(out,'// Written by tools/airways.mjs. Decimetres, and thousandths of a radian.\nexport const fields='+JSON.stringify(fields)+'\nexport const routes='+JSON.stringify(routes)+'\n')
