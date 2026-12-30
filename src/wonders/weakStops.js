import {iron,brass,sides,tau} from '../portsMason.js'
import {windAt} from '../../shared/navy.js'
import {age} from './ironwork.js'

const {sin,cos,min,max,exp,PI}=Math
const wood=0x8d5732,bark=0x533827,cedar=0xb66f3e,cut=0xd8a15a,red=0xb23322,cream=0xf2e8cf,tar=0x2c2623,stone=0x7c746e,steel=0x9ba3ac
const elapsed=(kit,id)=>max(0,age(kit,id))

function glow(kit,draw,x,y,z,a,rgb){
 const group=(kit.moving||kit.part)(draw,x,y,z,a)
 const mesh=group.children[0],mat=mesh.material=mesh.material.clone()
 mat.emissive.setRGB(...rgb)
 mesh.castShadow=false
 return {group,mat}
}

// 1. Haircut Stump: 3.2 m spinning spiral bush barber-pole, framed tin mirror & animated shears.
export function barberStump(m,far,kit){
 m.round('plain',bark,0,-.25,0,.62,.92,.54,10)
 m.round('plain',cut,0,.67,0,.52,.03,.52,10)
 m.box('plain',wood,0,.02,.48,1.5,.1,.75)
 // Left mirror post & tin mirror + lantern bracket
 m.beam('plain',wood,[-1.45,-.2,-.55],[-1.45,2.55,-.55],.13)
 m.box('plain',bark,-1.45,1.55,-.42,.82,1.02,.09)
 m.box('plain',steel,-1.45,1.55,-.36,.68,.88,.04)
 m.box('plain',cedar,-1.45,.96,-.3,.86,.08,.28)
 m.beam('plain',iron,[-1.45,2.35,-.55],[-1.45,2.35,.15],.05)
 m.round('plain',iron,-1.45,2.08,.12,.14,.16)
 // Right barber-pole base & cap
 m.box('plain',cream,1.45,-.1,-.4,.46,.52,.46)
 m.round('plain',brass,1.45,3.15,-.4,.22,.22,.16,10)
 function pole(b){
  b.round('plain',cream,0,0,0,.17,2.68,.17,12)
  for(let i=0;i<18;i++){
   const y=i*.145,a=i*.62
   b.at(0,y,0,a).box('plain',i%2?red:0x234c78,.14,0,0,.08,.16,.13)
  }
 }
 function shears(b){
  b.beam('plain',steel,[-.04,0,0],[.26,-.34,0],.038)
  b.beam('plain',brass,[-.04,0,0],[-.24,-.34,0],.038)
  b.round('plain',brass,0,.04,0,.05,.04)
 }
 if(far){pole(m.at(1.45,.42,-.4));return}
 const spin=(kit.moving||kit.part)(pole,...m.point(1.45,.42,-.4),m.a)
 const snip=(kit.moving||kit.part)(shears,...m.point(-1.02,1.48,-.32),m.a)
 const lamp=glow(kit,b=>b.round('plain',0xffe6a6,0,0,0,.11,.24,.11,8),...m.point(-1.45,1.86,.12),m.a,[3.4,1.8,.55])
 const [lx,ly,lz]=m.point(-1.45,1.9,.22)
 kit.lights.push({x:lx,y:ly,z:lz,power:12,colour:0xffbe66,on:g=>.5+min(1,max(0,1-(g.w.time-(g.w.province.sites.state[kit.site.id+'.take-trim.at']??-100))/9))})
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'take-trim'),kick=e<9?exp(-e*.34):0
  spin.rotation.y=m.a+t*.9+kick*18
  snip.rotation.z=.22*sin(t*1.6)+kick*.75*sin(t*22)
  lamp.mat.emissiveIntensity=.65+1.8*kick
 }
}

