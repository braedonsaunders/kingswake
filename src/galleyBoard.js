import {crowns} from '../shared/purse.js'
import * as T from 'three'
import {ports} from '../shared/harbors.js'
import {callsAt,fare} from '../shared/galleys.js'
import {headOf} from '../shared/ferries.js'
import {shores} from '../shared/harbors.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
// The board at the end of every pier: which aunt is next, where she is going,
// and how long you have got. One board, always at the pier you are nearest.
const {hypot,floor,ceil}=Math
export function timeBoard(root,chart,g){
 let made=null,at=null,said='',spots=new Map()
 // On the right hand going out, clear of whatever stands there.
 function spot(port){
  let s=spots.get(port.id);if(s!==undefined)return s
  const h=headOf(chart,port.id);s=null
  if(h){const {D,front}=h,side=h.pier?.w?h.pier.w/2-.62:3.1
   for(const z of [front-3.4,front-5.2,front-7.4,front-9.6,front-12]){for(const f of [1,-1]){if([[0,0],[-.7*f,0],[-1.2*f,0],[0,.8],[0,-.8]].some(([a,b])=>D.blocked(f*side+a,z+b)))continue;const w=D.world(f*side,z);s={port:port.id,x:w.x,z:w.z,y:D.level(f*side,z),a:-D.yaw-f*Math.PI/2,f};break}if(s)break}}
  spots.set(port.id,s);return s
 }
 function make(){
  const b=new Mason(),wood=0x5b3a20,gold=0xd9a441
  for(const x of [-.72,.72]){b.box('oak',wood,x,0,0,.1,2.32,.1);b.box('oak',wood,x,2.32,0,.15,.05,.15);b.box('plain',0x2a2622,x,0,0,.14,.12,.14)}
  b.box('oak',wood,0,.86,0,1.36,1.3,.05);b.box('oak',wood,0,2.2,0,1.66,.07,.2);b.box('oak',wood,0,.8,0,1.5,.06,.1)
  b.box('brass',gold,0,2.086,.028,1.3,.014,.012);b.box('brass',gold,0,.92,.028,1.3,.014,.012)
  for(const x of [-.72,.72]){
   b.box('oak',wood,x,2.37,0,.095,.08,.095)
   b.box('brass',gold,x,2.45,0,.052,.062,.052)
   for(const y of [.92,2.09])b.box('brass',gold,x,y,.05,.037,.037,.012)
  }
  const o=b.finish(yard());o.name='Galley times';o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
  const c=document.createElement('canvas');c.width=1536;c.height=1408;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const face=new T.Mesh(new T.PlaneGeometry(1.24,1.137),new T.MeshStandardMaterial({map,roughness:.92}));face.position.set(0,1.51,.031);face.receiveShadow=true;o.add(face);root.add(o)
  made={o,c,map}
 }
 function paint(time){
  const {c,map}=made,k=c.getContext('2d'),list=callsAt(at.port,time,g.w?.province?.galley||{},5)
  k.setTransform(2,0,0,2,0,0);k.fillStyle='#efd59c';k.fillRect(0,0,768,704)
  for(let i=0;i<900;i++){k.fillStyle=i%2?'#fff6db0c':'#75421909';k.fillRect((i*97)%768,(i*211)%704,120,2)}
  const ink='#28150c',red='#772d18'
  k.strokeStyle=red;k.lineWidth=3;k.strokeRect(13,13,742,678);k.lineWidth=1;k.strokeRect(19,19,730,666)
  for(const x of [16,752])for(const y of [16,688]){k.fillStyle=red;k.beginPath();k.moveTo(x-10,y);k.lineTo(x,y-11);k.lineTo(x+10,y);k.lineTo(x,y+11);k.fill()}
  k.textAlign='center';k.fillStyle=red;k.font='600 52px Cinzel, Georgia';k.fillText(shores[at.port].name,384,77,670)
  k.font='italic 33px Lora, Georgia';k.fillText('Galley sailings',384,126)
  for(const x of [59,536])k.fillRect(x,115,173,2)
  list.forEach((q,i)=>{
   const y=189+i*94,d=q.at-time
   k.fillStyle='#'+q.ship.round.sash.toString(16).padStart(6,'0')
   k.beginPath();k.moveTo(49,y-27);k.lineTo(78,y-27);k.lineTo(78,y-5);k.lineTo(64,y+6);k.lineTo(49,y-5);k.closePath();k.fill();k.strokeStyle=ink;k.lineWidth=2;k.stroke()
   k.textAlign='left';k.fillStyle=ink;k.font='600 39px Lora, Georgia';k.fillText(q.ship.name,99,y,416)
   k.font='italic 31px Lora, Georgia';k.fillText('for '+shores[q.to].name,99,y+35,555)
   k.textAlign='right';k.font='600 35px Lora, Georgia';k.fillStyle=d<=0?red:ink;k.fillText(d<=0?'Boarding':d<55?'Due now':ceil(d/60)+' min',713,y,182)
  })
  k.textAlign='center';k.font='italic 28px Lora, Georgia';k.fillStyle=red;k.fillRect(58,625,652,2);k.fillText('Wave her in. Pay '+crowns(fare)+' aboard.',384,665);map.needsUpdate=true
 }
 return {
  update(x,z,time){
   let best=null,d=260;for(const p of ports){const r=hypot(p.x-x,p.z-z);if(r<d){d=r;best=p}}
   const s=best&&spot(best);if(!s){if(made)made.o.visible=false;at=null;return}
   if(!made)make();if(at!==s){at=s;said='';made.o.position.set(s.x,s.y,s.z);made.o.rotation.y=s.a}
   made.o.visible=true;const key=floor(time/7)+at.port;if(key!==said&&(d<90||!said)){said=key;paint(time)}
  },
  near(q){return at&&!q.deck&&hypot(at.x-q.x,at.z-q.z)<2.3&&Math.abs(at.y-q.y)<1.2?at:null},
  get at(){return at}
 }
}
