import * as T from 'three/webgpu'
import {heading} from '../shared/rules.js'

const {PI,sin,cos,abs,max,min}=Math
const N=40,M=8

// A small enamel plate on the survey rod. Keep the type the same size
// at arm's length and across a trench.
function plate(root){
 const canvas=document.createElement('canvas')
 canvas.width=288;canvas.height=80
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const tag=new T.Sprite(new T.SpriteNodeMaterial({map,transparent:true,sizeAttenuation:false,depthWrite:false,depthTest:false,toneMapped:false,fog:false}))
 tag.renderOrder=993;tag.center.set(0,.5);tag.scale.set(.175,.049,1)
 tag.frustumCulled=false;root.add(tag)
 let last
 return (p,show)=>{
  tag.visible=show
  if(!show)return
  tag.position.copy(p);tag.position.y+=.82
  const label=p.y.toFixed(2)+' m'
  if(label===last)return
  last=label
  ctx.fillStyle='#0e2024';ctx.fillRect(0,0,288,80)
  ctx.strokeStyle='#dab986';ctx.lineWidth=4;ctx.strokeRect(3,3,282,74)
  ctx.textAlign='center';ctx.fillStyle='#fff4d3';ctx.font='bold 48px Georgia'
  ctx.fillText(label,144,56,254)
  map.needsUpdate=true
 }
}

// The edge of the sheet is a contour in the current ground. The middle
// follows the inside of the next cut, including when digging into a wall.
export function earthGuide(scene,t){
 const root=new T.Group()
 root.userData.mineKeep=true;root.visible=false;scene.add(root)
 const flags={transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,vertexColors:true}
 function surface(lines,capacity){
  const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(capacity*3),3),rgb=new T.BufferAttribute(new Float32Array(capacity*3),3)
  geo.setAttribute('position',xyz);geo.setAttribute('color',rgb)
  const mesh=lines?new T.LineSegments(geo,new T.LineBasicNodeMaterial(flags)):new T.Mesh(geo,new T.MeshBasicNodeMaterial({...flags,side:T.DoubleSide,opacity:.39,forceSinglePass:true}))
  mesh.frustumCulled=false;mesh.renderOrder=lines?992:991
  root.add(mesh)
  let n=0
  return {add(p,c){xyz.setXYZ(n,p.x,p.y,p.z);rgb.setXYZ(n++,c.r,c.g,c.b)},
   end(){geo.setDrawRange(0,n);xyz.needsUpdate=rgb.needsUpdate=true;n=0}}
 }
 const sheet=surface(false,6*N*M),ink=surface(true,1600),height=plate(root)
 const cut=new T.Color(0xff9055),fill=new T.Color(0x44e0ce),edge=new T.Color(0xffecb1),white=new T.Color(0xfff5db),dim=new T.Color(0x734328),stop=new T.Color(0xd45c58)
 const at=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3(),p=new T.Vector3(),dir=new T.Vector3()
 const rows=Array.from({length:N},()=>Array.from({length:M+1},()=>new T.Vector3()))
 const colors=rows.map(row=>row.map(()=>new T.Color()))
 const line=(a,b,c)=>{ink.add(a,c);ink.add(b,c)}
 const a=new T.Vector3(),b=new T.Vector3()
 let old='',next=0
 return (game,covered)=>{
  const h=game.digAt,q=game.p
  root.visible=!!(h&&!covered&&q.tool==='shovel'&&!game.clean&&!q.rung&&!game.swim&&game.mode==='play')
  if(!root.visible)return
  const column=Number.isFinite(h.level)||h.lo!=null
  const x=h.x,y=h.y,z=h.z,r=h.box||h.r,base=h.level??(h.box?h.lo:y)
  const now=performance.now(),key=[game.stroke,t.version,h.fill,game.digBlocked,r,x.toFixed(3),y.toFixed(3),z.toFixed(3),base,h.dx,h.dz,q.yaw.toFixed(2)].join('/')
  if(now<next||old===key)return
  old=key;next=now+32
  at.set(x,base,z)
  height(at,column&&!h.box)
  const tint=h.fill?fill:cut
  if(!column){
   const hit=t.ray({x:q.x,y:q.y+1.4,z:q.z},heading(q.yaw,q.pitch),6.5)||h
   const X=hit.x,Y=hit.y,Z=hit.z,d=.12
   n.set(t.density(X+d,Y,Z)-t.density(X-d,Y,Z),t.density(X,Y+d,Z)-t.density(X,Y-d,Z),t.density(X,Y,Z+d)-t.density(X,Y,Z-d)).normalize()
   if(h.fill)n.negate()
   u.set(0,0,1);if(abs(n.z)>.91)u.set(1,0,0)
   u.cross(n).normalize();v.crossVectors(n,u)
  }
  for(let i=0;i<N;i++){
   const angle=i*2*PI/N,c=cos(angle),s=sin(angle)
   let limit=PI
   if(!column){
    dir.copy(u).multiplyScalar(c).addScaledVector(v,s)
    let lo=0
    for(let j=0;j<6;j++){
     const angle=(lo+limit)/2
     p.copy(at).addScaledVector(n,-r*cos(angle)).addScaledVector(dir,r*sin(angle))
     if((t.density(p.x,p.y,p.z)<0)!==!!h.fill)lo=angle
     else limit=angle
    }
   }
   for(let j=0;j<=M;j++){
    const f=j/M,to=rows[i][j],color=colors[i][j]
    if(column){
     const d=f*r/(h.box?max(abs(c),abs(s)):1)
     to.set(x+c*d,base+d*((h.dx||0)*c+(h.dz||0)*s),z+s*d)
     const delta=t.density(to.x,to.y,to.z)
     color.copy(fill).lerp(cut,min(1,max(0,.5-delta*5)))
    }else{
     const a=limit*f
     to.copy(at).addScaledVector(n,-r*cos(a)).addScaledVector(dir,r*sin(a))
     color.copy(tint)
    }
    if(game.digBlocked)color.copy(stop)
    color.multiplyScalar(.65+.5*f)
   }
  }
  for(let i=0;i<N;i++){
   const j=(i+1)%N,A=rows[i],B=rows[j],C=colors[i],D=colors[j]
   for(let k=1;k<=M;k++){
    sheet.add(A[k-1],C[k-1]);sheet.add(A[k],C[k]);sheet.add(B[k],D[k])
    sheet.add(B[k],D[k]);sheet.add(B[k-1],D[k-1]);sheet.add(A[k-1],C[k-1])
    if(k===M)line(A[k],B[k],edge)
    else if(k%3===0&&i%2===0)line(A[k],B[k],C[k])
    if(i%10===0)line(A[k-1],A[k],C[k])
   }
  }
  if(column){
   const dx=cos(q.yaw),dz=sin(q.yaw),length=h.box?min(3,h.hi-base):1
   for(let j=0;j<length*10;j++){
    const w=j%5?.043:.095,color=j%2?white:dim
    a.set(x,base+j*.1,z);b.copy(a);b.y+=.1
    line(a,b,color);line(a,b.set(x+w*dx,a.y,z+w*dz),white)
    a.x-=.014*dx;a.z-=.014*dz;b.copy(a);b.y+=.1;line(a,b,color)
   }
   for(const i of [0,10,20,30]){
    a.copy(rows[i][M]);b.copy(a);b.y+=min(2,max(-2,-t.density(a.x,a.y,a.z)))
    line(a,b,white)
   }
  }
  sheet.end();ink.end()
 }
}
