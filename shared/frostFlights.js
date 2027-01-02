import {dayOfYear} from './season.js'

// Height and turns are shared by the hunter, the glass and the field book.
const {sin,cos,PI,atan2,max,min,hypot}=Math
export const skyKinds={
 owl:{name:'Great horned owl',n:[1,1],shy:12,note:'Two tufts above a brass stare. Flies the edge of a clearing at night, very low when the hares come out.'},
 raven:{name:'Common raven',n:[1,1],shy:16,note:'A wedge of tail, a roll on one wing. It works the high road in the short days.'},
 peregrine:{name:'Peregrine falcon',n:[1,1],shy:14,note:'Dark cheeks, barred waistcoat. Above the cliff at noon she hangs for an instant and folds like a shut knife.'},
 canadaGoose:{name:'Canada goose',n:[7,7],shy:10,note:'Count the two arms of the wedge. When the lead bird turns south, put hay under cover. The shallows will freeze soon.'}
}
export function skySites(out,i,j,roll){
 let owls,road,cliff
 for(const h of out){
  if(h.local||h.fishing)continue
  if(!owls&&h.open&&h.kind==='hare')owls=h
  if(!road&&h.open&&h.site==='trail')road=h
  if(!cliff&&h.open&&h.site==='ridge')cliff=h
 }
 function add(a,kind,seed){
  out.push({x:a.x,z:a.z,kind,seed,id:i+'.'+j+'.'+kind,sky:true,n:skyKinds[kind].n[0]})
 }
 const r=roll(i,j,42112)
 if(owls&&r<.56)add(owls,'owl',r)
 if(road&&r>.51)add(road,'raven',r)
 if(cliff&&r<.43)add(cliff,'peregrine',r)
 // Each skein has a single southbound pass, with the leader 3 m ahead.
 add({x:(i+.2+.6*r)*560,z:(j+.5)*560},'canadaGoose',roll(i,j,42721))
}
const south=(t,h)=>((t+h.seed*164)%164+164)%164-82
export function onWing(h,w,night,edge,t){
 const day=dayOfYear(w)
 if(h.kind==='canadaGoose')return day>=111&&day<129&&(!night||edge)&&Math.abs(south(w.time,h))<26
 if(h.kind==='owl')return night||edge&&(day<40||day>105)
 if(h.kind==='raven')return !night&&(day<50||day>97||edge)
 return t>250&&t<970&&day>=44&&day<124
}
export function flightLine(chart,h,k,time){
 const t=time+h.seed*310
 if(h.kind==='canadaGoose'){
  const row=Math.ceil(k/2),a=south(time,h),dz=14*a-3*row
  const x=h.x+(k%2?1:-1)*row*3+5*sin(a*.15),z=h.z+dz
  const y=max(0,chart.height(h.x,h.z+14*a))+24+.2*row+1.4*sin(.24*a)+.115*sin(t*6+k)
  return {x,y,z,yaw:atan2(.75*cos(.15*a),-14),phase:'fly',speed:14,beat:.92,appear:min(1,max(0,(26-Math.abs(a))*.25))}
 }
 const hawk=h.kind==='peregrine',owl=h.kind==='owl',r=hawk?64:owl?22:38
 const freq=hawk?.24:owl?.25:.215,angle=t*freq
 const x=h.x+r*sin(angle),z=h.z+r*.65*cos(angle)
 const dx=r*freq*cos(angle),dz=-r*.65*freq*sin(angle)
 const stoop=hawk?(.5+.5*cos(angle))**9:0
 const height=hawk?47-36*stoop:owl?7+2.2*sin(angle*2):17+6*cos(angle)
 const y=max(0,chart.height(x,z))+height
 return {x,y,z,phase:'fly',speed:hypot(dx,dz),yaw:atan2(dx,-dz),
  beat:(owl?.53:.88)*min(1,max(.04,.57+sin(t*1.3)))*(1-stoop),
  pitch:hawk?1.46*sin(angle)*stoop*2:.09*cos(angle*2),bank:(owl?.21:.37)+.14*sin(angle),tuck:stoop}
}
