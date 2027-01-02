// The counter is outside the cabin and aft of the last walkable frame.
// Work from the shipbuilder's lines even after a change of colours.
import {sides,iron,tau} from './portsMason.js'
import {hash,lathe,add,mix,slab,ringed} from './timbers.js'
import {cabinOf} from '../shared/cabins.js'
import {liveries,gunAt} from '../shared/navy.js'

const {sin,cos,min,max,abs,PI}=Math
const walnut=0x593522,tar=0x291f1d,oak=0xa16639,bone=0xf8d9a2,rust=0x945134,steel=0x525c66
const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export function sternRise(people,t){
 const u=min(1,abs(t))
 if(people==='orc')return .17+.79*u**5
 if(people==='dwarf')return 1.04
 if(people==='elf')return .97+.61*sin(PI*u)-.47*u*(1-u)
 return 1.02+.52*cos(PI*u/2)**2
}

// A watertight, stepped collar. Fan the plate out to the four corners
// so that the opening is clear from the bunk as well as from the water.
export function deadlight(m,w,h){
 const r=min(w,h)*.306
 const edge=(i,R,z)=>{
  const a=tau*i/16,x=cos(a),y=sin(a)
  return [x*R,h/2+y*R,z]
 }
 const corner=i=>{
  const a=tau*i/16,u=cos(a),v=sin(a),s=.505/max(abs(u),abs(v))
  return [w*u*s,h*(.5+v*s),.044]
 }
 for(let i=0;i<16;i++){
  const a=edge(i,r,.126),b=edge(i+1,r,.126)
  m.face('plain',steel,corner(i),corner(i+1),b,a)
  m.face('brass',i<8?0x83562d:0xcd904b,a,b,edge(i+1,r*.8,.16),edge(i,r*.8,.16))
  m.face('plain',iron,edge(i,r*.8,.16),edge(i+1,r*.8,.16),edge(i+1,r*.8,0),edge(i,r*.8,0))
  m.face('plain',iron,corner(i),a,b,corner(i+1))
 }
 for(const e of sides)m.box('brass',0xad7743,e*r, h*.5-.04,.14,.056,.08,.068)
}

// Paired swans are the knees supporting the ends of the gallery.
function swan(b,e,x,h){
 const at=(u,y,z)=>[e*(x+u),y*h,z]
 b.tube('oak',0xce8d40,[at(-.12,0,.19),at(.02,.19,.43),at(.12,.34,.51),at(.14,.54,.47),at(.03,.73,.4),at(0,.91,.49),at(.08,1,.58),at(.145,1,.61)],t=>.076+.11*(1-t)**2,10)
 b.tube('oak',bone,[at(.09,1,.59),at(.18,1,.63),at(.32,.965,.68)],t=>.083-.071*t,8)
 b.round('oak',tar,...at(.113,1,.678),.026,.037,.021,7)
 for(let i=0;i<5;i++){
  const a=.028*i
  b.tube('oak',i%2?bone:0xd7a356,[at(.04,.21,.56),at(.16+a,.31,.538),at(.26+a,.47+.037*i,.51),at(.24+a,.59+i*.05,.475)],t=>.074*(1-.94*t*t),6)
 }
}
function balcony(b,W,y,trim){
 const edge=t=>.35+.55*(1-t*t),w=W*.98
 const at=(t,h,z=0)=>[t*w,y+h,edge(t)+z]
 const n=max(6,Math.round(W*4))
 for(let i=0;i<=n;i++){
  const t=2*i/n-1
  if(i){
   const u=t-2/n
   for(const [h,r,col] of [[-.043,.059,trim],[.48,.052,oak],[.416,.021,trim]]){
    b.beam('oak',col,at(u,h),at(t,h),r*2,r*1.48)
   }
  }
  lathe(b,'oak',i%2?oak:trim,...at(t,0),[[.06,0],[.041,.13],[.068,.19],[.028,.32],[.058,.46]],6)
 }
 for(const side of sides){
  swan(b.at(0,y,0),side,W*.954,-y+.42)
  for(const t of [.68,.89])b.beam('oak',oak,[side*w*t,y-.62,.01],at(side*t,-.11),.114,.145)
 }
 return ()=>{
  for(let i=1;i<=n;i++){
   const t=2*i/n-1,u=t-2/n
   slab(b,'oak',walnut,[at(u,0),at(t,0),[t*w,y,.04],[u*w,y,.04]],.132)
  }
 }
}

