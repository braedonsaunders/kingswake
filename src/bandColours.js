import {casterOf} from '../shared/spells.js'
import * as T from 'three'
import {factions} from '../shared/factions.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {canvasFor} from './shipwright.js'
import {blaze,burning} from './flames.js'
import {outfit} from './wardrobe.js'
import {facesFor} from './kinds.js'

// One stencil on the standard, the warrant and the flags at home.
const marks={
 bars:'M-92 -80H92M-92 0H92M-92 80H92',
 pine:'M0 130V-125M-66 -35L0 -125L66 -35M-90 35L0 -55L90 35M-118 104L0 14L118 104',
 ring:'M-95 0A95 95 0 1 0 95 0A95 95 0 1 0 -95 0M0 -144V-58M0 58V144',
 cross:'M-98 -106L98 106M98 -106L-98 106',
 wing:'M-133 -37Q-52 -39 0 47Q52 -39 133 -37L0 91Z'
}
export const hex=n=>'#'+n.toString(16).padStart(6,'0')
export const crest=f=>`<svg width="28" height="35" viewBox="-170 -185 340 400" style="vertical-align:middle" aria-hidden="true"><path fill="${hex(f.colour)}" d="M-168 -184H168V160L0 212L-168 160Z"/><path fill="none" stroke="${hex(f.trim)}" stroke-width="34" stroke-linejoin="round" d="${marks[f.mark]}"/></svg>`
export function stencil(g,f){
 g.strokeStyle=hex(f.trim);g.lineWidth=33
 g.stroke(new Path2D(marks[f.mark]))
}
// Working clothes only. In particular, a duellist would otherwise go to
// the tailor as a lord, complete with a velvet robe.
const chiefs={
 grubb:['m17','nasal','hide breeches riding'],
 pines:['w17','fur','gambeson hood breeches riding'],
 chain:['m10','kettle','smock trousers boots'],
 cinder:['m16','felt','shirt apron trousers boots'],
 gull:['m14','fur','hide breeches riding']
}
const cuts=['smock breeches furboots','tunic trousers boots','hide trousers boots','tunic breeches riding']
const caps={grubb:'felt',pines:'felt',chain:'coif',cinder:'felt',gull:'straw'}
export function livery(e,kind){
 const f=factions[e.faction]
 if(!f)return
 const n=e.index??e.id,medic=e.special==='medic',pool=facesFor(kind)
 const caster=casterOf(e),people=caster?.people||{pines:'vesk',chain:'gral',gull:'krell'}[f.id]
 if(caster||people&&!e.chief&&!e.danger&&!e.special&&!e.worn&&n%4===2){
  let seed=(e.id*997+n+7)>>>0
  return outfit(kind,()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296,people)
 }
 const [face,name,cut]=chiefs[f.id]
 const hat=e.chief?name:e.kind==='vanguard'?'kettle':n%3===0?'felt':caps[f.id]
 const top=[0x675343,0x414342,0x8d785b,0x686753][n%4]
 return {wear:(e.chief?cut:cuts[n%4]).split(' '),top:medic?0xc6b798:top,
  second:[0x504138,0x62553e,0x514940,0x494842][n%4],bottom:[0x463b30,0x2e3430,0x5c4b3e][n%3],
  face:e.chief?face:pool[e.id%pool.length],hair:e.chief?f.hair:[0x241b17,0x623d23,0x493e32][n%3],
  hat:{name:hat,tint:[0x322923,0x605343,0x383835][n%3],lean:(n%5-2)*.055}}
}

