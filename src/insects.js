import * as T from 'three'

// Millimetres. Sweep rings normal to the vein or leg rather than placing
// each segment separately. Keep one shared, instanced skin per swarm.
export function insect(kind,wings=false){
 const p=[],rgb=[],index=[],colour=new T.Color()
 const bee=kind==='bee',wasp=kind==='wasp',black=kind==='blackfly',gnat=kind==='mosquito'
 const scale=bee?.0018:wasp?.0026:.001
 const dark=0x241b15,jet=0x100f12,amber=wasp?0xe7ab26:0xba782d
 function point(x,y,z,col,shade=1){
  p.push(x*scale,y*scale,z*scale)
  colour.setHex(col).multiplyScalar(shade)
  rgb.push(colour.r,colour.g,colour.b)
 }
 function tube(rows,n=5){
  const start=p.length/3
  for(let j=0;j<rows.length;j++){
   const [x,y,z,r,col,h=r]=rows[j],a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)]
   const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   const u=new T.Vector3(0,1,0).cross(dir).normalize(),v=dir.clone().cross(u)
   for(let i=0;i<n;i++){
    const t=i*Math.PI*2/n,d=r*Math.cos(t),e=h*Math.sin(t)
    point(x+u.x*d+v.x*e,y+u.y*d+v.y*e,z+u.z*d+v.z*e,col,.87+.18*Math.sin(t))
    if(j){
     const k=start+(j-1)*n,l=k+i,m=k+(i+1)%n
     index.push(l,m,l+n,m,m+n,l+n)
    }
   }
  }
 }
 if(!wings){
  const rows=gnat?[
   [-3.1,0,.1,jet],[-2.5,.1,.78,dark],[-1.8,.2,.53,jet],[-1,.51,1.03,0x65503c,1.4],[0,.6,1.2,0x897254,1.46],
   [1,.25,.73,dark],[1.4,.12,.36,0xb99a71],
   ...Array.from({length:14},(_,j)=>[1.65+j*.49,-.45-j*.22,.57-.014*j,j%2?dark:0x967652]),[8.54,-3.35,.08,jet]
  ]:black?[
   [-4,0,.1,jet],[-3.6,.12,1.15,jet],[-2.8,.14,1.45,0x362820],[-2,-.16,.87,jet],
   [-1,.2,1.9,0x312d2c,2.5],[0,.47,1.98,0x403d36,2.7],[1,.4,1.67,0x302e28,2.1],
   [1.85,-.1,1.1,jet],[2.6,-.27,1.38,0x543b27],[3.2,-.34,1.4,dark],[4,-.42,1.17,0x4b362b],[4.7,-.53,.2,jet]
  ]:[
   [-8,0,.23,jet],[-7,.07,2.02,jet],[-5.4,.34,2.18,dark],[-4.5,.1,1.39,jet],
   [-3.4,.3,2.38,amber],[-1,.54,2.84,bee?0x97602e:dark],[.48,.36,2.46,amber],
   [1,.12,wasp?.78:1.92,dark],[2,0,wasp?.72:1.75,dark],[3,0,2,amber],[4,-.1,2.44,amber],
   [4.55,-.18,2.5,dark],[5.27,-.23,2.55,dark],[5.57,-.29,2.51,amber],[6.39,-.33,2.4,amber],
   [6.58,-.32,2.33,dark],[7.37,-.34,2.16,dark],[7.62,-.4,1.96,amber],[8.52,-.45,1.55,amber],[8.8,-.46,1.42,dark],[10,-.58,.09,jet]
  ]
  tube(rows.map(([z,y,r,c,h])=>[0,y,z,r,c,h]),bee?5:10)
  if(gnat)tube([[0,0,-2,.15,dark],[0,-.5,-5,.097,dark],[0,-1.14,-9,.052,jet]],4)
  for(const s of [-1,1]){
   if(gnat){
    tube([[s*.28,.2,-2,.4,jet],[s*.65,.46,-2.6,.41,jet],[s*.26,.2,-3,.23,jet]],8)
    tube([[s*.22,.18,-2.8,.091,dark],[s*.82,.96,-3.7,.056,jet],[s*1.6,1.32,-5,.026,jet]],4)
    for(let j=-1;j<=1;j++){
     const z=4.3*j-.56
     tube([[s*.6,-.4,j*.5,.19,dark],[s*2.9,1.25,z,.13,0xa2895d],[s*3.52,1.5,z*1.21,.11,jet],
      [s*4.71,-2.67,z*1.48,.097,dark],[s*4.92,-3.1,z*1.53,.079,0xbba482],
      [s*5.2,-5.4,z*1.65,.057,dark],[s*5.48,-6.2,z*1.84,.024,jet]],4)
    }
    continue
   }
   const z=black?-3:-6.65
   if(!bee)tube([[s*.59,.2,z-1,.03,jet],[s*1.18,.37,z,.76,jet,1.04],[s*.82,.4,z+1,.2,jet]],7)
   tube([[s*.48,.41,z,.14,dark],[s*1.13,1.46,z-1.71,.13,jet],[s*2,1.54,z-2.16,.044,jet]],3)
   for(let j=-1;j<=1;j++){
    const k=black?.71:1,f=s*k
    tube([[f,-.14,j-1,.39,dark],[f*2.9,-.93,j*1.8-1,.33,dark],
     [f*4.2,-2.64,j*2.8-.88,.24,j===1?amber:dark],[f*4.44,-3.42,j*3.39-.76,.09,jet]],3)
   }
  }
 }
 if(!bee||wings)for(const s of [-1,1]){
  const span=gnat?8:black?7:13
  const path=(u,edge)=>[s*(1+span*u*(gnat?.63:1)),(bee?0:1)+Math.sin(u*2)*2.1,span*((gnat?.99:.57)*u-.11+edge*.13*Math.sin(Math.sqrt(u)*Math.PI))]
  const at=p.length/3
  for(let j=0;j<=8;j++){
   for(const side of [-1,1])point(...path(j/8,side),j%3===0?0x897664:0xb5b3a0)
   const b=at+j*2
   if(j)for(const f of [[b-2,b-1,b],[b,b-1,b+1]])index.push(...(s>0?f:f.reverse()))
  }
  if(!bee)for(const side of [-1,.18])tube(Array.from({length:9},(_,j)=>[...path(j/8,side),.059,0x625448]),3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
