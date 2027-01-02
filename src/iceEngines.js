import * as T from 'three'
import {tiers} from '../shared/ladder.js'
import {rigs,byTier} from '../shared/iceFleet.js'
const {sin,cos,PI}=Math
const iron=0x24252a,brass=0xe5b45d,copper=0xa15224,tar=0x332821,hide=0x7a3422,steel=0x495058
const models=new Map()
const fire=new T.MeshBasicMaterial({color:0xff8128})
export function coalScuttle(shop){
 const root=new T.Group(),{rod,ring,pipe,finish}=shop(root)
 rod(steel,[0,0,0],[0,.32,0],.18,.24,14)
 for(const y of [.04,.3])ring(copper,0,y,0,.18+y*.2,.013,2)
 pipe(iron,[[-.24,.26,0],[-.17,.57,0],[.17,.57,0],[.24,.26,0]],.016)
 for(let i=0;i<19;i++){
  const a=i*2.4,x=.037*Math.sqrt(i)*cos(a),z=.037*Math.sqrt(i)*sin(a),y=.38-i*.004
  rod(i%2?iron:0x16191f,[x,y-.05,z],[x+.04*cos(i),y+.055,z+.04*sin(i)],.074,.058,5)
 }
 finish()
 return root
}
function forge(shop,n,swivel,fold){
 const root=new T.Group(),r=rigs[byTier(n)],wood=tiers[n].wood.colour,edge=tiers[n].metal.colour
 root.name='Forge'
 const b=shop(root),{shaped,rod,pipe,box,ring}=b
 // Long iron shoes, a fork under each spring and a proud brass toe.
 for(const s of [-1,1]){
  const x=(fold?.84:r.blade)*s
  for(const [h,c,d] of [[.042,edge,.039],[.135,iron,.074],[.215,wood,.07]]){
   pipe(c,[[x,h+.23,-3.7],[x,h+.04,-3.45],[x,h,-2.82],[x,h,2.94],[x,h+.09,3.66]],d)
  }
  for(const z of [-2.3,0,2.3]){
   for(const k of [-1,1])rod(steel,[x,.19,z+k*.52],[s*.97,.62,z],.077)
   pipe(copper,[[x,.31,z-.5],[x,.22,z],[x,.31,z+.5]],.032)
   rod(brass,[x-.1,.2,z],[x+.1,.2,z],.047)
  }
  // Plough cheeks meet at the stem.
  if(!fold){
  for(let i=0;i<10;i++){
   const u=i/10,x=s*(u*1.62+.081),z=-3.94+.74*u
   box(i%2?steel:iron,x,.57,z,.18,.83,.17,-.24)
   box(edge,x,.17,z-.12,.184,.135,.147,-.24)
   rod(brass,[x,.87,z-.04],[x,.87,z-.09],.027)
  }
  rod(copper,[0,1,-3.88],[s*1.65,1,-3.12],.065)
  rod(iron,[s*.74,.72,-2.33],[s*1.54,.54,-3.21],.084)
  }else{
   shaped(steel,s*1.056,1.06,-2.04,.16,.84,1.84,.045)
   box(edge,s*1.056,.69,-2.04,.19,.09,1.84)
  }
  for(let i=0;i<10;i++){
   const z=-2.85+.66*i
   box(i%2?steel:iron,s*1.062,.68,z,.083,.33,.63)
   for(const h of [.59,.77])for(const k of [-1,1])rod(edge,[s*1.1,h,z+k*.22],[s*1.137,h,z+k*.22],.029)
  }
  for(const y of [.51,.85])box(copper,s*1.07,y,.1,.095,.05,6.53)
  if(!fold){
  for(const z of [-.47,1.82,3]){
   rod(iron,[s, .85,z],[s*.92,2.51,z],.047)
   for(const y of [1.08,2.26])ring(brass,s*.97,y,z,.064,.016,2)
   rod(copper,[s*.92,2.08,z],[s*.53,2.56,z],.04)
  }
  pipe(brass,[[s,.81,.17],[s,1.26,.15],[s,1.26,2.86],[s,.82,3.04]],.027)
  // Armoured cab, open both sides at the steps.
  for(let i=0;i<6;i++)box(i%2?hide:tar,s*.51,2.62,.5*i-.18,1.04,.086,.49,-.045)
  rod(copper,[s,2.57,-.59],[s,2.57,3.14],.067)
  for(const z of [.72,1.92])box(wood,s*1.22,.52,z,.42,.073,.56)
  }else{
   for(let i=0;i<6;i++)box(i%2?hide:tar,s*.51,1.63,.5*i+.21,1.04,.086,.49)
   rod(brass,[s*.9,1.73,.03],[s*.9,1.73,2.96],.061)
  }
  pipe(copper,[[s*.56,1.42,-2.47],[s*.84,1.57,-2.43],[s*.87,1.57,-.84],[s*.91,.87,-.53]],.064)
  for(const z of [-2.23,-1.55,-.99])ring(brass,s*.87,1.57,z,.079,.019)
 }
 box(iron,0,.61,.1,2.08,.31,6.74)
 for(let i=-6;i<=6;i++)box(i%2?wood:tar,i*.16,.798,.25,.155,.077,6.45)
 if(!fold)for(const z of [-.5,1.82,3])box(brass,0,2.57,z,2.16,.075,.079)
 for(const [x,y,z] of [[0,r.seat,.18],...r.berths]){
  box(tar,x,.96,z,.54,.31,.44)
  shaped(hide,x,y-.07,z,.6,.12,.49,.055)
  shaped(hide,x,y+.14,z+.235,.57,.33,.117,.052)
  for(const side of [-1,1])rod(brass,[x+side*.24,.84,z+.27],[x+side*.24,y+.35,z+.27],.023)
 }
 // Furnace faces the driver, with a low ash door and a water gauge.
 shaped(iron,0,1.24,-1.56,1.48,.99,1.99,.17)
 for(const z of [-2.28,-1.66,-1.05,-.76])box(copper,0,1.34,z,1.51,.86,.073)
 for(const y of [1.02,1.54])box(brass,0,y,-.56,1.25,.051,.058)
 box(tar,0,1.28,-.55,1.04,.47,.04)
 const glow=new T.Mesh(new T.BoxGeometry(.91,.38,.032),fire)
 glow.position.set(0,1.28,-.52);glow.name='fire';root.add(glow)
 for(let i=-4;i<=4;i++)box(iron,i*.11,1.28,-.487,.036,.41,.054)
 for(const x of [-.55,.55]){
  rod(brass,[x,1.67,-.58],[x,1.67,-.49],.125)
  rod(0xffe4af,[x,1.67,-.485],[x,1.67,-.48],.106)
  rod(iron,[x,1.67,-.469],[x-.049,1.74,-.469],.009)
 }
 const helm=new T.Group(),control=shop(helm)
 helm.name='lever';helm.position.set(0,1.387,-.237);root.add(helm)
 control.rod(iron,[0,-.58,0],[0,0,0],.029)
 control.rod(brass,[-.24,0,0],[.24,0,0],.027)
 for(const s of [-1,1])control.rod(hide,[s*.1,0,0],[s*.215,0,0],.034)
 control.finish()
 rod(iron,[.47,1.66,-1.87],[.47,2.31,-1.87],.251,.184,8)
 for(const h of [1.84,2.23,2.32])ring(brass,.47,h,-1.87,.216,.034,2)
 const coal=coalScuttle(shop);coal.position.set(.72,.85,.22);root.add(coal)
 rod(iron,[0,.78,-2.91],[0,1.1,-2.91],.18,.12)
 // A double row of teeth bites into the ice. The crank pin follows the rim.
 const wheel=new T.Group(),w=shop(wheel)
 wheel.position.set(0,.443,3.32);wheel.name='drive';root.add(wheel)
 w.rod(iron,[-.59,0,0],[.59,0,0],.359)
 for(const s of [-1,1]){
  w.ring(copper,s*.581,0,0,.365,.035,1)
  w.rod(brass,[s*.59,0,0],[s*.66,0,0],.116)
  for(let i=0;i<16;i++){
   const a=i*PI/8
   w.box(edge,s*.29,.402*cos(a),.402*sin(a),.56,.093,.081,a)
   if(i%2===0)w.rod(steel,[s*.61,0,0],[s*.61,.34*cos(a),.34*sin(a)],.035)
  }
  rod(iron,[s*.71,.44,3.27],[s*.74,.71,2.65],.095)
  rod(iron,[s*.85,.71,3.24],[0,.27,3.96],.056)
 }
 w.finish();ring(brass,0,.27,3.96,.083,.02,2)
 b.finish()
 for(const powder of [false,true]){const gun=swivel(root,shop,r.mounts[0],powder);gun.name=powder?'powder':'swivel';gun.visible=!powder}
 return root
}
export function foldEngine(shop,n,swivel,powder){
 const root=(rigs[byTier(n)].core?ship:forge)(shop,n,swivel,true)
 const gun=root.getObjectByName('powder')
 if(gun){
  gun.visible=!!powder;root.getObjectByName('swivel').visible=!powder
  root.getObjectByName('fire').visible=false
 }
 return root
}
export function engine(shop,n,swivel){
 const core=rigs[byTier(n)].core
 if(!models.has(n))models.set(n,(core?ship:forge)(shop,n,swivel))
 const root=models.get(n).clone(),gun=root.getObjectByName('swivel'),cannon=root.getObjectByName('powder')
 if(core){
  const other=root.getObjectByName('starboard'),heart=root.getObjectByName('heart')
  return {root,vent:[1.46,2.95,-1.1],trim(v,t){
   gun.rotation.y=other.rotation.y=-(v.aim||0)
   heart.scale.y=v.fuel>0?1+.15*sin(t*2):.2
  }}
 }
 const helm=root.getObjectByName('lever'),wheel=root.getObjectByName('drive'),stove=root.getObjectByName('fire')
 return {root,vent:[.47,2.35,-1.87],trim(v,t,wind,steer,dt){
  helm.rotation.y=-steer
  wheel.rotation.x-=v.v*dt/.443
  gun.rotation.y=cannon.rotation.y=-(v.aim||0)
  gun.visible=!(cannon.visible=!!v.powder)
  stove.visible=v.fuel>0
  stove.scale.y=.93+.07*sin(t*17)
 }}
}

