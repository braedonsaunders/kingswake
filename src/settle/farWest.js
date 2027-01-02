// One-off landmarks for Region A (far west) villages.
// Drawn into the village's shared Mason so they add zero draw calls or lights.
import {sides,honey,iron,brass,granite,soot} from '../portsMason.js'
import {roofZ,boards} from '../wayKit.js'
import {log} from '../backwoods.js'
import {registerProp} from './registry.js'

const {sin,cos,PI}=Math

// Boom Narrows: the Crawling Pike, a warping scow hauled
// halfway up greased skids beside a timber boom-sorting gantry.
function crawlingPike({b,ground},pr){
 const px=pr?.x??12,pz=pr?.z??10,pa=pr?.a??.15
 const m=b.at(px,ground(px,pz),pz,pa)
 // Greased cedar skids sloping toward the water (+Z)
 for(const f of sides){
  m.beam('oak',0x5c4734,[f*1.35,.15,-5.2],[f*1.35,-.35,5.6],.28,.22)
  for(let z=-4.5;z<=4.8;z+=1.55)m.box('oak',0x4b3b2c,f*1.35,.04-z*.045,z,.6,.1,.22)
 }
 // Flat-bottomed scow hull resting on the skids (iron-shod runners underneath)
 for(const f of sides)m.beam('plain',iron,[f*1.25,.24,-3.8],[f*1.25,-.14,4.2],.1,.08)
 m.box('oak',0x6c4c33,0,.35,0,3.3,1.05,8.4,.8)
 // Raked bow and stern ramps
 m.face('oak',0x5d412b,[-1.65,.35,4.2],[1.65,.35,4.2],[1.65,1.4,4.9],[-1.65,1.4,4.9],.82)
 m.face('oak',0x5d412b,[1.65,.35,-4.2],[-1.65,.35,-4.2],[-1.65,1.4,-4.7],[1.65,1.4,-4.7],.82)
 // Gunwale trim
 for(const f of sides)m.box('oak',0x4b3524,f*1.68,1.35,0,.14,.18,8.8)
 // The Pike walks ashore by warping. The crew heave on four long sweeps.
 const drum=m.at(0,1.4,-1.2,0)
 drum.round('oak',0x67412a,0,0,0,.6,1.31,.6,12)
 for(const h of [.07,1.02,1.31])drum.round('plain',iron,0,h,0,.73,.11,.73,12)
 for(let i=0;i<6;i++)drum.round('hemp',0xb78b5e,0,.19+i*.125,0,.66,.114,.66,16)
 for(let i=0;i<4;i++){
  const bar=drum.at(0,0,0,i*Math.PI/2)
  bar.beam('oak',0x744321,[.5,1.21,0],[1.58,1.06,0],.105)
  bar.box('brass',brass,.61,1.14,0,.12,.18,.17)
 }
 drum.round('oak',0x50331f,0,1.4,0,.12,2.68,.07,8)
 drum.round('fire',0xffb04e,0,4.08,0,.19,.45,.19,8)
 for(const s of sides){
  drum.beam('plain',soot,[s*.18,4,0],[s*.18,4.57,0],.04)
  drum.cord([[0,3.88,0],[s*1.64,.11,-2.2]],.027)
 }
 drum.round('brass',brass,0,4.53,0,.31,.23,.04,8)
 // Forward horizontal warping cable-winch drum with coiled hemp and bow cable
 for(const f of sides){
  m.box('plain',iron,f*.85,1.4,2.3,.16,.95,.9)
  m.box('plain',0x3d3d42,f*.72,1.52,2.3,.06,.76,.76) // drum flanges
 }
 m.beam('plain',iron,[-.95,1.88,2.3],[.95,1.88,2.3],.16)
 m.beam('plain',0x946437,[-.68,1.88,2.3],[.68,1.88,2.3],.58,.58) // warping drum
 m.beam('plain',0x42444a,[0,1.65,2.55],[0,.45,6.2],.05) // taut warping cable toward shore
 // Rafting sweeps stowed outside the rails, with two banks of rope fenders.
 for(const f of sides){
  const x=f*1.82
  for(let j=-1;j<=1;j++){
   const z=j*1.93
   m.cord([[f*1.66,1.5,z-.27],[x,.74,z],[f*1.66,1.5,z+.27]],.036)
   for(let k=0;k<6;k++)m.round('hemp',0xa58352,x,.82+k*.089,z,.148,.081,.15,9)
  }
  for(let i=0;i<2;i++){
   m.beam('oak',0x8e603b,[x,1.63+i*.18,-3.9],[x,1.63+i*.18,2.55],.072)
   m.box('oak',0xaa7944,x,1.54+i*.18,3.12,.08,.166,1.26)
  }
 }
 // Open wheelhouse canopy over the mid-deck
 for(const f of sides)for(const z of [-2.9,.9])m.box('oak',0x5a412c,f*1.4,1.4,z,.13,2.2,.13)
 roofZ(m,[[1.65,3.5],[0,4.15]],-3.1,1.1,{seed:41,colours:[0x5a4c3f,0x4e4135,0x645547]})
 // Timber boom-sorting gantry spanning the cove mouth beside the jetty
 const g=b.at(-3,ground(-3,12),12,0)
 for(const f of sides){
  log(g,[f*3.8,-.2,0],[f*3.4,5.4,0],.22,{tint:0x6d5640,sides:8})
  log(g,[f*4.5,-.2,-1.6],[f*3.4,4.8,0],.16,{tint:0x5d4a36,sides:7})
 }
 g.beam('oak',0x7a6047,[-4.1,5.2,0],[4.1,5.2,0],.34,.28)
 g.beam('plain',iron,[-3.2,5.0,0],[3.2,5.0,0],.08)
 g.round('plain',iron,0,4.45,0,.22,.28,.22,10) // pulley block
 g.beam('plain',iron,[0,4.45,0],[0,2.3,0],.045) // hanging boom hook chain
}

