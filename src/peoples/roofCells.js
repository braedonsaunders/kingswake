// A hillside roof is laid in patches, from the eaves up. Its builder supplies
// the pitch, sag and sweep. Both skins lose the same cells in a fire.
import {sides} from '../portsMason.js'
import {hash} from '../timbers.js'

const {ceil,hypot,min,max}=Math
const coal=0x231e1e
export function cover(b,p,point){
 const {seed,ruin:r,span,run,col,skin,far,canvas}=p
 const n=far?6:2*ceil(run*.94),rows=far?4:2*ceil(span*.62),depth=canvas?.028:.21
 const burn=p.openFront||seed%2?1:-1
 for(const f of sides){
  if(p.openFront&&f<0)continue
  const edge=(i,j)=>hypot((i-n*.5)/(n*.83),(j-rows*.5)/rows)*.51+.017+hash(seed+i,j)*.077+(f===burn?0:.15)
  const at=(i,j,v=0)=>{
   const u=i>0&&i<n&&j>0&&j<rows?hash(i,j)-.5:0,t=j>0&&j<rows?hash(j,seed+i)-.5:0
   return point(f,f*(1-2*(i+.77*u)/n),(j+.85*t)/rows,v+(canvas?0:.065*u))
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<rows;j++){
    const t=edge(i,j)
    if(r>=t)continue
    const hot=r&&t-r<.052,h=hash(i+seed,j),c=hot?coal:col
    const a=at(i,j),d=at(i+1,j),e=at(i+1,j+1),g=at(i,j+1)
    b.face(far?'oak':skin,c,a,d,e,g,hot?.48:.67+.32*h)
    if(far)continue
    const A=at(i,j,-depth),D=at(i+1,j,-depth),E=at(i+1,j+1,-depth),G=at(i,j+1,-depth)
    b.face(canvas?'canvas':'oak',hot?coal:canvas?col:0x4d3930,G,E,D,A,.57)
    if(!j||r>=edge(i,j-1))b.face('oak',hot?coal:col,A,D,d,a,.53)
    if(j<rows-1&&r>=edge(i,j+1))b.face('oak',coal,g,e,E,G)
    if(!i||r>=edge(i-1,j))b.face('oak',hot?coal:col,a,g,G,A)
    if(i===n-1||r>=edge(i+1,j))b.face('oak',hot?coal:col,D,E,e,d)
    if(!canvas&&(!j||hot||h>.73)){
     const end=at(i+.66,j,-depth-.09*h)
     b.face('oak',hot?coal:0x897b56,at(i+.1,j,.014),end,at(i+.6,j+.64,.026),null,.69)
    }
   }
   if(!canvas&&!far&&r<.26&&skin!=='dressed'){
    for(let k=0;k<4;k++){
     const a=i+k*.23
     b.face('oak',k%2?0x716240:0x978056,at(a,0,-.28-.13*hash(k,i)),at(a+.24,0,-.23),at(a+.24,.8,.05),at(a,.73,.03),.53)
    }
    if(i%3===1)b.beam('oak',0x65503b,at(i,rows-1,.04),at(i,rows+.36,.09),.084)
   }
   if(i%2||far||p.round)continue
   const stop=max(0,min(1,1-(r-.23-hash(seed,i)*.17)*4))
   if(stop>0){
    const x=at(i,0,-depth),y=at(i,rows*stop,-depth)
    b.beam('oak',r>.22?coal:0x594331,x,y,canvas?.065:.15)
    if(stop<1)b.beam('oak',coal,y,at(i,rows*stop+.35,-depth),.077)
   }
  }
  if(!p.round&&r<.39){
   const top=r<.24?1:1-(r-.24)*5
   const x=at(0,0)
   b.beam('oak',r>.26?coal:0x59402e,x,at(0,rows*top),canvas?.09:.24)
   if(f===1)for(let i=0;i<(r>.26?2:6);i++){
    b.beam('oak',r>.21?coal:0x634b37,at(n*i/6,rows),at(n*(i+1)/6,rows),canvas?.12:.22)
   }
  }
 }
}