// A keel with a rising sheer. Sweep each strake along the same stations
// as the gunwale and lay individual planks up to its inside edge.
const rune=new T.MeshBasicMaterial({color:0x45efff})
function ship(shop,n,swivel,fold){
 const root=new T.Group(),r=rigs.dread,{box,pipe,rod,ring,shaped,finish}=shop(root)
 const edge=tiers[n].metal.colour,wood=tiers[n].wood.colour
 const beam=t=>2.02*(t<0?1-.98*t*t:1-.27*t*t)
 const rise=t=>.32*t*t+.84*Math.max(0,-t)**6
 const glow=(x,y,z,a,h,d)=>{
  const o=new T.Mesh(new T.BoxGeometry(a,h,d),rune);o.position.set(x,y,z);root.add(o);return o
 }
 for(let j=-20;j<=20;j++){
  const t=j/20,z=t*5.49
  box(j%2?wood:0x754226,0,1.43+rise(t),z,beam(t)*1.91,.126,.27)
  box(iron,0,.95+rise(t),z,beam(t)*1.52,.86,.28)
 }
 for(const s of [-1,1]){
  const path=(f,h)=>Array.from({length:21},(_,i)=>{
   const t=i*.1-1
   return [s*f*beam(t),h+rise(t),5.58*t]
  })
  for(let i=0;i<=7;i++)pipe(i===0||i===7?edge:i%2?steel:wood,path(.71+.041*i,.58+i*.143),.113)
  for(const y of [1.8,2.03])pipe(y>2?brass:iron,path(1,y),.043)
  for(let i=-8;i<=8;i++){
   const t=i/8,x=s*beam(t),z=t*5.58,h=rise(t)
   rod(iron,[x,h+1.5,z],[x,h+2.06,z],.043)
   if(i%2===0){
    rod(edge,[x*.72,h+.61,z],[x,h+1.54,z],.082)
    rod(brass,[x*.88,h+1.1,z],[x*.94,h+1.1,z],.053)
   }
  }
  const x=(fold?1.42:r.blade)*s
  for(const [y,c,w] of [[.044,edge,.042],[.163,iron,.093],[.28,copper,.074]])
   pipe(c,[[x,y+.84,-5.22],[x,y+.18,-4.59],[x,y,-3.52],[x,y,3.85],[x,y+.34,4.99]],w)
  for(const z of [-3.48,-1.29,1.29,3.48]){
   for(const side of [-1,1])rod(steel,[x,.24,z],[x*.49,1.12,z+side*.57],.113)
   rod(brass,[x-s*.21,.31,z],[x+s*.13,.31,z],.081)
   ring(copper,x,.31,z,.166,.028,1)
  }
  // Paired steam risers, well clear of the helmsman's sightline.
  rod(iron,[s*1.46,1.43,-1.1],[s*1.46,2.91,-1.1],.234,.182,8)
  for(const h of [1.67,2.42,2.84])ring(edge,s*1.46,h,-1.1,.222,.031,2)
  pipe(copper,[[s*1.46,2.12,-1.1],[s*1.16,2.1,-.97],[s*1.03,1.32,-.77]],.066)
  for(const z of [-2,0,2,4])box(brass,s*1.76,1.26+rise(z/5.58),z,.13,.13,.13)
  rod(edge,[0,2.05,-5.44],[s*.18,3.32,-5.88],.102,.045)
  rod(brass,[s*1.5,2.09,-2.8],[0,2.99,-5.8],.015)
 }
 // High transom and an ensign. The core stays below the floor.
 shaped(wood,0,1.42,5.55,3.04,1.58,.18,.07)
 for(const h of [.94,1.7,2.22])box(edge,0,h,5.66,3.12,.056,.071)
 for(let i=-3;i<=3;i++)box(brass,i*.37,1.95,5.658,.246,.319,.036)
 if(!fold){
 rod(wood,[0,1.65,4.74],[0,4.49,4.74],.081,.046)
 for(let i=0;i<12;i++)box(n===14?0x663694:0x812126,.054*sin(i*.51),4.03,4.83+i*.085,.05,.67-.024*i,.095)
 }else rod(wood,[.72,1.93,1.97],[.72,1.93,4.81],.069)
 for(const [x,y,z] of [[0,r.seat,r.helmZ],...r.berths]){
  box(tar,x,y-.24,z,.56,.33,.48)
  shaped(hide,x,y-.063,z,.6,.14,.51,.05)
  shaped(wood,x,y+.159,z+.27,.58,.41,.115,.047)
 }
 // The rim is within reach of both hands.
 rod(wood,[0,1.4,.65],[0,2.06,.65],.066)
 ring(copper,0,2.067,.73,.25,.033)
 for(let i=0;i<8;i++)rod(brass,[0,2.067,.73],[.316*cos(i*PI/4),2.067+.316*sin(i*PI/4),.73],.016)
 const heart=glow(0,.45,0,2.63,.42,3.06)
 heart.name='heart'
 for(const z of [-1.42,-.92,0,.92,1.42])box(edge,0,.49,z,2.84,.57,.108)
 // A broken halo in the ice directly under the heart.
 if(!fold){
 for(const radius of [1.58,1.85,2.68,2.75]){
  const o=new T.Mesh(new T.RingGeometry(radius-.032,radius,68),rune)
  o.rotation.x=-PI/2;o.position.y=.034;root.add(o)
 }
 for(let i=0;i<24;i++){
  const a=i*PI/12
  glow(2.26*sin(a),.032,2.26*cos(a),.078,.012,i%3?.19:.58).rotation.y=a
 }
 }
 finish()
 for(const at of r.mounts)swivel(root,shop,at)
 const guns=root.children.filter(o=>o.name==='swivel')
 guns[1].name='starboard'
 return root
}
