// Is the way through every settlement free? Nothing solid may stand on a path,
// except what it leads to, and no path may go through a house. Run: node tools/settleWay.mjs
import {loadAtlas} from '../server/atlas.js'
import {settleSites} from '../shared/settle/index.js'
import {buildingSpec} from '../shared/settle/kit.js'
loadAtlas()
const {hypot,cos,sin,abs,max}=Math
let faults=0;const say=(...a)=>{faults++;console.log(...a)}
for(const s of settleSites){
 const p=s.settle
 for(const [i,[x0,z0,x1,z1]] of (p.paths||[]).entries()){
  const L=hypot(x1-x0,z1-z0),n=max(1,Math.ceil(L/.5)),hit=new Map()
  for(let k=0;k<=n;k++){
   const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n
   for(const b of p.buildings||[]){
    const sp=buildingSpec(b);if(sp.shore)continue
    const c=cos(b.a||0),q=sin(b.a||0),u=c*(x-b.x)-q*(z-b.z),v=q*(x-b.x)+c*(z-b.z)
    if(abs(u)<sp.w/2-.6&&abs(v)<sp.d/2-.6)hit.set('house '+b.id,(hit.get('house '+b.id)||0)+1)
   }
   for(const pr of p.props||[])if(['sign','flag','lantern','post','well','woodpile','cart','wagon','barrels','crates','stones','fence','trough','fire'].includes(pr.type)&&hypot(pr.x-x,pr.z-z)<.7&&hypot(pr.x-x0,pr.z-z0)>2.6&&hypot(pr.x-x1,pr.z-z1)>2.6)hit.set(pr.type+' '+pr.x.toFixed(1)+','+pr.z.toFixed(1),1)
  }
  for(const [k,m] of hit)if(!k.startsWith('house')||m>3)say(p.id,'path',i,k)
 }
}
console.log(faults?faults+' things in the way':'Every way is free')