// 2. Finnish Choir Stage: 3.4 m curved granite & spruce acoustic shell with swinging brass chime & cresset lamps.
export function choirShell(m,far,kit){
 // Stepped granite terrace plinth + curved timber sounding-board arch
 m.box('plain',stone,0,-.2,-1.7,5.2,.52,2.1)
 for(let i=-3;i<=3;i++){
  const a=i*.34,x=2.75*sin(a),z=-2.55+1.25*(1-cos(a))
  m.box('plain',i%2?wood:cedar,x,1.55,z,.76,2.85,.22)
  m.beam('plain',bark,[x,.15,z],[x*.78,3.25,z+.32],.13)
 }
 m.tube('plain',cedar,[[-2.6,2.75,-1.55],[-1.5,3.4,-1.8],[0,3.62,-1.9],[1.5,3.4,-1.8],[2.6,2.75,-1.55]],.16,8)
 for(const f of sides){
  m.facets('plain',stone,2.45*f,.15,-.35,.55,.85,.45,7)
  m.round('plain',iron,2.45*f,1.02,-.35,.22,.2,.18,8)
 }
 function chime(b){
  b.beam('plain',iron,[0,0,0],[0,-.65,0],.03)
  b.round('plain',brass,0,-.82,0,.38,.36,.16,12)
  b.round('plain',iron,0,-1.06,0,.09,.12)
 }
 if(far){chime(m.at(0,3.52,-1.8));return}
 const bell=(kit.moving||kit.part)(chime,...m.point(0,3.52,-1.8),m.a)
 const flames=sides.map(f=>glow(kit,b=>b.round('plain',0xffe39a,0,0,0,.18,.34,.14,8),...m.point(2.45*f,1.2,-.35),m.a,[3.8,1.7,.45]))
 for(const f of sides){
  const [lx,ly,lz]=m.point(2.45*f,1.35,-.2)
  kit.lights.push({x:lx,y:ly,z:lz,power:16,colour:0xffb454,on:g=>{
   const s=g.w.province.sites.state,a1=g.w.time-(s[kit.site.id+'.sing-louder.at']??-100),a2=g.w.time-(s[kit.site.id+'.call-sauna.at']??-100)
   return .45+min(1,max(0,1-min(a1,a2)/10))*1.4
  }})
 }
 kit.turn=({g})=>{
  const t=g.w.time,e=min(elapsed(kit,'sing-louder'),elapsed(kit,'call-sauna')),kick=e<9?exp(-e*.35):0
  bell.rotation.x=.06*sin(t*1.4)+kick*.65*sin(e*7.5)
  bell.rotation.z=kick*.25*cos(e*5.2)
  for(const fl of flames)fl.mat.emissiveIntensity=.55+2.1*kick
 }
}

// 3. Liar's Stump: 3.8 m notched white-pine snag, carved 9-ft pike signboard & clacking wooden pike-jaw pointer.
export function pikeNotchPost(m,far,kit){
 m.round('plain',0xc9b99b,0,-.35,0,.64,3.95,.36,11)
 for(let i=0;i<5;i++)m.at(0,0,0,i*tau/5).beam('plain',bark,[0,.38,.36],[0,-.15,.95],.19)
 // Bold red axe-notches climbing up to 9 feet
 for(let i=1;i<=9;i++){
  const y=.34*i+.22
  m.box('plain',i===9?red:0x7e281d,0,y,.42-(i*.02),.46,.07,.16)
  if(i%3===0)m.box('plain',cream,.38,y,.28,.22,.12,.06)
 }
 // Carved painted 9-foot northern pike trophy board bolted near the top
 m.box('plain',0x3d684a,0,3.28,.12,2.6,.46,.16)
 m.facets('plain',0x4d7e58,-1.45,3.28,.12,.42,.42,.18,6)
 m.facets('plain',0x4d7e58,1.38,3.28,.12,.38,.34,.18,6)
 m.round('plain',cream,1.18,3.34,.22,.07,.07,.04,8)
 m.box('plain',iron,0,.4,.44,.04,3.0,.04)
 function pointer(b){
  b.box('plain',brass,0,0,.04,.58,.14,.14)
  b.box('plain',red,.34,0,.04,.24,.18,.1)
  b.beam('plain',cedar,[0,0,.08],[-.48,.22,.18],.09)
 }
 if(far){pointer(m.at(0,3.15,.44));return}
 const slide=(kit.moving||kit.part)(pointer,...m.point(0,2.75,.44),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'check-notch'),u=min(1,e/1.2),drop=e<7?exp(-max(0,e-1.2)*.42):0
  const rise=e<7?sin(PI*.5*u)*drop:0
  slide.position.y=m.y+2.65+.58*rise
  slide.rotation.z=.05*sin(t*2)+rise*.38*sin(e*16)
 }
}

