import {newGround} from './newGround.js'
import * as T from 'three/webgpu'
import {Mason,pigments,tau} from './portsMason.js'
import {hash} from './timbers.js'
import {mineRock,quartzGlass} from './webgpu/mineRock.js'
import {square} from '../shared/lakeside.js'

// Broken slabs with an irregular shoulder and a chipped upper edge.
function slab(m,x,y,z,r,h,i,skin='rubble'){
 const b=m.at(x,y,z,i*2.4),n=6
 const ring=(k,s,v)=>{
  const a=k*tau/n,d=r*s*(.51+.58*hash(i,k%6))
  return [Math.sin(a)*d,v*h*(.45+.78*hash(i+1,k%6)),Math.cos(a)*d*.82]
 }
 for(let k=0;k<n;k++){
  const j=(k+1)%n,c=[0x514e4d,0x494746,0x504e53,0x4b4540][(i+k)%4]
  const a=ring(k,1,.37),d=ring(j,1,.37),p=ring(k,.67,1),q=ring(j,.67,1)
  b.face(skin,c,ring(k,.97,-.32),ring(j,.97,-.32),d,a,.42)
  b.face(skin,c,a,d,q,p,.73)
  b.face(skin,c,p,q,[.04*r,h*.97,0])
 }
}

function quartz(m,x,y,z,i,down=false){
 if(!down)slab(m,x,y,z,.58,.16,i)
 const sign=down?-1:1
 for(let j=0;j<27;j++){
  const a=2.4*j+i,r=.46*Math.sqrt(j/27),b=m.at(x+r*Math.sin(a),y,z+r*Math.cos(a),a)
  const H=hash(i,j),big=j<3,h=big?.44+1.13*H:.09+.33*H
  const lean=.08+.83*hash(i+5,j),w=big?.041+h*.054:.015+.036*H
  const offset=down?-.08:big?-.06:.085
  function edge(k,t){
   const p=k*tau/6,d=w*(1-.24*t)
   return [Math.cos(p)*d,sign*(offset+t*h),Math.sin(p)*d+lean*t*h]
  }
  const tip=[w*.39,sign*(offset+h+w*(1.87+hash(j))),h*lean-w*.31]
  for(let k=0;k<6;k++){
   const p=edge(k,1),q=edge(k+1,1)
   const tint=[0xa9a8a0,0x949594,0x929697,0xd1ccc2,0x818689][(k+j)%5]
   b.face('quartz',tint,edge(k+1,0),edge(k,0),p,q,.29+.36*hash(i,k),[0,0,1,0,1,.78,0,.78])
   b.face('quartz',j%2?0xe2ded8:0xc9c8c7,q,p,tip,null,.66,[0,.78,1,.78,.5,1])
  }
 }
}
// The rock has split through the chambers of a straight shell.
// Two missing sections, a broken lip and loose stem discs beside it.
function shell(m){
 const b=m.at(-.095,-.003,.084,-.61)
 // The same rock carries both the cast and its broken septa. Let
 // the tips run back through the floor instead of outlining a cone.
 const at=(j,k)=>{
  const t=j/21,a=k*Math.PI/12,w=.035+.161*t
  const y=.027*Math.sin(a)+.002*Math.sin(j*2.7+a*2)-.008*(1-t)
  return [1.48*t-.74+w*.45*Math.sin(a),y,w*Math.cos(a)+.015*Math.sin(j*.27)]
 }
 for(let j=0;j<21;j++){
  if(j===6||j===16)continue
  for(let k=0;k<12;k++){
   if(j>16&&k<j-15||j>18&&k>8)continue
   const a=at(j,k),c=at(j,k+1),d=at(j+1,k+1),e=at(j+1,k)
   b.face('cast',0x514e49,a,e,d,c)
   if(k===0||k>10)continue
   b.tube('rubble',0x595551,[a,c],.007+.002*hash(j),6)
  }
 }
 for(let i=0;i<10;i++){
  const x=.86*(hash(7,i)-.5),z=.74*(hash(i)-.5),r=.009+.024*hash(i,3)
  if(Math.abs(z)<.14)continue
  b.round('cast',0x63615e,x,-.017,z,r,.028,r,9)
  b.round('rubble',0x251f1e,x,.011,z,r*.38,.002,r*.38,5)
 }
}

