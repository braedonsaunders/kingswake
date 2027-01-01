import {Mason,sides,oak,honey,iron,lime,gilt,tau} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {band,moulding,scale,norm} from './timbers.js'

const {sin,cos,floor,abs,max,PI}=Math
// Each trade has a silhouette to read from the approach. Small goods
// fill the trays only once the visitor gets close enough to inspect them.
const wares={
 west:'fish',oak:'baskets',veil:'jars',thorn:'arms',cairn:'weighing',
 elm:'cloth',lamp:'glass',saint:'jars',salt:'pickles',kiln:'bread',
 rook:'arms',white:'candles',crown:'silver',bell:'bowls',pine:'baskets',
 tarn:'fish',drift:'cloth',ash:'arms'
}
const dyes=[0xbb4128,0xe5a636,0x70934a,0xe07429,0x682a3c,0x37828b]
const harvest=['fruit','bread','fish','jars','cloth','candles','bowls','baskets']

// Batch the whole ward together. Merchants take in their stock and
// lace down a folded oilcloth without rebuilding the street at night.
export function display(b,width,z,top,base){
 const layer=k=>(b.fx[k]??=new Mason()).at(b.x,b.y,b.z,b.a)
 const tarp=layer('covers')
 const fold=(x,v)=>[x,top+(base-top)*v-.07*sin(PI*v)-.04*cos(x*4)*v,z+.16*v+.028*sin(13*x+v)]
 for(const side of sides)for(let i=0;i<6;i++)band(tarp,'canvas',48,(j,k)=>{
  const x=width*(j/48-.5),v=(i+k)/6
  return [fold(x,v),norm([-.36*cos(13*x+v),.12,side]),x*.6,v,v>.96||v<.04?oak:0xa89571,.88+.09*sin(13*x+v)]
 })
 for(const t of [-.43,-.18,.18,.43]){
  const x=width*t,p=fold(x,1)
  tarp.cord([[x-.13,p[1]+.12,p[2]+.04],[x,base-.15,z-.13],[x+.13,p[1]+.12,p[2]+.04]],.015,honey,5)
 }
 return layer('wares')
}
export function market(b,p,l,stage){
 if(!stage)return
 const stock=p.local?wares[l.port.id]:harvest[p.trader%harvest.length]
 const rand=streetRandom(p.seed)
 const color=p.local?l.dye:[l.trim,l.tile,dyes[p.trader%6]][p.trader%3]
 if(stage===1){
  const beam=[[-.043,-.05],[.043,-.05],[.053,-.04],[.053,.04],[.043,.05],[-.043,.05],[-.053,.04],[-.053,-.04]],post=0x64483a
  for(const f of sides){
   for(const k of sides){
    const h=k===1?2.36:2.98
    moulding(b,'oak',post,[[f*1.78,-.02,k],[f*1.78,h*.5,k],[f*1.78,h,k]],[1,0,0],beam,{up:[0,0,1]})
    moulding(b,'oak',oak,[[f*1.78,h-.48,k],[f*1.6,h-.2,k],[f*1.34,h-.03,k]],[0,0,1],scale(beam,.7),{up:[f,1,0]})
   }
   moulding(b,'oak',post,[[f*1.78,2.27,1.12],[f*1.78,2.96,-1.12]],[1,0,0],scale(beam,.8))
   moulding(b,'oak',oak,[[-2.08,f===1?2.3:3.0,f*1.09],[2.08,f===1?2.3:3.0,f*1.09]],[0,0,f],beam)
  }
  // The counter: framed panels in front, a thick worn board on top.
  for(let i=0;i<9;i++){const x=(i-4)*.372;b.box('oak',i%3?oak:0x74503a,x,.06,.94,.366,.76,.03)}
  for(const f of sides)for(let i=0;i<3;i++)b.box('oak',i%2?oak:0x74503a,f*1.67,.06,.2+i*.3,.03,.76,.294)
  for(const y of [.1,.79])moulding(b,'oak',post,[[-1.72,y,.955],[1.72,y,.955]],[0,0,1],scale(beam,.62))
  for(const x of [-1.7,-.57,.57,1.7])moulding(b,'oak',post,[[x,0,.955],[x,.84,.955]],[0,0,1],scale(beam,.66),{up:[1,0,0]})
  moulding(b,'oak',honey,[[-1.78,.875,.5],[0,.872,.5],[1.78,.875,.5]],[0,0,1],[[-.52,-.03],[.5,-.03],[.53,-.02],[.545,0],[.53,.03],[.5,.04],[-.52,.04]])
  // A cloth with a fringe, pinned along its edge and hanging in folds.
  const fold=(x,v)=>[x,.862-.62*v,1.055+.012*v+.02*v*sin(x*11+1.3*sin(x*3))]
  for(let k=0;k<5;k++)band(b,'canvas',44,(i,e)=>{const x=-1.62+3.24*i/44,v=(k+e)/5,p=fold(x,v);return [p,norm([-.22*v*cos(x*11),.05,1]),x/2.2,v*.3,k===4||k===0&&e<0?gilt:color,.78+.22*(1-v)+.12*v*sin(x*11+1.3*sin(x*3))]})
  for(let i=0;i<54;i++){const x=-1.6+3.2*i/53,p=fold(x,1);b.tube('hemp',gilt,[p,[p[0]+.004*sin(i*3),p[1]-.05,p[2]+.004]],.0075,4)}
  // The awning sags between its rails and stirs a scalloped edge.
  const linen=l.linen?.[p.seed%l.linen.length],stripes=11,cloth=(x,u)=>[x,2.33+.72*u-.1*sin(u*PI)-.018*cos(x*PI*1.05)*sin(u*PI),1.4-2.53*u]
  for(let j=0;j<stripes;j++){
   const x0=-2.02+4.04*j/stripes,wide=4.04/stripes,c=linen??(j%2?lime:color)
   for(const f of sides)for(const half of [0,.5])band(b,'canvas',8,(i,e)=>{const u=i/8,x=x0+wide*(half+e*.5);return [cloth(x,u),norm([0,f*(.96-.12*cos(u*PI)),f*.27]),x/2.2,u*1.1,c,f>0?1:.72]})
   const drop=linen?.085:.2+.012*cos(j*1.23),n=8
   for(const f of sides)band(b,'canvas',n,(i,e)=>{const t=i/n,x=x0+wide*t,y=2.33-(drop*(.72+.42*sin(t*PI)))*e;return [[x,y,1.4+.022*e+.012*sin(x*5)*e],[0,.1,f],x/2.2,e*.1,c,(e?.9:1)*(f>0?1:.75)]})
   b.cord(Array.from({length:n+1},(_,i)=>{const t=i/n;return [x0+wide*t,2.33-drop*(.72+.42*sin(t*PI)),1.424+.012*sin((x0+wide*t)*5)]}),.0085,linen?oak:gilt,4)
  }
  for(let i=0;i<=8;i++){const x=-1.96+3.92*i/8;b.cord([[x,2.36,1.38],[x,2.24,1.15],[x+.02,2.36,1.02],[x,2.38,1.3]],.008,0xffffff,4)}
  b=display(b,3.55,1,2.3,.76)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.812
   // Linen over straw, turned up at the edges.
   const lap=(u,v)=>[x+u*.366,.985+.022*sin(u*7+i)*sin(v*6)+.05*max(0,Math.max(abs(u),abs(v))-.86)/.14,.59+v*.345]
   for(let k=0;k<8;k++)band(b,'canvas',8,(q,e)=>{const u=q/4-1,v=(k+e)/4-1;return [lap(u,v),norm([-.15*cos(u*7+i)*sin(v*6),1,-.13*sin(u*7+i)*cos(v*6)]),u*.17,v*.16,0xd8c8a2,.72+.12*sin(u*7+i)*sin(v*6)]})
   for(const z of [.24,.94])moulding(b,'oak',honey,[[x-.39,.966,z],[x+.39,.966,z]],[0,0,1],[[-.014,-.05],[.014,-.05],[.018,.046],[-.018,.046]])
   for(const f of sides)moulding(b,'oak',oak,[[x+f*.378,.964,.24],[x+f*.378,.964,.94]],[1,0,0],[[-.012,-.046],[.012,-.046],[.014,.04],[-.014,.04]])
  }
  return
 }
 // A chain-hung lamp gives the keeper a bright edge under the awning.
 const x=p.a>0?1.51:-1.51
 b.tube('plain',iron,[[x,2.03,.52],[x,2.52,.52]],.007,5)
 if(l.candle)l.candle(b,x,2.05,.52,1.6)
 else b.lamp(x,2.05,.52,.95,{glow:1.6})
 b=(b.fx.wares??=new Mason()).at(b.x,b.y,b.z,b.a)
 for(let j=0;j<4;j++){
  const m=b.at((j-1.5)*.812,.987,.577)
  if(stock==='arms'||stock==='silver')forge(m,j,stock==='arms')
  else if(stock==='glass'||stock==='jars'||stock==='pickles')apothecary(m,j,stock,rand)
  else if(stock==='bread'||stock==='fruit')grocer(m,j,stock,rand)
  else if(stock==='cloth')cloth(m,j)
  else if(stock==='candles')wax(m,j)
  else if(stock==='fish')fish(m,j)
  else bowls(m,j,stock)
 }
}

