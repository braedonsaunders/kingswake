import {deadlight} from './shipStern.js'
import {deckStalls} from './flocks.js'
import {tackle} from './iceHoist.js'
import {form,lowerDeck} from '../shared/hullDeck.js'
import {on,picture,rug} from './prints.js'
import {crateSize} from '../shared/goods.js'
import {hulls} from '../shared/navy.js'
import {extents} from '../shared/workshop.js'
import {angle,swing,doorTime} from '../shared/swing.js'
import {Mason} from './portsMason.js'
import library from './library.js'
import {workCabin,cabinBase,cabinOf,penFits,keepsake,chartTable,stateStep,plottingRoom,flagStudy} from '../shared/cabins.js'
import {furnish} from './furnishings.js'
import {fittings,rushes,trestle} from './peoples/fittings.js'
import {band,slab,moulding} from './timbers.js'

const stamp=f=>f.id+'/'+f.rev+(f.rack?'/'+Object.keys(f.rack).join('.'):'')
// Batch the two exposed levels together in hull space. No transforms or
// material builds per piece as the ship pitches or changes course.
export function deckFittings(root,hull,palette){
 const shape=form(hull),yard=tackle(root,hull),pens=deckStalls(root)
 let batch,key=''
 return (s,far,t,dt)=>{
  yard(s,far);pens(s,far,t,dt)
  if(batch)batch.visible=batch.matrixWorldAutoUpdate=far<145
  if(far>=145||!batch&&!s.deckFurniture?.length&&!s.quarterFurniture?.length)return
  const a=s.deckFurniture||[],b=s.quarterFurniture||[]
  let next=''
  for(const list of [a,b])for(const f of list)next+=stamp(f)+'|'
  if(key===next)return
  key=next
  if(batch){
   batch.removeFromParent()
   for(const o of batch.children)if(o.release)o.release();else if(o.isMesh)o.geometry.dispose()
   batch=null
  }
  if(!key)return
  const m=new Mason()
  for(const list of [a,b])for(const f of list){
   const y=list===a?shape.sheer(f.z/shape.half)+.05:shape.floorY+.03
   furnish(m.at(f.x,y,f.z,f.r*Math.PI/2),f.kind,f)
  }
  batch=m.finish(palette);batch.name='Deck fittings';root.add(batch)
 }
}
const oak=0x95603c,walnut=0x553720,maple=0xce9c6e,gilt=0xd4a558,cream=0xf3dab0
// Keep the flame inside the cage even on decks without particle lights.
function shipLight(m,x,y,z,s){
 fittings('human').candle(m,x,y+.5*s,z,0,s)
 m.facets('fire',0xfba335,x,y+.16*s,z,.044*s,.112*s,.006*s,5)
}

function watertight(door,u,w,paint){
 const r=w*.5
 for(const e of [-1,1]){
  const m=door.at(u,0,e*.041)
  m.box('plain',paint,0,.025,0,w-.032,1.04,.028)
  const arc=Array.from({length:21},(_,j)=>{
   const t=Math.PI*j/20
   return [(r-.045)*Math.cos(t),1.827+.215*Math.sin(t),e*.029]
  })
  m.tube('plain',0x283337,[[-r+.045,.04,e*.029],...arc.reverse(),[r-.045,.04,e*.029]],.045,10)
  for(const x of [-r+.061,r-.061]){
   for(let i=0;i<8;i++)m.box('brass',gilt,x,.12+i*.231,e*.077,.023,.028,.012)
  }
  // The porthole and its bronze ring leave the middle of the glass open.
  const p=(i,a,z)=>[Math.cos(i*Math.PI/16)*a,1.439+Math.sin(i*Math.PI/16)*a,e*z]
  const ring=[]
  for(let j=0;j<32;j++){
   const outer=i=>p(i,.495/Math.max(Math.abs(Math.cos(i*Math.PI/16)),Math.abs(Math.sin(i*Math.PI/16))),.026)
   const q=[p(j,.264,.026),outer(j),outer(j+1),p(j+1,.264,.026)]
   m.face('plain',paint,...(e===1?q:q.reverse()))
   ring.push(p(j,.259,.044))
  }
  m.tube('brass',gilt,[...ring,ring[0]],.037,10)
  for(let i=0;i<8;i++)m.box('plain',0x363432,...p(i*4,.258,.083),.016,.016,.016)
  m.tube('plain',0x273032,[[0,.75,e*.044],[0,.75,e*.135]],.043,9)
  m.tube('brass',gilt,Array.from({length:25},(_,i)=>[.183*Math.cos(i*Math.PI/12),.75+.183*Math.sin(i*Math.PI/12),e*.131]),.014,7)
  for(let j=0;j<3;j++)m.beam('plain',0x4b4942,[.18*Math.cos(j*Math.PI/3),.75+.18*Math.sin(j*Math.PI/3),e*.131],[-.18*Math.cos(j*Math.PI/3),.75-.18*Math.sin(j*Math.PI/3),e*.131],.024)
 }
 door.panel('glass',0xbddbe7,u,1.17,0,.55,.55)
}

function entrance(root,b,c,palette){
 const {x,w,z,sill,sliding,glass}=c,paint=glass?.paint??0x35505b
 if(glass?.arch){
  const portal=b.at(x,sill,z-.185)
  for(const e of [-1,1]){
   const a=e*(w+.161)
   portal.round('plain',paint,a,0,0,.087,1.883,.075,12)
   for(const y of [.014,.19,1.72,1.84])portal.round('brass',gilt,a,y,0,.117,.067,.113,12)
   for(let i=0;i<4;i++)portal.tube('brass',gilt,Array.from({length:21},(_,j)=>{
    const q=i*Math.PI/2+j*.4
    return [a+.084*Math.sin(q),.26+j*.073,.084*Math.cos(q)]
   }),.01,5)
  }
  const arc=r=>Array.from({length:24},(_,j)=>{
   const t=j*Math.PI/23
   return [r*Math.cos(t),1.88+(.31+r-w)*Math.sin(t),0]
  })
  portal.tube('plain',paint,arc(w+.16),.083,10)
  for(const i of [.081,.236])portal.tube('brass',gilt,arc(w+i),.018,6)
  for(const v of arc(w+.16).filter((_,i)=>i%2))portal.round('brass',gilt,v[0],v[1]-.029,-.083,.029,.057,.025,7)
 }
 const parts=[]
 const leaf=(side,width,at)=>{
  const door=new Mason(),u=side*width/2
  if(glass?.steel)watertight(door,u,width,paint)
  else{
   for(const a of [0,width-.085])door.box('plain',paint,side*(a+.0425),0,0,.085,2.06,.075)
   for(const [y,h] of [[0,.13],[.91,.11],[1.94,.12]])door.box('plain',paint,u,y,0,width-.17,h,.075)
   door.box('oak',oak,u,.13,0,width-.17,.78,.042)
   for(const e of [-1,1]){
    const t=door.at(u,0,e*.03)
    for(const y of [.155,.835,1.02,1.9])t.box('oak',maple,0,y,0,width-.18,.04,.031)
    for(const a of [-1,1])t.box('oak',maple,a*(width/2-.115),.19,0,.04,.65,.032)
    t.box('brass',gilt,side*(width/2-.124),.81,e*.035,.057,.18,.03)
    t.tube('brass',gilt,[[side*(width/2-.124),.85,e*.05],[side*(width/2-.124),.85,e*.093],[side*(width/2-.124),.97,e*.093],[side*(width/2-.124),.97,e*.05]],.013,7)
   }
   door.panel('glass',0xc4e7ed,u,1.02,0,width-.17,.92)
   for(const h of [1.31,1.62])door.box('plain',cream,u,h,0,width-.17,.031,.047)
   if(width>.8)for(const a of [-1,1])door.box('plain',cream,u+a*width*.133,1.02,0,.031,.92,.046)
  }
  const pivot=door.finish(palette)
  pivot.position.set(at,sill,z+(sliding?.105:-.09))
  pivot.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
  root.add(pivot)
  parts.push({pivot,at,side})
 }
 if(sliding){
  leaf(1,2*w,x-w)
  for(const y of [sill+.02,c.top-.035])b.box('brass',gilt,x,y,z+.11,2*w,.029,.08)
 }else if(glass?.double){
  leaf(1,w,x-w);leaf(-1,w,x+w)
 }else leaf(1,2*w,x-w)
 let last=0
 return k=>{
  if(k===last)return
  last=k
  for(const {pivot,at,side} of parts){
   if(sliding)pivot.position.x=at-k*2*w
   else pivot.rotation.y=angle*k*side
   pivot.updateMatrix()
  }
 }
}

// The counter curves out between the fashion pieces. Each pane has a flat
// face, so the lake and the wake remain visible right to the edge of the seat.
function gallery(b,c,people){
 const {f,wide,floor,ceiling,end,glass:{panes,paint}}=c
 const sill=Math.max(c.counter+.16,floor+.84),head=ceiling-.11
 const u=2*wide/panes,depth=x=>f.half+.025+.17*(1-(x/wide)**2)
 b.box('oak',oak,0,floor,end,2*wide+.12,sill-floor,.105)
 b.box('oak',maple,0,sill-.072,(end+f.half)/2,wide*2,.074,.52)
 b.box('oak',walnut,0,head,(end+f.half)/2,wide*2,.21,.64)
 for(const e of [-1,1]){
  const foot=c.counter,top=f.floorY,h=top-foot
  const post=v=>[e*(wide+.05-.052*v),foot+h*v,f.half-.01]
  b.beam('oak',walnut,post(0),post(1),.215,.225)
  for(const q of [0,.93])b.box('oak',maple,e*(wide+.05-.052*q),foot+h*q,f.half-.008,.24,.11,.25)
  b.beam('brass',gilt,[e*(wide+.05),foot,f.half+.112],[e*wide,top,f.half+.112],.028)
 }
 for(let i=0;i<panes;i++){
  const x=-wide+u*(i+.5),l=depth(x-u*.5),r=depth(x+u*.5)
  const m=b.at(x,sill,(l+r)/2,Math.atan2(l-r,u)),w=Math.hypot(l-r,u),h=head-sill
  m.panel('glass',0xc8e6ef,0,0,0,w,h)
  m.box('oak',paint,0,c.counter-sill,0,w+.025,sill-c.counter,.18)
  m.box('oak',paint,0,h,0,w+.025,.215,.18)
  if(people==='dwarf'){
   deadlight(m,w,h)
   continue
  }
  if(people==='orc'){
   for(const y of [0,h])m.box('oak',walnut,0,y-.053,.074,w+.08,.11,.173)
   for(const e of [-1,0,1]){
    const a=e*w*.49
    m.beam('oak',walnut,[a,0,.06],[a+.034,h,.06],.078,.161)
    m.box('brass',gilt,a,-.025,.163,.045,.05,.047)
   }
   for(const y of [.28,.66])m.box('plain',0x362e29,0,h*y,.032,w,.036,.036)
   continue
  }
  if(people==='elf'){
   for(const e of [-1,1]){
    const a=e*w*.47
    m.tube('oak',maple,[[a,0,.053],[a,h*.49,.061],[a*.86,h*.74,.061],[a*.52,h*.89,.061],[0,h,.061]],.046,7)
    m.beam('oak',walnut,[a,0,.051],[0,h*.57,.053],.024,.024)
   }
   m.box('oak',maple,0,-.056,.047,w,.071,.173)
   continue
  }
  for(const y of [0,h]){
   m.box('oak',cream,0,y-.036,0,w+.02,.073,.144)
   m.box('brass',gilt,0,y-.011,.082,w+.025,.023,.025)
  }
  for(const e of [-1,1]){
   m.box('oak',walnut,e*(w/2-.022),0,0,.05,h,.23)
   m.box('brass',gilt,e*(w/2-.022),0,.064,.013,h,.017)
  }
  m.box('oak',walnut,0,0,0,.029,h,.051)
  m.box('oak',walnut,0,h*.59,0,w,.041,.06)
  for(const sign of [-1,1]){
   const u=sign*(w*.5-.048)
   m.beam('oak',walnut,[u,h*.75,.056],[sign*w*.24,h,.065],.052,.054)
   m.box('brass',gilt,u,h-.102,.15,.038,.048,.034)
  }
  m.box('oak',walnut,0,-.081,.103,w+.021,.066,.135)
  m.box('brass',gilt,0,-.054,.17,w+.015,.018,.022)
 }
}

function windowSeat(m,c){
 const {end,floor,glass:{cloth,paint},bed,box}=c
 const left=bed.x+.47,right=box.x-.47,width=right-left
 if(width<.22)return
 const seat=m.at((left+right)/2,floor,end-.21)
 seat.box('plain',paint,0,0,0,width,.43,.42)
 seat.box('oak',maple,0,.4,0,width+.03,.05,.47)
 seat.box('canvas',cloth,0,.45,0,width,.09,.45)
 for(const h of [.075,.335])seat.box('oak',maple,0,h,-.213,width,.03,.02)
 for(let i=0;i<Math.ceil(width/.7);i++)seat.box('brass',gilt,(i+.5)*width/Math.ceil(width/.7)-width*.5,.27,-.235,.094,.022,.036)
}

function oval(m,color,x,y,z,w,h,d,n=12){
 for(let j=0;j<n/2;j++)band(m,'plain',n,(i,e)=>{
  const a=i*Math.PI*2/n,b=(j+e)*Math.PI*2/n-Math.PI/2
  const u=Math.cos(a)*Math.cos(b),v=Math.sin(b),t=Math.sin(a)*Math.cos(b)
  const r=Math.hypot(u/w,v/h,t/d)
  return [[x+w*u,y+h*v,z+d*t],[u/w/r,v/h/r,t/d/r],u,t,color]
 })
}

// He can watch the door without taking a foot off the chest.
function nightOwl(body,head){
 const dark=0x402c25,bar=0x785139,rust=0xa2774a,down=0xffdfa8
 oval(body,bar,0,.143,0,.093,.134,.089,16)
 oval(body,down,0,.144,.04,.078,.114,.061)
 oval(body,dark,0,.089,-.088,.06,.047,.096)
 oval(head,bar,0,0,0,.113,.103,.092,16)
 for(const e of [-1,1]){
  oval(body,dark,e*.078,.139,-.027,.032,.103,.064)
  for(let j=0;j<3;j++){
   oval(body,rust,e*.101,.113+j*.032,-.026,.009,.013,.036,8)
   body.tube('plain',0xc98d34,[[e*.044,.04,.042],[e*.044+.013*(j-1),.008,.079]],.008,6)
  }
  for(let j=0;j<4;j++)oval(body,bar,e*(j%2?.03:.016),.09+.026*j,.097-.004*Math.abs(j-2),.012,.006,.004,8)
  head.tube('plain',dark,[[e*.062,.056,.01],[e*.101,.131,.004]],t=>.038*(1-t)+.001,8)
  oval(head,down,e*.045,0,.069,.057,.068,.026)
  oval(head,dark,e*.045,.005,.086,.041,.044,.014)
  oval(head,0xf5a225,e*.045,.005,.097,.028,.029,.009)
  oval(head,0x150f11,e*.045,.005,.103,.017,.02,.008)
  oval(head,0xfff9e4,e*.045-.007,.015,.11,.005,.005,.003,8)
  head.tube('plain',rust,[[0,.022,.098],[e*.089,.071,.073]],t=>.013-t*.007,6)
 }
 head.tube('plain',0xda8f36,[[0,.001,.087],[0,-.024,.114],[0,-.052,.106]],t=>.016*(1-t)+.001,7)
}

// The pilot left the good cushion unattended. A ginger tabby has it now.
function tabby(c,palette){
 const fur=0xd77e3e,cream=0xffe1a2,stripe=0x884023,ink=0x291914
 const body=new Mason(),ear=new Mason()
 const ball=(x,y,z,w,h,d,color)=>oval(body,color,x,y,z,w,h,d,18)
 ball(-.049,.089,.028,.198,.103,.154,fur)
 for(let i=0;i<5;i++){
  const a=1.9+.31*i
  body.tube('plain',stripe,Array.from({length:9},(_,j)=>{
   const b=.16+j*.151
   return [-.049+.199*Math.cos(a)*Math.cos(b),.089+.104*Math.sin(b),.028+.155*Math.sin(a)*Math.cos(b)]
  }),t=>.009*(1-t*.7),5)
 }
 const tail=t=>[-.016-.205*Math.cos(t),.051+.02*Math.cos(t*2),.01-.14*Math.sin(t)]
 body.tube('plain',fur,Array.from({length:22},(_,j)=>tail(-.49+j*.155)),.038,9)
 for(let i=0;i<6;i++)body.tube('plain',stripe,[tail(.3+i*.41),tail(.43+i*.41)],.039,9)
 ball(.095,.038,-.102,.073,.032,.041,cream)
 ball(.108,.123,-.018,.101,.092,.091,fur)
 for(const e of [-1,1]){
  const x=.108+e*.043
  ball(.108+e*.018,.093,-.094,.029,.023,.019,cream)
  body.tube('plain',ink,[[x-.019,.13,-.1],[x,.124,-.104],[x+.016,.131,-.10]],.003,5)
  const m=e===1?ear:body.at(x,.167,-.053)
  m.tube('plain',fur,[[0,0,0],[e*.027,.084,.013]],t=>.044*(1-t*.92),8)
  m.face('plain',0xda8b7a,[-.019,.009,-.035],[e*.021,.066,0],[.019,.009,-.035])
 }
 ball(.108,.103,-.112,.011,.007,.006,ink)
 const cat=body.finish(palette),tip=ear.finish(palette)
 cat.position.set(c.box.x,c.floor+.73,c.end-.29)
 tip.position.set(.151,.167,-.053)
 cat.add(tip)
 return {cat,nap(t,u){
  cat.scale.y=1+.03*Math.sin(t*2.2)+.21*u
  cat.scale.x=1+.14*u
  tip.rotation.z=-.43*u+.28*Math.sin(18*t)*Math.max(0,Math.sin(t*.77))**24
  cat.updateMatrix();tip.updateMatrix()
 }}
}

