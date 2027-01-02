// The tailor at work on the files that ship: a body of any build, a face set on
// it, and clothes cut to fit. Whatever goes wrong here is what somebody would
// see on the quay: a gap at the neck, or an elbow through a sleeve.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {Tailor,unfold} from '../src/tailor.js'
import {kinds,garments,heads,measure,together,tall,wide,dress,facesFor} from '../src/kinds.js'
import {dweller,peoples} from '../shared/peoples.js'
import {seatKnees} from '../src/people.js'
import {outfit} from '../src/wardrobe.js'
import {livery} from '../src/bandColours.js'
import {wardrobe,decent,tidyLook} from '../shared/looks.js'

const file=n=>new URL('../public/folk/'+n,import.meta.url),read=n=>unfold(new Response(readFileSync(file(n)))),kept=new Map(),load=n=>{if(!kept.has(n))kept.set(n,read(n));return kept.get(n)}
const tailor=load('body.bin').then(b=>new Tailor(b)),names=Object.keys(garments)
async function make({sex,people,shape,wear,head,crowd}){
 const w=await Promise.all(wear.map(async n=>({...await load('wear/'+n+'.bin'),no:names.indexOf(n)+2,meta:{kind:garments[n].kind,tall:tall.has(n),wide:wide.has(n)}})))
 return (await tailor).make({sex,people,shape,wear:w,head:head?await load('heads/'+head+'.bin'):null,crowd})
}
const HEAD=255
function sound(o,what){
 const [near,mid,far]=o.levels.map(l=>l.length/3)
 assert.ok(near>9000&&near<48000&&mid<near*.45&&far<mid*.6,what+': '+[near,mid,far])
 assert.ok(o.count<65536&&o.levels.every(l=>l.every(i=>i<o.count)),what+' points at nothing')
 assert.ok(o.position.every(Number.isFinite),what+' is nowhere')
 for(let i=0;i<o.count;i++){let s=0;for(let k=0;k<4;k++){s+=o.skinWeight[i*4+k];assert.ok(o.skinIndex[i*4+k]<19)}assert.equal(s,255,what+' hangs from more or less than a whole skeleton')}
}
// Where a point goes when the head is turned and nodded and the chest stands still.
function turned(o,i,yaw,nod){
 const at=[0,0,0],p=o.position.subarray(i*3,i*3+3),go=m=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r])
 for(let k=0;k<4;k++){
  const w=o.skinWeight[i*4+k]/255;if(!w)continue
  const j=o.skinIndex[i*4+k];let q=go(j===2?o.rest.head:o.rest.chest)
  if(j===2){let [x,y,z]=q;y-=1.54;[y,z]=[y*Math.cos(nod)-z*Math.sin(nod),y*Math.sin(nod)+z*Math.cos(nod)];[x,z]=[x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw)];q=[x,y+1.54,z]}
  for(let c=0;c<3;c++)at[c]+=q[c]*w
 }
 return at
}
// The edges that have a triangle on one side only.
function rims(o){
 const weld=new Map(),id=new Int32Array(o.count);for(let i=0;i<o.count;i++){const k=[0,1,2].map(c=>Math.round(o.position[i*3+c]*2e4)).join()+(o.part[i*4]===HEAD);if(!weld.has(k))weld.set(k,i);id[i]=weld.get(k)}
 const edges=new Map(),l=o.levels[0];for(let i=0;i<l.length;i+=3)for(let j=0;j<3;j++){const a=id[l[i+j]],b=id[l[i+(j+1)%3]];if(a!==b){const k=Math.min(a,b)*65536+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1)}}
 const open=[...edges].filter(e=>e[1]===1).map(([k])=>[Math.floor(k/65536),k%65536]);return {body:open.filter(([a])=>o.part[a*4]!==HEAD),head:open.filter(([a])=>o.part[a*4]===HEAD&&o.part[a*4+3]===3)}
}
const apart=(p,a,b)=>{const d=b.map((v,k)=>v-a[k]),t=Math.max(0,Math.min(1,p.reduce((n,v,k)=>n+(v-a[k])*d[k],0)/(d.reduce((n,v)=>n+v*v,0)||1)));return Math.hypot(...p.map((v,k)=>v-a[k]-d[k]*t))}
test('every head is closed at the neck, however it is turned and whatever body it is on',async()=>{
 const bodies=[{},{weight:1,neck:.6,age:.4},{weight:-1,muscle:-.5,neck:-.8},{muscle:1,shoulders:1}]
 for(const [n,h] of heads.entries()){
  const o=await make({sex:h.sex,people:h.people,shape:h.sex==='c'?{}:bodies[n%bodies.length],wear:[],head:h.id}),{body,head}=rims(o),ring=[...new Set(body.flat())]
  assert.equal(body.length,42,h.id+': the body is open somewhere else as well')
  // The skin of the head goes on for some millimetres under the skin of the neck. It has
  // to do so all the way round, and to go on doing it when they look over their shoulder.
  for(const [yaw,nod] of [[0,0],[.75,.2],[-.6,-.35]]){
   const under=head.map(e=>e.map(i=>turned(o,i,yaw,nod)))
   for(const i of ring){const p=turned(o,i,yaw,nod),far=Math.min(...under.map(([a,b])=>apart(p,a,b)));assert.ok(far<.0095,`${h.id} comes off by ${(far*1000).toFixed(1)} mm at the neck`)}
  }
 }
})
// Rays from outside to the middle of the neck, a third of a degree and a
// millimetre apart. Every one of them has to end on skin.
function pinholes(o,y0,y1,turns=1080){
 const P=o.position,l=o.levels[0],out=[],bins=Array.from({length:turns},()=>[]);let cx=0,cz=0,n=0
 for(let i=0;i<o.count;i++)if(Math.abs(P[i*3+1]-(y0+y1)/2)<.02&&Math.abs(P[i*3])<.07&&Math.abs(P[i*3+2])<.09){cx+=P[i*3];cz+=P[i*3+2];n++}
 cx/=n;cz/=n
 for(let i=0;i<l.length;i+=3){
  const v=[l[i],l[i+1],l[i+2]];if(o.part[v[0]*4]===HEAD&&o.part[v[0]*4+3]!==3)continue
  const p=v.map(k=>[P[k*3]-cx,P[k*3+1],P[k*3+2]-cz]);if(p.every(q=>q[1]<y0)||p.every(q=>q[1]>y1)||p.some(q=>Math.hypot(q[0],q[2])>.24))continue
  let a=p.map(q=>((Math.atan2(q[0],q[2])/2/Math.PI+1)%1)*turns);if(Math.max(...a)-Math.min(...a)>turns/2)a=a.map(x=>x<turns/2?x+turns:x)
  for(let k=Math.floor(Math.min(...a))-1;k<=Math.max(...a)+1;k++)bins[(k+turns)%turns].push(p)
 }
 for(let k=0;k<turns;k++){
  const w=(k+.37)/turns*2*Math.PI,dx=Math.sin(w),dz=Math.cos(w)
  for(let y=y0+.00037;y<y1;y+=.001)if(!bins[k].some(p=>{
   const u=p.map(q=>q[0]*dz-q[2]*dx),h=p.map(q=>q[1]-y),det=(u[1]-u[0])*(h[2]-h[0])-(u[2]-u[0])*(h[1]-h[0]);if(det<1e-13)return false
   const m=((u[2]-u[0])*h[0]-u[0]*(h[2]-h[0]))/det,g=(u[0]*(h[1]-h[0])-(u[1]-u[0])*h[0])/det;return m>=0&&g>=0&&m+g<=1&&p[0][0]*dx+p[0][2]*dz>0
  }))out.push([Math.round(w*57.3),Math.round((y-y0)*1000)])
 }
 return out
}
test('there is no pinhole in anybody’s neck',async()=>{
 for(const h of heads){
  const o=await make({sex:h.sex,shape:{},wear:[],head:h.id}),y=h.marks.mid[1]-.098,q=pinholes(o,y-.05,y+.03)
  assert.ok(q.length<6,`${h.id}: ${q.length} rays go through, the first at ${q[0]}`)
 }
})
// Look at the trunk from all round, and say whether skin is the first thing seen.
function bare(o,from,to){
 const P=o.position,l=o.levels[0],T=[];let seen=0,skin=0
 for(let i=0;i<l.length;i+=3){
  const t=[l[i],l[i+1],l[i+2]];if(t.some(v=>{let b=0;for(let k=1;k<4;k++)if(o.skinWeight[v*4+k]>o.skinWeight[v*4+b])b=k;const j=o.skinIndex[v*4+b];return j>5&&j<11||j>13||j===2}))continue
  const y=t.map(v=>P[v*3+1]);if(Math.max(...y)<from||Math.min(...y)>to)continue;T.push(t)
 }
 for(let r=0;r<9;r++)for(let q=0;q<32;q++){
  const y=from+(to-from)*(r+.5)/9,a=q/32*2*Math.PI+.05,dx=Math.sin(a),dz=Math.cos(a);let best=-1,who=null
  for(const t of T){
   // Seen from above every ray is one point on a line; solve in the plane of the ray.
   const u=t.map(v=>P[v*3]*dz-P[v*3+2]*dx),h=t.map(v=>P[v*3+1]-y),det=(u[1]-u[0])*(h[2]-h[0])-(u[2]-u[0])*(h[1]-h[0]);if(Math.abs(det)<1e-12)continue
   const m=(-u[0]*(h[2]-h[0])+(u[2]-u[0])*h[0])/det,n=(-(u[1]-u[0])*h[0]+u[0]*(h[1]-h[0]))/det;if(m<0||n<0||m+n>1)continue
   const d=t.map(v=>P[v*3]*dx+P[v*3+2]*dz),far=d[0]+(d[1]-d[0])*m+(d[2]-d[0])*n;if(far>best){best=far;who=t[0]}
  }
  if(who!==null){seen++;if(o.part[who*4]<2)skin++}
 }
 return {seen,skin}
}
const builds=[null,{weight:1,belly:1,hips:1,bust:1},{weight:-1,muscle:-1,bust:-1,age:1},{muscle:1,shoulders:1,weight:.3}]
for(const kind of Object.keys(kinds))test(kind+' is whole and decently covered in everything they own',async()=>{
 const t=await tailor
 for(const [style] of kinds[kind].styles.entries()){
  for(const [b,build] of (kinds[kind].sex==='c'?[null]:builds).entries()){
   const look={style,...(build?{body:build}:{})},m=measure(kind,look),o=await make(m),what=`${kind} in ${m.wear.join(' ')}, build ${b}`
   sound(o,what)
   const V=t.shape(m.sex,m.shape),hip=t.mark(V,'thigh1')[1],arm=t.mark(V,'arm1')[1],{seen,skin}=bare(o,hip,hip+(arm-hip)*.74)
   assert.ok(seen>250,what+' '+seen);assert.ok(skin<=2,`${what}: skin shows in ${skin} of ${seen} places`)
  }
  sound({...await make(together(kind,style))},kind+' in a crowd')
 }
})
// A face with fewer corners is still that face. Taken from the middle of each of its triangles,
// the picture there has to be the picture that the whole head has at that place: a mouth that was
// closed over with a piece of eyelid is the same shape and nobody at all.
function astray(whole,less,scale){
 const {p,uv,kind,t0}=whole,C=.006,grid=new Map(),key=(x,y,z)=>x+','+y+','+z,at=v=>[p[v*3]*scale,p[v*3+1]*scale,p[v*3+2]*scale]
 const put=(x,y,z,u,v)=>{const k=key(Math.floor(x/C),Math.floor(y/C),Math.floor(z/C));let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push([x,y,z,u,v])}
 for(let i=0;i<t0.length;i+=3){const [a,b,c]=[t0[i],t0[i+1],t0[i+2]];if([a,b,c].some(v=>kind[v]===1||kind[v]===2))continue
  const [A,B,D]=[at(a),at(b),at(c)];for(const [f,g] of [[1/3,1/3],[.6,.2],[.2,.6],[.2,.2]]){const h=1-f-g,m=k=>A[k]*f+B[k]*g+D[k]*h,w=k=>(uv[a*2+k]*f+uv[b*2+k]*g+uv[c*2+k]*h)/65535;put(m(0),m(1),m(2),w(0)*2,w(1))}}
 let all=0,bad=0
 for(const [A,B,D,q] of less){const [x,y,z]=[0,1,2].map(k=>(A[k]+B[k]+D[k])/3);let near=1e9,off=9
  for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(let l=-2;l<3;l++)for(const o of grid.get(key(Math.floor(x/C)+i,Math.floor(y/C)+j,Math.floor(z/C)+l))||[]){const d=Math.hypot(o[0]-x,o[1]-y,o[2]-z);if(d<near){near=d;off=Math.hypot(o[3]-q[0],o[4]-q[1])}}
  all++;if(off>.05)bad++}
 return bad/all
}
// Four of them have a fringe lying close on the forehead, which counts as either.
const layered=new Set(['w06','w09','w15','w17'])
test('from further off everybody still has their own face',async()=>{
 const crowd=await load('heads/all.bin'),wrong=[]
 for(const [n,h] of heads.entries()){
  const o=await load('heads/'+h.id+'.bin'),a=o.a,s=o.span.p/32767,kind=a.kind
  const take=(p,uv,k,t,v0,from,n,s)=>{const l=[];for(let i=from;i<from+n;i+=3){const v=[t[i]+v0,t[i+1]+v0,t[i+2]+v0];if(v.some(j=>k[j]===1||k[j]===2))continue;l.push([...v.map(j=>[p[j*3]*s,p[j*3+1]*s,p[j*3+2]*s]),[0,1].map(c=>v.reduce((m,j)=>m+uv[j*2+c],0)/3/65535*(c?1:2))])}return l}
  const row=crowd.far[n],sets={near:take(a.p,a.uv,kind,a.t1,0,0,a.t1.length,s),far:take(a.p,a.uv,kind,a.t2,0,0,a.t2.length,s),crowd:take(crowd.a.p,crowd.a.uv,crowd.a.kind,crowd.a.t1,row[0],row[2],row[3],crowd.span.p/32767)}
  for(const [k,l] of Object.entries(sets)){const b=astray(a,l,s);if(b>(k==='near'?.02:.06)*(layered.has(h.id)?5:1))wrong.push(h.id+' '+k+' '+(b*100).toFixed(1)+'%')}
 }
 assert.deepEqual(wrong,[])
})
test('whatever a player picks together out of the wardrobe covers them',async()=>{
 const t=await tailor,list=Object.keys(wardrobe)
 for(const sex of ['m','w'])for(let n=0;n<40;n++){
  const wear=dress(decent([list[(n*7+3)%list.length],list[(n*11+5)%list.length],list[(n*5+1)%list.length]],sex)),shape=builds[n%builds.length]||{}
  const V=t.shape(sex,shape),hip=t.mark(V,'thigh1')[1],arm=t.mark(V,'arm1')[1],o=await make({sex,shape,wear,head:null}),{seen,skin}=bare(o,hip,hip+(arm-hip)*.74)
  assert.ok(seen>250&&skin<=2,`${sex} in ${wear.join(' ')}, build ${n%builds.length}: skin shows in ${skin} of ${seen} places`)
 }
})
test('there is a file for every garment and every face in the book, and a face for every kind',()=>{
 for(const n of names)assert.ok(existsSync(file('wear/'+n+'.bin')),n)
 for(const h of heads)for(const e of ['.bin','.c.ktx2','.n.ktx2'])assert.ok(existsSync(file('heads/'+h.id+e)),h.id+e)
 for(const [kind,k] of Object.entries(kinds)){assert.ok(facesFor(kind).length>=(k.sex==='c'?2:3),kind+' '+facesFor(kind));for(const s of k.styles)for(const n of s.split(' '))assert.ok(garments[n]&&(k.sex==='c'||garments[n].sex.includes(k.sex)),kind+' '+n)}
})
test('every garment knows how far it is to its own hem',async()=>{
 const o=await make({sex:'m',shape:{},wear:['trousers','shirt']}),no=names.indexOf('shirt')+2;let hem=0,middle=0,wild=0
 for(let i=0;i<o.count;i++){if(o.part[i*4]!==no)continue;const d=o.part[i*4+3];if(!d)hem++;else if(d>250)middle++}
 assert.ok(hem>60&&middle>400,`${hem} at the edge, ${middle} away from it`)
 // From one corner of a triangle to the next it changes by no more than they are apart.
 const t=o.levels[0];for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){const a=t[i+j],b=t[i+(j+1)%3];if(o.part[a*4]!==no||o.part[b*4]!==no)continue;const l=Math.hypot(...[0,1,2].map(k=>o.position[a*3+k]-o.position[b*3+k]));if(Math.abs(o.part[a*4+3]-o.part[b*4+3])/255*.04>l+.006)wild++}
 assert.ok(wild<t.length*.004,wild+' jumps')
})
test('breeches go down inside high boots all the way round',async()=>{
 for(const [sex,shape] of [['m',{}],['m',{weight:.6}],['w',{}],['w',{weight:.5,muscle:.3}]]){
  const o=await make({sex,shape,wear:['breeches','riding','shirt']}),legs=names.indexOf('breeches')+2,boot=names.indexOf('riding')+2
  for(const side of [-1,1]){
   const of=n=>{const l=[];for(let i=0;i<o.count;i++)if(o.part[i*4]===n&&o.position[i*3]*side>0)l.push([...o.position.subarray(i*3,i*3+3)]);return l},B=of(boot),L=of(legs),high=Math.max(...B.map(p=>p[1])),rim=B.filter(p=>p[1]>high-.1),cx=rim.reduce((s,p)=>s+p[0],0)/rim.length,cz=rim.reduce((s,p)=>s+p[2],0)/rim.length
   const at=p=>((Math.atan2(p[0]-cx,p[2]-cz)/(2*Math.PI)+1)*12|0)%12,out=Array(12).fill(0),top=Array(12).fill(-9);for(const p of rim){const q=at(p);top[q]=Math.max(top[q],p[1])}
   for(const p of rim)if(p[1]>top[at(p)]-.03)out[at(p)]=Math.max(out[at(p)],Math.hypot(p[0]-cx,p[2]-cz))
   const through=L.filter(p=>{const q=at(p);return p[1]<top[q]-.02&&p[1]>top[q]-.05&&Math.hypot(p[0]-cx,p[2]-cz)>out[q]+.002})
   assert.ok(through.length<4,`${sex} ${JSON.stringify(shape)}: ${through.length} points outside the boot`)
  }
 }
})

