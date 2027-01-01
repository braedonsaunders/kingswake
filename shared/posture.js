import {peoples} from './peoples.js'
// The eyes, clearance and shooting line follow the same three stances.
const crouchAt=.23,proneAt=.81
export const posture=q=>q&&!q.row&&!q.swim&&!q.rung&&(q.posture===1||q.posture===2)?q.posture:0
export const stature=q=>[1.72,1.18,.51][posture(q)]
export function eyes(q,look=q?.look){
 const h=peoples[look?.people]?.height
 return [1.67,1.09,.41][posture(q)]*(h?h*(1+.07*(look.body?.tall||0)):1)
}
export const footPace=q=>[4.8,2.45,1.08][posture(q)]
export function gesture(press,age,held){
 if(age>=proneAt)return 2
 if(age>=crouchAt)return press===1?2:1
 if(!held)return press?0:'dodge'
}
