import {apron,galleryRise,fightingRail} from '../shared/hullDeck.js'
import {crowShield} from './blackWake.js'
import {liveries,gunAt,tower} from '../shared/navy.js'
import {sides,iron,tau} from './portsMason.js'

const {sin,cos,abs,min,PI}=Math
const bone=0xf2dfb4,tar=0x261c19,bronze=0xc38944
const timber={elf:0xebd29f,dwarf:0x45372c,orc:0x8b4025,human:0xa56231}
const pirate=s=>s.raidFit||!naval(s)&&s.id<0&&s.company!=null&&!s.merchant&&s.hunt!=='gold'&&s.hunt!=='warden'

// Carry the stem up through the animal's breast. The jaw has to stand
// clear of the bow weapon even when the ship is wearing another yard's prow.
export function silverTears(m,f,h,z){
 for(const e of sides){
  const x=e*.468*f
  m.round('brass',0xe9f8ff,x,h,z,.074*f,.158*f,.151*f,12)
  m.round('plain',0x37ede9,x*1.1,h,z,.056*f,.116*f,.112*f,12)
  for(let i=0;i<2;i++){
   const d=(i?.41:.63)*f,u=z+(i?.15:0)*f
   m.tube('brass',0xd5f2ff,[[x,h-.063*f,z],[x*1.13,h-.26*f,u],[x*1.08,h-d,u]],.034*f,7)
   m.round('plain',0x37ede9,x*1.08,h-d,u,.093*f,.16*f,.091*f,8)
  }
 }
}
export function carving(b,s,k,rise){
 const id=s.fit.prow==='yard'?s.fit.paint:s.fit.prow
 const orc=id==='orc',elf=id==='elf',boar=id==='dwarf'
 const wood=timber[id]||timber.human,[,paint,trim]=liveries[id]
 const f=Math.sqrt(k.L/20)*(k.steam?.86:1),h=s.hull==='scow'?4.31:elf?2.42:boar?1.06:1.64
 const m=b.at(0,rise,-k.half)
 if(s.tideKnot)silverTears(m,f,h*f,-1.12*f)
 const tube=(c,r,p,end=.045)=>m.tube('oak',c,p.map(q=>q.map(v=>v*f)),t=>f*r*(1-(1-end)*t*t),8)
 tube(wood,.39,[[0,-1.72,.18],[0,-.61,-.43],[0,.01,-.81],[0,h*.57,-.88],[0,h,-.68],[0,h+.02,-1.05]],.79)
 tube(boar?iron:wood,.41,[[0,h,-.59],[0,h+.02,-1.1],[0,h-.05,-1.53],[0,h-.19,-1.68]],boar?.95:.38)
 tube(boar?bronze:elf?tar:trim,.23,[[0,h-.08,-1.45],[0,h-.18,-1.83],[0,h-(elf?.23:.54),-1.96]],boar?.8:.06)
 for(const e of sides){
  const x=e*.31
  tube(trim,.102,[[x,-1,-.25],[x,.12,-.8],[x,h*.72,-.84],[x,h,-.68]])
  tube(wood,.113,[[x,h-.32,-.99],[x*.72,h-.45,-1.46],[x*.38,h-.44,-1.85]])
  if(orc||boar){
   tube(bone,boar?.145:.26,[[x,h-.37,-1.35],[x*2,h-.24,-1.71],[x*2.6,h+.08,-1.89],[x*2.72,h+(boar?.42:1.05),-1.76]])
   tube(boar?bronze:bone,.19,[[x,h,-.86],[x*1.83,h+.4,-.52],[x*2,h+.83,.15]])
  }
  if(boar){
   for(let j=0;j<4;j++)m.box('plain',j%2?bronze:iron,e*f*.33,(h-.8+j*.3)*f,-.86*f,.18*f,.31*f,.86*f)
  }else{
   for(let i=0;i<5;i++){
    const a=i*.27-.2,d=1.6-.16*i
    tube(i%2?wood:trim,.172,[[x,a,-.7],[x*1.34,a+.36,-.37],[x*d,a+.44,.08],[x*1.2,a+(elf?1.48:.72),.88-.085*i]])
   }
  }
  // Inlaid eyes and a brow, dark enough to read from the other bank.
  for(const [c,r,o] of [[tar,.174,.38],[trim,.123,.404],[tar,.072,.426]])
   m.tube('oak',c,[[e*o*f,h*f,-1.12*f],[e*(o+.03)*f,h*f,-1.12*f]],r*f,9)
  tube(trim,.094,[[x,h+.06,-1.47],[x*1.44,h+.19,-1.12],[x*1.21,h+.25,-.45]])
 }
}