test('marsh, deep and cliff folk use the same faces at work and in a fight',async()=>{
 for(const [people,faction] of [['vesk','pines'],['gral','chain'],['krell','gull']]){
  const enemy=livery({faction,index:2,id:47},'raider')
  assert.equal(enemy.people,people)
  assert.deepEqual(enemy,livery({faction,index:2,id:47},'raider'))
  for(const kind of ['lad','rover','deckhand','raider']){
   const look=kind==='raider'?enemy:outfit(kind,()=>.6,people)
   const spec=measure(kind,look),o=await make(spec)
   assert.equal(tidyLook({...look,sex:spec.sex}),null)
   assert.ok(facesFor(kind,people).includes(spec.head))
   assert.ok(o.blink.some(x=>x)&&o.agape.some(x=>x))
   sound(o,people+' '+kind)
   if(people==='krell'){
    assert.ok(spec.wear.includes('folded'))
    const spread=await make({...spec,wear:spec.wear.map(k=>k==='folded'?'spread':k)})
    assert.ok(spread.position.some((x,i)=>i%3===0&&x>1.7))
    assert.deepEqual(spread.rest,o.rest)
   }
  }
 }
})
test('visitors to mixed towns come from all seven peoples',()=>{
 const port={people:['human','elf','dwarf','orc']},p={x:2,z:3}
 const seen=new Set(Array.from({length:1000},(_,i)=>dweller(port,p,i/1000)))
 assert.equal(seen.size,7)
 for(const own of ['vesk','gral'])assert.equal(dweller({people:[own]},p,.88),own)
})
test('six adults and a child per people fit on the same crowd sheet',async()=>{
 const crowd=await load('heads/all.bin')
 assert.equal(crowd.far.length,heads.length)
 assert.ok(crowd.cells**2>=heads.length)
 for(const people of ['vesk','gral','krell']){
  const folk=heads.filter(h=>h.people===people)
  assert.equal(folk.filter(h=>h.sex==='c').length,1)
  for(const sex of ['m','w']){
   const faces=folk.filter(h=>h.sex===sex)
   assert.deepEqual(faces.map(h=>h.age).sort(),[1,2,3])
  }
 }
})
test('a Gral clears the lintel with room for the crest and sits with both feet down',async()=>{
 const {height}=peoples.gral
 for(const h of heads.filter(h=>h.people==='gral'&&h.sex!=='c')){
  const kind=h.sex==='m'?'rover':'deckhand'
  const o=await make(measure(kind,{...outfit(kind,()=>.47,'gral'),face:h.id}))
  let crown=0
  for(let i=0;i<o.count;i++)if(o.part[i*4]===HEAD)crown=Math.max(crown,turned(o,i,0,0)[1]*height)
  assert.ok(crown>2.07&&crown<2.25,h.id+' stands '+crown+' m tall')
 }
 const pose={hips:{position:{y:.52}}}
 for(const side of [-1,1]){
  pose['thigh'+side]={rotation:{x:1.45}}
  pose['calf'+side]={rotation:{x:-1.5}}
 }
 seatKnees(pose,height)
 for(const side of [-1,1]){
  const leg=pose['thigh'+side].rotation.x,shin=leg+pose['calf'+side].rotation.x
  assert.ok(Math.abs(.43*(1-height)+height*(.52-.43*Math.cos(leg)-.43*Math.cos(shin)-.08))<.001)
  assert.ok(Math.abs(shin+.05)<.001)
 }
})