// A captain’s own floor covering replaces the fitted one until packed.
// The rushes insulate the cabin. Leave a woven edge around the
// patterned runner, just above the two cords that bind the mat.
function runner(m,name,x,y,z,w,d){
 rushes(m,x,y,z,w,d)
 rug(m,name,x,y+.01,z,w*.81,d*.91)
}
const ownRug=list=>list.some(f=>f.kind==='mat'||f.kind==='runner'||f.kind==='carpet')
function pilot(m,c,list){
 const {floor,end,wide,glass:{paint,cloth}}=c,seat=m.at(0,floor,end-.26)
 seat.box('plain',paint,0,0,0,2*wide,.57,.52)
 seat.box('oak',maple,0,.57,0,2*wide,.048,.55)
 for(const e of [-1,1]){
  seat.box('canvas',cloth,e*wide*.5,.62,0,wide-.008,.11,.52)
  seat.box('brass',gilt,e*wide*.51,.34,-.27,.16,.047,.03)
  for(const x of [.07,.88])seat.box('brass',gilt,e*x*wide,.03,-.268,.037,.54,.016)
 }
 seat.box('oak',maple,0,.81,.15,2*wide,.04,.14)
 seaChest(m.at(c.bed.x-.1,floor,end-1.49),paint,0x923524)
 const shelf=m.at(-1.285,floor+.96,end-1.13,1.25)
 shelf.box('oak',maple,0,0,0,1.04,.052,.223)
 shelf.put('scrolls',-.23,.052,0,-.06,.63)
 shipLight(shelf,.365,.052,.014,.64)
 for(const x of [-.47,.47])shelf.box('brass',gilt,x,.04,.104,.026,.123,.02)
 shelf.box('brass',gilt,0,.15,.104,.95,.019,.017)
 shelf.put('jug',.079,.052,0,.12,.72)
 const map=shelf.at(-.09,.62,-.008)
 map.box('oak',walnut,0,-.3,0,.68,.6,.039)
 picture(map,'pilot',0,0,.022,.62,.54)
 const hooks=m.at(1.27,floor+1.52,end-1.04,-1.29)
 // A little sepia print of the pilot's last boat.
 const print=hooks.at(.59,-.08,0)
 print.box('oak',walnut,0,-.145,0,.32,.29,.041)
 print.box('plain',0xf2d3a1,0,-.12,.022,.27,.24,.009)
 print.box('plain',0x917459,0,-.106,.028,.242,.069,.006)
 print.face('plain',walnut,[-.087,-.025,.033],[.067,-.025,.033],[.103,.002,.033],[-.105,.002,.033])
 print.face('plain',0x795642,[-.074,.012,.033],[.009,.012,.033],[.009,.092,.033])
 print.face('plain',0x907053,[.016,.01,.033],[.086,.01,.033],[.016,.086,.033])
 hooks.box('oak',maple,0,-.07,0,.81,.09,.066)
 for(const x of [-.26,.26])hooks.tube('brass',gilt,[[x,-.02,0],[x,-.02,.105],[x,.01,.11]],.014,7)
 const coat=hooks.at(-.26,-.063,.104)
 const ochre=0xd19632
 for(const e of [-1,1]){
  coat.beam('plain',ochre,[0,0,0],[.182*e,-.067,0],.071,.105)
  coat.beam('plain',0xb57c23,[.172*e,-.059,0],[.238*e,-.51,.091],.091,.114)
  coat.beam('plain',0x76572e,[.173*e,-.481,.092],[.285*e,-.497,.092],.037,.122)
  coat.beam('plain',0xf0b752,[.09*e,-.013,.069],[.008*e,-.163,.079],.058,.048)
 }
 for(let i=-2;i<=2;i++)coat.beam('plain',i%2?0xc48a2e:ochre,[i*.058,-.038,.021],[i*.071,-.68+i*i*.012,.064],.082,.095)
 for(let i=0;i<4;i++)coat.box('brass',gilt,0,-.215-i*.098,.127,.016,.02,.021)
 if(!ownRug(list))runner(m,'kilim',.13,floor+.019,end-1.13,.69,.91)
}

function armchair(m,x,y,z,cloth,angle){
 const a=m.at(x,y,z,angle)
 for(const e of [-1,1]){
  for(const f of [-1,1])a.box('oak',walnut,e*.239,0,f*.226,.055,.403,.055)
  a.box('oak',maple,e*.251,.4,.167,.044,.239,.048)
  a.box('oak',oak,e*.251,.62,-.016,.069,.054,.499)
  a.box('oak',walnut,e*.238,.383,-.223,.055,.61,.061)
 }
 a.box('oak',oak,0,.336,0,.553,.081,.51)
 a.box('canvas',cloth,0,.414,0,.487,.082,.441)
 a.box('canvas',cloth,0,.487,-.213,.449,.466,.082)
 a.box('oak',maple,0,.925,-.215,.553,.072,.079)
 for(const e of [-1,1])a.round('brass',gilt,e*.232,.985,-.214,.041,.044,.016,8)
}
function laidTable(t,w,d,cloth){
 for(const e of [-1,1]){
  armchair(t,e*w*.51,0,-.23,cloth,-e*Math.PI/2)
  t.put('dish',e*w*.389,.814,-.251,0,.77)
  t.put('spoon',e*w*.395,.818,-.047,0,.84)
  t.put('chalice',e*w*.377,.813,.111,0,.744)
 }
 const decanter=t.at(w*.118,.814,d*.347)
 decanter.round('glass',0x80271e,0,0,0,.101,.18,.089,12)
 decanter.round('glass',0xe0e1c9,0,.18,0,.089,.062,.031,12)
 decanter.round('brass',gilt,0,.24,0,.03,.084,.026,10)
 decanter.round('glass',cream,0,.324,0,.042,.055,.03,8)
 const sextant=t.at(-w*.24,.818,-d*.37)
 const arc=Array.from({length:16},(_,i)=>[.262*Math.cos(.4+i*.078),.015,.262*Math.sin(.4+i*.078)])
 sextant.tube('brass',gilt,arc,.015,7)
 for(const i of [0,7,15])sextant.beam('brass',gilt,[0,.015,0],arc[i],.026,.018)
 sextant.tube('plain',walnut,[[0,.062,.174],[.224,.062,.145]],.029,10)
 sextant.box('brass',gilt,.125,0,.16,.027,.062,.029)
}

// A roll of charts held down by a lamp and the remains of supper.
function chartRoom(m,c,list){
 const {floor,end,glass:{cloth,paint},ceiling,bed,wide}=c
 const table=chartTable(c,list)
 if(table){
  const {x,z,w,d}=table,t=m.at(x,floor,z)
  for(const e of [-1,1]){
   for(const f of [-1,1])t.round('oak',walnut,e*(w*.5-.1),0,f*(d*.5-.1),.043,.78,.073,10)
   t.box('oak',walnut,e*(w*.5-.08),.58,0,.097,.17,d-.13)
   t.box('brass',gilt,e*(w*.5-.017),.81,0,.018,.017,d)
  }
  t.box('oak',oak,0,.735,0,w,.077,d)
  const u=w*.365,v=d*.26,paper=t.at(-w*.024,.815,-d*.087,.145)
  paper.face('print',0xffffff,[-u,0,v],[u,0,v],[u,0,-v],[-u,0,-v],1,[...on('chart',0,1),...on('chart',1,1),...on('chart',1,0),...on('chart',0,0)])
  for(const e of [-1,1])paper.tube('plain',cream,[[-u,.025,e*v],[u,.025,e*v]],.024,9)
  paper.put('compass',u*.69,.006,-v*.6,-.62,.62)
  for(const e of [-1,1])paper.beam('brass',gilt,[-u*.6,.019,v*.56],[-u*.3,.015,v*(.22+e*.21)],.019)
  if(table.chairs)laidTable(t,w,d,cloth)
  const size=Math.min(1,w/.95)
  shipLight(t,w*.36,.815,d*.32,.95*size)
  t.put('dish',-w*.18,.815,d*.34,0,size)
  t.put('loaf',-w*.23,.84,d*.35,.16,.55*size)
  t.put('apple',-w*.08,.82,d*.33,.42,.87*size)
  t.put('tankard',w*.06,.815,d*.39,-.7,.84*size)
 }
 if(c.glass.trophy==='pike'){
  // The captain has lent the biggest catch of the season his hat.
  const trophy=m.at(0,floor+.89,end-.125,Math.PI)
  trophy.box('oak',walnut,0,-.216,0,1.65,.43,.088)
  trophy.box('brass',gilt,0,-.182,.048,1.59,.371,.02)
  trophy.box('plain',paint,0,-.166,.062,1.56,.34,.014)
  trophy.put('pike',0,0,.115,0,1.68)
  armchair(m,c.box.x-.788,floor,end-.912,cloth,Math.PI+.59)
  const hanging=m.at(0,ceiling,end-3.19)
  hanging.put('chandelier',0,-.78,0,.66,.89)
  for(const e of [-1,1]){
   const rack=m.at(e*2.91,floor+1.24,c.z+3.48,-e*1.346)
   rack.box('oak',walnut,0,-.23,0,1.05,.514,.073)
   rack.box('plain',paint,0,-.19,.045,.98,.424,.024)
   rack.put('sabre',-.45,0,.122,0,.939,null,0,-1.57)
   rack.put('sabre',.45,.144,.122,0,.939,null,0,1.57)
  }
 }
 const carpet=Math.min(wide*1.08,3.1)
 if(!ownRug(list))runner(m,'faded',0,floor+.019,end-3.19,carpet,4.17)
 for(const e of [-1,1]){
  const h=ceiling-floor
  for(let j=0;j<6;j++){
   const x=e*(wide-.06-j*.058),at=[x,ceiling-.09,end-.15+.032*(j%2)],tie=[x+e*j*.029,floor+h*.56,end-.115+.015*(j%2)]
   m.beam('canvas',cloth,at,tie,.115,.091)
   m.beam('canvas',cloth,tie,[x,floor+.56,end-.137+.032*(j%2)],.118,.095)
  }
  m.box('brass',gilt,e*(wide-.131),floor+h*.56,end-.17,.211,.045,.042)
 }
 // A lowered canopy and a sliding screen around the sea chest.
 const locker=m.at(bed.x,floor,bed.z)
 locker.box('plain',paint,0,1.78,0,1.07,.091,2.11)
 for(const e of [-1,1]){
  locker.box('oak',walnut,.49,0,e*.97,.068,1.79,.071)
  locker.box('brass',gilt,.49,1.74,e*.97,.084,.04,.09)
 }
 locker.box('plain',paint,0,.01,-1,.99,1.78,.076)
 for(const y of [.1,.89,1.68])locker.box('brass',gilt,0,y,-1.046,.933,.022,.022)
 for(let j=0;j<5;j++)locker.box('canvas',cloth,.47+.024*(j%2),.38,-.9+j*.091,.065,1.4,.1)
 const shelf=locker.at(0,1.03,-1.17,Math.PI)
 for(const y of [0,.37]){
  shelf.box('oak',oak,0,y,0,.99,.044,.246)
  for(let i=-6;i<=6;i++){
   const h=.23+((i+7)*5%4)*.021
   shelf.box('plain',[0x723229,0x284945,0x9b6a33,0x29374c][(i+6)%4],i*.069,y+.043,0,.064,h,.151)
   shelf.box('brass',gilt,i*.069,y+.082,.077,.061,.015,.004)
  }
  for(const e of [-1,1])shelf.box('brass',gilt,e*.464,y+.044,.098,.022,.121,.022)
  shelf.box('brass',gilt,0,y+.15,.103,.952,.014,.018)
 }
 // A limewashed fireback behind the movable cooking fire.
 for(const f of list)if(f.kind==='pot'){
  const back=m.at(f.x,floor,f.z,f.r*Math.PI/2)
  back.box('oak',0x82786a,0,.68,-.31,.92,.59,.12)
  back.box('oak',walnut,0,1.26,-.28,1.02,.086,.2)
  back.box('oak',0x706358,-.13,1.34,-.24,.48,ceiling-floor-1.34,.22)
 }
}

// The governor takes callers on a raised floor. The bed has a tester
// and side curtains, with the valance hung from the beams above.
function stateRoom(m,c,list,study){
 const {wide,end,floor,ceiling,bed,box,glass:{cloth,paint}}=c
 const y=floor+stateStep(c,list,end),h=ceiling-y
 if(y>floor){
  for(let j=0;j<12;j++){
   const z=end-2.875+j*.25
   m.box('oak',j%2?0xb78353:0xc99a64,0,floor,z,2*c.f.width(z/c.f.half)-.36,.18,.249)
  }
  m.box('brass',gilt,0,y-.048,end-3.003,wide*2+.95,.046,.042)
 }
 const tester=m.at(bed.x,y,bed.z)
 seaChest(tester,paint,cloth)
 for(const e of [-1,1])for(const f of [-1,1]){
  const x=e*.532,z=f*1.052
  tester.round('oak',walnut,x,0,z,.048,h,.056,10)
  for(const v of [.28,.32,h-.3,h-.24])tester.round('brass',gilt,x,v,z,.066,.039,.068,10)
 }
 tester.box('plain',paint,0,h-.18,0,1.21,.125,2.22)
 for(let j=0;j<14;j++){
  const a=j/13,u=Math.cos(a*Math.PI*13)*.031
  tester.box('canvas',cloth,a*1.14-.57,.117,-1.064+u,.106,h-.251,.088)
  for(const e of [-1,1]){
   const top=[.53+u,h-.145,e*(1.05-.078*j)],knot=[.49+u,.91,e*(1.03-.023*j)]
   tester.beam('canvas',cloth,top,knot,.098,.076)
   tester.beam('canvas',cloth,knot,[.54+u,.086,e*(1.02-.03*j)],.068,.088)
  }
 }
 for(const e of [-1,1])tester.box('brass',gilt,.55,.884,e*.9,.086,.066,.37)
 const banner=tester.at(0,0,-1.154,Math.PI)
 banner.box('canvas',cloth,0,h*.56-.69,.032,1.013,1.38,.017)
 for(const f of [-1,1])for(const k of [-1,1])
  banner.beam('oak',gilt,[f*.38,h*.56,.05],[0,h*.56+k*.56,.05],.048)
 furnish(m.at(box.x,y,box.z),'chest')
 const table=chartTable(c,list)
 if(table){
  const t=m.at(table.x,y,table.z)
  t.round('oak',walnut,0,0,0,.46,.108,.39,24)
  t.round('oak',oak,0,.106,0,.24,.51,.127,16)
  t.round('brass',gilt,0,.612,0,.17,.13,.48,20)
  t.round('oak',walnut,0,.73,0,.87,.083,.879,36)
  t.round('brass',gilt,0,.811,0,.882,.019,.883,36)
  t.round('canvas',cloth,0,.831,0,.791,.01,.795,36)
  for(let i=0;i<4;i++){
   const setting=t.at(0,.843,0,Math.PI*i/2+.084)
   setting.put('dish',0,0,.569,.2,.832)
   setting.put('chalice',.211,0,.457,.34,.919)
  }
  t.put('flowers',0,.842,0,0,1.29)
  t.put('chandelier',0,h-.808,0,.137,.921)
 }
 for(const e of [-1,1]){
  if(list.length)break
  const x=e*1.766,z=end-3.147
  m.round('plain',paint,x,floor,z,.078,ceiling-floor,.106,16)
  for(const v of [floor,floor+.116,ceiling-.415,ceiling-.285])m.round('brass',gilt,x,v,z,.131,.094,.146,12)
  const hem=[]
  for(let j=0;j<=32;j++){
   const t=j/32,u=x*(1-t),v=z+.036*Math.sin(t*Math.PI*12)
   const high=[u,ceiling-.098,v],low=[u,ceiling-.197-.409*Math.sin(t*Math.PI),v]
   if(j){
    const prev=hem[j-1],above=[prev[0],ceiling-.098,prev[2]]
    m.face('canvas',cloth,prev,low,high,above)
    m.face('canvas',cloth,above,high,low,prev)
   }
   hem.push(low)
  }
  m.tube('brass',gilt,hem,.014,6)
  m.put('candelabra',x,floor+1.378,z-.161,.1,1.11)
  m.box('oak',maple,x,floor+1.335,z-.133,.218,.043,.257)
 }
 if(study&&!list.length)signalLockers(m,c,flagStudy)
 else if(!ownRug(list))runner(m,'kilim',0,floor+.019,c.z+1.71,1.68,2.67)
}

function saloon(m,c,list){
 const {floor,ceiling,end,wide,glass:{cloth,paint},bed,box}=c
 const y=floor+stateStep(c,list,end)
 seaChest(m.at(bed.x,y,bed.z),paint,cloth)
 furnish(m.at(box.x,y,box.z),'chest')
 m.put('hat_felt',box.x,y+.619,box.z,1,.88)
 // A raised dais with two steps up.
 if(!list.length){
  const stage=m.at(0,floor,end-1.24)
  stage.box('oak',walnut,0,0,0,wide*2,.264,2.48)
  for(let j=-9;j<=9;j++){
   const w=wide*2/19
   stage.box('oak',j%2?maple:0xbf8d54,j*w,.264,0,w-.002,.031,2.475)
  }
  stage.box('oak',maple,0,0,-1.413,wide*2,.15,.35)
  for(const [h,z] of [[.145,-1.574],[.292,-1.24]])stage.box('brass',gilt,0,h,z,wide*2,.013,.036)
  const board=m.at(.435,y,end-.762,Math.PI)
  for(const f of [-1,1])trestle(board,.63*f,.69,.72,fittings('human'))
  board.box('oak',walnut,0,.72,0,1.73,.098,.72)
  board.box('oak',maple,0,.15,0,1.55,.098,.087)
  board.put('lute',-.18,.819,.06,-.32,.91)
  for(const e of [-1,1])board.put('candlestick',e*.733,.819,-.214,0,1.13)
  board.put('stool',0,0,.783,0,1)
  for(const e of [-1,1]){
   const sofa=m.at(e*2.609,floor,c.z+2.88,-e*Math.PI/2)
   sofa.box('oak',paint,0,.06,0,2.804,.309,.743)
   for(let j=-2;j<=2;j++){
    sofa.box('canvas',cloth,j*.526,.369,0,.514,.129,.705)
    sofa.box('canvas',cloth,j*.526,.485,-.29,.514,.565,.164)
    sofa.box('brass',gilt,j*.526,.754,-.196,.031,.032,.031)
   }
   for(const k of [-1,1])sofa.box('oak',maple,k*1.357,.341,0,.092,.376,.74)
   for(const z of [1.007,4.22]){
    const col=m.at(e*2.087,floor,c.z+z)
    col.round('plain',cream,0,0,0,.073,ceiling-floor,.061,14)
    for(const v of [.055,.24,2.01,2.07])col.round('brass',gilt,0,v,0,.101,.052,.109,12)
   }
  }
 }
 for(let i=0;i<3;i++){
  const v=c.z+1.16+i*1.64
  m.put('chandelier',0,ceiling-.501,v,.27,.589)
  for(const e of [-1,1])m.box('brass',gilt,e*.69,ceiling-.061,v,.044,.042,1.657)
 }
 if(!ownRug(list))runner(m,'faded',0,floor+.019,c.z+2.39,1.31,3.966)
}

