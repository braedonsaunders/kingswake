import {Vector3} from 'three/webgpu'
import {form,lowerDeck} from '../shared/hullDeck.js'
import {hulls} from '../shared/navy.js'
import {angle,swing} from '../shared/swing.js'
import {Mason} from './portsMason.js'
import {cabinBase,cabinOf} from '../shared/cabins.js'
import {furnish} from './furnishings.js'
import {bump,PRI} from './streamQueue.js'
import {picture,rug} from './prints.js'
import {band,glaze} from './timbers.js'

const oak=0x95603c,walnut=0x553720,maple=0xce9c6e,gilt=0xd4a558,cream=0xf3dab0
function entrance(root,b,c,palette){
 const {x,w,z,sill,sliding,glass}=c,paint=glass?.paint??0x35505b
 const parts=[]
 const leaf=(side,width,at)=>{
  const door=new Mason(),u=side*width/2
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
function gallery(b,c){
 const {f,wide,floor,ceiling,end,glass:{panes,paint}}=c
 const sill=Math.max(f.sheer(1)+.16,floor+.84),head=ceiling-.11
 const u=2*wide/panes,depth=x=>f.half+.025+.17*(1-(x/wide)**2)
 b.box('oak',oak,0,floor,end,2*wide+.12,sill-floor,.105)
 b.box('oak',maple,0,sill-.072,(end+f.half)/2,wide*2,.074,.52)
 b.box('oak',walnut,0,head,(end+f.half)/2,wide*2,.21,.64)
 for(const e of [-1,1])b.box('plain',paint,e*(wide+.075),f.sheer(1),f.half-.076,.23,f.floorY-f.sheer(1),.34)
 for(let i=0;i<panes;i++){
  const x=-wide+u*(i+.5),l=depth(x-u*.5),r=depth(x+u*.5)
  const m=b.at(x,sill,(l+r)/2,Math.atan2(l-r,u)),w=Math.hypot(l-r,u),h=head-sill
  m.panel('glass',0xc8e6ef,0,0,0,w,h)
  m.box('oak',paint,0,f.sheer(1)-sill,0,w+.025,sill-f.sheer(1),.18)
  m.box('oak',paint,0,h,0,w+.025,.215,.18)
  for(const y of [0,h]){
   m.box('oak',cream,0,y-.036,0,w+.02,.073,.144)
   m.box('brass',gilt,0,y-.011,.082,w+.025,.023,.025)
  }
  for(const e of [-1,1]){
   m.box('plain',cream,e*(w/2-.022),0,0,.048,h,.112)
   m.box('brass',gilt,e*(w/2-.022),0,.064,.013,h,.017)
  }
  m.box('plain',cream,0,0,0,.025,h,.037)
  m.box('plain',cream,0,h*.59,0,w,.028,.04)
 }
}

function windowSeat(m,c){
 const {end,floor,glass:{cloth,paint},bed,box}=c
 const left=bed.x+.47,right=box.x-.47,width=right-left
 const seat=m.at((left+right)/2,floor,end-.21)
 seat.box('plain',paint,0,0,0,width,.43,.42)
 seat.box('oak',maple,0,.4,0,width+.03,.05,.47)
 seat.box('canvas',cloth,0,.45,0,width,.09,.45)
 for(const h of [.075,.335])seat.box('oak',maple,0,h,-.213,width,.03,.02)
 for(let i=0;i<Math.ceil(width/.7);i++)seat.box('brass',gilt,(i+.5)*width/Math.ceil(width/.7)-width*.5,.27,-.235,.094,.022,.036)
}

// The pilot left the good cushion unattended. A ginger tabby has it now.
function tabby(c,palette){
 const fur=0xd77e3e,cream=0xffe1a2,stripe=0x884023,ink=0x291914
 const body=new Mason(),ear=new Mason()
 function ball(x,y,z,w,h,d,color){
  for(let j=0;j<10;j++)band(body,'plain',18,(i,e)=>{
   const a=i*Math.PI/9,b=(j+e-5)*Math.PI/10
   const u=Math.cos(a)*Math.cos(b),v=Math.sin(b),t=Math.sin(a)*Math.cos(b)
   return [[x+w*u,y+h*v,z+d*t],[u,v,t],u,t,color]
  })
 }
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
 return {cat,nap(t){
  cat.scale.y=1+.03*Math.sin(t*2.2)
  tip.rotation.z=.28*Math.sin(18*t)*Math.max(0,Math.sin(t*.77))**24
  cat.updateMatrix();tip.updateMatrix()
 }}
}

function pilot(m,c){
 const {floor,end,wide,glass:{paint,cloth}}=c,seat=m.at(0,floor,end-.26)
 seat.box('plain',paint,0,0,0,2*wide,.57,.52)
 seat.box('oak',maple,0,.57,0,2*wide,.048,.55)
 for(const e of [-1,1]){
  seat.box('canvas',cloth,e*wide*.5,.62,0,wide-.008,.11,.52)
  seat.box('brass',gilt,e*wide*.51,.34,-.27,.16,.047,.03)
  for(const x of [.07,.88])seat.box('brass',gilt,e*x*wide,.03,-.268,.037,.54,.016)
 }
 seat.box('oak',maple,0,.81,.15,2*wide,.04,.14)
 const bed=m.at(c.bed.x-.1,floor,end-1.49)
 bed.box('oak',walnut,0,0,0,.81,.38,1.91)
 bed.box('canvas',cream,0,.38,0,.79,.11,1.9)
 bed.box('canvas',0x923524,0,.47,-.14,.81,.09,1.54)
 bed.box('canvas',cream,0,.48,.785,.61,.126,.31)
 for(const j of [-.78,-.73,.43,.48])bed.box('canvas',0xffd8a4,0,.495,j,.819,.072,.024)
 const shelf=m.at(-1.285,floor+.96,end-1.13,1.25)
 shelf.box('oak',maple,0,0,0,1.04,.052,.223)
 for(let j=0;j<7;j++)shelf.box('plain',[0x435652,0x903e2f,0x70452f][j%3],-.42+j*.062,.052,.01,.054,.195+.042*(j%3),.119)
 shelf.put('shiplamp',.365,.052,.014,.45,.64)
 shelf.box('fire',0xffb955,.365,.129,.014,.074,.106,.076)
 for(const x of [-.47,.47])shelf.box('brass',gilt,x,.04,.104,.026,.123,.02)
 shelf.box('brass',gilt,0,.15,.104,.95,.019,.017)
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
 for(let j=-2;j<=2;j++)hooks.beam('canvas',j%2?0xb37928:0xe1a143,[-.26+j*.028,-.035,.096],[-.26+j*.069,-.74+j*j*.026,.12],.088,.078)
 rug(m,'kilim',.13,floor,end-1.13,.69,.91)
}

// The raised hood only covers the flight on shallow hulls. The sole, lining,
// coamings and door frame share the hull batch, including when seen from shore.
export function shipCabin(root,b,s,palette,lights=[]){
 const c=cabinOf(s.hull),{f,x,w,z,sill,floor,run,low,ceiling,end,wide}=c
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
  for(const a of [L-.05,R+.05])b.box('oak',oak,a,H-.05,(z+cut)/2,.095,rise+.05,cut-z)
  panel(L-.09,R+.09,H-.05,top+.13,cut)
  b.box('oak',walnut,x,top+.13,(z+cut)/2,w*2+.29,.08,cut-z+.24)
  for(const a of [L,R])b.box('brass',gilt,a,top+.21,(z+cut)/2,.045,.025,cut-z+.16)
 }
 const move=entrance(root,b,c,palette)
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
   const rail=floor+.94
   b.beam('oak',oak,[l,floor+.47,a],[r,floor+.47,d],.94,.075)
   b.beam('plain',c.glass?.lining||0xffebc7,[l,(rail+ceiling)/2,a],[r,(rail+ceiling)/2,d],ceiling-rail,.075)
   b.box('oak',walnut,l,floor,a,.105,ceiling-floor,.1)
   for(const h of [.1,.97])b.beam('oak',maple,[l*.974,floor+h,a],[r*.974,floor+h,d],.07,.065)
  }
  if(!low||a>cut){
   b.box('oak',walnut,0,ceiling-.082,a,A*2,.19,.116)
   b.box('plain',cream,0,ceiling,(a+d)/2,2*A,.074,d-a)
  }else{
   for(const [l,r] of [[-A,L],[R,A]])if(r>l)b.box('plain',cream,(l+r)/2,ceiling,(a+d)/2,r-l,.074,d-a)
  }
 }
 if(c.glass)gallery(b,c)
 else{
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
 }
 // Lanterns on hooks under the beams, one each side, clear of anybody's head.
 const hung=c.span>1.1?[[-.52,-.6],[.52,.55]]:[[-.5,0]]
 for(const [e,t] of hung){
  const X=e*width(c.centre+t*c.span)*1.45,Z=c.centre+t*c.span,q=.72,y=ceiling-.07
  b.put('shiplamp',X,y-.5*q,Z,e*2,q)
  lights.push(['wick',X,y-.4*q,Z,.05*q,.1*q],['halo',X,y-.25*q,Z,1.7])
 }
 let contents,last,pet,cup
 const update=(ship,dt,far,t)=>{
  move(swing(ship.cabinOpen,ship.cabinMotion))
  if(far>48){if(contents)contents.visible=contents.matrixWorldAutoUpdate=false;return}
  if(contents)contents.visible=contents.matrixWorldAutoUpdate=true
  const list=cabinBase(ship).furniture,key=list.map(f=>f.id+'/'+f.rev).join(',')
  if(pet&&far<10){
   pet.nap(t)
   cup.rotation.z=-root.rotation.z+.068*Math.sin(t*2.04)
   cup.updateMatrix()
  }
  if(last===key)return
  last=key
  if(far<f.half+4)bump('materials:prints',PRI.FIRST,false)
  if(contents){
   root.remove(contents)
   contents.traverse(o=>{
    if(o.name==='Goods')o.release()
    else if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()
   })
  }
  const m=new Mason()
  if(s.hull==='swift')pilot(m,c)
  else{
   furnish(m.at(c.bed.x,floor,c.bed.z),'cot')
   furnish(m.at(c.box.x,floor,c.box.z),'chest')
   if(c.glass)windowSeat(m,c)
  }
  if(c.span>=1.3)furnish(m.at(0,floor,c.centre),'runner')
  for(const f of list)furnish(m.at(f.x,floor,f.z,f.r*Math.PI/2),f.kind)
  contents=m.finish(palette)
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

// A straight stair down from the open end of the grating. A dark backing
// under the first steps closes the hull at a distance. Only an eye aboard
// needs the rest of the room or its load of cargo.
export function companionway(root,b,s,palette,deck){
 const a=lowerDeck(s.hull)
 if(!a)return
 const {w,y,x,z,run,lip,top,foot,dir,fore,aft,lane}=a
 const n=Math.ceil((lip-y)/.205),mid=z-run/2
 for(const e of [-1,1]){
  const u=x+e*.553
  b.beam('oak',walnut,[u,deck(u,top/form(s.hull).half)-.035,top],[u,deck(u,foot/form(s.hull).half)-.035,foot],.085,.18)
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
  b.box('oak',walnut,x+e*.551,lip-.076,foot,.108,.56,.102)
  b.box('brass',gilt,x+e*.551,lip+.481,foot,.123,.034,.124)
 }
 b.box('oak',maple,x,lip+.39,foot,.99,.065,.083)
 const hood=new Mason()
 hood.box('plain',0x221812,x,y,foot+dir*.09,1.12,lip-y,.08)
 const shade=hood.finish(palette)
 root.add(shade)
 let room,freight,key
 function build(){
  const m=new Mason(),length=aft-fore,centre=(fore+aft)/2,roof=hulls[s.hull].H-.065,h=roof-y
  const near=foot-dir*.34,far=dir>0?aft:fore
  const edge=(near+far)/2,d=Math.abs(far-near)
  for(let i=0;i<Math.ceil(w*2/.18);i++){
   const dx=w*2/Math.ceil(w*2/.18)
   m.box('oak',i%2?0xa4794f:0xb4885c,-w+dx*(i+.5),y-.07,edge,dx-.002,.07,d)
  }
  m.box('oak',oak,0,y,far,2*w,h+.08,.12)
  m.box('oak',walnut,0,roof,centre,w*2,.07,length+.45)
  for(const e of [-1,1]){
   m.box('oak',oak,w*e,y,edge,.11,h+.07,d)
   const l=e<0?-w:x+.52,r=e<0?x-.52:w
   if(r>l)m.box('oak',walnut,(l+r)/2,y,near,r-l,h+.1,.11)
   m.beam('brass',gilt,[x+e*.49,lip-.12,top+dir*run*.44],[x+e*.49,y+.79,foot],.043)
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
   if(p.kind==='sleep'){
    for(let i=0;i<14;i++){
     const u=i/7-1,v=u+1/7
     const pt=(t,e)=>[e*(.29-.21*t*t),.48*t*t+.104*e*e,t*.94]
     for(const e of [-1,0])o.face('canvas',0xead4ab,pt(u,e),pt(v,e),pt(v,e+1),pt(u,e+1))
    }
    for(const e of [-1,1]){
     o.cord([[0,.5,e*.91],[-.17,.86,e*1.02]],.024,cream,5)
     o.beam('oak',walnut,[-.32,.87,e*1.02],[.1,.87,e*1.02],.064)
    }
    o.put('chest',0,-.77,0,Math.PI/2,.66)
   }else if(p.kind==='sit'){
    o.box('oak',oak,0,-.45,0,.49,.44,1.68)
    o.box('canvas',0x486966,0,-.02,0,.5,.07,1.7)
   }
  }
  const cook=a.places.find(p=>p.kind==='cook'||p.kind==='stoke')
  if(cook){
   const stove=m.at(-w+.29,y,cook.z,Math.PI/2),firing=cook.kind==='stoke'
   const width=firing?1.31:.71
   stove.box('plain',0x3e3939,0,.08,0,width,.63,.44)
   for(const v of [.07,.64])stove.box('plain',0x212020,0,v,0,width+.08,.082,.49)
   for(const e of firing?[-.34,.34]:[0]){
    stove.box('plain',0x151415,e,.21,.23,.42,.32,.034)
    for(let j=-2;j<=2;j++)stove.box('fire',0xff8225,e+j*.063,.26,.25,.033,.14,.008)
    stove.box('brass',gilt,e,.46,.259,.28,.021,.038)
   }
   stove.round('plain',0x2b2928,-width*.32,.7,-.06,.095,h-.7,.095,12)
   if(!firing)stove.put('stockpot',.115,.725,.026,0,.57)
   else{
    stove.tube('brass',gilt,[[.56,.7,0],[.56,h-.25,0],[.13,h-.25,0],[.13,h,0]],.044,8)
    stove.put('bucket',-.98,0,0,0,.85)
   }
  }
  const glow=y+h-.5
  for(let v=fore+.86;v<aft;v+=3.2){
   m.put('shiplamp',w-.22,glow,v,.3,.82)
   m.box('fire',0xffaa53,w-.22,glow+.12,v,.096,.153,.096)
  }
  return m.finish(palette)
 }
 function load(ship){
  const goods=Object.entries(ship.goods||{}).filter(([,n])=>n>0)
  const now=goods.map(([k,n])=>k+Math.ceil(n/100)).join(',')+(ship.bill?.cargo||0)
  if(now===key)return
  key=now
  if(freight){
   freight.removeFromParent()
   freight.children.forEach(o=>o.release?.())
  }
  const m=new Mason()
  let i=0
  if(ship.bill)goods.push(['freight',ship.bill.cargo*100])
  for(const [kind,count] of goods){
   const name=({grain:'grain',wood:'deadwood',fish:'fishbasket',oil:'barrel',food:'sack',powder:'keg',cloth:'bedroll'})[kind]||'crate'
   for(let j=0;j<count/100&&i<14;j++){
    const v=fore+2.49+i*.69
    if(v>aft-.36)break
    m.put(name,w-.39,y,v,.14,.65)
    i++
   }
  }
  if(i){freight=m.finish(palette);room.add(freight)}
 }
 const eye=new Vector3()
 let inside=false
 return {
  get visible(){return inside},
  observe(camera){
   if(!camera.isPerspectiveCamera)return
   root.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
   inside=Math.abs(eye.x)<w+.24&&eye.z>=a.start&&eye.z<=a.end&&eye.y<lip+1.91&&eye.y>y
  },
  update(ship,far){
   if(far>hulls[s.hull].L*.6+4)inside=false
   shade.visible=!inside
   if(inside){
    if(!room){room=build();root.add(room)}
    load(ship)
   }
   if(room)room.visible=room.matrixWorldAutoUpdate=inside
  }
 }
}
