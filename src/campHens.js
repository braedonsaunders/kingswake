import * as T from 'three'
import {shop} from './carriages.js'
import {basket,nestX,nestZ} from '../shared/campHens.js'
import {DAY} from '../shared/holds.js'
import {seeded} from '../shared/rules.js'

const scatter={x:nestX-.3,z:3.29}
export function leanTo(root,ground){
 const frame=new T.Group(),straw=0xd49837,cedar=0x773821,edge=0xbc773e,rnd=seeded(371)
 const {box,oval,rod,finish}=shop(frame)
 frame.name='Hen shelter'
 const y=ground(nestX,nestZ)
 frame.position.set(nestX,y,nestZ)
 root.add(frame)
 for(const x of [-.79,.79])for(const z of [-.43,.45]){
  const base=ground(x+nestX,z+nestZ)-y
  rod(cedar,[x,base-.13,z],[x,.79+z*.25,z],.049,.041)
  if(z>0)rod(edge,[x,.64,z],[x*.72,.88,z],.028)
 }
 for(let i=0;i<5;i++)box(i%2?cedar:edge,0,.056+i*.134,-.46,1.64,.128,.049)
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.156
  for(let j=0;j<3;j++)box([0x703420,0xa8532e,0x944827,0xbe6137][Math.floor(rnd()*4)],x,.69+j*.13,-.4+j*.4+rnd()*.04,.154,.057,.54,-.31)
 }
 box(cedar,0,.88,.49,1.85,.086,.086)
 // Split boards and a basket under the overhang, above the scratching floor.
 box(edge,.445,.422,.26,.72,.055,.56)
 for(const x of [.13,.77])rod(cedar,[x,-.08,.51],[x,.41,.51],.035)
 oval(0x9f6126,.44,.487,.31,.32,.06,.232)
 for(let i=0;i<55;i++){
  const a=i*2.4,b=a+.4+rnd()*.62,h=.51+rnd()*.056
  rod(i%2?straw:0xf1c766,[.44+.31*Math.cos(a),h,.31+.237*Math.sin(a)],[.44+.31*Math.cos(b),h+.018,.31+.239*Math.sin(b)],.009,.006,5)
 }
 finish()
 const eggs=[]
 for(let i=0;i<6;i++){
  const egg=new T.Group(),m=shop(egg)
  m.oval([0xffe9b7,0xfff6d4,0xefbc86][i%3],0,0,0,.061,.082,.061)
  m.finish()
  egg.position.set(.44+(i%3-1)*.147,.609,.25+(i%2)*.017+Math.floor(i/3)*.132)
  egg.rotation.z=rnd()-.5;egg.rotation.x=rnd()-.5
  frame.add(egg);eggs.push(egg)
 }
 const grain=new T.Group(),k=shop(grain)
 for(let i=0;i<45;i++){
  const x=rnd()-.8,z=.78+rnd()*.19
  k.box(0xffcb52,x,ground(x+nestX,z+nestZ)-y+.018,z,.031,.023,.045,rnd())
 }
 k.finish();frame.add(grain)
 frame.updateWorldMatrix(true,true)
 return {
  update(s,t){
   const n=basket(s,t).eggs
   for(let i=0;i<6;i++)eggs[i].visible=i<n
   grain.visible=s.fed>t+DAY-18
   return grain.visible?scatter:null
  },
  dispose(){frame.traverse(o=>o.geometry?.dispose())}
 }
}
