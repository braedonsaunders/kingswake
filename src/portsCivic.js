import {crew} from './peoples/index.js'
import {hallOf} from '../shared/quayRooms.js'
import * as T from 'three'
import {Mason,sides,soot,oak,honey,gilt,lime} from './portsMason.js'
import {flag} from './portsStreet.js'
import {booth,memorial,services} from './portsTrades.js'
import {lathe} from './timbers.js'
import {yard} from './shipwright.js'
import {atmosphere} from './portsAir.js'
import {towns} from '../shared/realm.js'
const {sin,cos,PI}=Math

// Lettered boards are physical boards. They stay where they were nailed
// even as a visitor walks past or turns off the interface.
export function lettering(site){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 const H=site.d.shops.length>3?2200:2048
 canvas.width=768;canvas.height=H
 const ctx=canvas.getContext('2d')
 const {d,l}=site
 const mat=new T.CanvasTexture(canvas)
 mat.colorSpace=T.SRGBColorSpace;mat.anisotropy=4
 const wood=ctx.createLinearGradient(0,0,0,160)
 wood.addColorStop(0,'#1f1613');wood.addColorStop(.35,'#503426');wood.addColorStop(1,'#201610')
 ctx.fillStyle=wood;ctx.fillRect(0,0,768,160)
 ctx.strokeStyle='#dda655';ctx.lineWidth=4;ctx.strokeRect(9,9,750,142)
 ctx.lineWidth=1;ctx.strokeRect(17,17,734,126)
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 72px Cinzel, Georgia, serif'
 ctx.fillStyle='#ffe0a0'
 ctx.fillText(l.port.name.toUpperCase(),384,86,589)
 for(const f of sides){
  ctx.save();ctx.translate(384+f*333,80);ctx.rotate(PI/4)
  ctx.strokeStyle='#f8d187';ctx.lineWidth=5;ctx.strokeRect(-10,-10,20,20)
  ctx.restore()
 }
 painting(ctx,d,l,()=>{mat.needsUpdate=true})
 {
  // And over the open door across from the inn, whatever they do in there.
  const g=ctx.createLinearGradient(0,1186,0,1275);g.addColorStop(0,'#2b1c14');g.addColorStop(.4,'#4b3121');g.addColorStop(1,'#1f1510');ctx.fillStyle=g;ctx.fillRect(0,1184,768,96)
  ctx.strokeStyle='#d9a54e';ctx.lineWidth=3;ctx.strokeRect(8,1196,752,69);ctx.font='bold 41px Cinzel, Georgia, serif';ctx.fillStyle='#ffe0a0';ctx.fillText((hallOf(l.port.id)?.name||'').toUpperCase(),384,1232,690)
 }
 const material=new T.MeshStandardMaterial({map:mat,emissiveMap:mat,emissive:0x3a2414,roughness:.5})
 const signs=new Mason()
 const draw=(x,y,z,w,h,top,bottom)=>{
  const u=(H-top)/H,v=(H-bottom)/H
  signs.face('boards',0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],1,[0,v,1,v,1,u,0,u])
 }
 // The finger post: read from the pier, and from the square behind it.
 const finger=d.finger
 if(finger&&l.lettering!==false){
  const f=finger.to,x=finger.x+f*.86,y=finger.y+2.31,w=1.5,h=.27
  for(const s of [1,-1]){
   const [t,b]=s*f>0?[936,1056]:[1056,1176],u=(H-t)/H,v=(H-b)/H,z=finger.z+s*.036,l=x-s*w/2,r=x+s*w/2
   signs.face('boards',0xffffff,[l,y-h/2,z],[r,y-h/2,z],[r,y+h/2,z],[l,y+h/2,z],1,[0,v,1,v,1,u,0,u])
  }
 }
 const gate=d.lots.find(p=>p.type==='gate')
 if(l.lettering!==false)draw(gate.x,gate.y+gate.h-(gate.style==='timber'?.74:gate.style==='castle'?2.19:.77),gate.z+2.065,4.5,.956,0,160)
 const inn=d.lots.find(p=>p.room)
 if(inn){
  const bays=Math.max(2,Math.floor(inn.w/2.43)),x=inn.x+(inn.w-.34)*(.5/bays-.5)
  ctx.fillStyle='#28160e';ctx.fillRect(0,1300,768,172)
  ctx.strokeStyle='#ce9f58';ctx.lineWidth=6;ctx.strokeRect(8,1309,752,153)
  ctx.fillStyle='#ffe1a1';ctx.font='bold 78px Georgia, serif';ctx.fillText('GUEST ROOMS',384,1387,696)
  if(l.lettering!==false)draw(x,inn.y+1.66,inn.z+inn.d/2+.35,.98,.218,1300,1472)
  draw(inn.x,inn.y+1.899,inn.z-2.588,1.71,1.461,192,822)
  if(l.lettering!==false)draw(inn.x,inn.y+2.88,inn.z+inn.d/2+1.184,2.6,.311,836,928)
 }
 const hall=d.lots.find(p=>p.hall)
 if(hall&&l.lettering!==false)draw(hall.x,hall.y+2.667,hall.z+hall.d/2+.266,2.42,.255,1190,1271)
 const who=crew(d)
 for(const [i,l] of d.shops.entries()){
  if(who(l)[1].carvedSigns)continue
  const z=l.d/2+1.192,y=2.945,t=i===3?2056:1488+144*i,w=Math.min(l.w-.55,4.36)/2,m=signs.at(l.x,l.y,l.z,l.a)
  ctx.fillStyle=({gun:'#173c39',general:'#622520',cloth:'#20344b',hardware:'#412618'})[l.shop.kind]
  ctx.fillRect(0,t,768,136)
  ctx.strokeStyle='#dda655'
  ctx.lineWidth=3
  ctx.strokeRect(8,t+7,752,121)
  ctx.fillStyle='#fff1b7'
  ctx.font='bold 59px Georgia, serif'
  ctx.fillText(l.shop.name.toUpperCase(),384,t+51,710)
  ctx.font='bold 31px Georgia, serif'
  ctx.fillText(({gun:'GUNSMITH',general:'GENERAL STORE & DRUGS',cloth:'OUTFITTER',hardware:'TOOLS & TIMBER'})[l.shop.kind]+'   ·   7 AM TO 9 PM',384,t+102,704)
  const v=(H-t-136)/H,u=(H-t)/H
  m.face('boards',0xffffff,[-w,y-.32,z],[w,y-.32,z],[w,y+.32,z],[-w,y+.32,z],1,[0,v,1,v,1,u,0,u])
 }
 const quay=d.shops.some(l=>l.row.endsWith('0'))
 ctx.fillStyle='#352018'
 ctx.fillRect(0,1920,768,128)
 ctx.fillStyle='#ffe0a0'
 ctx.font='bold 42px Georgia, serif'
 ctx.fillText('GUNS  ·  PROVISIONS  ·  DRUGS',384,1959,706)
 ctx.font='bold 34px Georgia, serif'
 ctx.fillText(d.shops.length>3?'ON THE QUAY     /     CLOTHES & HARDWARE IN THE SQUARE':(quay?'ON THE QUAY':'UP THE STREET')+'     /     CLOTHIERS IN THE SQUARE',384,2010,715)
 if(!l.carvedSigns)draw(gate.x,gate.y+gate.h-(gate.style==='timber'?1.55:gate.style==='castle'?3:1.58),gate.z+2.07,4.25,.68,1920,2048)
 const board=new T.Mesh(signs.batches.boards.geometry(),material)
 board.name=d.port.name+' • '+towns[d.port.id].bench
 board.receiveShadow=true
 site.root.add(board);board.updateWorldMatrix(true,false);board.matrixAutoUpdate=false;board.matrixWorldAutoUpdate=false
 return {board,dispose(){material.dispose();mat.dispose();board.geometry.dispose();board.removeFromParent()}}
}