function shield(m,id,r,body,edge){
 const n=id==='dwarf'?8:12
 const at=(i,a,z)=>{
  const u=tau*i/n,v=sin(u),d=id==='elf'?1-.54*abs(v):id==='orc'?1+.38*v:1
  return [r*a*d*cos(u),r*a*v*(id==='elf'?1.28:1),z]
 }
 for(let i=0;i<n;i++){
  m.face('oak',edge,at(i,1,0),at(i+1,1,0),at(i+1,.86,.02),at(i,.86,.02))
  m.face('oak',i<n/2?body:i<3*n/4?edge:id==='elf'?0x41765e:tar,at(i,.86,.02),at(i+1,.86,.02),[0,0,.07])
  m.face('plain',i%2?iron:bronze,at(i,.24,.061),at(i+1,.24,.061),[0,0,.14])
  m.face('oak',tar,at(i,1,-.08),at(i+1,1,-.08),at(i+1,1,0),at(i,1,0))
 }
}

// Hang shields on the outside, leaving the plank, guns and paddle boxes
// free. The fighting castles are built out on knees above the existing decks.
export function rails(b,s,k,fine){
 const {half,width,sheer,wall,gang}=k,id=s.fit.paint,[,paint,trim]=liveries[id]
 const war=k.kind==='war',long=s.hull==='schooner'||s.hull==='heron'||s.hull==='frigate'
 const guns=Array.from({length:k.guns},(_,i)=>gunAt(k.h,i))
 const r=min(.452,k.B*.079),step=r*(s.hull==='scow'?2.03:long?2.1:war?2.65:3.26)
 const sideAt=(side,t,y,over)=>[side*(width(t)+over),sheer(t)+wall(t)+y,t*half]
 for(const e of sides){
  for(let i=0;i<half*.72/step;i++)for(const sign of sides){
   const z=(i+.5)*step*sign,t=z/half
   if(t>.6||abs(z-gang)<.84+r||guns.some(u=>abs(u-z)<r+.34)||k.guard&&abs(z-k.house.at*k.L)<k.guard*2.3)continue
   const a=Math.atan((width(t+.01)-width(t-.01))/(half*.02)),m=b.at(...sideAt(e,t,-r*.74,.075),e*(PI/2+a))
   const stolen=pirate(s)&&i%3===1
   if(s.hunt==='queen'||s.hunt==='warden'||s.pale||s.hunt==='tongs'||s.hunt==='assize'||s.hunt==='gold'||s.hunt==='raid'||s.hunt==='bellows'||s.hunt==='needle'||s.hunt==='toll'){
    if(i%3!==1&&t<.51)continue
    crowShield(m,r,i+e*sign)
   }else shield(m,stolen?'dwarf':id,r,stolen?0x286264:i%2?paint:timber[id]||tar,stolen?bronze:trim)
   m.beam('oak',tar,[0,0,-.045],[0,r*.83,-.147],.054,.043)
  }
  if(s.hull==='frigate'||s.hull==='schooner'){
   for(let i=-8;i<=8;i++){
    const t=i*.083,p=k.skinAt(e,t,.826,.179)
    const q=b.at(...p,e*(PI/2+Math.atan((width(t+.01)-width(t-.01))/(half*.02))))
    // A recessed dark deadlight in a bronze coaming. The rolled lip
    // and the dogs on the plate drop out with the ship's fine rigging.
    const m=fine.at(...p,q.a),n=18
    const rim=(j,r,z)=>[r*cos(tau*j/n),r*sin(tau*j/n),z]
    for(let j=0;j<n;j++){
     q.face('brass',bronze,rim(j,.215,-.038),rim(j+1,.215,-.038),rim(j+1,.169,.04),rim(j,.169,.04),.51)
     q.face('plain',j<9?0x141318:0x36424a,rim(j,.172,.035),rim(j+1,.172,.035),[0,0,.035])
     m.face('oak',tar,rim(j,.172,.045),rim(j+1,.172,.045),rim(j+1,.147,.019),rim(j,.147,.019))
     m.face('oak',tar,rim(j,.215,-.202),rim(j+1,.215,-.202),rim(j+1,.215,-.036),rim(j,.215,-.036))
    }
    for(const v of sides)m.box('oak',0xe5ac63,.181*v,-.026,.023,.048,.052,.044)
   }
  }
  if(!fightingRail(s,k,1))continue
  for(const end of sides){
   const n=end<0?5:6,start=end<0?.714:.683
   const drop=apron(s,end),h=fightingRail(s,k,end)+drop
   const p=(i,y,u=.32)=>sideAt(e,end*(start+(.985-start)*i/n),y-drop,u)
   for(let i=0;i<=n;i++){
    const a=p(i,-.08),c=p(i,h+.035)
    b.beam('oak',tar,p(i,-.81,-.02),a,.158,.14)
    b.beam('oak',i%2?paint:0x673f24,a,c,.155,.19)
    if(!i)continue
    const panel=(low,high,col)=>{
     const corners=[p(i-1,low),p(i-1,high),p(i,high),p(i,low)]
     if(e*end<0)corners.reverse()
     b.face('hull',col,...corners)
     b.face('oak',0x805436,...corners.reverse())
    }
    panel(.02,h*.61,paint)
    if(i%2)panel(h*.61,h+.31,paint)
    for(const [y,w,col] of [[0,.21,tar],[.17,.124,trim],[h-.24,.193,paint],[h,.1,trim]])b.beam('oak',col,p(i-1,y),p(i,y),.15,w)
    if(i%2)b.beam('oak',trim,p(i-1,h+.3),p(i,h+.3),.17,.09)
    b.beam('oak',tar,p(i-1,h*.61),p(i,h*.61),.15,.12)
   }
  }
 }
}

