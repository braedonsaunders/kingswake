// The same four beats for the camera rig and the full skeleton. Each key
// is a palm position and a vector along the haft. In the hand view the last
// three values are the wrist angles instead, so the edge can roll past us.
// Hold, gather, meet, follow. The foot is planted before the edge arrives.
const body={
 top:[[-.17,1.68,-.44,.89,.23,-.28],[-.23,1.86,-.07,.19,.79,.6],[-.06,1.39,-.78,0,-.02,-1],[.04,.84,-.51,.19,-.8,-.62]],
 left:[[.12,1.36,-.47,.57,.84,-.12],[.21,1.52,-.26,.96,.46,.23],[-.04,1.32,-.875,.015,.08,-1],[-.65,1.07,-.28,-.94,-.31,.1]],
 right:[[-.45,1.31,-.36,-.41,.88,-.22],[-.59,1.56,-.13,-.9,.47,.22],[-.11,1.4,-.79,.03,.05,-1],[.22,.99,-.39,.85,-.54,-.27]],
 low:[[-.21,.98,-.52,.74,.12,-.66],[-.47,1.03,-.16,.32,.15,-.91],[-.07,1.21,-.87,.045,.14,-1],[-.2,1.17,-.7,.15,.16,-.97]]
}
// Both hands need to reach the shaft above the head and below the knee.
const hammer=[body.top[0],[-.04,1.7,-.29,.08,.93,.36],[-.04,1.37,-.51,.03,-.04,-1],[-.035,.96,-.385,.1,-.72,-.72]]
const eye={
 top:[[1.96,1.24,-5.73,-.37,-.11,1.37],[2.02,2.05,-4.71,.54,-.56,.19],[.28,-.29,-7.21,-1.54,-.05,.07],[-.38,-2.67,-5.87,-2.27,.26,.43]],
 left:[[-1.77,-1.36,-5.82,-.55,.11,-.63],[-2.52,.13,-5.15,-.22,.72,1.24],[.23,-.73,-7.45,-1.45,-.06,-.03],[3.1,-1.65,-5.21,-1.02,-.66,-1.25]],
 right:[[1.8,-1.2,-5.51,-.45,-.16,.68],[2.92,-.06,-5.24,-.22,-.84,-1.18],[.18,-.78,-7.42,-1.43,.04,0],[-2.36,-2.02,-5.7,-1.06,.74,1.15]],
 low:[[1.48,-2.15,-5.44,-1.12,.01,1.24],[2.13,-1.98,-4.12,-1.44,.21,.34],[.31,-.9,-8.78,-1.47,.035,.19],[.97,-1.54,-6.43,-1.36,.14,.38]]
}
const end={
 knockback:[[.06,1.42,-.87,.8,.56,-.34],[.22,-.51,-8.26,-.57,-.14,1.2]],
 disarm:[[-.54,1.69,-.38,-.83,.52,-.13],[2.6,1.19,-4.7,.25,-.87,-.86]],
 gap:[[-.01,1.49,-.87,.04,-.03,-1],[.05,-.26,-8.87,-1.52,.06,.15]],
 down:[[.11,.65,-.48,.62,-.74,-.38],[-1.53,-2.91,-5.27,-2.41,.18,.99]]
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
 const u=curve(pass,0,.53),v=curve(pass,.5,1)
 const cross=4*swap*(1-swap)*(1-u)
 for(let i=0;i<6;i++){
  const rest=mix(old[0][i],keys[0][i],swap)
  if(guard){out[i]=rest;continue}
  const wind=mix(old[1][i],keys[1][i],swap)
  const draw=master?rest:reply?mix(rest,wind,.24):wind
  const meet=master||reply?forms.low[2][i]:keys[2][i]
  const last=end[finish]?.[first?1:0][i]??keys[3][i]
  out[i]=mix(mix(draw,meet,u),last,v)
 }
 out[1]+=cross*(first?.72:.15)
 out[2]-=cross*(first?1.12:.18)
 if(master){out[0]+=(first?-1.05:.16)*Math.sin(Math.PI*pass);out[1]+=(first?.86:.16)*Math.sin(Math.PI*pass)}
 if(finish==='disarm')out[1]-=(first?1.26:.31)*Math.sin(Math.PI*v)
 return out
}