function postOffice(m,c,list){
 const {bed,box,floor,ceiling,end,glass:{paint}}=c
 seaChest(m.at(bed.x,floor,bed.z),paint,c.glass.cloth)
 furnish(m.at(box.x,floor,box.z),'chest')
 windowSeat(m,c)
 keepsakes(m,c)
 const t=chartTable(c,list)
 if(t){
  const counter=m.at(t.x,floor,t.z,Math.PI),h=ceiling-floor
  counter.box('plain',paint,0,.035,0,t.w,.889,.591)
  counter.box('oak',maple,0,.891,0,t.w+.05,.075,.74)
  for(let j=-6;j<=6;j++){
   const x=j*.128,y=Math.abs(j)<3?1.54:.968
   counter.box('brass',gilt,x,y,0,.023,h-y,.024)
   counter.box('oak',walnut,x,.111,.307,.033,.77,.039)
  }
  for(const e of [-1,1])counter.box('oak',walnut,e*.815,.911,0,.069,h-.911,.076)
  counter.box('oak',oak,0,1.491,0,t.w,.076,.123)
  counter.put('ledger',.571,.974,.156,.34,.814)
  counter.put('bell',-.499,.973,.165,0,.39)
 }
 m.put('case',bed.x,floor+1.181,bed.z-.54,0,.81)
 m.box('oak',walnut,bed.x,floor+1.12,bed.z-.54,.923,.061,.413)
 if(!ownRug(list))runner(m,'kilim',-.522,floor+.019,c.centre+.471,1.17,3.61)
}

function wardroom(m,c,list){
 const {bed,box,floor,end,ceiling,glass:{paint}}=c
 seaChest(m.at(bed.x,floor,bed.z),paint,c.glass.cloth)
 furnish(m.at(box.x,floor,box.z),'chest')
 const t=chartTable(c,list)
 if(t){
  const desk=m.at(t.x,floor,t.z,Math.PI)
  desk.put('desk',0,0,0,0,1)
  desk.put('scrolls',-.41,.831,0,0,.87)
  shipLight(desk,.49,.831,-.026,.77)
  desk.put('scrolls',0,.831,.05,.14,.66)
  desk.put('stool',0,0,.63,0,1)
 }
 const arms=m.at(bed.x,floor,bed.z-1.057,Math.PI)
 arms.box('oak',walnut,0,0,0,1.03,ceiling-floor,.067)
 arms.box('plain',paint,0,.33,.044,.978,1.379,.033)
 for(const v of [.31,.65,1.72])arms.box('oak',maple,0,v,.065,1.066,.061,.145)
 for(let j=-2;j<=2;j++)arms.put('sabre',j*.176,.715,.118,0,.947)
 arms.box('brass',gilt,0,1.389,.174,1.03,.034,.048)
 if(!ownRug(list))runner(m,'faded',0,floor+.019,c.z+1.31,.719,1.844)
 // Crossed hangers and the first lieutenant's very small lookout.
 const rack=m.at(0,floor+.911,end-.108,Math.PI)
 rack.box('plain',paint,0,-.167,0,.84,.34,.059)
 for(const e of [-1,1]){
  rack.put('sabre',e*.313,-.128,.071,0,.74,null,0,e*1.16)
  rack.box('brass',gilt,e*.379,-.137,.042,.018,.29,.015)
 }
}

function racer(m,c,list){
 const {bed,box,floor,end,wide,ceiling,glass:{cloth,paint}}=c
 // A removable berth can be slung to windward. Nothing heavy is fastened
 // to the sole except the little locker and the two runners for the cot.
 const cot=m.at(bed.x,floor,bed.z)
 for(const e of [-1,1]){
  for(const z of [-.85,.86]){
   cot.cord([[.37*e,.72,z],[e*.29,ceiling-floor-.02,z]],.019,cream,7)
   cot.put('block',.29*e,ceiling-floor-.14,z,0,.43)
  }
  cot.tube('oak',maple,[[e*.37,.72,-.949],[e*.37,.72,.949]],.026,9)
  cot.tube('canvas',cloth,[[-.37,.71,e*.91],[0,.612,e*.91],[.37,.71,e*.91]],.052,8)
 }
 for(let j=0;j<14;j++){
  const p=(i,z)=>[(i/7-1)*.372,.548+.157*(i/7-1)**2,z]
  cot.face('canvas',cream,p(j,-.916),p(j,.916),p(j+1,.916),p(j+1,-.916))
  cot.face('canvas',cloth,p(j+1,-.916),p(j+1,.916),p(j,.916),p(j,-.916))
 }
 cot.put('bedroll',0,.61,.64,.04,.71)
 cot.put('coil',.056,0,-.21,0,.73)
 furnish(m.at(box.x,floor,box.z),'chest')
 m.put('hat_felt',box.x,floor+.62,box.z,.62,.88)
 const t=chartTable(c,list)
 if(t){
  const board=m.at(t.x,floor,t.z)
  board.box('oak',maple,0,.757,0,t.w,.054,t.d)
  for(const e of [-1,1]){
   const reach=c.f.width((t.z+e*.54)/c.f.half)-t.x-.146
   board.box('oak',maple,reach,.061,e*.54,.088,.741,.104)
   board.beam('oak',paint,[reach,.11,e*.54],[-t.w*.42,.769,e*.54],.056)
   board.beam('oak',walnut,[reach,.726,e*.54],[-t.w*.44,.726,e*.54],.068)
  }
  board.face('print',0xffffff,[-.33,.815,.56],[.252,.815,.56],[.25,.815,-.37],[-.33,.815,-.37],1,[...on('pilot',0,1),...on('pilot',1,1),...on('pilot',1,0),...on('pilot',0,0)])
  board.put('compass',0,.818,.241,-.19,.659)
  shipLight(board,.13,.818,-.56,.744)
 }
 const pennants=[cloth,0xc95935,0xf1d082,paint,cream]
 const line=Array.from({length:26},(_,j)=>[-wide+j*2*wide/25,ceiling-.091-.193*Math.sin(j*Math.PI/25),end-.145])
 m.cord(line,.009,cream,5)
 for(let j=0;j<5;j++){
  const a=line[1+j*5],b=line[4+j*5],tip=[(a[0]+b[0])*.5,(a[1]+b[1])*.5-.34,end-.168]
  m.face('canvas',pennants[j],a,b,tip)
 }
 keepsakes(m,c)
}

// A compass let into the boards of the two aisles. Each point has a
// light and a dark half, with longer tips on the cardinal bearings.
function windRose(m){
 for(const [r,y,c] of [[1.09,0,walnut],[1.04,.004,gilt],[1,.008,0x27303b]]){
  m.round('plain',c,0,y,0,r,.004,r,48)
 }
 for(let i=0;i<32;i++){
  const a=m.at(0,.014,0,i*Math.PI/16)
  a.box('brass',gilt,0,0,.943,.021,.003,i%4?.068:.107)
  if(i%2)continue
  const r=i%4?.412:i%8?.617:.862
  a.face('plain',cream,[-.042,0,.212],[0,0,r],[0,0,0])
  a.face('plain',i===16?0xb73324:oak,[0,0,0],[0,0,r],[.042,0,.212])
 }
 m.round('brass',gilt,0,.014,0,.094,.006,.094,16)
}

function signalLockers(m,c,plan=plottingRoom){
 const {floor,glass:{cloth}}=c
 if(plan===plottingRoom)runner(m,'rug',0,floor+.019,23.84,4.91,7.62)
 else runner(m,'kilim',0,floor+.019,18.44,3.17,5.56)
 for(const {x,z,w,d,kind} of plan){
  const yaw=-Math.sign(x)*Math.PI/2
  if(kind==='chair'){
   armchair(m,x,floor,z,cloth,yaw)
   continue
  }
  windRose(m.at(x*.66,floor,z-.8))
  const a=m.at(x,floor,z,yaw)
  a.box('oak',walnut,0,.052,0,d-.09,.768,w-.08)
  a.box('oak',maple,0,.82,0,d,.074,w)
  for(const y of [.06,.439,.81])a.box('brass',gilt,0,y,.395,d-.042,.026,.042)
  for(let i=0;i<6;i++){
   const u=(i-2.5)*.642
   for(const y of [.104,.474]){
    if(kind==='signals'&&y>.4){
     a.box('plain',0x211a19,u,y,.391,.591,.314,.014)
     for(let j=0;j<3;j++)a.box('canvas',[cloth,cream,0x274562,gilt][(j+i)%4],u,y+.083*j,.377,.551-j*.032,.085,.135-j*.018)
    }else{
     a.box('oak',oak,u,y,.395,.602,.313,.028)
     a.box('brass',gilt,u,y+.137,.426,.153,.044,.048)
    }
   }
  }
  a.put('scrolls',-1.46,.894,0,.19,1.28)
  if(kind==='signals'){
   for(let i=0;i<9;i++){
    const b=a.at(.79+i*.117,.894,0)
    b.box('canvas',[cloth,walnut,0x2a4a3b][i%3],0,0,0,.113,.394,.297)
    for(const y of [.062,.265,.318])b.box('brass',gilt,0,y,.149,.111,.018,.009)
   }
   shipLight(a,-.26,.894,0,.87)
  }else{
   // The brass telescope points out across the lake on a swivel.
   a.round('brass',gilt,0,.894,0,.222,.069,.151,16)
   a.round('plain',walnut,0,.958,0,.065,.334,.042,12)
   const b=a.at(0,1.37,0,.895)
   for(const [z,v,r,col] of [[-.84,.14,.142,gilt],[.14,.52,.105,walnut],[.52,.79,.062,gilt],[.79,.85,.073,0x282426],[-.88,-.79,.16,walnut]]){
    b.tube('plain',col,[[0,-z*.17,z],[0,-v*.17,v]],r,14)
   }
   oval(b,0x253c45,0,.147,-.858,.154,.154,.023,12)
   oval(b,0x182433,0,-.143,.838,.071,.071,.019,10)
   a.put('compass',1.49,.894,.05,-.5,1.32)
  }
 }
}

// The blockading captain plots the next attack in miniature. His counterpart
// on the two-decker expects his officers to dress for dinner.
function flagship(m,c,list){
 const {floor,ceiling,end,wide,glass:{paint,cloth,trophy}}=c
 const iron=trophy==='blockade',rib=iron?0x354048:walnut
 const h=ceiling-floor
 for(const back of [2.24,5.14,8.04]){
  const z=end-back,r=c.f.width(z/c.f.half)-.24,a=m.at(0,ceiling,z)
  a.box('plain',rib,0,-.19,0,r*2,.133,.21)
  a.box('brass',gilt,0,-.208,0,r*2,.021,.226)
  for(const e of [-1,1]){
   const bend=Array.from({length:13},(_,i)=>{
    const t=i*Math.PI/24
    return [e*(r-1.18+1.18*Math.cos(t)),-1.32+1.18*Math.sin(t),0]
   })
   a.tube('plain',rib,bend,.109,9)
   a.box('plain',rib,e*r,-h,0,.141,h,.188)
   for(const y of [-.33,-1.39,-h+.67])a.box('brass',gilt,e*r,y,0,.196,.088,.24)
  }
 }
 const table=chartTable(c,list)
 if(!table)return
 const {w,d,x,z}=table,t=m.at(x,floor,z)
 if(iron&&!list.length)signalLockers(m,c)
 if(!iron&&!ownRug(list))runner(t,'rug',0,.019,0,4.6,7.35)
 for(const e of [-1,1]){
  for(const f of [-1,1]){
   const u=e*(w*.5-.44),v=f*(d*.5-.29)
   t.round('plain',rib,u,0,v,.123,.8,.092,10)
   for(const y of [.04,.59])t.round('brass',gilt,u,y,v,.144,.071,.144,10)
  }
  t.box('oak',walnut,e*(w*.5-.43),.61,0,.164,.18,d-.22)
 }
 if(iron){
  t.box('plain',rib,0,.758,0,w,.158,d)
  const u=w*.5-.12,v=d*.5-.16
  t.face('print',0xffffff,[-u,.92,v],[u,.92,v],[u,.92,-v],[-u,.92,-v],1,[...on('chart',0,1),...on('chart',1,1),...on('chart',1,0),...on('chart',0,0)])
  for(const e of [-1,1]){
   t.box('brass',gilt,e*(u+.023),.92,0,.048,.094,d)
   t.box('brass',gilt,0,.92,e*(v+.023),w,.094,.048)
   for(let i=0;i<4;i++){
    if(e===1&&i===3)continue
    const ship=t.at(e*(.27+.21*i),.921,(i-1.5)*.924-e*.26,e*1.16+.3*i)
    ship.round('plain',rib,0,0,0,.084,.029,.092,10)
    ship.box('oak',walnut,0,.029,0,.116,.069,.299)
    ship.round('brass',gilt,0,.09,0,.009,.33,.009,6)
    ship.box('canvas',e>0?0xb63b24:0x245390,.072,.296,0,.147,.102,.015)
    ship.box('canvas',cream,0,.121,-.059,.198,.141,.025)
   }
   const lamp=t.at(0,2.16,e*1.38)
   lamp.round('brass',gilt,0,.25,0,.028,h-2.42,.028,8)
   lamp.round('fire',0xffda8a,0,.014,0,.136,.227,.118,12)
   lamp.round('plain',rib,0,.21,0,.384,.216,.103,18)
   lamp.round('brass',gilt,0,.203,0,.391,.033,.391,18)
   for(let i=0;i<8;i++)lamp.at(0,0,0,i*Math.PI/4).beam('brass',gilt,[0,0,0],[0,.212,.196],.018)
  }
  t.put('compass',-.843,.922,-1.66,.29,1.19)
  t.put('scrolls',.679,.922,1.794,.25,1.18)
 }else{
  t.box('oak',oak,0,.746,0,w-.61,.081,d)
  t.box('canvas',cream,0,.828,0,w-.66,.021,d-.07)
  t.box('canvas',cloth,0,.85,0,.486,.009,d-.03)
  for(const e of [-1,1])for(let i=0;i<4;i++){
   const v=(i-1.5)*1.24
   armchair(t,e*.983,0,v,cloth,-e*Math.PI/2)
   t.put('dish',e*.63,.85,v,0,1.23)
   t.put('spoon',e*.63,.853,v+.23,0,1)
   t.put('chalice',e*.451,.85,v-.245,0,1)
   t.put(i%2?'apple':'loaf',e*.619,.89,v,.3,.74)
  }
  for(const [i,name] of ['pitcher','pie','flowers','apples','jug'].entries())t.put(name,0,.861,(i-2)*.947,i,.89)
  const light=t.at(0,2.046,0)
  light.round('brass',gilt,0,0,0,.126,h-2.07,.026,10)
  for(let i=0;i<10;i++){
   const a=light.at(0,0,0,i*Math.PI/5)
   a.tube('brass',gilt,[[0,.53,0],[0,.165,.464],[0,.121,.682],[0,.254,.741]],.036,7)
   a.round('brass',gilt,0,.233,.74,.041,.076,.108,9)
   a.round('plain',cream,0,.305,.74,.043,.19,.039,8)
   a.round('fire',0xffc052,0,.496,.74,.032,.095,.001,6)
  }
 }
}

// A flat lid wide enough to sleep on. In daylight the master's
// bedding is rolled in its striped outer cloth and lashed at the head.
function seaChest(b,paint,cloth){
 const iron=0x372f29
 for(const e of [-1,1])b.box('oak',walnut,0,0,e*.69,.78,.087,.127)
 b.box('oak',walnut,0,.069,0,.82,.381,1.86)
 for(let j=0;j<3;j++)b.box('oak',j===1?paint:oak,0,.1+j*.099,0,.83,.096,1.872)
 b.box('oak',walnut,0,.406,0,.858,.059,1.904)
 for(let j=-2;j<=2;j++)b.box('oak',j%2?oak:0xaa7244,j*.169,.464,0,.167,.055,1.896)
 for(const e of [-1,1]){
  b.box('plain',iron,0,.068,e*.916,.84,.331,.044)
  for(const z of [e*.71,e*.834]){
   b.box('plain',iron,0,.073,z,.851,.325,.064)
   b.box('plain',iron,0,.4,z,.868,.123,.064)
   for(const y of [.13,.352,.46])b.round('brass',gilt,.429,y,z,.014,.023,.014,6)
  }
  const v=e*.967
  b.cord([[-.168,.303,v],[-.185,.204,v+e*.045],[0,.174,v+e*.055],[.185,.204,v+e*.045],[.168,.303,v]],.018,0xcfad73,7)
  for(const x of [-.169,.169])b.box('brass',gilt,x,.27,v,.056,.076,.048)
  for(const z of [.08,.125])b.box('brass',gilt,.423,.157,e*z,.017,.185,.019)
 }
 b.box('plain',iron,.432,.23,0,.044,.25,.094)
 b.box('brass',gilt,.465,.227,0,.061,.096,.107)
 b.box('plain',iron,.497,.248,0,.009,.035,.013)
 b.tube('canvas',cloth,[[-.367,.66,.491],[-.314,.661,.491],[0,.654,.48],[.299,.667,.49],[.377,.657,.501]],t=>.143+.021*Math.sin(Math.PI*t),12)
 for(const e of [-1,1]){
  const x=e*.37
  b.tube('canvas',cream,[[x,.66,.49],[x*1.014,.66,.49]],.139,12)
  for(let i=0;i<12;i++){const p=j=>[x,.66+.141*Math.sin(j*Math.PI/6),.49+.141*Math.cos(j*Math.PI/6)];b.face('canvas',cream,[x,.66,.49],p(i),p(i+e))}
  const roll=Array.from({length:35},(_,i)=>[x*1.012,.66+.004*i*Math.cos(i*.5),.49+.004*i*Math.sin(i*.5)])
  b.tube('canvas',cloth,roll,t=>.025-.014*t,6)
  for(const [u,c] of [[.26,cream],[.29,paint],[.185,walnut]])b.tube('canvas',c,[[e*u,.66,.49],[e*(u+.022),.66,.49]],.164,12)
 }
}

