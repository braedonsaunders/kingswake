import {doctor,skiff} from './sitesManitou.js'
import {tower as K,basins} from './sitesEast.js'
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
  case 'grand':return [
   {id:'doctor',x:doctor.x-.1,z:doctor.z-.7,y:doctor.y+.02,a:.15,as:'captain',dye:0x3a5a52,pose:'sit',turns:true},
   {id:'boatman',x:skiff.x,z:skiff.z,y:-2.52,a:PI/2+.2,as:'sailor',dye:0x8a5a2f,pose:'sit',turns:true}
  ]
  case 'wasi':{
 return [{id:'keeper',x:-12.6,z:-18.2,y:G(-12.6,-18.2),a:0,as:'crone',dye:0x2f5d6b},
  ...[[0,2.4,3.4],[0,4.6,3.2],[0,.6,3.3],[1,2.2,2.5],[1,5,2.4],[2,1.2,2]].map(([i,a,r],k)=>{const o=basins[i];return {id:'soak'+k,x:o.x+(r-.1)*sin(a),z:o.z+(r-.1)*cos(a),y:o.y-1.02,a:a+PI,as:['docker','goodwife','merchant','elder','sailor','cook'][k],pose:'sit'}})]
  }
  case 'brigade': return [{id:'guide',x:3.8,z:4.6,y:1.9,a:-1.2,as:'captain',dye:0x7b2f25},
  {id:'f1',x:-1.8,z:.4,y:1.9,a:.5,as:'rover',dye:0x3f5a6b,pose:'fiddle',tool:'fiddle'},{id:'f2',x:2.6,z:1.0,y:1.9,a:-.8,as:'docker',dye:0x8f2f25,pose:'clap'},{id:'f3',x:-3.1,z:1.6,y:1.86,a:1.3,as:'sailor',pose:'sit'},{id:'f4',x:-2.6,z:6,y:1.86,a:2.4,as:'elder',dye:0x6b6236,pose:'sit'},{id:'f5',x:-1.6,z:6.6,y:1.86,a:2.7,as:'deckhand',dye:0xa8452f,pose:'sit'},{id:'f6',x:-1.5,z:3.7,y:1.9,a:1.6,as:'cook',pose:'tend'},{id:'f7',x:1.2,z:6.6,y:1.9,a:PI+.2,as:'merchant',dye:0x2f5661,pose:'sing'},{id:'f8',x:-5.2,z:15.4,y:G(-5.2,15.4),a:.2,as:'sailor',dye:0x9a7a3f,pose:'tend'},...crew]
  case 'mine':return [{id:'nettie',x:-4.7,z:25.4,y:3,a:.2,as:'crone',dye:0x6b4a2f}]
  case 'gullrock':return [{id:'keeper',x:.6,z:-1.3,y:K.floor,a:0,as:'elder',dye:0x2f4a5b}]
  case 'duchesnay':return [{id:'painter',x:10.9,z:10,y:G(10.9,10),a:PI+.25,as:'maid',dye:0x4d6b3a}]
  case 'sturgeon':return [{id:'rollo',x:9.2,z:6,y:G(9.2,6),a:-2.4,as:'docker',dye:0x4d5b3a,pose:'sit'}]
  case 'westair':case 'roundair':case 'eastair':return [{...balloonPilots[id],...lift,id:'pilot',a:PI,turns:true}]
  // Along the roads and in the settlements whoever lives there is written on the plan.
  default:{const s=siteById.get(id);return s?.settle?settlePeople(s,G,time,undefined,law):s?.folk||[]}
 }
}