export function lanternCap(b,s,x,y,z,f){
 // Keep the six windows and domed roof of the original ship lantern.
 const [,paint,trim]=liveries[s.fit.paint],m=b.at(x,y,z)
 for(let j=0;j<6;j++){
  const p=m.at(0,0,0,j*PI/3)
  p.beam('plain',iron,[0,.153*f,.15*f],[0,.513*f,.193*f],.026*f)
  p.beam('plain',iron,[0,.513*f,.193*f],[0,.652*f,.089*f],.028*f)
  p.face('glass',0xb6d2c6,[0,.18*f,.142*f],[.123*f,.18*f,.071*f],[.16*f,.49*f,.092*f],[0,.49*f,.184*f])
 }
 for(const [h,a,c] of [[.036,.082,paint],[.15,.161,iron],[.491,.207,iron],[.53,.2,trim]])m.facets('plain',c,0,h*f,0,a*f,.032*f,a*f,6)
}

// Ship ownership, rather than the paint of the hull, decides the colours.
// The Rag Fair, Magpies, merchants and crews sailing for the player keep
// their own canvas. Named hunts have their own loft.
export const naval=s=>s.warrant||s.patrol||s.company===5
export function watchColours(s){
 if(!(s.id<0)||s.hunt||s.raidFit||s.merchant||s.haven||s.escort||s.pale||s.pie!=null||s.fit.paint==='pie')return
 if(naval(s))return watchCloth
 if(s.company>=0&&s.company<5&&Number.isInteger(s.company))return raidingCloth
}

