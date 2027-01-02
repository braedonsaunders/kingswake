// The tailor sends a relaxed hand in millimetres. Bend around the
// knuckle, middle and last hinge in turn, including the nail beds.
import {Mesh,MeshStandardMaterial,BufferGeometry,BufferAttribute,Color} from 'three'
import {healing,livingHand} from './webgpu/imageSleeves.js'
import {faces,lookOf} from '../shared/looks.js'
import {barePattern} from './tailorShop.js'

const {sin,cos,min,max,abs,exp}=Math
const patterns=new Map()
const bases=[112,113,107,98],lengths=[76,87,79,50],hinges=[0,.43,.73],angles=[.81,1.19,.72]
const poses={
 fork:[.06,.07,.83,.91],kiln:[.74,.8,.55,.36],road:[.05,.28,.42,.59],cuff:[.3,.19,.14,.05],
 clap:[.66,.65,.61,.58],rod:[.03,.99,.97,.86],trail:[.3,.42,.74,.88],glint:[.07,.72,.8,.05],
 wash:[.26,.11,.17,.29],share:[.06,.14,.2,.29],
 borrow:[.05,.08,.33,.72],sound:[.1,.76,.9,1],relief:[.05,.14,.11,.08],
 watch:[.22,.08,.06,.28],shore:[.07,.33,.65,.91],homeward:[.8,.62,.37,.2],unclasp:[.26,.06,.94,.98],
 ember:[.41,.5,.59,.63],hold:[.87,.88,.79,.71],hush:[.07,.84,.93,.94],
 pin:[.02,.93,.97,.99],breakwater:[.18,.16,.09,.05],run:[.03,.04,.88,.94],
 fire:[.53,.6,.74,.82],bolt:[.03,.18,.94,1],frost:[.04,.05,.1,.14],
 mend:[.18,.22,.31,.42],light:[.1,.46,.65,.72],wake:[.17,.3,.39,.52],grip:[.97,1,1,.98]
}
const skin=new MeshStandardMaterial({name:'Bare hands',vertexColors:true,roughness:.63})
skin.kw=livingHand()
const clamp=x=>max(0,min(1,x))
export function palm(shape){
 const {position:raw,levels}=shape,g=new BufferGeometry()
 const v=new BufferAttribute(raw.slice(),3),dye=new BufferAttribute(new Float32Array(raw.length),3)
 g.setAttribute('position',v);g.setAttribute('color',dye);g.setIndex(new BufferAttribute(levels[0],1))
 const m=new Mesh(g,skin)
 m.frustumCulled=false
 const rows=[],colour=new Color(),uv=new BufferAttribute(new Float32Array(v.count*2),2)
 g.setAttribute('uv',uv)
 for(let j=0;j<raw.length;j+=3){
  const x=raw[j],y=raw[j+1],z=raw[j+2],u=-z
  const thumb=u<119&&(x< -33&&y>22||y>47)
  const finger=y>13?0:y> -17?1:y> -42-(u-115)*.3?2:3
  const base=bases[finger],length=lengths[finger]
  const tendon=exp(-((y-(29-24*finger)*(.4+u*.005))**2)/13)*clamp((x+7)/9)*clamp((114-u)/24)
  const mark=clamp(1-abs(y+.36*u-25)*.31)*clamp((u-41)*.14)*clamp((87-u)*.1)*clamp(x*.3)
  uv.setXY(j/3,1.24-u*.009,y*.018)
  rows.push({x,y,z,u,thumb,finger,base,tendon,mark,length})
 }
 // The web shared by neighbouring digits stretches only a little.
 const seam=[]
 for(let j=0;j<levels[0].length;j++){
  const a=levels[0][j],b=levels[0][j%3===2?j-2:j+1],l=rows[a],r=rows[b]
  if(b>a&&l.u>90&&(l.finger!==r.finger||l.thumb!==r.thumb||l.u>142&&l.y>24))seam.push([a*3,b*3,.009*Math.hypot(l.x-r.x,l.y-r.y,l.z-r.z)+.022])
 }
 function bend(c,s,t,who,hold){
  const gesture=poses[hold?'grip':c.key]||poses.wake,out=c.push,k=c.k
  const heat=c.key==='mend'?k:0
  const look=lookOf(who),face=faces.find(f=>f.id===look.face)
  colour.setHex(0xca8969)
  if(face?.skin)colour.multiplyScalar(.61+face.skin[0]*.57)
  if(look.people==='orc')colour.setHex(0x988462)
  if(look.people==='gral')colour.setHex(0x7f989c)
  if(look.people==='vesk')colour.setHex(0x958765)
  for(let i=0;i<rows.length;i++){
   let {x,y,z,u,thumb,finger,base,tendon,mark,length}=rows[i]
   const f=gesture[finger],tension=hold?f:(.17+(f-.17)*k+.036*sin(t*6+finger+s))*(1-out*.89)
   const nail=clamp((u-base-length*.73)/8)*clamp((x+8+(u-base)*.38)/8)
   x+=tendon*(1.3+1.8*tension)
   if(!thumb){
    if(hold)y+=(finger*5-6)*clamp((u-85)/50)
    const spread=((1.38-finger)*.114*(1-tension)+.047*sin(t*4+finger))*clamp((u-base+13)/26)
    y+=spread*max(0,u-base)
    for(let j=2;j>=0;j--){
     const p=base+length*hinges[j],d=z+p
     if(d>=0)continue
     const a=tension*angles[j]*min(1,-d/9)
     const e=x+5+(p-base)*.35
     x+=e*(cos(a)-1)+sin(a)*d;z+=d*(cos(a)-1)-sin(a)*e
    }
   }else{
    const a=clamp((-x-34)/28)*clamp((y-23)/19)
    y-=a*(hold?31:23*tension-8*out);x+=a*(hold?7:4*sin(t*4));z-=a*10*tension
   }
   const close=heat*mark*clamp((.92-k)*2.4)
   const warm=heat*.24*(.35+tendon*.69+mark+max(0,sin(t*9+u*.052))*.46)
   const shade=(.96+.035*sin(i*88))*(1-.76*close)
   dye.setXYZ(i,colour.r*shade+.13*nail+warm,colour.g*shade+.095*nail+.36*warm,colour.b*shade+.084*nail+.037*warm)
   x*=.009;z*=.009
   if(hold){
    // Work outwards from the cylinder of the haft. The staff is
    // twice as thick as a wand, so the same fist would sink through.
    const dx=x+(c.staff?.455:.37),dz=z+.843,r=Math.hypot(dx,dz)
    const space=c.staff?.284:.139
    if(r<space&&r>.0001){
     const lift=(space-r)*.74/max(r,space*.96)
     x+=dx*lift;z+=dz*lift
    }
   }
   v.setXYZ(i,x,y*.0084,z)
  }
  const p=v.array
  for(const [a,b,limit] of seam){
   const d=Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2])
   if(d>limit)for(let j=0;j<3;j++){
    const h=(p[a+j]-p[b+j])*.5*(1-limit/d)
    p[a+j]-=h;p[b+j]+=h
   }
  }
  g.computeVertexNormals();v.needsUpdate=dye.needsUpdate=true
 }
 return {m,bend}
}

