// Survey a rectangle around each trailhead, on the same side of the
// water as the exit. On the rock quays add a timber yard to the dais.
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../../server/atlas.js'
import {survey} from '../../shared/streets.js'
import {track} from '../../shared/roads.js'
import {siteCleared} from '../../shared/sites.js'
import banks from '../../shared/pastures.js'
import {herds,roam} from '../../shared/wildlife.js'
import yards from '../../shared/stockyards.js'
// Groves and herd tracks also ask for the district. Leave yesterday's
// pens out of that survey or every run pushes the next one sideways.
for(const id in yards)delete yards[id]
const a=loadAtlas(),all={},types={
 west:'byre pigsty',oak:'sheepfold byre',veil:'goose henHouse',thorn:'goat pigsty horse',
 cairn:'pigsty henHouse horse',elm:'byre sheepfold horse',lamp:'goat sheepfold',saint:'henHouse goat',
 salt:'byre goose horse',kiln:'pigsty henHouse',rook:'sheepfold byre horse',white:'goat henHouse',
 crown:'byre pigsty horse',bell:'sheepfold goat',pine:'henHouse goat',tarn:'goose sheepfold',
 drift:'pigsty goose',ash:'goat henHouse'
}
const {abs,hypot,min,max,round}=Math
for(const p of a.ports){
 const d=survey(a,p,true),places=all[p.id]=[],exits=d.decks.filter(l=>l.type==='trail'||l.type==='bridge'&&l.back<d.high)
 const ends=exits.map(l=>[l.cross?l.x+l.w/2*l.cross:l.x,l.cross?l.z:l.back])
 const wildlife=[]
 for(const h of herds(a,p.landX,p.landZ,500))if(h.local){
  roam(a,h,0,0)
  for(const l of h.route.legs)for(const [x,z] of h.route.offsets)wildlife.push(d.local(l.a[0]+x,l.a[1]+z))
 }
 for(const [,x,z] of banks[p.id])wildlife.push(d.local(x,z))
 for(const kind of types[p.id].split(' ')){
  if(!ends.length||p.id==='saint'){
   const l=d.decks.find(q=>q.type==='dais')
   places.push([kind,places.length?8:-8,l.back-9,l.y]);continue
  }
  let best,score=1e6
  for(const [u,v] of ends)for(let i=-110;i<=110;i+=2)for(let j=-110;j<=110;j+=2){
   const x=round(u+i),z=round(v+j),pos=d.world(x,z),dist=hypot(i,j)
   if(dist>score||track(pos.x,pos.z,11)||d.height(x,z)<.85||siteCleared(pos.x,pos.z,13)||d.yard(pos.x,pos.z)||d.reserved(pos.x,pos.z))continue
   if(places.some(([,X,Z])=>abs(x-X)<15&&abs(z-Z)<17)||wildlife.some(q=>abs(x-q.x)<12&&abs(z-q.z)<13))continue
   let lo=1e6,hi=-1e6,ok=true
   for(let X=x-7;X<=x+7&&ok;X++)for(let Z=z-6;Z<=z+8;Z++){
    const y=d.height(X,Z),q=d.world(X,Z);lo=min(lo,y);hi=max(hi,y)
    if(y<.6||hi-lo>2.8||d.reserved(q.x,q.z)||d.yard(q.x,q.z)){ok=false;break}
   }
   if(!ok)continue
   const cost=dist+18*(hi-lo)+max(0,z-v)*.55
   if(cost<score){score=cost;best=[kind,x,z]}
  }
  if(!best)throw Error('No ground at '+p.id+' for '+kind)
  places.push(best)
 }
 console.log(p.id,places.map(l=>l.slice(1).join(',')).join(' '))
}
writeFileSync('shared/stockyards.js','// Surveyed by tools/wild/yards.mjs. Town coordinates, deck height only on rock quays.\nexport default '+JSON.stringify(all).replaceAll(']],',']],\n')+'\n')