// 4. Runaway Ox Collar: 3.4 m roadside hitch gantry with heavy swinging iron-bound ox yoke & brass hame-bells.
export function oxCollarPost(m,far,kit){
 for(const f of sides){
  m.beam('plain',bark,[1.45*f,-.3,0],[1.32*f,3.25,0],.16)
  m.beam('plain',wood,[1.45*f,1.2,0],[2.05*f,-.2,0],.11)
 }
 m.box('plain',wood,0,3.18,0,3.45,.24,.24)
 m.box('plain',cedar,0,1.08,0,2.95,.14,.12)
 function yoke(b){
  // Hanging iron chain + massive bent-oak ox collar + twin brass hame bells
  b.beam('plain',iron,[0,0,0],[0,-.72,0],.05)
  b.tube('plain',cedar,[[-.75,-1.55,0],[-.82,-.98,0],[-.38,-.66,0],[.38,-.66,0],[.82,-.98,0],[.75,-1.55,0]],.15,8)
  b.tube('plain',iron,[[-.72,-1.68,0],[0,-1.84,0],[.72,-1.68,0]],.07,8)
  b.box('plain',red,0,-1.24,.09,.44,.22,.16)
  for(const f of sides){
   b.beam('plain',iron,[.76*f,-1.18,0],[.88*f,-1.48,0],.03)
   b.round('plain',brass,.88*f,-1.62,0,.17,.2,.11,10)
  }
 }
 if(far){yoke(m.at(0,3.08,0));return}
 const swing=(kit.moving||kit.part)(yoke,...m.point(0,3.08,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'whistle-reel'),kick=e<8?exp(-e*.32):0
  const gust=windAt(t).speed/14
  swing.rotation.x=.08*gust*sin(t*1.8)+kick*.62*sin(e*5.4)
  swing.rotation.z=.05*sin(t*1.2)+kick*.35*cos(e*4.1)
 }
}

// 5. Twelve-Foot Snow Gauge: 4.1 m red-and-cream foot-banded cedar mast, spinning brass wind-cups & sliding 1894 tack carriage.
export function snowGaugeMast(m,far,kit){
 // Pink granite cairn base
 for(let i=0;i<6;i++){
  const a=i*tau/6
  m.facets('plain',0x9c857d,.52*sin(a),.12,.52*cos(a),.44,.52,.38,7)
 }
 // 12 bold alternating red and cream foot-bands (0.31 m each = 3.72 m + finial = 4.15 m)
 for(let i=0;i<12;i++){
  m.box('plain',i%2?cream:red,0,.42+i*.31,0,.26,.31,.26)
  if((i+1)%3===0)m.box('plain',iron,0,.57+i*.31,0,.78,.06,.06)
 }
 // Bold 9-foot JAN 1894 crossbar plaque
 m.box('plain',brass,0,3.18,.16,.96,.2,.08)
 function vane(b){
  b.round('plain',iron,0,0,0,.045,.26)
  for(let i=0;i<4;i++){
   const q=b.at(0,.16,0,i*PI/2)
   q.beam('plain',iron,[0,0,0],[.52,0,0],.028)
   q.round('plain',brass,.54,0,0,.11,.13,.09,8)
  }
 }
 function slider(b){
  b.box('plain',brass,0,0,0,.42,.18,.42)
  b.box('plain',red,0,0,.24,.18,.12,.22)
 }
 if(far){vane(m.at(0,4.16,0));slider(m.at(0,3.18,0));return}
 const cups=(kit.moving||kit.part)(vane,...m.point(0,4.16,0),m.a)
 const ring=(kit.moving||kit.part)(slider,...m.point(0,1.55,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'read-snow-mark'),kick=e<7?exp(-e*.38):0
  const gust=max(.5,windAt(t).speed/8)
  cups.rotation.y=m.a+t*2.4*gust+kick*24
  const lift=e<7?sin(PI*min(1,e/5.2)):0
  ring.position.y=m.y+1.55+1.63*lift
 }
}

