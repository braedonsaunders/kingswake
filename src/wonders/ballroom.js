import {sides,tau,brass,iron} from '../portsMason.js'
import {makeFolk} from '../folk.js'
import {available} from '../../shared/wonders.js'
import {WALTZ_SPAN,waltzRise} from './motion.js'

const {sin,cos,PI}=Math
function pine(b,h,far){
 b.round(far?'plain':'bark',0x614532,0,-2,0,.67,h+2,.12,10)
 for(let j=0;j<10;j++){
  const y=h-10+j*.88,r=(10-j)*.235+.64
  if(far&&j%2)continue
  for(let k=0;k<5;k++){
   const m=b.at(0,y,0,k*tau/5+j*1.82),d=r*(.8+.23*sin(3*j+17*k))
   if(far){m.facets('plain',j%4?0x24442f:0x1e392f,0,.12*sin(k),d*.58,d*.62,2.28,.09,5);continue}
   m.beam('plain',0x49382a,[0,.68,0],[0,.18,d],.11)
   for(let i=0;i<3;i++){
    const z=d*(.36+i*.32),w=d*(.45-i*.075),c=[0x19392e,0x27513a,0x38623d][i]
    m.facets('plain',c,0,-i*.17,z,w,.65+.18*sin(i+j+k),w*.39,6)
   }
  }
 }
}
function chandelier(b,far){
 b.round('plain',iron,0,5,0,.036,2.3)
 b.round('plain',brass,0,3.7,0,.13,2.3,.06)
 for(let i=0;i<12;i++){
  const m=b.at(0,0,0,i*tau/12)
  m.beam('plain',brass,[0,4.22,1.6],[.8,4.22,1.386],.07)
  m.beam('plain',brass,[0,5.71,0],[0,4.23,1.6],.04)
  if(far)continue
  m.tube('brass',brass,[[0,4.03,0],[0,3.8,.6],[0,3.91,1.34],[0,4.22,1.6],[0,4.46,1.6]],.052)
  m.round('brass',brass,0,4.36,1.6,.08,.12,.19)
  m.round('plain',0xffedce,0,4.48,1.6,.064,.31)
  for(let j=0;j<4;j++){
   const z=.52+j*.295,h=3.16+j*.18
   m.round('brass',brass,0,h,z,.013,4.02-h)
   m.facets('plain',0xb7e6e4,0,h-.2,z,.008,.2,.097,5)
   m.facets('plain',0xf3f2d0,0,h,z,.097,.11,.01,5)
  }
 }
 b.round('plain',brass,0,3.52,0,.12,.34,.4)
 b.round('plain',0xfff5c7,0,3.31,0,.02,.22,.14)
}
export function ballroom(m,far,kit){
 m.box('plain',0x563a2b,0,-.64,0,12,1,12)
 if(!far)for(let i=0;i<48;i++){
  m.box('oak',[0xc88a50,0xaf6b3c,0xbc7b43,0xcf975b][i%4],0,.36,-5.875+i*.25,12,.02,.247)
 }
 for(const x of sides)for(const z of sides){
  pine(m.at(x*5.65,0,z*5.65),20+sin(x+z*2),far)
  m.beam('plain',iron,[0,7.24,0],[x*5.65,9,z*5.65],.066)
 }
 chandelier(m,far)
 if(far)return
 const {site:s}=kit,d=s.marks.find(o=>o.doing?.do==='dance')?.doing
 const on=g=>!!d&&available(d,s,g.w)
 const group=kit.moving(b=>{
  for(let i=0;i<12;i++)b.at(0,0,0,i*tau/12).round('plain',0xffd680,0,4.79,1.6,.058,.16,.01)
 },m.x,m.y,m.z,m.a)
 group.children[0].material=kit.palette.wonderwax
 // Each quarter of the chandelier catches the boards below it and
 // lights the faces of the dancers out beyond the centre.
 for(const x of sides)for(const z of sides){
  const [u,y,v]=m.point(x*1.08,3.28,z*1.08)
  kit.lights.push({wonder:true,x:u,y,z:v,power:65,on})
 }
 const folk=makeFolk(kit,['sailor','maid','clerk','goodwife','sailor','maid'].map((as,i)=>({
  id:'waltz-'+i,as,fixed:true,x:m.x,y:m.y+.38,z:m.z,pose:'waltz',role:i%2,when:on
 })))
 for(const q of folk.all)q.group.shotId=false
 kit.turn=env=>{
  const t=env.g.w.time,h=WALTZ_SPAN/2,lift=.055*waltzRise(t)
  group.visible=!!on(env.g)
  for(const [i,{o,group}] of folk.all.entries()){
   // Leave the approach from the south and the middle for the fourth couple.
   // Each pair makes a small turn along its own edge of the floor.
   const edge=(1+(i>>1))*PI/2,a=t*.76+edge,v=t*1.22+edge+PI*(i%2)
   o.a=v+PI;o.role=i%2;o.time=t
   o.x=m.x+sin(edge)*4.35+sin(a)*.67+sin(v)*h
   o.z=m.z+cos(edge)*4.35+cos(a)*.67+cos(v)*h
   o.y=m.y+.38+lift
   group.position.set(o.x,o.y,o.z)
  }
  folk.update(env)
 }
 kit.close=()=>folk.dispose()
}