// Broad lengths of stolen sail, with the old patches picked out in
// tarred thread. A pale jackal watches over the crossed boarding knives.
function raidingCloth(g,badge,s){
 const log=['#863927','#891f24','#60242d','#4d2732','#953324'][s.company]
 g.save()
 g.fillStyle=log;g.fillRect(0,0,512,512)
 g.fillStyle='#231e27';g.fill(new Path2D('M0 0H116L0 512ZM512 0H396L512 512Z'))
 g.strokeStyle='#d99d55';g.lineWidth=6;g.stroke(new Path2D('M124 0L8 512M388 0L504 512'))
 g.fillStyle='#b77648';g.fillRect(0,474,512,21)
 g.lineWidth=3;g.setLineDash([7,5])
 for(const [x,y,w,h,c] of [[12,48,62,96,'#8b472b'],[379,342,84,87,'#506157'],[55,398,67,83,'#b77a45'],[304,5,73,72,'#674029']]){
  g.save();g.translate(x,y);g.rotate(.155*sin(x+s.id))
  g.fillStyle=c;g.fillRect(0,0,w,h)
  g.strokeStyle='#e7b871';g.strokeRect(4,4,w-8,h-8);g.restore()
 }
 if(badge){
  g.translate(256,256);g.fillStyle='#ffdc90'
  for(const side of sides){
   g.save();g.scale(side,1)
   g.fill(new Path2D('M-124 148L-136 134 -77 92 -95 71 -82 64 -63 81Q134 -57 132 -96Q149 -23 -41 103L-27 124 -39 132 -60 111Z'))
   g.restore()
  }
  g.fillStyle='#f6d394'
  g.fill(new Path2D('M-107 -174L-36 -109Q0 -120 36 -109L107 -174 89 -69 119 -40 78 -46 12 40H-12L-78 -46 -119 -40 -89 -69Z'))
  g.fillStyle='#271c22'
  g.fill(new Path2D('M-73 -78L-14 -62 -21 -44ZM73 -78L14 -62 21 -44ZM-17 6H17L0 26Z'))
 }
 g.restore()
}

// Dye and patch the same bolts used by the reefing and battle damage passes.
export function stitch(g,s,paint,trim,canvas,badge){
 const id=s.fit.paint,style=s.fit.sail==='yard'?({human:'bands',elf:'chevron',dwarf:'check',orc:'bands'})[id]:s.fit.sail
 g.save()
 g.fillStyle=paint;g.globalAlpha=.89
 if(style==='bands'){
  for(const x of [0,128,320,448])g.fillRect(x,0,64,512)
 }else if(style==='check'){
  for(let i=0;i<8;i++)for(let j=i%2;j<8;j+=2)g.fillRect(i*64,j*64,64,64)
 }else if(style==='chevron'){
  for(let j=-2;j<6;j++){
   const y=j*119
   g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(177,y+13,256,y+140);g.quadraticCurveTo(335,y+13,512,y)
   g.lineTo(512,y+58);g.lineTo(256,y+175);g.lineTo(0,y+58);g.fill()
  }
 }else if(style==='plain'){g.fillStyle='#ebddbb';g.fillRect(0,0,512,512)}
 if(style&&style!=='plain'&&badge&&s.fit.crest!=='plain'){
  g.globalAlpha=.97;g.fillStyle=canvas;g.strokeStyle=trim;g.lineWidth=5
  g.beginPath();g.moveTo(104,-8);g.lineTo(104,255);g.quadraticCurveTo(104,363,256,435)
  g.quadraticCurveTo(408,363,408,255);g.lineTo(408,-8);g.fill();g.stroke()
 }
 if(pirate(s)){
  // Whole corners of stolen cloth, sewn back to front on the fore course.
  if(!badge){g.translate(512,0);g.scale(-1,1)}
  g.setLineDash([7,5]);g.strokeStyle='#372821';g.lineWidth=3
  for(const [x,y,w,h,c] of [[43,63,92,141,'#9e4526'],[353,317,139,109,'#5a6750'],[8,392,95,81,'#c29867'],[326,8,69,72,'#836246']]){
   g.save();g.translate(x+w/2,y+h/2);g.rotate(sin(s.id+x)*.18)
   g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);g.strokeRect(4-w/2,4-h/2,w-8,h-8)
   g.restore()
  }
 }
 g.restore()
}

