import {bow} from '../wool.js'
// The drilling is straight. Everything below it ran downhill. One boulder at the
// mouth of the Big Cut shows it: the cut itself is the surveyed ground, untouched.
import {sides,iron} from '../portsMason.js'
import {hash} from '../timbers.js'
import {boulder} from '../backwoods.js'

const {PI,sin,cos}=Math
const glass=0x17212b,deep=0x100e14,chalk=0xd2bda1

function bore(b,at,r){
 const rim=(i,R,d)=>{
  const a=i*PI/4
  return at(R*cos(a)-.32*R*sin(a)-d*.48,R*sin(a),d)
 }
 for(let i=0;i<8;i++){
  const a=rim(i,r,0),c=rim(i+1,r,0)
  b.face('rock',chalk,rim(i,r*1.46,-.007),rim(i+1,r*1.46,-.007),c,a,.74)
  b.face('plain',0x09070a,a,c,rim(i+1,r*.79,.028),rim(i,r*.79,.028))
  b.face('plain',0x060608,rim(i,r*.79,.028),rim(i+1,r*.79,.028),rim(i,0,.03))
 }
}

function rubble(b,ground,x,z,i){
 for(let j=0;j<6;j++){
  const u=x+hash(i,j)*2-1,v=z+hash(i+8,j)*2-1,w=.2+hash(i+1,j)**2
  boulder(b,u,ground(u,v),v,w,w*.79,w*.78,{moss:0,seed:i+j,fine:1,tint:j%3?chalk:0xb19a8b,a:j})
 }
}

function collar(b,x,y,z,a){
 const m=b.at(x,y,z,a)
 for(let i=0;i<14;i++){
  const pt=(i,h)=>[.16*cos(.42*i),h,.16*sin(.42*i)]
  m.beam('plain',iron,pt(i,.05),pt(i+1,.05),.093,.025)
 }
 m.box('plain',0x635c53,.176,0,0,.1,.097,.052)
 m.box('brass',0xb68a4a,.193,.096,0,.029,.016,.029)
}

export function spoil({b,site,ground},pr){
 const tent=site.settle.buildings.find(q=>q.id==='tent')
 const pay=b.at(tent.x-2,tent._y+.08,tent.z-2,tent.a)
 pay.box('oak',0x744632,0,0,0,1.17,.52,.63)
 pay.box('oak',0x9b6239,0,.54,0,1.2,.13,.65)
 for(const f of sides)pay.box('plain',iron,f*.41,0,0,.092,.69,.68)
 pay.box('brass',0xc69f56,0,.31,.35,.15,.32,.053)
 pay.box('plain',deep,0,.38,.38,.045,.073,.013)
 for(let i=0;i<4;i++)collar(pay,.87+i*.24,0,.58+.3*sin(i*2),i)
 const {x,z}=pr,y=ground(x,z)
 const m=b.at(x,y,z,pr.a)
 const edge=[[-1.48,-.51],[.41,-.71],[1.57,-.42],[1.42,.38],[1.62,.9],[1.39,1.34],
  [.89,1.5],[.68,1.69],[.07,1.59],[-.34,1.78],[-.91,1.72],[-1.37,1.42],[-1.51,.95],[-1.38,.61]]
 for(let i=0;i<edge.length;i++){
  const j=(i+1)%edge.length,front=k=>[...edge[k],.68]
  const back=k=>[edge[k][0]*1.33,edge[k][1]*.5-.14,-.99-.45*hash(k)]
  m.face('rock',chalk,front(i),front(j),[0,.77,.68])
  m.face('rock',0xa89b90,front(j),front(i),back(i),back(j))
 }
 for(const f of sides)boulder(m,1.21*f,.45,0,1.1,1.92,1.2,{seed:f+7,fine:1,moss:0,tint:chalk})
 // A thin lip where the drill has blown off the weathered rind.
 for(let i=0;i<32;i++){
  const u=hash(i,2)*2.61-1.33,v=.09+hash(i,7)*.96
  const len=.05+hash(i,5)*.25
  m.tube('rock',0x655e56,[[u,v,.681],[u+.14*len,v-.5*len,.683],[u-.2*len,v-len,.681]],t=>.004*(1-t),3)
 }
 for(const f of sides){
  boulder(m,f*1.49,.6,.53,.59,1.46,.61,{seed:7+f,fine:2,moss:0,tint:chalk})
  boulder(m,f*.73,.13,.8,1.3,.53,.56,{seed:11+f,fine:2,moss:0,tint:chalk})
 }
 for(let i=-5;i<=5;i++){
  const u=i*.235
  bore(m,(x,y,z)=>[x+u,1.22+y,.687+z],.064)
  const h=hash(i,31),len=.08+.98*h*h,r=.034+.04*hash(i,49)
  // The vitrified rim follows the lean of the bore. Chips are set into
  // the face, with the thickest glaze where the melt ran out below.
  const lip=Array.from({length:21},(_,j)=>{
   const a=j*PI/10,r=.071+.006*hash(j%20,i)
   return [u+r*(cos(a)-.32*sin(a)),1.22+r*sin(a),.686]
  })
  m.tube('brass',glass,lip,t=>.009-.004*sin(t*PI*2)+.003*cos(t*PI*12+i),6)
  if(i%4===0)continue
  const run=Array.from({length:10},(_,j)=>[u+.043*sin(j*.68+i)*len,1.16-len*j/9,.682])
  m.tube('brass',glass,run,t=>r*(t>.97?.14:t>.8?.72:.19+.74*(1-t)**3),7)
  for(let j=0;j<3;j++){
   const x=u-.08+.12*hash(j,i),y=.98-.72*hash(i+28,j)
   m.tube('brass',glass,[[x,y+.037,.68],[x+.003,y,.681],[x,y-.013,.68]],t=>.002+.013*sin(t*PI),6)
  }
 }
 for(const f of sides)rubble(b,ground,x+f,z,16)
 const thorn=b.at(-5,ground(-5,15.5),15.5)
 for(const f of sides){
  thorn.tube('bark',0x453028,[[0,-.21,0],[.29*f,.7,0],[.69*f,1,.21]],.042,5)
  for(let j=1;j<6;j++)thorn.beam('bark',0x534435,[.067*f*j,.15*j,0],[.14*f*j,.24*j,.18],.027)
  for(let i=1;i<=7;i++){
   const x=f*(.088*i),y=.56+.063*i,v=hash(i,f)
   const pt=t=>[x+f*t*(.27+.22*v),y+.27*t+.04*sin(6*t),.12-.41*t]
   thorn.tube('bark',0x68503c,Array.from({length:8},(_,j)=>pt(j/7)),t=>.018*(1-t*.96),6)
   for(let j=0;j<6;j++){
    const [u,h,z]=pt(.12+j*.16),dx=(j%2?1:-1)*.043
    thorn.tube('bark',0x7c5a38,[[u,h,z],[u+dx,h+.068,z+.014]],t=>.01*(1-t),4)
    if(hash(i,j)>.62)thorn.facets('plain',0x692621,u,h+.024,z,.023,.041,.023,7)
   }
  }
 }
 bow(thorn,.295,.736,.046)
}
