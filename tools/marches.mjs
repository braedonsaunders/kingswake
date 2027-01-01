// Look for a defensible clearing off a road beyond each port. Terrain
// and grove generation are identical to the game. Bake to keep saves stable: a
// camp keeps its place for as long as its town does.
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {nearbyGrove} from '../shared/grove.js'
import {clearings} from '../shared/clearings.js'
import {readFileSync,writeFileSync} from 'node:fs'

// Start the offline survey without any existing camp reservations.
const atlas={...loadAtlas(),clearings:{}},places={}
for(const port of atlas.ports){
 const was=clearings[port.id]
 if(was&&Math.hypot(was[0]-port.landX,was[1]-port.landZ)<700){places[port.id]=was;continue}
 const town=district(atlas,port)
 let candidate,score=-1e9
 const {landX:u,landZ:v}=port
 const dir=Math.atan2(u-port.x,port.z-v)
 for(let r=105;r<(candidate?520:2600);r+=r<520?4:12){
  for(let i=-35;i<=35;i++){
   const angle=dir+i*.103
   const x=Math.round(u+r*Math.sin(angle)),z=Math.round(v-r*Math.cos(angle))
   const y=atlas.height(x,z)
   if(y<1||town.reserved(x,z))continue
   const trees=nearbyGrove(atlas,x,z,4.6).length
   let slope=0
   for(let j=0;j<16;j++){
    const h=atlas.height(x+6*Math.sin(j*.3927),z+6*Math.cos(j*.3927))
    slope=Math.max(slope,Math.abs(h-y))
   }
   if(slope>1.7)continue
   let wet=0
   for(let j=0;j<30;j++)if(atlas.height(x+(u-x)*j/30,z+(v-z)*j/30)<0)wet++
   const s=Math.min(y,8)*2-Math.abs(i)*.32-Math.abs(r-160)*.11-slope*12-wet*3-trees*1.8
   if(s>score){
    candidate=[x,z,+Math.atan2(u-x,v-z).toFixed(4)]
    score=s
   }
  }
 }
 if(!candidate)throw Error(port.name+' has no clearing')
 places[port.id]=candidate
 console.log(port.id,candidate,Math.round(score))
}
const file='shared/clearings.js',list=Object.entries(places).map(([id,q])=>` "${id}": ${JSON.stringify(q)}`).join(',\n')
writeFileSync(file,readFileSync(file,'utf8').replace(/export const clearings=\{[^}]*\}/,'export const clearings={\n'+list+'\n}'))