// Granite Bench: a tall timber tripod derrick suspending a four-ton carved
// granite arch keystone with a foundry bell hung right inside its opening.
function keystoneBell({b,ground},pr){
 const px=pr?.x??0,pz=pr?.z??14,pa=pr?.a??0
 const m=b.at(px,ground(px,pz),pz,pa)
 // Dressed granite curb and workblocks scattered around the yard
 for(const [x,z,w,h,d,a] of [[-3.8,1.4,1.5,.7,.9,.2],[3.9,.8,1.6,.65,.85,-.35],[-2.6,-2.9,1.4,.55,.8,.15],[3.2,-2.6,1.2,.6,.75,-.2]]){
  const s=m.at(x,0,z,a);s.box('stone',granite,0,0,0,w,h,d,.85)
 }
 // Three heavy spruce derrick legs meeting at an iron head-cap 7.8 m up
 const apex=[0,7.8,0]
 for(let k=0;k<3;k++){
  const a=k*2*PI/3+.3,bx=cos(a)*4.1,bz=sin(a)*4.1
  log(m,[bx,-.15,bz],apex,.19,{tint:0x735940,sides:8})
  m.box('stone',0x7c7468,bx,0,bz,.75,.4,.75,.8)
  m.beam('plain',iron,[bx*.88,.35,bz*.88],[bx*.45,3.8,bz*.45],.03)
 }
 m.round('plain',iron,0,7.55,0,.42,.5,.3,10)
 // Hand-cranked chain winch and warm yard lantern on the northeast leg
 m.box('oak',0x5c432e,2.5,.1,1.6,.9,.85,.7)
 m.round('plain',iron,2.5,1.0,1.6,.22,.5,.22,10)
 m.beam('plain',iron,[2.5,1.15,1.6],apex,.035)
 m.round('brass',brass,2.2,2.75,1.35,.13,.08,.11,8)
 m.round('fire',0xffd384,2.2,2.48,1.35,.08,.26,.09,8)
 // Heavy hoist chain dropping to the hanging granite arch keystone
 m.beam('plain',iron,apex,[0,4.55,0],.07)
 m.box('plain',iron,0,4.45,0,.42,.22,.42)
 // Carved 4-ton granite arch keystone suspended at y=2.1..4.35
 m.box('stone',0xa39783,0,3.55,0,2.7,.82,1.1,.88) // arch crown
 for(const f of sides){
  m.box('stone',0x9a8e7a,f*1.05,2.05,0,.62,1.55,1.08,.85) // left/right arch legs
  m.box('stone',0x8d8270,f*1.2,1.95,0,.78,.22,1.18,.82) // moulded impost foot
 }
 // Gleaming brass foundry bell hung right inside the granite opening
 m.beam('plain',iron,[-.78,3.45,0],[.78,3.45,0],.09)
 m.round('brass',brass,0,2.35,0,.52,.82,.26,14)
 m.round('brass',brass,0,2.22,0,.58,.15,.52,14)
 m.round('plain',iron,0,2.08,0,.09,.28,.09,8) // clapper
 m.beam('oak',0x8a6d49,[.14,2.15,0],[.14,.75,.12],.025) // pull rope
}

