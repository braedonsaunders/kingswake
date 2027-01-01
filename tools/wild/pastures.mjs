// Survey once, offline. The shore mesh can put an entire town on pilings.
// Look for actual land, shallow water and clear ways out past the piers.
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../../server/atlas.js'
import {habitat} from '../../shared/wildlife.js'
import {district} from '../../shared/streets.js'
import {nearbyGrove,reserved} from '../../shared/grove.js'
import {siteCleared} from '../../shared/sites.js'
import {marches} from '../../shared/marches.js'
import yards from '../../shared/stockyards.js'
// Groves and herd tracks also ask for the district. Leave yesterday's
// pens out of that survey or every run pushes the next one sideways.
for(const id in yards)delete yards[id]
const atlas=loadAtlas(),banks={},tau=Math.PI*2
const {hypot,abs,cos,sin,min}=Math
for(const p of atlas.ports){
 const d=district(atlas,p),rows=banks[p.id]=[],used=[]
 const trails=d.decks.filter(l=>l.type==='trail'||l.type==='bridge'&&l.back<d.high)
 const exits=trails.map(l=>[l.cross?l.x+l.w*l.cross/2:l.x,l.cross?l.z:l.back,l.cross||0])
 const free=(x,z)=>!d.reserved(x,z)&&!d.yard(x,z)&&!siteCleared(x,z,5)&&!marches.some(c=>hypot(c.x-x,c.z-z)<38)
 const picks=[]
 for(let v=-Math.max(280,-d.high+205);v<=156;v+=2)for(let u=-260;u<=260;u+=2){
  const {x,z}=d.world(u,v),y=atlas.height(x,z)
  if(y< -8||!free(x,z)||reserved(atlas,x,z,.8))continue
  picks.push({u,v,x,z,y})
 }
 // Find the closest suitable habitat, preferring a clearing for sheep
 // and a stand of trees on one side for deer.
 function choose(kind,U,V,low,high,room=0,margin=18,side=0){
  const choices=[]
  for(const q of picks){
   const {x,z,y,u,v}=q
   // Not with one foot under a landing stage.
   if(!room&&[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(o=>d.reserved(x+o[0],z+o[1])))continue
   if(y<=low||y>=high||side&&u*side<d.q+5||used.some(o=>hypot(x-o.x,z-o.z)<min(margin,o.margin)))continue
   const delta=hypot(u-U,v-V)
   if(delta>240)continue
   choices.push({...q,delta})
  }
  choices.sort((a,b)=>a.delta-b.delta)
  let best
  for(const q of choices){
   const {x,z,y,delta}=q
   if(kind!=='ducks'&&!habitat(atlas,{kind,id:p.id},+x.toFixed(2),+z.toFixed(2)))continue
   if(best&&delta>best.cost)break
   let good=true,rough=0
   for(let a=0;room&&a<16;a++){
    const r=a%2?room:room*.58,X=x+r*sin(a*tau/16),Z=z+r*cos(a*tau/16),h=atlas.height(X,Z)
    if(!free(X,Z)||h<=low||h>=high){good=false;break}
    rough=Math.max(rough,abs(y-h)/r)
   }
   if(!good||low>=0&&rough>.32)continue
   let cost=delta+rough*60
   if(low>=0){
    const trees=nearbyGrove(atlas,x,z,kind==='deer'?19:Math.max(3,room)).filter(q=>q.type==='tree'||q.type==='rock')
    if(trees.some(q=>hypot(q.x-x,q.z-z)<1.8)||kind==='deer'&&!trees.length)continue
    if(kind==='sheep')cost+=6*trees.length
   }
   if(!best||cost<best.cost)best={...q,cost,margin}
  }
  if(!best)return false
  const {x,z}=best
  used.push(best);rows.push([kind,+x.toFixed(2),+z.toFixed(2)])
  return true
 }
 const primary=exits[0]||[d.q+6,d.street,1]
 const [x,z,s]=primary
 choose('sheep',x+(s||.35)*41,z-(s?6:39),.68,42,12,34)
 for(const [u,v,k] of (exits.length?exits:[primary]))choose('hare',u+k*24+6,v-(k?3:26),.53,55,4,16)
 choose('fox',-x,d.back-34,.7,55,6,25)
 choose('raccoon',d.q+10,-12,.21,6,3)
 choose('deer',x+51,d.high-112,.9,75,12,46)
 for(const side of [-1,1]){
  const u=side*(d.q+24)
  choose('heron',u,-8,-.32,-.08,0,14,side)
  choose('turtle',u,-4,.035,.48,0,12,side)
  choose('loon',u,18,-8,-.85,6,22,side)
 }
 // Some trading posts stand over deep water all the way to the
 // great hall. The otters work along the outer edge of those pilings.
 if(!exits.length)choose('otter',d.q+20,d.high-29,-10,-.65,5)
 if(['kiln','pine','crown'].includes(p.id))choose('beaver',-d.q-7,11,-10,-.6,3,8)
 if(p.id==='oak')choose('hare',32,-52,.6,6,0,6)
 // A duck family uses a small circuit in the water beside the quay.
 if(!choose('ducks',-10,19,-8,-.4,5,9))throw Error(p.id+' has no water')
 console.log(p.id,rows.map(([k,x,z])=>{const a=d.local(x,z);return k[0]+Math.round(a.x)+','+Math.round(a.z)}).join(' '))
}
writeFileSync(new URL('../../shared/pastures.js',import.meta.url),'// Surveyed by tools/wild/pastures.mjs. Species, east and south in metres.\nexport default '+JSON.stringify(banks).replace(/\],"/g,'],\n "')+'\n')
