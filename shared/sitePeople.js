import {villagePoses,villageChildSpec,villageChildAt} from './villager.js'
// Placement and daily appearance belong to the simulation. The display
// supplies the optional hand props, which never affect contact.
import {boathouse as B,fry,dockTop} from './siteCamp.js'
import {hall} from './siteHaven.js'
import {stand,rivals} from './archery.js'
import {benches,pavilion as P} from './siteArchery.js'
import {stage as S,seats,boats} from './siteMusic.js'
import {tower as K,basins} from './sitesEast.js'
import {stand as lift} from './siteBalloons.js'
import {isNight} from './talk.js'
import {siteById,sitesNear,toWorld} from './sites.js'
import {settlePeople,roleOf} from './settle/kit.js'
import {siteFolkAt,hasRound} from './siteRounds.js'
const {sin,cos,PI,floor}=Math,tau=2*PI
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}
const balloonPilots={
 westair:{name:'Hobb',as:'lord',dye:0x7a3222,family:'Three brothers',singed:true},
 roundair:{name:'Lucien',as:'lord',dye:0x2a4468,family:'Three brothers'},
 eastair:{name:'Ozias',as:'lord',dye:0x2c5642,family:'Three brothers'}
}
export function sitePeople(id,G,{has=()=>false,lute=[],fid=()=>[],music=()=>[],crew=[],time,law}={}){
 switch(id){
  case 'camp':{
 return [
  {id:'host',x:-3.2,z:-30.4,y:.32,a:0,as:'goodwife',dye:0x7a3f2c,size:.97},
  {id:'shipwright',x:B.x-2.35,z:B.z+1.4,y:B.y,a:-PI/2,as:'elder',pose:'tend',turns:true,holds:[[-1,'plane',.02,-.12,-.05,PI/2,0,0,1]]},
  {id:'cook',x:fry.x-.1,z:fry.z-1.35,y:0,a:0,as:'cook',pose:'tend',turns:true,holds:[[-1,'spoon',0,-.1,-.05,0,.4,0,1.6]]},
  {id:'guide',x:-6.4,z:38.4,y:dockTop-.0,a:0,as:'archer',pose:'sit',sits:.5,dye:0x3f5f4a},
  {id:'fiddler',x:fry.x-1.6,z:fry.z+3.4,y:0,a:PI-.3,as:'sailor',pose:'fiddle',dye:0x5a3a5e,when:(g,n)=>n>.3},
  {id:'dancer',x:fry.x+1.2,z:fry.z+3.2,y:0,a:-.6,as:'maid',pose:'dance',when:(g,n)=>n>.3},
  {id:'eater1',x:fry.x-5.85,z:fry.z+.2,y:0,a:PI/2,as:'merchant',pose:'sit',sits:.5},{id:'eater2',x:fry.x-4.15,z:fry.z-1.2,y:0,a:-PI/2,as:'deckhand',pose:'sit'},{id:'eater3',x:fry.x+5.25,z:fry.z+1.3,y:0,a:-PI/2,as:'docker',pose:'sit',dye:0x2f5d6b},
  {id:'guest',x:5.2,z:-29.95,y:.18,a:-.2,as:'clerk',pose:'sit'},{id:'drinker',x:2.2,z:-36.2,y:.32,a:PI,as:'rover',pose:'sit'}
 ]
  }
  case 'haven':{
 return [
  {id:'steward',x:0,z:-56.6,y:hall.y+.2,a:0,as:'abbess',dye:0x31485c,pose:'tend',turns:true},{id:'archive',x:22.6,z:-23.4,y:9,a:.0,as:'clerk',dye:0x5a3a5e},{id:'gardener',x:-10.3,z:22,y:3,a:PI/2,as:'crone',dye:0x4d6b3a,holds:[[-1,'broom',0,-.5,-.05,0,0,0,1]]},
  {id:'warden',x:-1.9,z:58.2,y:3,a:0,as:'guard'},{id:'w2',x:-8.1,z:58.2,y:3,a:0,as:'guard'},{id:'w3',x:3.4,z:-39.6,y:15.3,a:0,as:'guard'},{id:'w4',x:-3.4,z:-39.6,y:15.3,a:0,as:'guard'},
  {id:'c1',x:14.4,z:33.2,y:2.95,a:PI-.6,as:'goodwife',dye:0x2f5d6b,pose:'sit'},{id:'c2',x:13.6,z:33.8,y:2.95,a:PI-.6,as:'elder',pose:'sit'},{id:'c3',x:-27.4,z:12.6,y:3,a:1.4,as:'lord',dye:0x31485c},{id:'c4',x:-25.9,z:12.9,y:3,a:-1.6,as:'maid',dye:0xa57a2f},
  {id:'c5',x:33,z:23.6,y:3,a:-1.2,as:'cook'},{id:'c6',x:-32.6,z:23.4,y:3,a:1.4,as:'merchant',dye:0x7a3f2c},{id:'c7',x:4,z:9.4,y:3,a:PI+.3,as:'clerk',dye:0x2f5d6b},{id:'c8',x:20,z:-14.4,y:9,a:0,as:'maid',pose:'lean'},{id:'c9',x:-6.4,z:30.6,y:3,a:2.6,as:'rover',dye:0x4d6b3a,pose:'lute',holds:has('lute')?[[1,'lute',.05,-.12,-.06,PI*.5,.2,1.2,1]]:[],when:(g,n)=>n>.3}
 ]
  }
  case 'fleche':{
 const kinds=['goodwife','merchant','elder','docker','maid','crone','clerk','sailor','smith','cook','rover'],dyes=[0x7a3f2c,0x2f5d6b,0x4d6b3a,null,0x5a3a5e,0xa57a2f,null],crowd=[]
 for(const [i,s] of benches.entries())for(const e of [-.7,.62]){if(hash(i*3+e*9,7)<.36)continue;const x=s.x+cos(s.a)*e,z=s.z-sin(s.a)*e;crowd.push({id:'c'+crowd.length,x,z,y:G(x,z)-.06,a:PI,as:kinds[(i*3+(e>0?1:0))%11],dye:dyes[(i*2+(e>0?1:0))%7]||undefined,pose:'sit',far:75,rest:'sit'})}
 return [
  {id:'dibble',x:-11.6,z:-9.9,y:stand.y,a:-.9,as:'clerk',dye:0x7b3b2c,far:120},
  ...rivals.map((r,i)=>({id:r.id,kind:'archer',x:r.x,z:r.z,y:stand.y,a:PI,as:['elder','maid','archer'][i],dye:[0xa57a2f,0x4d7a4a,undefined][i],size:[1,.92,1.04][i],pose:'aim',far:160})),
  ...crowd,{id:'pour',x:P.x+.2,z:P.z+2,y:G(P.x,P.z+2),a:PI,as:'cook'}]
  }
  case 'music':{
 const N=(g,n)=>n>.28,D=(g,n)=>n<=.28
 const face=(x,z)=>Math.atan2(S.x-x,S.z-z)
 const crowd=[],kinds=['sailor','goodwife','merchant','docker','maid','crone','elder','deckhand','clerk','rover','smith','cook','archer','lord'],dyes=[0x7a3f2c,0x2f5d6b,0x4d6b3a,0x5a3a5e,0xa57a2f,0x8a3a2a,null]
 for(const [i,s] of seats.entries())for(const e of [-1,0,1]){if(hash(i*3+e,2)<.45)continue;const x=s.x+cos(s.a)*e*1.05,z=s.z-sin(s.a)*e*1.05;crowd.push({id:'sit'+crowd.length,x,z,y:G(x,z)-.06,a:face(x,z),as:kinds[(i*5+e+3)%14],dye:dyes[(i+e+2)%7]||undefined,pose:hash(i,e+4)<.42?'clap':'sit',sits:.5,when:N,far:70});if(hash(i,e+4)<.42)Object.assign(crowd.at(-1),{y:G(x,z)-.02,x:x-sin(s.a)*.55*-1,z:z+cos(s.a)*.55*1})}
 for(let i=0;i<7;i++){const a=i*tau/7,x=3.6*sin(a),z=-11.6+2.5*cos(a);crowd.push({id:'step'+i,x,z,y:G(x,z),a:a+PI/2,as:kinds[(i*3+1)%14],dye:dyes[(i*2)%7]||undefined,pose:'dance',when:N,far:80,ring:[0,-11.6,a]})}
 return [
  {id:'leader',x:-1.9,z:S.z-3.4,y:S.y,a:PI,as:'rover',dye:0x9b3d2c,pose:'lute',holds:lute,when:N,far:160,fixed:true},{id:'leader',x:-1.9,z:S.z-3.4,y:S.y,a:PI,as:'rover',dye:0x9b3d2c,when:D},
  {id:'fid',x:1.6,z:S.z-2.6,y:S.y,a:PI-.2,as:'maid',dye:0x2f5d6b,pose:'fiddle',holds:fid(),when:N,far:160},
  {id:'fid2',x:-4.2,z:S.z-.6,y:S.y,a:PI+.35,as:'elder',pose:'fiddle',holds:fid(),when:N,far:160},
  {id:'sing',x:0,z:S.z-4.3,y:S.y,a:PI,as:'goodwife',dye:0xa57a2f,pose:'sing',when:N,far:160},
  {id:'drums',x:3.2,z:S.z+2.45,y:S.y,a:PI,as:'smith',pose:'drum',sits:.5,when:N,far:160},
  {id:'low',x:-3.1,z:S.z+1.65,y:S.y,a:PI+.25,as:'merchant',pose:'lute',sits:.5,holds:lute,when:N,far:160},
  {id:'brewer',x:-17.2,z:-13.6,y:G(-17.2,-13.6),a:.5,as:'cook',dye:0x4d6b3a},{id:'baker',x:17.2,z:-13.6,y:G(17.2,-13.6),a:-.5,as:'crone'},
  {id:'dancer',x:3.6,z:-8.2,y:G(3.6,-8.2),a:PI*.9,as:'docker',dye:0xa57a2f,when:N},{id:'sleeper',x:seats[1].x,z:seats[1].z,y:G(seats[1].x,seats[1].z)-.06,a:PI,as:'docker',dye:0xa57a2f,pose:'sit',when:D},
  ...crowd,
  ...boats.slice(0,6).map(([x,z,a,i])=>({id:'afloat'+i,x:x+.25*sin(a),z:z+.25*cos(a),y:-.22,a:face(x,z),as:kinds[(i*4+2)%14],dye:dyes[i%6]||undefined,pose:'sit',when:N,far:90}))
 ]
  }
  case 'wasi':{
 return [{id:'keeper',x:-12.6,z:-18.2,y:G(-12.6,-18.2),a:0,as:'crone',dye:0x2f5d6b},
  ...[[0,2.4,3.4],[0,4.6,3.2],[0,.6,3.3],[1,2.2,2.5],[1,5,2.4],[2,1.2,2]].map(([i,a,r],k)=>{const o=basins[i];return {id:'soak'+k,x:o.x+(r-.1)*sin(a),z:o.z+(r-.1)*cos(a),y:o.y-1.02,a:a+PI,as:['docker','goodwife','merchant','elder','sailor','cook'][k],pose:'sit'}})]
  }
  case 'brigade': return [{id:'guide',x:3.8,z:4.6,y:1.9,a:-1.2,as:'captain',dye:0x7b2f25},
  {id:'f1',x:-1.8,z:.4,y:1.9,a:.5,as:'rover',dye:0x3f5a6b,pose:'fiddle',holds:music()},{id:'f2',x:2.6,z:1.0,y:1.9,a:-.8,as:'docker',dye:0x8f2f25,pose:'clap'},{id:'f3',x:-3.1,z:1.6,y:1.86,a:1.3,as:'sailor',pose:'sit'},{id:'f4',x:-2.6,z:6,y:1.86,a:2.4,as:'elder',dye:0x6b6236,pose:'sit'},{id:'f5',x:-1.6,z:6.6,y:1.86,a:2.7,as:'deckhand',dye:0xa8452f,pose:'sit'},{id:'f6',x:-1.5,z:3.7,y:1.9,a:1.6,as:'cook',pose:'tend'},{id:'f7',x:1.2,z:6.6,y:1.9,a:PI+.2,as:'merchant',dye:0x2f5661,pose:'sing'},{id:'f8',x:-5.2,z:15.4,y:G(-5.2,15.4),a:.2,as:'sailor',dye:0x9a7a3f,pose:'tend'},...crew]
  case 'mine':return [{id:'nettie',x:-4.7,z:25.4,y:3,a:.2,as:'crone',dye:0x6b4a2f}]
  case 'gullrock':return [{id:'keeper',x:.6,z:-1.3,y:K.floor,a:0,as:'elder',dye:0x2f4a5b}]
  case 'duchesnay':return [{id:'painter',x:10.9,z:10,y:G(10.9,10),a:PI+.25,as:'maid',dye:0x4d6b3a}]
  case 'sturgeon':return [{id:'rollo',x:9.2,z:6,y:G(9.2,6)+.42,a:-2.4,as:'docker',dye:0x4d5b3a,pose:'sit'}]
  case 'westair':case 'roundair':case 'eastair':return [{...balloonPilots[id],...lift,id:'pilot',a:PI,turns:true}]
  // Along the roads and in the settlements whoever lives there is written on the plan.
  default:{const s=siteById.get(id);return s?.settle?settlePeople(s,G,time,undefined,law):s?.folk||[]}
 }
}
export function travellers(world,q){
 const out=[],time=world.w.time
 for(const site of sitesNear(q.x,q.z)){
  if(site.echo||Math.hypot(q.x-site.x,q.z-site.z)>site.r+155)continue
  const G=(x,z)=>{const w=toWorld(site,x,z);return world.atlas.height(w.x,w.z)-site.y}
  if(site.settle){
   const poses=villagePoses(site,world.w)
   for(const p of site.settle.people||[]){
    const at=poses.get(p.id)
    if(at.hidden)continue
    out.push({...toWorld(site,at.x,at.z),y:site.y+(at.elevated&&at.y!=null?at.y:G(at.x,at.z)),
     angle:(at.a||0)+PI+(site.yaw||0),as:roleOf(p),name:p.name,walk:true,key:site.id+'.'+p.id,saved:true})
   }
   const kid=villageChildSpec(site),cat=kid&&villageChildAt(site,world.w)
   if(cat&&!cat.hidden){
    out.push({...toWorld(site,cat.x,cat.z),y:site.y+G(cat.x,cat.z),
     angle:(cat.a||0)+PI+(site.yaw||0),as:kid.as,name:kid.name,size:kid.size,kid:true,walk:true,key:site.id+'.'+kid.id})
   }
   continue
  }
  for(const t of sitePeople(site.id,G,{time})){
   if(t.when&&!t.when(null,+isNight(time)))continue
   const rounds=!t.fixed&&hasRound(site,t.id)
   const at=rounds?siteFolkAt(site,t,world.w,G):null
   const a=t.ring&&t.ring[2]+time*.5
   const x=at?at.x:t.ring?t.ring[0]+2.7*sin(a):t.x
   const z=at?at.z:t.ring?t.ring[1]+2.7*cos(a):t.z
   const y=at?at.y:(t.y||0),ang=at?at.a:(t.a||0)
   const saved=t.saved??!/^(?:c\d+|f\d+|soak|step|sit|afloat|eater|guest|drinker|sleeper|dancer)/.test(t.id)
   out.push({...toWorld(site,x,z),y:site.y+y,angle:ang+PI+(site.yaw||0),as:t.as,name:t.name,size:t.size,walk:t.walk||rounds,key:site.id+'.'+t.id,saved})
  }
 }
 return out
}
