import {goodsFor,showcase,loaf} from './portsCitiesWindows.js'
import {printVote,poster} from './portsCitiesVote.js'
import {publicFront} from './portsCitiesCivic.js'
import * as T from 'three'
import {brass,iron,oak,lime} from './portsMason.js'
import {cases} from './portsCitiesMetal.js'
import {picture,rug} from './prints.js'

const {PI}=Math
const masonry=[0x945e50,0xa27960,0xb39e86,0x845352,0xb59b7f,0x917b73,0xc6b398]
const paint=[0x31584f,0x732d32,0x273947,0x364537,0x604459,0x81452e,0x325c70]
const slate=[0x414147,0x3e5555,0x513936,0x5a5750,0x38404d]
const sides=[-1,1]
const ink=0x271e1a,cream=0xf8d699
const wall=b=>masonry[(b.seed+b.ward)%masonry.length]
const trim=b=>paint[(b.seed*3+b.ward)%paint.length]
const roof=b=>slate[b.seed%slate.length]

// One sheet for all the painted fascias on a street. Space between rows
// keeps the next sign out of a distant mip.
export function signSheet(city){
 const signs=city.lots.filter(b=>b.mark||b.desk||b.store)
 if(!signs.length)return
 const c=document.createElement('canvas')
 c.width=1024;c.height=96*signs.length+1344
 const g=c.getContext('2d')
 g.textAlign='center';g.textBaseline='middle'
 for(const [i,b] of signs.entries()){
  const y=i*96
  g.fillStyle='#'+trim(b).toString(16).padStart(6,'0');g.fillRect(0,y,1024,96)
  g.fillStyle='#ffe4a1';g.font='bold 65px Georgia'
  g.fillText(b.store?.shop.board||(b.mark||b.desk).label.toUpperCase(),512,y+49,960)
  for(const h of [9,86])g.fillRect(10,y+h,1004,2)
  b.sign=[1-(y+93)/c.height,1-(y+3)/c.height]
 }
 // The clerk can point out every building on the plan behind the desk.
 city.vote=printVote(g,signs.length*96,c.height)
 const sheet=c.height-832
 g.save()
 g.translate(512,sheet+288)
 g.fillStyle='#efce91';g.fillRect(-512,-288,1024,576)
 g.strokeStyle='#543928';g.lineWidth=3;g.strokeRect(-502,-278,1004,556)
 g.save();g.scale(1.11,.85)
 g.lineCap='round'
 for(const q of city.quays){
  g.beginPath();g.moveTo(q.x,q.z);g.lineTo(q.x+q.dx*41,q.z+q.dz*41)
  g.strokeStyle='#6291a1';g.lineWidth=q.w+3;g.stroke()
 }
 for(const r of city.streets){
  g.beginPath();g.moveTo(r.x-city.x,r.z-city.z);g.lineTo(r.u-city.x,r.v-city.z)
  g.strokeStyle='#ab7c48';g.lineWidth=r.width*1.4;g.stroke()
 }
 for(const b of city.lots)if(!b.plot.gone){
  g.save();g.translate(b.x-city.x,b.z-city.z);g.rotate(-b.a)
  g.fillStyle=b.landmark?'#a63c2c':'#654831';g.fillRect(-b.w/2,-b.d/2,b.w,b.d)
  g.restore()
 }
 g.restore()
 g.font='bold 34px Georgia';g.fillStyle='#62492d';g.fillText('DEUX-RIVES',328,225)
 g.restore()
 for(const b of signs)if(b.landmark==='hall')b.plan=[258/c.height,830/c.height]
 const y=c.height-256
 g.fillStyle='#f7e6c4';g.fillRect(0,y,c.width,256)
 for(let j=0;j<8;j++)for(let i=0;i<32;i++){
  g.fillStyle='#bf9267'
  g.fillRect(i*32,y+j*32,1,32)
  g.fillStyle='#476452'
  g.beginPath();g.ellipse(i*32+11,y+j*32+18,7,3,.72,0,PI*2);g.fill()
  g.beginPath();g.ellipse(i*32+21,y+j*32+18,7,3,-.72,0,PI*2);g.fill()
  g.fillStyle='#a54b40'
  g.beginPath();g.arc(i*32+16,y+j*32+11,4,0,PI*2);g.fill()
 }
 for(const b of signs)b.paper=255/c.height
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({name:'City lettering',map,roughness:.85})
}