// Silhouettes above the waterline. Knees, armour and fins are carried
// outside the walking surface, with a gap for the boarding plank.
export function profile(b,s,k){
 const {half:L,H,width,sheer,wall}=k,id=s.hull,[,paint,trim]=liveries[s.fit.paint]
 const rib=(side,t,y,pad=0)=>[side*(width(t)+pad),sheer(t)+y,t*L]
 for(const e of sides){
  if(k.rake||k.sealed){
   // A flared lee fin, swept aft. Its root follows the run of the hull.
   const fin=(a,z,span,height)=>{
    let edge=[],root=[]
    for(let i=0;i<=14;i++){
     const u=i/14,t=a+u*z,fold=sin(u*PI)**.68
     const r=rib(e,t,-.76,.02),tip=[r[0]+e*fold*span,r[1]+fold*height*(.33+u),r[2]+fold*span*1.34]
     if(i){
      const q=[root.at(-1),r,tip,edge.at(-1)]
      b.face('oak',paint,...q);b.face('oak',trim,...q.reverse())
     }
     root.push(r);edge.push(tip)
    }
    b.tube('gilt',trim,edge,.082,7)
   }
   fin(.34,.62,k.sealed?3.4:1.44,k.sealed?6:3.1)
   fin(-.9,.45,k.sealed?2.2:1.74,1.15)
   if(!k.sealed){
    const x=e*(k.B*.5+1.8)
    b.tube('hull',paint,[[x,1.6,-L*1.26],[x,.59,-L*.79],[x,.28,-L*.32],[x,.27,L*.12],[x,.58,L*.58]],t=>.29*sin(PI*t)**.6+.018,10)
    for(const t of [-.65,.12])b.tube('oak',trim,[rib(e,t,-.34),[x-e*.6,.84,t*L],[x,.35,t*L]],.115,9)
   }else{
    for(let j=-9;j<10;j++){
     const t=j*.09
     if(abs(t*L-k.gang)<2)continue
     b.tube('gilt',trim,[rib(e,t,-1.58),rib(e,t+.06,-.36,.2),rib(e,t+.08,.06,.06)],.068,7)
    }
   }
  }
  if(k.twins){
   const m=b.at(0,0,-L)
   m.tube('oak',bone,[[e*1.67,.92,1.2],[e*1.91,.44,-.87],[e*2.02,.9,-2.67],[e*2.14,2.4,-3.8]],u=>.49*(1-u*u)+.02,12)
   // Two timber torsion towers, staggered fore and aft of the mast.
   const [x,,z]=tower(k,e)
   for(const a of sides)for(const d of sides){
    b.tube('oak',tar,[[x+d*.74-e*.65,H-.33,z+a*1.18],[x+d*.58,H+3.32,z+a*.84]],.16,8)
    b.beam('oak',paint,[x+d*.58,H+.34,z+a],[x+d*.58,H+3.31,z-a],.15)
   }
   // Extend the original trestle inboard for the loading party.
   const landing=b.at(x,H+3.42,z,e<0?PI:0)
   for(const j of [-1,1]){
    landing.beam('oak',tar,[-1.96,-.245,j*.84],[1.13,-.245,j*.84],.27,.24)
    landing.beam('oak',tar,[-.55,-1.6,j*.84],[-1.83,-.26,j*.84],.17)
   }
   for(let j=0;j<11;j++){
    const u=-1.48+.293*j
    landing.beam('oak',j%3?0x66462f:0x835937,[-1.99,-.08,u],[1.17,-.08,u],.15,.284)
    for(const v of [-1.8,.99])landing.tube('brass',iron,[[v,-.011,u],[v,.004,u]],.026,7)
   }
   for(const u of [-1.54,1.54]){
    for(const v of [-1.89,1.09])landing.beam('oak',tar,[v,-.16,u],[v,.82,u],.087)
    landing.tube('hemp',0xa67d53,[[-1.89,.81,u],[-.39,.708,u],[1.09,.81,u]],.031,6)
   }
   landing.beam('oak',tar,[1.09,.81,-1.56],[1.09,.81,1.56],.11)
   for(const q of [-.3,.3])landing.beam('oak',tar,[-2.29,-3.38,q],[-1.95,.52,q],.083)
   for(let i=0;i<10;i++){
    const v=-2.244+.031*i,h=-2.99+.327*i
    landing.tube('oak',0x845d3b,[[v,h,-.33],[v,h,.33]],.041,9)
   }
   for(let i=0;i<4;i++)landing.round('plain',0x655950,-1.48,.196,(i-1.5)*.47,.214,.208,.218,10)
   for(const v of [-1.72,-1.24])landing.beam('oak',tar,[v,.067,-1.05],[v,.067,1.05],.084,.127)
  }
  if(k.breaker||k.airship||k.twins){
   for(let j=-12;j<12;j++){
    const t=j/12,n=(j+1)/12,at=(a,u)=>k.skinAt(e,a,u,.094)
    const q=[at(t,.57),at(n,.57),at(n,.99),at(t,.99)]
    b.face('plain',k.twins?0x1a1514:j%2?0x46535a:0x323e43,...q);b.face('plain',iron,...q.reverse())
    b.beam('plain',iron,at(t,.57),at(t,1),.09,.07)
    for(let i=0;i<5;i++)b.round('plain',bronze,...at(t,.61+i*.09),.078,.061,.061,6)
   }
  }
  if(k.breaker){
   const cut=(j,d)=>[e*(.12+j*.024),.04+j*.55,-L-.78-j*.37-d]
   for(let j=0;j<7;j++){
    const q=[cut(j,0),cut(j+1,0),cut(j+.83,1.32)]
    b.face('plain',0x899597,...q);b.face('plain',iron,...q.reverse())
    b.tube('plain',iron,[cut(j,0),cut(j+1,0)],.32,8)
    b.beam('plain',iron,cut(j,0),[e*.41,.04+j*.53,-L+.26],.37,.43)
   }
  }
  if(id==='longbarge'||id==='crown'){
   for(const side of sides){
    let last
    for(let i=0;i<=12;i++){
     const t=side*(.68+i*.0265),base=rib(e,t,wall(t)-.28,.16)
     const top=[base[0]+e*.52,base[1]+galleryRise(id,t),base[2]]
     if(last){
      const q=[last.base,base,top,last.top]
      b.face('hull',paint,...q);b.face('oak',tar,...q.reverse())
      b.beam('gilt',trim,last.top,top,.15,.18)
      if(side>0){
       const pane=(p,h)=>[p[0]+e*(.07-h*.14),p[1]+h,p[2]]
       const q=[pane(top,-1.25),pane(last.top,-1.25),pane(last.top,-.32),pane(top,-.32)]
       b.face('glass',0xffd98a,...q);b.face('glass',0xffd98a,...q.reverse())
      }
     }
     b.beam('oak',trim,base,top,.12,.12);last={top,base}
    }
   }
   if(id==='longbarge'){
    const z=e*4,x=e*(width(z/L)+.13),a=[x,H+.24,z],p=[x,H+10,z],c=[x+e*2,H+8,z+5]
    b.tube('oak',tar,[a,p],.21,10);b.tube('oak',trim,[a,c],.16,10)
    b.cord([p,c,[c[0],H+3,c[2]]],.081,tar,6)
    b.put('block',c[0],H+3,c[2],0,2)
   }
  }
 }
}

