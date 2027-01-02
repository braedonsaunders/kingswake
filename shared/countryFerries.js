// A straight sounding between two dry banks. The end of each foot track
// is on a surveyed road. Local +Z leads out along the planks.
import {lotExcluded} from './lots.js'
import {lotWorld} from './lotPlan.js'
import {bearingIce} from './ice.js'
const {PI,abs,hypot,sin,cos}=Math
const routes=[
 [1,'L-82.200711730026814','human',-40670.393,-860.464,-0.5818964,251,
  [-40720.552,-915.159,-3.3],[-40796.00,-605.00,-3.3]],
 [2,'L-264.66482016162645','dwarf',-16179.576,-8586.165,1.7944444,231,
  [-16230.777,-8640.211,3.3,2.34,8.5],[-15899.603,-8715.029,-3.3]],
 [3,'L-262.118073477647761','human',-12065.174,-8190.362,7.3336021,205,
  [-12060.420,-8246.316,3.3,-2.34],[-11855.00,-8073.00,-3.3]],
 [4,'L-386.246850643740110','human',-2979.135,-12471.419,0.5125590,121,
  [-2988.111,-12540.082,-3.3],[-2904.10,-12358.20,3.3,-2.34]],
 [5,'L-386.111609718041208','human',-3518.110,-11602.326,0.7957500,83,
  [-3572.556,-11638.574,-3.3],[-3396.594,-11476.989,3.3]],
]
export const stages=[],ferryLots=new Set(),stageHeight=.55
const byId=new Map()
for(const [id,lot,people,x,z,yaw,length,a,b] of routes){
 const end=lotWorld({x,z,yaw},0,length)
 ferryLots.add(lot)
 const pair=[a,b].map(([rx,rz,u,sideways=2.34,along=6.38],side)=>{
  const origin=side?{...end,yaw:yaw+PI}:{x,z,yaw}
  const key='crossing-'+id+'-'+side
  const skiff={id:key,...lotWorld(origin,sideways,along),yaw:PI-origin.yaw,y:0}
  const shelter=lotWorld(origin,u,-3),call=lotWorld(origin,0,1.45)
  const p={...origin,key,id,lot,side,people,skiff,sideways,along,shelter,call,road:{x:rx,z:rz},c:cos(origin.yaw),s:sin(origin.yaw)}
  byId.set(key,p);stages.push(p)
  return p
 })
 pair[0].other=pair[1].key;pair[1].other=pair[0].key
}
const clear=p=>!lotExcluded(p.x,p.z,10)
export function stageFloor(x,z,y){
 if(y<-.71)return -Infinity
 for(const p of stages){
  const a=x-p.x,b=z-p.z
  if(abs(a)>9||abs(b)>9)continue
  const v=a*p.s+b*p.c
  if(v>=-.68&&v<=8.5&&abs(a*p.c-b*p.s)<1.18&&clear(p))return stageHeight
 }
 return -Infinity
}
export function stageSlip(chart,key){
 const p=byId.get(key)
 if(p&&clear(p)&&!bearingIce(chart,p.skiff.x,p.skiff.z))return p.skiff
}
export function countryBerth(chart,q){
 if(!q||q.swim||q.row||q.ride||q.deck||q.cave||abs(q.y-stageHeight)>.62)return null
 for(const p of stages){
  if(abs(q.x-p.call.x)>1.9||hypot(q.x-p.call.x,q.z-p.call.z)>1.9)continue
  if(stageSlip(chart,p.key)&&stageSlip(chart,p.other))return p
 }
 return null
}
export const otherBank=p=>byId.get(p.other)
export function ferryCasts(cast){
 for(const p of stages){
  const {id,side,people,shelter:{x,z},yaw}=p
  const seed=1873000+id*2+side
  cast({id:'ferry-'+id+'-'+side,x,z,r:4,active:()=>clear(p),people:[{
   id:'hand',x:0,z:0,a:yaw-PI,as:'sailor',role:'sailor',sex:'m',people,seed,size:1,
   generated:true,walk:false,armed:false
  }]})
 }
}
