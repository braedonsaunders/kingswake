import {ride} from './webgpu/lakeMotion.js'
import * as T from 'three'
import {Mason,sides,tau,iron,brass} from './portsMason.js'
import {yard,band,moulding,lathe,slab,ringed,sailcloth,canvasFor,tether,grain,oiled,dark,pitch,honey,cream,tarred,rail,bead,scale,mix,add,norm,hash} from './shipwright.js'
import {hang,turns} from './cordage.js'
import {burning} from './flames.js'
import {makePerson} from './people.js'
import {away,present,wear} from './figures.js'

// Small boats, clinker built like the ships: strakes lapped over bent ribs,
// open inside, with the water a hand below the floorboards. Every ferry, yawl,
// tender and the player's own skiff comes from the one set of lines.
// The bow is towards -Z and y=0 is the waterline.
const {sin,cos,abs,min,max,hypot,round,ceil,PI}=Math
const X=[1,0,0],pale=0xb8926a,worn=0x9d8468

// L length, B beam, D draught, F freeboard, rise at the ends. stern is the
// width of a transom against the beam, or 0 for a boat with two sharp ends.
export function openBoat(b,{L,B,D=.32,F=.52,rise=.3,stern=0,strakes=7,paint=oiled,trim=0,floor=.1,ribs=.42,bench=[],inside=pale,head=.2,rowing=[]}){
 const half=L/2,beam=B/2,flat=sin(1.38)**.62
 const width=t=>beam*(t<0||!stern?max(0,1-abs(t)**2.25)**.74:1-(1-stern)*t**2.5)
 const sheer=t=>F+rise*(t<0?1:.66)*abs(t)**2.4
 const base=t=>-D+(t<0?(D+F*.3)*abs(t)**6:stern?D*.72*t**3:D*.55*t**9)
 const at=(side,t,u,pad=0)=>{
  const a=base(t),w=width(t)*sin(u*1.38)**.62/flat
  return [side*max(0,w+pad*min(1,w*9)),a+(sheer(t)-a)*u,half*t*(1-.085*(1-u)*t**4)]
 }
 const level=(t,y)=>max(.001,min(1,(y-base(t))/(sheer(t)-base(t))))
 const within=(t,y,pad=-.03)=>y<base(t)?0:at(1,t,level(t,y),pad)[0]
 const stations=Array.from({length:23},(_,i)=>{const s=i/11-1;return Math.sign(s)*(1-(1-abs(s))**1.35)})
 const normal=(side,t,u)=>{
  const e=.006,a=max(-.985,min(.985,t)),v=max(.03,min(.97,u))
  const p=at(side,a-e,v),q=at(side,a+e,v),r=at(side,a,v-.02),o=at(side,a,v+.02)
  const n=norm([(o[1]-r[1])*(q[2]-p[2])-(o[2]-r[2])*(q[1]-p[1]),(o[2]-r[2])*(q[0]-p[0])-(o[0]-r[0])*(q[2]-p[2]),(o[0]-r[0])*(q[1]-p[1])-(o[1]-r[1])*(q[0]-p[0])])
  return n[0]*side<0?n.map(v=>-v):n
 }
 const lap=.013+.004*F
 for(const side of sides){
  for(let j=0;j<strakes;j++){
   const u=j/strakes,v=(j+1)/strakes,y=at(1,0,(u+v)/2)[1]
   const colour=y<-.02?pitch:j===strakes-1?paint:j===strakes-2&&trim?trim:grain[(j*3+(side>0?1:0))%5]
   const cut=6+round(hash(j,side)*10)
   for(const [from,to] of [[0,cut],[cut,22]]){
    const row=Math.floor(hash(j+from,side*3)*13),slide=hash(j,from),tone=.84+.24*hash(j+from,side+2)
    band(b,'hull',to-from,(i,e)=>{
     const t=stations[from+i],N=normal(side,t,e?v:u)
     return [at(side,t,e?v:u,e?0:lap),e?N:norm(add(N,[0,-.2,0])),half*t/1.8+slide,(row+.06+.88*e)/13,colour,tone*(e?.76:1)]
    })
    // The inside of the same planks, dry and pale above the boards.
    if(v>.12)band(b,'hull',to-from,(i,e)=>{
     const t=stations[from+i],N=normal(side,t,e?v:u).map(v=>-v)
     return [at(side,t,e?v:u,-.012),N,half*t/1.8+slide,(row+.06+.88*e)/13,inside,tone*(e?.95:.7)*(v<.62?.72:1)]
    })
   }
   if(y>-.2)band(b,'hull',22,(i,e)=>[at(side,stations[i],u,e?lap:0),[side*.2,-.98,0],half*stations[i]/1.8,.02,pitch,.5])
  }
  const line=(u,pad)=>stations.map(t=>at(side,t,u,pad)),out=[side,0,0]
  moulding(b,'oak',dark,line(1,-.008),out,[[-.028,-.03],[.034,-.03],[.044,-.012],[.04,.014],[.026,.024],[-.02,.024],[-.03,.012]],{ends:false})
  moulding(b,'oak',oiled,line(1-1/strakes,.012),out,scale(bead,.72),{ends:false})
  // The riser the thwarts sit on.
  if(bench.length){
   const y=bench[0][1]-.05,run=stations.filter(t=>abs(t)<.86)
   moulding(b,'oak',dark,run.map(t=>at(side,t,level(t,y),-.03)),[-side,0,0],[[-.02,-.03],[.012,-.026],[.012,.022],[-.02,.026]])
  }
 }
 // Bent ribs from gunwale to gunwale.
 const n=max(4,round(L*.88/ribs))
 for(let i=0;i<=n;i++){
  const t=-.86+1.68*i/n,us=[.985,.86,.72,.58,.45,.33,.22]
  if(at(1,t,1)[0]<.1)continue
  for(const side of sides)moulding(b,'oak',i%2?dark:oiled,us.filter(u=>at(1,t,u)[1]>floor-.12).map(u=>at(side,t,u,-.014)),[-side,.35,0],[[-.008,-.019],[.022,-.015],[.022,.015],[-.008,.019]],{up:[0,0,1]})
 }
 // Keel, stem and sternpost in one curve.
 const keel=stations.filter(t=>t>-.93&&t<(stern?.99:.93))
 moulding(b,'oak',pitch,keel.map(t=>[0,base(t)+.01,half*t]),X,[[-.03,-.09],[.03,-.09],[.03,.03],[-.03,.03]])
 for(const f of stern?[-1]:sides){
  const curve=[-.02,.1,.22,.36,.5,.64,.78,.9,1].map(u=>{const p=at(1,f,max(.001,u));return [0,p[1],p[2]]})
  const top=curve.at(-1);curve.push([0,top[1]+head*.55,top[2]+f*head*.1],[0,top[1]+head,top[2]+f*head*.26])
  moulding(b,'oak',dark,curve,X,[[-.034,-.05],[.034,-.05],[.026,.045],[.012,.06],[-.012,.06],[-.026,.045]],{up:[0,0,f]})
  // An iron strap down the forefoot, and the ring the painter is made fast to.
  if(f<0){
   moulding(b,'plain',iron,curve.slice(2,9).map(p=>add(p,[0,0,f*.058])),X,[[-.012,-.004],[.012,-.004],[.012,.007],[-.012,.007]],{up:[0,0,f]})
   const p=add(at(1,f,.84),[0,0,f*.075]);b.tube('plain',iron,Array.from({length:15},(_,i)=>{const a=i*tau/14;return [.038*cos(a),p[1]-.034+.038*sin(a),p[2]]}),.0062,6)
  }
 }
 if(stern){
  for(const face of [1,-1])for(let j=0;j<strakes;j++)band(b,'hull',6,(i,e)=>{
   const p=at(1,1,(j+e)/strakes,face>0?.004:-.012);p[0]*=i/3-1;p[2]+=face>0?.022:-.02
   return [p,[0,.05*face,face],p[0]/1.8+hash(j,4),(j*5%13+.06+.88*e)/13,p[1]<0?pitch:face<0?inside:j===strakes-1?paint:grain[(j*2)%5],e?.8:1]
  })
  const w=width(1),y=sheer(1)
  moulding(b,'oak',dark,Array.from({length:9},(_,i)=>{const x=i/4-1;return [x*(w+.03),y+.045*(1-x*x),half+.002]}),[0,0,1],[[-.036,-.025],[.036,-.025],[.044,0],[.034,.026],[-.034,.026],[-.044,0]])
  moulding(b,'oak',dark,[[0,base(1)-.02,half*.915+.035],[0,y*.5,half*.96+.035],[0,y-.02,half+.03]],X,[[-.03,-.02],[.03,-.02],[.024,.04],[-.024,.04]],{up:[0,0,1]})
  for(const e of sides)b.beam('oak',dark,[e*(w-.05),y-.06,half-.03],[e*(within(.8,y*.8)-.01),y-.02,half*.8],.035,.07)
 }
 // Floorboards, cut to the curve of the bilge.
 const wide=.155,most=ceil(within(0,floor)/wide)
 for(let k=-most;k<most;k++){
  const row=Math.floor(hash(k,5)*13),lift=.004*hash(k,9),run=stations.filter(t=>abs(t)<.94)
  band(b,'deck',run.length-1,(i,e)=>{
   const t=run[i],w=within(t,floor,-.004),x=max(-w,min(w,(k+e)*wide+(e?-.004:.004)))
   return [[x,floor+lift,half*t],[0,1,0],half*t/1.8+hash(k),(row+.07+.86*e)/13,honey,.68+.3*hash(k,2)]
  })
 }
 b.face('plain',0x120d09,...[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>[x*within(0,floor)*.72,floor-.012,z*half*.62]))
 // Thwarts, each with its pair of grown knees.
 for(const [t,y,deep=.24] of bench){
  const w=within(t,y,-.016),z=half*t
  moulding(b,'oak',worn,[[-w,y,z],[0,y+.004,z],[w,y,z]],[0,0,1],[[-deep/2,-.017],[deep/2-.012,-.017],[deep/2,-.006],[deep/2,.006],[deep/2-.012,.017],[-deep/2+.012,.017],[-deep/2,.006],[-deep/2,-.006]])
  for(const e of sides){
   const h=min(.2,sheer(t)-y-.05),p=within(t,y+h,-.012)
   if(h>.06)for(const d of [-1,1]){
    const q=[[e*(w-.17),y+.017,z+d*.016],[e*w,y+.017,z+d*.016],[e*p,y+h,z+d*.016],[e*(p-.03),y+h,z+d*.016]]
    slab(b,'oak',dark,e*d>0?q:q.reverse(),.016)
   }
  }
 }
 // Thole pins on their pads, worn bright by the oars.
 for(const t of rowing)for(const e of sides){
  const p=at(e,t,1,-.004),y=p[1]+.024
  b.box('oak',dark,p[0],y-.004,p[2],.062,.03,.27)
  for(const d of [-.055,.055])lathe(b,'oak',honey,p[0],y+.02,p[2]+d,[[.0135,0],[.0125,.07],[.016,.08],[.013,.1],[0,.106]],9)
 }
 return {half,beam,width,sheer,base,at,level,within,floor}
}