// A prospector boarded this opening up and left the pick behind.
function boarding(m,z){
 const b=m.at(0,0,z,.07)
 for(const s of [-1,1])b.box('oak',0x4d4338,.74*s,-.08,0,.15,2.1,.22)
 for(let i=0;i<8;i++){
  const y=.22*i,slant=.13*hash(i)-.075
  b.beam('oak',i%3?0x595044:0x40372d,[-.89,y,.14],[.89,y+slant,.14],.203,.068)
  for(const s of [-1,1])b.tube('iron',0x322b24,[[.74*s,y,.16],[.74*s,y,.19]],.017,6)
 }
 b.box('oak',0x443933,0,1.77,0,1.92,.17,.33)
 for(const s of [-1,1]){
  b.beam('oak',0x483e36,[s*.74,1.85,0],[s*.74,1.92,-2.1],.15)
  b.beam('oak',0x3f382f,[s*.74,.96,0],[s*.74,1.86,-.84],.11)
  for(let j=0;j<5;j++)slab(b,s*(.95+.37*hash(j)),0,-.36*j,.3+.48*hash(37,j),.38+.4*hash(j,37),j)
 }
 b.beam('oak',0x594e42,[-.74,.12,.21],[.72,1.57,.21],.13,.06)
 for(let i=0;i<4;i++)b.tube('plain',0xbab39b,[[-.49+i*.06,1.24,.177],[-.47+i*.06,1.37,.177]],.008,5)
 b.tube('plain',0xbab39b,[[-.53,1.26,.18],[-.25,1.34,.18]],.008,5)
 b.tube('oak',0x6e5640,[[.28,.01,.71],[.61,1.19,.26]],.038,9)
 b.tube('iron',0x443d38,[[.27,1.13,.33],[.35,1.21,.28],[.57,1.14,.28],[.82,1.04,.28],[.87,.94,.33]],.039,7)
 b.round('iron',0x483934,.58,1.084,.28,.074,.095,.064,9)
}

