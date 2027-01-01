// Placement and daily appearance belong to the simulation. The display
// supplies the optional hand props, which never affect contact.
import {stand,rivals} from './archery.js'
import {benches,pavilion as P} from './siteArchery.js'
import {stand as lift} from './siteBalloons.js'
import {siteById} from './sites.js'
import {settlePeople} from './settle/kit.js'
const {sin,cos,PI,floor}=Math
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}
const balloonPilots={
 westair:{name:'Hobb',as:'lord',dye:0x7a3222,family:'Three brothers',singed:true},
 roundair:{name:'Lucien',as:'lord',dye:0x2a4468,family:'Three brothers'},
 eastair:{name:'Ozias',as:'lord',dye:0x2c5642,family:'Three brothers'}
}
export function sitePeople(id,G,{crew=[],time,law}={}){
 switch(id){
  case 'fleche':{
 const kinds=['goodwife','merchant','elder','docker','maid','crone','clerk','sailor','smith','cook','rover'],dyes=[0x7a3f2c,0x2f5d6b,0x4d6b3a,null,0x5a3a5e,0xa57a2f,null],crowd=[]
 for(const [i,s] of benches.entries())for(const e of [-.7,.62]){if(hash(i*3+e*9,7)<.36)continue;const x=s.x+cos(s.a)*e,z=s.z-sin(s.a)*e;crowd.push({id:'c'+crowd.length,x,z,y:G(x,z)-.06,a:PI,as:kinds[(i*3+(e>0?1:0))%11],dye:dyes[(i*2+(e>0?1:0))%7]||undefined,pose:'sit',far:75,rest:'sit'})}
 return [
  {id:'dibble',x:-11.6,z:-9.9,y:stand.y,a:-.9,as:'clerk',dye:0x7b3b2c,far:120},
  ...rivals.map((r,i)=>({id:r.id,kind:'archer',x:r.x,z:r.z,y:stand.y,a:PI,as:['elder','maid','archer'][i],dye:[0xa57a2f,0x4d7a4a,undefined][i],size:[1,.92,1.04][i],pose:'aim',far:160})),
  ...crowd,{id:'pour',x:P.x+.2,z:P.z+2,y:G(P.x,P.z+2),a:PI,as:'cook'}]
  }
  case 'westair':case 'roundair':case 'eastair':return [{...balloonPilots[id],...lift,id:'pilot',a:PI,turns:true}]
  // Along the roads and in the settlements whoever lives there is written on the plan.
  default:{const s=siteById.get(id);return s?.settle?settlePeople(s,G,time,undefined,law):s?.folk||[]}
 }
}
