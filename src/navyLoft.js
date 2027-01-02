import {spars,form} from '../shared/hullDeck.js'
import {MathUtils} from 'three'
import {pi,tau} from '../shared/navy.js'

// What a ship shows of herself: the badge on her sail, and how her yards stand.
const {abs}=Math,sides=[-1,1]
export function heraldry(c,crest,paint,trim){
 c.fillStyle=paint;c.strokeStyle=paint
 function line(path,w,fill=false){
  c.beginPath()
  path.forEach(([x,y])=>c.lineTo(x,y))
  if(fill){c.closePath();c.fill()}
  else{c.lineWidth=w;c.stroke()}
 }
 function circle(x,y,r,w){
  c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
 }
 if(crest==='sun'){
  circle(0,-24,61,19)
  for(let i=0;i<16;i++){
   c.save();c.translate(0,-24);c.rotate(tau*i/16)
   line([[-11,-76],[0,i%2?-106:-137],[11,-76]],0,true);c.restore()
  }
  c.fillStyle=trim
  for(let i=0;i<2;i++){
   const y=57+35*i
   line([[-147,y-22],[0,y+7],[147,y-22],[0,y+35]],0,true)
  }
 }else if(crest==='tusks'){
  for(const e of sides){
   c.save();c.scale(e,1)
   c.fill(new Path2D('M8 124Q168 50 128 -142Q206 62 16 166ZM16 42L40 -98L94 -57L51 -58Z'))
   c.restore()
  }
  line([[0,-167],[20,-109],[0,23],[-20,-109]],0,true)
 }else if(crest==='anvil'){
  line([[-174,-56],[151,-56],[151,-22],[112,-22],[112,6],[64,6],[44,74],[118,102],[118,128],[-97,128],[-97,102],[-31,74],[-47,6],[-111,-6]],0,true)
  line([[-59,-84],[0,-151],[59,-84]],19)
  c.fillStyle=trim;line([[-21,-34],[3,8],[27,-34]],0,true)
 }else if(crest==='star'){
  circle(0,0,103,10)
  for(let i=0;i<8;i++){
   c.rotate(pi/4);const l=i%2?162:120
   c.fillStyle=paint;line([[-28,-23],[0,-l],[0,-15]],0,true)
   c.fillStyle=trim;line([[28,-23],[0,-l],[0,-15]],0,true)
  }
  circle(0,0,18,8)
 }else if(crest==='pie'){
  // A magpie going over, with a ring in its beak.
  c.save();c.translate(6,-6);c.rotate(-.12)
  const shape=(p,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.closePath();c.fill()}
  shape([-22,20,-60,60,-104,150,-86,158,-66,150,-40,90,14,44],paint)
  shape([-30,-4,-96,-26,-168,-112,-120,-96,-128,-140,-86,-112,-92,-156,-44,-106,-20,-60,20,-20],paint)
  shape([10,-10,56,-74,60,-164,88,-120,112,-150,112,-104,146,-118,124,-60,96,-6,34,24],paint)
  shape([-44,30,-30,-20,24,-26,60,-34,92,-10,108,2,96,16,60,34,20,60,-20,62,-44,30],paint)
  shape([-14,42,14,22,54,20,40,48,4,54,-10,54,-14,42],trim)
  for(const [x,y,a] of [[-92,-84,-.9],[86,-96,.5]]){c.save();c.translate(x,y);c.rotate(a);shape([-10,34,-22,-8,0,-34,22,-8,10,34],trim);c.restore()}
  shape([98,-2,124,2,134,12,116,14,98,12],trim)
  c.strokeStyle=trim;c.lineWidth=7;c.beginPath();c.arc(140,30,15,0,tau);c.stroke();c.restore()
 }else if(crest==='fir'){
  circle(0,-4,134,8)
  line([[0,-159],[0,157]],16)
  for(const i of [0,1,2])for(const s of sides){
   const y=i*65-163,w=47+27*i
   line([[0,y],[s*w*.48,y+55],[s*w,y+87],[s*w*.35,y+80],[0,y+61]],0,true)
  }
 }
}
// Ease the automatic yards through centre when sailing into the wind.
// The simulation's requested angle wraps from +75° to -75° here. Apply
// this visual transition to the rig and its reflection, never manual trim.
export function visualTrim(s,flow){
 const ease=s.trim==null?MathUtils.smoothstep(pi-abs(flow.rel),0,.19):1
 return flow.trim*pi/180*ease
}

export function sailPlan(s,h,i){
 const q=spars(s.hull)[i]
 if(!q.width)return {...q}
 // Native cuts stay on the lake rig. A wing keeps its swept foot even
 // under broader yards, and the topsails keep their separate courses.
 const rig=s.fit.rig,wing=q.cut==='wing',tops=s.hull==='crown'||s.hull==='frigate'&&i<2||s.hull==='scow'
 const cut=wing?'wing':rig==='square'?'square':rig==='lateen'&&!tops?'lateen':q.cut
 // Kiln slings a short yard off centre to keep even a full belly of
 // canvas and the ends of the yard to port of the hot flues.
 const kiln=s.hunt==='match'
 const wide=kiln?.8:rig==='square'?1.08:rig==='lateen'&&!s.hunt?.91:1
 // The long foot of a wing sweeps across the quarterdeck when
 // close-hauled. Leave the helmsman's full eye height under it.
 const low=q.cut==='wing'?form(s.hull).floorY+2.35:h.H+(i===2||q.z>h.L*.2?3.1:2.25)
 return {...q,cut,width:q.width*wide,offset:kiln?-q.width*wide*.32:0,head:q.height*.907,fall:Math.min(q.height*.631,q.height*.907-low)}
}
