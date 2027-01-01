import {wovenRug} from './settle/rooms.js'
import {valuableModel} from './valuables.js'
import {sides,oak,soot,honey,brass,gilt} from './portsMason.js'
import {barKeys} from '../shared/banking.js'

const iron=0x343237,pewter=0xb1bac0
function balance(root,b,z){
 const x=.68,m=b.at(x,1.04,z)
 m.box('oak',soot,0,0,0,1.31,.063,.51)
 m.box('canvas',0x214940,0,.063,0,1.26,.006,.47)
 for(const [h,r,d,t] of [[.07,.116,.07,.078],[.14,.038,.72,.029],[.81,.082,.05,.044],[.86,.043,.1,.007]])
  m.round('brass',gilt,0,h,0,r,d,t)
 m.box('brass',brass,0,.77,0,.94,.042,.055)
 m.beam('brass',gilt,[0,.8,.07],[0,.52,.07],.017)
 for(const f of sides){
  const pan=m.at(f*.44,0,0)
  for(const r of [0,2.094,-2.094])pan.beam('brass',brass,[0,.79,0],[.198*Math.sin(r),.235,.198*Math.cos(r)],.009)
  pan.round('brass',brass,0,.18,0,.131,.055,.204,24)
  pan.round('brass',gilt,0,.235,0,.207,.009,.207,24)
 }
 for(let i=0;i<4;i++){
  const h=.13-i*.023
  m.round('brass',brass,.44+(i%2-.5)*.113,.244,i<2?-.064:.064,.052,h,.038)
 }
 const bars=root.userData.pans={}
 for(const k of barKeys){
  const bar=bars[k]=valuableModel(k)
  bar.geometry.userData.shared=true
  bar.rotation.x=-Math.PI/2
  bar.scale.setScalar(1.48)
  bar.position.set(x-.44,1.314,z)
  bar.visible=false
  root.add(bar)
 }
}

// A locked grille, two stone returns and a full-depth bay. The rail in
// front keeps customers on the public side even when the clerk is away.
function vault(b,l,front){
 const {bank}=l.shop,gral=bank==='gral',elf=bank==='elf'
 const stone=gral?0x494e59:elf?0xc7b799:0x887867,trim=elf?0x356054:gral?0x374251:0x673a24
 const X=l.w/2-.39,back=-l.d/2+.42,depth=front-back,mid=(front+back)/2
 const gate=b.at(1.16,0,front)
 for(const f of sides){
  const w=X-1.05-f*1.16
  b.box('stone',stone,1.16+f*(1.05+w/2),.02,front,w,3.16,.25)
  b.box('stone',stone,f*(X-.12),.02,mid,.23,3.16,depth)
  gate.box('oak',trim,f*1.04,0,.14,.19,2.76,.28)
  for(const y of [.02,.32,2.19,2.5])gate.box('brass',brass,f*1.04,y,.16,.23,.067,.31)
  if(elf){
   for(let i=0;i<3;i++)gate.tube('brass',gilt,[[f*1.06,.37,.31],[f*(.93+i*.13),1.95,.32],[f*.82,2.43,.33],[0,2.98,.32]],.021,6)
  }else if(gral){
   for(let i=0;i<6;i++)gate.round('stone',stone,f*1.36,i*.439,.25,.22,.42,.23,7)
  }
 }
 gate.box('stone',stone,0,2.47,0,2.12,.72,.29)
 gate.box('oak',trim,0,2.51,.19,2.4,.22,.2)
 for(let i=-5;i<=5;i++){
  gate.round('plain',iron,i*.185,.02,0,.029,2.49,.029,8)
  for(const y of [.37,1.05,2.17])gate.round('brass',brass,i*.185,y,0,.048,.084,.047,8)
 }
 for(const y of [.23,1.13,2.27])gate.box('plain',iron,0,y,0,2.08,.067,.086)
 gate.box('brass',brass,.61,1,.055,.32,.31,.09)
 gate.box('plain',soot,.61,1.09,.108,.04,.114,.01)
 for(const y of [.63,1.17,1.72]){
  b.box('oak',oak,1.16,y,back+.42,2.68,.077,.66)
  for(let i=-3;i<=3;i++)for(let j=0;j<3-Math.abs(i%2);j++){
   const x=1.16+i*.343
   b.box('brass',i%3===0?pewter:gilt,x,y+.08+j*.082,back+.51,.31-.04*j,.079,.2)
  }
 }
 b.lamp(1.16,2.48,front-.42,1,{glow:2.3})
 b.put('crate',-.69,.02,back+.49,.1,.7)
 // A wall of individual packets behind the clerk.
 const width=X-.64,count=Math.floor(width/.56),bay=width/count
 const drawers=b.at(-X+.2,0,front+.19)
 drawers.box('oak',soot,width/2,.08,0,width,2.47,.25)
 for(let i=0;i<count;i++)for(let j=0;j<7;j++){
  const x=(i+.5)*bay,y=.128+j*.34
  drawers.box('oak',bank==='human'?(i+j)%3?honey:oak:trim,x,y,.14,bay-.031,.31,.095)
  drawers.box('brass',brass,x,y+.139,.2,.19,.079,.038)
  drawers.box('canvas',0xe0cc98,x,y+.153,.221,.134,.045,.01)
 }
}

export function bankRoom(root,b,l){
 const {shop:s,d}=l,c=s.counters[0],z=c.z
 vault(b,l,z-1.58)
 balance(root,b,z)
 const length=d/2-z-1.72
 wovenRug(b,'kilim',-.18,.015,z+.58+length/2,3.45,length)
 b.put('ledger',-.91,1.044,z,.21,.81,null,0,-Math.PI/2)
 for(let i=0;i<13;i++)b.round('brass',i%4?pewter:0xbc683a,-1.59+i%4*.103,1.04,z+.11*Math.floor(i/4)-.15,.046,.04+i%5*.019)
 b.round('brass',brass,-1.78,1.04,z,.105,.093,.078)
 b.round('brass',brass,-1.78,1.13,z,.025,.32)
 b.lamp(-1.78,1.84,z,.91,{glow:1.55})
}
