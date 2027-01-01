import {Mason,soot,oak,honey,lime} from './portsMason.js'
import {booth,memorial,services} from './portsTrades.js'
import {yard} from './shipwright.js'
import {atmosphere} from './portsAir.js'
const {sin,cos,PI}=Math

export function charter(site,palette){
 const {d,l}=site
 const p=d.lots.find(p=>p.type==='charter'),{id}=p
 const b=new Mason()
 booth(b,l)
 if(id==='west')memorial(b)
 else services(b,id,l)
 const group=b.finish(b.batches.hull?{...yard(),...palette}:palette)
 for(const air of atmosphere(b.fx))group.add(air)
 group.position.set(p.x,p.y,p.z);group.rotation.y=PI
 group.name=d.port.name+' square'
 site.root.add(group);group.updateWorldMatrix(true,true);group.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})
 return group
}

export function millSails(site,palette){
 const b=new Mason()
 b.box('oak',soot,0,-.31,-.76,.69,.62,1.8)
 for(let i=0;i<4;i++){
  const a=PI*.5*i
  const pt=(r,s)=>[r*cos(a)-s*sin(a),r*sin(a)+s*cos(a),0]
  b.beam('oak',oak,pt(0,0),pt(7.5,0),.18)
  for(let j=0;j<9;j++){
   const r=1.49+j*.64
   b.beam('oak',honey,pt(r,-.33),pt(r,1.36),.063)
   if(j===8)break
   const c=j===7?site.l.dye:lime
   b.face('canvas',c,pt(r,.04),pt(r+.61,.04),pt(r+.61,1.24),pt(r,1.24))
   b.face('canvas',c,pt(r,1.24),pt(r+.61,1.24),pt(r+.61,.04),pt(r,.04))
  }
 }
 const mill=b.finish(palette),p=site.d.lots.find(p=>p.type==='monument')
 mill.position.set(-9,p.y+13,p.z+7.11)
 mill.name='Sylhaven • the timber mill'
 site.root.add(mill)
 return mill
}

export const innNames={
 west:'The Ninth Oar',oak:'The Coppice Hen',veil:'The Copper Heron',thorn:'The Lost Spur',
 cairn:'The Broken Weight',elm:'The Fox and Key',lamp:'The Green Flame',saint:'First Light',
 salt:'The Salt Hen',kiln:'The Hollow Brick',rook:'The Empty Saddle',white:'The Last Step',
 crown:'The Founder’s Cup',bell:'The Silver Chime',pine:'The Crooked Spar',tarn:'The Eel Wife',
 drift:'The Wreck Bell',ash:'The Dancing Spark'
}
