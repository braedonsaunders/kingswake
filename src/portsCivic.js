import * as T from 'three'
import {asset} from './asset.js'
import {enqueue,bump,PRI} from './streamQueue.js'
import {queueUpload} from './surfaces.js'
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

export function sailFrame(b,dye){
 b.box('oak',soot,0,-.31,-.76,.69,.62,1.8)
 for(let i=0;i<4;i++){
  const a=PI*.5*i
  const pt=(r,s)=>[r*cos(a)-s*sin(a),r*sin(a)+s*cos(a),0]
  b.beam('oak',oak,pt(0,0),pt(7.5,0),.18)
  for(let j=0;j<9;j++){
   const r=1.49+j*.64
   b.beam('oak',honey,pt(r,-.33),pt(r,1.36),.063)
   if(j===8)break
   const c=j===7?dye:lime
   b.face('canvas',c,pt(r,.04),pt(r+.61,.04),pt(r+.61,1.24),pt(r,1.24))
   b.face('canvas',c,pt(r,1.24),pt(r+.61,1.24),pt(r+.61,.04),pt(r,.04))
  }
 }
}
export function millSails(site,palette){
 const b=new Mason()
 sailFrame(b,site.l.dye)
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
 drift:'The Wreck Bell',ash:'The Dancing Spark',powder:'The Soft Shoe'
}

// One small painted board per visited inn. Rebuilding a ward reuses its texture.
// The carved slip and name are visible while the canvas waits for its oil.
const signs=new Map()
export function innSign(id){
 if(signs.has(id))return signs.get(id)
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=634
 const ctx=canvas.getContext('2d')
 const name=innNames[id].toUpperCase(),board=(image)=>{
  ctx.save()
  const g=ctx.createLinearGradient(0,0,0,630);g.addColorStop(0,'#4a3322');g.addColorStop(1,'#2c1c13')
  ctx.fillStyle=g;ctx.fillRect(0,0,768,634)
  if(image)ctx.drawImage(image,0,20,640,488,26,26,716,546)
  ctx.lineWidth=11;ctx.strokeStyle='#6d4a1f';ctx.strokeRect(20,20,728,558)
  ctx.lineWidth=5;ctx.strokeStyle='#e3b35c';ctx.strokeRect(20,20,728,558)
  const w=560,y=540
  ctx.fillStyle='#14100d';ctx.beginPath();ctx.moveTo(384-w/2-44,y+14);ctx.lineTo(384-w/2,y);ctx.lineTo(384+w/2,y);ctx.lineTo(384+w/2+44,y+14);ctx.lineTo(384+w/2+22,y+43);ctx.lineTo(384+w/2+44,y+76);ctx.lineTo(384-w/2-44,y+76);ctx.lineTo(384-w/2-22,y+43);ctx.closePath();ctx.fill()
  ctx.lineWidth=3;ctx.strokeStyle='#d9a54e';ctx.stroke()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffdf9c';ctx.font='bold 47px Cinzel, Georgia, serif'
  ctx.fillText(name,384,y+41,520)
  ctx.restore()
 }
 board()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const material=new T.MeshStandardMaterial({name:'Inn painting',map,vertexColors:true,roughness:.82})
 signs.set(id,material)
 // When the player starts inside, a busy quay can starve the two
 // pictures for many seconds behind the crowd and its clothes.
 bump('materials:prints',PRI.NEAR)
 enqueue({key:'inn:'+id,priority:PRI.FIRST,run:async()=>{
  const image=new Image()
  image.src=asset('/art/inns/'+id+'.webp')
  await image.decode()
  queueUpload(()=>{board(image);map.needsUpdate=true},'Inn painting',{urgent:true})
 }}).catch(e=>console.warn('Inn painting',id,e.message))
 return material
}
