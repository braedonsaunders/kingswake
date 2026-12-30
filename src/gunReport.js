// The recording carries the body of the shot. A short burst at the lock
// sounds even on the first shot, while the recording is still decoding.
// Both feed the existing room and cave reverbs. The distant return over
// the lake also feeds the valley, just as another shooter's report does.
const voices={
 musket:[2100,105,.043,.21,.29],
 pistol:[4100,235,.015,.083,.16],
 scatter:[1700,92,.034,.19,.34],
 repeater:[3250,195,.018,.107,.22],
 rifle:[3700,145,.021,.145,.32]
}
const powder=new WeakMap()
export function report(g,k){
 const {ctx,fx,air,outdoors}=g.sound||{}
 if(!fx||ctx?.state!=='running')return
 let noise=powder.get(ctx)
 if(!noise){
  noise=ctx.createBuffer(1,ctx.sampleRate*.6,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  powder.set(ctx,noise)
 }
 const [crack,weight,bite,boom,v]=voices[k],now=ctx.currentTime
 function burst(hz,length,level,delay,tail=false){
  const source=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain(),t=now+delay
  source.buffer=noise
  tone.type='bandpass';tone.Q.value=tail?.59:.83
  tone.frequency.setValueAtTime(hz,t)
  tone.frequency.exponentialRampToValueAtTime(hz*.45,t+length)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level,t+(tail?.016:.002))
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  source.connect(tone).connect(gain).connect(fx)
  if(tail&&air)gain.connect(air)
  source.onended=()=>{source.disconnect();tone.disconnect();gain.disconnect()}
  source.start(t,Math.random()*.2,length)
 }
 burst(crack,bite,v,0)
 burst(weight,boom,2.7*v,.004)
 if(!outdoors)return
 const q=g.walker,open=q&&(q.deck||q.boat||g.shore?.water?.(q.x,q.z))
 burst(open?760:1180,open?.38:.22,v*(open?.52:.34),open?.19:.074,true)
}
