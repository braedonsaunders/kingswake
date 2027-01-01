import {daylightSpan,sinceDawn,seasonAt} from './season.js'
import {bearingIce} from './ice.js'

export const haul={name:'The Last Haul',gift:'lifeline',work:true,elder:true,x:-30331,z:13942,r:26,
 phases:['The loose end','The ice pegs','Bring them home'],hint:'Watch the floats. Pay out when they stand up. Haul when they lie flat.'}
export const lineEnd={x:haul.x,z:haul.z+4}
export const pegs=[-1,1].map(side=>({x:haul.x+side*6,z:haul.z+7}))
export const turns=9
export const netter={id:'netter',name:'Sivven',people:'vesk',as:'deckhand',seed:579,role:'netter',voice:'vesk-f3',
 saved:true,friend:true,armed:false,walk:false,yield:false,size:1.09,offset:0}
export const netWords={
 first:'Three went under. I can still feel them pulling.',
 hands:'One more than I had. Take the loose end by the red wool.',
 floats:'Give them line when the corks stand up. Pull when they lie flat.',
 peg:'Walk the slack round the peg with the red cloth. I’ll hold.',
 fear:'That’s his hand. Let go. Oh, don’t let go.',
 home:'One. Two. Three. You can come in now.'
}
export function haulSeason(chart,w,working){
 const {ice,cold}=seasonAt(w),t=sinceDawn(w.time,daylightSpan(cold))
 return ice>.87&&(working||t>2250||t<32)&&bearingIce(chart,haul.x,haul.z)&&
  pegs.every(p=>bearingIce(chart,p.x,p.z))
}
export const pegSide=s=>(s.turn+1)%2
export function haulTask(s,q,t){
 if(!s||s.home||!s.hands?.includes(q.id))return
 const beat=t-s.pull,late=s.turn>=6
 if(!s.paid)return {at:lineEnd,op:'pay',ready:beat>=-1.9&&beat<=.43,
  label:beat< -1.9?'Watch the corks':beat<=.43?'Pay out':'Stand clear'}
 if(s.turn>=3&&!s.hitched)return {at:pegs[pegSide(s)],op:'hitch',ready:true,label:'Hitch at the red peg'}
 if(beat<.65)return {at:lineEnd,op:'wait',label:'Wait for slack'}
 return {at:lineEnd,op:'pull',ready:!late||beat<=8.5,label:'Haul'}
}
