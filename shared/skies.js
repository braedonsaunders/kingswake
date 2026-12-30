import {fogAt,fogPower,bank} from './fog.js'
const {cos,sin,floor,max,min,exp}=Math
const ramp=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const DAY=2400
export const nightOf=time=>floor(time/DAY)

// What the sky is doing. Everything here comes out of the clock and a place, so
// everybody on the lake is looking at the same one.
export function frontAt(time,x,z){
 const cycle=time*.0064-.00018*x-.000076*z
 return {cycle,front:(-cos(cycle)-.741)*4+.16*sin(time*.028+.00034*z)}
}
export function weatherAt(time,x,z){
 const {front}=frontAt(time,x,z)
 return {storm:ramp(front,.04,.87),rain:ramp(front,.41,1.1)}
}
// The lights are out two nights in three. The first night anybody has here is one of them.
export function auroraPower(time){
 const s=time%DAY,n=nightOf(time)%3
 return (n===2?0:n?.72:1)*ramp(s,1530,1680)*(1-ramp(s,2230,2340))
}
export const meteorPower=time=>{const s=time%DAY;return nightOf(time)%3===0?0:ramp(s,1520,1600)*(1-ramp(s,2260,2340))}
// A bow stands opposite the sun, in rain that has somewhere to be.
export function bowPower(time,x,z,sunY,rain=weatherAt(time,x,z).rain){
 const light=ramp(sunY,.03,.12)*(1-ramp(sunY,.5,.64))
 if(!light)return 0
 // The edges of the local bank can catch low sun. Fog elsewhere on
 // the lake, or a front that has yet to shed a drop, cannot.
 const mist=fogAt(time,x,z).inside
 const wet=max(ramp(rain,0,.18),.6*ramp(mist,.05,.23))
 return light*wet*(1-ramp(rain,.53,1))*(1-ramp(mist,.3,.8))
}

// Some things on this lake cannot be sailed to. You have to be out there.
export const skies={
 wall:{name:'The White Wall',note:'Fog, coming down the lake from the west at the pace of a good boat, with the light along the top of it. It has an edge. You could put your hand in it.',hint:'Fairly early. Look west.'},
 inside:{name:'The Middle of It',note:'You can hear your own boat, and somebody’s dog, and nothing at all in between. Everyone who has worked on this lake has a story that starts here.',hint:'What the wall is made of.'},
 lantern:{name:'Somebody Else’s Lantern',note:'A big old side-wheel boat, in the fog, a lot nearer than she should have been. She went across your bow without hurrying. When you got to where she had been, the water was flat.',hint:'Keep a slow bell in the fog, and look ahead.'},
 burning:{name:'A Boat on Fire',note:'Off the Goose Islands, at night. You put the helm over and went to help, the way anybody would. There was nobody there to help. There is a small lamp on the point there, and it was dark.',hint:'Something on the water, a long way out, after dark.'},
 november:{name:'The November Boat',note:'The lamp was lit, and she went by the islands with every lantern burning, and gave them one long whistle. Somebody at the rail waved. You waved back.',hint:'Someone ought to light the lamp on the Goose Islands.'},
 aurora:{name:'The Northern Lights',note:'Green, mostly, then a colour there is not really a word for. They make no noise. People will tell you they do.',hint:'After dark. Look north, and wait.'},
 meteors:{name:'Falling Stars',note:'Three, before you thought of anything to wish for.',hint:'On some nights you only have to look up.'},
 bow:{name:'Rainbow',note:'It came down on that little island again. It always does.',hint:'Sun behind you, rain in front of you.'},
 thunder:{name:'Twenty Minutes’ Warning',note:'Flat calm to that. It is a shallow lake, and it stands up all at once. The old hands had their sails in before you had noticed it was dark.',hint:'Stay out when you should have gone in.'},
 moon:{name:'The Moon Road',note:'It runs straight from the moon to your own boat, whoever you are and wherever you are standing. Everyone on the lake has one.',hint:'A low moon, and water.'},
 sundown:{name:'Sundown, from the West Arm',note:'Six minutes in which nobody on the dock said anything.',hint:'The West Arm, at the end of a good day. Face the obvious way.'},
 first:{name:'First Light',note:'The loons were up already. The whole lake was pink, and there was one fishing boat on it, and it was yours.',hint:'Get up earlier than you wanted to.'}
}
export const skyIds=Object.keys(skies)
export const glassAt=5

// The weather glass knows what is coming to a place in the next quarter of a day.
export function forecast(time,x,z,span=620){
 const out=[],now=weatherAt(time,x,z)
 let was=now.storm>.5,fog=null
 for(let t=10;t<=span;t+=10){
  const w=weatherAt(time+t,x,z).storm>.5
  if(w!==was){out.push({in:t,what:w?'storm':'clear'});was=w}
  if(fog===null&&fogPower(time+t)>.3){
   const along=((time+t)*bank.speed)%bank.every,n=Math.round((x-along)/bank.every),c=n*bank.every+along
   if(x>c-bank.deep/2&&x<c+bank.deep/2){fog=t;out.push({in:t,what:'fog'})}
  }
 }
 const s=(time%DAY)
 if(auroraPower(time+span/2)>.4&&s<1530&&s>900)out.push({in:1600-s,what:'lights'})
 return {now:now.storm>.5?'storm':'clear',next:out.sort((a,b)=>a.in-b.in).slice(0,3)}
}