// The shelf follows the curve of the port side. Stays go up to the
// deck beams so even a shelf under a side light has proper support.
function bedside(m,c,left,right){
 const {floor,end,ceiling,glass:{paint,cloth,trophy},f}=c
 const width=z=>f.width(z/f.half)-.18,z=end-.745
 const a=Math.atan(width(z-.5)-width(z+.5))
 const wall=m.at(-width(z)+.242,floor+1.168,z,Math.PI/2+a)
 // Each trade stows things differently. Hold the loads against a roll.
 const top=ceiling-floor-1.168
 for(const [i,[name,size]] of [left,right].entries()){
  const e=i?1:-1,x=e*.258
  const lift=trophy==='lumber'&&i?.148:0
  wall.put(name,x,lift+.054-library.props[name].low[1]*size,0,i?.23:-.27,size)
 }
 if(trophy==='market'){
  for(const e of [-1,1]){
   const basket=wall.at(e*.258,0,0)
   basket.round('oak',oak,0,.011,0,.155,.042,.196,14)
   for(let i=0;i<3;i++)basket.tube('oak',i%2?walnut:maple,Array.from({length:17},(_,j)=>[.211*Math.sin(j*Math.PI/8),.061+i*.037,.19*Math.cos(j*Math.PI/8)]),.018,6)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    basket.beam('oak',oak,[.17*Math.sin(a),.02,.154*Math.cos(a)],[.219*Math.sin(a),.154,.195*Math.cos(a)],.023)
   }
   for(const side of [-1,1])basket.cord([[side*.205,.046,0],[side*.178,.163,0],[0,top,0]],.016,cream,6)
  }
  return
 }
 if(trophy==='merchant'){
  wall.box('oak',walnut,0,0,0,1.154,.053,.363)
  wall.box('oak',oak,0,.05,-.145,1.124,.41,.039)
  wall.box('oak',maple,0,.45,0,1.183,.044,.396)
  for(const e of [-1,0,1])wall.box('oak',walnut,e*.544,.05,0,.054,.412,.346)
  for(const e of [-1,1]){
   wall.box('oak',paint,e*.256,-.154,0,.506,.147,.35)
   wall.box('brass',gilt,e*.256,-.093,.18,.101,.041,.018)
   wall.box('oak',walnut,e*.49,.47,-.121,.08,top-.47,.067)
  }
  return
 }
 if(trophy==='freight'){
  for(let j=-2;j<=2;j++)wall.box('oak',oak,0,.008,j*.069,1.043,.045,.061)
  for(const e of [-1,1]){
   wall.box('oak',maple,e*.489,.05,0,.062,.23,.368)
   for(const h of [.076,.195])wall.box('oak',maple,0,h,e*.168,1.019,.061,.034)
   for(const j of [-1,1])wall.cord([[e*.404,.073,j*.202],[e*.404,-.021,j*.197],[e*.404,-.021,-j*.196],[e*.404,top,-j*.196]],.015,walnut,5)
  }
  return
 }
 if(trophy==='lumber'){
  for(const e of [-1,1]){
   const rack=wall.at(e*.26,e>0?.148:0,0)
   for(const j of [-1,0,1])rack.tube('oak',j?maple:oak,[[-.254,0,j*.106],[.254,0,j*.106]],.054,10)
   for(const j of [-1,1]){
    rack.box('oak',walnut,j*.167,-.08,0,.055,.046,.345)
    rack.cord([[j*.167,top-rack.y+wall.y,-.141],[j*.167,-.089,-.18],[j*.167,-.089,.18],[j*.167,top-rack.y+wall.y,.141]],.014,cream,6)
   }
  }
  return
 }
 if(trophy==='ordnance'){
  for(const e of [-1,1]){
   const brass=wall.at(e*.26,0,0)
   brass.round('plain',0x34373b,0,-.091,0,.161,.122,.192,14)
   brass.round('brass',gilt,0,.031,0,.201,.022,.2,14)
   for(let j=0;j<8;j++)brass.at(0,0,0,Math.PI*j/4).box('brass',gilt,0,-.057,.177,.027,.036,.019)
   brass.round('plain',0x29282a,0,.052,-.163,.023,top-.052,.023,9)
   brass.round('brass',gilt,0,top-.076,-.163,.059,.077,.059,9)
  }
  return
 }
 if(trophy==='logging'){
  wall.box('oak',maple,0,-.05,0,1.114,.103,.346)
  wall.tube('oak',walnut,[[-.553,0,.158],[.558,0,.158]],.055,9)
  for(const e of [-1,1]){
   wall.beam('oak',oak,[e*.452,-.31,-.185],[e*.452,-.049,.137],.078)
   wall.box('oak',oak,e*.452,-.341,-.178,.083,top+.341,.088)
   wall.box('plain',0x343a3b,e*.452,-.071,0,.048,.026,.429)
  }
  return
 }
 if(trophy==='winch'){
  wall.box('plain',paint,0,0,0,1.033,.053,.318)
  for(const e of [-1,1]){
   wall.tube('plain',0x363535,[[e*.482,top,-.126],[e*.482,.084,-.126],[e*.482,.024,.139],[e*.482,top,.139]],.021,8)
   for(let j=0;j<4;j++)wall.round('brass',gilt,e*.482,.16+j*.179,.139,.033,.041,.033,8)
  }
  wall.tube('brass',gilt,[[-.482,.088,.14],[.482,.088,.14]],.018,9)
  return
 }
 if(trophy==='catch'){
  wall.box('oak',paint,0,0,0,1.072,.053,.321)
  for(const e of [-1,1]){
   for(const v of [-.116,.127])wall.round('brass',gilt,e*.489,.05,v,.012,ceiling-floor-1.21,.012,6)
   wall.box('oak',maple,e*.499,.053,0,.046,.128,.318)
  }
  wall.box('brass',gilt,0,.138,.127,1.036,.022,.022)
  // Cork floats and a net still dripping over the locker.
  const net=(i,j)=>[(i-5)*.088,-.079-.064*j-.131*Math.sin(i*Math.PI/10),-.054+.038*Math.cos(i*.65+j*.45)]
  for(const i of [0,10])wall.cord([net(i,0),[(i-5)*.088,.018,-.054]],.011,cream,5)
  for(let i=0;i<=10;i++){
   wall.cord(Array.from({length:5},(_,j)=>net(i,j)),.006,cream,4)
   if(!(i%2))wall.round('oak',i%4?maple:0xb24829,...net(i,0),.028,.084,.028,8)
  }
  for(let j=0;j<=4;j++)wall.cord(Array.from({length:11},(_,i)=>net(i,j)),.006,cream,4)
 }else if(trophy==='dispatch'){
  // The dispatch bag hangs by its shoulder strap. The flap folds
  // out to make a writing board for receipts.
  wall.box('oak',walnut,0,0,0,1.021,.054,.364)
  wall.box('canvas',0x753d25,0,.053,-.146,.986,.491,.036)
  for(const e of [-1,1]){
   wall.beam('oak',walnut,[e*.466,.496,-.144],[e*.191,top,-.136],.048)
   wall.cord([[e*.482,.387,-.128],[e*.482,.047,.171]],.011,cream,5)
   wall.round('brass',gilt,e*.482,.046,.171,.023,.021,.023,9)
  }
  for(let i=-2;i<=2;i++){
   const x=i*.18
   wall.box('canvas',paint,x,.219,-.109,.171,.31,.032)
   wall.box('plain',cream,x,.243,-.076,.151,.214-(i%2)*.031,.046)
   wall.box('canvas',i%2?0x854123:0x9b562d,x,.213,-.043,.178,.143,.031)
   wall.box('brass',gilt,x,.286,-.019,.056,.026,.012)
  }
 }else if(trophy==='tea'){
  // Two round tea trays share a single stem and hang level in a swell.
  wall.round('brass',gilt,0,-.027,0,.023,top+.027,.023,10)
  wall.round('brass',gilt,0,top-.055,0,.073,.055,.084,10)
  wall.tube('brass',gilt,[[-.265,.011,0],[.265,.011,0]],.025,8)
  for(const e of [-1,1]){
   const x=e*.256
   wall.round('oak',paint,x,.009,0,.177,.045,.213,16)
   for(const h of [.048,.099])wall.tube('brass',gilt,Array.from({length:17},(_,j)=>[x+.207*Math.sin(j*Math.PI/8),h,.207*Math.cos(j*Math.PI/8)]),.009,6)
   for(const v of [-1,1]){
    wall.round('brass',gilt,x,.05,v*.207,.012,.063,.012,7)
    wall.tube('brass',gilt,[[x,.103,v*.207],[0,top-.074,0]],.008,6)
   }
   wall.tube('brass',gilt,[[x,0,0],[x,-.087,0],[x,-.087,.052],[x,-.051,.057]],.009,6)
   wall.put('mug',x,-.18,-.044,-Math.PI/2,1.02)
  }
 }
}

function keepsakes(m,c,list){
 const {floor,box,glass:{trophy,paint,cloth},end,wide}=c
 if(trophy==='regatta'){
  // Four wins at the narrows, and a pennant for the one time she came second.
  const cups=m.at(0,floor+.65,end-.093,Math.PI)
  cups.box('oak',maple,0,0,0,1.27,.055,.196)
  for(const e of [-.46,-.154,.154,.46])cups.put('chalice',e,.055,0,0,1.11)
 }
 const display=([name,size],left,right)=>{
  const tray=m.at(box.x,floor+.62,box.z,Math.PI)
  if(name)tray.put(name,0,0,0,.51,size)
  bedside(m,c,left,right)
  if(!c.glass.table&&!ownRug(list))runner(m,'kilim',0,floor+.019,c.centre+.217,Math.min(wide*.88,1.37),Math.max(.985,end-c.z-1.14))
 }
 if(trophy==='mail'){
  // A sorting rack for the mails and a gull who has decided to stay.
  const rack=m.at(0,floor+.626,end-.086,Math.PI)
  for(const h of [0,.201,.402])rack.box('oak',maple,0,h,0,1.788,.03,.241)
  for(let i=-4;i<=4;i++)rack.box('oak',walnut,i*.218,0,0,.024,.433,.235)
  for(let i=0;i<8;i++)rack.box('plain',i%2?cream:0xe9d5aa,(i-3.5)*.218,.03+.201*(i%2),0,.17,.063+.018*(i%4),.24)
  m.put('gull',box.x,floor+.618,box.z,2.84,.794)
 }
 if(trophy==='catch')display(['fishbasket',.49],['coil',.31],['tankard',.82])
 if(trophy==='dispatch')display(['scrolls',.68],['ledger',.55],['hat_felt',.83])
 if(trophy==='market'){
  display(['pumpkin',1.22],['apples',.53],['onions',.76])
  // A kitchen garden in the light of the after windows.
  const pots=m.at(.32,floor+.852,end-.239)
  pots.box('oak',maple,0,-.055,0,1.117,.055,.376)
  for(const e of [-1,1])pots.beam('oak',walnut,[e*.462,-.29,.145],[e*.462,-.04,-.121],.058)
  for(const i of [-1,1]){
   pots.put('planter',i*.39,0,0,.71,.88)
   pots.put('herbs',i*.39,.19,0,i,.766)
  }
 }
 if(trophy==='merchant'){
  display(['bolts',.68],['ledger',.91],['scrolls',.56])
  const t=chartTable(c,list)
  if(t){
   const shop=m.at(t.x,floor,t.z,Math.PI)
   shop.box('oak',walnut,0,.06,0,t.w-.08,.811,t.d-.08)
   shop.box('oak',maple,0,.862,0,t.w,.061,t.d)
   shop.box('canvas',cloth,0,.924,0,t.w-.1,.007,t.d-.1)
   for(const j of [-1,0,1])for(const h of [.116,.46]){
    shop.box('oak',oak,j*.443,h,.401,.43,.326,.034)
    shop.box('brass',gilt,j*.443,h+.17,.424,.122,.028,.047)
   }
   shop.put('gold',.214,.932,.218,.45,.74)
   shop.put('jug',-.47,.931,-.16,.41,1.14)
   shop.put('scrolls',-.31,.931,.16,.17,.91)
   for(let i=0;i<6;i++)shop.round('brass',gilt,-.11+i*.041,.932,.17+.033*Math.cos(i*2),.019,.006,.02,9)
  }
 }
 if(trophy==='freight'){
  display([],['cabbage',1],['cabbage',.8])
  // The ship's turtle has made a start on the consignment.
  const crate=m.at(box.x-.907,floor+.584,end-.239,Math.PI)
  crate.box('oak',maple,0,-.044,0,.721,.082,.41)
  for(const e of [-1,1]){
   for(const h of [.03,.143])crate.box('oak',maple,0,h,e*.189,.701,.089,.022)
   crate.box('oak',oak,e*.336,0,0,.033,.25,.376)
   crate.put('cabbage',e*.206,.089,0,.12,1.1)
  }
  crate.put('cabbage',0,.144,0,-.41,1.3)
  m.put('cabbage',box.x-.31,floor+.606,box.z,.29,.69)
 }
 if(trophy==='lumber'){
  display(['scrolls',.94],['hatchet',.86],['hat_felt',.94])
  // A log driver is making a model of his first raft.
  const t=chartTable(c,list)
  if(t){
   const work=m.at(t.x,floor,t.z)
   for(const e of [-1,1]){
    work.box('oak',walnut,e*.696,0,0,.092,.76,1.06)
    work.box('oak',maple,e*.696,0,0,.26,.112,1.16)
   }
   work.box('oak',oak,0,.73,0,t.w,.116,t.d)
   work.put('plane',.51,.846,-.375,.41,.9)
   work.put('vice',-.64,.846,-.551,.01,.88)
   shipLight(work,.652,.846,.35,1)
   const raft=work.at(-.131,.846,.097,.33)
   for(let j=-4;j<=4;j++)raft.tube('oak',j%2?maple:oak,[[-.49,.036,j*.071],[.51,.036,j*.071]],.036,8)
   for(const e of [-1,1]){
    raft.box('oak',walnut,e*.346,.072,0,.059,.049,.671)
    raft.cord([[e*.431,.074,0],[0,.775,0]],.007,cream,5)
   }
   raft.round('oak',maple,0,.05,0,.023,.862,.017,8)
   raft.face('canvas',cream,[.024,.785,0],[.033,.165,0],[.322,.165,0])
   raft.face('canvas',cream,[.322,.165,0],[.033,.165,0],[.024,.785,0])
   raft.face('canvas',paint,[0,.906,0],[0,.79,0],[-.227,.879,0])
   raft.face('canvas',paint,[-.227,.879,0],[0,.79,0],[0,.906,0])
  }
  if(!ownRug(list))runner(m,'faded',-.514,floor+.019,c.centre+.213,1.4,4.51)
 }
 if(trophy==='ordnance'){
  display(['helmet',.91],['mug',.86],['hat_kettle',.86])
  const sight=m.at(0,floor+.532,end-.216,Math.PI)
  for(const e of [-1,1]){
   const shot=sight.at(e*.831,0,0)
   shot.box('oak',walnut,0,0,0,.539,.069,.361)
   for(let i=0;i<3;i++)for(let j=i;j<3;j++){
    const x=(j-1-i*.5)*.143
    oval(shot,0x414347,x,.14+i*.124,0,.071,.071,.071,16)
   }
  }
  sight.box('oak',walnut,0,0,0,.991,.099,.413)
  for(let j=-2;j<=2;j++)sight.round('brass',gilt,j*.117,.078,.207,.024,.043,.024,9)
 }
 if(trophy==='tea'){
  display([],['plates',.74],['pie',.84])
  const tray=m.at(box.x,floor+.621,box.z,Math.PI)
  tray.put('mug',.234,0,.084,-.15,1.11)
  tray.put('mug',-.257,0,-.056,1.44,1.11)
  tray.put('spoon',-.134,0,.128,1.31,.79)
  tray.put('lemon',.337,0,-.095,.31,.88)
 }
 if(trophy==='logging'){
  display([],['hat_straw',.71],['jug',.86])
  const rack=m.at(-.14,floor+.546,end-.11,Math.PI)
  rack.box('oak',walnut,0,0,0,1.03,.416,.06)
  for(const e of [-1,1]){
   rack.put('axe',e*.333,.02,.065+e*.017,Math.PI/2,.908,null,-e*1.012)
   rack.box('brass',gilt,e*.322,.024,.079,.105,.064,.076)
  }
  rack.put('hat_fur',0,.429,.017,.43,1)
 }
 if(trophy==='winch'){
  display(['fishskull',.46],['tankard',.91],['pear',1.53])
  const bite=m.at(.074,floor+.54,end-.256,Math.PI)
  bite.box('oak',oak,0,0,0,1.15,.06,.38)
  bite.put('windlass',0,.062,-.101,0,.531)
  bite.put('coil',-.41,.064,.121,.71,.324)
  bite.put('crow',.266,.062,.082,-.91,.88)
 }
}


