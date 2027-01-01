import {flag} from './portsStreet.js'
import {drum} from './peoples/orcTimber.js'
import {sides,tau,iron,granite,soot,oak,honey,brass,gilt,lime} from './portsMason.js'
import {band,moulding,lathe,slab,scale,norm} from './timbers.js'
import {wrought,worn} from './portsIronwork.js'
import {openBoat,oar} from './boatwright.js'
import {turns,sweep} from './cordage.js'
import {has} from './props.js'

// The desks where a town hears petitions, each carrying the tools of its
// trade, and the bells that hang over the squares.
const {sin,cos,PI,floor,abs}=Math
const walnut=0x5b3a26,pale=0xc9b48f,bronze=0xb98a3e

// A bell cast to a true profile, mouth at y, with its clapper and headstock.
export function bell(b,x,y,z,r,{stock=true,metal=bronze}={}){
 const n=r>1?28:20
 lathe(b,'brass',metal,x,y,z,[[1,0],[1.01,.035],[.955,.11],[.87,.2],[.775,.36],[.7,.6],[.655,.84],[.63,1.02],[.57,1.15],[.44,1.235],[.2,1.28],[.0001,1.29]].map(([a,h])=>[a*r,h*r]),n)
 for(const [a,h,k]of[[.945,.135,.022],[.8,.33,.014],[.668,.8,.014],[.652,.9,.02],[.64,1,.014]])
  lathe(b,'brass',gilt,x,y,z,[[a*r,(h-k)*r],[(a+k*.8)*r,h*r],[a*r-.001,(h+k)*r]],n)
 // The dark throat, seen from the street below.
 lathe(b,'brass',0x4a3a22,x,y,z,[[.0001,1.2],[.5,1.12],[.62,.7],[.74,.3],[.93,.0]].reverse().map(([a,h])=>[a*r,h*r]),n,.6)
 b.tube('brass',wrought,[[x,y+1.1*r,z],[x,y+.5*r,z],[x,y+.06*r,z]],.045*r,7)
 lathe(b,'brass',wrought,x,y-.12*r,z,[[.0001,0],[.09,.03],[.13,.12],[.12,.2],[.05,.27],[.0001,.28]].map(([a,h])=>[a*r,h*r]),10)
 if(!stock)return
 for(const f of sides){
  b.tube('brass',metal,Array.from({length:7},(_,i)=>{const a=i/6*PI;return [x+f*(.06+.11*sin(a))*r,y+(1.26+.23*i/6)*r,z]}),.035*r,6)
  b.tube('brass',wrought,[[x+f*.3*r,y+1.46*r,z+.2*r],[x+f*.3*r,y+1.86*r,z+.2*r]],.026*r,5)
 }
 moulding(b,'oak',soot,[[x-.92*r,y+1.6*r,z],[x-.4*r,y+1.68*r,z],[x+.4*r,y+1.68*r,z],[x+.92*r,y+1.6*r,z]],[0,0,1],[[-.17,-.17],[.17,-.17],[.2,-.13],[.2,.13],[.17,.17],[-.17,.17],[-.2,.13],[-.2,-.13]].map(([u,v])=>[u*r,v*r]))
}