export function spellHands(scene){
 let pair,cut
 return (p,c,t,grip,other,left,hand,open)=>{
  if(pair)for(const {m} of pair)m.visible=false
  healing.value.set(c?.key==='mend'?c.k:0,c?.progress||0)
  if(!p||!c&&p.waking==null&&!p.awakened)return
  const sex=lookOf(p).sex==='w'?'w':'m'
  if(!patterns.has(sex)){
   patterns.set(sex,null)
   barePattern(sex).then(q=>patterns.set(sex,q)).catch(()=>patterns.delete(sex))
  }
  const pattern=patterns.get(sex)
  if(!pattern)return
  if(cut!==sex){
   if(pair)for(const {m} of pair){scene.remove(m);m.geometry.dispose()}
   cut=sex
   pair=[palm(pattern),palm(pattern)]
   for(const {m,bend} of pair){
    bend({k:0,push:0},1,t,p,false)
    // Submit behind the eye while the signs wake, before a finger rises.
    m.position.z=4;scene.add(m)
   }
  }
  if(!c)return
  const hold=c.focus!=='hand'
  for(const [i,{m,bend}] of pair.entries()){
   const s=i?-1:1,closed=hold&&(!i||c.two)
   const bone=i?closed?left:other:grip
   if(i&&!bone.visible)continue
   m.visible=true;m.scale.x=s
   m.position.set(s*(closed?.21:.13),closed?-.8:-.03,closed?.27:.62).applyQuaternion(bone.quaternion).add(bone.position)
   m.quaternion.copy(bone.quaternion)
   if(closed){
    m.quaternion.setFromEuler(c.turn)
    m.rotateZ(-s*(c.staff?2.16:2.55));m.rotateX(-Math.PI*.5)
    m.position.set(s*(c.staff?.455:.37),0,.843).applyQuaternion(m.quaternion).add(bone.position)
   }
   bend(c,s,t,p,closed)
   if(i)bone.visible=false
   else hand.visible=open.visible=false
  }
  return pair
 }
}
