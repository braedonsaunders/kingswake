import {route,stand} from './populationMoves.js'
import {hourOf} from './settle/kit.js'
import {seeded} from './rules.js'
import {westArmFerryPose,westArmSlipwayFloor,FERRY_HALF_B,FERRY_DECK_Y} from './westArmFerry.js'
const {PI}=Math
// One roster per yard. Stand at the bench or take a load round a route.
// The evening shift comes on by the lake clock, even in bad weather.
export function yardCasts(sites,cast){
 function yard(id,base,step,specs){
  const site=sites.get(id)
  const people=specs.map((sp,i)=>{
   const seed=base+i*step,r=seeded(seed),as=['goodwife','maid'].includes(sp.role)?'goodwife':'citizen'
   const path=sp.path||sp.loop,speed=sp.speed||sp.spd||.8
   const phase=sp.loop?r()*6.28*3:seed%19
   const h=r(),hat=as==='citizen'&&h<.48?{name:'tuque',tint:[0x8c2f27,0x2f4b6a,0x4c6238,0x6e543a][i%4]}:
    as==='citizen'&&h<.68?{name:'peaked',tint:0x363b42}:null
   return {...sp,as,seed,phase,hat,size:.95+r()*.10,walkClip:sp.clip,plan:path?route(path,speed):stand}
  })
  people.push({id:'ferryman',as:'citizen',seed:8999,role:'captain',saved:true,walk:false,yield:false,size:1.03,hat:{name:'peaked',tint:0x243246}})
  cast({...site,site,r:130,people,pose(p,time,o){
   const h=hourOf(time),eve=h>=17.5||h<5.5
   if(p.id==='ferryman'){
    const f=westArmFerryPose(time),moving=Math.abs(f.vx)>.15
    o.x=f.x-site.x-1.55;o.z=f.z-site.z+FERRY_HALF_B-1.64;o.y=f.y+FERRY_DECK_Y-site.y
    o.a=moving?0:f.atWest?PI/2:-PI/2;o.clip=moving?'wheel':eve?'idle':'tally';o.prop=moving?null:eve?'lantern':'books'
    return true
   }
   if(p.mode!=='all'&&(p.mode==='eve')!==eve)return false
   p.plan(p,time,o)
   const y=westArmSlipwayFloor(site.x+o.x,site.z+o.z)
   if(Number.isFinite(y))o.y=y-site.y
   if(eve&&p.id==='wf-deck-1'){
    o.prop='lantern';o.clip=p.path||p.loop?'walk':'idle'
   }
   return true
  }})
 }
 yard('west-arm-ferry',8421,67,[
  // Travellers & deckhands right on the West Bank landing & slipway apron
  {id:'wf-wait-1',role:'goodwife',x:3.2,z:2.1,a:1.35,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'wf-wait-2',role:'merchant',x:4.4,z:1.5,a:-1.75,clip:'tally',prop:'books',mode:'day'},
  {id:'wf-wait-3',role:'citizen',x:9.2,z:-1.9,a:1.55,clip:'idle',mode:'all'},
  {id:'wf-deck-1',role:'docker',x:12.6,z:2.4,a:-.85,clip:'idle',prop:'bucket',mode:'all'},
  // Freight & tea-shed folk in the sunlit gravel turnaround yard
  {id:'wf-yard-1',role:'docker',x:-7.8,z:2.6,a:.45,clip:'bear',prop:'crate',mode:'day'},
  {id:'wf-yard-2',role:'goodwife',x:-6.2,z:6.8,a:-1.25,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'wf-yard-3',role:'citizen',x:-4.9,z:6.3,a:1.85,clip:'idle',mode:'day'},
  {id:'wf-yard-4',role:'elder',x:-1.8,z:-5.2,a:.72,clip:'idle',mode:'day'},
  // Strollers walking between the tea-shed, toll office, and slipway!
  {id:'wf-walk-1',role:'citizen',loop:[[-10.5,3.4],[-2.2,2.2],[7.5,1.2],[-1.5,-3.6]],spd:.94,mode:'day'},
  {id:'wf-walk-2',role:'goodwife',loop:[[-7.4,8.6],[2.4,3.8],[1.2,-4.6],[-9.2,-3.2]],spd:.90,mode:'all'},
  {id:'wf-walk-3',role:'docker',loop:[[-12.0,-1.8],[-3.5,-1.5],[6.8,-1.2],[-4.2,3.4]],spd:.98,mode:'day'},
  // Two waiting travellers across the narrows on the East Bank landing!
  {id:'wf-east-1',role:'citizen',x:119.5,z:1.8,a:-1.55,clip:'idle',mode:'all'},
  {id:'wf-east-2',role:'goodwife',x:120.4,z:2.9,a:-1.85,clip:'idle',prop:'handbasket',mode:'day'},
  // Evening lantern strollers outside the toll office & tea-shed
  {id:'wf-eve-1',role:'citizen',x:-4.2,z:-4.8,a:1.15,clip:'idle',prop:'lantern',mode:'eve'}
 ])
}