const post=[[-.09,-.105],[.09,-.105],[.105,-.09],[.105,.09],[.09,.105],[-.09,.105],[-.105,.09],[-.105,-.09]]
// The booth: chamfered posts on stone feet, knees, and a carved head beam.
export function booth(b,l){
 for(const f of sides){
  const x=2.08*f
  lathe(b,'stone',granite,x,0,0,[[.27,0],[.27,.3],[.23,.36],[.17,.4]],4)
  moulding(b,'oak',oak,[[x,.36,0],[x,1.7,0],[x,3,0]],[1,0,0],post,{up:[0,0,1]})
  for(const y of [.62,2.02])lathe(b,'oak',walnut,x,y,0,[[.148,0],[.165,.025],[.165,.07],[.148,.095]],4)
  moulding(b,'oak',honey,[[x-f*.05,2.12,0],[x-f*.16,2.52,0],[x-f*.42,2.82,0],[x-f*.86,3.0,0]],[0,0,1],scale(post,.62),{up:[-f,1,0]})
  // The end of the beam is cut to a scroll with a gilt eye.
  for(const k of sides)b.tube('brass',gilt,Array.from({length:15},(_,i)=>{const t=i/14,a=t*PI*3,q=.085*(1-t*.75);return [f*2.26+q*cos(a)*f,3.1+q*sin(a),k*.142]}),.011,5)
 }
 moulding(b,'oak',honey,[[-2.38,3.1,0],[2.38,3.1,0]],[0,0,1],[[-.13,-.12],[.13,-.12],[.13,-.05],[.155,-.03],[.155,.05],[.19,.08],[.19,.13],[-.19,.13],[-.19,.08],[-.155,.05],[-.155,-.03],[-.13,-.05]])
 for(const k of sides)for(let i=-5;i<=5;i++){
  // Pierced quatrefoils along the beam in the town's colours.
  const m=b.at(i*.36,3.085,k*.13,k<0?PI:0)
  for(let j=0;j<4;j++){const a=j*PI/2+PI/4;m.face('oak',i%2?l.dye:l.trim,[0,0,.004],[.052*cos(a-.6),.052*sin(a-.6),.004],[.075*cos(a),.075*sin(a),.004],[.052*cos(a+.6),.052*sin(a+.6),.004])}
 }
}
// A raised panel, bevelled into its frame.
export function fielded(m,colour,L,R,B,T,z,q=.075){
 m.face('oak',colour,[L+q,B+q,z+.026],[R-q,B+q,z+.026],[R-q,T-q,z+.026],[L+q,T-q,z+.026])
 for(const [a,c,d,e,s]of[[[L,B],[R,B],[R-q,B+q],[L+q,B+q],.66],[[R,B],[R,T],[R-q,T-q],[R-q,B+q],.84],[[R,T],[L,T],[L+q,T-q],[R-q,T-q],1.1],[[L,T],[L,B],[L+q,B+q],[L+q,T-q],.84]])
  m.face('oak',colour,[...a,z],[...c,z],[...d,z+.026],[...e,z+.026],s)
}
function desk(b,l,{runner=true}={}){
 const top=.94,frame=[[-.03,-.04],[.03,-.04],[.04,-.03],[.04,.03],[.03,.04],[-.03,.04]]
 b.box('oak',walnut,0,.12,0,3.86,.68,.98)
 b.box('oak',soot,0,0,0,3.7,.13,.86)
 for(const k of sides){
  const m=b.at(0,0,0,k<0?PI:0)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.94
   fielded(m,honey,x-.35,x+.35,.24,.7,.492)
  }
  for(let i=0;i<5;i++)moulding(m,'oak',oak,[[(i-2)*.94,.14,.5],[(i-2)*.94,.8,.5]],[0,0,1],scale(frame,1.5),{up:[1,0,0]})
  for(const [y,s]of[[.16,1.7],[.765,1.3]])moulding(m,'oak',oak,[[-1.96,y,.5],[1.96,y,.5]],[0,0,1],scale(frame,s))
 }
 for(const f of sides)for(const [y,s]of[[.16,1.7],[.765,1.3]])moulding(b,'oak',oak,[[f*1.94,y,-.5],[f*1.94,y,.5]],[f,0,0],scale(frame,s))
 // Three thick boards, their edges worn round.
 for(let i=0;i<3;i++)moulding(b,'oak',i===1?0xb98955:honey,[[-2.09,top-.045,(i-1)*.442],[0,top-.049,(i-1)*.442],[2.09,top-.045,(i-1)*.442]],[0,0,1],[[-.216,-.045],[.216,-.045],[.22,-.03],[.22,.03],[.208,.045],[-.208,.045],[-.22,.03],[-.22,-.03]])
 if(!runner)return
 const drop=(x,v)=>{const z=v*1.02,over=Math.max(0,abs(z)-.668);return [x+.008*sin(z*9)*over,top+.006-over*.96,Math.sign(z)*(Math.min(abs(z),.672)+.012*sin(x*17)*over*2)]}
 for(let k=0;k<20;k++)band(b,'canvas',10,(i,e)=>{const x=-.44+.88*i/10,v=(k+e)/10-1,p=drop(x,v),side=abs(v)>.66;return [p,side?[.12*cos(x*17),.12,Math.sign(v)]:[0,1,0],x/2.2,v*.45,i<1||i>8?gilt:l.dye,.9+(side?.1*sin(x*17):0)]})
 for(const k of sides)for(let i=0;i<=24;i++){const p=drop(-.44+.88*i/24,k);b.tube('hemp',gilt,[p,[p[0]+.004,p[1]-.055,p[2]+k*.004]],.0085,4)}
}

// Paper, ink and wax for whoever takes down the hearing.
function writ(b,x,z,a=0){
 const m=b.at(x,.952,z,a),w=.15,h=.21,bow=(u,v)=>[u*w,.004+.02*(u*u)*(v>0?1:.4)+.012*v*v*v*v,v*h]
 for(let k=0;k<6;k++)band(m,'lime',6,(i,e)=>{const u=i/3-1,v=(k+e)/3-1;return [bow(u,v),norm([-.2*u,1,-.1*v]),u,v,0xf3e3bd]})
 for(let j=0;j<8;j++)m.face('plain',0x3d2c1f,...[[-.78,0],[.74-.3*(j%4===3),0],[.74-.3*(j%4===3),.028],[-.78,.028]].map(([u,v])=>{const q=bow(u,.72-j*.17-v);q[1]+=.0025;return q}))
 lathe(m,'plain',0x9c2017,.07,.008,-.16,[[.03,0],[.032,.006],[.021,.009],[.0001,.0085]],10)
}
function quill(b,x,y,z){
 b.tube('plain',0xe9dfc8,[[x,y,z],[x+.03,y+.09,z+.01],[x+.085,y+.2,z+.03]],t=>.0035*(1-.6*t),5)
 for(const f of sides)band(b,'canvas',7,(i,e)=>{const t=.25+.75*i/7,p=[x+.085*t*t+.02*t,y+.21*t,z+.03*t];return [[p[0]+f*e*.02*sin(t*PI*.95+.1),p[1]-e*.018,p[2]+e*f*.006],[-.3*f,.2,1],t,e*.1,0xf4ecd9]})
}
function office(b){
 writ(b,-.12,.3,.12);writ(b,.19,.24,-.3)
 lathe(b,'plain',0x2b2f36,.42,.945,.3,[[.05,0],[.052,.02],[.04,.045],[.022,.055],[.025,.068],[.014,.068]],12)
 quill(b,.42,1.0,.3)
 if(has('scrolls'))b.put('scrolls',-.36,.95,-.24,2.6,.8)
}

