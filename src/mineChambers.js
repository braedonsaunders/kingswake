import * as T from 'three/webgpu'
import {Mason,pigments,tau} from './portsMason.js'
import {hash} from './timbers.js'
import {square} from '../shared/lakeside.js'

// A cluster grows from one crack. Flat sides and pointed caps return
// the lamp at different angles as a traveller walks round the room.
function quartz(m,x,y,z,i,down=false){
 for(let j=0;j<6;j++){
  const a=2.4*j+i,b=m.at(x,y,z,a)
  const h=(.34+1.16*hash(i,j))*(1-j*.07),lean=.14+j*.133,w=.028+h*.057
  const col=[0x4283b6,0x97c3dd,0x9baecf,0x455e9d,0x98b6dd,0x5978bd]
  function edge(k,t){
   const p=k*tau/6,r=w*(1-.22*t)
   return [Math.cos(p)*r,(down?-1:1)*(-.16+t*h),Math.sin(p)*r+lean*t*h]
  }
  for(let k=0;k<6;k++){
   const p=edge(k,1),q=edge(k+1,1)
   const t=.62+.31*hash(i+j,k),u=edge(k+1,t),v=edge(k,t)
   b.face('quartz',col[(k+j)%6],edge(k+1,0),edge(k,0),v,u,.51+.38*hash(i,k))
   b.face('quartz',col[(k+j)%6],u,v,p,q,1.16)
   b.face('quartz',col[(k+1)%6],q,p,[.035,(down?-1:1)*(h+w*(1.26+hash(j))-.16),h*lean])
  }
 }
}

// The rock has split through the chambers of a straight shell.
// Two missing sections, a broken lip and loose stem discs beside it.
function shell(m){
 const b=m.at(-.18,.015,-.04,-.61)
 for(let j=0;j<19;j++){
  if(j===5||j===14)continue
  const x=.07*j-.63,z=.013*Math.sin(.41*j),w=.033+.007*j
  const c=j%3===0?0x837e70:0x9b9787
  for(const side of [-1,1]){
   if(side===1&&j>15)continue
   const p=[x,.009,z+w*side],q=[x+.066,.009,z+(w+.007)*side]
   const r=[x+.038,.016,z],s=[x+.106,.016,z]
   b.face('plain',c,p,r,s,q,.6+.32*hash(j,side))
   b.face('plain',c,q,s,r,p,.6+.32*hash(j,side))
   b.tube('plain',0xb1a791,[p,[x+.015,.022,z+w*.58*side],r],.008,5)
   b.tube('plain',0x827b69,[p,q],.009,5)
  }
 }
 for(let i=0;i<12;i++){
  const x=.86*(hash(7,i)-.5),z=.74*(hash(i)-.5),r=.009+.024*hash(i,3)
  if(Math.abs(z)<.14)continue
  b.round('plain',0x8b8378,x,-.017,z,r,.032,r,9)
  b.round('plain',0x423d36,x,.015,z,r*.38,.002,r*.38,5)
 }
}

function working(m,book){
 const timber=0x443d38
 for(const z of [-1.1,1.1]){
  for(const s of [-1,1])m.box('oak',timber,s*1.23,-.06,z,.17,3.5,.19)
  m.box('oak',0x564338,0,2.32,z,2.84,.24,.22)
 }
 for(let j=-3;j<=3;j++)m.at(0,0,j*.43,hash(j)*.16).box('oak',timber,0,-.05,0,1.13,.1,.17)
 const b=m.at(.15,0,-1.23,-.25)
 for(const s of [-1,1])b.box('oak',timber,s*.37,0,0,.09,.64,.47)
 for(const s of [-1,0,1])b.box('oak',0x59483d,0,.64,s*.17,1.05,.055,.161)
 if(!book)return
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
export function chambers(scene,chart){
 const root=new T.Group(),models=new Map()
 root.userData.mineKeep=true;scene.add(root)
 let tile,level,version
 function model(e){
  const m=new Mason(),{palette}=pigments()
  const {x,y,z,discovery:kind}=e
  if(kind==='crystal'){
   palette.quartz=new T.MeshStandardMaterial({name:'Quartz',vertexColors:true,roughness:.16,metalness:.14,side:T.DoubleSide})
   for(let i=0;i<15;i++){
    const a=tau*(i+.73*hash(i))/15,dx=Math.sin(a),dz=Math.cos(a)
    const wall=chart.ray({x,y:y-.55,z},{x:dx,y:0,z:dz},5)
    if(wall&&hash(63,i)>.29)quartz(m,wall.x-x-dx*.38,0,wall.z-z-dz*.38,i)
    if(i%2)continue
    const u=dx*(.7+hash(i)),v=dz*(.7+hash(i))
    const roof=chart.ray({x:x+u,y,z:z+v},{x:0,y:1,z:0},5)
    if(roof)quartz(m,u,roof.y-e.lo,v,i+1,true)
   }
  }else if(kind==='fossil')shell(m)
  else working(m,kind==='book')
  const obj=m.finish(palette)
  obj.position.set(x,e.lo,z)
  root.add(obj)
  return obj
 }
 return eye=>{
  const key=square(eye.x,eye.z),band=Math.floor(eye.y/8)
  if(tile===key&&level===band&&version===chart.version)return
  tile=key;level=band;version=chart.version
  const wanted=new Set()
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const cuts=chart.map.get(square(eye.x+i*16,eye.z+j*16))
   if(cuts)for(const e of cuts)if(e.discovery&&Math.abs(e.y-eye.y)<24&&['crystal','book','working','fossil'].includes(e.discovery))wanted.add(e)
  }
  for(const [e,obj] of models)if(!wanted.has(e)){
   obj.traverse(o=>{o.geometry?.dispose();if(o.material?.name==='Quartz')o.material.dispose()})
   root.remove(obj);models.delete(e)
  }
  for(const e of wanted)if(!models.has(e))models.set(e,model(e))
 }
}