function apothecary(b,j,stock,rand){
 const kinds=stock==='glass'?['flask','bottle','phial']:stock==='jars'?['jar','pitcher','vase','urn']:['jar','jug','pitcher']
 for(let i=0;i<5;i++){
  const x=(i<2?i-.5:i-3)*.23,z=i<2?.17:-.13,k=kinds[(i+j)%kinds.length]
  b.put(k,x,0,z,rand()*6,(k==='urn'?.72:.92)+rand()*.16)
 }
}
function grocer(b,j,stock,rand){
 if(stock==='bread'){
  // Round loaves heaped at the back, small ones in front, rolls in a basket.
  const s=j%2?.72:.98,n=j%2?10:7
  for(let i=0;i<n;i++){const top=i>=(j%2?7:5),k=top?i-(j%2?7:5):i,w=j%2?.22:.27;b.put('loaf',top?(k-.5)*w*.9:((k%3)-1)*w+(k>2?w*.5:0)*(j%2?0:1),top?.1*s+.015:.005,top?-.05:k<3?-.16:k<6?.1:.26,rand()*6,s*(.93+.12*rand()),i%4===1?0xf2dcc0:null)}
  if(j===2){b.put('basket',.13,0,.2,.2,1.1);for(let i=0;i<5;i++)b.put('loaf',.13+.07*cos(i*1.3),.06+.03*(i%2),.2+.06*sin(i*1.3),i,.42)}
  return
 }
 if(j===1)return b.put('cabbage',-.17,0,.13,1,1),b.put('cabbage',.16,0,.1,3,.95),b.put('cabbage',0,0,-.17,5,1),b.put('cabbage',.02,.19,.02,2,.9)
 if(j===2)return b.put('carrots',-.03,0,.12,.4,1.2),b.put('carrots',.04,.01,-.1,.9,1.2),b.put('turnips',.18,0,.2,1,.8)
 const kind=j?'pear':'apple'
 for(let i=0;i<22;i++){
  const top=i>=15,n=top?i-15:i
  const x=((top?n%3:n%5)-(top?1:2))*.118+(top?0:rand()*.02),z=((top?floor(n/3):floor(n/5))-1)*.13
  b.put(kind,x,top?.085:0,z,rand()*6,1.12+rand()*.2)
 }
}
// Bolts of cloth rolled on their boards, with the end turned out to show.
const wool=[0x7d2f2a,0x2f4f6b,0x8a6b2f,0x3f5f43,0x6a3f5d,0xc9b48c,0x9c5a35,0x35576a]
export function bolt(b,x,y,z,r,l,dye,a=0){
 const m=b.at(x,y,z,a)
 m.tube('canvas',dye,[[-l/2,0,0],[-l*.2,.002,0],[l*.2,-.002,0],[l/2,0,0]],r,14)
 for(const e of sides){
  band(m,'canvas',42,(i,q)=>{const t=i/42,a=t*tau*3,R=(q?1:.8)*r*(.18+.8*t);return [[e*(l/2-.002*(1-t)),R*sin(a),R*cos(a)],[e,0,0],t*3,q*.05,dye,q?.98:.42]})
 }
 // The loose end, tucked under a cord.
 band(m,'canvas',6,(i,e)=>[[l*(i/6-.5)*.98,-r*.2+(e?r*.9:0),r*(e?.62:1.04)],[0,.2,1],i*.1,e*.1,dye,e?1:.8])
 for(const e of sides)m.cord(Array.from({length:15},(_,i)=>{const q=i*tau/14;return [e*l*.24,r*1.03*sin(q),r*1.03*cos(q)]}),.005,0xffffff,4)
}
function cloth(b,j){
 if(j%2){
  // Folded lengths, stacked by colour.
  for(const x of [-.17,.17])for(let i=0;i<5;i++){
   const w=.15,d=.21-.006*i,y=.01+i*.05,c=wool[(i*3+j*2+(x>0?4:0))%8]
   band(b,'canvas',16,(q,e)=>{const t=q/16*tau,k=v=>Math.sign(v)*abs(v)**.35,Y=k(sin(t))*.024,Z=k(cos(t))*d;return [[x+(e?w:-w)+.004*sin(i*7),y+.026+Y,Z],[0,sin(t),cos(t)],e*.3,q*.06,c,.85+.15*sin(t)]})
   for(const e of sides)band(b,'canvas',12,(q,f)=>[[x+e*w+.004*sin(i*7),y+.004+.022*2*f*(.94+.06*sin(q*2)),d*(q/6-1)*.97],[e,0,0],q*.05,f*.05,c,f?.8:.5])
  }
  return
 }
 for(let i=0;i<4;i++)bolt(b,0,.075,(i-1.5)*.155,.073,.64,wool[(i*3+j)%8],.02*sin(i*5))
 for(let i=0;i<3;i++)bolt(b,.01,.2,(i-1)*.155,.07,.6,wool[(i*5+j+2)%8],.03*sin(i*4))
}
function wax(b,j){
 const tallow=[0xf0e4c4,0xe8d6a8,0xd9c38e]
 if(j%2){
  // Dipped in pairs and tied in half-dozens.
  for(let k=0;k<5;k++){
   const z=(k-2)*.135,y=.03
   for(let i=0;i<7;i++){const a=i*tau/6,r=i<6?.024:0,p=[r*cos(a),r*sin(a)];b.tube('plain',tallow[(i+k)%3],[[-.15,y+p[1],z+p[0]],[.12,y+p[1],z+p[0]],[.145,y+p[1],z+p[0]]],t=>.0118*(t>.95?.5:1),7)
    b.tube('plain',0x5a4a36,[[.143,y+p[1],z+p[0]],[.17,y+p[1]+.004,z+p[0]]],.0018,3)}
   for(const x of [-.07,.06])b.cord(Array.from({length:13},(_,i)=>{const a=i*tau/12;return [x,y+.037*sin(a),z+.037*cos(a)]}),.0045,0xffffff,4)
  }
  return
 }
 for(let i=0;i<11;i++){
  const x=(i%4-1.5)*.17+(floor(i/4)%2)*.05,z=(floor(i/4)-1)*.2,h=.1+.16*((i*7+j)%5)/5,r=.021+.009*((i*5+j)%3)
  if(i%5===2){b.put('candlestick',x,0,z,i,1.05);continue}
  b.tube('plain',tallow[i%3],[[x,.0,z],[x,h*.5,z],[x,h-.004,z],[x,h,z]],t=>r*(t>.97?.7:1),11)
  b.round('plain',tallow[i%3],x,h-.003,z,r*.7,.004,r*.5,10);b.tube('plain',0x3a3028,[[x,h,z],[x+.002,h+.016,z+.002]],.0018,3)
 }
}
function fish(b,j){
 const kind=['trout','perch','herring','pike'][j%4],n={trout:5,perch:15,herring:15,pike:4}[kind]
 for(let i=0;i<n;i++){
  const wide=kind==='perch'||kind==='herring',row=wide?i%3:0,k=wide?floor(i/3):i
  // Laid on their sides across the tray, heads to the buyer.
  b.put(kind,wide?(row-1)*.23+(k%2)*.03:(i-(n-1)/2)*.135,.055+(k%2)*.026,wide?(k-2)*.125:.0,-PI/2+(i%3-1)*.07,wide?.92:.95,null,PI/2-.12)
 }
}
function forge(b,j,arms){
 if(!arms){
  b.put('candelabra',.17,0,-.14,j,.75)
  for(let i=0;i<4;i++)b.put(['goblet','chalice','beaker'][(i+j)%3],(i%2-.5)*.22-.05,0,.2-floor(i/2)*.2,i,1,0xdfe6ea)
  b.put('platter',-.2,.0,-.22,1,1,0xdfe6ea,.9)
  return
 }
 b.box('oak',oak,0,.02,-.24,.66,.14,.1)
 if(j===0)for(let i=0;i<3;i++)b.put('sword',(i-1)*.2,.1,.03,0,.44+.1,null,-.18)
 else if(j===1){b.put('axe',-.2,.12,0,.2,.8,null,-1.2);b.put('mace',.02,.05,0,0,.85,null,-1.2);b.put('warhammer',.22,.08,0,.1,.8,null,-1.2)}
 else if(j===2){for(let i=0;i<4;i++)b.put('dagger',(i-1.5)*.15,.03,.02,.1,1.1,null,-1.35)}
 else{b.put('helmet',-.17,0,.05,.5,.95);b.put('helmet',.19,0,.02,-.5,.92)}
}
function bowls(b,j,stock){
 if(stock==='weighing'){
  if(j%2)b.put('scale',0,0,0,.2,1)
  else for(let i=0;i<3;i++)b.put('grain',(i-1)*.22,0,(i%2-.5)*.2,i*2,.42)
  return
 }
 if(stock==='baskets'){
  if(j%2){b.put('basket',0,0,.02,.1,1.35);b.put('basket',.01,.12,0,.4,1.2)}
  else{b.put('hamper',-.17,0,.1,1,1.15);b.put('hamper',.17,0,.05,2,1.1);b.put('trap',0,0,-.17,2,.6)}
  return
 }
 b.put('bowl',-.17,0,.12,1,.95);b.put('bowl',-.17,.045,.12,3,.95);b.put('bowl',.17,0,.1,2,1)
 b.put('dish',0,0,-.17,2,1.5);b.put('jug',.22,0,-.17,1,.8);b.put('spoon',-.02,.02,.24,1.4,1)
}