export function balance(b){
 lathe(b,'brass',brass,0,.94,-.05,[[.3,0],[.3,.03],[.26,.05],[.12,.1],[.07,.17],[.055,.3],[.085,.34],[.085,.37],[.05,.42],[.036,.9],[.034,1.35],[.06,1.38],[.06,1.42],[.03,1.46],[.05,1.52],[.03,1.6],[.0001,1.63]],18)
 b.tube('brass',gilt,Array.from({length:17},(_,i)=>{const t=i/8-1;return [t*1.34,2.36+.075*(1-t*t)-.035*t+(abs(t)>.92?.02:0),-.05]}),t=>.017+.021*sin(t*PI),8)
 for(const f of sides){
  const x=f*1.31,y=2.36-.035*f,p=1.36-.07*f
  b.tube('brass',brass,Array.from({length:9},(_,i)=>{const a=i/8*tau;return [x,y-.035+.035*cos(a),-.05+.035*sin(a)]}),.007,5)
  for(let k=0;k<3;k++){const a=k/3*tau+.5;b.tube('brass',worn,[[x,y-.07,-.05],[x+.36*cos(a),p+.03,-.05+.36*sin(a)]],.0055,4)}
  lathe(b,'brass',brass,x,p-.09,-.05,[[.0001,0],[.16,.01],[.29,.045],[.375,.105],[.39,.115]],20)
  lathe(b,'brass',0xb07f38,x,p-.08,-.05,[[.38,.108],[.29,.045],[.16,.012],[.0001,.004]],20,.7)
 }
 // Stones in one pan, stamped weights in the other and along the desk.
 for(let i=0;i<4;i++)b.put('stone'+(i%2+1),1.31+.13*cos(i*1.8),1.22,-.05+.13*sin(i*1.8),i*2,.5)
 const put=(x,y,z,s)=>lathe(b,'brass',brass,x,y,z,[[.07,0],[.074,.01],[.07,.07],[.05,.085],[.018,.09],[.028,.115],[.0001,.13]].map(q=>q.map(v=>v*s)),12)
 put(-1.38,1.35,-.02,1.3);put(-1.2,1.35,-.12,1)
 for(let i=0;i<6;i++)put(-.7+i*.17+(i>2?.62:0),.945,.42,1.3-i%3*.3)
}
function kiln(b){
 // A brick oven in miniature with its door open and today's pots beside it.
 const c=0xb4603c
 b.box('stone',0x8c4a30,0,.94,-.12,1.5,.1,.86)
 band(b,'brick',14,(i,e)=>{const a=i/14*PI;return [[.68*cos(a)*(1-.0*e),1.04+.72*sin(a),e?.26:-.5],[cos(a),sin(a),0],i*.12,e*.17,c,.8+.2*(i%2)]})
 for(let i=0;i<9;i++){const a0=i/9*PI+.02,a1=(i+1)/9*PI-.02,z=.29,q=(a,r)=>[r*cos(a),1.04+r*sin(a)*1.02,z];b.face('brick',i%2?0xd07a50:0xa9553a,q(a0,.36),q(a0,.7),q(a1,.7),q(a1,.36))}
 band(b,'brick',18,(i,e)=>{const a=i/18*PI,r=e?.7:.36;return [[r*cos(a),1.04+r*sin(a)*1.02,.27],[0,0,1],r*cos(a)/4,r*sin(a)/4,0x9a8a78,.7]})
 for(let i=0;i<9;i++){const a0=i/9*PI,a1=(i+1)/9*PI,q=(a,z)=>[.36*cos(a),1.04+.367*sin(a),z];b.face('brick',0x5a2c1c,q(a1,.29),q(a1,-.3),q(a0,-.3),q(a0,.29),.6)}
 b.face('brick',0x32160f,[-.37,1.04,-.3],[.37,1.04,-.3],[.37,1.42,-.3],[-.37,1.42,-.3],.5)
 lathe(b,'brick',c,.0,1.7,-.25,[[.17,0],[.13,.3],[.16,.33],[.16,.39],[.11,.39]],10)
 if(has('embers'))b.put('embers',0,1.05,.02,1,.62)
 b.fire(0,1.08,-.02,.42,.3,{n:4,depth:.4,sparks:false,halo:2})
 b.effect('smoke',0,2.12,-.25,.4)
 for(const [n,x,z,s]of[['jar',-1.1,.1,1],['vase',-1.45,-.16,1.05],['jug',-1.72,.2,1],['bowl',1.05,.25,1.1],['jar',1.28,-.18,1.15],['pitcher',1.62,.1,1],['bowl',1.05,.25,1.0]])b.put(n,x,.94,z,x*3,s,[0xd98a5c,0xc4734a,0xe0a070][Math.round(abs(x)*7)%3])
 for(let i=0;i<6;i++)b.box('brick',[0xb4603c,0x9c5033,0xc87148][i%3],1.4+(i%2)*.24-.1,.94+floor(i/2)*.075,.42-.01*i,.22,.07,.105)
}
function brine(b){
 // Lead pans of white salt at three stages, and the cones it is sold in.
 for(let i=0;i<3;i++){
  const x=(i-1)*.98-.25
  lathe(b,'brass',0x8b9298,x,.94,.02,[[.33,0],[.41,.12],[.44,.125],[.44,.14],[.4,.14]],24)
  lathe(b,'lime',0xfffdf6,x,.94,.02,[[.4,.1],[.3,.105+.03*i],[.18,.12+.07*i],[.07,.125+.11*i],[.0001,.13+.12*i]],20)
  for(let k=0;k<18;k++){const a=k*2.4,r=.36*Math.sqrt(k/18);lathe(b,'lime',0xffffff,x+r*cos(a),1.035+(.38-r)*.09*i,.02+r*sin(a),[[.024,0],[.02,.018],[.0001,.026]],5)}
 }
 for(let i=0;i<4;i++)lathe(b,'lime',0xfff8ea,1.42+(i%2)*.3,.94,-.28+floor(i/2)*.32,[[.105,0],[.108,.02],[.06,.26],[.03,.33],[.0001,.345]],14)
 b.put('trowel',-1.75,.95,.2,.7,1)
}
function cinders(b){
 for(let i=0;i<3;i++){
  const x=(i-1)*.86
  b.put('bucket',x,.94,-.02,i,1.15)
  if(has('embers'))b.put('embers',x,1.17,-.02,i*2,.34)
 }
 for(const [x,a]of[[-1.55,.3],[1.55,-.4]])b.put('hammer',x,.96,.1,a,1)
 if(has('anvil'))b.put('anvil',1.5,.94,-.25,.4,.42)
}
function log(b){
 // A mast timber half squared, held in two cradles.
 const r=.23,y=1.31
 b.tube('bark',0xffffff,[[-1.92,y,0],[-1,y+.01,0],[0,y,.01]],r,16)
 moulding(b,'oak',pale,[[-.02,y,0],[1,y,0],[1.94,y,0]],[0,0,1],[[-.13,-.19],[.13,-.19],[.19,-.13],[.19,.13],[.13,.19],[-.13,.19],[-.19,.13],[-.19,-.13]])
 for(const [x,f]of[[-1.92,-1]]){
  band(b,'oak',20,(i,e)=>{const a=-f*i/20*tau,k=e?r:0;return [[x,y+k*sin(a),k*cos(a)],[f,0,0],k*cos(a),k*sin(a),e?0xb48a5c:0xe0bd8b]})
  for(const k of [.07,.12,.17])b.tube('plain',0x9a7348,Array.from({length:17},(_,i)=>{const a=i/16*tau;return [x-.001,y+k*sin(a),k*cos(a)]}),.0026,3)
 }
 for(const x of [-1.25,1.2])for(const f of sides){
  slab(b,'oak',walnut,f>0?[[x-.09,.94,.42],[x+.09,.94,.42],[x+.09,1.27,.16],[x-.09,1.27,.16]]:[[x+.09,.94,-.42],[x-.09,.94,-.42],[x-.09,1.27,-.16],[x+.09,1.27,-.16]],.12)
 }
 for(let i=0;i<13;i++){const a=i*2.4,q=.12+.03*i;b.tube('oak',0xe5c591,Array.from({length:7},(_,k)=>{const t=k*.9;return [.5+q*cos(a)*1.5+.022*sin(t),.965+.018*cos(t),.32+q*sin(a)*.25+k*.006]}),.006,4)}
 b.put('axe',.62,.965,.42,1.2,1)
 b.put('saw',-.6,.965,.42,.2,1)
}
function flames(b){
 // Five kept flames under green glass.
 for(let i=-2;i<=2;i++){
  const x=i*.72,y=.94,h=abs(i)===1?.06:abs(i)===2?0:.14
  if(h)lathe(b,'oak',walnut,x,y,0,[[.2,0],[.2,h-.02],[.17,h]],16)
  lathe(b,'brass',brass,x,y+h,0,[[.17,0],[.175,.02],[.1,.05],[.06,.1],[.075,.16],[.13,.2],[.14,.22]],16)
  lathe(b,'lit',0x5fdf9c,x,y+h,0,[[.1,.22],[.145,.33],[.15,.42],[.1,.6],[.075,.72],[.082,.75]],16)
  lathe(b,'brass',brass,x,y+h,0,[[.084,.745],[.09,.76],[.11,.77],[.05,.83],[.02,.85],[.0001,.86]],16)
  for(let k=0;k<4;k++){const a=k*PI/2+.4;b.tube('brass',gilt,[[.145,.2],[.158,.34],[.16,.44],[.112,.6],[.088,.75]].map(([r,v])=>[x+r*cos(a),y+h+v,r*sin(a)]),.006,4)}
  b.effect('halo',x,y+h+.45,0,1)
 }
}
export function ironPike(b,x,dye,base=.94){
 b.tube('oak',honey,[[x,base,-.38],[x,1.8,-.38],[x,2.66,-.38]],.019,8)
 lathe(b,'brass',worn,x,2.6,-.38,[[.02,0],[.026,.02],[.022,.1],[.016,.14]],8)
 for(const f of sides){
  const q=[[x,2.72,-.38+f*.007],[x+.05,2.79,-.38],[x,3.0,-.38]],p=[[x,2.72,-.38+f*.007],[x-.05,2.79,-.38],[x,3.0,-.38]]
  f>0?(b.face('brass',0xb9c3cc,...q),b.face('brass',0x8d97a0,p[2],p[1],p[0])):(b.face('brass',0xb9c3cc,q[2],q[1],q[0]),b.face('brass',0x8d97a0,...p))
 }
 b.cord(turns(x,2.52,-.38,.021,.006,5),.006,dye,4)
}
function arms(b,l){
 // Shields hung along the desk, pikes racked behind them.
 for(const y of [1.35,2.3])moulding(b,'oak',walnut,[[-1.95,y,-.3],[1.95,y,-.3]],[0,0,1],[[-.05,-.045],[.05,-.045],[.06,0],[.05,.045],[-.05,.045]])
 for(let i=0;i<7;i++)ironPike(b,(i-3)*.56,l.dye)
 for(let i=0;i<3;i++)b.put('shield',(i-1)*1.16,1.14,-.17,0,1)
 b.put('sword',-.9,.965,.28,1.7,1);b.put('sabre',.95,.965,.3,-1.5,1);if(has('helmet'))for(const f of sides)b.put('helmet',f*1.62,.94,.12,-f*.4,1)
}
function punt(b,l){
 openBoat(b.at(0,.98,0,PI/2),{L:3.5,B:.92,D:.12,F:.24,rise:.3,strakes:5,paint:walnut,trim:l.dye,ribs:.3,bench:[]})
 const cloth=(u,v)=>[u*1.12+.0,1.24+.05*cos(v*1.4)-.03*sin(u*5+v*2)*.4-.1*Math.max(0,abs(v)-.55),v*.44]
 for(let k=0;k<8;k++)band(b,'canvas',20,(i,e)=>{const u=i/10-1,v=(k+e)/4-1;return [cloth(u,v),norm([.06*cos(u*5+v*2),1,.25*v]),u*.6,v*.25,k===0||k===7?l.dye:lime,.94]})
 for(let i=0;i<7;i++){const x=-.75+i*.25;b.put(i%2?'loaf':'apple',x,1.29,.08*sin(i*2),i*1.7,i%2?.55:1.1)}
 oar(b,[-1.6,1.0,.52],[.6,.99,.55],{flat:[0,1,0]})
}
function tapers(b,l,id){
 const tallow=[0xf4ead0,0xeadbb2]
 if(has('candelabra'))for(const f of sides){b.put('candelabra',f*1.55,.94,-.12,f*.4,id==='crown'?1:.92)}
 for(let i=0;i<9;i++){
  const x=(i-4)*.235,z=-.2-.09*cos(i*1.7),h=.12+.17*abs(sin(i*2.3))+.05*(4-abs(i-4)),r=.026+.008*(i%3)
  if(i%3===1&&has('candlestick')){b.put('candlestick',x,.94,z,i,1.05);continue}
  lathe(b,'brass',brass,x,.94,z,[[.066,0],[.072,.008],[.05,.011],[.05,.016]],12)
  lathe(b,'plain',tallow[i%2],x,.95,z,[[r*1.5,0],[r*1.15,.018],[r,.04],[r*.97,h-.02],[r*.9,h],[r*.5,h-.006],[.0001,h-.008]],11)
  for(let k=0;k<3;k++){const a=i+k*2.2,d=h*(.35+.2*k);b.tube('plain',tallow[i%2],[[x+r*cos(a),.95+h-.004,z+r*sin(a)],[x+r*1.08*cos(a),.95+h-d*.5,z+r*1.08*sin(a)],[x+r*1.05*cos(a),.95+h-d,z+r*1.05*sin(a)]],t=>.004+.003*t,5)}
  b.tube('plain',0x21170f,[[x,.94+h,z],[x+.003,.965+h,z]],.002,3)
  b.effect('wick',x,.975+h,z,.028,.06)
 }
 b.effect('halo',0,1.4,-.2,1.1)
 if(id==='crown')for(let i=0;i<5;i++)b.put(i%2?'goblet':'chalice',(i-2)*.36+(i>1?.02:0),.95,.02+.05*(i%2),i,1)
}
function ringer(b){
 b.tube('brass',wrought,[[0,2.98,0],[0,2.72,0]],.03,8)
 bell(b,0,1.47,0,.63)
 b.cord([[.0,1.42,.02],[.03,1.2,.12],[.08,1.02,.3],[.05,.96,.42],[-.05,.955,.5]],.012)
 // Hand bells in a row, small to large, for the voices of the wards.
 for(const [i,x]of[-1.62,-1.24,-.9,.9,1.24,1.62].entries())lathe(b,'brass',i%2?0x9fb0b3:bronze,x,.94,.2,[[.1,0],[.096,.012],[.07,.06],[.06,.11],[.036,.135],[.012,.14],[.012,.165],[.02,.18],[.0001,.195]].map(q=>q.map(v=>v*(.95+.1*abs(i-2.5)))),14)
}