// Blue tops and ivory courses, with the crown on the stock of the anchor.
function watchCloth(g,badge){
 g.save()
 g.fillStyle='#173354';g.fillRect(0,0,512,512)
 g.fillStyle='#f4d99f';g.fill(new Path2D('M56 0H456V330Q402 438 256 465Q110 438 56 330Z'))
 g.strokeStyle='#c5974f';g.lineWidth=9
 g.stroke(new Path2D('M34 0V338Q98 457 256 489Q414 457 478 338V0'))
 for(const x of [7,494])g.fillRect(x,0,11,512)
 if(badge){
  g.fillStyle='#162d4b';g.translate(256,255)
  g.fill(new Path2D('M-82 -184L-37 -142 0 -201 37 -142 82 -184 59 -112H-59ZM-59 -104H59V-90H-59Z'))
  g.beginPath();g.arc(0,-43,30,0,tau);g.strokeStyle='#162d4b';g.lineWidth=15;g.stroke()
  g.fill(new Path2D('M-14 -20H14V4H105V28H14V111Q56 110 95 66L72 61 140 24 135 101 119 83Q86 135 20 147L0 166 -20 147Q-86 135 -119 83L-135 101 -140 24 -72 61 -95 66Q-56 110 -14 111V28H-105V4H-14Z'))
 }
 g.restore()
}
