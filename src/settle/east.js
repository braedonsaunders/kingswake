import {sides,iron,brass} from '../portsMason.js'
import {log,peeled,grey} from '../backwoods.js'
import {registerProp} from './registry.js'
// One-off landmarks for Region D villages, built on Mason so static geometry merges cleanly.
const {sin,cos,PI}=Math
const maxHalf=t=>.55+1.35*Math.sqrt(Math.max(0,t))

// Cedar Slip: half-planked 38-ft sailing boat hull (Lady of Tarn) on cribbing + bronze bell on smithy roof.
function cedarSlip(kit,pr){
 const {b,ground}=kit,x=pr?.x??0,z=pr?.z??-2,a=pr?.a??.08
 const y0=ground(x,z),m=b.at(x,y0,z,a)
 // Heavy cedar cribbing blocks under the keel (bottom sunk 15 cm for slope seating)
 for(const cz of [-4.6,-2.3,0,2.3,4.6]){
  for(const k of [0,1,2]){
   const w=k%2?2.1:.42,d=k%2?.42:1.9
   m.box('oak',grey[k%3],0,-.15+k*.24,cz,w,.24,d)
  }
 }
 // Mairi's iron pigs and the purchase that rolls the Lady on her pads.
 const basket=m.at(2.34,.05,-1)
 basket.box('oak',grey[0],0,0,0,.84,.12,1.47)
 for(const e of sides){
  basket.box('oak',peeled[1],e*.39,.12,0,.07,.45,1.5)
  basket.box('plain',iron,0,.09,e*.68,.87,.48,.084)
  m.beam('oak',peeled[0],[e*.46,.44,-3],[e*1.52,.98,-3],.18,.54)
 }
 for(let i=0;i<4;i++)basket.box('plain',iron,0,.12,(i-1.5)*.31,.67,.53,.24)
 m.facets('oak',grey[1],4.26,-.18,.8,.54,1.32,.39,12)
 for(let i=0;i<8;i++)m.facets('hemp',peeled[1],4.26,.42+i*.07,.8,.53,.059,.52,14)
 m.box('oak',peeled[0],4.26,1.13,.8,1.64,.093,.085)
 const build=frame=>{
  const m=frame.at(0,-.57,0)
  m.facets('oak',grey[0],0,.58,.8,.18,6.7,.098,10)
  m.facets('brass',brass,0,7.24,.8,.141,.32,.15,8)
  for(const e of sides)m.beam('hemp',grey[1],[0,6.9,.8],[0,1.17,4.86*e],.037)
  // Keel, stempost and transom seated squarely on the cribbing
  m.box('oak',0x7a5634,0,.57,0,.28,.34,11.2)
  m.beam('oak',0x7a5634,[0,.68,5.4],[0,2.85,6.1],.26,.28)
  m.box('oak',0x8a643f,0,.9,-5.5,2.6,1.65,.18)
  // Steam-bent white oak ribs (13 frames along the hull, tapered fore and aft)
  for(let i=-6;i<=6;i++){
   const rz=i*.84,t=1-(i/6.8)**2,half=maxHalf(t)
   for(const s of sides){
    m.beam('oak',peeled[1],[0,.82,rz],[s*half*.68,1.15,rz],.09,.12)
    m.beam('oak',peeled[1],[s*half*.68,1.15,rz],[s*half,2.45,rz],.09,.12)
   }
   // Lower garboard planking laid on both sides; upper strakes left open to show ribs
   if(i<6){
    const rz2=(i+1)*.84,t2=1-((i+1)/6.8)**2,h2=maxHalf(t2)
    for(const s of sides){
     m.beam('oak',0x664228,[s*half,2.41,rz],[s*h2,2.41,rz2],.14,.15)
     m.beam('brass',brass,[s*half,2.49,rz],[s*h2,2.49,rz2],.035)
     m.beam('oak',0x9b7449,[s*half*.42,.98,rz],[s*h2*.42,.98,rz2],.07,.24)
     m.beam('oak',0x8e6840,[s*half*.76,1.38,rz],[s*h2*.76,1.38,rz2],.07,.24)
    }
   }
  }
 }
 if(kit.moving){
  const boat=kit.moving(build,x,y0+.57,z,a)
  boat.rotation.order='YXZ'
  const prev=kit.turn
  const line=kit.moving(b=>b.beam('hemp',peeled[0],[0,0,0],[0,1,0],.052),x,y0,z,a)
  line.rotation.order='YXZ'
  let roll=0
  kit.turn=env=>{
   prev?.(env)
   const work=env.g.p?.jobs?.open?.['sunday.pads']
   roll+=((work?.s>=3&&work.s<=4?-.47:0)-roll)*.11
   boat.rotation.z=roll
   const dx=-6.74*sin(roll)-4.26,dy=6.74*cos(roll)-.28
   line.scale.y=Math.hypot(dx,dy)
   line.rotation.z=Math.atan2(-dx,dy)
   line.position.set(x+4.26*cos(a)+.8*sin(a),y0+.85,z-4.26*sin(a)+.8*cos(a))
  }
 }else build(m.at(0,.57,0))
 // Kerr calls the shipwrights with a cast bell under an ash yoke.
 const sm=b.at(-15,ground(-15,6),6,.45)
 for(const s of sides){
  sm.box('oak',grey[0],1.6+s*.49,3.2,-.6,.13,2.65,.16)
  sm.beam('oak',grey[1],[1.6+s*.49,5.32,-.6],[1.6+s*.18,5.88,-.6],.08)
 }
 sm.box('oak',grey[1],1.6,5.82,-.6,1.36,.17,.22)
 for(const [y,r,h,t] of [[5.12,.38,.09,.35],[5.21,.35,.12,.25],[5.33,.25,.32,.19],[5.65,.19,.17,.08]])
  sm.round('brass',brass,1.6,y,-.6,r,h,t,14)
 sm.round('plain',iron,1.6,4.98,-.6,.08,.14,.07,8)
 sm.cord([[1.6,5,-.6],[1.68,4.45,-.57],[2.09,3.37,-.56]],.021)
}