// Stitch the kerchief and the cartridge belt into one piece per company.
// The two hems slope different ways and the buckle sits off centre.
const pieces=new Map()
const worn=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
const forged=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,metalness:.46})
let wool
function sailcloth(){
 if(!wool){
  const bolt=canvasFor({fit:{paint:'elf'}},false,256)
  wool=new T.MeshStandardMaterial({vertexColors:true,map:bolt.map,normalMap:bolt.normalMap,roughness:.96})
  bolt.dispose()
 }
 return wool
}
// Separate the iron, canvas and hide, but keep each to a single draw.
function stitch(bone,key,material,cut){
 let geo=pieces.get(key)
 if(!geo){
  const bits=[]
  cut((g,dye)=>{
   const p=g.attributes.position,colours=[],c=new T.Color(dye)
   for(let i=0;i<p.count;i++){
    const shade=.84+.16*Math.sin(31*p.getX(i)+16*p.getY(i)+29*p.getZ(i))
    colours.push(c.r*shade,c.g*shade,c.b*shade)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colours,3));bits.push(g)
  })
  geo=mergeGeometries(bits);geo.userData.shared=true;pieces.set(key,geo)
 }
 const o=new T.Mesh(geo,material)
 o.receiveShadow=true;bone.add(o)
 return o
}
function maul(hand){
 // Retain the grip, the leather winding and the hand animation.
 hand.remove(hand.children[1])
 stitch(hand,'peen',forged,add=>{
  const die=(y,r,s,h,c)=>add(new T.CylinderGeometry(r,s,h,8).rotateY(Math.PI/8).translate(0,y,-.71),c)
  die(0,.078,.071,.116,0x53504b)
  die(.087,.047,.076,.06,0x393633)
  die(.128,.068,.047,.022,0x65615d)
  die(.151,.068,.068,.026,0x8a8780)
  die(.169,.056,.068,.01,0xc1bdb0)
  die(-.131,.071,.014,.15,0x696760)
  for(const z of [-.62,-.59,.13])add(new T.CylinderGeometry(.026,.026,.018,10).rotateX(Math.PI/2).translate(0,0,z),0x857658)
  for(const x of [-.074,.074])add(new T.SphereGeometry(.013,8,5).translate(x,0,-.71),0xba9464)
 })
}
function boardingAxe(hand){
 hand.remove(hand.children[1])
 stitch(hand,'wedge',forged,add=>{
  const bit=new T.Shape()
  bit.moveTo(-.46,0);bit.lineTo(-.568,0);bit.lineTo(-.613,.166)
  bit.quadraticCurveTo(-.5,.214,-.387,.137);bit.quadraticCurveTo(-.48,.137,-.46,0)
  const blade=new T.ExtrudeGeometry(bit,{depth:.018,bevelSize:.006,bevelThickness:.006,bevelSegments:1,curveSegments:5})
  add(mergeVertices(blade.translate(0,0,-.009).rotateY(-Math.PI/2)),0x7b7972)
  add(new T.CylinderGeometry(.046,.046,.12,9).rotateX(Math.PI/2).translate(0,0,-.52),0x47433c)
  add(new T.ConeGeometry(.035,.138,8).rotateX(2.93).translate(0,-.084,-.535),0x605c53)
  for(const z of [-.43,.13])add(new T.CylinderGeometry(.027,.027,.019,9).rotateX(Math.PI/2).translate(0,0,z),0x997547)
 })
}
function regalia(hat,chest,id){
 const dark=0x282321,fur=0x573d26
 if(id==='pines')stitch(chest,'pelt',worn,add=>{
  for(const side of [-1,1]){
   add(new T.SphereGeometry(.18,12,8).scale(1,.84,1.22).translate(side*.21,.379,.015),fur)
   for(let j=0;j<24;j++){
    const t=j*2.4,x=side*(.21+.145*Math.cos(t)),z=.177*Math.sin(t)
    add(new T.ConeGeometry(.056,.13+.1*Math.sin(j)**2,6).rotateZ(3.2+side*.35).translate(x,.298+.067*Math.sin(j*3),z),[0x392517,fur,0x745a3c][j%3])
   }
  }
 })
 if(id==='chain')stitch(chest,'links',forged,add=>{
  for(let i=-6;i<=6;i++){
   const t=i*.24
   add(new T.TorusGeometry(.039,.011,6,12).scale(.75,1,1).rotateY(i%2?.8:-.58).rotateZ(1.57+t).translate(.264*Math.sin(t),.395-.232*Math.cos(t),-.046-.226*Math.cos(t)),0xb0a58a)
  }
 })
 if(!hat)return
 if(id==='grubb')stitch(hat,'stove',worn,add=>{
  for(const [y,h,r,c] of [[0,.013,.176,dark],[.151,.3,.116,dark],[.295,.016,.122,0x433839],[.048,.052,.12,0x883c2a]])
   add(new T.CylinderGeometry(r,r*.95,h,18).scale(.93,1,1.08).translate(0,y,0),c)
 })
 if(id==='cinder')stitch(hat,'kiln',forged,add=>{
  // The brow projects above the slit. The apron of the mask opens down.
  for(const [y,h,r,c] of [[.055,.104,.126,0x504337],[-.1,.135,.139,0x41362c],[.003,.016,.149,0xb58952],[-.038,.012,.142,0x976034]])
   add(new T.CylinderGeometry(r*.87,r,h,14,1,true,2,2.28).translate(0,y,-.02),c)
  for(let i=-2;i<=2;i++)add(new T.CylinderGeometry(.005,.008,.065,6).translate(.033*i,-.095,-.154+.004*i*i),0x201e1d)
  for(const s of [-1,1])add(new T.CylinderGeometry(.066,.066,.071,10).rotateZ(Math.PI/2).translate(.129*s,-.054,-.044),0x936336)
 })
 if(id==='gull')stitch(hat,'plumes',worn,add=>{
  for(let i=0;i<3;i++)add(new T.SphereGeometry(1,8,8).scale(.037,.232-.038*i,.018).rotateZ(-.48-.35*i).translate(.19+.042*i,.186-.05*i,0),i===1?0x905681:0xe6d7bc)
 })
}
export function wrap(a,e,hat){
 if(hat){
  const dispose=a.dispose
  a.dispose=()=>{hat.release();dispose?.()}
 }
 const f=factions[e.faction]
 if(!f)return
 const chest=a.group.getObjectByName('chest'),hammer=a.group.getObjectByName('maul')
 if(hammer)maul(hammer)
 const axe=a.group.getObjectByName('boardingaxe')
 if(axe)boardingAxe(axe)
 if(e.chief)regalia(hat,chest,f.id)
 const garment=stitch(chest,f.id+(e.danger?'-plate':''),sailcloth(),add=>{
  function fold(y,r,h,tilt,colour){
   const g=new T.CylinderGeometry(r*.89,r,h,18,3).scale(1,1,.84).rotateZ(tilt).translate(0,y,-.015)
   add(g,colour)
  }
  fold(.398,.168,.082,-.13,f.colour)
  fold(.433,.146,.051,.09,f.colour)
  fold(.365,.176,.013,-.13,f.trim)
  fold(.062,.211,.071,.08,0x493025)
  fold(.114,.214,.059,.08,f.colour)
  add(new T.BoxGeometry(.072,.052,.019).translate(.044,.067,-.184),0xdba651)
  add(new T.BoxGeometry(.089,.092,.048).rotateY(-.7).translate(-.135,.039,-.145),0x583720)
  // A diagonal strip of sailcloth covers the join of the jerkin.
  if(!e.danger){
   const strip=new T.BoxGeometry(.058,.414,.012,1,12,1).rotateZ(-.82).translate(.01,.239,-.164)
   const p=strip.attributes.position
   for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+2.2*p.getX(i)**2)
   strip.computeVertexNormals();add(strip,0x936d43)
  }
  add(new T.BoxGeometry(.083,.152,.016).rotateZ(-.35).translate(-.069,.335,-.178),f.colour)
  add(new T.CylinderGeometry(.029,.029,.016,10).rotateX(Math.PI/2).translate(-.058,.378,-.192),f.trim)
 })
 garment.scale.x=e.danger==='hammer'||e.danger==='axe'?1.19:1
 garment.scale.z=e.danger?1.28:1
}