// The outline stays in place when the joinery arrives. Even the most
// distant wall has a real hole where the doorway will be.
export function shell(m,b){
 const {w,d,h,ward,use,landmark}=b,D=d/2,W=w/2,c=wall(b),r=roof(b)
 if(b.civic){
  publicFront(m,b)
  if(landmark==='hotel'){
   for(const i of sides){
    m.box('stone',c,13*i,h-.27,1.1,11,1.1,d+2.2)
    m.round('slate',r,13*i,h+.83,1,7.1,4.8,2.9,4)
   }
  }
 }else if(use||b.store){
  m.box('plain',c,0,3.6,0,w,h-3.6,d)
  m.box('plain',c,0,-4,-D,w,7.61,.3)
  for(const side of sides){
   m.box('plain',c,side*W,-4,0,.3,7.61,d)
   m.box('plain',c,side*(W+.98)/2,-4,D,W-.98,7.61,.3)
  }
  m.box('plain',c,0,2.65,D,2,.96,.3)
  m.box('plain',0x635042,0,-4,0,w,3.88,d)
  if(!b.store)fittings(m,b)
  else m.box('oak',oak,0,-.15,0,w,.15,d)
 }else m.box('plain',c,0,-5,0,w,h+5,d)
 const cap=!b.civic&&(ward===3||ward===6||b.seed%5<3||landmark)
 m.box('plain',r,0,h,0,w+.38,.29,d+.35)
 if(cap){
  const y=h+(ward===3?3.8:2.2+b.seed%3*.7)
  for(const s of sides){
   const a=m.at(0,0,0,s===1?0:PI)
   a.face('plain',c,[-W,h,D],[W,h,D],[0,y,D])
   a.face('plain',r,[0,y,D+.3],[W+.3,h,D+.3],[W+.3,h,-D-.3],[0,y,-D-.3])
  }
 }
 if(!b.civic){
  // Keep the cornice and chimney pots in silhouette, even across the strait.
  m.box('plain',0xc3b39b,0,h-.36,0,w+.56,.27,d+.54)
  if(!cap){
   const f=m.at(0,h,0,PI/2)
   const ridge=1.64+b.seed%4*.34
   for(const side of sides){
    const g=f.at(0,0,0,side===1?0:PI)
    g.face('plain',c,[-D,0,W],[D,0,W],[0,ridge,W])
    g.face('plain',r,[0,ridge,W+.32],[D+.34,0,W+.32],[D+.34,0,-W-.32],[0,ridge,-W-.32])
   }
  }
  const x=(W-.96)*(b.seed%2?1:-1),z=(D-1.03)*(b.seed%3?1:-1),y=h+2.4+b.seed%3*.54
  m.box('plain',0x6c4a40,x,h,z,.88,y-h,.91)
  m.box('plain',0x9a8473,x,y,z,1.12,.23,1.13)
  for(const s of sides)m.box('plain',0x593d37,x+s*.21,y+.23,z,.26,.49,.26)
 }
 const tower=(z,H,radius,spire)=>{
  if(b.tower){
   m.box('stone',lime,0,h,z,7,15,7)
   for(let j=0;j<4;j++){
    const wall=m.at(0,h,z,j*PI/2)
    wall.panel('lit',cream,0,3,3.54,1.68,5.43)
    wall.arch(0,8.4,3.54,.87,.29,.43,lime)
    for(const i of sides)wall.box('marble',lime,i*3.15,0,3.57,.58,15,.32)
    wall.box('stone',lime,0,14.34,3.51,7.6,.66,.6)
   }
   m.box('plain',r,0,h+22.51,z,7.6,.49,7.6)
   for(const i of sides)for(const j of sides)m.box('plain',c,i*3.16,h+15,z+j*3.16,.69,7.6,.69)
   const f=m.at(0,h+15,z)
   for(let j=0;j<4;j++){
    const rail=f.at(0,0,0,j*PI/2)
    rail.box('plain',iron,0,1.12,3.39,6.4,.09,.13)
    for(let i=-8;i<=8;i++)rail.box('plain',iron,i*.36,0,3.39,.051,1.12,.05)
    rail.box('plain',iron,0,.21,3.39,6.4,.07,.12)
   }
   f.box('plain',oak,-2.32,.03,2.21,1.17,.06,1.51)
   const lift=m.at(-8.55,0,14.32-D)
   lift.box('stone',lime,0,0,D-.6,3.7,b.civic.top,1.2)
   lift.box('oak',0x4e3225,0,-.26,D+.1,3.22,4.26,.26)
   lift.box('stone',lime,0,-.33,D+.43,4.25,.35,1.35)
   for(const side of sides){
    const x=side*.801
    for(let j=0;j<6;j++)lift.box('oak',oak,x+(j-2.5)*.26,0,D+.25,.247,4,.04)
    for(const y of [.49,3.42]){
     lift.box('plain',iron,x+side*.22,y,D+.3,1.13,.095,.07)
     for(const a of [-.44,0,.44])lift.box('plain',brass,x+side*.22+a,y+.024,D+.34,.05,.05,.03)
    }
    lift.box('plain',iron,side*.2,1.02,D+.32,.23,.46,.08)
    lift.box('plain',brass,side*.2,1.12,D+.41,.09,.26,.12)
   }
   for(const i of sides)lift.box('plain',lime,i*1.8,0,D+.21,.33,4.3,.42)
   lift.box('plain',lime,0,4,D+.21,4,.4,.56)
  }else m.box('plain',c,0,h,z,radius*2,H,radius*2)
  m.round('plain',r,0,h+H,z,radius*1.6,spire,.075,6)
  m.round('plain',brass,0,h+H+spire,z,.11,1.8,.05,5)
  if(!b.tower)for(let i=0;i<4;i++){
   const f=m.at(0,h,z,i*PI/2)
   f.box('plain',lime,0,H-.66,radius,radius*2+.84,.63,.83)
   for(const side of sides){
    f.box('plain',lime,side*(radius-.42),0,radius,.54,H,.41)
    window(f,side*1.22,H-5.42,radius+.09,1.6,3.81,true,false)
    window(f,side*1.22,H-10.13,radius+.09,1.6,3,false,false)
   }
  }
 }
 if(landmark==='church'){
  tower(8,23,3.5,25)
  m.round('plain',r,0,h,-4,11,10,6,10)
 }else if(landmark==='hall'){
  const copper=0x488578
  m.round('plain',lime,0,h,0,4.38,7,4.38,12)
  for(let j=0;j<12;j++){
   const f=m.at(0,h,0,j*PI/6)
   f.panel('lit',cream,0,1.31,4.42,1.23,4.54)
   for(const s of sides)f.box('plain',0xd5c2a4,s*.83,.7,4.25,.22,5.86,.29)
  }
  m.round('plain',lime,0,h+6.49,0,4.78,.52,4.87,24)
  for(let i=0;i<9;i++){
   const a=i*PI/18,b=(i+1)*PI/18
   m.round('plain',copper,0,h+7+8.16*Math.sin(a),0,5.16*Math.cos(a),8.16*(Math.sin(b)-Math.sin(a)),5.16*Math.cos(b),24,false)
  }
  m.round('plain',copper,0,h+14.91,0,1.49,.6,1.25,12)
  m.round('lit',cream,0,h+15.51,0,.92,1.86,.92,8)
  m.round('plain',copper,0,h+17.37,0,1.26,2,.14,12)
  m.round('brass',brass,0,h+19.37,0,.13,1.54,.046,8)
 }else if(landmark==='station')tower(0,17,4,6)
 else if(landmark==='customs')tower(0,12,4,9)
 else if(landmark==='forge'||landmark==='mill'){
  for(const i of sides)m.round('plain',0x67362e,8*i,h,-5,2,24+5*i,1.1,9)
 }
}
function window(m,x,y,z,w,h,lit,near){
 if(!near){
  m.panel('plain',0xb5a387,x,y-.14,z,w+.29,h+.29)
  m.panel(lit?'lit':'plain',lit?0xffca8d:0x4a5a61,x,y,z+.025,w,h)
  return
 }
 for(const v of [-1,0,1])m.box('plain',0xe3cda1,x+v*w/2,y,z+.07,v?.082:.05,h,.08)
 for(const v of [0,.62,1])m.box('plain',0xd2ba91,x,y+v*h,z+.072,w,.07,.08)
 m.box('stone',lime,x,y-.14,z+.09,w+.39,.16,.28)
 m.box('stone',0xe3c9aa,x,y+h+.05,z+.065,w+.3,.18,.21)
}
export function facade(m,b,near,vote){
 const {w,d,h,floors,seed}=b,use=b.store?'store':b.use,goods=b.store?.shop.window||goodsFor[use],D=d/2,W=w/2,c=trim(b)
 for(let i=0;i<4;i++){
  const f=m.at(0,0,0,i*PI/2),width=i%2?d:w,z=(i%2?W:D)+.03
  const n=b.landmark?Math.floor(width/3.48):i%2?2:seed%3===0?4:3
  for(let j=1;j<floors;j++)for(let q=0;q<n;q++){
   const x=((q+.5)/n-.5)*width
   const y=4.45+(j-1)*3.1,u=n===4?1.17:1.48
   if(!near||!i||j<2)window(f,x,y,z,u,1.98,(seed+q+3*j+i)%5<2,near)
   if(!near&&!i){
    f.panel('plain',0xdac9ac,x,y,z+.044,.082,1.98)
    f.panel('plain',0xdac9ac,x,y+1.16,z+.044,u,.09)
   }
  }
  if(!near&&i)for(const s of sides)window(f,s*width*.27,.95,z+(use?.15:0),1.37,1.83,false,false)
 }
 if(b.landmark){
  m.box('plain',lime,0,3.78,0,w+.59,.29,d+.67)
  const count=Math.floor(w/4.42)
  for(let j=0;j<count;j++){
   const x=w*((j+.5)/count-.5)
   m.panel('plain',c,x,0,D+.05,3.38,3.67)
   for(const side of sides){
    m.box('plain',lime,x+side*1.7,0,D+.13,.27,3.8,.43)
    window(m,x+side*.74,1.21,D+.11,1.02,1.81,true,false)
   }
  }
  return
 }
 const z=D+(use?.18:.032)
 if(!near&&vote&&w>6.32&&(use||seed%5===0)){
  poster(m.at(-W+1.04,1.05,z+.28),vote)
 }
 if(!near&&use){
  m.box('oak',c,0,2.83,z+.2,w-.4,.74,.16)
  if(b.sign){
   const [u,v]=b.sign,X=W-.38
   m.face('letters',0xffffff,[-X,2.84,z+.29],[X,2.84,z+.29],[X,3.55,z+.29],[-X,3.55,z+.29],1,[0,u,1,u,1,v,0,v])
  }
  if(seed%3||use==='baker'){
   const n=seed%2?15:11,p=(w-.6)/n
   for(let i=0;i<n;i++){
    const x=-W+.3+p*i,t=i%2?c:cream
    m.face('canvas',t,[x,2.46,z+1.48],[x+p,2.46,z+1.48],[x+p,2.81,z+.1],[x,2.81,z+.1])
    m.panel('canvas',t,x+p/2,2.29,z+1.48,p,.18)
   }
   for(const s of sides)m.beam('plain',iron,[s*(W-.4),1.97,z+.2],[s*(W-.4),2.46,z+1.48],.047)
  }
 }
 if(!near){
  if(!use){
   m.panel('plain',c,0,0,z,w,3.71)
   m.panel('plain',ink,0,0,z+.033,1.66,2.66)
  }
  m.box('plain',0xceae84,0,3.78,0,w+.36,.21,d+.45)
  if(use)for(const s of sides)m.box('plain',c,s*(W+1)/2,0,z+.02,W-1,3.55,.04)
  for(const s of sides){
   const x=s*(W+1.12)/2
   if(goods)m.panel('plain',ink,x,.62,z+.09,W-1.85,1.94)
   else window(m,x,.62,z+.09,W-1.85,1.94,use||seed%2,false)
   m.panel('plain',0xd6bb94,x,.62,z+.14,.095,1.94)
   m.panel('plain',0xd6bb94,x,1.98,z+.14,W-1.85,.09)
  }
  return
 }
 m.panel(seed%3?'brick':'lime',wall(b),0,3.98,D+.014,w,h-3.98)
 m.box('stone',0xaa9375,0,-.31,D+.42,2.15,.33,.9)
 for(let x=-W+.48;x<W-.3;x+=.54)m.box('oak',c,x,h-.56,D+.1,.16,.28,.33)
 if(seed%3===1){
  m.box('stone',lime,0,4.08,D+.49,w-.6,.18,1.09)
  for(let x=-W+.36;x<W-.34;x+=.23)m.box('plain',iron,x,4.25,D+.99,.034,.88,.034)
  for(const y of [4.36,5.09])m.box('plain',iron,0,y,D+.99,w-.6,.052,.065)
 }
 if(seed%3===2)for(const v of sides){
  m.put('planterbox',v*W*.58,4.19,D+.22,0,.74)
  m.put('flowers',v*W*.58,4.31,D+.23,0,.63)
 }
 m.box('plain',iron,-1.13,2.62,z+.39,.08,.07,.68)
 m.put('shiplamp',-1.13,2.07,z+.67,0,1.1)
 m.effect('halo',-1.13,2.36,z+.74,2.7)
 m.put('urnflowers',W-.68,.04,z+.47,0,.81)
 m.box('stone',0xe5cfb7,0,h-.32,0,w+.41,.23,d+.46)
 for(const side of sides){
  m.box('stone',0xd6b899,side*(W-.22),3.99,D+.05,.34,h-4,.23)
  m.box('oak',c,side*(W-.2),-.15,z+.12,.32,3.86,.34)
  m.box('oak',c,side*1.08,-.15,z+.11,.2,3.86,.28)
  for(const y of [.1,2.75,3.55])for(const x of [W-.2,1.08])m.box('plain',cream,side*x,y,z+.13,.4,.09,.38)
  const x=side*(W+1.12)/2
  if(goods)showcase(m.at(x,.62,z+.15),W-1.85,c,goods,seed+side+1)
  else window(m,x,.62,z+.09,W-1.85,1.94,false,true)
  for(const y of [.12,.43])m.box('oak',c,x,y,z+.12,W-1.76,.21,.11)
 }
 if(!use){
  m.box('boards',seed%2?c:oak,0,-.15,z+.082,1.47,2.72,.106)
  for(const side of sides){
   m.panel('pane',cream,side*.333,1.33,z+.152,.569,.92)
   m.box('oak',c,side*.333,.17,z+.154,.559,.89,.052)
   m.box('stone',lime,side*.842,-.1,z+.123,.14,2.75,.34)
  }
  m.round('brass',brass,.54,1.12,z+.23,.066,.157,.066,10)
  m.box('stone',lime,0,2.6,z+.21,2.02,.21,.57)
  if(seed%3===1){
   const a=m.at(0,0,z+.36)
   for(const side of sides){
    const x=side*(W+1.12)/2
    a.put('planterbox',x,.38,0,0,.87)
    a.put('flowers',x,.57,0,0,.97)
   }
  }
  return
 }

}