// A light is cut through the bulwark. The glass sits a hand behind the
// outside planks and each lead follows the tumblehome of that station.
function sideLight(b,c,side,a,d,A,D,light){
 const {f}=c,{y,head}=light,h=head-y,w=d-a
 const at=(u,v,pad=0)=>{
  const z=a+u*w,t=z/f.half,Y=y+v*h
  return [side*(f.width(t)-f.inward(Y-f.sheer(t))+pad),Y,z]
 }
 const n=w>1.75?4:w>1.12?3:2
 const jamb=(u,z)=>[side*(A+(D-A)*u),z,a+w*u]
 const lead=0x493d34,stile=0x78482a
 const came=(a,y,bx,Y)=>{
  const r=.011/h
  const strip=[at(a,y-r,-.067),at(a,y+r,-.067),at(bx,Y+r,-.067),at(bx,Y-r,-.067)]
  b.face('plain',lead,...strip);b.face('plain',lead,...strip.reverse())
 }
 const beam=(col,p,q,r,t=r)=>b.beam('oak',col,p,q,r,t)
 for(let i=0;i<=n;i++){
  const l=i/n,r=(i+1)/n
  if(i<n){
   const pane=[at(l,0,-.086),at(l,1,-.086),at(r,1,-.086),at(r,0,-.086)]
   b.face('glass',0xb0cdd6,...(side>0?pane:pane.reverse()))
   for(const v of [0,1]){
    const sill=[jamb(l,y+v*h),jamb(r,y+v*h),at(r,v,.034),at(l,v,.034)]
    b.face('oak',stile,...((v?side<0:side>0)?sill:sill.reverse()))
   }
   beam(lead,at(l,.56,-.071),at(r,.56,-.071),.04)
   if(h>.72)for(const v of [0,.56]){
    const m=v?v+.22:.28
    for(const q of [v,2*m-v]){
     came(l,m,(l+r)/2,q)
     came((l+r)/2,q,r,m)
    }
   }
  }
  if(i===0||i===n){
   const cheek=[jamb(l,y),at(l,0,.055),at(l,1,.055),jamb(l,head)]
   b.face('oak',walnut,...((i?side<0:side>0)?cheek:cheek.reverse()))
   beam(stile,at(l,0),at(l,1),.117,.12)
   beam(gilt,at(l,0,.061),at(l,1,.061),.019)
   beam(maple,jamb(l,y),jamb(l,head),.095)
  }else beam(lead,at(l,0,-.07),at(l,1,-.07),.04,.046)
 }
 for(const v of [0,1]){
  const path=Array.from({length:n+1},(_,i)=>at(i/n+(i===0?-.07:i===n?.07:0)/w,v))
  moulding(b,'oak',v?walnut:stile,path,[side,0,0],[[-.13,-.057],[.047,-.057],[.101,-.02],[.101,.015],[.061,.048],[-.13,.048]])
  for(let i=0;i<n;i++)beam(gilt,at(i/n,v,.103),at((i+1)/n,v,.103),.017)
 }
}

// The raised hood only covers the flight on shallow hulls. The sole, lining,
// coamings and door frame share the hull batch, including when seen from shore.
// Only the part that actually moves leaves the joinery batch. Shipmates
// and visitors sample the same motion from the door clock.
function curios(m,c,s,palette,contents){
 const {x,y,z,shelf}=keepsake(s),base=m.at(x,y,z),parts=[]
 if(shelf){
  base.box('oak',maple,0,-.067,.018,.807,.065,.399)
  for(const e of [-1,1])base.beam('brass',gilt,[e*.32,-.249,.161],[e*.32,-.061,-.142],.034)
 }
 const turn=(piece,move)=>{
  const group=piece.finish(palette)
  contents.push(group)
  parts.push((u,k)=>{
   group.position.set(x,y,z)
   move(group,u,k)
   group.updateMatrix()
  })
 }
 const {sin,cos,PI}=Math
 const small=new Mason()
 const hull=s.hull
 if(hull==='mackinaw'){
  small.put('perch',.044,-.057,0,1.41,1.06)
  for(let i=-3;i<=3;i++){
   const a=i*.047
   small.cord([[0,.025,a],[.092,-.122,a],[0,-.14,a],[-.068,-.082,a],[0,.025,a]],.005,cream,4)
  }
  for(const h of [-.086,-.032])small.cord([[.069,h,-.163],[.069,h,.163]],.006,cream,4)
  turn(small,(o,u,k)=>{o.position.y+=u*.227;o.position.x+=u*.173;o.rotation.z=u*sin(18*k)*.18})
 }else if(hull==='heron'){
  base.box('plain',cream,0,.004,0,.217,.014,.144)
  for(let i=0;i<5;i++)base.box('plain',walnut,.008,.019,i*.018-.04,.16-i*.013,.002,.004)
  small.box('plain',0xf5e1ba,0,0,-.073,.218,.009,.146)
  small.round('plain',0xab3429,0,.009,-.132,.026,.008,.026,10)
  turn(small,(o,u)=>{o.position.y+=.024;o.position.z+=.071;o.rotation.x=2.81*u})
 }else if(hull==='schooner'){
  base.round('brass',gilt,0,-.208,0,.012,.853,.012,9)
  base.round('brass',gilt,0,.644,0,.029,.038,.029,9)
  for(const e of [1,-1])small.face('canvas',c.glass.cloth,[0,.168-e*.088,0],[-.313,.173,0],[0,.168+e*.088,0])
  small.box('brass',gilt,0,.071,0,.036,.196,.036)
  turn(small,(o,u,k)=>{o.position.y+=u*.334;o.rotation.y=.18*sin(35*k)*u})
 }else if(hull==='scow'){
  small.put('flowers',0,0,0,0,.766)
  turn(small,(o,u)=>{o.scale.y=.77+.292*u;o.rotation.x=.25*(1-u)})
  const can=new Mason()
  can.round('plain',0x4e847a,0,0,0,.083,.128,.083,12)
  can.tube('brass',gilt,[[.055,.046,0],[.185,.153,0]],.019,8)
  can.cord([[-.07,.021,0],[-.142,.02,0],[-.141,.14,0],[-.069,.121,0]],.012,gilt,6)
  turn(can,(o,u)=>{o.position.x-=.213+.056*u;o.position.y+=.476*u;o.position.z-=.098*(1-u);o.rotation.z=-1.32*u})
  const water=new Mason()
  water.tube('plain',0x85cfd3,[[0,0,0],[.017,-.052,0],[.033,-.193,0]],.008,6)
  turn(water,(o,u)=>{o.visible=u>.94;o.position.x-=.073;o.position.y+=.34})
 }else if(hull==='trader'){
  base.round('brass',gilt,0,0,0,.086,.037,.086,12)
  base.round('brass',gilt,0,.016,0,.015,.306,.015,8)
  small.box('brass',gilt,0,0,0,.404,.021,.026)
  for(const e of [-1,1]){
   for(const f of [-1,1])small.cord([[.167*e,0,0],[.167*e,-.167,.079*f]],.005,walnut,4)
   small.round('brass',gilt,e*.167,-.189,0,.057,.029,.09,12)
  }
  turn(small,(o,u,k)=>{o.position.y+=.311;o.rotation.z=.22-u*.523+.106*sin(k*32)*u})
  const coin=new Mason()
  coin.round('brass',0xffca27,0,0,0,.043,.014,.043,14)
  turn(coin,(o,u)=>{o.position.x+=.17-.054*u;o.position.z-=.216*(1-u);o.position.y+=.089*u+.284*sin(u*PI)})
 }else if(hull==='barge'){
  small.put('turtle',0,0,0,-PI/2,.86)
  turn(small,(o,u,k)=>{o.position.x-=.179*u;o.rotation.y=.14*sin(32*k)*u;o.rotation.z=.252*u+.075*sin(k*26)*u})
 }else if(hull==='longbarge'){
  if(shelf)for(let i=-2;i<=2;i++)base.tube('oak',maple,[[-.28,.039,i*.063],[.26,.039,i*.063]],.032,8)
  base.box('oak',walnut,0,0,0,.063,.147,.056)
  small.tube('oak',oak,[[-.541,-.096,0],[.177,.019,0]],.016,9)
  small.box('oak',maple,-.488,-.112,0,.153,.032,.078)
  turn(small,(o,u,k)=>{o.position.y+=.114;o.rotation.y=.27+.74*u*sin(k*11);o.rotation.z=.052*cos(k*11)*u})
 }else if(hull==='gunscow'){
  small.put('navalgun',0,0,0,Math.PI*1.5,.359)
  turn(small,(o,u)=>{o.position.x+=u*.228})
 }else if(hull==='brig'){
  nightOwl(base.at(0,0,0,-2.26),small)
  turn(small,(o,u,k)=>{o.position.y+=.284-.018*sin(PI*u);o.rotation.set(-.05-.196*u,-2.94+1.01*u,.21*sin(18*k)*u,'YXZ')})
 }else if(hull==='sovereign'){
  base.round('brass',gilt,0,0,0,.173,.091,.165,20)
  base.round('plain',0x213937,0,.09,0,.146,.01,.146,20)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   base.beam('brass',gilt,[.11*Math.sin(a),.102,.11*Math.cos(a)],[.144*Math.sin(a),.102,.144*Math.cos(a)],.01)
  }
  small.beam('brass',gilt,[0,.12,-.127],[0,.12,.127],.022)
  turn(small,(o,u)=>{o.rotation.y=u*6.28})
 }else if(hull==='crown'){
  base.round('brass',gilt,0,0,0,.116,.056,.076,18)
  base.round('brass',gilt,0,.054,0,.076,.119,.144,18)
  base.round('plain',0x713958,0,.162,0,.151,.03,.152,18)
  base.put('goose',0,.179,0,Math.PI+.51,.19)
  small.round('brass',gilt,0,0,-.143,.147,.118,.104,18)
  small.round('brass',gilt,0,.117,-.143,.104,.051,.035,18)
  small.round('plain',0x593c7a,0,.167,-.143,.028,.044,.028,12)
  turn(small,(o,u)=>{o.position.y+=.191;o.position.z+=.143;o.rotation.x=u*1.27})
 }else if(hull==='frigate'){
  small.put('hat_felt',0,0,0,Math.PI+.12,1.07)
  turn(small,(o,u)=>{o.position.y+=.144*u;o.rotation.z=-u*.51})
 }else if(c.glass.trophy==='tea'){
  small.round('plain',0x29696c,0,0,0,.085,.133,.088,15)
  small.round('brass',gilt,0,.133,0,.102,.037,.043,14)
  small.round('plain',walnut,0,.17,0,.017,.021,.017,9)
  small.tube('plain',0x29696c,[[.065,.041,0],[.12,.071,0],[.153,.151,0]],t=>.031-.017*t,9)
  small.cord([[-.05,.042,0],[-.133,.038,0],[-.135,.137,0],[-.06,.13,0]],.014,walnut,6)
  turn(small,(o,u)=>{o.position.x+=u*.044;o.position.y+=.333*u;o.position.z+=.056*u;o.rotation.z=-u*1.08})
  const tea=new Mason()
  tea.tube('plain',0x80380e,[[0,0,0],[.013,-.038,0],[.013,-.179,0]],.008,6)
  turn(tea,(o,u)=>{o.visible=u>.96;o.position.x+=.241;o.position.y+=.269;o.position.z+=.056})
 }else if(c.glass.trophy==='winch'){
  base.box('brass',gilt,0,0,0,.03,.324,.034)
  base.box('brass',gilt,0,.304,-.073,.031,.024,.176)
  small.box('oak',walnut,0,-.012,0,.127,.024,.021)
  small.box('brass',gilt,.059,-.012,-.026,.024,.026,.074)
  turn(small,(o,u)=>{o.position.y+=.104;o.rotation.z=u*PI*4})
  const hook=new Mason()
  hook.cord([[0,0,0],[0,-.065,0],[.036,-.08,0],[.058,-.041,0]],.012,gilt,8)
  turn(hook,(o,u)=>{o.position.y+=.125+.145*u;o.position.z-=.137})
  const line=new Mason()
  line.cord([[0,0,0],[0,-.18,0]],.006,cream,5)
  turn(line,(o,u)=>{o.position.y+=.305;o.position.z-=.137;o.scale.y=1-u*.806})
 }else if(hull==='tug'){
  base.round('oak',walnut,0,0,0,.154,.116,.144,14)
  for(const e of [-1,1]){
   const log=new Mason()
   log.box('oak',maple,0,0,0,.078,.18,.119)
   log.box('oak',oak,.035*e,0,0,.016,.18,.118)
   turn(log,(o,u)=>{const split=Math.max(0,u*2-1);o.position.x+=e*(.042+.048*split);o.position.y+=.118;o.rotation.z=-e*.89*split})
  }
  small.tube('oak',oak,[[0,0,-.332],[0,0,.055]],.017,9)
  small.box('plain',0x57504c,0,-.076,0,.041,.137,.105)
  turn(small,(o,u)=>{o.position.y+=.43-.107*u+.209*sin(PI*u);o.rotation.x=.24*(1-u)})
 }else if(hull==='liner'){
  base.round('oak',walnut,0,0,0,.191,.059,.186,19)
  small.round('brass',gilt,0,0,0,.178,.024,.178,18)
  for(const e of [-1,1]){
   const p=small.at(e*.067,.023,0)
   p.round('plain',e===1?0x345173:0xc55142,0,0,0,e===1?.031:.072,.13,.026,10)
   p.round('plain',0xefbb90,0,.13,0,.026,.054,.026,9)
   p.round('plain',walnut,0,.167,0,.03,.019,.03,9)
   p.tube('plain',cream,[[0,.119,0],[-e*.069,.092,.031]],.011,7)
  }
  turn(small,(o,u,k)=>{o.position.y+=.06;o.rotation.y=PI*6*k})
 }else if(hull==='packet'){
  base.box('canvas',0xc59b61,0,0,0,.321,.126,.214)
  base.box('canvas',cream,0,.127,0,.242,.008,.16)
  base.box('oak',walnut,.113,0,0,.012,.14,.22)
  small.box('oak',walnut,0,0,0,.118,.038,.093)
  small.round('oak',oak,0,.038,0,.023,.102,.047,9)
  turn(small,(o,u)=>{o.position.y+=.138*u+.25*sin(PI*u);o.position.x-=.232*(1-u)})
 }else if(hull==='twodeck'){
  if(shelf)base.put('pie',0,0,0,.42,.8)
  small.round('plain',0xc1c8be,0,0,0,.222,.034,.221,18)
  small.round('plain',0xb7bfb6,0,.031,0,.22,.119,.134,18)
  small.round('plain',0xc9d3d8,0,.147,0,.133,.048,.041,18)
  small.round('brass',gilt,0,.19,0,.034,.047,.034,9)
  turn(small,(o,u)=>{o.position.y+=.354*u;o.position.x-=.152*u;o.rotation.z=.23*u})
 }else if(hull==='dreadnought'){
  small.round('plain',walnut,0,0,0,.084,.029,.092,10)
  small.box('oak',walnut,0,.029,0,.116,.069,.299)
  small.round('brass',gilt,0,.09,0,.009,.33,.009,6)
  small.box('canvas',0xb63b24,.072,.296,0,.147,.102,.015)
  small.box('canvas',cream,0,.121,-.059,.198,.141,.025)
  turn(small,(o,u)=>{o.rotation.y=2.06-.73*u;o.position.x-=u*(shelf?.21:.49);o.position.z+=u*(shelf?.04:.33)})
 }
 return parts
}

