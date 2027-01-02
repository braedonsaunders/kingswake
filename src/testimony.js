// Business between takes. These are the close rigs from the street, including
// for the player listening a few paces off. The speaker keeps their own face.
import {Quaternion} from 'three'
import {put} from './errands.js'
import {partsOf} from './greetings.js'
import {Mason,iron,brass} from './portsMason.js'
import {bow} from './wool.js'

const {sin,cos,PI,min,max}=Math
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const directions=[
 ['I was in with the fish','pip'],['That’s my drilling','iron'],
 ['My Nev cut the corks','cap'],['There was a hill where','hill'],
 ['I saw the far side of my hand','palm'],['towing a chain','chain'],
 ['a finger to her lips','hush'],['my lamp go out','wick'],
 ['Kit tears a page','log'],['Nell has kept the piece','mesh']
]
// Short details belong to the gesture. A page turned early cancels them.
const cues={iron:['metal',1.33],wick:['cloth',1.67],log:['page',1.52],mesh:['rope',1.82],chain:['cloth',2.3]}
const ring=(r,h)=>Array.from({length:19},(_,i)=>[r*cos(i*PI/9),h,r*sin(i*PI/9)])
const props={
 iron(m){
  for(const y of [.015,.092])m.round('plain',0x423f3a,0,y,0,.073,.015,.073,14)
  m.round('plain',iron,0,.019,0,.07,.075,.07,14)
  for(let i=0;i<8;i++)m.facets('brass',brass,.071*cos(i*PI/4),.059,.071*sin(i*PI/4),.006,.012,.006,6)
  m.cord(ring(.072,.025),.003,0xa29b8e)
 },
 wick(m){
  for(let i=0;i<3;i++)m.cord(Array.from({length:28},(_,j)=>{
   const t=j/27,a=PI*2*i/3+j
   return [-.043+.007*sin(a),-.086+.027*sin(PI*2*t),-.105+.21*t+.006*cos(a)]
  }),.006,i===2?0xa27643:0xe9cca0,5)
 },
 log(m){
  // Ledger held open by the edges. A single word breaks the ruled columns.
  const page=m.at(-.119,-.009,0)
  page.box('oak',0x59301d,0,-.166,0,.254,.317,.024)
  page.box('canvas',0xe6d29c,0,-.157,-.018,.238,.299,.009)
  for(let j=0;j<13;j++){
   const y=.113-j*.021
   page.box('plain',0x87614a,0,y,-.025,.219,.001,.001)
   for(let i=0;i<8;i++){
    if(j===6)continue
    const x=-.1+.026*i
    page.tube('plain',0x392e28,Array.from({length:10},(_,k)=>[x+.002*k,y+.005+.004*sin(k*2.7+i+j*3),-.027]),.0011,3)
   }
  }
  // Nothing. The only entry across all three columns.
  const script=[[[0,0],[0,6],[4,0],[4,6]],[[8,1],[7,3],[6,2],[6,0],[8,0],[8,2]],[[11,5],[10,0],[12,1]],[[9,3],[12,3]],[[14,6],[13,0],[15,3],[16,0]],[[18,3],[18,0],[20,1]],[[18,5],[18,4]],[[20,0],[21,3],[21,1],[23,3],[24,0]],[[28,2],[27,3],[26,2],[26,0],[28,1],[29,3],[28,-2],[26,-3],[25,-2],[30,0]],[[31,0],[31,.6]]]
  for(const stroke of script)page.tube('plain',0x271510,stroke.map(([x,y])=>[(x-15)*.00234,-.009+y*.002,-.027]),.001,4)
  for(const x of [-.048,.056])page.box('plain',0x995537,x,-.145,-.027,.001,.278,.001)
  for(let i=0;i<7;i++)page.facets('brass',brass,-.119,-.14+.042*i,0,.007,.012,.03,6)
 },
 mesh(m){
  for(let i=-4;i<=4;i++)for(const f of [-1,1]){
   const t=i*.043
   m.cord([[t,-.095,.012],[t+f*.152,-.28,.015],[t,-.48,.042]],.0038,0xb58b5c,4)
  }
  m.cord([[-.18,-.095,0],[.18,-.095,0]],.008,0x744c33)
  bow(m,0,-.14,-.014)
 }
}
const old=[new Quaternion(),new Quaternion(),new Quaternion()]
function reach(l,s,k,p,way,palm){
 const bones=[l.a,l.e,l.h]
 for(let i=0;i<3;i++)old[i].copy(bones[i].quaternion)
 put(l,s,p,{way,palm})
 for(let i=0;i<3;i++)bones[i].quaternion.slerp(old[i],1-k)
}
export function testimony(text,start,g,at){
 const kind=directions.find(([words])=>text.includes(words))?.[1]
 if(!kind)return
 let b,model,group,cue=cues[kind]
 const palette=g.sites?.palette
 const remove=()=>{model?.removeFromParent();model?.traverse(m=>{if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()});model=null}
 return {kind,remove,pose(root,grasp,now){
  if(group!==root){
   group=root;b=partsOf(root)
   if(props[kind]&&palette){
    if(!model){const m=new Mason();props[kind](m);model=m.finish(palette)}
    b.L.h.add(model)
    if(kind==='mesh'||kind==='log')model.position.set(0,-.088,0)
    if(kind==='mesh')model.scale.setScalar(.445)
   }
  }
  const t=now-start,k=ease((t-.23)/.62),beat=(a,z)=>ease((t-a)/.53)*ease((z-t)/.84)
  if(cue&&t>=cue[1]){
   g.sound.emit(cue[0],{at,v:.38,r:9})
   cue=null
  }
  const {head,chest}=b
  const left=(a,p,w=[0,1,0],n=[0,0,1])=>reach(b.L,1,a,p,w,n)
  const right=(a,p,w=[0,1,0],n=[0,0,1])=>reach(b.R,-1,a,p,w,n)
  if(kind==='pip'){
   const low=beat(.48,8)+beat(17,23)
   head.rotation.x-=low*.44;head.rotation.z+=.11*low
   chest.rotation.x-=.05*low
   left(k,[-.014,.15,-.247],[-1,-.1,0],[0,0,1])
   right(k,[.052,.16+.023*sin(t*2.5),-.28],[1,-.13,.1],[0,0,1])
  }
  if(kind==='iron'){
   const show=beat(.7,7.5)
   left(show,[.117,.46,-.281],[-.5,1,0],[0,0,-1])
   right(show,[.052,.31,-.298],[.91,.3,.21],[0,0,1])
   head.rotation.x-=.24*show;head.rotation.y-=.25*show
   grasp?.(1,.73*show)
   const point=beat(26,32)
   left(point,[.55,.37,-.39],[1,.15,-.4],[0,-1,0])
   head.rotation.y-=.49*point
  }
  if(kind==='cap'||kind==='hill'){
   const look=kind==='cap'?beat(8,14):beat(1,12)
   chest.rotation.z-=look*.12;head.rotation.y-=look*.54
   head.rotation.x+=look*(kind==='hill'?.23:-.07)
  }
  if(kind==='palm')left(beat(2,9),[.18,.54,-.34],[-.28,1,0],[0,0,-1])
  if(kind==='chain'){
   const hold=beat(2,13)
   left(hold,[.076,.285,-.269],[-.2,.84,-.6],[1,0,0])
   right(hold,[-.071,.287,-.264],[.2,.84,-.6],[-1,0,0])
   head.rotation.x-=.25*hold
  }
  if(kind==='hush'){
   const hush=beat(4.45,11)
   head.rotation.y*=1-hush;head.rotation.x*=1-hush
   right(hush,[-.021,.481,-.17],[.12,1,0],[1,0,0])
   grasp?.(-1,.09)
  }
  if(kind==='wick'){
   const give=beat(1,12)
   left(give,[.08,.434,-.37],[-.22,.25,-1],[0,1,0])
   head.rotation.x-=.34*give
   right(beat(7.8,12),[.04,.33,-.41],[.56,-.62,-.55],[0,-1,0])
  }
  if(kind==='log'||kind==='mesh'){
   const show=ease((t-(kind==='log'?.85:1.1))/.9)
   left(show,[.146,kind==='log'?.32:.405,-.352],[-.68,.59,-.21],[0,0,-1])
   right(show,[-.136,kind==='log'?.316:.399,-.36],[.68,.53,-.16],[0,0,-1])
   if(model){
    // Hold by the corner. Let the paper or net hang below the fingers,
    // independent of the angle at which the wrist turns.
    model.quaternion.copy(b.L.a.quaternion).multiply(b.L.e.quaternion).multiply(b.L.h.quaternion).invert()
    model.rotateX(-.18);model.rotateZ(.068*sin(t*1.4))
    if(kind==='mesh'){model.position.set(0,-.088,0);model.translateX(-.145).translateY(.05)}
    model.visible=show>.12
   }
   grasp?.(1,.54);grasp?.(-1,.58)
   head.rotation.x-=.27*beat(1.4,4.5)
  }
 }}
}
