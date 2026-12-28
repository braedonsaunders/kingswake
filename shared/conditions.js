import {chilled} from './armour.js'
import {shelter} from './combat.js'
// What can be the matter with somebody, and for how long.
export const ILLS={
 // A cut runs for twenty seconds a level, unless somebody ties it up.
 bleeding:{name:'Bleeding',most:3,fades:.05,floor:10,hurt:n=>.5+.35*n,says:'You are bleeding  ·  A dressing stops it at once',over:'The bleeding has stopped'},
 poison:{name:'Poisoned',most:100,fades:.9,floor:15,hurt:n=>.35+.006*n,says:'You are poisoned  ·  A charcoal draught clears it, and it wears off by itself',over:'The poison has worn off'}
}
// Everything that is the matter, worst first, for the screen: name, how long it
// will last without help, and what helps.
export function matter(p){
 const o=[]
 for(const k in p.ills||{})if(ILLS[k])o.push({key:k,name:ILLS[k].name,left:p.ills[k]/ILLS[k].fades,help:k==='bleeding'?'A dressing stops it':'A charcoal draught clears it'})
 if(chilled(p))o.push({key:'cold',name:'Cold',left:null,help:'A fire, a roof or warmer clothes'})
 return o
}
// By a fire that burns, under a roof, or in a town.
export const warmAt=(w,p)=>{
 const q=p.travel;if(!q)return true
 if(q.swim)return false
 if(q.room||p.district||shelter(w.province,q))return true
 return w.province.builds.some(b=>b.done&&b.kind==='camp'&&Math.hypot(b.x-q.x,b.z-q.z)<7)
}