test('the long side of the hide and the net at the belt survive the distance cuts',async()=>{
 for(const kind of ['docker','deckhand']){
  for(const [people,item] of [['orc','pelt'],['gral','seine']]){
   const spec=measure(kind,outfit(kind,()=>.47,people))
   spec.wear=people==='gral'?['tunic','trousers','riding',item]:['smock','breeches','furboots',item]
   const o=await make(spec),id=names.indexOf(item)+2
   sound(o,people+' '+kind)
   for(const level of o.levels){
    let back=1,front=1,pocket=0
    for(const i of level)if(o.part[i*4]===id){
     const x=o.position[i*3],y=o.position[i*3+1],z=o.position[i*3+2]
     if(z>0)back=Math.min(back,y)
     else front=Math.min(front,y)
     if(people==='gral'&&z<-.13&&y<.15&&x>0)pocket++
    }
    if(people==='orc')assert.ok(back+.06<front,kind+' has lost the fall of the hide')
    else assert.ok(pocket>0,kind+' has lost the net')
   }
  }
 }
})

// A sleeve that hangs is all very well until there is a sword in the hand.
test('whoever takes a weapon in a gown or a robe has the sleeves drawn in round the arm',async()=>{
 const t=await tailor,J=['arm1','elbow1','hand1']
 for(const [kind,wear] of [['crone',['boots','gown','apron']],['priest',['robe','boots']],['maid',['gown','boots']]]){
  const spec=measure(kind),sex=spec.sex,V=t.shape(sex,spec.shape,null,'human'),joint=J.map(n=>t.mark(V,n))
  // How much cloth on the arm stands away from it, and how much of it is still hung from the elbow alone though it is low.
  const loose=async tied=>{
   const w=await Promise.all(wear.map(async n=>({...await load('wear/'+n+'.bin'),no:names.indexOf(n)+2,meta:{kind:garments[n].kind,tall:tall.has(n),wide:wide.has(n)}})))
   const o=t.make({sex,shape:spec.shape,wear:w,tied}),gown=names.indexOf(wear.find(n=>['gown','robe'].includes(n)))+2
   let far=0
   for(let i=0;i<o.count;i++){
    if(o.part[i*4]!==gown)continue
    let arm=0;for(let k=0;k<4;k++)if([6,7,14,15].includes(o.skinIndex[i*4+k]))arm+=o.skinWeight[i*4+k]
    const p=[Math.abs(o.position[i*3]),o.position[i*3+1],o.position[i*3+2]]
    if(arm>127&&Math.min(apart(p,joint[0],joint[1]),apart(p,joint[1],joint[2]))>.09)far++
   }
   return far
  }
  const hung=await loose(false),tied=await loose(true)
  assert.ok(hung>40,kind+': a hanging sleeve stands well off the arm, '+hung)
  assert.ok(tied<hung*.12,`${kind}: tied back, ${tied} of ${hung} points still stand off the arm`)
 }
})
