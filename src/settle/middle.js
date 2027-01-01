// One-off landmarks for Region C villages: Cinder Switch's tilted locomotive boiler
// and semaphore mast, Harrow Cove's giant pine-stump bandstand, and Pinebar Point's
// upturned Mary Bell schooner roof. All static geometry is merged through Mason (b).
import {tau,brass,iron} from '../portsMason.js'
import {boulder,log,shingles,grey} from '../backwoods.js'
import {hash} from '../timbers.js'
import {registerProp} from './registry.js'
import './southStops.js'
const {sin,cos,PI}=Math

// Tilted cast-iron locomotive boiler half-buried in cinders with cabbages in its smokebox.
function cinderBoiler(b,x,y,z,a=0){
 const m=b.at(x,y,z,a),rust=0x4a352c,dark=0x2d2928,band=0x3a322e
 // Cinder mound & wooden cribbing wedges holding the boiler at a slant.
 for(let i=0;i<7;i++){
  const u=-2.1+i*.7,w=.9+.2*hash(i,1)
  boulder(m,u,-.04,.2*(hash(i,2)-.5),w,.48,1.5,{seed:i+4,fine:1,moss:.05,tint:0x363230})
 }
 for(const u of [-1.4,1.2])log(m,[u,.16,-1.05],[u,.34,1.05],.14,{tint:grey[1],sides:6})
 // Main horizontal boiler drum tilted slightly upward toward the open smokebox.
 const q=m.at(0,1.05,0,0)
 q.tube('plain',dark,[[-2.2,-.14,0],[2.1,.28,0]],.88,14)
 // Riveted iron bands & steam dome on top.
 for(const u of [-1.6,-.5,.6,1.65]){
  const dy=-.14+(u+2.2)/4.3*.42
  q.tube('plain',band,[[u-.06,dy,0],[u+.06,dy+.01,0]],.92,14)
 }
 q.round('plain',rust,-.45,.86,0,.38,.52,.36,12)
 q.round('brass',brass,-.45,1.38,0,.22,.16,.14,10)
 // Squat iron smokestack stub.
 q.tube('plain',dark,[[1.55,.85,0],[1.65,1.72,0]],.22,10)
 q.round('plain',rust,1.65,1.70,0,.28,.12,.26,10)
 // Open smokebox lip filled with dark soil and five bright Brunswick cabbages.
 q.tube('plain',0x3d2e22,[[1.96,.27,0],[2.24,.29,0]],.76,12)
 const cab=[0x587c45,0x678c4e,0x4c703c]
 for(let i=0;i<5;i++){
  const ang=i*tau/5+.3,r=.3
  q.tube('plain',cab[i%3],[[2.18,.29+r*sin(ang),r*cos(ang)],[2.42,.29+r*sin(ang),r*cos(ang)]],t=>.18*sin(PI*(.15+.7*t)),8)
 }
 // Firebox door frame on the back end (box y is sill/bottom).
 q.box('plain',rust,-2.28,-.82,0,.24,1.35,1.1)
 q.box('plain',iron,-2.42,-.52,0,.06,.7,.62)
}

// 9-metre red-painted railway semaphore mast with twin signal arms, ladder and lamp head.
function cinderSemaphore(b,x,y,z,a=0){
 const m=b.at(x,y,z,a),red=0x9a3529,white=0xe3dac6,wood=0x634d39
 // Heavy timber crib base sunk slightly into ground so it never floats on slope.
 m.box('oak',wood,0,-.06,0,1.6,.5,1.6)
 m.box('oak',0x4e3c2d,0,.44,0,1.1,.14,1.1)
 // Tapered whitewashed signal post.
 m.tube('oak',white,[[0,.5,0],[0,8.8,0]],t=>.18*(1-t*.38),8)
 m.round('plain',iron,0,8.8,0,.18,.22,.05,8)
 // Iron maintenance ladder climbing the back face.
 for(const s of [-.2,.2])m.tube('plain',iron,[[s,.52,-.24],[s,8.1,-.24]],.025,6)
 for(let r=0;r<19;r++)m.box('plain',iron,0,.85+r*.39,-.24,.42,.03,.03)
 // Upper red home blade (horizontal / stop) and lower distant blade (angled clear).
 const top=m.at(0,7.9,.14,0)
 top.box('plain',iron,0,-.15,0,.3,.3,.14)
 top.box('oak',red,.95,-.17,.04,1.85,.34,.05)
 top.box('oak',white,1.42,-.17,.05,.22,.34,.06)
 top.box('plain',0xc93b2b,-.24,-.11,.06,.22,.22,.05)
 const low=m.at(0,6.6,.14,0)
 low.box('plain',iron,0,-.13,0,.26,.26,.14)
 const arm=low.at(.15,0,.04,0)
 arm.beam('oak',0xd2a43c,[0,0,0],[1.45,-.58,0],.28,.05)
 // Pull rods and counterweights at foot of mast.
 m.tube('plain',iron,[[.16,.58,.16],[.16,7.9,.16]],.018,5)
 m.box('plain',iron,.34,.58,.16,.28,.36,.22)
 // Signal lantern housing at top.
 m.box('plain',iron,-.26,8.02,.08,.34,.46,.34)
 m.box('plain',0xf2c96b,-.26,8.13,.26,.2,.24,.03)
}