function working(m,book){
 const timber=0x3c3837
 for(const z of [-1.1,1.1]){
  for(const s of [-1,1])m.box('oak',timber,s*1.23,-.06,z,.17,3.5,.19)
  m.box('oak',0x564338,0,2.32,z,2.84,.24,.22)
 }
 for(let j=-3;j<=3;j++)m.at(0,0,j*.43,hash(j)*.16).box('oak',timber,0,-.05,0,1.13,.1,.17)
 const b=m.at(.15,0,-1.23,-.25)
 for(const s of [-1,1])b.box('oak',timber,s*.37,0,0,.09,.64,.47)
 for(const s of [-1,0,1])b.box('oak',0x59483d,0,.64,s*.17,1.05,.055,.161)
 // A buckled rail, an abandoned boot and a lunch pail.
 m.beam('iron',0x513c30,[-.34,.09,-1.47],[-.38,.11,.68],.056,.081)
 m.beam('iron',0x795438,[-.38,.147,.68],[-.39,.123,-1.47],.07,.018)
 const boot=m.at(-.74,0,-.76,-.7)
 boot.box('plain',0x231f1d,0,0,.046,.136,.035,.31)
 boot.round('plain',0x46362d,0,.028,.115,.081,.078,.059,9)
 boot.round('plain',0x443629,0,.03,-.026,.085,.2,.067,8)
 boot.round('plain',0x120f0e,0,.23,-.026,.056,.004,.055,8)
 for(let i=0;i<4;i++)boot.tube('plain',0x736047,[[-.044,.09+i*.03,.033],[.048,.093+i*.03,.032]],.005,4)
 b.round('iron',0x626464,-.397,.696,0,.095,.166,.1,12)
 b.round('iron',0x272624,-.397,.86,0,.102,.012,.106,12)
 b.tube('iron',0x51463e,[[-.48,.82,0],[-.48,.95,0],[-.31,.95,0],[-.31,.82,0]],.007,5)
 for(const s of [-1,1]){
  m.beam('oak',timber,[s*1.21,1.82,-1.11],[s*.68,2.35,-1.11],.112,.12)
  for(let j=0;j<13;j++){
   const x=s*1.23+.15*hash(j)-.075
   m.beam('plain',0x221e1a,[x,0,-1.012],[x+.006,.17+.41*hash(j,2),-1.014],.012,.01)
  }
 }
 for(let i=0;i<4;i++){
  const x=-1.28+i*.031
  m.tube('plain',0xd8b484,[[x,1.19,-1.011],[x+.006,1.31,-1.011]],.004,4)
 }
 m.tube('plain',0xd8b484,[[-1.29,1.2,-1.009],[-1.16,1.29,-1.009]],.005,4)
 if(!book)return
 b.box('iron',0x58564a,0,.695,0,.52,.015,.375)
 b.box('iron',0x716d65,0,.697,-.18,.52,.33,.022)
 b.box('plain',0x342f2a,0,.72,-.166,.47,.279,.012)
 for(const s of [-1,1])b.box('iron',0x62584c,s*.254,.7,0,.013,.06,.37)
 b.box('plain',0x552b20,0,.695,0,.48,.033,.34)
 for(const s of [-1,1]){
  b.box('plain',0xdbc499,s*.112,.728,0,.217,.033,.316)
  for(let j=0;j<10;j++){
   b.box('plain',0x544435,s*.115,.761,-.11+j*.024,.09+.061*hash(j,s),.002,.004)
   b.box('plain',0x725848,s*.021,.761,-.11+j*.024,.019,.002,.005)
  }
 }
}

