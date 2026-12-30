import {route,stand} from './populationMoves.js'
import {hourOf} from './settle/kit.js'
import {seeded} from './rules.js'
import {westArmFerryPose,westArmSlipwayFloor,FERRY_HALF_B,FERRY_DECK_Y} from './westArmFerry.js'
const {PI}=Math
// One roster per yard. Stand at the bench or take a load round a route.
// The evening shift comes on by the lake clock, even in bad weather.
export function yardCasts(sites,cast){
 function yard(id,base,step,specs){
  const site=sites.get(id),ferry=id==='west-arm-ferry',creamery=id==='st-charles-creamery'
  const people=specs.map((sp,i)=>{
   const seed=base+i*step,r=seeded(seed),as=['goodwife','maid'].includes(sp.role)?'goodwife':'citizen'
   const path=sp.path||sp.loop,speed=sp.speed||sp.spd||.8
   const phase=sp.loop?r()*6.28*(creamery?7*speed:3):seed%19
   const h=r(),hat=as==='citizen'&&h<.48?{name:'tuque',tint:[0x8c2f27,0x2f4b6a,0x4c6238,0x6e543a][i%4]}:
    as==='citizen'&&h<.68?{name:'peaked',tint:0x363b42}:null
   return {...sp,as,seed,phase,hat,size:.95+r()*.10,walkClip:sp.clip,plan:path?route(path,speed):stand}
  })
  if(ferry)people.push({id:'ferryman',as:'citizen',seed:8999,role:'captain',saved:true,walk:false,yield:false,size:1.03,hat:{name:'peaked',tint:0x243246}})
  cast({...site,site,r:ferry?130:site.r,people,pose(p,time,o){
   const h=hourOf(time),eve=h>=17.5||h<5.5
   if(p.id==='ferryman'){
    const f=westArmFerryPose(time),moving=Math.abs(f.vx)>.15
    o.x=f.x-site.x-1.55;o.z=f.z-site.z+FERRY_HALF_B-1.64;o.y=f.y+FERRY_DECK_Y-site.y
    o.a=moving?0:f.atWest?PI/2:-PI/2;o.clip=moving?'wheel':eve?'idle':'tally';o.prop=moving?null:eve?'lantern':'books'
    return true
   }
   if(p.mode!=='all'&&(p.mode==='eve')!==eve)return false
   p.plan(p,time,o)
   if(p.wharf)o.y=1.15-site.y
   if(creamery)o.rise=.04
   if(ferry){
    const y=westArmSlipwayFloor(site.x+o.x,site.z+o.z)
    if(Number.isFinite(y))o.y=y-site.y
   }
   if(eve&&p.mode==='all'&&!creamery&&(!ferry||p.id==='wf-deck-1')){
    o.prop='lantern';o.clip=p.path||p.loop?'walk':'idle'
   }
   return true
  }})
 }
 yard('casimir-saw-camp',9650,47,[
  {id:'cs-saw-1',role:'citizen',x:-.2,z:-1.55,a:.12,clip:'saw',prop:'saw',mode:'day'},
  {id:'cs-axe-1',role:'citizen',x:-3.8,z:-5.2,a:-.65,clip:'chop',prop:'axe',mode:'day'},
  {id:'cs-log-1',role:'citizen',path:[[-5.5,-7.5],[-2.5,-3.2],[2.5,-1.5],[-2.5,-3.2]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'cs-barrow-1',role:'citizen',path:[[-1.8,-2.2],[4.8,-4.5],[6.8,-1.8],[2.5,2.5]],speed:.84,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'cs-axe-2',role:'citizen',x:2.2,z:8.2,a:1.35,clip:'chop',prop:'axe',mode:'day'},
  {id:'cs-tally-1',role:'citizen',x:-4.4,z:-8.2,a:-.95,clip:'tally',prop:'books',mode:'day'},
  {id:'cs-crate-1',role:'citizen',path:[[-8.5,-6.2],[-6.8,-1.4],[-2.5,2.2],[-6.8,-1.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'cs-hammer-1',role:'citizen',x:5.2,z:-6.2,a:1.45,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'cs-books-1',role:'citizen',x:5.6,z:-5.6,a:-2.2,clip:'idle',prop:'books',mode:'day'},
  {id:'cs-pail-1',role:'goodwife',path:[[7.2,6.2],[2.5,6.8],[-1.2,5.6],[2.8,5.8]],speed:.80,clip:'pail',prop:'bucket',mode:'day'},
  {id:'cs-basket-1',role:'goodwife',x:6.2,z:3.8,a:-1.35,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'cs-spade-1',role:'citizen',x:-4.2,z:5.4,a:1.15,clip:'dig',prop:'spade',mode:'day'},
  {id:'cs-road-1',role:'goodwife',path:[[-10.4,-4.2],[-7.2,1.2],[-8.4,5.8],[-7.2,1.2]],speed:.92,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'cs-road-2',role:'citizen',x:-8.6,z:-2.2,a:1.25,clip:'idle',prop:'bucket',mode:'all'},
  {id:'cs-road-3',role:'citizen',x:3.8,z:2.2,a:-2.4,clip:'idle',prop:'books',mode:'all'},
  {id:'cs-barrel-1',role:'citizen',x:6.6,z:7.4,a:2.1,clip:'idle',prop:'barrel',mode:'day'},
  {id:'cs-eve-1',role:'citizen',x:-4.8,z:5.2,a:1.15,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-2',role:'citizen',path:[[-6.2,2.5],[1.2,3.4],[6.4,1.2],[1.2,3.4]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'cs-eve-3',role:'goodwife',x:3.4,z:6.4,a:-1.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-4',role:'citizen',x:5.8,z:-4.2,a:-1.45,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-5',role:'citizen',x:-1.8,z:-2.4,a:.55,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('scollard-toll-smithy',9820,53,[
  {id:'sc-smith-1',role:'citizen',x:-5.4,z:-5.2,a:-.55,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-smith-2',role:'citizen',x:-9.8,z:-5.6,a:.65,clip:'idle',prop:'bucket',mode:'day'},
  {id:'sc-barrow-1',role:'citizen',path:[[-5.5,-5.2],[-1.5,-2.5],[2.4,4.2],[-1.5,-2.5]],speed:.82,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'sc-spade-1',role:'citizen',x:-11.2,z:-3.2,a:1.1,clip:'dig',prop:'spade',mode:'day'},
  {id:'sc-axe-1',role:'citizen',x:-6.8,z:-11.2,a:-.42,clip:'chop',prop:'axe',mode:'day'},
  {id:'sc-log-1',role:'citizen',path:[[5.8,8.5],[2.2,1.5],[-4.8,-9.2],[2.2,1.5]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'sc-axe-2',role:'citizen',x:5.6,z:-10.8,a:2.4,clip:'chop',prop:'axe',mode:'day'},
  {id:'sc-toll-1',role:'citizen',x:2.6,z:-9.6,a:-1.1,clip:'idle',prop:'books',mode:'day'},
  {id:'sc-crate-1',role:'citizen',path:[[4.8,-6.2],[-1.4,-8.4],[-6.8,-6.4],[-1.4,-8.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'sc-trav-1',role:'goodwife',path:[[8.2,-11.2],[3.5,-7.2],[5.2,-3.8],[3.5,-7.2]],speed:.88,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'sc-trav-2',role:'goodwife',x:3.2,z:-4.8,a:.95,clip:'idle',prop:'handbasket',mode:'all'},
  {id:'sc-pail-1',role:'goodwife',path:[[-9.6,-5.8],[-3.2,-4.4],[1.8,-5.2],[-3.2,-4.4]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'sc-shed-1',role:'citizen',x:5.8,z:10.6,a:1.25,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-shed-2',role:'citizen',x:4.4,z:8.2,a:-1.85,clip:'idle',prop:'books',mode:'day'},
  {id:'sc-yard-1',role:'citizen',x:-1.8,z:3.6,a:-.65,clip:'idle',prop:'barrel',mode:'day'},
  {id:'sc-yard-2',role:'citizen',x:-11.8,z:2.4,a:1.35,clip:'idle',prop:'bucket',mode:'all'},
  {id:'sc-eve-1',role:'citizen',x:-0.6,z:-10.8,a:-.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-2',role:'citizen',path:[[-5.6,-6.2],[0.8,-8.8],[6.2,-5.6],[0.8,-8.8]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'sc-eve-3',role:'goodwife',x:4.6,z:-4.2,a:-1.35,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-4',role:'citizen',x:-5.4,z:-4.4,a:.25,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-5',role:'citizen',x:4.8,z:7.2,a:1.45,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('wolseley-bush-lookout',9990,61,[
  // Midday fire-rangers, timber surveyors & portage canoe hands (all clear of tower/tent/fire/rack!)
  {id:'wl-axe-1',role:'citizen',x:-5.4,z:12.4,a:-1.15,clip:'chop',prop:'axe',mode:'day'},
  {id:'wl-tally-1',role:'citizen',x:-5.6,z:-4.8,a:-1.15,clip:'tally',prop:'books',mode:'day'},
  {id:'wl-hammer-1',role:'citizen',x:7.8,z:2.8,a:1.35,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'wl-log-1',role:'citizen',path:[[-2.2,7.8],[0.4,5.4],[4.2,3.6],[0.4,5.4]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'wl-crate-1',role:'citizen',path:[[6.8,-4.2],[2.6,-2.4],[-5.4,2.8],[2.6,-2.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'wl-pail-1',role:'goodwife',path:[[-6.2,3.6],[-0.8,-4.8],[2.4,-7.4],[-0.8,-4.8]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'wl-trav-1',role:'goodwife',x:-6.4,z:-2.2,a:.85,clip:'idle',prop:'handbasket',mode:'all'},
  {id:'wl-books-1',role:'citizen',x:4.4,z:0.8,a:-1.45,clip:'idle',prop:'books',mode:'day'},
  {id:'wl-spade-1',role:'citizen',x:6.2,z:-9.2,a:.95,clip:'dig',prop:'spade',mode:'day'},
  {id:'wl-barrow-1',role:'citizen',path:[[-3.8,4.6],[2.8,4.8],[6.8,-0.8],[2.8,4.8]],speed:.82,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'wl-bucket-1',role:'citizen',x:1.4,z:-7.8,a:.55,clip:'idle',prop:'bucket',mode:'all'},
  {id:'wl-barrel-1',role:'citizen',x:7.6,z:-4.6,a:-2.1,clip:'idle',prop:'barrel',mode:'day'},
  // Evening campfire & lookout watch lantern crew
  {id:'wl-eve-1',role:'citizen',x:2.2,z:-5.2,a:.65,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'wl-eve-2',role:'citizen',path:[[-5.6,3.4],[1.8,3.6],[5.6,-4.2],[1.8,3.6]],speed:.70,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'wl-eve-3',role:'goodwife',x:5.8,z:-5.4,a:-1.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'wl-eve-4',role:'citizen',x:-4.8,z:-3.8,a:.45,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('veuve-scaling-yard',9940,59,[
  // Midday scaling rollway & waney-pine broadaxe crew
  {id:'vv-axe-1',role:'citizen',x:6.7,z:-3.8,a:-1.55,clip:'chop',prop:'axe',mode:'day'},
  {id:'vv-axe-2',role:'citizen',x:-0.6,z:-7.8,a:-.45,clip:'chop',prop:'axe',mode:'day'},
  {id:'vv-tally-1',role:'citizen',x:6.8,z:1.8,a:-1.75,clip:'tally',prop:'books',mode:'day'},
  {id:'vv-hammer-1',role:'citizen',x:0.4,z:2.4,a:-2.35,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'vv-log-1',role:'citizen',path:[[-5.2,-7.6],[-1.4,-4.2],[4.6,-6.2],[-1.4,-4.2]],speed:.75,clip:'shoulder',prop:'log',mode:'all'},
  {id:'vv-barrow-1',role:'citizen',path:[[-4.8,6.8],[0.8,4.6],[6.4,2.8],[0.8,4.6]],speed:.84,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  // Highway 64 weigh-scale & roadside teamsters
  {id:'vv-weigh-1',role:'citizen',x:10.6,z:0.8,a:.55,clip:'tally',prop:'books',mode:'day'},
  {id:'vv-crate-1',role:'citizen',path:[[9.4,-5.6],[7.4,3.8],[-3.2,4.4],[7.4,3.8]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'vv-trav-1',role:'goodwife',path:[[10.8,-5.8],[7.2,-1.6],[8.4,3.8],[7.2,-1.6]],speed:.88,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'vv-trav-2',role:'goodwife',x:-6.2,z:-6.2,a:.85,clip:'idle',prop:'handbasket',mode:'all'},
  // Culler's Shanty & Scale House yard hands
  {id:'vv-pail-1',role:'goodwife',path:[[-6.8,-1.8],[-2.2,-2.6],[1.2,-4.6],[-2.2,-2.6]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'vv-spade-1',role:'citizen',x:-4.4,z:-8.2,a:.95,clip:'dig',prop:'spade',mode:'day'},
  {id:'vv-shed-1',role:'citizen',x:-4.6,z:9.4,a:-1.25,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'vv-shed-2',role:'citizen',x:-3.8,z:7.2,a:-2.15,clip:'idle',prop:'books',mode:'day'},
  {id:'vv-barrel-1',role:'citizen',x:3.2,z:8.4,a:-.85,clip:'idle',prop:'barrel',mode:'day'},
  {id:'vv-bucket-1',role:'citizen',x:7.8,z:-4.8,a:1.65,clip:'idle',prop:'bucket',mode:'all'},
  // Evening lantern watch around weigh-scale, brazier & shanty
  {id:'vv-eve-1',role:'citizen',x:9.6,z:-2.8,a:-1.35,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-2',role:'citizen',path:[[8.2,-5.6],[5.6,-6.2],[-5.8,-5.2],[5.6,-6.2]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'vv-eve-3',role:'goodwife',x:-6.4,z:-2.8,a:1.25,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-4',role:'citizen',x:1.4,z:-5.2,a:.45,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-5',role:'citizen',x:-3.8,z:6.4,a:.95,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('wolseley-timber-slide',9620,47,[
  // Wharf & boom-pond crew (standing on timber boat wharf & shore edge!)
  {id:'ws-wharf-1',role:'citizen',x:-14.6,z:11.6,a:-2.2,clip:'hammer',prop:'hammer',mode:'day',wharf:true},
  {id:'ws-wharf-2',role:'citizen',x:-19.8,z:12.6,a:-1.55,clip:'idle',prop:'bucket',mode:'all',wharf:true},
  {id:'ws-wharf-3',role:'citizen',path:[[-9.2,12.2],[-16.5,12.4],[-22.5,12.4],[-14.0,12.2]],speed:.84,clip:'walk',prop:'books',mode:'day',wharf:true},
  // Tar-kettle caulking & hearth crew (-3.2, 5.2)
  {id:'ws-caulk-1',role:'citizen',x:-4.6,z:5.0,a:1.25,clip:'caulk',prop:'mallet',mode:'day'},
  {id:'ws-tar-1',role:'citizen',x:-2.1,z:6.4,a:-2.4,clip:'dig',prop:'spade',mode:'all'},
  {id:'ws-log-1',role:'citizen',path:[[5.8,-7.0],[1.2,-2.5],[-1.8,4.2],[2.4,-2.0]],speed:.78,clip:'shoulder',prop:'log',mode:'all'},
  // Lower timber-slide lever & chute-foot tenders
  {id:'ws-lever-1',role:'citizen',x:-6.2,z:-3.4,a:-.85,clip:'idle',prop:'axe',mode:'all'},
  {id:'ws-chop-1',role:'citizen',x:5.2,z:-6.8,a:2.1,clip:'chop',prop:'axe',mode:'day'},
  {id:'ws-saw-1',role:'citizen',x:-5.6,z:-7.8,a:-1.1,clip:'saw',prop:'saw',mode:'day'},
  // Scalers' tally yard & south shanty path
  {id:'ws-tally-1',role:'goodwife',x:-0.6,z:8.6,a:-.35,clip:'tally',prop:'books',mode:'day'},
  {id:'ws-crate-1',role:'citizen',path:[[-7.5,9.5],[-2.0,8.2],[2.8,9.0],[-2.5,8.6]],speed:.76,clip:'crate',prop:'crate',mode:'day'},
  {id:'ws-pail-1',role:'goodwife',path:[[-3.2,7.5],[-7.2,6.4],[-6.8,-5.2],[-2.6,-6.2]],speed:.86,clip:'pail',prop:'bucket',mode:'day'},
  {id:'ws-basket-1',role:'goodwife',x:3.2,z:-8.6,a:-2.4,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'ws-barrel-1',role:'citizen',path:[[2.4,7.4],[-3.8,9.4],[-8.4,11.2],[-3.2,9.2]],speed:.70,clip:'walk',prop:'barrel',mode:'day'},
  // Upper rollway & bluff timber crew
  {id:'ws-upper-1',role:'citizen',x:22.4,z:-4.8,a:2.8,clip:'chop',prop:'axe',mode:'day'},
  {id:'ws-upper-2',role:'citizen',path:[[23.5,-6.2],[17.5,-5.8],[12.5,-5.4],[18.5,-5.8]],speed:.76,clip:'shoulder',prop:'plank',mode:'day'},
  // Evening lantern watch along wharf, tar-kettle & chute yard!
  {id:'ws-eve-1',role:'citizen',x:-11.8,z:12.2,a:-1.8,clip:'idle',prop:'lantern',mode:'eve',wharf:true},
  {id:'ws-eve-2',role:'citizen',path:[[-7.2,8.4],[-2.8,6.2],[-3.4,-4.2],[-2.8,6.2]],speed:.74,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'ws-eve-3',role:'goodwife',x:0.4,z:9.2,a:-.4,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'ws-eve-4',role:'citizen',x:-1.8,z:-8.8,a:.35,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('lavigne-lime-works',9410,41,[
  // Midday quarry & limestone charging crew
  {id:'lw-pick-1',role:'citizen',x:12.6,z:11.6,a:-.6,clip:'dig',prop:'pick',mode:'day'},
  {id:'lw-stone-1',role:'citizen',path:[[11.4,9.8],[8.8,5.8],[5.4,2.8],[8.8,5.8]],speed:.72,clip:'crate',prop:'stone1',mode:'day'},
  {id:'lw-barrow-1',role:'citizen',path:[[9.5,8.2],[4.6,-5.8],[-3.5,-6.6],[3.8,-5.8]],speed:.88,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  // Kiln stokers & firewood hands (west/north of kiln)
  {id:'lw-axe-1',role:'citizen',x:-7.6,z:4.4,a:1.2,clip:'chop',prop:'axe',mode:'day'},
  {id:'lw-log-1',role:'citizen',path:[[-7.2,2.2],[-4.6,-4.2],[-2.1,-5.2],[-5.2,-2.2]],speed:.78,clip:'shoulder',prop:'log',mode:'all'},
  {id:'lw-spade-1',role:'citizen',x:-2.3,z:-5.1,a:.45,clip:'dig',prop:'spade',mode:'all'},
  // Slaking troughs & whitewash crew (west yard)
  {id:'lw-spade-2',role:'goodwife',x:-10.2,z:-1.4,a:-.4,clip:'dig',prop:'spade',mode:'day'},
  {id:'lw-pail-1',role:'goodwife',path:[[-13.4,-2.6],[-10.6,-4.8],[-7.8,-6.8],[-10.8,-4.6]],speed:.82,clip:'pail',prop:'bucket',mode:'day'},
  {id:'lw-basket-1',role:'goodwife',x:-8.4,z:-7.8,a:1.15,clip:'chat',prop:'handbasket',mode:'day'},
  // Cooperage & barrel loading crew (east yard)
  {id:'lw-hammer-1',role:'citizen',x:11.6,z:-2.2,a:-1.4,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'lw-barrel-1',role:'citizen',path:[[11.8,-4.8],[7.2,-6.8],[3.8,-8.8],[8.2,-6.4]],speed:.68,clip:'walk',prop:'barrel',mode:'day'},
  {id:'lw-tally-1',role:'citizen',x:8.4,z:-8.2,a:2.4,clip:'tally',prop:'books',mode:'day'},
  // Highway 64 visitors & teamsters stopping for lime & sleigh-stones
  {id:'lw-road-1',role:'goodwife',path:[[-8.5,-13.6],[-2.2,-12.5],[4.2,-12.2],[-2.2,-12.5]],speed:.95,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'lw-road-2',role:'citizen',x:-4.6,z:-10.4,a:-.35,clip:'chat',prop:'books',mode:'day'},
  {id:'lw-road-3',role:'citizen',x:4.4,z:-10.6,a:-2.3,clip:'chat',prop:'bucket',mode:'day'},
  {id:'lw-hearth-1',role:'citizen',x:3.4,z:-4.8,a:2.65,clip:'idle',prop:'bucket',mode:'all'},
  // Evening kiln-watch crew (carrying warm lanterns around firebox & yard)
  {id:'lw-eve-1',role:'citizen',x:-3.8,z:-7.6,a:.65,clip:'chat',prop:'lantern',mode:'eve'},
  {id:'lw-eve-2',role:'citizen',path:[[-5.5,-8.8],[1.5,-8.2],[7.8,-6.6],[1.5,-8.2]],speed:.75,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'lw-eve-3',role:'goodwife',x:-9.6,z:-5.2,a:1.05,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'lw-eve-4',role:'citizen',x:9.2,z:-4.6,a:-1.65,clip:'idle',prop:'lantern',mode:'eve'}
 ])
 yard('st-charles-creamery',9301,73,[
    // Right in the MIDDLE of the sunlit courtyard around the Curd Press & cheese-cart tracks!
    { id: 'cr-mid-1', role: 'docker', x: 2.35, z: 9.2, a: -1.45, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-2', role: 'goodwife', x: 3.45, z: 8.6, a: 1.75, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-3', role: 'farmer', x: -2.45, z: 10.6, a: 0.55, clip: 'bear', prop: 'crate', mode: 'day' },
    { id: 'cr-mid-4', role: 'maid', x: -1.15, z: 12.2, a: -2.45, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-5', role: 'elder', x: 0.85, z: 13.4, a: -0.45, clip: 'gaze', mode: 'day' },
    // Buyers gathered right at the top of the granite cellar stairs!
    { id: 'cr-buyer-1', role: 'goodwife', x: 2.25, z: 4.1, a: -0.75, clip: 'chat', prop: 'handbasket', mode: 'day' },
    { id: 'cr-buyer-2', role: 'elder', x: 3.45, z: 3.5, a: -2.35, clip: 'chat', mode: 'day' },
    // Farmers unloading & weighing cans at the Highway 535 milk-stand
    { id: 'cr-hauler-1', role: 'docker', x: -2.2, z: 16.0, a: -0.95, clip: 'idle', prop: 'bucket', mode: 'day' },
    { id: 'cr-hauler-2', role: 'farmer', x: -5.4, z: 15.2, a: 0.72, clip: 'chat', mode: 'day' },
    // Comic Verner visitor outside the stone cellar air-vent catching the cheese whiff!
    { id: 'cr-vent-sniffer', role: 'merchant', x: -3.55, z: 0.35, a: PI, clip: 'gaze', mode: 'all' },
    // Active midday walkers crossing right through the heart of the yard!
    { id: 'cr-walk-1', role: 'farmer', loop: [[1.8, 15.2], [2.8, 7.6], [-2.8, 5.4], [-3.8, 12.8]], spd: 0.98, mode: 'day' },
    { id: 'cr-walk-2', role: 'maid', loop: [[-5.6, 8.8], [-0.8, 5.2], [4.8, 6.2], [4.6, 11.8], [-1.8, 13.2]], spd: 0.94, mode: 'all' },
    { id: 'cr-walk-3', role: 'docker', loop: [[6.8, 8.4], [2.2, 10.6], [-1.6, 15.4], [3.6, 15.0]], spd: 1.02, mode: 'day' },
    { id: 'cr-walk-4', role: 'goodwife', loop: [[-3.2, 14.4], [0.9, 11.4], [4.2, 4.8], [-1.8, 4.6]], spd: 0.90, mode: 'day' },
    // Hands near the cooling windmill & tinsmith shop
    { id: 'cr-smith-pal', role: 'smith', x: 9.6, z: 5.8, a: 1.25, clip: 'gaze', mode: 'day' },
    { id: 'cr-dairy-hand', role: 'rover', x: 6.4, z: 10.4, a: -0.95, clip: 'lean', mode: 'all' },
    // Evening lantern visitors outside Céleste's Auberge porch & cellar arch
    { id: 'cr-eve-1', role: 'clerk', x: -8.8, z: 9.6, a: -1.25, clip: 'chat', prop: 'lantern', mode: 'eve' },
    { id: 'cr-eve-2', role: 'goodwife', x: -7.6, z: 10.1, a: 1.85, clip: 'chat', mode: 'eve' }
  ])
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
