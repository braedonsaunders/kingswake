import {newGround} from './newGround.js'
import {Fn,vec2,vec3} from 'three/tsl'
import {moving,matrix} from './webgpu/land.js'
import * as T from 'three/webgpu'
import {Mason} from './portsMason.js'
import {snowOn} from './seasonView.js'
import {calendar} from '../shared/season.js'
import {plate,herb,leafy} from './foliage.js'
import {herbsNear,standing,arm,forgetHerbs} from '../shared/herbs.js'
// The herbs by the way, each drawn once and set out wherever it grows. Leaves
// are cut from the same pictures as the rest of the undergrowth; the flowers,
// berries and stems somebody has to spot are really there.
const {sin,cos,PI,sqrt,hypot,min,max}=Math,tau=PI*2,reach=78
const pickWords={yarrow:'Pick yarrow',willow:'Cut willow bark',juniper:'Pick juniper berries',hemlock:'Pick water hemlock  ·  Poison'}
// One card of leaves from the sheet of wild plants, root at from and tip at to.
function frond(b,kind,from,to,side,shade=1,color=0xffffff,flip=1){
 const n=[.25*side[2],.93,-.25*side[0]]
 const row=t=>[-1,1].map(e=>b.vertex('wild',color,[0,1,2].map(k=>from[k]+(to[k]-from[k])*t+side[k]*.5*e),n,...herb(kind,.5+.5*e*flip,t),shade*(.6+.4*t)))
 const p=row(0),q=row(1);b.link('wild',p[0],p[1],q[1],p[0],q[1],q[0])
}
// A flower head: many small florets on a shallow dome, on rays from the stem.
export function umbel(b,[x,y,z],r,n,{dome=.18,size=.011,color=0xf4f1e4,heart=0xd9cf9a,stem=0x6f8a4a,rays=0}={}){
 for(let i=0;i<rays;i++){const a=i/rays*tau,d=r*.72;b.tube('plain',stem,[[x,y-r*.75,z],[x+d*.6*sin(a),y-r*.3,z+d*.6*cos(a)],[x+d*sin(a),y-.006,z+d*cos(a)]],()=>.0022,3)}
 for(let i=0;i<n;i++){
  const a=i*2.39996,q=sqrt((i+.4)/n),X=x+r*q*sin(a),Z=z+r*q*cos(a),Y=y+r*dome*(1-q*q),s=size*(.8+.4*((i*7%5)/5)),c=i%6?color:heart,k=b.at(X,Y,Z,a)
  for(let j=0;j<3;j++){const u=j/3*tau,v=(j+1)/3*tau;k.face('plain',c,[0,.35*s,0],[s*sin(u),0,s*cos(u)],[s*sin((u+v)/2)*1.25,.05*s,s*cos((u+v)/2)*1.25],[s*sin(v),0,s*cos(v)],.92+.12*(i%3))}
 }
}
const makes={
 yarrow(b){
  for(let i=0;i<7;i++){const a=i/7*tau+.3,h=.24+.06*(i%3);frond(b,31,[.03*sin(a),-.03,.03*cos(a)],[.2*sin(a),h,.2*cos(a)],[.26*cos(a),0,-.26*sin(a)],.85,0xdfe8d0)}
  for(let i=0;i<8;i++){
   const a=i*2.39996,d=.05+.055*sqrt(i),h=.62-.045*(i%4)-.02*i%3,x=d*2.1*sin(a),z=d*2.1*cos(a)
   b.tube('plain',0x71854f,[[d*sin(a),-.02,d*cos(a)],[x*.8,h*.55,z*.8],[x,h-.02,z]],t=>.0055-.002*t,4)
   umbel(b,[x,h,z],.062+.018*(i%3)/2,30,{rays:5})
   for(let j=1;j<4;j++){const q=a+j*2.1,y=h*(.18+.2*j);frond(b,31,[x*.8*y/h,y,z*.8*y/h],[x*.8*y/h+.1*sin(q),y+.05,z*.8*y/h+.1*cos(q)],[.07*cos(q),0,-.07*sin(q)],.9,0xdfe8d0)}
  }
 },
 hemlock(b){
  for(let i=0;i<8;i++){const a=i/8*tau,h=.52+.1*(i%3);frond(b,31,[.03*sin(a),-.05,.03*cos(a)],[.32*sin(a),h,.32*cos(a)],[.42*cos(a),0,-.42*sin(a)],.78,0xcfe0b4)}
  for(let i=0;i<4;i++){
   const a=i*1.7+.4,h=1.18-.13*i,x=.17*(i?1:.2)*sin(a),z=.17*(i?1:.2)*cos(a)
   b.tube('plain',0x6b4358,[[x*.2,-.05,z*.2],[x*.6,h*.45,z*.6]],t=>.013-.003*t,6);b.tube('plain',0x7d8a58,[[x*.6,h*.45,z*.6],[x,h-.07,z]],t=>.01-.004*t,5)
   for(let j=0;j<9;j++){
    const u=j*2.39996,d=j?.045+.075*sqrt(j/9):0,X=x+d*1.25*sin(u),Z=z+d*1.25*cos(u),Y=h+.05*(1-(d/.12)**2)
    b.tube('plain',0x7d8a58,[[x,h-.07,z],[x+d*.7*sin(u),h-.02,z+d*.7*cos(u)],[X,Y,Z]],()=>.0025,3);umbel(b,[X,Y,Z],.031,11,{dome:.6,size:.0095,heart:0xe6ecd2})
   }
   for(let j=1;j<4;j++){const q=a+j*2.3,y=h*(.2+.17*j);frond(b,31,[x*.6,y,z*.6],[x*.6+.26*sin(q),y+.12,z*.6+.26*cos(q)],[.24*cos(q),0,-.24*sin(q)],.85,0xcfe0b4)}
  }
 },
 juniper(b){
  for(let i=0;i<9;i++){const a=i/9*PI*2+.2,d=.05+.13*(i%3),h=.5+.07*(i%3);frond(b,23,[d*sin(a),-.06,d*cos(a)],[d*2.4*sin(a),h,d*2.4*cos(a)],[1.0*cos(a+.9),0,-1.0*sin(a+.9)],.92,0xe4dca2,i%2?1:-1)}
  // Put the fruit in small groups at the forks. The berries take two
  // years to ripen, so there are green ones among the blue.
  for(let j=0;j<13;j++){
   const a=j*2.39996,q=sqrt((j+.5)/13),r=.54*q,h=.23+.36*sqrt(1-q*q)+.04*sin(j*5)
   const X=sin(a),Z=cos(a),tip=[X*r,h,Z*r],fork=[X*r*.7,h*.58,Z*r*.7]
   b.tube('plain',0x655337,[[0,-.04,0],fork,tip],t=>.009-.006*t,4)
   for(const side of [-1,1]){
    const u=a+side*.57
    frond(b,23,fork,[tip[0]+.09*sin(u),h+.11,tip[2]+.09*cos(u)],[.27*cos(u),0,-.27*sin(u)],.97,0xe4dca2,side)
   }
   for(let k=0;k<6;k++){
    const i=j*6+k,s=.0125+.003*(i%3),t=.32+k*.119,u=a+i*2.4
    const base=fork.map((v,l)=>v+(tip[l]-v)*t)
    const x=base[0]+s*1.4*sin(u),y=base[1]+s,z=base[2]+s*1.4*cos(u)
    b.tube('plain',0x697644,[base,[x,y-s,z]],.003,3)
    b.round('plain',i%7?[0x33456f,0x465b8c,0x2a3a60][i%3]:0x7f9a62,x,y-s,z,s*.8,s*.8,s,6,false);b.round('plain',i%7?0x5a70a4:0x94ae76,x,y-s*.2,z,s,s*.8,s*.35,6)
   }
  }
 },
 willow(b){
  // Old switches arch out from the stool. Straight young shoots come
  // up through them, with most of the leaves on the outer branches.
  for(let i=0;i<17;i++){
   const a=i*2.39996,age=(i*7%17)/16,lean=.14+.81*age
   const h=.86+.48*sin(a*.75)**2+.3*cos(3*a)
   const at=t=>{
    const r=.07+lean*(.62*t+.38*t*t)
    return [sin(a)*r+.2*t*t,-.08+h*t+age*(.93*t-1.31*t*t),cos(a)*r]
   }
   b.tube('plain',[0xb98d3a,0xa98338,0x8f7a3c][i%3],[0,.3,.6,.85,1].map(at),t=>.0095*(1-.75*t),5)
   for(let j=0;j<30;j++){
    const t=.22+.78*sqrt(j/29),p=at(t),q=a+j*2.39996,l=(.16-.05*t)*(.8+.4*((j*7%5)/5)),w=.016,up=.45+.5*t-age*t,S=sin(q),C=cos(q),c=[0x86a552,0x769648,0x9bb765][(i+j)%3],mid=[p[0]+l*.45*S,p[1]+l*.45*up,p[2]+l*.45*C],tip=[p[0]+l*S,p[1]+l*(up-.35),p[2]+l*C]
    b.face('plain',c,p,[mid[0]+w*C,mid[1],mid[2]-w*S],tip,[mid[0]-w*C,mid[1]+.004,mid[2]+w*S],.8+.3*t)
   }
  }
 }
}
const palette={}
function sway(m,clock){
 m.kw={key:'herbs',place:({position:p})=>Fn(builder=>{
  if(!builder.object.isInstancedMesh)return p
  const root=matrix().element(3).xz,bend=p.y.pow2().mul(.045)
  return moving(clock,t=>{
   const x=t.mul(1.7).add(root.dot(vec2(.7,.31))).sin().add(t.mul(4.3).add(root.x,p.z.mul(3)).sin().mul(.5))
   const z=t.mul(2.1).add(root.dot(vec2(-.4,.8))).sin().mul(.6)
   return p.add(vec3(x,0,z).mul(bend))
  })
 })()}
 return m
}
function paints(clock={value:0}){
 if(palette.wild)return palette
 palette.clock=clock
 palette.wild=sway(leafy(new T.MeshLambertMaterial({name:'Herbs · leaves',map:plate('herbs'),vertexColors:true,side:T.DoubleSide,alphaTest:.4})),clock)
 palette.plain=sway(new T.MeshLambertMaterial({name:'Herbs · flowers',vertexColors:true,side:T.DoubleSide}),clock)
 snowOn(palette.wild,true,'herbs');snowOn(palette.plain,true,'herbs')
 return palette
}
// Ground-hugging, unfruiting sprays on the rock. They share the leaves
// and winter coat of the pickable plant.
export function juniperMat(kit,x,z,w,turn){
 const b=kit.b.at(x,kit.ground(x,z),z)
 kit.palette.wild=paints().wild
 for(let i=0;i<14;i++){
  const a=turn+i*2.4,r=w*(.62+.14*(i%4)),h=.28+.11*(i%5)
  frond(b,23,[0,-.12,0],[r*sin(a),h,r*cos(a)],[w*cos(a),0,-w*sin(a)],.82,0xc5d5b0,i%2?1:-1)
 }
}
function herbShape(k){const b=new Mason();makes[k](b);return Object.entries(b.batches).map(([name,o])=>[name,o.geometry()])}