// An oar from its handle to the tip of the blade, leathered where it works.
export function oar(b,from,to,{flat=[0,1,0],r=.021,wide=.075}={}){
 const d=norm(add(to,from,-1)),L=hypot(...add(to,from,-1)),p=t=>mix(from,to,t)
 b.tube('oak',honey,[p(0),p(.05),p(.055),p(.3),p(.62),p(.76)],t=>r*(t<.17?.72:t<.24?.86:1.1-.34*t),9)
 const n=norm(add(flat,d,-(flat[0]*d[0]+flat[1]*d[1]+flat[2]*d[2]))),side=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]]
 const rows=[[.7,.3,1],[.75,.62,.8],[.82,.95,.55],[.92,1,.42],[1,.92,.34]]
 for(const f of sides)for(const e of sides)band(b,'oak',rows.length-1,(i,q)=>{
  const [t,w,h]=rows[i],a=add(p(t),side,q?e*wide*w:0)
  return [add(a,n,f*(q?.004:.019*h)),norm(add(n.map(v=>v*f),side,q?e*.3:0)),t*L/1.5,.4+q*.06*e,honey,.92]
 })
 for(const t of [.985])b.tube('plain',0xa87c43,[p(t-.012),p(t)],.012,6)
 b.tube('plain',0x4e2f1e,[p(.27),p(.275),p(.345),p(.35)],t=>r*(t<.03||t>.97?1.05:1.25),10)
 b.cord(ringed(p(.352),d,r*1.12,.007,2),.007,cream,5)
}