function boughs(b,W,y,trim){
 // A pair of bent knees meet just above the name, then turn in on
 // themselves to form the two lobes. The root sweeps out past the staff.
 const shoot=(e,t)=>[e*(.1+.23*sin(PI*t)),.41+t*2.9,.16+.32*t+1.12*t**3]
 for(const e of sides){
  const branch=t=>{
   const climb=t<.66?1-(1-t/.66)**1.38:1-((t-.66)/.34)**2*.24
   const u=t<.66?.06+.934*sin(t/.66*PI*.5):.994-.92*(1-cos((t-.66)/.34*PI))*.5
   return [e*W*u,y+.045+(1.59-y)*climb,.172+.172*(1-u)+.16*t**5]
  }
  b.tube('oak',0x967049,arc(26,branch),t=>.159-.088*t,10)
  b.tube('oak',trim,arc(26,t=>add(branch(t),[0,0,.156-.085*t])),.031,6)
  // The gunwale and the winged post land on the raised frame.
  b.beam('oak',walnut,branch(.51),[e*(W-.08),.88,-.14],.18)
  b.beam('oak',walnut,branch(.03),[e*.27,y,.03],.13)
  b.tube('brass',trim,arc(15,t=>add(shoot(e,t),[0,0,.135*(1-t*t)])),t=>.031-.02*t,6)
  for(let i=0;i<4;i++){
   const p=shoot(e,.29+.115*i)
   b.tube('oak',i%2?0x599580:trim,arc(8,t=>add(p,[e*(.26+.063*i)*sin(t*1.69),.61*t*t,.22*t])),t=>.012+.076*sin(t*PI),6)
  }
 }
 return ()=>{
  for(const e of sides)b.tube('oak',0xe3c68e,arc(W<1.2?8:14,t=>shoot(e,t)),t=>.155*(1-.955*t*t),W<1.2?6:8)
 }
}
function foundry(b,W,y){
 const w=W/4
 for(let i=-4;i<4;i++){
  const x=w*(i+.5)
  b.box('plain',i%2?0x46505a:0x373f48,x,-.032,.109,w-.013,.975,.115)
  for(const h of [.078,.79])for(const e of sides)b.tube('brass',0xb98356,[[x+e*w*.38,h,.16],[x+e*w*.38,h,.211]],t=>.039-.016*t,6)
 }
 for(const h of [.22,.89])b.box('plain',iron,0,h,.176,2*W,.11,.101)
 for(const e of sides){
  const x=e*(W-.22)
  b.box('plain',steel,x,y,.16,.31,1.06-y,.26)
  b.box('plain',iron,x,1,.16,.41,.094,.36)
  // A pair of short, spark-arrested exhausts and the return chains of
  // the steering gear. The chain hangs clear of the rod and nameboard.
  const p=b.at(e*W*.72,.36,.39)
  for(const h of [.22,.68,1.51])p.round('brass',rust,0,h,0,.255,.073,.255,12)
  for(let i=0;i<4;i++)p.at(0,0,0,i*PI/2).box('plain',iron,0,1.71,.202,.042,.21,.043)
  p.round('plain',steel,0,1.92,0,.337,.116,.066,14)
  b.beam('plain',steel,[x,.71,.18],[e*W*.72,.71,.4],.111,.13)
  const link=t=>[x-e*.94*t,.62-.84*t-.26*sin(PI*t),.264+.21*sin(t*PI)]
  for(const t of [0,1]){
   const [a,h,z]=link(t)
   b.box('plain',iron,a,h-.127,z-.06,.193,.264,.243)
   b.tube('brass',rust,[[a,h,z+.04],[a,h,z+.112]],.069,8)
  }
  for(let i=0;i<12;i++){
   const m=b.at(...link(i/11),i%2?1.25:0)
   m.tube('plain',i%3?0xa6937c:rust,arc(9,t=>[.067*cos(t*tau)+e*.063*sin(t*tau),.116*sin(t*tau),0]),.023,5)
  }
 }
 return ()=>{
  for(const e of sides){
   const p=b.at(e*W*.72,.36,.39)
   lathe(p,'plain',iron,0,0,0,[[.16,0],[.234,.36],[.232,1.58],[.274,1.64],[.274,1.75],[.176,1.75],[.176,1.36]],16)
  }
 }
}

