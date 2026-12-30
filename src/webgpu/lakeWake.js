import {positionGeometry,smoothstep,mix,uniform} from 'three/tsl'

const {sin,cos,abs,min,max}=Math

// A rising face hitting the stem forces water up over the planks.
// Measure the closing speed along the actual course, so running with
// the same wave gives a much smaller splash than meeting it head on.
export function bowStrike(wave,x,z,yaw,speed,length,t){
 if(!wave||abs(speed)<.32)return 0
 const dx=sin(yaw),dz=-cos(yaw),stem=length*.44
 x+=dx*stem;z+=dz*stem
 const h=wave(x,z,t),ahead=wave(x+dx*speed*.18,z+dz*speed*.18,t+.18)
 return min(1,max(0,(ahead-h-.064)*3.1))*min(1,abs(speed)*.32)
}

// The tide mark stays on the timber as she rolls. A breaking wave
// darkens the foredeck for longer than the spray hangs in the air.
export function wetBoards(m,spray,half){
 const base=m.kw||{},p=positionGeometry
 const wet=spray?uniform(0).onFrameUpdate(()=>spray.wet):null
 const grain=p.z.mul(4.6).add(p.x.mul(3.3)).sin().mul(.032)
 const crest=wet?wet.mul(smoothstep(-.24,.69,p.z.div(-half).add(grain))):
  smoothstep(.06,.36,p.y.add(grain,p.z.mul(1.3).sin().mul(.037))).oneMinus()
 const band=base.tide?crest.mul(base.tide):crest
 m.kw={...base,key:(base.key||'wood')+(wet?' spray':' waterline'),
  colour:q=>(base.colour?.(q)??q.colour).mul(band.mul(-.38).add(1)),
  rough:q=>mix(base.rough?.(q)??q.rough,.23,band)}
 return m
}