// The charter desk is present from the first landing. Sealed petitions
// leave a permanent, visible change on it for everyone in the shared world.
export function charter(site,won,palette){
 const {d,l}=site
 const p=d.lots.find(p=>p.type==='charter'),{id}=p
 const b=new Mason()
 booth(b,l)
 if(id==='west')memorial(b,won)
 else services(b,id,l)
 if(won){
  flag(b,2.08,3.16,0,2.63,2.04,l.dye)
  lathe(b,'brass',gilt,0,3.23,0,[[.2,0],[.2,.03],[.12,.06],[.08,.13],[.15,.24],[.16,.34],[.1,.44],[.03,.5],[.0001,.56]],14)
  for(const f of sides){
   if(l.candle)l.candle(b,f*2.06,3,.2,2)
   else b.lamp(f*2.06,3,.2,1.1,{glow:2})
  }
 }
 const group=b.finish(b.batches.hull?{...yard(),...palette}:palette)
 for(const air of atmosphere(b.fx))group.add(air)
 group.position.set(p.x,p.y,p.z);group.rotation.y=PI
 group.name=towns[id].bench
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
 crown:'The King’s Cup',bell:'The Silver Chime',pine:'The Crooked Spar',tarn:'The Eel Wife',
 drift:'The Wreck Bell',ash:'The Dancing Spark'
}

// The sign in the taproom: an oil painting in a gilt slip, and the name on a
// painted ribbon beneath. Bare varnished oak shows until the picture arrives.
function painting(ctx,d,l,done){
 const name=innNames[d.port.id].toUpperCase(),board=(image)=>{
  ctx.save();ctx.translate(0,192)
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
 ctx.fillStyle='#231612';ctx.fillRect(0,836,768,92)
 ctx.fillStyle='#ffe1a3';ctx.font='bold 58px Cinzel, Georgia, serif'
 ctx.fillText(name,384,883,671)
 // Once pointing right, once pointing left.
 for(const [i,f] of [1,-1].entries()){
  const y=936+i*120,a=384+f*318
  const w=ctx.createLinearGradient(0,y,0,y+120);w.addColorStop(0,'#4a3222');w.addColorStop(.5,'#5a3e2b');w.addColorStop(1,'#3c281c')
  ctx.fillStyle=w;ctx.fillRect(0,y,768,120)
  ctx.fillStyle='#ffe1a3';ctx.font='bold 54px Cinzel, Georgia, serif';ctx.fillText(name,384-f*48,y+46,560)
  ctx.fillStyle='#d8b47c';ctx.font='italic 30px Lora, Georgia, serif';ctx.fillText('supper · beds · cards · the door is open',384-f*48,y+93,560)
  ctx.strokeStyle='#ffd58a';ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.beginPath();ctx.moveTo(a-f*38,y+60);ctx.lineTo(a+f*36,y+60);ctx.moveTo(a+f*8,y+32);ctx.lineTo(a+f*36,y+60);ctx.lineTo(a+f*8,y+88);ctx.stroke()
 }
 const image=new Image()
 image.onload=()=>{board(image);done()}
 image.src='/art/inns/'+d.port.id+'.webp'
}