function hide(b,p,q,seed){
 const point=(t,h)=>add(mix(p,q,t),[0,-h*(.37+.39*sin(PI*t)+.07*sin(t*24+seed)),.068*h+.05*sin(t*19)])
 for(let j=0;j<10;j++){
  const u=j/10,v=(j+1)/10
  const corners=[point(u,1),point(v,1),point(v,0),point(u,0)]
  b.face('oak',seed?0x9b4c26:0x783522,...corners)
  b.face('oak',0x653420,...corners.reverse())
  if(j%2===0)b.cord([add(point(u,0),[0,.08,-.16]),point(u,0),add(point(u,.21),[.03,0,.016])],.019,bone,4)
 }
}
function drum(b,W,y){
 const w=min(1.08,W*.42)
 const horn=(e,t)=>[e*(W*.88+.69*sin(t*PI)-.23*t),y+.16+t*(1.67-y),.15+.51*sin(PI*t*.82)]
 for(let j=-3;j<=3;j++)b.box('oak',j%2?oak:walnut,j*w*.284,.16,.65,w*.28,.13,1.16+.07*hash(j))
 for(const e of sides){
  b.beam('oak',walnut,[e*w*.83,-.63,.18],[e*w*.83,.16,1.14],.133,.16)
  b.cord(ringed(horn(e,.22),[.28*e,.944,.15],.196,.021,4),.026,tar,5)
  b.beam('oak',oak,[e*w,.17,1.02],[e*w,.94,1.05],.13,.124)
  const end=[e*W*.94,1.05,.36],a=[e*w,.88,1.04]
  b.beam('oak',walnut,a,end,.128)
  hide(b,...(e<0?[end,a]:[a,end]),e>0?1:0)
 }
 lathe(b,'oak',0x923821,0,.29,.789,[[.3,0],[.441,.14],[.49,.49],[.449,.84]],16)
 b.round('oak',bone,0,1.126,.789,.473,.06,.466,16)
 for(const h of [.36,1.07])b.round('oak',tar,0,h,.789,.465,.062,.477,16)
 for(let i=0;i<12;i++){
  const m=b.at(0,0,.789,tau*i/12)
  m.cord([[-.113,.41,.449],[0,.71,.496],[.113,1.09,.446]],.021,bone,4)
 }
 for(const e of sides)b.tube('oak',oak,[[e*.43,1.17,.55],[-e*.31,1.23,1.05]],t=>.018+.034*t**7,7)
 return ()=>{
  for(const e of sides)b.tube('oak',bone,arc(14,t=>horn(e,t)),t=>.207*(1-.989*t**1.65),8,([,y])=>.77+.15*sin(y*5))
 }
}