// A lateen, set and drawing on its long yard. The cloth is a sheet of points
// with both faces, sewn in panels and bent to the yard by its robands.
export function lateen(b,{mast,height,yard:len,dye,trim}){
 const tip=[0,height-.1,mast+len*.5],tack=[0,height-len*.63,mast-len*.52],on=t=>mix(tack,tip,t)
 b.tube('oak',oiled,[0,.25,.5,.75,1].map(on),t=>.052*(1-.5*abs(2*t-1)**1.5),10)
 b.tube('oak',dark,[on(.36),on(.64)].map(p=>add(p,[-.05,.02,0])),.03,8)
 for(const t of [.4,.48,.56,.62])b.cord(ringed(on(t),norm(add(tip,tack,-1)),.078,.008,2),.008,cream,5)
 const clew=[.5,height-len*.75,mast+len*.4],n=14,m=9
 const point=(u,v)=>{
  const a=on(.025+.95*u),w=1-u,p=mix(a,mix(mix(tack,tip,.0),clew,min(1,u*1.12)),v)
  const q=mix(mix(tack,clew,u),tip,0),low=[q[0],q[1]+.1*sin(PI*u),q[2]],r=mix(a,low,v)
  const belly=sin(PI*min(1,u*1.02))*sin(PI*v**.8)*len*.1
  return [r[0]+belly+.05+.02*sin(u*17+v*4)*v,r[1]-.05*w*v,r[2]+.03*sin(v*9)*v]
 }
 const grid=[],norms=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)grid.push(point(i/n,j/m))
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const g=(x,y)=>grid[max(0,min(m,y))*(n+1)+max(0,min(n,x))],a=add(g(i+1,j),g(i-1,j),-1),c=add(g(i,j+1),g(i,j-1),-1)
  const N=norm([a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]);norms.push(N[0]<0?N.map(v=>-v):N)
 }
 const cloth=[0xeadbbb,0xe2d1ac,0xeee1c4,0xdfcda6]
 for(const face of sides)for(let i=0;i<n;i++)band(b,'canvas',m,(j,e)=>{
  const k=j*(n+1)+i+e
  return [grid[k],norms[k].map(v=>v*face),(i+e)/2.5*.42,j/m*1.6,i===9||i===10?dye:i===11?trim:cloth[i%4],e?.93:1]
 })
 const edge=f=>Array.from({length:13},(_,i)=>add(f(i/12),[.004,0,0]))
 b.cord(edge(u=>point(u,1)),.012,cream,5);b.cord(edge(v=>point(1,v)),.011,cream,5)
 for(let i=1;i<=n;i++){const t=.025+.95*(i-.5)/n;b.cord(ringed(on(t),norm(add(tip,tack,-1)),.05,.006,1),.006,cream,4)}
 return {clew:point(1,1),tack}
}
export const pole=(b,z,foot,top,r)=>{
 lathe(b,'oak',oiled,0,foot,z,[[r,0],[r*1.02,(top-foot)*.2],[r*.86,(top-foot)*.6],[r*.62,(top-foot)*.94],[r*.8,(top-foot)*.945],[r*.8,(top-foot)*.96],[r*.4,top-foot-.03],[0,top-foot]],12)
 for(const h of [.26,.42])b.cord(turns(0,foot+(top-foot)*h,z,r*.99,.011,4),.011,cream,6)
}

