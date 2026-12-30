// Build-your-own floatplane: workshop components, boathouse assembly stages
// and open-water launch site search. Server authoritative; shared for UI/guide.
const {sin,cos,atan2,hypot,max,min,PI}=Math

export const planeParts={
 airframe:{name:'Airframe',weight:8,from:'Crafting table',desc:'Spruce and hard maple fuselage frame braced with steel.'},
 floats:{name:'Cedar floats',weight:9,from:'Crafting table',desc:'Twin cedar pontoons sealed with spruce gum and braced in steel.'},
 wings:{name:'Linen wings',weight:7,from:'Crafting table',desc:'Doped linen biplane wings over a pinned spruce spar frame.'},
 engine:{name:'Steam engine',weight:10,from:'Weapons bench',desc:'Compact steam boiler, twin cylinders and carved maple propeller.'}
}
export const planePartNames=Object.fromEntries(Object.entries(planeParts).map(([k,o])=>[k,o.name.toLowerCase()]))
export const planePartWeights=Object.fromEntries(Object.entries(planeParts).map(([k,o])=>[k,o.weight]))
export const planePartDesc=Object.fromEntries(Object.entries(planeParts).map(([k,o])=>[k,o.desc]))

export const planeRecipes={
 airframe:['table','Airframe','flight',{wood:10,maple:3,peg:8,bar:2},'airframe',1,planeParts.airframe.desc],
 floats:['table','Cedar floats','flight',{wood:10,maple:2,gum:3,bar:2},'floats',1,planeParts.floats.desc],
 wings:['table','Linen wings','flight',{wood:8,cloth:8,peg:6,gum:2},'wings',1,planeParts.wings.desc],
 engine:['bench','Steam engine','flight',{bar:8,ore:6,oil:3,gold:45},'engine',1,planeParts.engine.desc]
}

export const planeStages=[
 {id:'plane-frame',stage:1,name:'Lay the airframe',verb:'Lay the airframe',cost:{airframe:1,peg:4},desc:'Set the spruce and hard maple fuselage frame onto the boathouse trestles.'},
 {id:'plane-floats',stage:2,name:'Fit twin floats',verb:'Fit twin floats',cost:{floats:1,bar:2},desc:'Bolt the twin cedar pontoons and steel V-struts beneath the fuselage.'},
 {id:'plane-wings',stage:3,name:'Rig the wings',verb:'Rig the wings',cost:{wings:1,cloth:2},desc:'Mount the doped linen biplane wings, struts and tail surfaces.'},
 {id:'plane-engine',stage:4,name:'Mount steam engine',verb:'Mount steam engine',key:'plane',cost:{engine:1,oil:2,gold:25},desc:'Install the steam boiler, brass funnel, controls and carved propeller.'}
]

export const planePaints=['cream','red','blue','green','ochre','teal','navy']
export const builtPlaneCost=180
export const planeStageOf=b=>max(0,min(planeStages.length,b?.planeStage||0))
export const nextPlaneStage=b=>planeStages[planeStageOf(b)]||null
export const planeGoldCost=()=>(planeRecipes.engine[3].gold||0)+planeStages.reduce((n,s)=>n+(s.cost.gold||0),0)

const worldAt=(b,u,v)=>{const c=[1,0,-1,0][b.r&3],s=[0,1,0,-1][b.r&3];return [b.x+c*u+s*v,b.z-s*u+c*v]}

export function launchSpot(chart,land,b){
 const wet=(x,z,deep=.5)=>(chart.water?.(x,z)??true)&&chart.height(x,z)<-deep
 const clear=(x,z)=>{
  if(!wet(x,z,.55))return false
  for(let i=0;i<8;i++){const a=i*PI/4;if(!wet(x+cos(a)*5.5,z+sin(a)*5.5,.35))return false}
  for(const v of Object.values(land.vehicles||{}))if(hypot(v.x-x,v.z-z)<9.5)return false
  return true
 }
 for(const v of [14,18,22,26,32,38,44])for(const u of [0,-8,8]){
  const [x,z]=worldAt(b,u,v)
  if(clear(x,z))return {x,z,yaw:atan2(x-b.x,-(z-b.z))}
 }
 for(const r of [16,22,28,34,42,50])for(let i=0;i<16;i++){
  const a=i*PI/8,x=b.x+sin(a)*r,z=b.z+cos(a)*r
  if(clear(x,z))return {x,z,yaw:atan2(x-b.x,-(z-b.z))}
 }
 return null
}