// A bay grows around each existing opening. The points on the inner
// edge follow the same tumblehome as the sill, even on a short hull.
function bay(b,k,e,{a,b:end,y,head},trim){
 const dwarf=k.people==='dwarf',elf=k.people==='elf',orc=k.people==='orc'
 const at=(u,h,pad)=>{const t=(a+(end-a)*u)/k.half;return k.outer(e,t,h-k.sheer(t),pad)}
 const span=end-a,n=dwarf?4:8
 const depth=t=>dwarf?.29:orc?.21:.22+.35*sin(PI*t)
 const cap=(t,d)=>head+.13+(elf?.51:orc?.08:dwarf?.04:.2)*sin(PI*t)-d*.113
 const base=y-.115
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+1)/n
  const tip=(t,high)=>at(t,high?cap(t,depth(t)):base,depth(t))
  for(const high of [true,false]){
   const l=tip(u,high),r=tip(v,high)
   const corners=[l,r,at(v,high?cap(v,0):base,-.026),at(u,high?cap(u,0):base,-.026)]
   if(e<0)corners.reverse()
   slab(b,dwarf?'plain':'oak',dwarf?steel:high?walnut:oak,corners,high?.11:.09)
   b.beam(dwarf?'plain':'oak',dwarf?iron:trim,l,r,.055,.078)
  }
  if(i%2===0||dwarf)b.beam('oak',dwarf?rust:walnut,tip(u,true),at(u,cap(u,0),-.01),.046)
 }
 for(const u of [0,1]){
  const t=u?1+.065/span:-.065/span,p=at(t,base,.23),q=at(t,head+.09,.22)
  b.beam(dwarf?'plain':'oak',dwarf?steel:walnut,p,q,.123,.122)
  b.beam('oak',dwarf?iron:trim,at(t,base,.3),at(t,head+.09,.29),.036)
  b.beam('oak',walnut,at(t,base-.45,.004),p,.117)
  if(!dwarf)b.cord([at(t,head+.16,.015),q,at(t,base+.19,.292),p],.021,0xc9995e,5)
 }
 if(dwarf){
  for(const u of [.04,.49,.96]){
   b.beam('plain',iron,at(u,head+.16,.33),at(u,head-.18,.34),.085)
   for(const h of [base,head+.016])b.tube('brass',0xc08b49,[at(u,h,.313),at(u,h,.359)],.044,6)
  }
 }else if(orc){
  for(const u of [.19,.73])b.beam('oak',oak,at(u,base,.26),at(u+.13,head+.036,.26),.076,.072)
 }else{
  // A carved knee and balusters below the sightline.
  for(const u of [.2,.5,.8]){
   b.tube('oak',walnut,arc(6,t=>at(u,base-.46*(1-t)**2,.02+t*(depth(u)-.063))),t=>.089-.03*t,6)
   if(!elf)b.tube('oak',trim,[at(u,base,depth(u)),at(u,base+.26,depth(u))],.032,7)
  }
  if(elf)for(const v of [-1,1])b.tube('oak',trim,arc(10,t=>at(.5+v*.5*t,head+.29-.45*t*t,.26-.07*t)),t=>.057-.026*t,7)
  else b.tube('oak',oak,arc(10,t=>at(t,base+.26,depth(t))),.043,6)
 }
}

