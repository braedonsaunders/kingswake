// Finds real ground for the small things along the shore. Prints positions for shared/curios.js.
import {World} from '../server/world.js'
import {townAt} from '../shared/lakeside.js'
import {sites} from '../shared/sites.js'
import {marches} from '../shared/marches.js'
import {hoards} from '../shared/treasure.js'
import {placeAt} from '../shared/places.js'
import {seeded} from '../shared/rules.js'
import {reserveAt} from '../shared/reserves.js'
import old from '../shared/curioSpots.js'
import {writeFileSync} from 'node:fs'
const {sin,cos,PI,hypot,abs,max,min,round}=Math,tau=2*PI
const {atlas}=new World(),H=(x,z)=>atlas.height(x,z),rng=seeded(4177)
const fixed=[...sites.filter(s=>!s.small),...marches,...Object.values(hoards)]
// Direction in which the lake lies, and how far off it is.
const water=(x,z,R=60)=>{let best=null;for(let r=2;r<=R&&!best;r+=2){let sx=0,sz=0,n=0;for(let i=0;i<24;i++){const a=i*tau/24;if(H(x+r*sin(a),z+r*cos(a))<-.25){sx+=sin(a);sz+=cos(a);n++}}if(n>2)best={d:r,a:Math.atan2(sx,sz)}}return best}
const at=(x,z,a,u,v)=>H(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v)
const slope=(x,z,r=2.5)=>{let lo=9e9,hi=-9e9;for(let i=0;i<8;i++){const h=H(x+r*sin(i*tau/8),z+r*cos(i*tau/8));lo=min(lo,h);hi=max(hi,h)}return hi-lo}
// open water ahead, in metres
const reach=(x,z,a)=>{let n=0;for(let v=30;v<1600;v+=40)if(at(x,z,a,0,v)<-.4)n++;return n}
// Each kind says how good a spot is. -1 is no good. +Z of the thing faces the water.
const kinds={
 swing:{n:4,wide:true,test(x,z,h,w){if(h<.8||h>5||w.d>8)return -1;const d=[8,10,12].map(v=>-at(x,z,w.a,0,w.d+v));return min(...d)<1.25?-1:5-abs(h-2)*.6+min(3,...d)*.8-slope(x,z)*.3}},
 privy:{n:3,test:(x,z,h,w)=>h<1.4||w.d<16||w.d>44||slope(x,z)>.9?-1:4-slope(x,z)*2},
 lures:{n:3,test(x,z,h,w){return h<.35||h>1.8||w.d>6||slope(x,z)>2.4?-1:4-abs(h-.7)}},
 sauna:{n:2,test(x,z,h,w){return h<.9||h>3||w.d<9||w.d>16||slope(x,z,3.4)>1?-1:-at(x,z,w.a,0,w.d+9)<1.1?-1:5-slope(x,z,3.4)*2}},
 bench:{n:6,test(x,z,h,w){return h<4.5||h>30||w.d>46||slope(x,z,1.6)>1.1?-1:h*.12+reach(x,z,w.a)*.16-slope(x,z,1.6)}},
 berries:{n:4,test:(x,z,h,w)=>h<1.4||h>14||w.d<8||slope(x,z,4)>2?-1:3-slope(x,z,4)},
 post:{n:3,test:(x,z,h,w)=>h<.8||h>3||w.d>9||slope(x,z)>1.4?-1:3-slope(x,z)},
 tent:{n:2,test:(x,z,h,w)=>h<1||h>5||w.d<8||w.d>30||slope(x,z,3)>.8?-1:4-slope(x,z,3)},
 hitrock:{n:2,wide:true,test:(x,z,h,w)=>h<.3||h>2||w.d>6||slope(x,z)>2.6?-1:3+reach(x,z,w.a)*.08},
 treeboat:{n:2,test:(x,z,h,w)=>h<1||h>4||w.d<12||w.d>34||slope(x,z)>1.2?-1:3-slope(x,z)},
 boots:{n:1,test:(x,z,h,w)=>h<1||h>6||w.d<10||w.d>40||slope(x,z,5)>.9?-1:4-slope(x,z,5)},
 bell:{n:3,test:(x,z,h,w)=>h<.8||h>5||w.d>12||slope(x,z)>1.2?-1:3+reach(x,z,w.a)*.05-slope(x,z)},
 chess:{n:1,test:(x,z,h,w)=>h<1.2||h>8||w.d>30||slope(x,z)>.6?-1:4+reach(x,z,w.a)*.05},
 sign:{n:4,test:(x,z,h,w)=>h<.8||h>8||w.d>40||slope(x,z)>1?-1:3-slope(x,z)},
 birl:{n:2,wide:true,test(x,z,h,w){return h<.4||h>2||w.d>8||slope(x,z)>2?-1:-at(x,z,w.a,0,w.d+7)<1.05?-1:4-abs(h-.9)}}
}
const slots=Object.entries(kinds).flatMap(([k,o])=>Array.from({length:o.n},(_,i)=>k+(i+1)))
// Two walks out of every town, and the rest where there is a name on the chart.
const ports=[...atlas.ports],home=[]
for(let r=0;r<3;r++)for(const p of ports)home.push(p)
const taken=[],out={}
// Whatever stands on good ground already stays there. None of it belongs on a reserve, or in a street.
for(const [slot,[x,z,y,yaw,d]] of Object.entries(old)){
 if(reserveAt(x,z)||townAt(atlas,x,z)){console.error('moving',slot,'off',reserveAt(x,z)||'the streets of '+townAt(atlas,x,z).port.name);continue}
 out[slot]={slot,kind:slot.replace(/\d+$/,''),x,z,y,yaw,d,port:'',place:placeAt(x,z)?.name};taken.push(out[slot])
}
const order=slots.map((s,i)=>[i*7%slots.length,s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
let turn=0
for(const slot of order){
 if(out[slot])continue
 const kind=slot.replace(/\d+$/,''),{test,wide}=kinds[kind]
 let best=null,tries=0
 while(!best&&tries++<ports.length){
  const p=home[turn++%home.length]
  if(taken.some(q=>q.kind===kind&&hypot(q.x-p.landX,q.z-p.landZ)<5200))continue
  for(let i=0;i<(wide?16000:5200);i++){
   const a=rng()*tau,r=(p.kind==='capital'?520:285)+rng()*(wide?1500:560),x=p.landX+r*sin(a),z=p.landZ+r*cos(a),h=H(x,z)
   if(h<.3||h>30||townAt(atlas,x,z)||reserveAt(x,z))continue
   if(fixed.some(s=>hypot(s.x-x,s.z-z)<(s.r||0)+90)||taken.some(s=>hypot(s.x-x,s.z-z)<170))continue
   const w=water(x,z);if(!w)continue
   const v=test(x,z,h,w);if(v<0)continue
   const score=v-r*.0016
   if(!best||score>best.score)best={slot,kind,x:round(x*10)/10,z:round(z*10)/10,y:round(h*100)/100,yaw:round(w.a*1000)/1000,d:w.d,score,port:p.name,place:placeAt(x,z)?.name}
  }
 }
 if(!best){console.error('no ground for',slot);continue}
 taken.push(best);out[slot]=best
}
const rows=Object.values(out).sort((a,b)=>a.slot<b.slot?-1:1)
for(const o of rows)console.log(o.slot.padEnd(10),o.port.padEnd(20),(o.place||'').padEnd(26),o.x,o.z,'h',o.y,'water',o.d)
if(process.argv[2])writeFileSync(process.argv[2],'// Written by tools/curios.mjs. x, z, height and yaw of each small thing.\nexport default '+JSON.stringify(Object.fromEntries(rows.map(o=>[o.slot,[o.x,o.z,o.y,o.yaw,o.d]])))+'\n')