// 5-metre white-pine stump roofed into Harrow Cove's bandstand, pulpit and auction deck.
function harrowStumpBandstand(b,x,y,z,a=0){
 const m=b.at(x,y,z,a),bark=0x5a4636,heart=0xa68356,cedar=0x7c654c,roof=[0x6d5b49,0x7a6855,0x5f4e3f]
 // Massive flared stump trunk & eight buttress roots gripping the earth.
 m.tube('oak',bark,[[0,-.3,0],[0,1.15,0]],t=>2.65-t*.38,14)
 m.round('oak',heart,0,1.12,0,2.28,.12,2.28,14)
 for(let i=0;i<8;i++){
  const ang=i*tau/8+.2,r1=2.05,r2=3.35+.35*hash(i,3)
  log(m,[r1*sin(ang),.88,r1*cos(ang)],[r2*sin(ang),-.12,r2*cos(ang)],.36,{tint:bark,sides:7})
 }
 // Levelled plank deck over the stump top.
 for(let i=-5;i<=5;i++)m.box('oak',cedar,i*.42,1.24,0,.39,.08,4.2)
 // Five solid timber steps climbing the front (+Z) side from ground to deck.
 for(let s=0;s<5;s++)m.box('oak',cedar,0,s*.24,3.15-s*.3,1.55,.26,.36)
 // Six peeled-spruce roof posts & cedar railings (leaving front entry open).
 const posts=[]
 for(let i=0;i<6;i++){
  const ang=i*tau/6+PI/6,px=2.15*sin(ang),pz=2.15*cos(ang)
  posts.push([px,pz])
  log(m,[px,1.28,pz],[px,4.25,pz],.11,{tint:grey[i%4],sides:7})
 }
 for(let i=0;i<6;i++){
  if(i===5)continue // front stair opening
  const p=posts[i],q=posts[(i+1)%6]
  log(m,[p[0],2.25,p[1]],[q[0],2.25,q[1]],.06,{tint:cedar,sides:6})
  log(m,[p[0],1.78,p[1]],[q[0],1.78,q[1]],.045,{tint:cedar,sides:6})
  for(let k=1;k<=3;k++){
   const t=k/4,bx=p[0]+(q[0]-p[0])*t,bz=p[1]+(q[1]-p[1])*t
   m.box('oak',cedar,bx,1.32,bz,.06,.92,.06)
  }
 }
 // Hexagonal shingled bandstand roof & central finial.
 for(let i=0;i<6;i++){
  const p=posts[i],q=posts[(i+1)%6]
  const px=p[0]*1.22,pz=p[1]*1.22,qx=q[0]*1.22,qz=q[1]*1.22
  log(m,[p[0],4.22,p[1]],[q[0],4.22,q[1]],.09,{tint:grey[1],sides:6})
  log(m,[px,4.15,pz],[0,5.75,0],.08,{tint:grey[2],sides:6})
  shingles(m,[px,4.2,pz],[qx,4.2,qz],[.05*px,5.75,.05*pz],[.05*qx,5.75,.05*qz],{seed:i+11,colours:roof})
 }
 m.round('brass',brass,0,5.74,0,.11,.28,.02,8)
}

