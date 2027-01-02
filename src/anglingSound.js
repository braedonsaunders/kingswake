import {smeltRun} from '../shared/angling.js'
// Listen to the line the lake actually sent. A reel stays with the angler,
// the float and tail are out on the water. A netter hears the same sequence.
export function anglingSound(){
 const rods=new Map()
 return (sound,id,q,f,caught,t)=>{
  let rod=rods.get(id)
  if(!q||!sound?.ear||Math.hypot(q.x-sound.ear.x,q.z-sound.ear.z)>80||!f&&!caught){
   rods.delete(id)
   return
  }
  const phase=f?.phase||'landed',at=f?.at??caught.at
  if(!rod){
   // Walking past a trophy in the book is not a fresh landing.
   if(!f||phase==='lost')return
   rods.set(id,rod={next:0})
   sound.warm('angling')
  }
  const changed=rod.phase!==phase||rod.at!==at
  function play(key,v,water=false,rate=1,delay=0){
   const spot=water&&Number.isFinite(f?.x)?{x:f.x,y:f.ice?.09:0,z:f.z}:{x:q.x,y:q.y+1.23,z:q.z}
   const r=water?88:24
   if(Math.hypot(spot.x-sound.ear.x,spot.z-sound.ear.z)<r)
    sound.emit(key,{at:spot,v:v*(sound.talking?.46:1),r,rate,delay})
  }
  if(changed&&t-at<1.2){
   if(phase==='flight')play('swing',.57)
   if(phase==='wait'||phase==='nibble')play('plop',phase==='wait'?.88:.42,true)
   if(phase==='bite')play('strike',.68)
   if(phase==='fight')play(f.ice?'bubbles':'splash',.76,true,f.id==='smelt'?1.45:1)
   if(phase==='wait'&&smeltRun(f))play('bubbles',.36,true,1.62,.61)
   if(phase==='net')play('catch',.72,true)
   if(phase==='landed'&&rod.phase==='net')play('landed',.61,false,1,Math.max(0,rod.at+.95-t))
   if(phase==='lost')play(f.reason==='snap'?'snap':'plop',.7)
  }
  if(phase==='wait'&&f.tug!=null&&rod.tug!==f.tug&&t-f.tug<.8)play('reel',.42)
  if(phase==='fight'){
   if(!changed&&rod.drag!==f.drag)play('lock',.21,false,1.34)
   // The reel recordings last a full turn. Don't start the next one
   // halfway through, especially when a run pulls the line straight out.
   if(t>=rod.next&&(f.payout||f.reeling)){
    play('reel',f.payout?.51:.38,false,f.payout?1.34:1)
    rod.next=t+(f.payout?.89:1.2)
   }
   if(f.run&&f.turn!==rod.turn&&t-f.turn<1){
    // A dive beneath the ice never slaps the surface.
    play(f.ice?'bubbles':f.great?'slap':'fish',f.great?.67:.55,true,f.great?.84:1)
   }
  }
  Object.assign(rod,{phase,at,drag:f?.drag,tug:f?.tug,turn:f?.turn})
  if(!f)rods.delete(id)
 }
}
