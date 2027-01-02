import {ironBank} from '../../shared/stillPool.js'
// No geometry above the inlet. Sample an upside-down facade through the
// surface normal. Long ripples displace whole lights, short ones sever panes.
import {uniform,vec2,vec3,If,cameraPosition,sin,cos,abs,smoothstep,fract,floor,max,mix,length} from 'three/tsl'

export const reflection=uniform(0)
export function northWindows(colour,relative,normal,foam,time,grain){
 If(reflection.greaterThan(0),()=>{
  const p=relative.xz.add(cameraPosition.xz.sub(vec2(ironBank.x-67,ironBank.z-32))).toVar()
  If(abs(p.x).lessThan(12).and(abs(p.y).lessThan(16)),()=>{
   const s=p.x.sub(p.y.mul(.25)).toVar(),z=p.y.add(p.x.mul(.25)).toVar()
   const roll=sin(s.mul(6).sub(time.mul(1.65)).add(cos(z.mul(2.1).sub(time)))).toVar()
   const crest=sin(s.mul(22).add(z.mul(3),roll.mul(2.1),time.mul(3))).toVar()
   const ripple=normal.x.mul(4.3).add(roll.mul(.12),crest.mul(.076),grain.sub(.5).mul(.26)).toVar()
   const u=z.add(ripple,normal.z.mul(3.1)).div(3.35).add(3.5).toVar()
   const n=floor(u).toVar(),across=fract(u).sub(.5).mul(3.35).toVar(),x=abs(across).toVar()
   const y=s.add(4.3,ripple.mul(1.96),normal.z.mul(3.4)).mul(.32).toVar()
   const roof=abs(u.sub(3.5)).mul(-.32).add(4.95)
   const facing=smoothstep(.015,.13,cameraPosition.y.abs().div(max(.01,length(relative)))).mul(.85)
   const mask=smoothstep(-.35,.45,y).mul(smoothstep(roof,roof.sub(.35),y),smoothstep(3.56,3.41,abs(u.sub(3.5))),reflection,facing).toVar()
   const arch=length(vec2(x,max(0,y.sub(1.81)))).toVar()
   const hole=smoothstep(1.09,.89,arch).mul(smoothstep(.05,.32,y)).toVar()
   const bars=smoothstep(.01,.16,x).mul(smoothstep(.015,.14,abs(y.sub(1.03))),smoothstep(.01,.12,abs(y.sub(1.8)))).toVar()
   const rose=abs(length(vec2(x,y.sub(1.99))).sub(.53))
   const panes=mix(.07,1,bars.mul(smoothstep(.01,.13,rose))).toVar()
   const candle=sin(time.mul(2).add(n.mul(7))).mul(.06).add(.79,cos(n.mul(4)).mul(.21)).toVar()
   const cell=n.mul(17).add(floor(y.add(.72).mul(1.16)).mul(8),across.sign().mul(2)).sin().toVar()
   const glass=mix(vec3(.56,.29,.14),vec3(1,.69,.33),smoothstep(-.8,.9,cell))
   const dark=n.equal(3).and(across.lessThan(0)).and(y.lessThan(1.03)).select(.03,1)
   const open=n.equal(5).select(0,1)
   const broken=crest.mul(.24).add(.76).mul(smoothstep(-.98,-.71,roll))
   const light=hole.mul(panes,2.17,dark,broken).add(smoothstep(1.55,.14,arch).mul(.21)).mul(open,candle,foam.oneMinus()).toVar()
   const wall=smoothstep(3.58,3.36,y).mul(smoothstep(1.68,1.44,x),.048,open)
   const trace=vec3(.014,.021,.028).add(colour.mul(.26),vec3(1,.65,.38).mul(wall),glass.mul(light))
   colour.assign(mix(colour,trace,mask.mul(mix(.54,1,smoothstep(.01,.32,light)))))
  })
 })
}