// Nine oars stood up for nine boats. Those that came home are turned blade up.
export function memorial(b){
 for(const y of [1.02,1.9])moulding(b,'oak',walnut,[[-1.98,y,-.02],[1.98,y,-.02]],[0,0,1],[[-.07,-.05],[.06,-.05],[.075,-.03],[.075,.03],[.06,.05],[-.07,.05]])
 for(let i=-4;i<=4;i++){
  const x=i*.42,h=2.5+cos(i*.44)*.3
  oar(b,[x,h,.075],[x,.16,.075],{flat:[0,0,1],r:.027,wide:.092})
  for(const y of [1.02,1.9])b.cord(turns(x,y,.075,.03,.007,3),.007,0xd8c39a,4)
  // The boat's name, cut on a brass plate.
  b.box('brass',brass,x,.985,.085,.2,.07,.012)
  for(let k=0;k<4;k++)b.box('plain',soot,x-.06+k*.04,1.005,.093,.022,.026,.001)
 }
}

export function services(b,id,l){
 if(id==='west')return
 desk(b,l,{runner:!['oak','pine','kiln','salt','ash','veil','tarn','drift'].includes(id)})
 if(id==='cairn')return balance(b),office(b)
 if(id==='bell')return ringer(b)
 if(id==='oak'||id==='pine')return log(b)
 if(id==='kiln')return kiln(b)
 if(id==='salt')return brine(b)
 if(id==='ash')return cinders(b)
 if(id==='lamp')return flames(b),office(b)
 if(id==='rook'||id==='thorn'||id==='elm')return arms(b,l),office(b)
 if(id==='veil'||id==='tarn'||id==='drift')return punt(b,l)
 tapers(b,l,id);office(b)
}

