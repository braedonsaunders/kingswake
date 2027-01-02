// The lake's own clock, as near as it can be told from here. News of it comes
// ten times a second and never quite evenly: a tunnel or a bad night at an inn
// can hold one back for half a second and then hand over three at once. What
// moves on the water is drawn by this clock, not by when the news came in.
const seconds=()=>performance.now()/1000
export function makeLine(){
 let ahead=null,soft=0,heard=-1,at=0,still=false,held=0,asked=0,late=0,transit=Infinity,shown=null,seen=0,paused=false
 return {
  // The minimum round trip excludes most frame and server stalls. Delay
  // already accounted for by lag() is jitter above this floor.
  echo(sent){
   const rtt=performance.now()-sent
   if(rtt>=0)transit=Math.min(transit,rtt/2000)
  },
  hear(time){
   const now=seconds(),s=time-now
   // The same hour twice in a row is an answer sent between two turns of the
   // lake. Only when it goes on is the lake itself standing still.
   if(time===heard){
    at=now
    if(now-held<.4)return
    still=true
   }else{still=false;held=now}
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
  // And what time it is out there now. The frame writes this into w.time, so
  // nobody adds lag() to w.time again. It never runs backwards: when the news
  // disagrees it goes a little slower or faster until it is right, or the
  // whole lake would jerk with every message.
  now(frame=seconds(),reading=false){
   // Behind a menu the lake may have stopped for everybody. While
   // snapshots are stationary, hold the displayed clock there too.
   // Do this before the frame can spend time the server never ran.
   if(reading&&ahead!=null&&frame-held>=.1){
    seen=frame
    paused=true; ahead=soft=heard-frame
    return shown=Math.max(shown??heard,heard+this.transit)
   }
   if(paused){
    paused=false;seen=frame
    return shown=Math.max(shown,heard+this.transit)
   }
   const goal=heard+this.lag(1.6,frame)+(still||!Number.isFinite(transit)?0:Math.min(.125,transit))
   if(ahead==null)return heard
   const dt=Math.max(0,frame-seen)
   // After loading or a broken line even the last confirmed tick can
   // be seconds ahead. Each second costs twenty to catch up at 1.049.
   if(shown==null||Math.abs(goal-shown)>4||heard-shown-dt>.4){shown=goal;seen=frame;return shown}
   seen=Math.max(seen,frame)
   // A cold frame can last longer than several server ticks. Never
   // replay that entire stall on the next frame if the lake advanced
   // less. Otherwise the guard clock can run ahead for many seconds.
   if(dt>.2&&goal>heard+.1+this.transit){
    ahead=soft=heard-at
    return shown=Math.max(shown,heard+this.transit+Math.min(.1,Math.max(0,frame-at)))
   }
   const rate=1+(goal-shown-dt)*1.5
   // A shorter trip for the next packet must not speed up every
   // ripple. Still let a paused or disconnected lake come to rest.
   const low=still||this.silent>1.6?0:.951
   return shown+=dt*Math.min(1.049,Math.max(low,rate))
  },
  // Input windows must wait for the lake even if the animation runs ahead.
  get confirmed(){return heard},
  get transit(){return Number.isFinite(transit)?Math.min(.125,transit):0},
  get late(){return late},
  get silent(){return ahead==null?0:seconds()-at}
 }
}
