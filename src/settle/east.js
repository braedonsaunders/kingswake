import {sides,iron,brass} from '../portsMason.js'
import {log,peeled,grey} from '../backwoods.js'
import {registerProp} from './index.js'
// One-off landmarks for Region D villages, built on Mason so static geometry merges cleanly.
const {sin,cos,PI}=Math
const maxHalf=t=>.55+1.35*Math.sqrt(Math.max(0,t))

// Cedar Slip: half-planked 38-ft steamboat hull (Lady of Tarn) on cribbing + brass whistle on smithy roof.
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
    m.beam('oak',0x9b7449,[s*half*.42,.98,rz],[s*h2*.42,.98,rz2],.07,.24)
    m.beam('oak',0x8e6840,[s*half*.76,1.38,rz],[s*h2*.76,1.38,rz2],.07,.24)
   }
  }
 }
 // Brass steam-whistle pipe rising through Kerr's smithy roof
 const sy=ground(-15,6),sm=b.at(-15,sy,6,.45)
 sm.round('plain',iron,1.6,3.2,-.6,.065,2.1,.065,8)
 sm.round('brass',brass,1.6,5.3,-.6,.12,.58,.12,10)
 sm.round('brass',0xd8b150,1.6,5.88,-.6,.16,.1,.14,10)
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

export const eastCustom={
 'cedar-slip':cedarSlip,
 'claybank':claybank,
 'boomhead':boomhead
}
export default eastCustom