// Boats waiting on the ways. The lantern is hung on an old oar.
function tender(b,l,k,i){
 if(!k){
  for(const z of [-.86,.86]){
   b.box('oak',soot,0,-.3,z,1.76,.77,.29)
   for(const f of sides)b.beam('oak',oak,[f*.74,.28,z],[f*.44,.92,z],.16)
  }
  oar(b,[0,1.23,1.44],[.4,4.84,1.6])
  return
 }
 // At the quay the boats are close enough to see the laps inside the hull.
 const m=b.at(0,.85,0)
 const hull=openBoat(m,{L:3.33,B:1.52,paint:i?l.dye:l.trim,trim:lime,
  bench:[[-.53,.36],[.02,.36],[.52,.36]],rowing:[-.18,.34]})
 // One has her awning up. The other shows the thwarts and their knees.
 if(i){
  const arch=(t,u)=>{
   const a=u*PI
   return [hull.within(t,.5,-.02)*cos(a),hull.sheer(t)+.62*sin(a),t*hull.half]
  }
  for(const t of [-.62,-.34,-.06,.22])m.tube('oak',oak,Array.from({length:15},(_,j)=>arch(t,j/14)),.018,7)
  for(let j=0;j<12;j++)band(m,'canvas',14,(n,e)=>{
   const t=-.62+.07*(j+e),u=n/14,q=arch(t,u)
   q[1]+=.019-.044*abs(sin((j+e)*PI/4))*sin(PI*u)
   return [q,[cos(PI*u),sin(PI*u),0],t,u,n<2||n>12?lime:l.dye]
  })
  for(const f of sides)for(let j=0;j<7;j++){
   const t=-.62+j*.14,a=arch(t,f>0?0:1),q=hull.at(f,t,1,.037)
   m.cord([a,[q[0],q[1]-.09,q[2]]],.008,lime,4)
  }
 }
 b.lamp(.37,4.26,1.6,1.32)
}

