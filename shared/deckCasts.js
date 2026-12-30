import {WALTZ_SPAN,waltzRise} from './waltz.js'
import {floatPose} from './sites.js'
import {MIST_BOATS,mistHookBoatPose} from './mistHook.js'
import {hourOf} from './settle/kit.js'
import {stand} from './populationMoves.js'
const {PI,sin,cos,atan2}=Math
// Deck fixtures, seated hands and dancers share the pitch and roll underfoot.
export function deckCasts(sites,cast){
 function aboard(id,specs,pose=guest,r=0){
  const site=sites.get(id)
  const people=specs.map(p=>({...p,id:'deck'+p.seed,role:p.kind||p.as,walk:false,yield:false,
   size:['goodwife','maid','deckhand','crone','captain'].includes(p.as)?.97:1.02,offset:0}))
  cast({...site,site,r:Math.max(site.r,r),people,pose,prepare:id==='mist-hook'?w=>new Map(people.map(p=>[p.id,mistHookBoatPose(p.i,w.time,w.province?.sites?.state)])):null})
 }
 function guest(p,t,o){
  stand(p,t+p.seed*.07,o)
  o.y=p.y||0;o.a=atan2(p.tx-p.x,p.tz-p.z)
  if(p.alt&&(Math.floor(t*(p.kind==='cards'?.22:.18))+p.seed)%3===0)o.clip=p.alt
  return true
 }
 aboard('glass-well-scow',[
  {kind:'viewer',as:'clerk',x:-2.78,z:1.25,tx:0,tz:-.15,clip:'lean',alt:'gaze',seed:31201},
  {kind:'viewer',as:'merchant',x:2.78,z:1.65,tx:-.15,tz:-.10,clip:'gaze',alt:'lean',seed:31247},
  {kind:'winch',as:'deckhand',x:4.25,z:-.22,tx:3.55,tz:-.20,clip:'tend',alt:'tally',seed:31289},
  {kind:'helm',as:'rover',x:1.85,z:-4.15,tx:1.75,tz:-5.20,clip:'browse',alt:'chat',seed:31327},
 ])
 aboard('ice-hut-hamlet',[
  {kind:'jigger',as:'sailor',x:.84,z:.92,tx:.45,tz:-.15,clip:'angle',seed:24101},
  {kind:'jigger',as:'rover',x:-.64,z:-.58,tx:.35,tz:-.20,clip:'angle',seed:24137},
  {kind:'cards',as:'merchant',x:1.65,z:-6.56,tx:1.65,tz:-7.35,clip:'tally',alt:'chat',seed:24179},
  {kind:'cards',as:'clerk',x:1.65,z:-8.14,tx:1.65,tz:-7.35,clip:'chat',alt:'clap',seed:24211},
  {kind:'watcher',as:'deckhand',x:-4.95,z:1.38,tx:-5.2,tz:4.2,clip:'lean',seed:24253},
 ])
 aboard('monarch-drydock',[
  {as:'smith',x:3.95,y:.36,z:-7.6,tx:2.9,tz:-7.8,clip:'hammer',alt:'tend',seed:41101},
  {as:'deckhand',x:5.35,y:0,z:-8.55,tx:6.6,tz:-7.3,clip:'heave',alt:'tend',seed:41143},
  {as:'smith',x:5.45,y:0,z:-11.4,tx:6.45,tz:-11.4,clip:'tend',alt:'tally',seed:41167},
  {as:'clerk',x:-5.65,y:0,z:-.25,tx:-3.5,tz:-.25,clip:'caulk',alt:'hammer',seed:41189},
  {as:'deckhand',x:-1.55,y:.72,z:-1.35,tx:0,tz:-1.55,clip:'tend',alt:'mend',seed:41213},
  {as:'merchant',x:-2.4,y:0,z:-16.95,tx:-2.4,tz:-20.0,clip:'angle',alt:'angle',seed:41251},
  {as:'clerk',x:-.33,y:.72,z:7.30,tx:.55,tz:7.30,clip:'sit',alt:'sit',seed:41283},
 ])
 const dancers=[]
 const addGuest=(p,seed)=>dancers.push({...p,seed})
  const menKinds=['clerk','merchant','sailor','lord','rover','clerk','sailor','merchant','rover']
  const womenKinds=['maid','goodwife','maid','captain','maid','goodwife','deckhand','maid','goodwife']
  for(let c=0;c<9;c++){
   const inner=c<3,idx=inner?c:c-3,total=inner?3:6
   const off=(idx/total)*PI*2+(inner?.4:0)
   const rx=inner?2.15:4.45,rz=inner?1.45:2.95,spd=inner?.31:.25
   // Couple 0 also rehearses slowly by day!
   addGuest({kind:'couple',couple:c,side:0,as:menKinds[c],off,rx,rz,spd,day:c===0},18941+c*37)
   addGuest({kind:'couple',couple:c,side:1,as:womenKinds[c],off,rx,rz,spd,day:c===0},18942+c*37)
  }
  // 4 Wallflowers along the turned Victorian balustrade (two also chat/sip by day!)
  const wallflowers=[
   {as:'maid',x:-5.78,z:-.82,tx:0,tz:1.8,clip:'lean',day:false},
   {as:'sailor',x:-5.52,z:3.65,tx:0,tz:1.8,clip:'sup',prop:'mug',day:true,dx:-4.8,dz:1.8,dtx:-5.4,dtz:1.6,dclip:'sup'},
   {as:'goodwife',x:6.02,z:3.05,tx:0,tz:1.8,clip:'clap',day:true,dx:-4.6,dz:1.2,dtx:-5.1,dtz:1.7,dclip:'chat'},
   {as:'clerk',x:4.28,z:5.35,tx:0,tz:1.8,clip:'clap',day:true,dx:6.1,dz:-1.1,dtx:9.0,dtz:-1.1,dclip:'lean'}
  ]
  wallflowers.forEach((w,i)=>addGuest({kind:'wall', ...w},19101+i*29))
  // 1 Seasick guest hanging over the east rail facing out over the dark heaving waves!
  addGuest({kind:'seasick',as:'clerk',x:6.95,z:-1.85,tx:10.5,tz:-1.85,day:false},19251)
  // 1 Stately chaperone counting heads & couples from beside the west rail (tallies by day too!)
  addGuest({kind:'chaperone',as:'crone',x:-4.35,z:4.55,tx:0,tz:1.9,clip:'tally',day:true,dx:2.6,dz:4.4,dtx:0,dtz:0,dclip:'tally'},19301)
  // 1 Daytime-only curious visitor watching Hector mend the 11-pipe brass barrel-organ!
  addGuest({kind:'daywatch',as:'rover',x:-.9,z:-2.2,tx:0,tz:-4.5,clip:'gaze',day:true},19351)
 aboard('floating-pavilion',dancers,(p,t,o)=>{
  const hour=hourOf(t),eve=hour>=17.5||hour<5.5
  if(!eve&&!p.day||eve&&p.kind==='daywatch')return false
  if(p.kind==='couple'){
   const speed=eve?1:.65,a=t*p.spd*speed+p.off,v=a+t*(eve?.88:.58)+PI*p.side
   o.x=sin(a)*p.rx+sin(v)*WALTZ_SPAN/2;o.z=2.05+cos(a)*p.rz+cos(v)*WALTZ_SPAN/2
   o.y=.055*waltzRise(t)
   o.a=v+PI;o.clip='dance';o.run=t*speed+(p.side*.5+p.couple*.08)*4.654
  }else{
   guest(p,t,o)
   if(!eve&&p.dx!=null){
    o.x=p.dx;o.z=p.dz;o.a=atan2(p.dtx-p.dx,p.dtz-p.dz);o.clip=p.dclip
   }else if(p.kind==='seasick'){
    o.x+=.08*sin(t*2.1);o.a+=.14*sin(t*1.4);o.clip='crouch'
   }
  }
  return true
 })
 const mist=sites.get('mist-hook')
 const crew=MIST_BOATS.flatMap((b,i)=>b.crew.map((p,j)=>({
  ...p,i,j,seed:212041+i*53+j*19,
  z:(b.kind==='bateau'?[-1.78,1.15,1.82]:b.kind==='tender'?[-1.32,1.65]:[])[j]??p.z
 })))
 aboard(mist.id,crew,(p,t,o)=>{
  const b=p.at
  if(!b.visible)return false
  o.x=b.x+sin(b.yaw)*p.z;o.z=b.z+cos(b.yaw)*p.z
  o.y=-.4-floatPose(mist,t).y*.55+.065*sin(t*1.65+p.i*1.37+.4)
  o.a=PI+(b.lashed?atan2(o.x,o.z):b.yaw+(p.j%2?PI:0))
  o.clip=b.rowing>.2?'lean':p.clip;o.prop=p.prop||null;o.run=t+p.seed*.07
  return true
 },220)
}