// The timber and rope belong to every boat, so only the shapes are let go.
export function dispose(root){
 root.traverse(o=>{
  if(o.isSkinnedMesh)o.skeleton.dispose()
  else if(o.geometry&&!o.isGoods&&!o.geometry.userData.shared)o.geometry.dispose()
 })
 root.traverse(o=>{if(o.name==='Goods'&&o.release&&!o.isGoods)o.release()})
 root.removeFromParent()
}

// --- What lies at the quays ------------------------------------------------------
export function yawl(l,b=new Mason()){
 const L=7.66,o=openBoat(b,{L,B:2.2,D:.4,F:.74,rise:.52,strakes:9,paint:l.dye,trim:l.trim,floor:.13,ribs:.5,head:.3,
  bench:[[-.5,.46,.27],[-.05,.46,.3],[.4,.46,.27]],rowing:[.2]})
 const z=-.78,top=8.1
 pole(b,z,.1,top,.088)
 b.box('oak',dark,0,.44,z,.5,.05,.34)
 const {clew}=lateen(b,{mast:z,height:7.55,yard:6.9,dye:l.dye,trim:l.trim})
 for(const e of sides){
  const t=.16,p=o.at(e,t,1,-.02),q=o.at(e,-.05,1,-.02)
  for(const s of [p,q]){
   const foot=add(s,[0,.17,0])
   b.cord([[e*.05,top-.5,z],foot],.011,tarred,5)
   b.put('deadeye',s[0],s[1]-.03,s[2],e*PI/2,.42)
  }
 }
 b.cord([[0,top-.42,z],[0,o.sheer(-1)+.16,-L/2-.02]],.012,tarred,5)
 b.cord([clew,[.4,.8,2.4]],.011,cream,5)
 b.cord([[.1,7.5,z],[.62,.72,z+.9]],.01,cream,5)
 // A long oar and a boathook laid along the thwarts, and a rudder on its pintles.
 oar(b,[-.5,.52,-1.9],[-.6,.53,2.3],{wide:.09,r:.026})
 b.tube('oak',honey,[[-.36,.51,-2.1],[-.42,.51,1.9]],.017,8)
 const s=L/2
 slab(b,'hull',dark,[[.028,-.34,s*.935+.05],[.028,-.36,s+.3],[.028,.5,s+.24],[.028,1.12,s+.08]],.056)
 for(const y of [-.05,.55])b.box('plain',iron,0,y,s*(.945+.06*y)+.06,.075,.05,.2)
 b.tube('oak',oiled,[[0,1,s+.2],[0,1.02,s-.2],[.04,.9,s-1.05]],t=>.03-.008*t,8)
 return b
}
export function ferry(l,b=new Mason()){
 const o=openBoat(b,{L:4.84,B:1.62,D:.3,F:.52,rise:.36,strakes:7,paint:l.trim,trim:0,floor:.1,ribs:.4,head:.24,
  bench:[[-.5,.36],[.02,.36,.27],[.52,.36]],rowing:[-.16]})
 oar(b,[-.34,.42,-1.4],[-.44,.42,1.35]);oar(b,[.4,.42,-1.3],[.32,.42,1.45])
 return b
}
// What is aboard, in the boat's own frame, for the boats somebody can see into.
export function lading(rig,i,goods=[]){
 const b=new Mason()
 b.goods.push(...goods)
 if(rig){
  b.put(i%2?'netheap':'trap',.1,.14,1.0,i,i%2?.72:.8)
  b.put('fishbasket',-.12,.14,2.35,i*2,.62);b.put('herring',-.1,.24,2.33,.4,1);b.put('herring',-.16,.25,2.38,.9,1);b.put('herring',-.06,.26,2.4,-.5,1)
  b.put('coil',.12,.14,-2.5,1,.55);b.put('bucket',-.52,.14,.62,2,.72);b.put('keg',.5,.14,-1.5,i,.42)
 }else{
  b.put('coil',.02,.11,-1.72,1,.46);b.put('bucket',-.3,.11,.55,i,.62)
  if(i%2)b.put('basket',.2,.11,1.6,i,1.1);else b.put('sack',.12,.11,1.62,i,.52)
 }
 return b.finish(yard())
}