// Season the smaller cuts on open bearers. The pale ends face the water.
function timber(b,l,k,i){
 const tiers=[2,4,3][i],high=tiers*1.74
 if(!k)for(const f of sides){
  const z=1.63*f
  for(const g of sides)b.facets('oak',oak,g*1.13,-.61,z,.175,high+1.37,.124,7)
  for(let j=0;j<tiers;j++)b.box('oak',soot,0,j*1.74-(j?0:.61),z,2.66,j?.19:.8,.38)
  for(const g of sides)b.beam('oak',honey,[g*1.1,high-1.51,z],[0,high+.51,z],.22)
 }
 for(let j=0;j<tiers;j++)for(let n=0;n<5;n++){
  const x=(n<3?n-1:n-3.5)*.67,y=.53+j*1.74+(n<3?0:.6),z=2.44+.22*sin(i+n*7+j*4)
  if(!k){
   b.tube('bark',n%2?0x836044:0x674936,[[x,y,-2.37],[x,y,z]],.338,9)
   for(const f of sides)for(let a=0;a<9;a++){
    const end=t=>[x+f*.315*cos(t*tau/9),y+.315*sin(t*tau/9),f>0?z:-2.37]
    b.face('oak',j%2?0xe1ab6b:0xd8a769,[x,y,f>0?z:-2.37],end(a),end(a+1))
   }
  }else{
   b.tube('oak',oak,[[x-.02,y+.05,z+.01],[x+.07,y+.12,z+.01],[x+.11,y+.29,z+.01]],.012,4)
  }
 }
 if(k)for(const f of sides){
  for(let j=0;j<tiers;j++)b.beam('oak',honey,[f*1.24,j*1.74,-1.72],[f*1.24,(j+1)*1.74,1.72],.14)
  b.lamp(f*1.08,high+.24,1.94,1.53)
 }
}

// The outer racks foot two pairs of sheers. Rake the heads over the quay
// to lift whole mast pines clear of the tree crowns and the house fronts.
function mastTree(b,p,k){
 const racks=[0,2]
 const stations=racks.map((j,i)=>[i?7.4:-7.4,p.levels[j]-b.y+(i?21:15),6])
 const along=t=>stations[0].map((v,j)=>v+t*(stations[1][j]-v))
 for(const [i,j] of racks.entries()){
  const [x,y,z]=stations[i],foot=p.levels[j]-b.y,h=y+3.67
  const [u,v]=p.stands[j]
  for(const f of sides){
   const a=[u+f*1.12,foot-.25,v+f*1.63],c=[x-f*.39,h,z-f*.28]
   if(!k){
    b.tube('oak',honey,[a,c],t=>.39-.16*t,8)
    b.tube('oak',0x996837,[[x,h,z],[x,y,z+f*.89],[x,y-.86,z]],.108,6)
    b.tube('oak',soot,[[x,h,z],[u-f*1.1,foot+.83,v+f*1.61]],.067,5)
   }else{
    const [gx,gz]=p.stands[1]
    b.cord([[x,h,z],[gx+1.11*f,p.levels[1]-b.y+6.52,gz-1.63]],.063,0x926646,5)
   }
  }
  if(!k){
   b.beam('oak',soot,[x-.93,h,z],[x+.93,h,z],.58,1.16)
   b.facets('fire',0x9db77a,x,h+.29,z,.62,1.23,.41,6)
   b.facets('oak',oak,x,h+1.52,z,.84,.97,.04,6)
  }else{
   b.effect('glow',x,h+.91,z,6.2)
   b.facets('oak',soot,x,h-.97,z,.34,.87,.32,8)
   for(let a=0;a<6;a++){
    const m=b.at(x,h,z,a*tau/6)
    m.beam('oak',soot,[0,.28,.62],[0,1.54,.41],.11)
   }
   for(let n=0;n<4;n++)b.tube('hemp',honey,[along(i-.044+n*.022),along(i-.033+n*.022)],.826-i*.15,12)
  }
 }
 const log=[along(-.34),along(1.34)],radius=t=>.84-.28*t
 if(!k)b.tube('oak',0xffd89a,log,radius,12)
 const cut=[[],[]]
 sweep(log,radius,12,(point,normal,u,d)=>cut[d?1:0].push(point))
 for(let j=0;j<12;j++){
  if(!k){
   b.face('oak',0xc58b4a,log[0],cut[0][j+1],cut[0][j])
   b.face('oak',0xe6bb7c,log[1],cut[1][j],cut[1][j+1])
   continue
  }
  // Broken ribbons left by the drawknife. Use the same facets as the
  // peeled wood so no slivers of pale grain come through the bark.
  const strip=(i,t)=>cut[0][i].map((p,v)=>{
   const q=p+t*(cut[1][i][v]-p),axis=log[0][v]+t*(log[1][v]-log[0][v])
   return q+.024*(q-axis)
  })
  for(const [start,end] of [[0,.12],[.39,.48],[.76,.81],[.94,1]]){
   const edge=(i,t)=>strip(i,t===0||t===1?t:Math.min(.994,t+.054*sin(i*tau/6+t*28)+.017*sin(i*tau*5/12+t*8)))
   const a=edge(j,start),c=edge(j+1,start),d=edge(j+1,end),e=edge(j,end)
   if(start===0||end===1||a[0]+.25<e[0]&&c[0]+.25<d[0])b.face('bark',0x906044,a,c,d,e)
  }
 }
}

