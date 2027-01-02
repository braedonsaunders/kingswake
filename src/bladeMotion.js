// The same four beats for the camera rig and the full skeleton. Each key
// is a palm position and a vector along the haft. In the hand view the last
// three values are the wrist angles instead, so the edge can roll past us.
// Hold, gather, meet, follow. The foot is planted before the edge arrives.
const body={
 top:[[-.36,1.55,-.47,.89,-.23,-.78],[-.18,1.796,-.14,.17,.65,.78],[-.105,1.63,-.84,.12,-.39,-1],[.04,.84,-.51,.19,-.8,-.62]],
 left:[[-.44,1.08,-.44,.86,.42,-.57],[.385,1.494,-.18,.88,.31,.43],[.145,1.17,-.896,-.24,.21,-1],[-.65,1.07,-.28,-.94,-.31,.1]],
 right:[[.18,1.07,-.45,-.255,.56,-.55],[-.58,1.52,-.014,-.85,.34,.42],[-.233,1.42,-.89,.31,-.14,-1],[.22,.99,-.39,.85,-.54,-.27]],
 low:[[-.29,.87,-.5,.74,.68,-.66],[-.47,1.03,-.16,.32,.15,-.91],[-.015,1.06,-.91,.02,.14,-1],[-.2,1.17,-.7,.15,.16,-.97]]
}
// Both hands need to reach the shaft above the head and below the knee.
const hammer=[body.top[0],[-.018,1.655,-.25,.08,.93,.36],[-.04,1.37,-.51,.03,-.04,-1],[-.035,.96,-.385,.1,-.72,-.72]]
const eye={
 top:[[1.96,1.24,-5.73,-.37,-.11,1.37],[2.02,2.05,-4.71,.54,-.56,.19],[1.55,1.26,-7.21,-1.86,-.05,.16],[-.38,-2.67,-5.87,-2.27,.26,.43]],
 left:[[-1.77,-1.36,-5.82,-.55,.11,-.63],[-2.52,.13,-5.15,-.22,.72,1.24],[-3.17,-1.24,-7.45,-1.34,-.36,1.43],[3.1,-1.65,-5.21,-1.02,-.66,-1.25]],
 right:[[1.8,-1.2,-5.51,-.45,-.16,.68],[2.92,-.06,-5.24,-.22,-.84,-1.18],[3.06,.17,-7.42,-1.64,.37,-1.32],[-2.36,-2.02,-5.7,-1.06,.74,1.15]],
 low:[[1.48,-2.15,-5.44,-1.12,.01,1.24],[2.13,-1.98,-4.12,-1.44,.21,.34],[.31,-.9,-8.78,-1.47,.035,.19],[.97,-1.54,-6.43,-1.36,.14,.38]]
}
// Grip keys for a bind, the impact and the exit. The hand on the blade
// stays on the forte for the short thrust through a gap. During a beat
// the point goes under the opponent's steel before the forearm rolls up.
const actions={
 reply:[
  [[-.32,1.3,-.5,.64,.41,-.65],[-.22,1.56,-.83,.37,-.24,-1],[.34,1.13,-.39,.88,-.28,-.54]],
  [[2.85,-.62,-5.64,-.82,.1,1.06],[2.3,.51,-7.3,-1.8,.38,1.47],[-2.44,-1.64,-5.87,-.93,.3,.75]]],
 master:[
  [[.14,1.17,-.52,-.58,.64,-.52],[.09,1.27,-.88,-.24,.28,-1],[-.45,1.67,-.47,-.77,.61,-.42]],
  [[-2.32,-1.2,-5.52,-.55,-.26,-1.09],[-1.9,-1.76,-7.4,-1.08,-.26,-1.4],[2.64,1.39,-5.24,.09,-.36,-1.17]]],
 knockback:[
  [[-.43,1.44,-.13,-.86,.32,.42],[-.34,1,-.67,-.72,.49,-.49],[-.53,1.24,-.35,-.93,.33,.29]],
  [[2.33,.29,-4.91,.17,-.31,-1.26],[3.98,-1.39,-6.16,-.66,.17,-.81],[2.79,-1.13,-5.41,-.28,.06,-.86]]],
 disarm:[
  [[-.34,.9,-.45,.58,.21,-.81],[-.08,1.19,-.75,.41,.39,-.86],[-.53,1.7,-.28,-.83,.52,-.13]],
  [[2.23,-2.19,-4.54,-1.21,.32,1.65],[1.56,-1,-6.24,-.68,.05,.84],[3.19,1.61,-4.93,.18,-.89,-1.29]]],
 gap:[
  [[-.33,1.34,-.23,.73,-.17,-.76],[-.18,1.24,-.64,.19,.26,-1],[-.36,1.08,-.42,.45,.21,-.96]],
  [[2.77,-1.55,-4.48,-1.5,-.55,.34],[1.46,-1.53,-7.62,-1.24,-.14,.34],[2.33,-1.7,-5,-1.25,-.47,.34]]],
 down:[
  [[-.23,1.72,-.42,.91,-.29,-.14],[.2,1.12,-.71,.58,-.52,-.71],[-.4,.72,-.4,-.69,-.74,-.22]],
  [[2.34,.92,-5.36,-.21,.14,1.15],[-1.49,-1.73,-6.15,-1.94,.12,.56],[1.52,-3.08,-4.99,-2.11,.26,-.95]]]
}
export function curve(t,a,b){
 const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
const mix=(a,b,t)=>a+t*(b-a)
export const lead=z=>z==='left'?-1:z==='right'?1:0
// A feint brings the point inside the opposing blade while changing line.
// Go through the centre instead of teleporting a wrist across the body.
export function linePose(out,first,z,pass,swap=1,from,reply=false,master=false,finish,guard=false,maul=false){
 const forms=first?eye:body,keys=maul&&z==='top'?hammer:forms[z],old=maul&&from==='top'?hammer:forms[from]||keys
 const action=actions[master?'master':reply?'reply':finish]?.[first?1:0]
 const u=curve(pass,0,.5),v=curve(pass,.5,1),arc=Math.sin(Math.PI*u),side=lead(z)
 const cross=4*swap*(1-swap)*(1-u)
 for(let i=0;i<6;i++){
  if(guard){out[i]=mix(old[0][i],keys[0][i],swap);continue}
  const gather=action?action[0][i]:mix(old[1][i],keys[1][i],swap)
  out[i]=mix(mix(gather,action?action[1][i]:keys[2][i],u),action?action[2][i]:keys[3][i],v)
 }
 // The point trails a circular cut, then overtakes the elbow.
 if(!action){
  out[0]+=arc*side*(first?1.14:-.093)
  out[1]+=arc*(z==='top'?(first?.55:.16):side*(first?.47:.085))
  out[2]-=arc*(z==='low'?.025:first?.87:.166)
  if(first)out[5]-=side*.42*arc
  else if(side)out[3]-=side*.34*arc
 }
 out[1]+=cross*(first?.72:.15)
 out[2]-=cross*(first?1.12:.18)
 if(finish==='disarm')out[1]-=(first?1.26:.31)*Math.sin(Math.PI*v)
 return out
}
