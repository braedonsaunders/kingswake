// The socket, langets and haft stay together. A single eye takes either
// a pair of cheeks and a poll, two blades or the two faces of a hammer.
import {Mesh} from 'three'
import {finishOf,metalwork} from './blades.js'
import {smith,finish,thread} from './armourSmith.js'
import {sides,leather,arc} from './armourCuts.js'
const {sin,cos,PI,abs}=Math
export function head(k,t){
 const b=smith(null),{face,rim,hollow,width,sweep}=finishOf(t)
 const heavy=t===10||t===13,raw=t<=2||t===14,wing=t===7||t===12||t===15
 const double=k==='waraxe',hammer=k==='maul',z=double?-87:hammer?-71:-52
 const lash=t<=2?thread:t===10?finish(0x702f22,.02,.8):leather
 b.bind('',0,0,0,.1,.1,.1)
 const socket=heavy?5.2:4
 b.line(face,[0,0,z+8],[0,0,z-7],socket,heavy?6:10)
 for(const s of sides){
  b.line(rim,[0,0,z+s*6],[0,0,z+s*7],socket+.56,heavy?6:10)
  b.wire(face,[[0,s*3,z+4,1.7],[0,s*2.5,z+13,1.4],[0,s*2.2,z+21,.16]])
  if(hammer){
   // Hammer peen is longer on the lighter smiths' heads.
   const peen=s<0&&!heavy&&!raw,span=peen?20:16
   const size=heavy?10:raw?9:7
   const rows=[[0,.85],[.41,.79],[.53,.72],[.76,peen?.39:.98],[.93,peen?.16:1],[1,peen?.02:.91],[1,.01]]
   const n=t===13?4:heavy?6:raw?9:8
   const section=(u,j)=>{
    const [v,r]=rows[j],a=u*PI*2+PI/4
    const q=r*size*(raw?1+.11*cos(43*a+j):1)
    return [q*sin(a),v*span*s,z-q*cos(a)+v*v*(peen?4+sweep*.62:0),.78+.22*cos(a*3)]
   }
   b.grid(face,n,5,section,true,s<0)
   b.grid(rim,n,3,(u,j)=>section(u,j+4),true,s<0)
   for(const i of [1,3])b.wire(i===1?hollow:rim,arc(n,u=>section(u,i).slice(0,3)),.66,5)
   if(t===10||t===14)for(const x of sides)b.line(face,[x*4,s*14,z,3],[x*5,s*19,z,.23],1,5)
   if(wing||t===6)for(let j=0;j<3;j++)b.wire(j%2?rim:face,[[0,0,z-3,2.3],[0,s*6,z-7-j*2,1.6],[0,s*(11-j),z-8-j*3,.1]])
   continue
  }
  if(!double&&s<0){
   b.wire(face,[[0,0,z,4.5],[0,-8,z,3.5],[0,-15,z+(heavy?2:-5),heavy?2.8:.17]],1,6)
   continue
  }
  const h=(double?26:18)*width**.53,l=double?16:10
  function outline(u){
   const beard=heavy?.66:wing?1.01:.42
   const curve=heavy?1-abs(u)**4:1-u*u
   let y=h*(.85+.19*curve-.18*u)
   if(raw)y*=.97+.045*sin(37*u+2*sin(19*u))+.021*cos(15*u)
   if(t===2)y*=1-.16*u*u
   if(t===10&&abs(u-.32)<.09)y*=.8
   if(t===9)y*=.92+.08*cos(5*PI*u)
   return [z+l*(u+beard*Math.max(0,u)**3),s*y]
  }
  for(const side of sides){
   const at=(u,j)=>{
    const v=2*u-1,[end,h]=outline(v),d=[0,.32,.74,.87,1][j]
    const w=(heavy?4:2.86)*[1,.84,.54,.41,.026][j]
    return [side*w*(raw?1+.18*sin(89*u+j):1),s*2+(h-s*2)*d,z+v*5+(end-z-v*5)*d**(wing?2.7:1.7),.82+.16*cos(u*12)]
   }
   b.grid(face,26,4,at,false,side===s)
   b.grid(rim,26,2,(u,j)=>at(u,j+3),false,side===s)
   for(let j=0;j<(t===9?5:3);j++){
    const u=.3+.19*j
    b.wire(j===1?rim:hollow,[at(.46,0),at(.5,1),at(u,2),at(u+.07,3)].map(p=>p.slice(0,3)),.39,5)
   }
  }
 }
 if(double)b.line(face,[0,0,z-6,4.2],[0,0,-112,.14],1,heavy?4:8)
 for(const s of sides){
  const x=hammer?(heavy?7:6.1):socket
  b.ball(rim,s*x,0,z,1.2,3.15,3.15)
  b.ball(hollow,s*(x+1),0,z,.64,1.94,1.94)
 }
 for(let i=0;i<7;i++)b.line(i===0||i===6?rim:lash,[0,0,z+8+i*1.19],[0,0,z+9+i*1.19],double?3.55:2.78,10)
 if(t<=2||t===6)for(const s of sides)for(let j=0;j<3;j++)b.wire(t===6?finish(0xa68c5e):thread,[[0,s*5,z-5+j],[s*4.7,s*2,z+j],[s*2,s*-4,z+6+j]],.43,4)
 const m=new Mesh(b.done(),metalwork)
 m.castShadow=m.receiveShadow=true
 return m
}