// The floor and the solid counter are there as soon as the shop opens.
// A chart jump can put you at the till before the stock has arrived.
function fittings(m,b){
 const {w,d,use,seed}=b,c=trim(b),timber=['smith','inn','chandler'].includes(use)
 m.box('oak',0x9d6744,0,-.15,0,w,.15,d)
 m.box('plain',0xeee3c8,0,3.53,0,w,.08,d)
 for(let i=1;i<=3;i++){
  const f=m.at(0,0,0,i*PI/2),width=i%2?d:w,z=(i%2?w:d)/2-.16
  f.box('oak',c,0,.02,z-.04,width,.9,.08)
  f.box('oak',oak,0,.91,z-.07,width,.08,.13)
 }
 m.box('oak',c,0,0,0,w*.53,.94,.77)
 const slab=['bank','fish','baker'].includes(use)
 m.box(slab?'marble':'oak',slab?0xcebfa5:timber?0x633e29:0xac774c,0,.94,0,w*.55,.11,.92)
 const bays=2+seed%4
 for(let j=0;j<bays;j++){
  const step=w*.51/bays,x=(j+.5-bays/2)*step
  m.box('oak',seed%2?oak:cream,x,.13,.4,step-.065,.59,.054)
  m.box('oak',c,x,.18,.43,step-.15,.49,.024)
  if(use==='bank'||use==='hotel')m.box('brass',brass,x,.53,.47,.18,.08,.04)
 }
}