// 6. Lantern-Glass Shoal: 3.9 m whitewashed shoal-beacon tripod & rotating golden Fresnel prism lantern.
export function shoalBeaconLens(m,far,kit){
 // Whitewashed timber tripod bolted into granite rock
 m.facets('plain',stone,0,-.22,0,1.45,.55,1.25,9)
 for(let i=0;i<3;i++){
  const a=i*tau/3+.4
  m.beam('plain',cream,[1.08*sin(a),-.1,1.08*cos(a)],[.38*sin(a),2.9,.38*cos(a)],.15)
  m.beam('plain',red,[.76*sin(a),1.2,.76*cos(a)],[.76*sin(a+tau/3),1.2,.76*cos(a+tau/3)],.09)
 }
 m.round('plain',wood,0,2.88,0,.64,.14,.64,12)
 m.round('plain',iron,0,3.02,0,.52,.12,.52,12)
 m.round('plain',red,0,3.88,0,.56,.34,.12,12)
 m.round('plain',brass,0,4.18,0,.12,.22,.04,8)
 function lens(b){
  for(let i=0;i<6;i++){
   const q=b.at(0,0,0,i*tau/6)
   q.box('plain',brass,0,.38,.4,.06,.76,.06)
   q.box('plain',0xffd275,0,.38,.36,.34,.54,.04)
  }
  b.round('plain',0xfff0b2,0,.38,0,.24,.48,.24,10)
 }
 if(far){lens(m.at(0,3.06,0));return}
 const hood=glow(kit,lens,...m.point(0,3.06,0),m.a,[4.6,2.8,.85])
 const [lx,ly,lz]=m.point(0,3.45,0)
 kit.lights.push({x:lx,y:ly,z:lz,power:28,colour:0xffc456,on:g=>{
  const e=g.w.time-(g.w.province.sites.state[kit.site.id+'.trim-beacon.at']??-100)
  return .55+min(1,max(0,1-e/24))*1.8
 }})
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'trim-beacon'),hot=e<24?max(0,1-e/24):0
  hood.group.rotation.y=m.a+t*(.35+1.45*hot)
  hood.mat.emissiveIntensity=.75+2.6*hot
 }
}

