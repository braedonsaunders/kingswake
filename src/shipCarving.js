import {liveries,gunAt} from '../shared/navy.js'
import {sides,iron,tau} from './portsMason.js'

const {sin,cos,abs,min,PI}=Math
const bone=0xf2dfb4,tar=0x261c19,bronze=0xc38944
const timber={elf:0xebd29f,dwarf:0x45372c,orc:0x8b4025,human:0xa56231}
const pirate=s=>s.raidFit||s.id<0&&s.company!=null&&!s.merchant&&s.hunt!=='gold'&&s.hunt!=='warden'

// Carry the stem up through the animal's breast. The jaw has to stand
// clear of the bow weapon even when the ship is wearing another yard's prow.
export function carving(b,s,k,rise){
 const id=s.fit.prow==='yard'?s.fit.paint:s.fit.prow
 const orc=id==='orc',elf=id==='elf',boar=id==='dwarf'
 const wood=timber[id]||timber.human,[,paint,trim]=liveries[id]
 const f=Math.sqrt(k.L/20)*(k.steam?.86:1),h=elf?2.42:boar?1.06:1.64
 const m=b.at(0,rise,-k.half)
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
export function rails(b,s,k){
 const {half,width,sheer,wall,gang}=k,id=s.fit.paint,[,paint,trim]=liveries[id]
 const war=k.kind==='war',long=s.hull==='schooner'||s.hull==='heron'||s.hull==='frigate'
 const guns=Array.from({length:k.guns},(_,i)=>gunAt(k.h,i))
 const r=min(.452,k.B*.079),step=r*(long?2.1:war?2.65:3.26)
 const sideAt=(side,t,y,over)=>[side*(width(t)+over),sheer(t)+wall(t)+y,t*half]
 for(const e of sides){
  for(let i=0;i<half*.72/step;i++)for(const sign of sides){
   const z=(i+.5)*step*sign,t=z/half
   if(abs(z-gang)<.84+r||guns.some(u=>abs(u-z)<r+.34)||k.guard&&abs(z-k.house.at*k.L)<k.guard*2.3)continue
   const a=Math.atan((width(t+.01)-width(t-.01))/(half*.02)),m=b.at(...sideAt(e,t,-r*.74,.075),e*(PI/2+a))
   const stolen=pirate(s)&&i%3===1
   shield(m,stolen?'dwarf':id,r,stolen?0x286264:i%2?paint:timber[id]||tar,stolen?bronze:trim)
   m.beam('oak',tar,[0,0,-.045],[0,r*.83,-.147],.054,.043)
  }
  if(s.hull==='frigate'||s.hull==='schooner'){
   for(let i=-8;i<=8;i++){
    const t=i*.083,p=k.skinAt(e,t,.826,.106)
    const q=b.at(...p,e*(PI/2+Math.atan((width(t+.01)-width(t-.01))/(half*.02))))
    const rim=(j,r)=>[r*cos(tau*j/8),r*sin(tau*j/8),.045]
    for(let j=0;j<8;j++){
     q.face('oak',bronze,rim(j,.224),rim(j+1,.224),rim(j+1,.17),rim(j,.17))
     q.face('plain',0x120e0c,rim(j,.17),rim(j+1,.17),[0,0,.033])
    }
   }
  }
  if(!war)continue
  for(const end of sides){
   const n=end<0?5:6,start=end<0?.714:.683
   const h=(s.hull==='frigate'?.63:s.hull==='crown'?1.57:1.12)*(end<0?.87:1)
   const p=(i,y,u=.32)=>sideAt(e,end*(start+(.985-start)*i/n),y,u)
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
 const id=s.fit.paint,[,paint,trim]=liveries[id],m=b.at(x,y+.55*f,z)
 const n=id==='dwarf'?4:id==='orc'?5:8,h=id==='elf'?.52:.31
 m.round('oak',trim,0,-.56*f,0,.22*f,.1*f,.274*f,n)
 m.round('oak',trim,0,0,0,.34*f,.06*f,.34*f,n)
 m.round('oak',paint,0,.055*f,0,.32*f,h*f,.06*f,n)
 m.round('plain',bronze,0,(h+.05)*f,0,.064*f,.092*f,.026*f,n)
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