// Claybank: 20-ft cast-iron dinner-bell tripod + painted cedar cheese-press frame on the green.
function claybank(kit,pr){
 const {b,ground}=kit,x=pr?.x??0,z=pr?.z??4,a=pr?.a??0
 const y0=ground(x,z),m=b.at(x,y0,z,a)
 // Three tall peeled cedar legs meeting at 6.1 m apex
 for(let i=0;i<3;i++){
  const ang=i*2*PI/3+.3,ang2=((i+1)%3)*2*PI/3+.3
  log(m,[2.2*sin(ang),-.25,2.2*cos(ang)],[.15*sin(ang),6.1,.15*cos(ang)],.12,{tint:peeled[i%3]})
  log(m,[1.45*sin(ang),2.1,1.45*cos(ang)],[1.45*sin(ang2),2.1,1.45*cos(ang2)],.06,{tint:grey[1]})
 }
 // Cast-iron yoke, big dinner bell and hanging clapper under the apex
 m.box('plain',iron,0,5.75,0,.9,.14,.14)
 m.round('plain',0x2b2d30,0,5.08,0,.4,.56,.2,12)
 m.round('plain',0x42454a,0,4.96,0,.46,.12,.4,12)
 m.round('brass',brass,0,4.82,0,.07,.22,.07,8)
 // Pull rope running down to a cleat on the south leg
 m.beam('canvas',0xc4b08b,[.35,5.68,0],[1.75,1.2,1.1],.025,.025)
 // Painted red cedar cheese-press frame beside the tripod
 const pm=b.at(-3.8,ground(-3.8,2.2),2.2,.15)
 for(const s of sides)pm.box('oak',0x8c3b2b,s*.95,-.1,0,.18,2.2,.18)
 pm.box('oak',0x8c3b2b,0,2.0,0,2.25,.22,.22)
 pm.box('oak',0x7a5b3b,0,.72,0,1.9,.12,.72)
 pm.round('lime',0xe8d59a,0,.84,0,.38,.32,.38,12)
 pm.round('plain',iron,0,1.16,0,.06,1.15,.06,8)
}

// Boomhead: towering timber sorting-chute gantry + 12-ft chalked Scale & Jam Board on cookhouse gable.
function boomhead(kit,pr){
 const {b,ground}=kit,x=pr?.x??0,z=pr?.z??4,a=pr?.a??0
 const y0=ground(x,z),m=b.at(x,y0,z,a)
 // Timber sorting-chute gantry with cross-beam and hanging iron chain block
 for(const s of sides){
  log(m,[s*2.6,-.25,0],[s*2.35,5.4,0],.16,{tint:peeled[0]})
  log(m,[s*3.4,-.25,1.3],[s*2.35,4.2,0],.11,{tint:peeled[2]})
  log(m,[s*3.4,-.25,-1.3],[s*2.35,4.2,0],.11,{tint:peeled[2]})
 }
 log(m,[-3.1,5.3,0],[3.1,5.3,0],.17,{tint:peeled[1]})
 // Inclined timber skidway resting solidly beneath the gantry
 for(const s of sides)log(m,[s*.85,.08,-3.6],[s*.85,.88,3.2],.12,{tint:grey[0]})
 for(let i=-3;i<=3;i++)m.box('oak',grey[1],0,.42+i*.11,i*.95,2.1,.12,.26)
 // Iron chain hoist hanging from the center beam
 m.round('plain',iron,0,3.72,0,.05,1.56,.05,6)
 m.round('plain',iron,0,3.42,0,.22,.32,.15,8)
 // Giant 12-ft chalked Scale & Jam Board mounted flush on cookhouse front gable (d=6 -> front wall z=+3.0)
 const cy=ground(0,-12),cm=b.at(0,cy,-12,0)
 cm.box('oak',0x26211d,0,3.05,3.08,3.65,1.15,.1)
 cm.box('oak',0x7a5b3b,0,4.2,3.1,3.8,.1,.14)
 cm.box('oak',0x7a5b3b,0,2.95,3.1,3.8,.1,.14)
 for(const row of [3.88,3.6,3.32])cm.box('lime',0xe9e4d4,0,row,3.14,3.1,.05,.02)
}

registerProp('cedar-slip-hull',cedarSlip)
registerProp('claybank-bell',claybank)
registerProp('boomhead-gantry',boomhead)

const eastCustom={
 'cedar-slip':cedarSlip,
 'claybank':claybank,
 'boomhead':boomhead
}
export default eastCustom