// 7. Rail-Iron Anvil: 3.2 m bush-forge tripod, gleaming 4-ft steel rail, suspended striker hammer & forge sparks.
export function railAnvilForge(m,far,kit){
 // Broad tamarack anvil block + 4-ft steel railway rail spiked atop
 m.round('plain',bark,0,-.22,0,.64,1.02,.58,12)
 m.box('plain',steel,0,.84,0,1.42,.18,.18)
 m.box('plain',iron,0,.78,0,1.46,.07,.28)
 // Tall bush-forge tripod gantry rising 3.2 m above the fireweed
 for(let i=0;i<3;i++){
  const a=i*tau/3+.52
  m.beam('plain',wood,[1.65*sin(a),-.2,1.65*cos(a)],[.18*sin(a),3.25,.18*cos(a)],.14)
 }
 m.round('plain',iron,0,3.18,0,.22,.16,.22,8)
 // Glowing stone coal hearth beside the block
 m.facets('plain',stone,-1.55,.05,.65,.78,.68,.68,8)
 m.fire(-1.55,.68,.65,.62,.42,{lit:true})
 m.effect('smoke',-1.55,1.15,.65,.16,.05)
 function striker(b){
  b.beam('plain',iron,[0,0,0],[0,-1.88,0],.035)
  b.box('plain',iron,0,-1.96,0,.38,.22,.22)
  b.box('plain',steel,.2,-1.96,0,.1,.22,.22)
 }
 if(far){striker(m.at(0,3.12,0));return}
 const hammer=(kit.moving||kit.part)(striker,...m.point(0,3.12,0),m.a)
 const flash=glow(kit,b=>b.facets('plain',0xfff2a8,0,0,0,.32,.32,.32,7),...m.point(0,.98,0),m.a,[5.5,3.2,.8])
 const [lx,ly,lz]=m.point(0,1.25,.3)
 kit.lights.push({x:lx,y:ly,z:lz,power:24,colour:0xffaa44,on:g=>{
  const e=g.w.time-(g.w.province.sites.state[kit.site.id+'.ring-rail.at']??-100)
  return e>=0&&e<3.2?exp(-e*1.4)*2.2:.25
 }})
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'ring-rail'),kick=e<5?exp(-e*.6):0
  hammer.rotation.z=.05*sin(t*1.5)+kick*.78*sin(e*9.5)
  const sp=e<1.8?exp(-e*2.4):0
  flash.group.visible=sp>.06
  flash.group.scale.setScalar(.3+1.4*sp)
  flash.mat.emissiveIntensity=3.5*sp
 }
}

// 8. Cedar Shingle-Horse: upgraded 3.1 m roofed red-cedar drying gantry, straddle horse & animated froe/mallet splitting a shake.
export function shingleHorse(m,far,kit){
 // Tall peaked cedar-shake drying rack behind the shaving-horse
 for(const fx of [-1.7,1.7]){
  m.beam('plain',wood,[fx,-.2,-1.15],[fx,2.55,-1.15],.15)
  m.beam('plain',bark,[fx,2.55,-1.85],[fx,3.05,-1.15],.11)
  m.beam('plain',bark,[fx,2.55,-.45],[fx,3.05,-1.15],.11)
 }
 m.box('plain',cedar,0,2.82,-1.15,3.8,.18,1.65)
 // Stacked bundles of fresh bright red-cedar roof shakes neatly racked inside
 for(const ry of [.48,1.2,1.92])m.box('plain',0xc47743,0,ry,-1.15,3.0,.46,.82)
 // Foreground pegged straddle shaving-horse + bright curled cedar shavings heap
 m.box('plain',wood,0,.86,.82,2.25,.18,.4)
 for(const fx of [-.86,.86])for(const fz of [.52,1.12])m.beam('plain',bark,[fx,-.15,fz],[fx*.72,.88,.82],.08)
 m.round('plain',0xe2be82,0,.04,.82,1.4,.26,1.0,10)
 // Cedar bolt clamped upright in the horse
 m.box('plain',cedar,-.15,1.12,.82,.26,.48,.22)
 function froe(b){
  b.box('plain',iron,0,0,0,.44,.08,.06)
  b.beam('plain',cut,[-.2,0,0],[-.2,.52,0],.045)
  b.box('plain',0xe5b170,.24,.04,0,.22,.46,.04)
 }
 if(far){froe(m.at(-.12,1.44,.82));return}
 const blade=(kit.moving||kit.part)(froe,...m.point(-.12,1.44,.82),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'split-shake'),kick=e<5?exp(-e*.55):0
  blade.rotation.z=-.12+.04*sin(t*1.2)-kick*.88*sin(e*7.2)
  blade.position.y=m.y+1.44-.18*kick*max(0,sin(e*7.2))
 }
}

