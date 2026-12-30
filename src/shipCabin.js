import {angle,swing} from '../shared/swing.js'
import {Mason} from './portsMason.js'
import {cabinBase,cabinOf} from '../shared/cabins.js'
import {furnish} from './furnishings.js'
import {glaze} from './timbers.js'

const oak=0x95603c,walnut=0x553720,maple=0xce9c6e,gilt=0xd4a558,cream=0xf3dab0
// The raised hood only covers the flight on shallow hulls. The sole, lining,
// coamings and door frame share the hull batch, including when seen from shore.
export function shipCabin(root,b,s,palette,lights=[]){
 const c=cabinOf(s.hull),{f,x,w,z,sill,floor,run,low,ceiling,end,wide}=c
 const W=f.width(f.quarter)-.11,H=f.floorY,top=sill+1.93,L=x-w,R=x+w
 const panel=(l,r,y,t,d,color=oak)=>{
  if(t<=y||r<=l)return
  const n=Math.ceil((r-l)/.22),a=(r-l)/n
  for(let i=0;i<n;i++)b.box('oak',color,l+a*(i+.5),y,d,a,t-y,.092,.8+(i*7%5)*.035)
 }
 panel(-W,L,floor-.01,H,z);panel(R,W,floor-.01,H,z)
 panel(L,R,top,H,z)
 b.box('oak',walnut,x,floor-.05,z,w*2,sill-floor,.09)
 for(const a of [L-.048,R+.048]){
  b.box('oak',walnut,a,sill-.05,z,.10,2.1,.17)
  b.box('oak',maple,a,sill,z-.09,.028,1.94,.022)
 }
 b.box('oak',walnut,x,top,z,w*2+.26,.13,.2)
 b.box('brass',gilt,x,top+.04,z-.11,w*2+.3,.024,.025)
 const cut=z+run+.18
 if(low){
  const rise=top+.13-H
  for(const a of [L-.05,R+.05])b.box('oak',oak,a,H-.05,(z+cut)/2,.095,rise+.05,cut-z)
  panel(L-.09,R+.09,H-.05,top+.13,cut)
  b.box('oak',walnut,x,top+.13,(z+cut)/2,w*2+.29,.08,cut-z+.24)
  for(const a of [L,R])b.box('brass',gilt,a,top+.21,(z+cut)/2,.045,.025,cut-z+.16)
 }
 const door=new Mason(),leaves=6
 for(let j=0;j<leaves;j++)door.box('oak',0x97412d,(j+.5)*2*w/leaves,0,0,2*w/leaves-.003,1.925,.06)
 for(const a of [-1,1]){
  for(const h of [.2,1.61])door.box('plain',0x342d25,w*.74,h,a*.04,w*1.48,.065,.02)
  for(const h of [.1,.84,1.8])door.box('oak',walnut,w,h,a*.033,w*1.96,.065,.028)
  door.box('brass',gilt,2*w-.13,.93,a*.05,.08,.23,.025)
  door.box('brass',gilt,2*w-.16,1.04,a*.092,.17,.036,.074)
 }
 const pivot=door.finish(palette)
 pivot.position.set(L,sill,z-.09)
 pivot.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
 root.add(pivot)
 const steps=Math.ceil((sill-floor)/.18)
 for(let i=0;i<steps;i++){
  const y=c.height(z+i*run/steps)
  b.box('oak',maple,x,floor-.045,z+(i+.5)*run/steps,2*w,y-floor+.04,run/steps)
 }
 const width=t=>f.width(t/f.half)-.18
 const n=Math.ceil((end-z)/.8)
 for(let i=0;i<n;i++){
  const a=z+(end-z)*i/n,d=z+(end-z)*(i+1)/n,A=width(a),D=width(d)
  b.box('oak',i%2?maple:0xc49163,0,floor-.085,(a+d)/2,2*A,.085,d-a)
  for(const side of [-1,1]){
   const l=side*A,r=side*D
   b.beam('oak',oak,[l,(floor+ceiling)/2,a],[r,(floor+ceiling)/2,d],ceiling-floor,.075)
   b.box('oak',walnut,l,floor,a,.105,ceiling-floor,.1)
   for(const h of [.1,.97])b.beam('oak',maple,[l*.974,floor+h,a],[r*.974,floor+h,d],.07,.065)
  }
  if(!low||a>cut){
   b.box('oak',walnut,0,ceiling-.082,a,A*2,.19,.116)
   b.box('oak',cream,0,ceiling,(a+d)/2,2*A,.074,d-a)
  }else{
   for(const [l,r] of [[-A,L],[R,A]])if(r>l)b.box('oak',cream,(l+r)/2,ceiling,(a+d)/2,r-l,.074,d-a)
  }
 }
 panel(-wide,wide,floor,ceiling+.12,end)
 const panes=Math.max(1,Math.floor(wide*1.76))
 for(let i=0;i<panes;i++){
  const a=wide*(1-(2*i+1)/panes),u=wide*.78/panes
  b.box('oak',walnut,a,floor+.91,end-.067,2*u+.09,.89,.062)
  const pane=b.at(a,floor+.985,end-.103,Math.PI)
  glaze(pane,0,0,.005,u*2,.72)
  for(const v of [0,.34,.72])pane.box('oak',maple,0,v,.027,2*u+.05,.035,.05)
  pane.box('oak',maple,0,0,.03,.031,.72,.045)
 }
 b.box('oak',maple,0,floor+.89,end-.088,2*wide,.055,.21)
 // Lanterns on hooks under the beams, one each side, clear of anybody's head.
 const hung=c.span>1.1?[[-.52,-.6],[.52,.55]]:[[-.5,0]]
 for(const [e,t] of hung){
  const X=e*width(c.centre+t*c.span),Z=c.centre+t*c.span,q=.72,y=ceiling-.07
  b.put('shiplamp',X,y-.5*q,Z,e*2,q)
  lights.push(['wick',X,y-.4*q,Z,.05*q,.1*q],['halo',X,y-.25*q,Z,1.7])
 }
 let contents,last,rot=0
 const update=(ship,dt,far)=>{
  const want=angle*swing(ship.cabinOpen,ship.cabinMotion)
  if(want!==rot){rot=want;pivot.rotation.y=want;pivot.updateMatrix()}
  if(far>48){if(contents)contents.visible=contents.matrixWorldAutoUpdate=false;return}
  if(contents)contents.visible=contents.matrixWorldAutoUpdate=true
  const list=cabinBase(ship).furniture,key=list.map(f=>f.id+'/'+f.rev).join(',')
  if(last===key)return
  last=key
  if(contents){
   root.remove(contents)
   for(const m of contents.children)if(m.isMesh&&!m.isInstancedMesh)m.geometry.dispose()
  }
  const m=new Mason()
  furnish(m.at(c.bed.x,floor,c.bed.z),'cot')
  furnish(m.at(c.box.x,floor,c.box.z),'chest')
  if(c.span>=1.3)furnish(m.at(0,floor,c.centre),'runner')
  for(const f of list)furnish(m.at(f.x,floor,f.z,f.r*Math.PI/2),f.kind)
  contents=m.finish(palette)
  contents.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
  root.add(contents)
 }
 return {update,lamp:[0,ceiling-.55,c.centre]}
}
