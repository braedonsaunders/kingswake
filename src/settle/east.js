import {sides,iron} from '../portsMason.js'
import {log,peeled,grey} from '../backwoods.js'
// One-off landmarks for Region D villages, built on Mason so static geometry merges cleanly.
const {sin,cos,PI}=Math

// Cedar Slip: half-planked 38-ft steamboat hull (Lady of Tarn) on cribbing + brass whistle on smithy roof.
function cedarSlip(kit){
 const {b,ground}=kit,y0=ground(0,-2),m=b.at(0,y0,-2,.08)
 // Heavy cedar cribbing blocks under the keel
 for(const z of [-4.6,-2.3,0,2.3,4.6]){
  for(const k of [0,1,2]){
   const w=k%2?2.1:.4,d=k%2?.4:1.9
   m.box('oak',grey[k%3],0,.18+k*.26,z,w,.24,d)
  }
 }
 // Keel, stempost and transom
 m.box('oak',0x7a5634,0,.95,0,.28,.34,11.2)
 m.beam('oak',0x7a5634,[0,.95,5.5],[0,3.1,6.2],.26,.28)
 m.box('oak',0x8a643f,0,1.9,-5.5,2.6,1.7,.18)
 // Steam-bent white oak ribs (13 frames along the hull, tapered fore and aft)
 for(let i=-6;i<=6;i++){
  const z=i*.84,t=1-(i/6.8)**2,half=maxHalf(t)
  for(const s of sides){
   m.beam('oak',peeled[1],[0,1.02,z],[s*half*.68,1.35,z],.09,.12)
   m.beam('oak',peeled[1],[s*half*.68,1.35,z],[s*half,2.65,z],.09,.12)
  }
  // Lower garboard planking already laid on both sides; upper strakes left open to show ribs
  if(i<6){
   const z2=(i+1)*.84,t2=1-((i+1)/6.8)**2,h2=maxHalf(t2)
   for(const s of sides){
    m.beam('oak',0x9b7449,[s*half*.42,1.16,z],[s*h2*.42,1.16,z2],.07,.24)
    m.beam('oak',0x8e6840,[s*half*.76,1.56,z],[s*h2*.76,1.56,z2],.07,.24)
   }
  }
 }
 // Crooked brass steam-whistle pipe rising off Kerr's smithy roof
 const sy=ground(-15,6),sm=b.at(-15,sy,6,.45)
 sm.round('plain',iron,1.8,3.6,-.8,.06,2.1,.06,8)
 sm.round('plain',0xc49a3a,1.8,5.7,-.8,.11,.52,.11,10)
 sm.round('plain',0xd8b150,1.8,6.25,-.8,.15,.08,.15,10)
}
const maxHalf=t=>.55+1.35*Math.sqrt(Math.max(0,t))

// Claybank: 20-ft cast-iron dinner-bell tripod + painted cedar cheese-press frame on the green.
function claybank(kit){
 const {b,ground}=kit,y0=ground(0,4),m=b.at(0,y0,4,0)
 // Three tall peeled cedar legs meeting at 6.1 m apex
 for(let i=0;i<3;i++){
  const a=i*2*PI/3+.3
  log(m,[2.2*sin(a),-.2,2.2*cos(a)],[.15*sin(a),6.1,.15*cos(a)],.12,{tint:peeled[i%3]})
  const a2=((i+1)%3)*2*PI/3+.3
  log(m,[1.45*sin(a),2.1,1.45*cos(a)],[1.45*sin(a2),2.1,1.45*cos(a2)],.06,{tint:grey[1]})
 }
 // Cast-iron yoke and big bell hung under the apex
 m.box('plain',iron,0,5.85,0,.9,.12,.14)
 m.round('plain',0x2b2d30,0,5.15,0,.38,.52,.22,12)
 m.round('plain',0x42454a,0,4.88,0,.44,.08,.44,12)
 // Pull rope running down to a cleat on the south leg
 m.beam('canvas',0xc4b08b,[.35,5.75,0],[1.75,1.2,1.1],.025,.025)
 // Painted red cedar cheese-press frame beside the tripod
 const pm=b.at(-3.8,ground(-3.8,2.2),2.2,.15)
 for(const s of sides)pm.box('oak',0x8c3b2b,s*.95,1.1,0,.18,2.2,.18)
 pm.box('oak',0x8c3b2b,0,2.15,0,2.25,.2,.22)
 pm.box('oak',0x7a5b3b,0,.78,0,1.9,.12,.7)
 pm.round('plain',iron,0,1.55,0,.06,1.15,.06,8)
 pm.round('lime',0xe8d59a,0,.96,0,.38,.28,.38,12)
}

// Boomhead: towering timber sorting-chute gantry + 12-ft chalked Scale & Jam Board over cookhouse.
function boomhead(kit){
 const {b,ground}=kit,y0=ground(0,4),m=b.at(0,y0,4,0)
 // Timber sorting-chute gantry with cross-beam and hanging iron chain block
 for(const s of sides){
  log(m,[s*2.6,-.2,0],[s*2.35,5.4,0],.16,{tint:peeled[0]})
  log(m,[s*3.4,-.2,1.3],[s*2.35,4.2,0],.11,{tint:peeled[2]})
  log(m,[s*3.4,-.2,-1.3],[s*2.35,4.2,0],.11,{tint:peeled[2]})
 }
 log(m,[-3.1,5.3,0],[3.1,5.3,0],.17,{tint:peeled[1]})
 // Inclined timber skidway beneath the gantry
 for(const s of sides)log(m,[s*.85,.35,-3.6],[s*.85,1.15,3.2],.12,{tint:grey[0]})
 for(let i=-3;i<=3;i++)m.box('oak',grey[1],0,.75+i*.11,i*.95,2.1,.1,.26)
 // Iron chain hoist hanging from the center beam
 m.round('plain',iron,0,4.5,0,.05,1.5,.05,6)
 m.round('plain',iron,0,3.65,0,.22,.28,.14,8)
 // Giant 12-ft chalked Scale & Jam Board mounted above the cookhouse front gable
 const cy=ground(0,-12),cm=b.at(0,cy,-12,0)
 cm.box('oak',0x2a2420,0,4.35,3.95,3.65,1.15,.12)
 cm.box('oak',0x7a5b3b,0,4.96,3.96,3.8,.1,.16)
 cm.box('oak',0x7a5b3b,0,3.74,3.96,3.8,.1,.16)
 // Chalked tally strips across the board
 for(const row of [4.62,4.35,4.08])cm.box('lime',0xe9e4d4,0,row,4.02,3.1,.05,.02)
}

export const eastCustom={
 'cedar-slip':cedarSlip,
 'claybank':claybank,
 'boomhead':boomhead
}
export default eastCustom
