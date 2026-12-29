// Ten 1 km forest transects in each district. Start each at the same
// hour so the sun does not go down halfway through a daylight count.
// A sighting is a group, even if several animals cross the path.
import {loadAtlas} from '../server/atlas.js'
import {nearbyGrove} from '../shared/grove.js'
import * as wild from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {isNight} from '../shared/talk.js'
import {seeded} from '../shared/rules.js'
import {reserveAt} from '../shared/reserves.js'
import {quarry} from '../shared/hunt.js'
import assert from 'node:assert/strict'

const atlas=loadAtlas(),{hypot,abs,sin,cos}=Math
const regions=[['West',-25500,-2100],['South',-11700,6900],['North',-5700,-13100],['East',17600,-15500],['River',34800,8800]]
const large=new Set(['deer','moose','fox','wolf','bear','beaver','porcupine'])
const step=2,speed=4.8
function lines(x,z){
 const roll=seeded(5744),paths=[]
 for(let i=0;i<1000&&paths.length<10;i++){
  const u=Math.round(x+9000*(roll()-.5)),v=Math.round(z+7800*(roll()-.5)),a=6.28*roll(),dx=sin(a),dz=cos(a)
  if(paths.some(p=>hypot(p.u-u,p.v-v)<1200))continue
  let ok=true,trees=0
  for(let j=0;j<=1000;j+=10){
   const X=u+dx*j,Z=v+dz*j
   if(atlas.height(X,Z)<.6||reserveAt(X,Z)||atlas.ports.some(p=>hypot(p.landX-X,p.landZ-Z)<400)){ok=false;break}
   if(j%100===0)trees+=nearbyGrove(atlas,X,Z,20).filter(o=>o.type==='tree').length
  }
  if(ok&&trees>75)paths.push({u,v,dx,dz})
 }
 assert.equal(paths.length,10)
 return paths
}
const bands=[[7,500],[7,1210],[7,1700],[10,500],[10,1210],[10,1700],[1,500],[1,1210],[1,1700]]
function scan({u,v,dx,dz},band){
 const ids=new Set(),groups=new Set(),big=new Set(),near=new Set()
 const [month,hour]=bands[band],w={time:hour,yearStart:yearStartFor(hour,month,10)}
 const herds=wild.herds(atlas,u+dx*500,v+dz*500,650).filter(h=>abs((h.x-u)*dz-(h.z-v)*dx)<145)
 for(let j=0;j<1000;j+=step){
  const x=u+dx*j,z=v+dz*j,y=atlas.height(x,z)+1.67
  w.time=hour+j/speed
  for(const h of herds){
   if(abs((h.x-x)*dx+(h.z-z)*dz-30)>110)continue
   if(!(wild.activeHerd?wild.activeHerd(h,w):wild.awake(h.kind,isNight(w.time),w)))continue
   for(let k=0;k<h.n;k++){
    const key=h.id+'/'+k
    if(ids.has(key))continue
    const b=wild.roam(atlas,h,k,w.time),X=b.x-x,Z=b.z-z,r=hypot(X,Z)
    if(r>60||r<.2||!wild.habitat(atlas,h,b.x,b.z))continue
    near.add(key)
    if(X*dx+Z*dz<.615*r)continue
    const Y=Math.max(0,atlas.height(b.x,b.z))+(quarry[h.kind]?.body[2]||({loon:.24,heron:.98,turtle:.15,porcupine:.35,sheep:.83}[h.kind]||.25))-y
    if(abs(Y)>.72*r)continue
    // Project every nearby trunk on the sightline. A narrow tree
    // between two terrain samples still blocks the animal.
    let visible=true
    for(const o of nearbyGrove(atlas,x+X/2,z+Z/2,r/2+1)){
     if(o.type!=='tree')continue
     const dx=o.x-x,dz=o.z-z,t=(dx*X+dz*Z)/(r*r)
     if(t<=0||t>=1||abs(dx*Z-dz*X)>o.radius*r)continue
     if(y+t*Y>o.y&&y+t*Y<o.y+o.height){visible=false;break}
    }
    for(let d=.6;visible&&d<r-.2;d+=.5){
     const t=d/r,px=x+t*X,pz=z+t*Z,py=y+t*Y
     if(atlas.height(px,pz)>py){visible=false;break}
    }
    if(!visible)continue
    ids.add(key);groups.add(h.id)
    if(large.has(h.kind))big.add(h.id)
   }
  }
 }
 return [near.size,ids.size,groups.size,big.size]
}
const totals=bands.map(()=>[0,0,0,0])
const sum=(out,a)=>a.forEach((v,i)=>out[i]+=v)
console.log('Month hour | West South North East River | within60 visible groups large | seconds/group large')
for(const [name,x,z] of regions){
 const paths=lines(x,z)
 for(let i=0;i<bands.length;i++){
  const out=[0,0,0,0]
  for(const path of paths)sum(out,scan(path,i))
  sum(totals[i],out);(totals[i].regions??=[]).push(out[1])
 }
}
for(const [i,t] of totals.entries()){
 const every=Math.round(50000/speed/t[2]),largeEvery=Math.round(50000/speed/t[3])
 console.log(...bands[i],'|',...t.regions,'|',...t,'|',every,largeEvery)
 if(wild.activeHerd){
  assert.ok(t.regions.every(n=>n>=20),bands[i]+' regional count')
  assert.ok(every>=(i%3===1?44:60)&&every<=90,bands[i]+' group interval')
  assert.ok(largeEvery>=180&&largeEvery<=300,bands[i]+' large group interval')
 }
}