// --- The convoy ---------------------------------------------------------------------
// Families from the flooded villages under a hooped awning, with what they
// could carry. They follow the player's track, so the boat is posed from outside.
const dyes=[0xc9a873,0x7d4a3d,0x55707a,0xa27c4e],paints=['dawn','ox','night','fog']
const kin=[['goodwife','docker'],['smith','goodwife'],['crone','sailor'],['goodwife','clerk']]
export function tender(index){
 const root=new T.Group(),b=new Mason(),dye=dyes[index],L=9.6
 const o=openBoat(b,{L,B:2.42,D:.42,F:.84,rise:.5,strakes:9,paint:dye,trim:0x3c4a45,floor:.16,ribs:.5,head:.3,
  bench:[[-.72,.52,.3],[-.1,.52,.3],[.3,.52,.3],[.64,.52,.3]]})
 // Hoops of ash, and the awning laced over them.
 const arch=(q,z,r=1)=>{const w=o.within(z/o.half,.8,-.03);return [w*r*cos(PI*q),.84+1.02*r*sin(PI*q)**.86,z]}
 const from=-.62,to=2.32,hoops=5
 for(let i=0;i<=hoops;i++){
  const z=from+(to-from)*i/hoops
  b.tube('oak',oiled,Array.from({length:15},(_,j)=>arch(j/14,z,.985)),.017,7)
 }
 const n=30,m=18,p=(i,j,f=1)=>{const u=i/n,q=arch(.03+.94*j/m,from-.12+(to-from+.24)*u,f),k=abs(sin(u*PI*hoops*.92+.2));q[1]-=.055*k*sin(PI*j/m);q[0]*=1-.03*k;return q}
 for(const f of sides)for(let i=0;i<n;i++)band(b,'canvas',m,(j,e)=>{
  const a=p(i+e,j,f>0?1.015:1.003),q=PI*(.03+.94*j/m),k=cos((i+e)/n*PI*hoops*.92*2)*.12
  return [a,norm([cos(q)*f,sin(q)*f,k*f]),(i+e)/n*1.2,j/m*1.4,j<2||j>m-2?cream:dye,(e?.96:1)*(f<0?.7:1)]
 })
 for(const e of sides)for(let i=0;i<=8;i++){const z=from+(to-from)*i/8,a=arch(e>0?.03:.97,z),t=o.at(e,z/o.half,1,.03);b.cord([a,[t[0],t[1]-.05,t[2]]],.006,cream,4)}
 // Mast, and its stays to the stem and the quarters.
 const mz=-2.5,top=5.9
 pole(b,mz,.16,top,.085);b.box('oak',dark,0,.5,mz,.6,.06,.3)
 b.cord([[0,top-.3,mz],[0,o.sheer(-1)+.12,-L/2-.02]],.012,tarred,5)
 for(const e of sides){const t=o.at(e,-.36,1,-.02);b.cord([[e*.04,top-.4,mz],[t[0],t[1]+.05,t[2]]],.011,tarred,5)}
 // Everything a household owns.
 b.put('barrel',-.42,.17,-1.5,index,.56);b.put('barrel',.36,.17,-1.62,index+2,.52);b.put('case',.05,.17,-1.12,.2,.7);b.put('sack',.48,.17,-1.02,1,.6)
 b.put('chest',-.34,.17,1.72,.2+index,.6);b.put('basket',.42,.17,1.3,index,1.3);b.put('grain',.44,.17,2.02,.4,.55);b.put('coil',0,.17,-3.3,1,.55)
 b.put('spinning',-.44,.17,2.75,1.1,.62);b.put('cauldron',.2,.17,2.95,0,.9);b.put('bucket',.4,.17,3.2,0,.7)
 // The helmsman's steering oar, and a lantern on a staff.
 oar(b,[.36,1.28,2.95],[1.0,-.5,5.5],{r:.026,wide:.12})
 b.tube('oak',oiled,[[-.34,.16,3.85],[-.34,1.95,3.95]],.021,7);b.lamp(-.34,2.02,3.99,.7,{glow:0})
 const palette=yard();root.add(b.finish(palette))
 const lamp=burning([['wick',-.34,1.74,3.99,.03,.06],['halo',-.34,1.8,3.99,1.7,1.7]]);root.add(lamp)
 // One lug sail on the short mast, worked by the wind that fills the player's.
 const s={id:index+1,fit:{paint:paints[index],crest:'sun'}},cloth=canvasFor(s,false,512),yardarm=new T.Group(),spar=new Mason()
 yardarm.position.set(0,5.4,mz-.12);root.add(yardarm)
 spar.tube('oak',oiled,[[-1.98,-.5,0],[-1,-.25,0],[0,0,0],[1.98,.02,0]],t=>.05*(1-.45*abs(2*t-1)),10)
 for(let i=0;i<=7;i++){const t=.04+.92*i/7,x=-1.96+3.92*t;spar.cord(ringed([x,-.5+.52*min(1,t*2),0],X,.046,.007,1),.007,cream,4)}
 yardarm.add(spar.finish(palette))
 const sail=sailcloth(yardarm,cloth,'lug',3.9,2.95,false),sheets=sides.map(e=>[tether(root,.011),new T.Vector3(...o.at(e,-.12,1,-.04))]),v=new T.Vector3()
 const folk=[]
 function board(){
  const i=folk.length,as=kin[index][i],woman=['goodwife','crone','maid'].includes(as),who=makePerson('settler',present(as,woman),true)
  wear(who,`${index}:${i}`)
  who.group.position.set(i?.28:-.3,o.floor+.01,i?3.35:.4+index*.12);who.group.rotation.y=i?0:PI*.9+index;who.group.scale.setScalar(woman?.94:.98)
  root.add(who.group);folk.push(who)
 }
 return {root,place(q,t,wave,trim,open,day=1){
  const motion=ride(wave,q.x,q.z,q.yaw,q.length,q.beam,t)
  root.position.set(q.x,motion.y,q.z)
  root.rotation.set(motion.pitch,-q.yaw,motion.roll,'YXZ')
  const far=away(q.x,2,q.z)
  if(far<130&&folk.length<2)board()
  folk.forEach((w,i)=>{
   w.group.visible=far<170
   if(far>=170)return
   w.update(t+index*3,0,0,false,{id:index*7+i},t)
   if(i)for(const e of sides)w.hold(e,hand.set(e*.09+.06,1.12+.02*sin(t*1.7+e),-.36),grip.set(-.4,.2,-1),1)
  })
  lamp.visible=day<.75
  yardarm.rotation.y=-trim*PI/180
  sail.draw(t,.16+open*.84,.7,1)
  yardarm.updateMatrix()
  sheets.forEach(([rope,at],i)=>rope(v.copy(i?sail.right():sail.left()).applyMatrix4(yardarm.matrix),at))
 },dispose(){
  dispose(root);cloth.map.dispose();cloth.dispose()
 }}
}
const hand=new T.Vector3(),grip=new T.Vector3()