export function makeHerbs(scene,chart,g,quality){
 const came=newGround((chart.source||chart).country,150,600)
 const most=48,stock={},paint=paints(),low=quality==='low',far=low?46:reach
 let near=[],at=null,survey=null,then=-9,season=null,month=0
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),s=new T.Vector3()
 const set=k=>stock[k]??=herbShape(k).map(([name,geometry])=>{
  const o=new T.InstancedMesh(geometry,paint[name],most);o.instanceMatrix=new T.StorageInstancedBufferAttribute(o.instanceMatrix.array,16);o.name='Herbs · '+k;o.count=0;o.frustumCulled=false;o.castShadow=!low;o.receiveShadow=true;scene.add(o);return o
 })
 function update(camera){
  paint.clock.value=g.clock
  const {x,y,z}=camera.position,aloft=y-chart.height(x,z)>60
  const under=came()
  if(under){
   forgetHerbs(chart,under)
   if(under(x-far-9,z-far-9,2*far+18))at=survey=null
  }
  const moved=!at||hypot(at.x-x,at.z-z)>2.5
  if(!moved&&g.clock-then<.6)return
  // Small steps accumulate from the last search, even as the plants fade each frame.
  if(!survey||survey.aloft!==aloft||hypot(survey.x-x,survey.z-z)>9||season!==g.w.province.picked||month!==calendar(g.w).month){
   near=aloft?[]:herbsNear(chart,x,z,far+9).filter(h=>standing(g.w,h))
   survey={x,z,aloft};season=g.w.province.picked;month=calendar(g.w).month
  }
  at={x,z};then=g.clock
  const n={}
  for(const h of near){
   const d=hypot(h.x-x,h.z-z),grown=min(1,max(0,(far*(1-.5*(h.turn*3.7%1))-d)/8));if(!grown)continue
   const i=n[h.k]=(n[h.k]??-1)+1;if(i>=most)continue
   m.compose(p.set(h.x,h.y-.02-.5*(1-grown),h.z),q.setFromAxisAngle(up,h.turn),s.setScalar(h.size*(h.k==='yarrow'?1.28:h.k==='juniper'?1.15:1)*(.5+.5*grown)))
   for(const o of set(h.k))o.setMatrixAt(i,m)
  }
  for(const k in stock)for(const o of stock[k]){o.count=min(most,(n[k]??-1)+1);o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=true}
 }
 // Look only among the plants already found on this walk. A story
 // bearing can lead to a patch beyond arm's length.
 function nearest(w,k){
  let best=null,d=k?far:arm
  for(const h of near){
   if(k&&h.k!==k)continue
   const l=hypot(h.x-w.x,h.z-w.z)
   if(l<d&&(k||Math.abs(h.y-w.y)<1.8)&&standing(g.w,h)){best=h;d=l}
  }
  return best
 }
 return {
  update,nearest,
  // What could be picked from here, for the line of words in the middle.
  offer(w,add,send){
   const best=nearest(w)
   if(best)add(1.15,best,{ahead:true,text:pickWords[best.k],go:()=>{g.sound?.play('page',.5);send('pick',{id:best.id})}})
  },
  dispose(){for(const k in stock)for(const o of stock[k]){o.removeFromParent();o.geometry.dispose();o.dispose()}}
 }
}