// A beam balance big enough to weigh a load of stone.
function scales(b,l,k){
 if(!k){
  b.facets('granite',0xb1a08b,0,-.4,0,1.4,2.26,1.13,8)
  b.facets('oak',soot,0,1.68,0,.55,10.14,.33,8)
  b.facets('brass',brass,0,11.82,0,.72,2.28,.036,8)
  b.beam('brass',iron,[-5.5,10,.54],[5.5,11,.54],.46,.57)
  flag(b,0,13.07,0,4.9,3.15,l.dye)
 }
 for(const f of sides){
  const m=b.at(4.94*f,10.5+.45*f,.54),drop=f<0?5.2:4.8
  if(!k){
   for(let i=0;i<3;i++){
    const a=tau*i/3
    m.beam('brass',iron,[0,0,0],[1.66*sin(a),-drop,1.66*cos(a)],.071)
   }
   m.facets('brass',brass,0,-drop-.68,0,.83,.69,1.73,12)
  }else{
   m.lamp(0,-drop-.68,0,2)
   m.round('brass',iron,0,-drop-.05,0,1.76,.16,1.8,16)
  }
 }
}

function tusk(b,l,k,i){
 const f=i%2?1:-1
 if(!k){
  b.facets('rock',0x594138,0,-.43,0,1.14,2.68,.91,7)
  b.tube('oak',0xedce91,[[0,1.94,0],[-f*.41,4,.64],[-f*.46,6.24,1.3],[f*.39,8.37,1.07],[f*1.87,9.6,.44],[f*3.55,10.3,-.32]],t=>.84*(1-t)**.85+.017,9)
  b.facets('brass',iron,0,1.89,0,.98,.68,.94,9)
  return
 }
 for(let j=0;j<4;j++)b.round('hemp',0xa96833,-f*.11,2.57+j*.145,.23,.92,.13,.91,9)
 drum(b.at(0,.79,1.1))
 b.fire(0,2.48,.88,.54,1.62,{halo:4,smoke:.39})
}

// The church bell is still at the far end of the mole. Smaller bells
// mark the path up the hill, each a little higher in pitch.
function chime(b,l,k,i){
 const h=9-i*1.19,r=1.17-i*.15
 if(!k){
  for(const f of sides){
   b.facets('rock',0x636b59,0,-.6,.96*f,.57,1.64,.34,8)
   b.tube('bark',oak,[[0,.9,.96*f],[.21,h*.54,1.48*f],[-.23,h,.63*f],[.62,h+.97,0]],t=>.29-.11*t,8)
  }
  b.beam('oak',soot,[-.23,h,-1],[-.23,h,1],.34)
  b.facets('slate',l.roof,0,h+.37,0,r+1,2.84,.04,7)
 }else{
  const m=b.at(-.23,h,0,PI/2)
  bell(m,0,-1.69*r,0,r)
  m.lamp(0,.21,0,1.6)
 }
}