// The pack and horn go on the same bone as the captain’s cuirass.
export function kit(a,e){
 const chest=a.group.getObjectByName('chest')
 if(!chest||!e.special)return
 const gear=stitch(chest,'kit-'+e.special,worn,add=>{
  const put=(geo,color,x,y,z,rx=0,rz=0)=>add(geo.rotateX(rx).rotateZ(rz).translate(x,y,z),color)
  const box=(c,x,y,z,w,h,d)=>put(new T.BoxGeometry(w,h,d),c,x,y,z)
  if(e.special==='medic'){
   box(0xeddbb6,0,.26,.22,.43,.43,.19)
   for(const side of [-1,1])box(0x79472b,side*.16,.26,.22,.04,.45,.2)
   box(0x21584a,0,.26,.32,.24,.07,.012)
   box(0x21584a,0,.26,.32,.07,.24,.012)
  }else if(e.special==='handler'){
   for(const r of [.135,.162,.19])put(new T.TorusGeometry(r,.015,6,18),0xc39762,0,.23,.203)
   box(0x55351d,0,.404,.21,.063,.12,.055)
   box(0x9a723b,0,.35,.246,.047,.042,.015)
  }else if(e.special==='climber'){
   for(const x of [-.22,.22])box(0x9a6332,x,.46,.26,.05,2.25,.05)
   for(let i=0;i<7;i++)box(0xc89657,0,-.49+i*.31,.26,.46,.055,.055)
  }else if(e.special==='ram'){
   put(new T.CylinderGeometry(.145,.145,2.25,10),0x744829,.32,.06,-.48,Math.PI/2)
   for(const z of [-1.53,-1.3,.48])put(new T.CylinderGeometry(.16,.16,.14,10),0x333130,.32,.06,z,Math.PI/2)
   for(const z of [-.86,.16])box(0x563421,.32,.08,z,.69,.064,.075)
  }else if(e.special==='torch'){
   put(new T.CylinderGeometry(.033,.024,.81,9),0x684125,.31,.29,.16,0,-.23)
   put(new T.CylinderGeometry(.081,.06,.19,9),0x352b22,.402,.68,.16,0,-.23)
  }else if(e.special==='sapper'){
   put(new T.CylinderGeometry(.21,.21,.5,12),0xc1381c,0,.28,.25)
   for(const h of [.1,.47])put(new T.CylinderGeometry(.22,.22,.05,12),0x493c31,0,h,.25)
   box(0xffc353,0,.6,.25,.04,.16,.04)
  }else if(e.special==='bugler'){
   put(new T.TorusGeometry(.16,.032,8,18),0xe6ae4d,.03,.27,.22)
   put(new T.CylinderGeometry(.15,.028,.52,14),0xe6ae4d,.21,.49,.21,0,-.44)
   put(new T.CylinderGeometry(.125,.125,.01,14),0x4a321d,.322,.728,.21,0,-.44)
  }
 })
 gear.castShadow=true
 if(e.special==='torch'){
  const fire=burning(blaze(.427,.756,.16,.18,.38,{smoke:.14}))
  gear.add(fire)
  const dispose=a.dispose
  a.dispose=()=>{fire.geometry.dispose();dispose?.()}
 }
 a.signal=(actor,time)=>{
  gear.visible=!actor.spent
  if(e.special==='ram'){
   gear.position.z=actor.working?-.32*Math.sin(time*8):0
   return
  }
  gear.rotation.z=actor.working?-.5:0
  gear.position.y=actor.working?.19:0
 }
}