// 14-metre lake schooner hull (the Mary Bell) flipped keel-up atop Pinebar Point's icehouse walls.
function pinebarSchoonerHull(b,x,y,z,a=0){
 const m=b.at(x,y,z,a),hull=0x4c585d,trim=0x8d4436,keel=0x3a2f26
 // A loose staging across the upturned keel. The long climb runs
 // outside the eaves so the icehouse door and the old log stay clear.
 for(let i=0;i<22;i++){
  const v=(i+.5)/22
  m.box('oak',grey[i%3],3.85,5.46-4.2*v,.8+11.2*v,1.42,.14,.51)
 }
 for(const x of [3.24,4.46]){
  m.beam('oak',keel,[x,5.36,.8],[x,1.16,12],.16,.24)
  for(let i=0;i<4;i++){
   const z=.8+i*2.8,h=5.6-i*1.05
   m.box('oak',keel,x,-.32,z,.14,h+1.2,.14)
   if(i)m.beam('hemp',0xc7a378,[x,h+1.85,z-2.8],[x,h+.8,z],.047)
  }
 }
 for(let i=0;i<6;i++)m.box('oak',grey[i%3],2.2,5.44,(i-2.5)*.266,4.7,.16,.26)
 m.box('oak',keel,3.85,0,0,1.36,5.44,.24)
 m.box('canvas',0x38588a,.06,5.61,0,.24,.03,1.46)
 // Inverted schooner hull arching above the icehouse roof eaves (y = 2.85..5.15).
 const N=12,L=13.6
 for(let i=0;i<N;i++){
  const t0=i/N,t1=(i+1)/N,z0=(t0-.5)*L,z1=(t1-.5)*L
  // Bow tapers sharp at +Z, transom fuller at -Z.
  const w0=3.1*sin(PI*Math.pow(t0,.82)),w1=3.1*sin(PI*Math.pow(t1,.82))
  const h0=1.9*sin(PI*Math.pow(t0,.78))+.4,h1=1.9*sin(PI*Math.pow(t1,.78))+.4
  for(const s of [-1,1]){
   // Lower and upper strake panels forming a curved upturned hull.
   const p0=[s*w0,2.85,z0],p1=[s*w1,2.85,z1]
   const m0=[s*w0*.68,2.85+h0*.68,z0],m1=[s*w1*.68,2.85+h1*.68,z1]
   const k0=[0,2.85+h0,z0],k1=[0,2.85+h1,z1]
   if(s>0){
    m.face('oak',i%2?hull:0x434f54,p0,p1,m1,m0)
    m.face('oak',i%2?trim:0x7e3c30,m0,m1,k1,k0)
   }else{
    m.face('oak',i%2?hull:0x434f54,p1,p0,m0,m1)
    m.face('oak',i%2?trim:0x7e3c30,m1,m0,k0,k1)
   }
  }
 }
 // Raised oak keel spine running bow to stern along the ridge.
 m.box('oak',keel,0,5.08,0,.22,.32,L*.86)
 // Sternpost & brass fog-horn bolted at the +Z gable overlooking the jetty.
 log(m,[0,2.85,L*.46],[0,5.3,L*.42],.14,{tint:keel,sides:7})
 m.tube('brass',brass,[[0,4.55,L*.46],[0,4.7,L*.46+.85]],t=>.04+t*.14,10)
 // Timber skids sticking out beneath the eaves from when they rolled her ashore in '91.
 for(const u of [-2.4,2.4])log(m,[u,2.78,-L*.48],[u,2.78,L*.48],.14,{tint:grey[2],sides:7})
}

const models={
 'cinder-boiler':cinderBoiler,
 'cinder-semaphore':cinderSemaphore,
 'harrow-stump-bandstand':harrowStumpBandstand,
 'pinebar-schooner-hull':pinebarSchoonerHull
}

// Register one-off landmarks with Kit's custom prop table.
for(const [name,fn] of Object.entries(models)){
 registerProp(name,(kit,pr)=>{
  const y=name==='pinebar-schooner-hull'?kit.site._ground(pr.x,pr.z):pr.y??kit.ground(pr.x,pr.z)
  fn(kit.b,pr.x,y,pr.z,pr.a||0)
 })
}

export default models