// A forged cross-peen. Each station gives the height and depth either
// side of the eye. Cant the head and the bindings together on the haft.
function hammer(b,l,k){
 const point=(u,v,z)=>[.42+.992*u+.126*v,8.29-.126*u+.992*v,z]
 const ring=(u,h,d,cut)=>[[-h,-d+cut],[-h,d-cut],[-h+cut,d],[h-cut,d],[h,d-cut],[h,-d+cut],[h-cut,-d],[-h+cut,-d]].map(([v,z])=>point(u,v,z))
 if(!k){
  b.facets('granite',0x605859,0,-.8,0,2.08,4.38,1.58,8)
  b.facets('brass',iron,0,3.1,0,1.84,.46,1.74,8)
  b.tube('oak',oak,[point(0,-5.4,0),point(0,-3.1,0),point(0,1.52,0)],t=>.47+.11*t,10)
  // Draw the lower bevels in the light of the coals, even in deep shade.
  const sections=[
   [-3.6,1.31,1.09,.22],[-3.46,1.51,1.28,.29],[-2.91,1.51,1.28,.29],
   [-2.75,1.37,1.15,.25],[-2.67,1.18,.94,.23],[-1.36,1.07,.89,.2],
   [-.9,1.23,1.04,.22],[.9,1.23,1.04,.22],[1.45,1.04,.88,.21],
   [2.56,.69,.81,.16],[3.39,.36,1.18,.1],[3.65,.19,1.23,.07]]
  const colours=[0xb0a598,worn,0xb79156,wrought,0x57616a,worn,0x535965,worn,0x4b5660,worn,0xbdb097]
  let last
  for(const [j,row] of sections.entries()){
   const rim=ring(...row)
   if(last)for(let i=0;i<8;i++){
    const n=(i+1)%8
    if(i===1||i===7){
     // Two pools of firelight fading up the bevel and out to the cold ends.
     const edge=(p,lower)=>{
      const heat=1/(1+1.65*(abs(p[0])-1.09)**2)
      return b.vertex('fire',0x974822,p,[-.09,-.7,i===1?.7:-.7],0,0,(lower?.87:.19)*(.09+heat))
     }
     const a=edge(last[i],i===1),c=edge(rim[i],i===1),d=edge(rim[n],i===7),e=edge(last[n],i===7)
     b.link('fire',a,c,d,a,d,e)
    }else b.face('brass',i===0?0xa75a32:i%2?0xada99c:colours[j-1],last[i],rim[i],rim[n],last[n],.69)
   }
   if(!j||j===sections.length-1){
    for(let i=0;i<8;i++)b.face('brass',j?worn:0x909295,point(row[0],0,0),rim[j?(i+1)%8:i],rim[j?i:(i+1)%8])
   }
   last=rim
  }
  return
 }
 for(const f of sides){
  const x=f*1.09
  lathe(b,'brass',wrought,x,3.55,.84,[[.31,0],[.29,.12],[.56,.37],[.58,.44],[.48,.48]],12)
  b.fire(x,3.99,.84,1.14,1.87,{halo:5,smoke:.69})
  // The square drift through the eye, a recessed diamond in a copper rim.
  const cheek=(u,v,z)=>point(f*u,v,f*z)
  const diamond=(r,z)=>[[0,-r],[r,0],[0,r],[-r,0]].map(([u,v])=>cheek(u,v,z))
  const rim=diamond(.86,1.045),lip=diamond(.71,1.19),inner=diamond(.53,1.19),sink=diamond(.41,1.07)
  for(let i=0;i<4;i++){
   const j=(i+1)%4,low=i===0||i===3
   b.face(low?'fire':'brass',low?0x66361e:brass,rim[i],rim[j],lip[j],lip[i])
   b.face('brass',gilt,lip[i],lip[j],inner[j],inner[i])
   b.face('brass',low?wrought:worn,inner[i],inner[j],sink[j],sink[i])
  }
  b.face('brass',iron,...sink)
  for(const u of [-.63,.63])for(const v of [-.76,.76])b.tube('brass',brass,[cheek(u,v,1.03),cheek(u,v,1.14),cheek(u,v,1.17)],t=>.104-.099*t**4,7)
  // Unequal bright nicks where the corners have been struck away.
  for(let i=0;i<9;i++){
   const u=-3.45+.19*(1+sin(i*7)),v=.9-.21*i+.061*sin(i*4),n=.023+.107*cos(i*4)**2
   b.face('brass',0xc0b39c,cheek(u*f,v,1.284),cheek((u+.031)*f,v-.06,1.284),cheek((u+n)*f,v+.17,1.284))
  }
 }
 for(let j=0;j<5;j++){
  const v=-4.29+j*.68
  b.tube('brass',j===4?brass:worn,[point(0,v,0),point(0,v+.044,0),point(0,v+.18,0),point(0,v+.22,0)],t=>.57+.049*sin(t*PI),10)
 }
}

function coal(b,l,k,i){
 const h=3.86+i*.67
 if(!k){
  for(const f of sides)for(const g of sides)b.box('oak',soot,f*.97,-.65,g*.87,.31,h+1,.31)
  for(const f of sides){
   b.box('oak',oak,0,1,f*.81,2.22,h-1,.2)
   b.box('oak',soot,f*.92,1,0,.2,h-1,1.83)
  }
  b.facets('rock',0x302d2e,0,h-.5,0,.96,1.18,.17,6)
 }else{
  for(const y of [1.12,h-.33])b.box('brass',iron,0,y,0,2.31,.25,2.11)
  b.lamp(1.19,h+.22,.94,1.58)
 }
}

// A high rack of spars and the bounty clerk's cross-swords.
function yard(b,l,k,i){
 const h=16-i*2.21
 if(!k){
  for(const f of sides){
   b.facets('oak',oak,f*.88,-.5,0,.28,h+.5,.147,8)
   b.beam('oak',soot,[f*.88,3,0],[-f*.88,h-1,0],.23)
   b.beam('oak',honey,[f*2.17,h-1,.19],[0,h-4,.19],.22)
  }
  b.box('oak',oak,0,h-1,0,4.84,.27,.31)
  flag(b,-.88,h-.24,0,5.69,3.7,[l.dye,0xaa422c,0x28726a][i])
  b.box('oak',soot,0,2.77,.27,2.42,2.55,.22)
 }else{
  for(const f of sides){
   b.beam('brass',lime,[f*.6,3.52,.42],[-f*.84,5.05,.48],.19)
   b.beam('brass',brass,[f*.97,3.76,.49],[f*.38,3.21,.49],.16)
   b.beam('oak',oak,[f*.61,3.49,.44],[f*.92,3.12,.53],.14)
  }
  b.lamp(0,2.74,.41,1.48)
 }
}
const shape={west:tender,oak:timber,rook:scales,thorn:tusk,bell:chime,cairn:hammer,ash:coal,drift:yard}
export function trade(b,p,l,k){
 if(k===2)return
 if(p.id==='oak')mastTree(b,p,k)
 p.stands.forEach(([x,z,,,a],i)=>{
  const m=b.at(x,p.levels[i]-b.y,z,a)
  shape[p.id](m,l,k,i)
 })
}