export function* shipCabin(root,b,s,palette,lights=[]){
 const c=workCabin(s),{f,x,w,z,sill,floor,run,low,ceiling,end}=c
 const W=f.width(f.quarter)-.11,H=f.floorY,top=c.top,L=x-w,R=x+w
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
  b.box('oak',maple,a,sill,z-.09,.028,2.06,.022)
 }
 b.box('oak',walnut,x,top,z,w*2+.26,.13,.2)
 b.box('brass',gilt,x,top+.04,z-.11,w*2+.3,.024,.025)
 const cut=z+run+.18
 if(low){
  const rise=top+.13-H
  for(const a of [L-.05,R+.05])b.box('oak',oak,a,ceiling,(z+cut)/2,.104,rise+.1,cut-z)
  panel(L-.09,R+.09,ceiling,top+.13,cut)
  b.box('oak',walnut,x,top+.13,(z+cut)/2,w*2+.29,.08,cut-z+.24)
  for(const a of [L,R])b.box('brass',gilt,a,top+.21,(z+cut)/2,.045,.025,cut-z+.16)
 }
 if(c.glass?.trophy==='pike'){
  const m=b.at(x,sill,z-.125)
  for(const e of [-1,1]){
   const u=e*.88
   m.box('plain',c.glass.paint,u,0,0,.308,2.19,.196)
   for(const y of [.03,.25,1.68,1.94,2.079])m.box('oak',maple,u,y,0,.374,.065,.242)
   for(let i=-1;i<=1;i++)m.box('brass',gilt,u+i*.076,.33,-.11,.019,1.31,.029)
   shipLight(m,u,1.523,-.25,.882)
   m.put('bucket',u,0,-.267,.19,1,0xbf4335)
   m.tube('brass',gilt,[[u,2,-.066],[u,2,-.25],[u,1.941,-.25]],.016,6)
   lights.push(['halo',x+u,sill+1.746,z-.375,1.46])
  }
  m.box('oak',walnut,0,2.1,-.036,1.55,.231,.114)
  for(const v of [2.1,2.31])m.box('brass',gilt,0,v,-.104,1.56,.022,.042)
 }
 if(s.hull==='dreadnought'||s.hull==='twodeck'){
  const iron=s.hull==='dreadnought',trim=iron?0x4b565b:0x233951
  const arch=b.at(x,sill,z-.086)
  for(const e of [-1,1]){
   const post=arch.at(e*(w+.152),0,0)
   post.box('plain',trim,0,0,0,.233,2.26,.178)
   for(const u of [0,.25,1.87,2.09])post.box('brass',gilt,0,u,0,.278,.043,.218)
   if(iron){
    for(let j=1;j<=8;j++)post.round('brass',gilt,0,j*.187+.228,-.093,.028,.055,.028,8)
   }else for(const j of [-1,0,1])post.box('oak',maple,j*.058,.301,-.093,.021,1.56,.024)
   shipLight(post,0,1.311,-.194,.754)
   post.tube('brass',gilt,[[0,1.74,-.046],[0,1.74,-.194],[0,1.67,-.194]],.014,7)
  }
  arch.box('plain',trim,0,2.144,0,2.14,.266,.214)
  for(const y of [2.145,2.405])arch.box('brass',gilt,0,y,-.109,2.14,.026,.033)
  for(let j=0;j<(iron?3:2);j++){
   const a=arch.at(.21*(j-(iron?1:.5)),2.286,-.126)
   for(let k=0;k<8;k++){
    const t=k*Math.PI/4
    a.beam('brass',gilt,[0,0,0],[.091*Math.sin(t),.091*Math.cos(t),0],.021)
   }
  }
 }
 yield
 const move=entrance(root,b,c,palette)
 const steps=Math.ceil((sill-floor)/.18)
 for(let i=0;i<steps;i++){
  const y=c.height(z+i*run/steps)
  b.box('oak',maple,x,floor-.045,z+(i+.5)*run/steps,2*w,y-floor+.04,run/steps)
 }
 const width=t=>f.width(t/f.half)-.18
 const n=Math.ceil((end-z)/.8)
 const cuts=Array.from({length:n+1},(_,i)=>z+(end-z)*i/n).filter(a=>!c.lights.some(o=>a>o.a-.18&&a<o.b+.18))
 cuts.push(...c.lights.flatMap(o=>[o.a,o.b]))
 cuts.sort((a,b)=>a-b)
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],d=cuts[i],A=width(a),D=width(d),light=c.lights.find(o=>o.a===a)
  // Taper each board to both frames. Square ends used to poke through
  // the black planks of the counter, especially on the smaller boats.
  slab(b,'oak',i%2?maple:0xc49163,[[-A,floor,a],[-D,floor,d],[D,floor,d],[A,floor,a]],.085)
  for(const side of [-1,1]){
   const l=side*A,r=side*D
   const rail=floor+.94
   b.beam('oak',s.hull==='liner'?0x486954:oak,[l,floor+.47,a],[r,floor+.47,d],.94,.075)
   const lining=(y,t)=>b.beam('plain',c.glass?.lining||0xffebc7,[l,(y+t)/2,a],[r,(y+t)/2,d],t-y,.075)
   if(light){
    lining(rail,light.y);lining(light.head,ceiling)
    sideLight(b,c,side,a,d,A,D,light)
   }else lining(rail,ceiling)
   if(c.glass?.table){
    b.beam('oak',walnut,[l,ceiling-.56,a],[l-side*.53,ceiling-.06,a],.13,.132)
    b.beam('brass',gilt,[l*.969,floor+1.012,a],[r*.969,floor+1.012,d],.019,.036)
    for(const h of [.24,.79])b.beam('plain',c.glass.paint,[l*.984,floor+h,a],[r*.984,floor+h,d],.073,.054)
   }
   b.box('oak',walnut,l,floor,a,.105,ceiling-floor,.1)
   for(const h of [.1,.97])b.beam('oak',maple,[l*.974,floor+h,a],[r*.974,floor+h,d],.07,.065)
  }
  const overhead=(l,r,u,v)=>slab(b,'plain',cream,[[l,ceiling,a],[r,ceiling,a],[v,ceiling,d],[u,ceiling,d]],.074)
  if(!low||a>=cut){
   b.box('oak',walnut,0,ceiling-.082,a,A*2,.19,.116)
   overhead(-A,A,-D,D)
  }else{
   if(d>cut)b.box('plain',cream,x,ceiling,(cut+d)/2,w*2,.074,d-cut)
   overhead(-A,L,-D,L);overhead(R,A,R,D)
  }
 }
 yield
 gallery(b,c,hulls[s.hull].people)
 // Lanterns on hooks under the beams, one each side, clear of anybody's head.
 const hung=s.hull==='liner'?[]:c.span>1.1?[[-.52,-.6],[.52,.55]]:[[-.5,0]]
 for(const [e,t] of hung){
  const X=e*width(c.centre+t*c.span)*1.45,Z=c.centre+t*c.span,q=.72,y=ceiling-.07
  fittings('human').candle(b,X,y,Z,0,q)
  lights.push(['wick',X,y-.4*q,Z,.05*q,.1*q],['halo',X,y-.25*q,Z,1.7])
 }
 let contents,last,pet,cup,parts,active=false
 const update=(ship,dt,far,t)=>{
  move(swing(ship.cabinOpen,ship.cabinMotion))
  if(far>f.half+12){if(contents)contents.visible=contents.matrixWorldAutoUpdate=false;return}
  if(contents)contents.visible=contents.matrixWorldAutoUpdate=true
  const list=cabinBase(ship).furniture,prizes=ship.pennants
  const key=list.map(f=>stamp(f)).join(',')+'|'+(prizes?.join(',')||'')
  const age=ship.keepsakeAt?(doorTime()-ship.keepsakeAt)/3600:2
  const k=Math.max(0,Math.min(1,age)),a=Math.min(1,k*3.6,(1-k)*3.6),u=a*a*(3-2*a)
  if(pet&&far<10){
   pet.nap(t,u)
   cup.rotation.z=-root.rotation.z+.068*Math.sin(t*2.04)
   cup.updateMatrix()
  }
  if(parts&&(active||k<1)){
   for(const move of parts)move(u,k)
   active=k<1
  }
  if(last===key)return
  last=key
  if(contents){
   root.remove(contents)
   contents.traverse(o=>{
    if(o.name==='Goods')o.release()
    else if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()
   })
  }
  const m=new Mason()
  if(s.hull==='swift')pilot(m,c,list)
  else if(s.hull==='packet')postOffice(m,c,list)
  else if(s.hull==='brig')wardroom(m,c,list)
  else if(s.hull==='schooner')racer(m,c,list)
  else if(s.hull==='liner')saloon(m,c,list)
  else if(s.hull==='crown'||s.hull==='sovereign')stateRoom(m,c,list,s.hull==='crown')
  else{
   seaChest(m.at(c.bed.x,floor,c.bed.z),c.glass.paint,c.glass.cloth)
   furnish(m.at(c.box.x,floor,c.box.z),'chest')
   windowSeat(m,c)
   if(s.hull==='dreadnought'||s.hull==='twodeck')flagship(m,c,list)
   else keepsakes(m,c,list)
  }
  if(s.hull==='frigate')chartRoom(m,c,list)
  for(const f of list)furnish(m.at(f.x,floor,f.z,f.r*Math.PI/2),f.kind,f)
  // Fly the last captures over the inside of the companion bulkhead.
  if(prizes?.length){
   const colours=prizes.slice(-9),left=-W+.19,right=L-.18
   const gap=Math.min(.47,(right-left)/colours.length),v=z+.114
   const row=colours.length*gap,u=(right+left-row)/2
   const cord=i=>[u+i*gap,ceiling-.132-.094*Math.sin(i*Math.PI/colours.length),v]
   m.cord(Array.from({length:colours.length+1},(_,i)=>cord(i)),.013,maple,6)
   for(const i of [0,colours.length])m.beam('brass',gilt,cord(i),[cord(i)[0],ceiling-.132,z],.029)
   colours.forEach((colour,i)=>{
    const a=cord(i+.066),b=cord(i+.932),tip=[(a[0]+b[0])/2,b[1]-.375,v+.029]
    m.face('canvas',colour,a,tip,b)
    m.beam('brass',gilt,a,b,.017)
   })
  }
  const toys=[]
  parts=curios(m,c,ship,palette,toys)
  contents=m.finish(palette)
  for(const toy of toys)contents.add(toy)
  for(const move of parts)move(u,k)
  active=k<1
  if(s.hull==='swift'){
   pet=tabby(c,palette)
   const mug=new Mason()
   mug.put('mug',0,-.137,0,-1.57,.82)
   cup=mug.finish(palette);cup.position.set(1.24,floor+1.5,end-.76)
   contents.add(pet.cat,cup)
  }
  contents.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
  root.add(contents)
 }
 return {update,lamp:[0,ceiling-.55,c.centre]}
}

// The gunners can trice these up against the deckhead when the guns are out.
function sparBay(m,a,roof){
 const {x,z,half}=a.spars
 for(const e of [-1,1]){
  const r=m.at(e*x,a.y,z)
  for(const v of [-half+.37,0,half-.37]){
   r.box('oak',walnut,0,0,v,1.02,.15,.158)
   for(const side of [-1,1]){
    r.box('oak',oak,side*.462,.14,v,.094,1.19,.147)
    r.box('plain',0x433934,side*.462,1.21,v,.106,.081,.161)
   }
   r.cord([[-.48,.21,v+.1],[-.44,1.14,v+.1],[-.26,1.183,v+.1],[.26,1.183,v+.1],[.44,1.14,v+.1],[.48,.21,v+.1]],.031,cream,6)
  }
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
   const h=.279+i*.258,u=j*.262,d=half-.044*(i+j+1)
   r.tube('oak',i%2?0xa26f47:0x805132,[[u,h,-d],[u,h,d]],.129,12)
   for(const side of [-1,1]){
    const end=r.at(u,h,side*d,side>0?0:Math.PI)
    const rim=k=>[.129*Math.cos(k*Math.PI/6),.129*Math.sin(k*Math.PI/6),0]
    for(let k=0;k<12;k++)end.face('oak',maple,[0,0,0],rim(k),rim(k+1))
    end.tube('oak',oak,Array.from({length:13},(_,k)=>rim(k).map(x=>x*.74)),.006,4)
   }
  }
  for(const v of [-half+.37,half-.37]){
   r.box('oak',walnut,0,1.328,v,1,.07,.154)
   shipLight(r,0,1.4,v,.96)
   r.box('brass',gilt,0,1.83,v,.026,roof-a.y-1.83,.026)
  }
 }
}

// Shallow wall fittings leave the turn at the end of the passage free.
function tradeLocker(m,hull){
 if(hull==='heron'){
  m.box('oak',walnut,0,.67,0,1.02,.981,.048)
  for(let j=-1;j<=1;j++)for(let i=0;i<4;i++){
   const x=j*.31,y=.724+i*.225
   m.box('oak',maple,x,y,.072,.311,.023,.14)
   m.box('oak',oak,x-.139,y,.074,.027,.226,.14)
   if((i+j)%3)m.box('plain',cream,x+.016,y+.026,.082,.238,.055+.021*(j+1),.133)
   m.box('brass',gilt,x,y+.026,.153,.102,.034,.013)
  }
  m.box('oak',maple,0,1.63,.066,1.084,.068,.199)
 }else{
  m.box('oak',walnut,0,.49,0,2.56,1.3,.069)
  m.box('plain',0x1e4348,0,.59,.04,2.39,1.112,.04)
  for(const e of [-1,1])m.beam('oak',maple,[-1.02,.715,.132],[.068,1.64,.132+e*.024],.073)
  m.put('coil',-.53,1.04,.155,.04,.96,null,Math.PI/2)
  for(const [j,tone] of [0x8b3b32,0xc59144,0x507881,cream].entries()){
   const x=.333+j*.218
   m.box('canvas',tone,x,.744,.087,.202,.61+j*.086,.035)
   m.box('canvas',cream,x,.842,.109,.185,.036,.012)
   m.box('brass',gilt,x,1.301+j*.086,.111,.052,.047,.016)
  }
  for(const x of [-1.39,1.39]){
   m.box('oak',maple,x,1.03,.059,.261,.065,.22)
   shipLight(m,x,1.096,.092,.859)
  }
 }
}

// Everything left by the off watch hangs against the boards or fits
// under the canvas. Keep the middle of the hammock clear for its owner.
function watchKit(o,second,cloth){
 const ink=0x252633,hide=0x583828
 const wall=o.at(-.246,0,second?-.51:.51,Math.PI/2)
 wall.box('oak',walnut,0,.94,0,.625,.088,.055)
 for(const e of [-1,1]){
  wall.tube('brass',gilt,[[e*.154,.964,0],[e*.154,.954,.082],[e*.154,.996,.092]],.014,7)
  const boot=o.at(e*.069,-.77,second?-.528:.528,e*.17+1.53)
  oval(boot,ink,0,.025,.039,.065,.024,.134,10)
  oval(boot,hide,0,.057,.045,.063,.051,.119,10)
  boot.round('plain',hide,0,.046,-.023,.058,.192,.071,10)
  boot.round('plain',0x855631,0,.228,-.023,.078,.047,.082,10)
  boot.round('plain',0x21191a,0,.275,-.023,.066,.003,.066,10)
 }
 const shirt=wall.at(-.115,.928,.082)
 for(let j=-2;j<=2;j++){
  const x=j*.052
  shirt.beam('canvas',cloth,[x,.01-.021*Math.abs(j),0],[x*1.32,-.431+.016*Math.sin(j*2),.022*Math.cos(j*3)],.065,.043)
 }
 for(const e of [-1,1]){
  const pt=[e*.174,-.35,.052]
  shirt.tube('canvas',cloth,[[e*.079,-.046,0],[e*.151,-.101,0],pt],.049,8)
  shirt.tube('canvas',cream,[pt,[e*.174,-.394,.055]],.047,8)
  shirt.beam('canvas',cream,[e*.056,0,.039],[0,-.113,.059],.03)
 }
 for(let i=0;i<3;i++)shirt.box('brass',gilt,0,-.142-i*.066,.053,.012,.012,.009)
 const scarf=wall.at(.156,.977,.08)
 for(const e of [-1,1]){
  const v=-.29-e*.074
  scarf.beam('canvas',second?0xcb912d:0x933b32,[0,0,0],[.057*e,v,.02],.076,.052)
  scarf.box('canvas',cream,.057*e,v+.016,.022,.074,.021,.055)
 }
 o.put(second?'mug':'hat_felt',0,-.361,-.055,.62,.78)
}

function stoveTools(stove,width,firing){
 const iron=0x262326
 const rack=stove.at(0,0,-.143)
 rack.box('oak',walnut,.04,1.577,0,width+.49,.095,.063)
 rack.tube('brass',gilt,[[-width*.57,1.51,.069],[width*.63,1.51,.069]],.013,8)
 for(const x of [-width*.55,width*.61])rack.beam('brass',gilt,[x,1.61,.02],[x,1.51,.069],.019)
 for(const x of [.043,.219,.396]){
  rack.tube('brass',gilt,[[x,1.528,.073],[x,1.407,.074],[x,1.379,.114],[x,1.414,.13]],.009,6)
 }
 rack.put('mug',.043,1.29,.144,-.76,.86)
 rack.put('mug',.219,1.289,.144,.61,.86)
 rack.tube('plain',iron,[[.396,1.419,.109],[.396,1.109,.131]],.011,7)
 oval(rack,iron,.396,1.093,.155,.061,.043,.057)
 if(!firing){
  stove.box('plain',iron,.128,.727,.009,.266,.065,.212)
  stove.round('plain',iron,.128,.761,.009,.132,.106,.158,14)
  stove.round('plain',0x9b4a22,.128,.867,.009,.147,.008,.147,14)
  for(let i=0;i<7;i++)oval(stove,i%2?0xed9d46:0xd2b480,.128+.079*Math.sin(i*2.8),.872,.009+.098*Math.cos(i*2.8),.026,.015,.022,8)
  const wood=stove.at(-.487,0,0)
  wood.box('oak',walnut,0,0,0,.242,.044,.37)
  for(let i=0;i<5;i++)wood.tube('oak',i%2?oak:maple,[[i%2?.051:-.05,.097+.092*Math.floor(i/2),-.151],[i%2?.049:-.051,.097+.092*Math.floor(i/2),.183]],.052,7)
 }else stove.put('stockpot',.115,.725,.026,0,1.17)
}

function messGame(t){
 // The next trick and a running tally scratched into a slate.
 const slate=t.at(.204,.78,-.214,-.11)
 slate.box('oak',maple,0,0,0,.211,.019,.276)
 slate.box('plain',0x344344,0,.019,0,.194,.006,.259)
 slate.box('plain',cream,0,.025,0,.003,.002,.239)
 for(const e of [-1,1])for(let j=0;j<(e>0?3:5);j++)slate.box('plain',cream,.047*e,.025,.091-.029*j,.054,.002,.005)
 slate.box('plain',cream,-.07,.026,-.061,.023,.016,.079)
 for(let i=0;i<3;i++){
  const hand=t.at(-.096+i*.053,.781+i*.005,.242,.39-i*.34)
  hand.box('plain',cream,0,0,0,.078,.004,.117)
  hand.box('plain',0x842b29,0,.004,0,.07,.001,.107)
 }
 for(let i=0;i<5;i++)t.round('oak',i%2?walnut:maple,-.244+.041*Math.cos(i*2),.781+i%2*.013,.062+.035*Math.sin(i*2),.018,.014,.018,10)
}

// Leave a hand face up beside the pack so the game is easy to find.
function playingCards(m){
 m.box('plain',cream,.098,0,0,.072,.032,.107)
 m.box('plain',0x313e61,.098,.032,0,.064,.003,.098)
 for(let i=0;i<3;i++){
  const q=m.at(-.116+.048*i,.004*i,0,.26-i*.31)
  q.box('plain',cream,0,0,0,.069,.006,.108)
  q.box('plain',i%2?0x253843:0xb13728,-.017,.006,-.034,.011,.002,.012)
  q.at(-.008,0,0,.78).box('plain',i%2?0x253843:0xb13728,0,.006,0,.018,.002,.018)
 }
}
function messTables(m,a,roof){
 for(const {x,z} of a.slings){
  const t=m.at(x,a.y,z),h=roof-a.y
  for(let j=-2;j<=2;j++)t.box('oak',j%2?oak:maple,j*.153,.735,0,.15,.068,2.31)
  for(const e of [-1,1]){
   t.box('oak',walnut,0,.662,e*.97,.9,.076,.118)
   t.box('oak',walnut,0,h-.135,e*.97,1.38,.12,.18)
   for(const f of [-1,1]){
    t.cord([[f*.424,.683,e*.964],[f*.273,h-.14,e*.964]],.018,cream,6)
    t.box('brass',gilt,f*.273,h-.164,e*.964,.083,.092,.074)
   }
   t.box('oak',oak,e*.602,.391,0,.227,.061,2.06)
   for(const f of [-1,1])t.box('oak',walnut,e*.602,0,f*.86,.205,.394,.078)
   t.put('mug',e*.217,.806,-e*.66,.72,1.13)
   t.put('bowl',e*.179,.806,e*.4,e*.17,.77)
  }
  playingCards(t.at(0,.805,.048,.28))
  for(let j=0;j<5;j++)t.round('oak',j%2?maple:walnut,.204+.052*Math.sin(j*2),.804,.134+j*.04,.017,.012,.017,10)
  t.put('loaf',.01,.806,.81,-.33,.8)
  t.put('pitcher',-.13,.806,-.38,0,1.12)
  shipLight(t,0,h-.58,.023,1.13)
 }
}