// --- The outfitting berth --------------------------------------------------------------
// It shares the town's survey transform. Its gangway meets the flat part of the
// main wharf between the steps and the outer pile. Only the ship on show moves
// when hulls are compared; the wharf stays put.
const landing=33,shoulder=19,outer=-24
const axis=h=>h.B*.5+3.7
export const yardBerth=(town,h)=>({...town.world(axis(h)-2.5,town.tip+landing),yaw:town.yaw+PI})
export function slip(h){
 const b=new Mason(),x=axis(h),y=1,k=h.L*.44,lamps=[]
 const plank=(x0,x1,z0,z1,Y,i)=>{
  // Laid across or along: the grain follows the longer side.
  const row=Math.floor(hash(i,7)*13),slide=hash(i,3)*2,tone=.72+.32*hash(i,11),lift=.007*hash(i,5),along=z1-z0>x1-x0
  const uv=(u,v)=>[slide+u*(along?z1-z0:x1-x0)/1.8,(row+.06+.88*v)/13],wood=0xa98c68,q=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],at=typeof Y==='function'?Y:()=>Y
  b.face('deck',wood,...q.map(([a,c])=>[a,at(c)+lift,c]),tone,along?[...uv(0,0),...uv(0,1),...uv(1,1),...uv(1,0)]:[...uv(0,0),...uv(1,0),...uv(1,1),...uv(0,1)])
  for(const [a,c] of [[q[0],q[1]],[q[1],q[2]],[q[2],q[3]],[q[3],q[0]]])b.face('deck',wood,[a[0],at(a[1])-.07,a[1]],[c[0],at(c[1])-.07,c[1]],[c[0],at(c[1])+lift,c[1]],[a[0],at(a[1])+lift,a[1]],tone*.55,[0,.1,.5,.1,.5,.16,0,.16])
 }
 const pile=(u,v,t=1.67)=>{
  const r=.165+.02*hash(u,v)
  lathe(b,'oak',pitch,u,-12,v,[[r*1.1,0],[r*1.05,12.35]],12)
  lathe(b,'oak',tarred,u,.3,v,[[r*1.04,0],[r,t-.45],[r*.92,t-.34],[r*.5,t-.28],[0,t-.27]],12)
  lathe(b,'plain',iron,u,t-.24,v,[[r,0],[r*1.08,.005],[r*1.08,.06],[r,.065]],12)
  b.cord(turns(u,t-.62,v,r*1.0,.024,4,hash(u,v)*6),.024,cream,7)
 }
 const rope=(a,c)=>b.cord(hang(a,c,.13,12),.024,cream,7)
 const light=(u,Y,v,e=1)=>{
  b.tube('oak',tarred,[[u,Y-.3,v],[u,Y+1.55,v]],.055,9)
  b.tube('plain',iron,[[u,Y+1.42,v],[u-e*.12,Y+1.56,v],[u-e*.34,Y+1.57,v],[u-e*.42,Y+1.5,v]],.013,7)
  b.lamp(u-e*.42,Y+1.48,v,.95,{glow:0});lamps.push([u-e*.42,Y+1.48-.38,v])
 }
 const length=shoulder-outer,boards=round(length/.3),step=length/boards
 for(let j=0;j<boards;j++){
  const v=outer+j*step
  plank(x-1.78-.03*hash(j),x+1.78+.03*hash(j,1),v+.006,v+step-.006,y,j)
  for(const a of sides)for(const d of [.3,.7])lathe(b,'plain',iron,x+a*1.5,y+.002,v+step*d,[[.014,0],[.012,.006],[0,.008]],6)
 }
 for(const s of sides){
  const u=x+s*1.57
  moulding(b,'oak',pitch,Array.from({length:9},(_,i)=>[u,y-.24,outer+length*i/8]),X,[[-.1,-.15],[.1,-.15],[.12,.15],[-.12,.15]])
  for(let j=0;j<=12;j++){
   const v=outer+.21+j*(length-.42)/12
   pile(u,v)
   // Rope fenders on the ship's side, a guard rope on the other.
   if(s<0){const f=[[u-.24,1.0,v],[u-.27,.7,v],[u-.27,.2,v],[u-.24,-.05,v]];b.tube('hemp',cream,f,t=>.085*sin(.35+t*2.44),9);b.cord([[u-.1,1.28,v],f[0]],.016,cream,5)}
   if(j<12){
    const next=v+(length-.42)/12
    moulding(b,'oak',pitch,[[u,-.7,v],[u,.6,next]],X,[[-.05,-.09],[.05,-.09],[.05,.09],[-.05,.09]])
    if(s>0&&j>0)rope([u,1.36,v+.18],[u,1.36,next-.18])
   }
   if(j%3===0&&s>0)light(u,1.6,v)
  }
 }
 // From the broad work platform up to the town's 1.29 m deck.
 const rise=v=>y+.29*(v-shoulder)/(landing-shoulder),n=48,d=(landing-shoulder)/n
 for(let j=0;j<n;j++){const v=shoulder+j*d;plank(x-.95,x+.95,v+.006,v+d-.006,rise,j+300)}
 const baluster=[[.05,0],[.05,.2],[.032,.24],[.044,.34],[.03,.5],[.042,.7],[.05,.74],[.05,.86],[.06,.88],[.045,.93],[0,.96]]
 for(const s of sides){
  const u=x+s*.86
  moulding(b,'oak',pitch,[[u,.82,shoulder],[u,1.11,landing]],X,[[-.07,-.12],[.07,-.12],[.07,.1],[-.07,.1]])
  for(let i=0;i<=5;i++){
   const v=shoulder+.08+i*2.76,t=rise(v)
   lathe(b,'oak',oiled,u,t-.02,v,baluster,12)
   if(i<5)moulding(b,'oak',oiled,[[u,t+.82,v],[u,rise(v+2.76)+.82,v+2.76]],[s,0,0],scale(rail,.42,.7))
   if(i===0||i===5)light(u+s*.12,t+.1,v,s)
  }
 }
 // A cargo head returns around the outboard end, with a ladder to the water.
 const a=outer+1.8
 for(let i=0;i<46;i++){const u=x+1.8+i*.265;plank(u+.006,u+.259,a-1.8,a+1.8,y,i+500)}
 for(const s of sides){
  moulding(b,'oak',pitch,[[x+1.7,.76,a+s*1.51],[x+8,.76,a+s*1.51],[x+13.9,.76,a+s*1.51]],[0,0,1],[[-.1,-.15],[.1,-.15],[.12,.15],[-.12,.15]])
  for(let j=0;j<4;j++){
   const u=x+4.7+3*j
   pile(u,a+s*1.51)
   if(j===3)light(u,1.6,a+s*1.51)
   if(s<0&&j<3)rope([u+.18,1.36,a+s*1.51],[u+2.82,1.36,a+s*1.51])
  }
 }
 for(const v of [-.36,.36])b.tube('oak',tarred,[[x+14.02,-1.2,a+v],[x+14.02,1.42,a+v]],.045,9)
 for(let i=0;i<8;i++)b.tube('oak',oiled,[[x+14.02,1.08-.3*i,a-.4],[x+14.02,1.08-.3*i,a+.4]],.03,9)
 // Spare spars on chocks, casks and coils along the berth.
 for(const c of [7.6,11.4])b.box('oak',dark,x+c,y,a-.7,.16,.12,1.1)
 for(let i=0;i<6;i++){const r=i>2?.21:0,q=(i%3)*.24+(i>2?.12:0);if(i<5)b.tube('oak',i%2?oiled:honey,[[x+6.6+q,y+.23+r,a-1.02+q],[x+12.3-q,y+.23+r,a-1.02+q]],t=>.105*(1-.3*abs(2*t-1)),11)}
 b.put('capstan',x+3.2,y,a,.3,.62)
 b.put('barrel',x+7.1,y,a+.6,0,.86);b.put('barrel',x+7.9,y,a+.7,2,.86);b.put('barrel',x+7.45,y,a+1.35,1,.82);b.put('crate',x+9.4,y,a+.8,.2,1);b.put('case',x+9.4,y+.46,a+.8,.9,.9)
 b.put('coil',x+5.4,y,a+.9,.4,1);b.put('anchor',x+11.6,y,a+.9,.6,.62)
 for(let i=0;i<5;i++)b.put(i===3?'keg':'barrel',x+.35+.92*(i%2),y,-h.L*.44+Math.floor(i/2)*.94,i*1.3,i===3?.8:.9)
 b.put('coil',x+.1,y,-.18,.4,1.05);b.put('coil',x+.95,y,4.3,1.4,.8);b.put('netheap',x+.8,y,7.2,.5,.8);b.put('trestle',x+.7,y,9.6,.2,.9);b.put('saw',x+.7,y+.74,9.6,1.2,1)
 // The shipwright's bench with a plan pinned out on it.
 b.put('table',x,y,k,PI/2,1.12);b.put('hammer',x+.24,y+.64,k+.5,.6,1,null,PI/2);b.put('compass',x-.2,y+.63,k+.42,.4,1.1);b.put('candle',x+.26,y+.63,k-.62,0,1)
 b.face('canvas',cream,[x-.34,y+.628,k+.24],[x+.3,y+.628,k+.27],[x+.32,y+.63,k-.42],[x-.31,y+.628,k-.45]);lamps.push([x+.26,y+.79,k-.62,.03,.06])
 // Sheerlegs with a cask in the sling.
 const head=[x-1.1,5.7,1.2]
 for(const e of sides)b.tube('oak',oiled,[[x+.9,y,1.2+e*1.25],mix([x+.9,y,1.2+e*1.25],head,.5),head],t=>.13-.04*t,11)
 for(let i=0;i<5;i++)b.cord(ringed(add(head,[.09-.04*i,-.16-.1*i,0]),norm([-.38,1,0]),.16+.02*i,.018,1),.018,cream,6)
 b.cord([head,[x+1.55,1.3,4.6]],.022,tarred,6);b.cord([head,[x+1.55,1.3,-2.2]],.022,tarred,6)
 b.put('block',head[0]-.02,head[1]-.62,1.2,0,1.2);b.put('block',head[0]-.02,3.02,1.2,PI/2,1.1)
 for(const e of [-1,0,1])b.cord([[head[0]-.02+e*.045,head[1]-.5,1.2],[head[0]-.02+e*.045,3.36,1.2]],.012,cream,5)
 b.put('barrel',head[0]-.02,1.98,1.2,.7,.82);for(const e of sides)b.cord([[head[0]-.02,3.05,1.2],[head[0]-.02+e*.28,2.68,1.2],[head[0]-.02+e*.27,2.0,1.2],[head[0]-.02,1.965,1.2]],.013,cream,5)
 // Head and stern lines to the ship on show.
 for(const s of sides)b.cord(hang([x-1.57,1.2,s*h.L*.27],[h.B*.36,h.H+.42,s*h.L*.36],.16,14),.026,cream,7)
 const root=b.finish(yard())
 root.add(root.userData.lit=burning(lamps.flatMap(([a,c,d,w=.045,q=.09])=>[['wick',a,c,d,w,q],...(w<.04?[]:[['halo',a,c+.14,d,2.6,2.6]])])))
 return root
}
