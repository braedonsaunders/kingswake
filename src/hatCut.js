// How the hats are cut once they are out of their box. They were blocked for a
// bigger head and a wetter climate: here the brims are taken in and the crowns
// lowered. name: how much of the brim is left, how much of the height.
const cuts={felt:[.6,.84],straw:[.73,.95],tricorne:[.66,.86],topper:[.84,.92,1],tuque:[.8,.74],bonnet:[1,.96,3],peaked:[.82,.9,2],souwester:[.74,.86],kettle:[.78,.86],fur:[.72,.84]}
// The rim is an oval of this size, and what is outside it is brim.
const A=.092,B=.11
export const hatCut=name=>name.startsWith('hat_')&&cuts[name.slice(4)]||null
export function trimHat(p,i,[brim,tall,form]){
 // Round the silk crown on a bowler block. Pull the cloth cap down
 // over the peak, leaving the visor and band in place.
 const h=p[i+1]
 if(form===1&&h>.036){
  const f=Math.min(1,(h-.036)/.087),s=1-.32*f*f*f
  p[i]*=s;p[i+2]*=s;p[i+1]=.036+.063*f
 }else if(form===2&&h>.018){
  const t=Math.min(1,(h-.018)/.038)
  p[i+1]=.018+(h-.018)*.74+t*p[i+2]*.19
  p[i+2]-=t*.012
 }else if(form===3){
  // Flare the gathered cloth into a sun bonnet. The folded edge
  // projects over the eyes and falls to shade the back of the neck.
  const z=p[i+2],t=Math.max(0,Math.hypot(p[i]/A,z/B)-1.07)
  p[i+2]+=t*(z<0?-.14:.034)
  p[i+1]-=t*(.119+z*.59)
 }
 const e=Math.hypot(p[i]/A,p[i+2]/B);if(e>1){const k=(1+(e-1)*brim)/e;p[i]*=k;p[i+2]*=k}
 p[i+1]*=p[i+1]>0?tall:brim
}