// Cache only the rooms within lamplight. Look up their anchor strokes
// when the viewer crosses a bank or the streamed column changes.
export function chambers(scene,chart,lamp){
 const root=new T.Group(),models=new Map()
 root.userData.mineKeep=true;scene.add(root)
 const {palette}=pigments()
 palette.iron=new T.MeshStandardMaterial({name:'Mine iron',metalness:.49,roughness:.42,vertexColors:true})
 // Reuse the bank's actual strata, granite scans, wet line and lamp.
 const light=new T.Vector4(),dim=new T.Vector4()
 palette.rubble=mineRock(null,[light])
 palette.cast=mineRock(null,[dim])
 palette.quartz=quartzGlass(lamp)
 const came=newGround((chart.source||chart).country)
 let x0=Infinity,y0,z0,version
 function model(e){
  const m=new Mason()
  const {x,y,z,discovery:kind}=e
  if(kind==='river'||kind==='pool'){
   for(let j=0;j<19;j++){
    const a=j*2.4,r=.64*hash(j),s=.058+.31*hash(8,j)**2
    const dx=kind==='pool'?(j%2?-1.37:1.52):j%2?-1.52:1.06
    slab(m,dx+Math.sin(a)*r,-.24,Math.cos(a)*r+(j%2?-1.14:1.16),s,s*.88,j)
   }
   if(kind==='river')for(let j=0;j<10;j++)slab(m,-2.14+j*.34,-.2,-1.87+hash(j)*.28,.31+.18*hash(j,4),.1+.16*hash(j),j)
  }else if(kind==='dry'||kind==='crystal'){
   for(const [i,a] of [1.29,4.03,5.22].entries()){
    const dx=Math.sin(a),dz=Math.cos(a),wall=chart.ray({x,y,z},{x:dx,y:0,z:dz},5)
    if(!wall)continue
    for(let j=0;j<19;j++){
     const k=j+i*19,b=k*2.4,r=.98*Math.sqrt(j/19)
     const size=j<3?.5+.35*hash(k):.045+.37*hash(k,8)**2
     slab(m,wall.x-x-dx*.38+r*Math.sin(b),-.018,wall.z-z-dz*.38+r*Math.cos(b),size,size*(.32+.62*hash(k,4)),k)
    }
   }
   if(kind==='dry')boarding(m,-2.14)
   if(kind==='crystal'){
    // A few splinters knocked loose from the roof lie on their sides.
    for(let j=0;j<23;j++){
     const a=hash(j,31)*tau,r=.56+hash(j,6)*1.21,b=m.at(r*Math.sin(a),0,r*Math.cos(a),j*3.7)
     const w=.012+.029*hash(12,j),length=.048+.169*hash(j,3)
     const edge=(k,x)=>[x,w*(.82+Math.sin(k*tau/6)),w*Math.cos(k*tau/6)]
     for(let k=0;k<6;k++){
      const u=edge(k,length),v=edge(k+1,length)
      b.face('quartz',0xb6b5b4,edge(k,0),edge(k+1,0),v,u,.54,[0,0,1,0,1,.78,0,.78])
      b.face('quartz',0xd8d7d4,u,v,[length+1.29*w,w*.86,0],null,.78,[0,.78,1,.78,.5,1])
      b.face('quartz',0x938b85,edge(k+1,0),edge(k,0),[-.29*w,w,0])
     }
    }
    for(let i=0;i<15;i++){
     const a=tau*(i+.73*hash(i))/15,dx=Math.sin(a),dz=Math.cos(a)
     const wall=chart.ray({x,y:y-.55,z},{x:dx,y:0,z:dz},5)
     if(wall&&hash(63,i)>.29)quartz(m,wall.x-x-dx*.38,0,wall.z-z-dz*.38,i)
     if(i%2)continue
     const u=dx*(.7+hash(i)),v=dz*(.7+hash(i))
     const roof=chart.ray({x:x+u,y,z:z+v},{x:0,y:1,z:0},9)
     if(roof)quartz(m,u,roof.y-e.lo,v,i+1,true)
    }
   }
  }else if(kind==='fossil')shell(m)
  else working(m,kind==='book')
  const obj=m.finish(palette)
  for(const o of obj.children)if(o.material===palette.rubble||o.material===palette.cast){
   const g=o.geometry,n=g.attributes.position.count,surface=new Float32Array(n*2)
   const depth=chart.source.height(x,z)-e.lo
   for(let i=0;i<n;i++)surface[i*2]=(depth-g.attributes.position.getY(i))*9/8
   g.setAttribute('surface',new T.BufferAttribute(surface,2))
   g.setAttribute('groundB',new T.BufferAttribute(new Uint8Array(n*4),4,true))
  }
  obj.position.set(x,e.lo,z)
  root.add(obj)
  return obj
 }
 return eye=>{
  light.copy(lamp.value);light.w*=.29
  dim.copy(light);dim.w*=.39
  const under=came()
  if(!under&&version===chart.version&&Math.abs(x0-eye.x)+Math.abs(y0-eye.y)+Math.abs(z0-eye.z)<3)return
  x0=eye.x;y0=eye.y;z0=eye.z;version=chart.version
  const wanted=new Set()
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const cuts=chart.map.get(square(eye.x+i*16,eye.z+j*16))
   if(cuts)for(const e of cuts)if(e.discovery&&Math.hypot(e.x-eye.x,e.y-eye.y,e.z-eye.z)<20)wanted.add(e)
  }
  for(const [e,obj] of models)if(!wanted.has(e)||under?.(e.x,e.z,0)){
   obj.traverse(o=>o.geometry?.dispose())
   root.remove(obj);models.delete(e)
  }
  for(const e of wanted)if(!models.has(e))models.set(e,model(e))
 }
}
