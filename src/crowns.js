// How the trees were photographed from the air: see tools/forest/crowns.mjs.
// Degrees above the ground, half the width of each kind in metres for a tree
// of fifteen, and half the height of its picture from a given angle.
export const crownAngles=[10,34,58,83],crownWidth=[5.2,4.2,5.8,3.3,4.8,4.3,5.7,4.1,4.2,3.6,6.1,3.1,4.1,3.2,6.6,3.3],crownMid=7.95
export const crownHalf=(W,a)=>8.45*Math.cos(a)+W*Math.sin(a)*.98
// How far the top of each kind leans from its foot, in the same metres.
export const crownLean=[-.34,-.59,-.59,.23,2.13,1.24,1.24,.23,1.1,.5,-.7,.1,.25,.6,0,.3]
