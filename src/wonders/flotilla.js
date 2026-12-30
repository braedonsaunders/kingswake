import {oval} from './goose.js'
import {sides,brass,iron} from '../portsMason.js'

const oak=0x8d5336,cream=0xffe6bb,green=0x21605d,red=0xb04830
export function raft(m,far){
 for(let i=0;i<9;i++)m.beam('plain',oak,[i*.52-2.08,.024,-3.1],[i*.52-2.08,.024,3.1],.5,.52)
 for(let i=0;i<18;i++)m.box('plain',i%2?0xc7925e:0xbb8055,0,.25,i*.33-2.81,4.8,.15,.321)
 for(const f of sides){
  m.box('plain',green,f*2.18,.36,-.54,.15,2.86,.15)
  m.beam('plain',green,[0,3.84,-.54],[f*2.63,3,-.54],.16,3.59)
  for(let i=0;i<9;i++){
   const z=-2.16+i*.407
   m.beam('plain',i%2?cream:red,[0,3.95,z],[f*2.63,3.11,z],.115,.41)
   if(!far)m.box('plain',i%2?cream:red,f*2.59,2.81,z,.11,.32,.41)
  }
 }
 m.box('plain',green,0,.39,-1.45,3.96,2.38,.28)
 m.box('plain',oak,0,.43,.22,3.1,.77,.62)
 m.box('plain',cream,0,1.2,.22,3.32,.1,.76)
 if(far)return
 m.beam('plain',green,[-.1,1.397,.26],[-.181,1.397,.59],.008)
 for(let i=0;i<9;i++)for(const f of sides){
  const x=-.11-.008*i,z=.3+i*.031
  m.beam('plain',green,[x,1.398,z],[x+f*.048,1.398,z-.027],.012)
 }
 for(let i=0;i<5;i++){
  const y=.5+i*.43
  m.box('plain',oak,0,y,-1.29,3.96,.05,.56)
  for(let j=0;j<29;j++){
   const c=[0x7e2f21,0xbc7326,0x415765,green,0x522f2c][(i*7+j*13+j*i)%5],x=(j-14)*.13
   m.box('plain',c,x,y+.05,-1.17,.122,.32+.05*Math.sin(i+j*2),.29)
   m.box('plain',brass,x,y+.21,-1.018,.098,.046,.017)
  }
 }
 for(const f of sides){
  m.box('plain',red,f*.187,1.3,.31,.37,.08,.46)
  m.box('plain',cream,f*.187,1.38,.31,.355,.014,.439)
  for(let i=0;i<9;i++)m.box('plain',0x7d654e,f*.187,1.395,.15+i*.04,.2+.064*Math.sin(i+f),.002,.005)
 }
}
export function sleeper(m,far,kit){
 const ribs=[[-2.4,.42,.65],[-1.35,.84,.48],[.5,.92,.44],[1.65,.61,.59],[2.62,.02,.79]]
 for(const f of sides)for(let i=1;i<ribs.length;i++){
  const [z,w,h]=ribs[i-1],[Z,W,H]=ribs[i]
  const lip=[f*w,h,z],end=[f*W,H,Z]
  const points=[[f*w*.62,-.27,z],lip,end,[f*W*.62,-.27,Z]]
  m.face('plain',green,...points)
  m.face('plain',oak,...points.reverse())
  m.beam('plain',cream,lip,end,.082)
  if(!far)m.beam('plain',red,[f*w*.96,h-.097,z],[f*W*.96,H-.097,Z],.054)
 }
 m.box('plain',green,0,-.29,-2.4,.88,.97,.06)
 m.box('plain',oak,0,.16,0,.94,.085,3.66)
 for(const z of [-1.6,-.68,.86])m.box('plain',oak,0,.29,z,z< -1?1.23:1.47,.103,.35)
 oval(m,0x435061,0,.538,.39,.298,.207,.58)
 oval(m,0x8a5e40,0,.54,1.075,.194,.176,.21)
 for(const f of sides){
  oval(m,0x35465b,f*.135,.532,-.335,.15,.145,.52)
  oval(m,iron,f*.14,.54,-.86,.113,.184,.175)
  if(!far){
   m.beam('plain',0x304052,[f*.23,.61,.77],[f*.29,.53,.26],.166)
   m.beam('plain',0x435061,[f*.29,.53,.26],[f*.06,.72,.39],.143)
   oval(m,0xd79165,f*.057,.744,.39,.065,.065,.112)
   if(f>0)m.box('plain',brass,0,.725,.61,.033,.024,.033)
   m.beam('plain',0x9f6945,[f*.49,.54,-1.55],[f*.46,.69,1.66],.068)
  }
 }
 oval(m,0xd79165,0,.61,1.013,.177,.15,.18)
 m.round('plain',red,0,.695,1,.192,.042,.186)
 m.round('plain',0xd6ad60,0,.689,1,.31,.044)
 m.round('plain',0xb99351,0,.731,1,.185,.123,.14)
 if(far)return
 const rope=kit.moving(b=>b.beam('plain',0xd9ba83,[0,.78,2.62],[0,.39,4],.043),m.x,m.y,m.z,m.a)
 kit.turn=({g})=>{rope.visible=!!kit.site.drift(g.w.time,g.w).towed}
}
