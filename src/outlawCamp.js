import {oak} from './portsMason.js'
const {sin,cos}=Math
// A pollarded tree marks the alarm. The rope and the runner meet here.
export function* furnish(b,c,ground){
 const [x,z]=c.bell,h=ground(x,z)
 const wood=(a,d,r)=>b.tube('bark',0x72543b,[a,d],r,8)
 wood([x,h-.18,z],[x+.21,h+3.8,z],t=>.22-.14*t)
 wood([x+.16,h+2.28,z],[x-1.34,h+2.66,z-.12],t=>.11-.065*t)
 wood([x+.2,h+2.9,z],[x+.74,h+3.52,z+.26],.068)
 wood([x-1.16,h+2.6,z-.11],[x-1.62,h+3.15,z],.042)
 wood([x+.12,h+2.43,z],[x+.46,h+2.96,z-.59],.053)
 for(let n=0;n<6;n++)wood([x,h+.31,z],[x+.66*sin(n),h-.05,z+.66*cos(n)],.088)
 b.put('bell',x-.85,h+1.93,z-.09,0,1.55)
 b.cord([[x-.85,h+2,z-.09],[x-.76,h+1.55,z-.07],[x-.78,h+.74,z]],.019,0xe5c996)
 b.box('oak',oak,x-.78,h+.72,z,.17,.063,.063)
 for(let n=0;n<7;n++)b.cord([[x-.07,h+2.18+n*.04,z-.22],[x+.26,h+2.19+n*.04,z-.19],[x+.33,h+2.18+n*.04,z+.09],[x+.11,h+2.16+n*.04,z+.19],[x-.07,h+2.18+n*.04,z-.22]],.021,0xad8b5b)
 yield
 for(const [kind,u,v,w,d,height] of c.objects){
  const y=ground(u,v),a=b.at(u,y,v)
  if(kind==='cover'){
   a.put('crate',0,0,0,Math.PI/2,1.45)
   a.put('sack',.34,.65,0,1.3,.68)
   a.put('crate',-.35,.66,0,Math.PI/2,.68)
  }
  if(kind==='awning'){
   for(const f of [-1,1])for(const k of [-1,1])a.box('oak',oak,f*w*.48,1.03,k*d*.48,.125,2.56,.125)
   a.box('oak',oak,0,2.28,0,w,.16,.17)
   for(const f of [-1,1]){
    a.beam('canvas',0x99432e,[0,2.5,0],[0,1.86,f*(d*.5+.22)],w+.28,.05)
    a.box('oak',oak,0,1.79,f*d*.48,w+.12,.14,.12)
   }
   a.put('barrel',-w*.31,0,0,0,1.27)
   a.put('crate',.48,0,0,1.44,1.13)
   a.lamp(.51,1.81,d*.48,1.04)
  }
  yield
 }
}