export function inside(m,b){
 const {w,d,use,seed}=b,D=d/2,W=w/2,c=trim(b)
 const timber=['smith','inn','chandler'].includes(use)
 const wash=[0xf4e5bd,0xdcb696,0xd3dfcd,0xbacbd2,0xe1d3ad][seed%5]
 for(let i=1;i<=3;i++){
  const f=m.at(0,0,0,i*PI/2),width=i%2?d:w,z=(i%2?W:D)-.16
  const colour={fish:0x86bbbf,baker:0xf6d893,smith:0x915335,inn:0x8c4838,bank:0x637668,clock:0x435b59,chandler:0x9a8064,store:0x91aaa3,press:0xa25343,bath:0x8dd0bb,school:0x8db398,lamp:0xd49a57,brewer:0x7e352d,cooper:0x9b674d,post:0x405f79,sail:0x366481,flowers:0x699653}
  const dye=colour[use]??wash
  f.box(use==='smith'?'brick':timber?'boards':'lime',dye,0,0,z,width,3.52,.04)
  const p=f.at(0,0,z-.026,PI)
  if(['hotel','tailor','books','flowers'].includes(use)){
   p.face('letters',use==='tailor'?0xffc8c4:use==='books'?0xbcddda:0xfff2c9,[-width/2,.91,0],[width/2,.91,0],[width/2,3.53,0],[-width/2,3.53,0],1,[0,0,1,0,1,b.paper,0,b.paper])
  }else if(use==='fish'||use==='baker'||use==='bath'){
   for(let j=0;j<11;j++)p.panel('plain',lime,0,.98+j*.247,.014,width,.018)
   for(let x=-width/2;x<width/2;x+=.25)p.panel('plain',lime,x,.97,.014,.017,2.55)
   p.panel('plain',c,0,2.95,.026,width,.069)
  }else if(use==='bank'||use==='clock'||use==='inn'||use==='school'||use==='post'){
   const n=Math.floor(width/(use==='bank'?1.19:.85))
   for(let j=0;j<n;j++){
    const x=width*((j+.5)/n-.5)
    p.box('boards',c,x,1.09,0,width/n-.08,2.25,.06)
    p.box('boards',dye,x,1.16,.027,width/n-.2,2.12,.048)
   }
  }else if(use!=='smith'){
   for(let j=0;j<12;j++)p.box('boards',j%2?dye:wash,0,.97+j*.213,0,width,.206,.035)
  }
 }
 for(const s of sides){
  m.box('oak',oak,s*.94,0,D,.12,2.65,.45)
  m.box('oak',c,s*W*.7,.02,-D+1.4,.24,3.52,.24)
 }
 if(timber)for(let i=-2;i<=2;i++)m.box('oak',oak,i*W*.37,3.3,0,.18,.25,d)
 m.box('brass',brass,0,.83,.395,w*.52,.032,.04)
 if(!timber&&use!=='flowers')m.put('ledger',.25,1.085,0,.15,.94,null,0,PI/2)
 else if(timber)m.put('jug',.29,1.055,0,.5,.87)
 const stock={store:'bolts',bank:'gold',fish:'perch',press:'scrolls',books:'books',tailor:'hat_felt',clock:'compass',inn:'tankard',chandler:'coil',smith:'hammer',hotel:'bell',school:'books',bath:'jug',cooper:'hammer',brewer:'tankard',lamp:'shiplamp',sail:'coil',post:'scrolls',flowers:'urnflowers'}
 if(use==='fish'){
  m.put('fishbasket',.98,1.06,0)
  for(let j=0;j<3;j++)m.put('perch',.86+j*.12,1.28,0,PI/2,1.4,null,PI/2)
 }else if(use==='baker')loaf(m,1.09,1.055,0,.23,2)
 else if(use==='smith')m.put('hammer',.82,1.105,.06,.12,1.25,null,0,-PI/2)
 else if(use!=='flowers'&&use!=='cooper'&&use!=='brewer')m.put(stock[use],1.09,1.06,0,0,.9)
 m.put('candlestick',-1.15,1.06,0)
 m.put('chandelier',0,2.55,1.24,0,1.1)
 m.effect('halo',0,2.7,1.24,3.2)
 m.effect('wick',-1.15,1.29,0,.034,.115)
 m.effect('halo',-1.15,1.31,0,1.44)
 rug(m,b.seed%2?'kilim':'rug',0,.013,D*.56,2.6,D*.79)
 const back=D-.23
 const sheet=use==='press'?'pilot':use==='inn'?'hanging':'chart'
 if(['inn','chandler','press','bank'].includes(use))picture(m,sheet,0,2.28,-back,2.4,1.6)
 else if(use==='books'){
  picture(m.at(-W+.22,0,0,PI/2),'pilot',0,2.16,0,1.5,1.25)
  m.put('cat',-W+.95,2.07,-D+.66,.3)
  m.put('scrolls',-.54,1.05,.12,1.5)
 }
 for(const s of sides){
  const x=s*(W-1.05)
  if(use!=='clock')m.put(['press','books'].includes(use)?'bookshelf':'cabinet',x,0,-D+.72)
  m.put('chair',x,0,D-1,-s*PI/2)
  if(use==='books'||use==='press')for(const u of use==='books'?[x,s*.98]:[x]){
   for(let j=0;j<5;j++){
    const dye=[0x64372a,0xbd9257,0x214447,0x632b37,0x29475f,0x934933]
    for(let i=0;i<13;i++){
     const k=Math.abs(Math.floor(91*u)+j*79+i*37)
     if(k%17===5)continue
     const y=.14+.385*j,x=u+(i-6)*.089,h=.17+.016*(k%10)
     m.box('plain',dye[k%6],x,y,-D+.84,.086,h,.24)
     if(k%3)m.panel('plain',brass,x,y+h*.76,-D+.965,.074,.017)
    }
   }
  }
 }
 if(use==='bank'){
  for(let j=0;j<3;j++)m.put('chest',j*1.35-1.35,0,-D+1)
  for(let i=-8;i<=8;i++)if(Math.abs(i)>1)m.round('brass',brass,i*.3,1.05,-.29,.023,2.47,.023,6)
 }else if(use==='store'||use==='chandler'||use==='fish'){
  const goods=use==='store'?['basket','sack','crate']:use==='fish'?['fishbasket','trap','netheap']:['coil','barrel','anchor']
  for(let i=0;i<3;i++)for(const s of sides)m.put(goods[i],s*(W-1),0,i-1.15,0,.82)
 }else if(use==='press'){
  m.box('oak',oak,0,0,-D+1.42,2,.93,1.15)
  m.box('plain',iron,0,1.6,-D+1.42,1.7,.15,1.15)
  m.round('plain',iron,0,1.75,-D+1.42,.14,1.1)
  m.box('oak',oak,0,2.52,-D+1.42,2.38,.09,.1)
  for(const s of sides)m.box('oak',oak,s*.84,.93,-D+1.42,.18,1.65,.22)
 }else if(use==='tailor'){
  for(let i=-3;i<=3;i++)m.box('canvas',paint[i+3],i*.38,1.37,-back+.1,.37,1.32-.067*Math.abs(i),.15)
  m.put('spinning',1.38,0,-D+1.65)
  m.put('bolts',-1,0,-D+1)
 }else if(use==='smith'){
  m.box('oak',oak,0,1.71,-back+.05,2.85,.22,.12)
  for(let i=-2;i<=2;i++)m.put(i%2?'hammer':'hatchet',i*.55,1.84,-back+.2,PI/2,1.2,null,0,PI)
  m.put('anvil',1.1,0,-D+1.5)
  m.put('grindstone',-1,0,-D+1.5)
 }else if(use==='clock'){
  cases(m,-D+.4)
  m.put('clock',-W+.8,0,-D+1.45,PI/2)
  m.put('clock',W-.8,0,-D+1.45,-PI/2,1.14)
 }else if(use==='books'){
  for(const side of sides)m.put('bookshelf',side*.98,0,-D+.7)

 }else if(use==='inn'||use==='baker'){
  if(use==='baker')for(let j=0;j<3;j++){
   m.box('oak',oak,0,1.16+j*.48,-back+.25,3,.09,.52)
   for(let i=-3;i<=3;i++){
    if(i%3)loaf(m,i*.43,1.25+j*.48,-back+.29,.12*i,i+j+3)
    else m.put('cheese',i*.43,1.25+j*.48,-back+.29,i+j,.89)
   }
  }
  for(let j=0;j<3;j++)m.put(use==='inn'?'keg':'grain',j*1.1-1.1,0,-D+1)
  for(let j=0;j<5;j++){
   if(use==='inn')m.put('mug',j*.34-.64,1.06,.29,j*.61,.63)
   else loaf(m,j*.33-.61,1.054,.29,.21*j,j,.79)
  }
 }else if(use==='school'){
  m.box('oak',oak,0,1.06,-back+.09,4.36,1.9,.09)
  m.panel('plain',0x21403c,0,1.16,-back+.147,4.16,1.71)
  for(let j=0;j<3;j++)for(let i=0;i<=j;i++)m.panel('plain',lime,i*.26-.83,2.39-j*.43,-back+.163,.05,.23)
  for(const x of [-1,1]){
   m.put('chair',x,0,-D+1.31)
   m.put('books',x,1.11,0)
  }
 }else if(use==='bath'){
  for(const x of [-1.4,1.4]){
   m.round('oak',oak,x,0,-D+1.47,1.06,.91,1.16,16)
   m.round('plain',0x54949c,x,.91,-D+1.47,1.05,.022,1.05,16)
   m.round('brass',brass,x,.68,-D+1.47,1.18,.09,1.18,16)
   m.put('bucket',x,0,-D+2.77)
  }
 }else if(use==='cooper'||use==='brewer'){
  const brew=use==='brewer'
  for(let i=-2;i<=2;i++)m.put(brew?'keg':'barrel',i*.94,0,-D+1.2,0,.93)
  if(brew)for(let i=0;i<5;i++)m.put('tankard',i*.39-.81,1.07,.31,.45*i,.72)
  else{
   m.put('hammer',-.57,1.093,-.08,.2,1.12,null,0,-PI/2)
   m.put('barrel',1.26,0,-1.8,0,1.32)
  }
  for(let j=0;j<3;j++)m.round('plain',iron,-1.51,.17+j*.23,-D+2.4,.46,.044,.46,18,false)
 }else if(use==='lamp'){
  for(let j=0;j<3;j++){
   m.box('oak',oak,0,1+j*.83,-D+.53,4.26,.082,.75)
   for(let i=-2;i<=2;i++)m.put(i%2?'shiplamp':'candlestick',i*.81,1.09+j*.83,-D+.61,0,.91)
  }
 }else if(use==='sail'){
  m.face('canvas',lime,[-1.77,.6,-back+.18],[1.76,.6,-back+.18],[-1.62,3.47,-back+.18])
  m.cord([[-1.7,.53,-back+.16],[-1.7,3.48,-back+.16],[1.84,.53,-back+.16]],.03)
  m.put('bolts',1.27,0,-D+1.33)
  m.put('coil',-1.4,0,-D+1.72)
 }else if(use==='flowers'){
  for(let i=-2;i<=2;i++){
   m.put('urnflowers',i*.85,0,-D+1.13,i,1.55)
   m.put('flowers',i*.47,1.12,.1,i,.87)
  }
 }else{
  m.box('oak',oak,.5,1.42,-back+.06,2.1,1.18,.16)
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   m.box('oak',ink,i*.28-.34,1.5+j*.27,-back+.15,.249,.23,.04)
   if((i+j)%4)m.round('brass',brass,i*.28-.34,1.54+j*.27,-back+.19,.019,.13,.019,5)
  }
  m.put(use==='post'?'sack':'clock',-1.27,0,-D+.7)
  m.put('chest',1,0,-D+.7)
 }
}
