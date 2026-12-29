// A journey runs up one side and back down the other. Only time lost
// (or made up) in company needs to be remembered when the road is empty.
import {roadLines} from './roads.js'
import {weatherAt} from './skies.js'
import {seeded} from './rules.js'
const {sin,cos,hypot,min,max,round,floor,atan2,PI,abs}=Math
const mod=(v,n)=>(v%n+n)%n
export const journeys=[],byRoad=new Map(),byId=new Map()
const map=new Map(),cell=n=>floor(n/320)
export const roadsHere=q=>map.get(cell(q.x)+cell(q.z)*2048)||[]
for(const [road,r] of roadLines.entries()){
 if(!r[4])continue
 const random=seeded(781037+road*11717),list=[],length=r.length_-42-(road===47?12:0)
 byRoad.set(road,list)
 for(let i=0;i<r[3].length;i+=2){
  const a=cell(r[3][i]),b=cell(r[3][i+1])
  for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){
   const key=u+v*2048
   if(!map.has(key))map.set(key,new Set())
   map.get(key).add(road)
  }
 }
 const n=max(1,round(length/815))
 for(let i=0;i<n;i++){
  const id=-(road*100+i),roll=random(),kind=road>=47?'horse':roll<.12&&[33,34,38,39,40,41,42,43,44].includes(road)?'car':roll<.46?'buggy':roll<.56?'carriage':'horse'
  const speed=({car:12,horse:6,buggy:4,carriage:5})[kind]*(.86+.34*random())
  const j={id,road,length,kind,speed,phase:2*length*random(),seed:floor(random()*100000),duty:random()}
  list.push(j);journeys.push(j);byId.set(id,j)
 }
}
export function travelling(j,t,p){
 const hour=mod(t,2400)
 if(j.duty>(hour>1400&&hour<2300?.16:1))return false
 return j.duty<=1-.68*weatherAt(t,p.x,p.z).storm
}
export const progress=(j,t,delay=0)=>mod(j.phase+(t-delay)*j.speed,j.length*2)
function point(r,d,out){
 const S=r.S,line=r[3]
 let l=0,h=S.length-1
 while(h-l>1){const i=(l+h)>>1;if(S[i]>d)h=i;else l=i}
 const k=(d-S[l])/(S[h]-S[l]||1)
 out.x=line[l*2]+(line[h*2]-line[l*2])*k
 out.z=line[l*2+1]+(line[h*2+1]-line[l*2+1])*k
 out.y=r[4][l]+(r[4][h]-r[4][l])*k
 out.bridge=r[5].some(([a,b])=>l>=a&&l<b)
 return out
}
// Average the tangent over the wheelbase. On a hairpin the nose starts
// coming round before the front axle crosses the survey peg.
const left={},right={}
export function station(j,phase,lane=1,out={}){
 const r=roadLines[j.road],p=mod(phase,2*j.length),dir=p<j.length?1:-1,d=21+(dir===1?p:2*j.length-p)
 const end=min(d-21,j.length+21-d),offset=min(1.13,r[2]*.255)*lane
 point(r,d,out);point(r,d-dir*3,left);point(r,d+dir*3,right)
 const yaw=atan2(right.x-left.x,left.z-right.z),k=min(1,end/2)
 out.yaw=yaw+(1-k)*PI*.5*(d<r.length_/2?-dir:dir)
 out.x+=cos(yaw)*offset*k;out.z+=sin(yaw)*offset*k
 out.pitch=atan2(right.y-left.y,6);out.roll=0
 out.end=end;out.at=d;out.dir=dir
 return out
}
export function placement(j,time,delay=0){
 return station(j,progress(j,time,delay))
}
export const livery=j=>j.kind==='car'?{paint:['cream','plum','red','black','green','blue'][j.seed%6]}:{coat:['chestnut','black','dun','grey','bay','cream','roan','liver'][j.seed%8]}