// 9. Abandoned Sleigh Runners: 3.2 m propped 12-ft iron-shod logging runners against a windfall + swinging skidding-chain & sleigh bells.
export function sleighRunners(m,far,kit){
 // Weathered cedar windfall timber cross-brace
 m.beam('plain',bark,[-2.6,.22,-1.1],[2.6,1.58,-1.1],.28)
 // Two massive 12-foot curved ash logging runners propped upright & shining with forged steel shoes
 for(const fx of [-1.05,1.05]){
  m.tube('plain',cedar,[[fx,-.15,1.55],[fx,.95,.65],[fx,2.35,-.35],[fx,3.15,-.95],[fx,3.38,-1.45]],.12,7)
  m.tube('plain',steel,[[fx,-.18,1.62],[fx,.92,.73],[fx,2.32,-.27],[fx,3.12,-.87],[fx,3.36,-1.42]],.045,6)
  m.beam('plain',wood,[fx,.75,.5],[fx,1.72,-.95],.09)
 }
 // Heavy cross-bolster tying the pair of runners high above the wildflowers
 m.box('plain',wood,0,2.28,-.32,2.58,.24,.22)
 m.box('plain',red,0,2.28,-.2,2.2,.1,.08)
 function chains(b){
  for(const fx of [-.75,0,.75]){
   b.beam('plain',iron,[fx,0,0],[fx,-1.18,0],.038)
   b.round('plain',brass,fx,-1.24,0,.13,.14,.1,8)
  }
  b.box('plain',iron,0,-.56,0,1.62,.06,.06)
 }
 if(far){chains(m.at(0,2.16,-.22));return}
 const swing=(kit.moving||kit.part)(chains,...m.point(0,2.16,-.22),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'pace-runners'),kick=e<6?exp(-e*.4):0
  swing.rotation.x=.06*sin(t*1.6)+kick*.58*sin(e*6.8)
  swing.rotation.z=kick*.22*cos(e*5.2)
 }
}

// 10. Whirlpool Marker Keg: 3.3 m river-driver's lashed tripod spar, red pennant & swinging iron-chained tarred oak marker keg.
export function whirlpoolKeg(m,far,kit){
 // Bleached pine root + tall lashed river-driver's marker spar tripod
 m.round('plain',0xb9aa93,-1.2,-.15,-.55,.52,.85,.44,9)
 for(let i=0;i<3;i++){
  const a=i*tau/3+.3
  m.beam('plain',0xc4b59c,[1.35*sin(a),-.2,1.35*cos(a)],[.12*sin(a),3.35,.12*cos(a)],.13)
 }
 // High red river-driver's sash pennant flying from the peak (reads from skiff across the bay!)
 m.box('plain',red,.52,3.12,0,1.15,.32,.05)
 function keg(b){
  b.beam('plain',iron,[0,0,0],[0,-1.52,0],.045)
  b.round('plain',tar,0,-2.05,0,.48,.92,.44,12)
  b.round('plain',red,0,-1.78,0,.5,.18,.48,12)
  b.round('plain',red,0,-2.32,0,.5,.18,.48,12)
  b.round('plain',iron,0,-2.05,0,.51,.08,.51,12)
 }
 if(far){keg(m.at(0,3.22,0));return}
 const buoy=(kit.moving||kit.part)(keg,...m.point(0,3.22,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'pull-chain'),kick=e<7?exp(-e*.34):0
  buoy.position.y=m.y+3.22+.32*kick*max(0,sin(PI*min(1,e/2.2)))
  buoy.rotation.x=.07*sin(t*1.5)+kick*.56*sin(e*5.2)
  buoy.rotation.z=.05*cos(t*1.1)+kick*.32*cos(e*4.3)
 }
}