// The open rails terminate aft of the last gun, leaving its traverse clear.
function railRun(b,k,e,trim){
 const point=(t,y,r=.04)=>k.outer(e,t,k.wall(t)+y,k.inward(k.wall(t))+r)
 const stern=(t,y,r)=>point(.64+t*.36,y,r)
 const W=k.width(1)
 if(k.people==='elf'){
  for(const h of [0,.14]){
   b.tube('oak',h?trim:bone,arc(18,t=>stern(t,.02+.68*t**4+h*t,.043+.11*t)),t=>.035+.033*t,7)
  }
  for(let i=0;i<5;i++){
   const t=.63+i*.091
   b.tube('oak',0x82a577,arc(8,u=>stern(t-.17*u,.61*t**4-.82*u*u,.087+.04*t)),u=>.054-.044*u,6)
  }
 }else if(k.people==='dwarf'){
  const n=Math.ceil(k.half*.36/1.4)
  for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n
   const p=[stern(u,-.59),stern(u,.147),stern(v,.147),stern(v,-.59)]
   slab(b,'plain',i%2?0x465463:0x52606a,e>0?p:p.reverse(),.153)
   b.beam('plain',iron,stern(u,.14),stern(v,.14),.24,.106)
   b.beam('plain',iron,stern(u,-.58),stern(v,-.58),.177,.054)
   b.beam('plain',0x2b303b,stern(u,.09,.08),stern(u,-.6,.08),.065,.086)
   for(const h of [-.21,-.32,-.43])b.beam('plain',0x1b2127,stern(u+.28/n,h,.049),stern(v-.28/n,h,.049),.057,.043)
   for(const t of [u+.09/n,v-.09/n])for(const h of [-.49,.014])b.tube('brass',0xc9955a,[stern(t,h,.05),stern(t,h,.104)],.038,6)
  }
 }else if(k.people==='orc'){
  for(let i=0;i<5;i++){
   const t=i/5,h=.15+.26*hash(i,e)
   const brace=stern(t,-.61,.027)
   b.beam('oak',walnut,brace,stern(t,h,.17),.163)
   b.tube('oak',bone,[stern(t,.04,.14),stern(t,h*.84,.235),stern(t,h+.17,.19)],u=>.102-.096*u,8)
   const p=stern(t+.03,-.123,.15),q=stern(t+.17,-.24,.148)
   b.beam('oak',i%2?rust:oak,p,q,.286,.088)
   for(const a of [p,q])b.beam('plain',iron,a,add(a,[e*.098,0,0]),.073)
   if(i===4){
    // Splice a split frame with two scraps of a captured hull.
    for(const a of [-1,1]){
     const l=stern(.84,-.74+a*.131,.067),r=stern(.985,-.92+a*.131,.067)
     b.beam('oak',a<0?0x71422c:0xad6944,l,r,.239,.093)
     for(const point of [l,mix(l,r,.77)])b.beam('plain',iron,point,add(point,[e*.134,0,0]),.076)
    }
   }
  }
 }else{
  const n=Math.ceil(k.half*.77)
  for(let j=0;j<=n;j++){
   const t=j/n
   b.beam('oak',walnut,stern(t,-.09),stern(t,.24),.061)
   b.round('oak',trim,...stern(t,.016),.068,.086,.042,6)
  }
  b.tube('oak',oak,arc(n,t=>stern(t,.25)),.061,7)
 }
 // The last upright is long enough to tie the new rail to the transom.
 b.beam('oak',tar,stern(1,-.88),[e*W,k.floorY+.99,k.half+.02],.169)
}

export function quarters(b,k,s){
 const {counter,lights}=cabinOf(s.hull),{floorY,half}=k,W=k.width(1),trim=liveries[s.fit.paint][2]
 const m=b.at(0,floorY,half),y=counter-floorY
 const shape={human:balcony,elf:boughs,dwarf:foundry,orc:drum}[k.people]
 const silhouette=shape(m,W,k.people==='human'?y+.07:y,trim)
 for(const e of sides){
  railRun(b,k,e,trim)
  for(const window of lights)bay(b,k,e,window,trim)
  // Pitch leaches out at the bolt holes below the gun ports. Follow
  // the curve of the topside down, breaking up before the lower wale.
  for(let i=0;i<k.guns;i++)for(const side of sides){
   const t=(gunAt(k.h,i)+side*(k.lower?.45:.231))/half
   const len=.104+.16*hash(t,i)
   const lip=u=>k.skinAt(e,t,1-u*len,.028)
   b.tube('oak',tar,arc(4,lip),u=>.039-.036*u,5)
   b.cord([k.outer(e,t,.435,.023),k.outer(e,t,.225,.111),lip(.02)],.019,0x875934,4)
  }
 }
 // Keep the edges that project beyond the hull when the small
 // joinery drops out. They share the same draws at both distances.
 const skip=Object.values(b.batches).map(g=>g.used)
 silhouette()
 return skip
}
