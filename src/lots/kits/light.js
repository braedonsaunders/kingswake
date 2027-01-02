import {courtView} from './yards.js'
import {projections} from './fronts.js'
import {profile} from './profile.js'
import {cutRoof,roofRise} from './roof.js'
import {heart,weathered} from '../../peoples/humanTimber.js'

// The deepest surveyed wall edge is 3.76 m below its sill. Bury the
// existing panels past that dip without terrain reads for every block.
const depth=4.5

// A diagonal timber seen edge-on at street distances only needs its face.
function brace(a,x,y,u,v,z,width=.19){
 const d=width*.5/Math.hypot(u-x,v-y),dx=(v-y)*d,dy=(x-u)*d
 a.face('plain',heart,[x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z])
}

function rake(m,lot,p){
 if(p.roof==='hip'||p.race==='gral')return
 const {front,pair,peak,eave,jet}=p
 const X=((front?lot.w:lot.d)+2*jet)/(pair?4:2)
 const Z=((front?lot.d:lot.w)+2*jet)*.5
 for(const k of pair?[-1,1]:[0]){
  const b=m.at(front?k*X:0,eave,front?0:k*X,front?0:-Math.PI/2)
  const h=roofRise(p,k)
  for(const f of [-1,1]){
   const a=b.at(0,0,f*Z,f<0?Math.PI:0)
   for(const s of [-1,1])brace(a,s*(X+.37),-.08,f*peak,h,.46,.28)
   a.panel('plain',heart,0,h*.46,.055,X,.2)
   a.panel('plain',heart,f*peak*.82,h*.48,.06,.21,h*.5)
   if(X>3)a.panel('lit',0x938c7e,f*peak*.4,h*.11,.065,.76,h*.3)
  }
 }
}

// Match the harbour's first sill and the overhang above it. Frost on
// the slates and the leaded windows use the harbour materials directly.
function frontage(m,lot,p){
 const {w,d,floors}=lot,{eave,jet,seed,l,race}=p
 const stone=race==='dwarf'||race==='gral'||race==='human'&&l.rich&&lot.tier>=2
 const base=stone?l.rock:race==='human'?weathered:p.wallColor
 const fh=floors>1?(eave-3.3)/(floors-1):eave
 const framed=race==='human'||race==='elf'||race==='vesk'
 const trim=framed?heart:l.trim
 for(let k=0;k<4;k++){
  const b=m.at(0,0,0,k*Math.PI/2),W=k%2?d:w,Z=(k%2?w:d)/2
  b.panel('plain',base,0,-depth,Z,W,(floors>1?3.3:eave)+depth,.46)
  if(floors>1){
   b.panel('plain',p.wallColor,0,3.3,Z+jet,W+jet*2,eave-3.3,.69)
   if(jet)b.face('plain',heart,[-W/2,3.3,Z],[W/2,3.3,Z],[W/2+jet,3.3,Z+jet],[-W/2-jet,3.3,Z+jet])
  }
  if(!k){
   b.panel('plain',trim,0,-.07,Z+.04,2.07,2.73)
   b.panel('plain',0x241b19,0,0,Z+.075,1.6,2.35)
  }
  for(let j=0;j<floors;j++){
   const y=j?3.3+(j-1)*fh:0,H=j||floors===1?fh:3.3
   const a=b.at(0,y,Z+(j?jet:0)),L=W+(j?2*jet:0),n=Math.max(2,Math.min(4,Math.floor(L/2.62))),step=(L-.22)/n
   a.panel('plain',trim,0,H-.27,.044,L+.18,.29,.63)
   for(const f of [-1,1])a.panel('plain',trim,f*(L/2-.115),0,.04,.23,H,.6)
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    if(i&&j&&framed)a.panel('plain',trim,x-step*.5,0,.046,.15,H)
    if(!j&&!k&&Math.abs(x)<1.65)continue
    if(j&&(i+k+j+(seed>>>7))%4===0&&framed){
     const u=(i+j)%2?.44:-.44
     brace(a,x-u*step,.05,x+u*step,H-.18,.066)
     if(seed%3===1)brace(a,x+u*step,.05,x-u*step,H-.18,.067)
    }else{
     const wide=step*.42
     a.panel('plain',trim,x,.79,.055,wide+.31,1.57)
     const shine=(seed+i*3+j+k)%5
     a.panel(shine?'lit':'plain',race==='gral'?0x363b39:shine>2?0xbcbfbb:shine?0x85877b:weathered,x,.94,.09,wide,1.23)
    }
   }
  }
 }
 rake(m,lot,p)
}

// Keep a small cut available for previews of the survey.
export function light(m,lot,{rich=false,winter=false,height=()=>-.12}={}){
 const p=profile(lot),{w,d,floors}=lot
 const {eave,chimney}=p
 if(rich)frontage(m,lot,p)
 else for(let i=0;i<4;i++){
  const a=m.at(0,0,0,i*Math.PI/2),W=i%2?d:w,Z=(i%2?w:d)/2
  a.panel('plain',p.wallColor,0,-depth,Z,W,eave+depth,.62)
  a.panel('plain',heart,0,eave-.22,Z+.03,W,.22)
  if(!i)a.panel('plain',0x342720,0,0,Z+.04,1.65,2.39)
  for(const f of [-1,1])a.panel('plain',heart,f*(W/2-.1),0,Z+.02,.19,eave)
  for(let j=0;j<Math.min(floors,4);j++){
   const y=j*eave/floors
   if(j)a.panel('plain',heart,0,y-.13,Z+.04,W,.21)
   for(const f of [-1,1])a.panel('lit',p.race==='gral'?0x363b39:0xc2cacc,f*W*.285,y+.92,Z+.06,Math.min(1.64,W*.17),1.35)
  }
 }
 cutRoof(m,lot,p,rich)
 if(rich)projections(m,lot,p,true)
 if(rich&&lot.court)courtView(m,lot,p,winter,height)
 if(chimney){
  m.box('plain',0x796253,chimney.x,eave,chimney.z,.61,chimney.y-eave,.56,.48)
  if(rich)m.box('plain',0x564338,chimney.x,chimney.y-.23,chimney.z,.83,.23,.78)
 }
}
