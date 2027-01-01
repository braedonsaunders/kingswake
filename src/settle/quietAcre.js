import {graveRow} from '../../shared/settle/kit.js'
import {from} from '../../shared/plan.js'
import {rushes,fittings} from '../peoples/fittings.js'
import {sides} from '../portsMason.js'

const {sin,cos,hypot}=Math
// One set of knife strokes, run on a three by five grid.
const cuts={
 A:'0402102224 0222',B:'040010211202 12231404',D:'04001021231404',
 E:'20000424 0212',H:'0004 2024 0222',I:'0020 1014 0424',K:'0004 200224',
 L:'000424',M:'0400122024',N:'04002420',O:'10010314232110',R:'040010212202 1224',
 S:'200001232404',T:'0020 1014',U:'0003142320'
}
function write(m,text,y){
 for(const [i,c] of [...text].entries()){
  if(!cuts[c])continue
  const u=(i-text.length/2)*.057
  for(const path of cuts[c].split(' ')){
   for(let j=2;j<path.length;j+=2){
    const point=k=>[u+.018*path[k],y-.022*path[k+1]]
    const [x,v]=point(j-2),[X,V]=point(j),s=.005/hypot(X-x,V-v),a=(V-v)*s,b=(x-X)*s
    m.face('plain',0x392418,[x+a,v+b,.061],[X+a,V+b,.061],[X-a,V-b,.061],[x-a,v-b,.061])
   }
  }
 }
}
export function graves({b,ground},pr){
 for(const [i,q] of graveRow(pr).entries()){
  const p=from(pr,q.x,q.z),y=ground(p.x,p.z),m=b.at(p.x,y,p.z,pr.a||0)
  if(pr.old){
   const x=.21*sin(i*4+1),h=.57+.35*cos(i*5)**2
   if(i%2){
    m.beam('oak',0x706051,[0,-.22,0],[x,h,.13],.14,.1)
    m.beam('oak',0x897967,[x-.34,h-.18,.15],[x+.34,h-.18-x*.8,.15],.19,.07)
   }else{
    m.beam('moss',0x90877a,[0,-.22,0],[x,h,.02],.57,.22)
    m.facets('moss',0x8c8376,x,h-.1,.02,.255,.18,.16,7)
   }
   continue
  }
  // Drape the sod over the ground. Seen end on, each strip has a dark cut edge.
  const pt=(u,v)=>{
   const x=.49*u,z=1.03+.96*v,[X,,Z]=m.point(x,0,z)
   return [x,ground(X,Z)-y-.055+.36*(1-u**4)*(1-v**4),z]
  }
  for(let j=-4;j<4;j++)for(let k=-5;k<5;k++){
   const x=j/4,z=k/5,c=(j+k)%3?0x83923d:0x788738
   m.face('rock',c,pt(x,z),pt(x,z+.2),pt(x+.25,z+.2),pt(x+.25,z))
   for(let t=0;t<5;t++){
    const l=43*j+7*k+31*i+t*2.44
    const [a,h,v]=pt(x+.125+.118*sin(l*7),z+.1+.09*cos(l*13))
    const f=.067*sin(l)
    m.face('plain',t%2?0x839245:0xb2ac57,[a-.009,h-.018,v],[a+.009,h-.018,v],[a+f,h+.048+.026*cos(l*7),v+.02])
   }
  }
  m.box('oak',0x986338,0,-.22,-.06,.146,1.38,.108)
  m.box('oak',0xd4a674,0,.76,.01,.74,.34,.095)
  for(const f of sides){
   m.beam('oak',0xb68853,[0,1.19,.01],[f*.4,1.11,.01],.066,.165)
   m.box('plain',0x684532,f*.327,.907,.06,.019,.021,.012)
  }
  write(m,pr.boards?.[i]||'',1.041)
  if(pr.boards?.[i]==='HOB MARLOE')write(m,'SMITH',.916)
 }
}

export function soupRoom(m,seats,board){
 for(const {x,z,a} of seats){
  const bed=m.at(x,0,z,a)
  bed.box('oak',0x61402c,0,.035,0,1.98,.22,1.06)
  bed.box('oak',0xc8a356,0,.25,0,1.94,.18,1)
  rushes(bed,0,.432,0,2.05,1.08,z)
  for(let i=0;i<47;i++){
   const u=.97*sin(i*41),v=.51*cos(i*15)
   bed.beam('oak',i%2?0xf4c471:0xaf843f,[u,.33,v*.86],[u+.081*sin(i),.48+.045*cos(i),v*1.11],.017)
  }
  bed.box('canvas',0xd2c1a5,-.72,.427,0,.4,.124,.76)
  bed.box('canvas',x>0?0x5c6561:0x825036,.6,.43,0,.63,.069,1.07)
  for(const u of [.36,.82])bed.box('canvas',0xd6b975,u,.50,0,.033,.008,1.08)
  bed.seat(0,.44,0,0,.77,'bench')
 }
 board(0,-1.36,1.63,1.1,.58)
 const bowl=m.at(0,.58,-1.36)
 bowl.facets('oak',0x834329,0,0,0,.19,.23,.45,18)
 bowl.facets('plain',0xcc893e,0,.231,0,.39,.004,.39,18)
 for(let i=0;i<16;i++)bowl.facets('plain',i%3?0xd9c586:0x6a822a,.24*cos(i*2.33),.236,.28*sin(i),.037,.013,.029,5)
 bowl.beam('oak',0xb5844d,[.15,.215,.05],[.49,.43,.15],.04)
 for(const f of sides)fittings('human').candle(m,f*1.29,2.65,-1.4,1.15,.82)
}