// Chanter Reach: La Marie-Jeanne, a 40-ft York freight scow hoisted onto cedar
// cribbing in the village green, roofed with cedar shakes as hall & post counter.
function marieJeanne({b,ground},pr){
 const px=pr?.x??0,pz=pr?.z??2,pa=pr?.a??.08
 const m=b.at(px,ground(px,pz),pz,pa)
 // Stacked cedar log cribbing holding the scow 0.9 m off the granite
 for(const z of [-4.2,-1.4,1.4,4.2]){
  for(const y of [.12,.42,.72]){
   m.box('oak',0x5f4b37,0,y,z,3.6,.22,.28,.8)
  }
  for(const f of sides)m.box('oak',0x544230,f*1.3,.27,z,.28,.22,.9,.8)
 }
 // Flared 12-metre York freight scow hull (sun-bleached pine & dark tarred chine)
 m.box('oak',0x46392e,0,.95,0,3.2,.42,10.6,.78) // lower tarred chine
 m.box('oak',0x7a5b3e,0,1.37,0,3.8,.88,11.6,.85) // flared upper strakes
 m.box('oak',0x8a6b4a,0,1.35,0,3.4,.14,11.2,.9) // interior hall deck planks
 // Bow and stern pointed rake decks
 m.face('oak',0x6c5036,[-1.9,1.37,5.8],[1.9,1.37,5.8],[1.3,2.25,6.6],[-1.3,2.25,6.6],.84)
 m.face('oak',0x6c5036,[1.9,1.37,-5.8],[-1.9,1.37,-5.8],[-1.3,2.25,-6.6],[1.3,2.25,-6.6],.84)
 // Wooden pavilion posts rising from the gunwales to support a cedar-shake roof
 for(const f of sides)for(const z of [-4.6,-1.5,1.5,4.6])m.box('oak',0x634832,f*1.78,2.15,z,.16,2.35,.16)
 // Half-walled windbreak on the north side (boards with cut-out pass window)
 boards(m.at(-1.82,2.25,0,PI/2),9.2,1.6,[[-1.2,1.2,.7,1.45]],undefined,{seed:53})
 // Gabled cedar-shake roof over the whole barge
 roofZ(m,[[2.35,4.4],[0,5.65]],-5.6,5.6,{seed:57,colours:[0x6c5742,0x5f4b38,0x77614b]})
 // Sam Fraser's soldered copper stovepipe & hood rising out of the centre ridge
 m.box('plain',0x8c9296,0,4.5,-1.2,.72,.35,.72)
 m.round('plain',0x54585c,0,4.85,-1.2,.14,1.95,.14,10)
 m.round('plain',0x7a8085,0,6.8,-1.2,.26,.14,.05,10) // rain cap
 // Bow mail counter and inward-climbing wooden boarding steps on the starboard (+X) side
 m.box('oak',honey,0,1.48,3.6,2.4,.92,.65,.88)
 for(let i=0;i<4;i++)m.box('oak',0x72553a,3.05-i*.32,.18+i*.32,1.5,.34,.14,1.4,.85)
 // Three warm brass lantern posts along the gunwale for Saturday dances
 for(const z of [-4.5,0,4.5]){
  m.box('oak',0x4c3a2a,1.95,2.2,z,.09,.9,.09)
  m.round('brass',brass,1.95,3.06,z,.11,.06,.11,8)
  m.round('fire',0xffd384,1.95,3.12,z,.08,.2,.08,8)
  m.round('brass',brass,1.95,3.32,z,.13,.08,.04,8)
 }
}

registerProp('crawling-pike',crawlingPike)
registerProp('keystone-bell',keystoneBell)
registerProp('marie-jeanne',marieJeanne)

export default {
 'boom-narrows':crawlingPike,
 'granite-bench':keystoneBell,
 'chanter-reach':marieJeanne
}
