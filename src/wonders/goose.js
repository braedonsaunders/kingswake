import {sides,tau,brass,iron} from '../portsMason.js'

const {sin,cos,PI,max,min}=Math,white=0xf2e8cd,red=0xa83220,ink=0x242224
export function oval(m,c,x,y,z,w,h,d){
 const point=(i,j)=>{
  const a=tau*i/12,b=(j-3)*PI/6
  return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]
 }
 for(let i=0;i<12;i++)for(let j=0;j<6;j++)m.face('plain',c,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
}
function body(b){
 oval(b,0x927359,0,.36,0,.245,.22,.474)
 oval(b,white,0,.29,-.16,.214,.156,.37)
 for(const f of sides){
  oval(b,0x503e32,f*.184,.414,-.113,.097,.17,.42)
  for(let i=0;i<4;i++)oval(b,0x715a43,f*(.24-.005*i),.34+.044*i,-.194,.058,.045,.28-.028*i)
 }
}
function head(b){
 b.tube('plain',ink,[[0,0,0],[0,.2,.078],[0,.37,.048],[0,.5,.07]],.085,10)
 oval(b,ink,0,.52,.094,.119,.12,.146)
 for(const f of sides){
  oval(b,white,f*.087,.48,.1,.034,.058,.108)
  oval(b,0xcaa875,f*.103,.559,.15,.014,.024,.025)
  oval(b,ink,f*.115,.558,.15,.009,.018,.018)
 }
 oval(b,ink,0,.52,.298,.076,.042,.135)
}
function pole(b){
 b.box('plain',white,2.7,-.073,0,6.7,.146,.14)
 for(let i=0;i<10;i++)b.box('plain',red,i*.62,-.077,0,.31,.154,.152)
 b.box('plain',iron,-.58,-.22,0,.43,.44,.27)
}
export function goose(m,far,kit){
 for(const x of [-3,3]){
  m.box('plain',0x235549,x,-.6,0,.25,1.84,.26)
  m.box('plain',white,x,1.24,0,.31,.08,.32)
  m.round('plain',brass,x,1.32,0,.16,.18,.02)
 }
 if(far)return pole(m.at(-3,1,.21))
 const gate=kit.moving(pole,...m.point(-3,1,.21),m.a)
 gate.rotation.order='YXZ'
 const hen=kit.moving(body),neck=kit.moving(head,0,.43,.28)
 const jaw=kit.moving(b=>oval(b,ink,0,0,.102,.068,.019,.118),0,.482,.193)
 neck.add(jaw);hen.add(neck)
 const legs=sides.map(f=>kit.moving(b=>{
  b.box('plain',ink,0,-.2,0,.042,.23,.04)
  oval(b,ink,0,-.2,.06,.071,.022,.115)
 },f*.095,.2,0))
 hen.add(...legs)
 const ease=t=>{const u=min(1,max(0,t));return u*u*(3-2*u)}
 kit.turn=({g,state})=>{
  const t=g.w.time,paid=t-(state.state[kit.site.id+'.bar']??-100)
  const u=ease((paid-.6)/2),v=ease((paid-13)/2),step=sin((u+v)*PI*6)
  gate.rotation.z=1.42*ease((paid-.3)/1.6)*ease((15-paid)/2)
  const waiting=[g.p,...(g.players||[])].some(pl=>pl?.pair?.s===kit.site.id&&pl.pair.u>t)
  const clock=t%21,sit=waiting?0:ease(clock-7)*ease(15-clock)*ease(paid-15)
  const hiss=!waiting&&clock>2&&clock<3&&paid>=15
  const [x,,z]=m.point(-2*(u-v),0,1)
  hen.position.set(x,kit.ground(x,z)-.14*sit+.022*Math.abs(step),z)
  const scan=waiting?.52*sin(t*2.2):0
  hen.rotation.y=m.a+PI/2*(ease(paid-12)*ease(16-paid)-ease(paid*2)*ease(3.4-paid))+scan
  for(const [i,l] of legs.entries()){
   l.position.z=sides[i]*step*.12
   l.position.y=.2+.14*sit+max(0,sides[i]*cos((u+v)*PI*6))*.08*Math.abs(step)
  }
  const nod=paid>=0&&paid<2.2?-.35*sin(PI*min(1,paid/.8)):0
  neck.rotation.x=.11+.07*sin(t*2)+.48*sit+(waiting?.28:1.08*ease((clock-1.6)*2)*ease((3.6-clock)*2))+nod
  neck.rotation.y=waiting?.4*sin(t*3):0
  jaw.rotation.x=hiss?.38:0
 }
}