// The upper strakes take limewash, the lower ones the hull paint. Hands
// and passing loads rub through the paint first along the projecting rail.
function lining(m,width,height,{paint,lining=0xffe8c5,strake=maple}){
 const rail=.98
 m.box('oak',paint,0,0,0,width,rail,.108)
 m.box('plain',lining,0,rail,0,width,height-rail,.108,.95)
 for(let y=.19;y<height;y+=.197)m.box('oak',y>rail?0xb29c7c:walnut,0,y,.055,width,.007,.006)
 m.box('oak',walnut,0,.025,.063,width,.119,.038)
 m.box('oak',paint,0,rail-.055,.068,width,.092,.046)
 m.box('oak',strake,0,rail+.036,.073,width,.023,.051)
 for(let j=0;j<width*1.5;j++){
  const x=(j+.34)*.65-width*.5,d=Math.min(.27,width*.5-Math.abs(x))
  if(d<.03)continue
  const y=rail-.011+.021*Math.sin(j*9)
  m.face('oak',maple,[x-d,y,.092],[x+d*.44,y-.008,.092],[x+d,y+.003,.092],[x-d*.18,y+.009,.092])
  m.box('brass',gilt,x,y-.021,.092,.014,.014,.006)
 }
}

function endRack(m,hull,{paint,cloth}){
 if(hull==='packet'){
  tradeLocker(m.at(0,-1.28,.017),'heron')
  for(const e of [-1,1]){
   m.box('oak',paint,e*.783,-.581,0,.491,.951,.079)
   for(let j=0;j<3;j++){
    m.box('canvas',0xd3a877,e*.783,-.52+j*.291,.082,.35,.231,.099)
    m.box('canvas',cream,e*.783,-.52+j*.291,.137,.036,.232,.016)
    m.box('oak',walnut,e*.783,-.517+j*.291,.158,.486,.061,.046)
   }
  }
  return
 }
 if(hull==='longbarge'||hull==='frigate'||hull==='crown'||hull==='sovereign'){
  const timber=hull==='longbarge'
  m.box('oak',maple,0,-.657,0,1.515,1.27,.071)
  m.box('plain',paint,0,-.608,.041,1.427,1.171,.026)
  for(const e of [-1,1]){
   m.put(timber?'axe':'sabre',e*.486,-.461,.109+e*.031,0,timber?1.97:1.41,null,0,e*.824)
   m.box('brass',gilt,e*.401,-.405,.084,.13,.061,.152)
  }
  if(!timber)m.put('shield',0,-.542,.22,0,.763)
  return
 }
 if(hull==='schooner'||hull==='scow'){
  m.box('oak',walnut,0,.329,0,1.42,.074,.074)
  for(let j=-2;j<=2;j++){
   const flag=m.at(j*.271,0,.046)
   flag.box('canvas',j%2?cloth:paint,0,-.427,0,.239,.762,.019)
   flag.box('canvas',j%2?cream:0xe3af44,0,-.064,.013,.239,.136,.01)
   if(j%2)flag.box('canvas',cream,0,-.419,.012,.061,.742,.01)
  }
  return
 }
 // Four canvas bands and a slack grab line around the cork.
 const pt=(i,r,z)=>[Math.cos(i*Math.PI/16)*r,Math.sin(i*Math.PI/16)*r,z]
 const ring=Array.from({length:33},(_,i)=>pt(i,.328,.113))
 m.tube('canvas',0xb63921,ring,.082,8)
 for(let i=0;i<32;i+=8)m.tube('canvas',cream,ring.slice(i,i+3),.086,8)
 m.cord(ring.map((_,i)=>pt(i,.39+.066*Math.abs(Math.sin(i*Math.PI/8)),.13)),.012,cream,5)
 m.box('brass',gilt,0,.394,.029,.083,.036,.162)
}

function worktop(m,length,depth,paint,hull){
 const x=length/2-.092,z=depth/2-.09
 const desk=hull==='packet'||hull==='trader'
 for(const u of [-x,x])for(const v of [-z,z])m.box('oak',paint,u,0,v,.105,.727,.103)
 m.box('oak',walnut,0,.149,0,length-.11,.058,depth-.12)
 m.box('oak',desk?oak:maple,0,.72,0,length,.092,depth)
 m.box('oak',oak,0,.617,z,length-.09,.106,.055)
 if(desk){
  for(let j=-1;j<=1;j++){
   m.box('oak',paint,j*x*.62,.468,z,x*.59,.246,.079)
   m.box('brass',gilt,j*x*.62,.564,z+.049,.109,.036,.042)
  }
  m.put('scrolls',-.164,.209,z-.18,0,1.22)
  m.put('scale',-x*.59,.812,-.041,.26,1.17)
  if(hull==='packet'){
   m.box('oak',walnut,.36,.812,-z,.911,.392,.066)
   for(let j=0;j<4;j++){
    m.box('plain',cream,.045+j*.209,.938,-z+.066,.18,.184+.018*j,.094)
    m.box('oak',paint,.045+j*.209,.906,-z+.128,.207,.103,.058)
    m.box('brass',gilt,.045+j*.209,.937,-z+.16,.088,.039,.013)
   }
   for(let i=0;i<4;i++){
    const pack=m.at(.294,.812+i*.069,.11,.127*i)
    pack.box('canvas',i%2?cream:0xd3a068,0,0,0,.351,.063,.216)
    pack.box('plain',0x932831,0,.063,0,.03,.005,.216)
   }
  }else{
   m.put('scrolls',.32,.812,-z+.132,0,1.28)
   for(let i=0;i<6;i++)m.round('brass',gilt,.08+i*.083,.812,.078+.083*Math.sin(i*2),.038,.038*(1+i%3),.038,11)
   m.put('candlestick',x-.026,.812,.019,.48)
  }
  return
 }
 m.put('coil',0,.211,0,0,.78)
 if(hull==='tug'){
  m.box('plain',0x454746,0,.812,0,length,.027,depth)
  for(const e of [-1,1]){
   m.tube('brass',0xbd683c,[[e*.84,.904,-.117],[e*.84,1.156,-.117],[e*.764,1.217,-.117],[e*.312,1.217,-.117],[e*.265,1.161,-.117],[e*.265,.904,-.117]],.047,12)
   for(const u of [.265,.84])m.round('brass',gilt,e*u,.839,-.117,.103,.086,.103,12)
   m.put('hammer',.14*e,.857,.112,0,1.12,null,0,e*1.57)
  }
  for(let j=-2;j<=2;j++)m.round('plain',0x252528,.095*j,.841,-.12,.044,.116,.032,6)
  return
 }
 // A stave, half planed, caught between the dogs.
 m.put('vice',-x+.167,.812,z-.091,0,.85)
 m.box('oak',oak,.115,.812,.019,length-.694,.046,.127)
 m.put('plane',.137,.858,.019,0,.98)
 m.put('saw',-.027,.812,-z+.12,Math.PI/2,.91)
 m.put('mug',x-.06,.812,-z+.03,1.6)
 for(let i=0;i<5;i++){
  const chip=m.at(.04*i-.06,.819,.147+.014*i,i)
  chip.tube('oak',0xe4bd86,[[-.071,0,0],[0,0,0],[.015,.014,0],[.011,.025,0]],.008,4)
 }
}

function poultry(m,length,depth,paint){
 const x=length/2-.036,z=depth/2-.034
 for(const v of [-z,z]){
  for(const u of [-x,x])m.box('oak',paint,u,0,v,.066,.826,.066)
  for(const h of [.11,.62])m.box('oak',maple,0,h,v,length,.084,.063)
 }
 m.box('oak',oak,0,.026,0,length,.087,depth)
 m.box('canvas',0xc39848,0,.113,0,length-.1,.076,depth-.092)
 for(const u of [-x,x])for(let i=1;i<5;i++)m.box('oak',oak,u,i*.137,0,.05,.069,depth)
 for(let v=-x+.156;v<x-.07;v+=.159)m.box('oak',oak,v,.18,z,.023,.446,.025)
 for(const e of [-1,1])m.put('hen',x*.49*e,.186,z-.129,-e*.61,1.15)
 m.box('oak',paint,0,.74,0,length,.088,depth)
 m.put('cat',x*.288,.828,.026,-.49,1.12)
}

const packing={grain:'grain',wood:'woodpile',fish:'fishbasket',furs:'pelt',oil:'barrel',food:'sack',sugar:'sack',ammo:'keg',cloth:'bedroll'}
// Give each kind of goods a facing before starting the second row.
// One sealed charter box per unit of charter capacity.
export function holdCargo(ship){
 const goods=[]
 for(const k in ship.goods)if(ship.goods[k]>0)goods.push([k,Math.ceil(ship.goods[k]/crateSize)])
 if(ship.bill?.cargo)goods.push(['freight',ship.bill.cargo])
 const cargo=[]
 for(let i=0,more=true;more;i++){
  more=false
  for(const [kind,n] of goods)if(n>i){
   cargo.push(kind)
   if(cargo.length===48)return cargo
   more||=n>i+1
  }
 }
 return cargo
}

function stow(m,p,a,paint,cells,hull){
 const frame=m.at(p.x,a.y,p.z,-Math.sign(p.x)*Math.PI/2)
 const {length,depth}=p
 if(p.kind==='bench')return worktop(frame,length,depth,paint,hull)
 if(p.kind==='coop')return poultry(frame,length,depth,paint)
 const x=length/2-.028,z=depth/2-.025
 const tall=depth>.7&&length>1.1
 frame.box('oak',walnut,0,0,0,length,.074,depth)
 for(const u of [-x,x]){
  const h=tall&&u===x?1.29:.48
  for(const v of [-z,z]){
   frame.box('oak',paint,u,.073,v,.055,h,.049)
   frame.box('brass',gilt,u,h+.047,v,.058,.048,.052)
  }
  for(let j=.119;j<h;j+=.201)frame.box('oak',j<.6?oak:paint,u,j,0,.043,.119,depth)
  frame.box('oak',maple,u,h,0,.056,.045,depth)
 }
 // On the shallow shelves the line catches the foot of the tins.
 // Run it below the drying rack so it doesn't rub against the catch.
 if(a.w<1.2)frame.cord([[-x,.207,z],[0,.143,z],[x,.207,z]],.012,cream,6)
 else frame.cord([[-x,.433,z],[0,.332,z],[x,.433,z]],.017,cream,6)
 const cols=Math.max(1,Math.round((length-.114)/.81)),rows=Math.max(1,Math.floor((depth-.08)/.72))
 const width=(length-.114)/cols,d=(depth-.084)/rows
 for(let row=0;row<rows;row++)for(let j=0;j<cols;j++){
  const u=(j+.5-cols/2)*width,v=(rows/2-row-.5)*d
  const at=p.z+Math.sign(p.x)*u
  const lamp=a.fore+.86+3.2*Math.round((at-a.fore-.86)/3.2)
  const shade=p.x>0&&row===rows-1&&Math.abs(at-lamp)<width/2+.138
  cells.push({m:frame.at(u,0,v),width,d,y:.074,sill:.074,small:a.w<1.2,limit:a.beam-a.y-(shade?.51:.04)})
 }
}

// The cutter takes flat packs between her frames. Oil travels in tins,
// not casks, and fish hang by their tails from the drying rod.
function narrowLoad(m,kind,w){
 if(kind==='fish'){
  m.tube('brass',gilt,[[-w*.45,.474,0],[w*.45,.474,0]],.015,7)
  for(const e of [-1,1])m.box('oak',oak,e*w*.439,0,-.024,.033,.5,.058)
  for(let j=-1;j<=1;j++){
   const a=m.at(j*w*.251,j===0?0:.027,.016,j*.19)
   const fin=0xda6128
   for(const e of [-1,1]){
    a.tube('plain',fin,[[0,.316,0],[e*.044,.376,0],[e*.067,.411,0]],t=>t===0?.013:t===1?.002:.025,8)
   }
   a.cord([[0,.47-(j===0?0:.027),-.016],[0,.338,0]],.008,cream)
   oval(a,0xb4b983,0,.201,0,.072,.14,.046)
   oval(a,0xffe1a2,.03,.188,0,.046,.107,.04,10)
   oval(a,0x5a6b40,-.041,.206,0,.037,.117,.037,10)
   for(let i=0;i<4;i++)oval(a,0x3b4931,-.026,.164+i*.033,.038,.054-i*.005,.009,.009,8)
   oval(a,fin,.054,.16,.021,.037,.031,.01,8)
   oval(a,fin,-.065,.233,0,.026,.053,.01,8)
   oval(a,gilt,-.014,.106,.037,.022,.022,.01,8)
   oval(a,0x1c1d19,-.014,.106,.044,.013,.013,.008,8)
   a.round('canvas',cream,0,.321,0,.029,.019,.033,8)
  }
 }else if(kind==='oil'||kind==='ammo'){
  for(const e of [-1,1]){
   const jar=m.at(e*.174,0,0)
   const hue=kind==='oil'?0x656147:0x782d1e
   jar.round('plain',hue,0,0,0,.095,.112,.132,10)
   jar.round('plain',hue,0,.112,0,.132,.222,.121,10)
   jar.round('plain',hue,0,.334,0,.121,.071,.052,10)
   jar.round('oak',walnut,0,.398,0,.049,.055,.041,8)
   jar.round('plain',0xc0985b,0,.38,0,.076,.037,.067,10)
  }
 }else if(kind==='wood'){
  for(let i=0;i<5;i++)m.box('oak',i%2?oak:maple,0,.074*i,0,w-.072,.072,.182)
 }else if(kind==='furs'){
  for(let i=0;i<3;i++)m.tube('canvas',[0x5e3424,0x96623f,0x482e22][i],[[-.299,.073+i*.145,0],[.309,.073+i*.145,0]],.073,10)
  for(const e of [-1,1])m.box('canvas',cream,e*.181,0,0,.031,.441,.159)
 }else{
  m.box('canvas',kind==='cloth'?cream:0xbc8750,0,0,0,w-.096,.337,.184)
  for(const e of [-1,1])m.box('canvas',walnut,e*.188,0,0,.025,.344,.19)
  m.box('plain',cream,0,.174,.094,.18,.113,.011)
  if(kind==='freight')m.box('plain',0x972718,0,.192,.103,.05,.056,.012)
 }
}

function pack(cells,cargo){
 for(let i=0;i<cargo.length&&cells.length;i++){
  const kind=cargo[i],name=packing[kind]||'crate',{low,high}=library.props[name]
  const cell=cells[i%cells.length],{m,width,d,limit}=cell
  const long=name==='crate'
  const scale=Math.min(1.15,(width-.028)/(high[long?2:0]-low[long?2:0]),(d-.024)/(high[long?0:2]-low[long?0:2]))
  const base=cell.y+(cell.y>.08?.038:0)
  const extra=kind==='fish'?.036:kind==='furs'?.237:0
  const top=base+(cell.small?.504:(high[1]-low[1]+extra)*scale)
  if(top>limit){
   cells.splice(i%cells.length,1)
   i--
   continue
  }
  if(base>.08){
   m.box('oak',maple,0,cell.y,0,width-.009,.038,d-.011)
   for(const e of [-1,1])for(const f of [-1,1]){
    m.box('oak',oak,e*(width/2-.022),cell.sill,f*(d/2-.021),.034,cell.y-cell.sill,.032)
   }
   cell.sill=base
  }
  cell.y=top
  if(cell.small){
   narrowLoad(m.at(0,base,0),kind,width)
   continue
  }
  m.put(name,0,base-low[1]*scale,0,long?Math.PI/2:0,scale)
  if(kind==='fish'){
   for(const j of [-1,1])m.put('perch',.034*j*scale,top-.033*scale,.082*j*scale,j*.1,1.12*scale,null,j*Math.PI/2)
  }else if(kind==='furs'){
   m.put('pelt',0,base+.265*scale,0,Math.PI,scale,0xa75933)
   for(const e of [-1,1]){
    const b=m.at(.257*e*scale,base,0)
    b.cord([[0,0,-.389*scale],[0,.538*scale,-.34*scale],[0,.549*scale,.33*scale],[0,0,.397*scale]],.024*scale,cream)
   }
  }else if(kind==='freight'){
   m.box('canvas',cream,0,base+.125*scale,.267*scale,.184*scale,.13*scale,.018)
   m.box('plain',0x922e1b,0,base+.14*scale,.28*scale,.063*scale,.066*scale,.013)
  }
 }
}

function passengerDeck(m,a,roof){
 const {y,fore}=a
 // A pair of little cabins either side of the saloon. The passage down
 // the middle is kept clear right through to the stokehold.
 for(const {e,x,z} of a.rooms){
  const side=m.at(x,y,z,e>0?-Math.PI/2:Math.PI/2)
  side.box('plain',0x31514c,-.98,0,-.295,2.18,.37,.941)
  side.box('canvas',0xf0e3bf,-.98,.37,-.295,2.17,.161,.942)
  side.box('canvas',0x984635,-.82,.526,-.295,1.81,.075,.946)
  side.box('canvas',cream,-1.83,.53,-.295,.41,.137,.71)
  for(const v of [-2.24,.32]){
   side.box('plain',cream,v,0,0,.09,roof-y,2.02)
   side.box('oak',walnut,v,0,.97,.15,roof-y,.15)
  }
  side.box('plain',0x395450,-1.51,0,.945,1.36,roof-y,.093)
  side.box('oak',maple,-1.51,1.03,.998,1.37,.11,.04)
  shipLight(side,-.94,1.35,1.125,.855)
  const lounge=m.at(x,y,fore+10.94)
  lounge.put('roundtable',0,0,0,0,.84)
  lounge.put('flowers',0,.846,0,.2,.94)
  playingCards(lounge.at(0,.847,-.274))
  lounge.put('mug',.21,.851,.23,-.4,.86)
  for(const j of [-1,1])armchair(lounge,0,0,j*.829,0x405f54,j>0?Math.PI:0)
  lounge.put('chandelier',0,roof-y-.61,0,.7,.7)
  runner(lounge,'kilim',0,.019,0,1.6,2.54)
 }
}

