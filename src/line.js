// The lake's own clock, as near as it can be told from here. News of it comes
// ten times a second and never quite evenly: a tunnel or a bad night at an inn
// can hold one back for half a second and then hand over three at once. What
// moves on the water is drawn by this clock, not by when the news came in.
const seconds=()=>performance.now()/1000
export function makeLine(){
 let ahead=null,soft=0,heard=-1,at=0,still=false,asked=0,late=0,transit=Infinity
 return {
  // The minimum round trip excludes most frame and server stalls. Delay
  // already accounted for by lag() is jitter above this floor.
  echo(sent){
   const rtt=performance.now()-sent
   if(rtt>=0)transit=Math.min(transit,rtt/2000)
  },
  hear(time){
   const now=seconds(),s=time-now
   still=time===heard
   // The quickest message is the truest. Then forget it slowly, in case the
   // clocks themselves are drifting.
   if(ahead==null||still||Math.abs(s-ahead)>3){ahead=soft=s}
   else{late=Math.max(late*.985,ahead-s);ahead=s>ahead?s:ahead+(s-ahead)*.012}
   heard=time;at=now
  },
  // How long ago the last news was true, in seconds.
  lag(limit=1.6,now=seconds()){
   if(ahead==null||still)return 0
   const dt=Math.min(.1,Math.max(0,now-asked));asked=Math.max(asked,now)
   soft+=(ahead-soft)*(1-Math.exp(-dt*3))
   const n=now+soft-heard
   return n<0?0:n<limit?n:limit
  },
  // And what time it is out there now. Anything that walks, turns or flies goes
  // by this one, or it goes ten times a second.
  now(at){return heard+this.lag(1.6,at)+(still||!Number.isFinite(transit)?0:Math.min(.125,transit))},
  get late(){return late},
  get silent(){return ahead==null?0:seconds()-at}
 }
}
