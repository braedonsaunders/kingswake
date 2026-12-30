import {doors,spin,wonderHeight} from '../../shared/wonders.js'
import {from} from '../../shared/plan.js'
import {sides,iron,tau} from '../portsMason.js'

const white=0xffe7ad
function lantern(b,x,y,z){
 b.round('plain',iron,x,y-.27,z,.175,.08)
 b.round('plain',iron,x,y+.18,z,.22,.14,.065)
 for(const f of sides)b.box('plain',iron,x+f*.15,y-.2,z,.02,.4,.024)
}

// A single batch of illuminated glass per landmark. The few lamps that
// throw light on other things borrow from the same pool as the villages.
export function lamps(kit){
 const {site:s}=kit,list=[]
 for(const pr of s.settle.props||[]){
  if(!pr.custom)continue
  const m=kit.b.at(pr.x,pr.custom==='drowned-roof'?-s.y:wonderHeight(s,pr),pr.z,pr.a||0)
  const cast=(x,y,z,power,colour)=>{
   const [u,v,w]=m.point(x,y,z),lamp={x:u,y:v,z:w,power,colour,on:g=>1-(g.day??1)}
   kit.lights.push(lamp)
   return lamp
  }
  let glass,tick,rgb=[4.2,1.8,.44]
  switch(pr.custom){
  case 'doors':{
   const lamp=cast(0,0,0,8)
   glass=b=>b.box('plain',white,0,0,0,1.14,.055,.52)
   tick=(group,t)=>{
    const o=doors[((Math.floor((t+1800)/2400)+22)*7)%doors.length],p=from(pr,o.x,o.z),y=wonderHeight(s,p)
    group.position.set(p.x,y+.068,p.z)
    group.rotation.y=m.a+o.a
    Object.assign(lamp,from({...p,a:group.rotation.y},0,.45),{y:y+.26})
   }
   break
  }
  case 'grand-stair':
   for(let i=1;i<=5;i++){
    const f=i%2?-1:1
    lantern(m,2.83*f,i*3+1.54,4.86*f)
    cast(2.58*f,i*3+1.44,4.54*f,18)
   }
   glass=b=>{for(let i=1;i<=5;i++){
    const f=i%2?-1:1
    b.round('plain',white,2.83*f,i*3+1.35,4.86*f,.15,.37)
   }}
   break
  case 'mary-bright':
   lantern(m,2.66,4,1.48)
   m.box('plain',iron,2.66,2.78,1.48,.07,1.04,.07)
   cast(2.9,4,1.29,25)
   glass=b=>{
    b.round('plain',white,2.66,3.81,1.48,.15,.37)
    for(const [w,d,y,z,n] of [[3,7.5,2.8,-.7,7],[2.84,2.6,5.31,1.57,3]])for(const f of sides){
     const side=b.at(f*w/2,y,z,f*Math.PI/2),end=b.at(0,y,z+f*d/2,f<0?Math.PI:0)
     for(const [q,count,len] of [[side,n,d],[end,3,w]])for(let i=0;i<count;i++)
      q.box('plain',white,((i+.5)/count-.5)*len,.84,.072,len/count*.73-.14,.94,.009)
    }
   }
   rgb=[2,1.02,.31]
   break
  case 'carousel':
   glass=b=>{for(let i=0;i<32;i++)b.at(0,0,0,i*tau/32).round('plain',white,0,3.72,4.36,.104,.17,.085)}
   for(const f of sides)cast(3*f,3.48,0,25)
   tick=(group,t)=>{group.rotation.y=m.a+spin(t)}
   break
  case 'pickerel':
   cast(0,3.8,3.52,21)
   glass=b=>b.round('plain',white,0,4.25,3.42,.22,.32,.15)
   break
  case 'drowned-roof':
   cast(0,-.14,4.6,42,0x8ee1d4)
   glass=b=>b.round('plain',white,0,-.62,2,.52,.46,.32)
   rgb=[.38,1.4,1.25]
   break
  default:continue
  }
  const group=kit.part(glass,m.x,m.y,m.z,m.a),mesh=group.children[0],mat=mesh.material=mesh.material.clone()
  mat.emissive.setRGB(...rgb)
  mesh.castShadow=false
  list.push({mat,group,tick})
 }
 return list.length?{
  update({g,night}){
   for(const {group,mat,tick} of list){
    group.visible=night>.03
    mat.emissiveIntensity=night
    if(group.visible)tick?.(group,g.w.time)
   }
  },
  dispose(){for(const {mat} of list)mat.dispose()}
 }:null
}