// A straight stair down from the open end of the grating. A dark backing
// under the first steps closes the hull at a distance. Only an eye aboard
// needs the rest of the room or its load of cargo.
export function companionway(root,b,s,palette,deck){
 const a=lowerDeck(s.hull)
 if(!a)return
 const {half}=form(s.hull)
 const {w,y,x,z,run,lip,top,foot,dir,fore,aft,lane}=a
 const n=Math.ceil((lip-y)/.205),mid=z-run/2,glass=cabinOf(s.hull).glass,{paint}=glass
 for(const e of [-1,1]){
  const u=x+e*.553
  b.beam('oak',walnut,[u,deck(u,top/half)-.035,top],[u,deck(u,foot/half)-.035,foot],.085,.18)
  b.box('brass',gilt,u,lip+.04,mid,.041,.022,run)
  b.box('oak',oak,x+e*.56,y,mid,.075,lip-y,run+.03)
 }
 for(let j=0;j<n;j++){
  const v=top+(j+.5)*dir*run/n,t=a.height(v)
  b.box('oak',maple,x,t-.052,v,1.055,.052,run/n+.01)
  b.box('oak',walnut,x,t-(lip-y)/n,v+dir*run/n*.45,1.04,(lip-y)/n,.027)
  b.box('brass',gilt,x,t,v+dir*(run/n*.5-.018),.94,.005,.021)
 }
 // A narrow iron grate at the upper landing takes the mud off boots.
 for(let j=0;j<6;j++){
  const v=top-dir*(.022+j*.047)
  b.box('plain',0x433833,x,lip-.014,v,1.1,.019,.021)
 }
 for(const e of [-1,1]){
  b.box('oak',maple,x+e*.545,lip-.025,top-dir*.13,.049,.055,.32)
  // A painted rail shows the open end even from the far side of the waist.
  const u=x+e*.539
  for(const v of [top,foot]){
   b.box('plain',paint,u,lip-.08,v,.077,.776,.08)
   for(const h of [.048,.644])b.box('brass',gilt,u,lip+h,v,.103,.064,.104)
  }
  b.tube('oak',maple,[[u,lip+.709,top],[u,lip+.709,foot]],.039,9)
  b.cord([[u,lip+.424,top],[u,lip+.364,mid],[u,lip+.424,foot]],.017,cream,6)
 }
 b.box('plain',paint,x,lip+.317,foot,1.01,.338,.061)
 for(const h of [.306,.662])b.box('oak',maple,x,lip+h,foot,1.106,.063,.093)
 // The step side of the end board carries a small caged lamp.
 shipLight(b,x,lip+.319,foot-.103*dir,.62)
 const hood=new Mason()
 hood.box('plain',0x221812,x,y,foot+dir*.09,1.12,lip-y,.08)
 const shade=hood.finish(palette)
 root.add(shade)
 let room,freight,key,cover
 // Captains batten the grating before the boarders come across.
 function batten(){
  const m=new Mason().at(x,lip,mid)
  const n=Math.ceil(run/.208)
  for(let j=0;j<n;j++)m.box('oak',j%2?oak:maple,0,-.046,(j+.5)*run/n-run/2,1.043,.082,run/n-.005)
  for(const u of [-.38,.38]){
   m.box('plain',0x383838,u,.036,0,.093,.023,run)
   for(const e of [-1,1])m.round('brass',gilt,u,.059,e*(run/2-.093),.023,.011,.023,7)
  }
  m.box('oak',paint,0,.063,0,1.11,.093,.186)
  for(const u of [-.486,.486])m.box('brass',gilt,u,.06,0,.076,.111,.199)
  for(const e of [-1,1])m.beam('plain',0x383838,[e*.491,.17,0],[e*.542,.35,dir*run*.5],.036)
  cover=m.finish(palette)
  root.add(cover)
 }
 function build(){
  const m=new Mason(),{roof,beam}=a,h=roof-y
  const near=foot-dir*.34,far=dir>0?aft:fore
  const edge=(near+far)/2,d=Math.abs(far-near)
  for(let i=0;i<Math.ceil(w*2/.18);i++){
   const dx=w*2/Math.ceil(w*2/.18)
   m.box('oak',i%2?0xa4794f:0xb4885c,-w+dx*(i+.5),y-.07,edge,dx-.002,.07,d)
  }
  const end=m.at(0,y,far,dir>0?Math.PI:0)
  lining(end,2*w,h+.08,glass)
  if(!['brig','gunscow','trader','heron'].includes(s.hull))endRack(end.at(0,1.28,.079),s.hull,glass)
  m.box('plain',0x967453,0,roof-.018,edge,w*2,.044,d+.11)
  // The shallow beams sit on the knees and hide the feet of the masts.
  for(let i=0;i<=Math.floor(d/1.08);i++){
   const v=far-dir*(i*1.08+.08)
   m.box('oak',walnut,0,beam+.006,v,w*2,.059,.131)
   m.box('oak',maple,0,beam,v,w*2,.012,.044)
  }
  for(const e of [-1,1]){
   lining(m.at(w*e,y,edge,-e*Math.PI/2),d,h+.07,glass)
   const l=e<0?-w:x+.52,r=e<0?x-.52:w
   if(r>l)lining(m.at((l+r)/2,y,near,dir>0?0:Math.PI),r-l,h+.1,glass)
   const rail=x+e*.478
   m.tube('brass',gilt,[[x+e*.54,lip+.645,top],[rail,lip+.645,top+.045*dir],[rail,y+.796,foot-.066*dir],[x+e*.55,y+.791,foot]],.023,8)
   for(let i=0;i<=Math.floor(d/1.08);i++){
    const v=far-dir*(i*1.08+.08)
    m.box('oak',walnut,e*(w-.08),y,v,.105,h,.12)
    m.beam('oak',maple,[e*(w-.09),roof-.38,v],[e*(w-.43),roof-.06,v],.09)
   }
   m.box('oak',maple,e*(w-.082),y+.54,edge,.06,.061,d)
  }
  m.box('oak',walnut,x,y,top,1.12,lip-y,.1)
  for(const p of a.places){
   const o=m.at(p.x,p.y,p.z)
   if(p.place.startsWith('watch')||p.place.startsWith('cabin')||p.place.startsWith('saloon'))continue
   if(p.kind==='sleep'){
    for(let i=0;i<14;i++){
     const u=i/7-1,v=u+1/7
     const pt=(t,e)=>[e*(.29-.21*t*t),.48*t*t+.104*e*e,t*.94]
     for(const e of [-1,0])o.face('canvas',0xead4ab,pt(u,e),pt(v,e),pt(v,e+1),pt(u,e+1))
    }
    for(const e of [-1,1]){
     for(const u of [-.076,.076])o.cord([[u,.578,e*.94],[0,.623,e*.969],[-.17,.86,e*1.02]],.016,cream,6)
     o.beam('oak',walnut,[-.32,.87,e*1.02],[.1,.87,e*1.02],.064)
    }
    o.put('chest',0,-.77,0,Math.PI/2,.66)
    const second=p.place==='hammock2'
    watchKit(o,second,second?0x476271:cabinOf(s.hull).glass.cloth)
   }else if(p.kind==='sit'){
    o.box('oak',oak,0,-.45,0,.49,.44,1.68)
    o.box('canvas',0x486966,0,-.02,0,.5,.07,1.7)
    if(!a.mess){
     o.box('oak',maple,0,.05,.581,.449,.048,.409)
     playingCards(o.at(0,.099,.581,.19))
    }
   }
  }
  for(const v of a.screens){
   for(const e of [-1,1]){
    const u=e*(w+.84)*.5
    m.box('oak',paint,u,y,v,w-.84,.88,.108)
    m.box('oak',maple,u,y+.88,v,w-.82,.06,.125)
    m.box('plain',glass.lining||cream,u,y+.94,v,w-.84,h-.94,.094)
    m.box('oak',walnut,e*.83,y,v,.118,h,.19)
    for(let j=.98;j<w;j+=.43)m.box('plain',paint,e*j,y+.03,v,.055,.85,.142)
    m.beam('oak',maple,[e*.85,roof-.48,v],[e*1.29,roof-.05,v],.14,.17)
    shipLight(m,e*1.08,roof-.84,v+.19,.84)
   }
   // The light on the other face of a screen needs a backplate.
   for(const e of [-1,1]){
    const post=m.at(e*1.077,0,v)
    post.box('oak',maple,0,y+.972,-.066,.205,h-.982,.055)
    post.box('plain',paint,0,y+1.043,-.097,.164,h-1.112,.026)
    post.box('oak',walnut,0,roof-.862,.062,.218,.532,.069)
    post.beam('brass',gilt,[0,roof-.416,.066],[0,roof-.416,.204],.027)
   }
   if(a.slings.length){
    for(const e of [-1,1]){
     const locker=m.at(e*1.95,y,v+.119)
     locker.box('oak',walnut,0,1.048,0,1.157,1.112,.054)
     for(let j=-2;j<=2;j++){
      locker.box('oak',maple,j*.239,1.112,.043,.183,.99,.045)
      locker.box('brass',gilt,j*.239,1.57,.083,.119,.026,.046)
     }
     locker.put(e>0?'hat_felt':'hat_kettle',0,1.63,.154,.38,.91,null,1.12)
    }
   }
   if(a.mess&&v===a.screens[0]){
    const mess=m.at(a.mess.x,y,a.mess.z)
    mess.box('oak',maple,0,.722,0,.75,.058,.81)
    for(const e of [-1,1])mess.box('oak',walnut,0,0,e*.31,.59,.73,.075)
    playingCards(mess.at(0,.782,0,.27))
    mess.put('mug',.19,.78,.23,-1,.94)
    mess.put('loaf',-.13,.78,-.23,-.44,.76)
    messGame(mess)
    const lamp=mess.at(-.14,h-.556,.207)
    shipLight(lamp,0,0,0,.994)
    lamp.round('brass',gilt,0,.478,0,.021,.084,.021,8)
   }
  }
  const cook=a.places.find(p=>p.kind==='cook'||p.kind==='stoke')
  if(cook){
   const stove=m.at(-w+.29,y,cook.z,Math.PI/2),firing=cook.kind==='stoke'
   const width=firing?1.31:.71
   // A bed of sand and coals confined between two fire cheeks.
   stove.box('oak',0x63574a,0,0,0,width,.19,.49)
   stove.box('oak',0x342821,0,.19,-.19,width,.53,.094)
   for(const f of [-1,1])stove.box('oak',0x746253,f*(width/2-.064),.18,0,.129,.53,.48)
   for(let j=0;j<7;j++){
    const x=(j-3)*(width-.26)/7
    stove.facets('fire',j%2?0xe25611:0xfca441,x,.195,.04,.056,.124+.083*Math.sin(j*2),.006,5)
   }
   for(const z of [-.13,0,.13])stove.box('plain',0x282022,0,.69,z,width,.04,.042)
   stoveTools(stove,width,firing)
   if(firing)stove.put('bucket',-.98,0,0,0,.85)
  }
  if(s.hull==='brig'||s.hull==='gunscow'){
   const arms=m.at(0,y,fore+.093)
   arms.box('oak',walnut,0,.351,0,1.66,1.367,.058)
   arms.box('plain',0x792824,0,.405,.029,1.554,1.263,.024)
   for(const e of [-1,1]){
    arms.put('sabre',e*.555,.472,.072,-.07,1.42,null,0,e*.921)
    shipLight(arms,e*.963,1.157,.141,.913)
    arms.box('oak',maple,e*.963,1.109,.08,.239,.048,.288)
   }
   arms.put('shield',0,.552,.132,0,.644)
  }
  if(hulls[s.hull].kind==='war'&&d>4){
   const rack=m.at(w-.37,y,aft-1.05,-Math.PI/2)
   rack.box('plain',0x642e2a,0,.88,-.17,1.7,.55,.085)
   for(let j=-3;j<=3;j++)rack.put('sabre',j*.202,.74,-.083,0,.89)
   rack.box('oak',maple,0,1.17,-.02,1.76,.076,.061)
   rack.box('oak',walnut,0,0,0,1.66,.13,.56)
   for(const u of [-.52,0,.52])rack.put('keg',u,.13,0,.25,.72)
   for(const u of [-.78,.78])rack.box('oak',maple,u,.11,.21,.061,.53,.066)
   rack.box('brass',gilt,0,.57,.22,1.64,.06,.042)
  }
  if((s.hull==='crown'||s.hull==='sovereign')){
   // Fold the sail across a rack alongside the sewing bench.
   const rack=m.at(-1.317,y,fore+4.393)
   for(const e of [-1,1]){
    rack.box('oak',walnut,0,0,e*.854,.085,1.388,.093)
    rack.box('oak',maple,0,0,e*.854,.73,.084,.12)
    rack.beam('oak',oak,[0,.5,e*.854],[0,.096,e*.517],.062)
   }
   rack.box('oak',oak,0,1.316,0,.11,.07,1.84)
   for(let j=0;j<12;j++){
    const z=(j-5.5)*.124
    rack.box('canvas',j%2?cream:0xe9cea9,0,.289+.095*Math.sin(j*.72),z,.162,1.114-.095*Math.sin(j*.72),.125)
   }
   rack.box('canvas',0x984039,0,.904,0,.164,.091,1.49)
   rack.put('coil',.205,0,.221,0,.636)
   const locker=m.at(-w+.38,y,fore+4.24,Math.PI/2)
   for(let j=0;j<4;j++){
    const h=.065+j*.474
    locker.box('oak',maple,0,h,0,1.95,.068,.641)
    for(let k=0;k<3;k++){
     const v=(k-1)*.191
     locker.tube('canvas',k%2?cream:0xdfc79f,[[-.89,h+.237,v],[.89,h+.237,v]],.119,11)
    }
    for(const e of [-1,1])locker.cord([[e*.393,h+.137,-.3],[e*.393,h+.37,-.26],[e*.393,h+.38,.236],[e*.393,h+.131,.318]],.022,walnut,6)
   }
   for(const e of [-1,1])locker.box('oak',walnut,e*.94,0,0,.068,h,.589)
   const work=m.at(1.596,y,fore+4.81,Math.PI/2)
   furnish(work,'table')
   for(let j=0;j<5;j++)work.tube('canvas',0xc6ad87,[[.86,.114,.46-j*.175],[.86,h-.131,.46-j*.175]],.079,9)
  }
  if(a.spars)sparBay(m,a,roof)
  if(s.hull==='trader'||s.hull==='heron')tradeLocker(m.at(0,y,fore+.092),s.hull)
  if(a.slings.length)messTables(m,a,roof)
  if(a.rooms.length)passengerDeck(m,a,roof)
  return m.finish(palette)
 }
 function load(ship){
  const pieces=ship.lowerFurniture||[]
  let now=(ship.bill?.cargo||0)+'|'
  for(const k in ship.goods)if(ship.goods[k]>0)now+=k+':'+Math.ceil(ship.goods[k]/crateSize)+','
  for(const f of pieces)now+='|'+stamp(f)
  if(now===key)return
  key=now
  if(freight){
   freight.removeFromParent()
   freight.children.forEach(o=>{
    if(o.release)o.release()
    else if(o.isMesh)o.geometry.dispose()
   })
  }
  const m=new Mason(),cells=[]
  if(a.rooms.length&&!ownRug(pieces))runner(m,'rug',0,y+.019,(fore+aft)/2,1.54,aft-fore-1.65)
  const glow=hulls[s.hull].H-.565
  for(let v=fore+.86;v<aft;v+=3.2){
   if(pieces.some(f=>{
    const [dx,dz]=extents(f)
    return Math.abs(f.x-w+.22)<dx+.14&&Math.abs(f.z-v)<dz+.14
   }))continue
   m.box('brass',gilt,w-.22,glow+.388,v,.026,.12,.027)
   shipLight(m,w-.22,glow,v,.82)
  }
  for(const f of pieces)furnish(m.at(f.x,y,f.z,f.r*Math.PI/2),f.kind,f)
  for(const p of a.pens)if(penFits(p,pieces))stow(m,p,a,paint,cells,s.hull)
  pack(cells,holdCargo(ship))
  freight=m.finish(palette);room.add(freight)
 }
 // Use the same moving-light slots as the cabin, only while below.
 const lamps=[[w-.384,hulls[s.hull].H-.469,fore+.86,4.2]]
 if(a.mess)lamps[0]=[a.mess.x-.14,hulls[s.hull].H-.51,a.mess.z+.207,5.2]
 if(a.places.some(p=>p.place==='galley'))lamps.push([-.74*w,y+.61,aft-1,3.7])
 let inside=false
 return {
  lamps,
  get visible(){return inside},
  observe(eye){
   const hatch=Math.abs(eye.x-x)<1.28&&Math.abs(eye.z-mid)<run*.5+1.52
   inside=eye.y>y&&(hatch&&eye.y<lip+1.91||
    Math.abs(eye.x)<w+.24&&eye.z>=a.start&&eye.z<=a.end&&eye.y<lip)
  },
  update(ship,far){
   const barred=ship.lock&&!ship.cabinOpen
   if(barred&&!cover)batten()
   if(cover)cover.visible=!!barred
   if(barred||far>hulls[s.hull].L*.6+4)inside=false
   shade.visible=!inside
   if(inside){
    if(!room){room=build();root.add(room)}
    load(ship)
   }
   if(room)room.visible=room.matrixWorldAutoUpdate=inside
  }
 }
}