// The board faces open water. These are the things the watch brings back,
// hung where the people coming off the boats will see them.
export function warningSign(m,o,ground){
 const f=factions[o.id],x=-1.32
 const wood=0x906134
 m.tube('oak',wood,[[x,-.45,0],[x,2.48,0]],.048,8)
 m.box('canvas',f.colour,x,1.52,.05,.48,.8,.026)
 m.box('canvas',f.trim,x,2.22,.05,.48,.075,.03)
 if(o.friend){
  // A black ribbon across their colours means the scout got no reply.
  m.box('canvas',factions[o.friend].colour,.96,1.76,.11,.31,.49,.023)
  m.box('canvas',factions[o.friend].trim,.96,1.62,.13,.31,.042,.014)
  if(o.doubt)m.beam('canvas',0x16130f,[.81,1.55,.16],[1.1,1.99,.16],.08,.018)
 }
 if(o.stage===0){
  m.box('canvas',0xe0c890,x,1.64,.07,.31,.39,.014)
  m.beam('brass',0x949599,[x,1.93,.08],[x+.08,2.1,.31],.058,.018)
  m.beam('oak',0x48342a,[x+.08,2.1,.31],[x+.13,2.2,.46],.046,.046)
 }else if(o.stage===1){
  m.round('oak',f.trim,x,1.38,.14,.35,.42,.066,12)
  m.round('brass',0x765735,x,1.38,.21,.12,.12,.08,10)
 }else if(o.stage===2){
  for(const k of [-1,1])m.beam('oak',wood,[x+.24*k,-.3,.76],[x+.24*k,2.4,.16],.055,.055)
  for(let j=0;j<8;j++)m.box('oak',wood,x,.18+j*.29,.66-j*.065,.55,.05,.055)
 }else if(o.stage===3){
  m.put('barrel',x,ground,.45,0,.86,0xa42b18)
  m.cord([[x,ground+.7,.45],[x,ground+.97,.45],[x+.21,ground+1,.5]],.017)
 }else if(o.stage===4){
  for(let i=0;i<5;i++)m.round('brass',0x29241d,x+.12*Math.sin(i*3),1.84+i*.07,.075,.04,.04,.038,8)
 }else{
  m.beam('oak',wood,[x-.45,2.46,0],[x+.45,2.46,0],.045,.045)
  for(let i=-3;i<=3;i++)m.box('canvas',i%2?f.colour:o.stage===5?0x30231c:f.trim,x+i*.1,2.25+.07*Math.sin(i),.03,.1,.42-.07*Math.sin(i),.04)
 }
}
