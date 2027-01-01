import {sides,soot,oak,honey,iron,brass,tau} from './portsMason.js'
import {wrought} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {has} from './props.js'
// Whatever the keeper of an inn is going to tell you about is in the room. They
// point at it. Nobody likes to be pointed at a bare wall.
const {sin,cos,PI,min,max,abs,floor}=Math,walnut=0x5b3a26,chalk=0xe9e2cf
// Rooms where the place over the fire is taken, and the banner stays away.
export const taken=new Set(['west','rook','elm','lamp','tarn'])
// Keepsakes take the place of wall hangings and crockery on the counter.
export const kept={thorn:1,white:-1},clear={crown:i=>i<2,powder:i=>i===0}
// A skin over a grid of points, seen from both sides. at(u,v) for u,v from 0 to 1.
function hide(b,m,c,at,U,V,shade=()=>1){
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){
  const p=(q,w)=>at((i+q)/U,(j+w)/V),k=shade((i+.5)/U,(j+.5)/V)
  b.face(m,c,p(0,0),p(1,0),p(1,1),p(0,1),k);b.face(m,c,p(1,0),p(0,0),p(0,1),p(1,1),k*.8)
 }
}
const disc=(b,m,c,x,y,z,r,n=10,shade=1)=>{for(let i=0;i<n;i+=2){const p=k=>[x+r*cos(k/n*tau),y+r*sin(k/n*tau),z];b.face(m,c,[x,y,z],p(i),p(i+1),p(i+2),shade)}}
// A card with some writing on it, too small to read from the door.
const card=(b,x,y,z,w,h,c=0xe6dabd,a=0)=>{const u=b.at(x,y,z,0),s=sin(a),k=cos(a),q=(X,Y,Z=0)=>[X*k-Y*s,X*s+Y*k,Z];u.face('plain',c,q(-w/2,-h/2),q(w/2,-h/2),q(w/2,h/2),q(-w/2,h/2),.95);for(let i=0;i<4;i++){const Y=h*(.28-.16*i),e=w*(i===3?.05:.34);u.face('plain',0x54473a,q(-w*.36,Y-.004,.002),q(e,Y-.004,.002),q(e,Y+.004,.002),q(-w*.36,Y+.004,.002),1)}}
// A hand in flour, on a wall that faces +z here: the heel, the pads and the
// tips have pressed hardest, and between them the wall shows through.
function print(b,x,y,s,f,wall=0x7a3a40){
 const u=b.at(x,y,.018),mix=k=>{let c=0;for(const n of [16,8,0]){const p=wall>>n&255,q=0xf3ecdf>>n&255;c|=Math.round(p+(q-p)*k)<<n}return c}
 const pad=(X,Y,rx,ry,a,k,z=0)=>{const n=12,p=(i,r)=>{const t=i/n*tau,w=r*(1+.07*sin(t*3+X*90)),A=rx*w*cos(t),B=ry*w*sin(t);return [f*s*(X+A*cos(a)-B*sin(a)),s*(Y+A*sin(a)+B*cos(a)),z]};for(let i=0;i<n;i++){const j=i+1,o=p(0,0),q=f>0?[[p(i,.62),p(i,1),p(j,1),p(j,.62)],[o,p(i,.62),p(j,.62),p(j,.62)]]:[[p(j,.62),p(j,1),p(i,1),p(i,.62)],[o,p(j,.62),p(i,.62),p(i,.62)]];for(const g of [0,1])u.face('plain',mix(k*(g?1:.6)),...q[g],1)}}
 pad(-.004,-.008,.041,.044,0,.5);pad(-.016,-.026,.022,.026,.2,.82,.001);pad(.022,-.022,.017,.028,-.3,.86,.001);pad(-.002,.02,.036,.013,0,.8,.001)
 for(const [X,Y,l,a] of [[-.034,.026,.056,.2],[-.012,.032,.07,.05],[.011,.031,.066,-.06],[.032,.022,.053,-.22]])for(const [t,h,k] of [[.2,.3,.6],[.55,.25,.72],[.88,.23,.92]])pad(X-l*t*sin(a),Y+l*t*cos(a),.0088,l*h*.66,a,k,.001)
 pad(.049,-.006,.01,.019,-.75,.7,.001);pad(.066,.014,.0095,.013,-.7,.92,.001)
}
const own={
 // The ninth oar, for the man who had a very nice time. And his chair.
 west(b,{fire}){
  const y=2.28,z=.12;b.tube('oak',0xb98a55,[[-1.05,y,z],[-.2,y+.01,z],[.58,y+.02,z]],t=>.024+.006*sin(t*PI),9)
  hide(b,'oak',0xb98a55,(u,v)=>[.55+u*.52,y+.02+(v-.5)*(.05+.11*min(1,u*3)),z+.012-.018*abs(v-.5)],5,2)
  for(const x of [-.62,.34])b.tube('brass',wrought,[[x,y+.06,.05],[x,y+.02,z-.02],[x,y-.045,z+.02],[x,y-.01,z+.05]],.009,6)
  b.box('brass',brass,-.14,y-.2,.055,.34,.12,.012);card(b,-.14,y-.14,.069,.3,.09,0xe2b768)
  const s=b.at(fire.out*1.62,0,1.05,-fire.out*1.9);s.put('chair',0,0,0,0,1.03);s.put('candlestick',.52,.62,.05,1,.8);s.put('stool',.52,0,.05,0,1);s.put('tankard',.4,.62,.12,2,1)
  card(s,0,.79,.245,.17,.11);s.seat(0,.48,.03,0,.5,'his')
 },
 // She walked in out of the woods the day they opened.
 oak(b,{fire}){
  const u=b.at(-fire.out*1.5,0,.42);u.put('handbasket',0,0,0,.6,1.5);const y=.17
  for(let i=0;i<70;i++){const a=i*2.4,r=.05+.16*((i*.618)%1),k=((i*.37)%1)*tau,l=.05+.05*((i*.23)%1),h=y+.03*((i*.71)%1);u.tube('plain',[0xcdaa62,0xb08a45,0xdcc080,0x9a7638][i%4],[[r*cos(a)-l*cos(k),h-.02,r*sin(a)-l*sin(k)],[r*cos(a),h+.02,r*sin(a)],[r*cos(a)+l*cos(k),h-.01,r*sin(a)+l*sin(k)]],.0045,3)}
  u.put('hen',0,y-.03,0,fire.out*2.3,1.05);u.put('dish',.46,0,.2,0,.9);for(let i=0;i<14;i++)u.box('plain',0xd9b25a,.5+.2*sin(i*7.1),.001,.2+.17*sin(i*4.3),.012,.006,.009)
 },
 // Eleven days of fog, and a great deal of copper sheet.
 veil(b,{fire}){
  const u=b.at(-fire.out*1.5,0,.3,fire.out*.7),c=0xb8693c,g=0x6d9c86
  lathe(u,'brass',0x7a4a2c,0,0,0,[[.24,0],[.25,.03],[.2,.06],[.08,.08],[.0001,.09]],16)
  for(const f of sides){u.tube('brass',c,[[f*.05,.07,.02],[f*.055,.36,.04],[f*.06,.62,.0]],.013,7);for(const a of [-.5,0,.5])u.tube('brass',c,[[f*.05,.085,.02],[f*.05+.13*sin(a),.08,.02+.13*cos(a)]],.008,5)}
  u.tube('brass',c,[[0,.72,-.34],[0,.71,-.2],[0,.72,0],[0,.82,.17],[0,.92,.22]],t=>.02+.115*sin(min(1,t*1.12)*PI)**.8*(t<.86?1:.6),12)
  hide(u,'brass',g,(p,v)=>[(v-.5)*.1,.72-.05*p-.05*abs(v-.5),-.26-.26*p],4,2)
  u.tube('brass',c,[[0,.88,.2],[0,1.02,.32],[0,1.17,.24],[0,1.32,.2],[0,1.42,.28]],t=>.04-.016*t,9)
  lathe(u.at(0,1.4,.3),'brass',c,0,0,0,[[.0001,-.035],[.03,-.02],[.036,.005],[.026,.03],[.0001,.04]],10)
  u.tube('brass',0xd9a45a,[[0,1.41,.32],[0,1.39,.5],[0,1.37,.62]],t=>.017*(1-t)+.002,7);u.tube('brass',g,[[0,1.44,.29],[0,1.45,.2],[0,1.4,.08]],t=>.008*(1-t)+.001,5)
 },
 // It was always going to be in the pie. Weapons on the hook.
 thorn(b,{bar,wall}){
  const u=b.at(bar.x+bar.w*.38,1.131,bar.z+.05);u.put('pie',0,0,0,.3,1.25)
  u.tube('brass',brass,[[-.05,.11,.02],[-.02,.17,.03],[.05,.19,.03],[.09,.15,.02]],.008,6);u.tube('brass',brass,[[.012,.18,.03],[.015,.24,.03]],.006,6)
  for(let i=0;i<7;i++){const a=i/7*tau;u.tube('brass',brass,[[.015,.25,.03],[.015+.036*cos(a),.25+.036*sin(a),.03]],.0045,4)}
  const w=wall(1).at(2.38,0,0);moulding(w,'oak',honey,[[-.36,1.86,.03],[.36,1.86,.03]],[0,0,1],[[-.02,-.05],[.03,-.05],[.03,.05],[-.02,.05]])
  for(const [i,n] of ['sabre','axe','sword'].entries()){const x=(i-1)*.24;w.tube('brass',wrought,[[x,1.9,.05],[x,1.84,.12],[x,1.88,.14]],.008,6);if(has(n))w.put(n,x,1.05,.11,i,.92)}
 },
 // One for buying, one for selling. The town broke the one.
 cairn(b,{bar}){
  const u=b.at(bar.x+bar.w*.37,1.131,bar.z+.09);u.put('scale',0,0,0,.25,1.1)
  for(const [i,r] of [.045,.037,.03].entries())lathe(u,'brass',brass,.26+i*.1,0,.14,[[r,0],[r,r*1.5],[r*.4,r*1.7],[r*.5,r*2.2],[.0001,r*2.35]],12)
  // The half of it that was left.
  u.box('oak',walnut,-.36,0,.12,.2,.025,.16);const c=0x9a7a45;hide(u,'brass',c,(p,v)=>[-.36+.05*cos(p*PI),.03+.09*v*(1-.35*p),.12+.05*sin(p*PI)],8,2);u.face('brass',0xc9a25c,[-.41,.03,.12],[-.31,.03,.12],[-.31,.088,.12],[-.41,.12,.12],.9)
 },
 // Whatever that opens, she wanted to live next to it.
 elm(b){
  const y=2.3,z=.1,c=brass;b.tube('brass',c,[[-.42,y,z],[.5,y,z]],.026,10)
  for(const k of [0,1]){const p=[];for(let i=0;i<=22;i++){const a=i/22*tau;p.push([-.58+(k?.075:.17)*cos(a),y+(k?.075:.17)*sin(a),z])}b.tube('brass',c,p,k?.012:.024,8)}
  lathe(b.at(-.4,y,z,0),'brass',c,0,-.05,0,[[.0001,0],[.045,.02],[.05,.05],[.045,.08],[.0001,.1]],10)
  for(const [x,h] of [[.3,.17],[.39,.12],[.47,.19]])b.box('brass',c,x,y-h,z,.05,h,.03)
  for(const x of [-.2,.2])b.tube('brass',wrought,[[x,y+.07,.05],[x,y+.03,z-.03],[x,y-.045,z+.02],[x,y,z+.05]],.009,6)
  // And a glass, left against the wall she has listened at for forty years.
  b.put('stool',-1.3,0,.6,.5,1);b.put('goblet',-1.3,.63,.55,1,1)
 },
 // You came in on the green, yes? Good. The red is the rocks.
 lamp(b){
  for(const [x,c,g] of [[-.62,0x3df07a,0x5fe08a],[.62,0xff3a22,0xe0523c]]){
   const u=b.at(x,1.872,.12);lathe(u,'brass',0x9a6a34,0,0,0,[[.1,0],[.105,.03],[.08,.06],[.085,.09],[.05,.12],[.03,.13]],14);u.round('fire',c,0,.13,0,.018,.09,.003,8);lathe(u,'glass',g,0,.11,0,[[.05,0],[.075,.05],[.07,.13],[.045,.2],[.04,.27]],14);u.effect('halo',0,.2,.05,.8)
  }
  b.put('pan',0,1.9,.1,.4,1.1)
 },
 // It lands on the till. They have asked.
 saint(b,{bar,wall}){
  const u=b.at(bar.x-bar.w*.26,1.131,bar.z+.02,0);u.box('oak',walnut,0,0,0,.36,.16,.3);moulding(u,'brass',brass,[[-.18,.165,.0],[.18,.165,0]],[0,0,1],[[-.15,-.008],[.15,-.008],[.13,.014],[-.13,.014]]);u.box('oak',honey,0,.03,.152,.28,.09,.012);lathe(u.at(0,.075,.16,0),'brass',brass,0,-.012,0,[[.0001,0],[.016,.004],[.018,.014],[.0001,.026]],8)
  hide(u,'brass',0xb98a3e,(p,v)=>[(v-.5)*.3,.18+.14*p,-.05-.06*p],1,3);for(let i=0;i<5;i++){const x=-.11+i*.055;u.box('plain',0xf0e6cc,x,.235,-.082,.04,.055,.008);u.box('plain',[0x3b2a20,0x8f2f28,0x3b2a20,0x3b2a20,0x8f2f28][i],x,.25,-.077,.006+.004*(i%3),.026,.002)}
  // A window's worth of colour, hung in the light.
  const w=wall(-1).at(1.33,1.78,.13),glass=[0xc8503a,0xe0a83a,0x3f7fa8,0x5f9a5a,0xc8503a,0x3f7fa8,0xe0a83a,0x5f9a5a]
  for(let i=0;i<8;i++){const p=(a,r)=>[r*cos((i+a)/8*tau),r*sin((i+a)/8*tau),0];w.face('glass',glass[i],p(0,.1),p(0,.3),p(1,.3),p(1,.1),1);w.tube('brass',iron,[p(0,.1),p(0,.3)],.006,4)}
  for(const r of [.1,.3]){const l=[];for(let i=0;i<=24;i++)l.push([r*cos(i/24*tau),r*sin(i/24*tau),0]);w.tube('brass',iron,l,.009,5)}
  disc(w,'glass',0xf0d27a,0,0,.001,.1);w.cord([[0,.3,0],[0,.72,0]],.004)
 },
 // They come back for the mallet.
 salt(b,{bar}){
  const u=b.at(bar.x+bar.w*.38,1.131,bar.z+.06);u.put('platter',0,0,0,.2,1.25)
  hide(u,'plain',0xf1ece0,(p,v)=>{const a=p*tau,h=v*PI/2,r=1+.05*sin(a*5+v*7);return [.17*cos(a)*cos(h)*r,.03+.13*sin(h),.12*sin(a)*cos(h)*r]},14,4,(p,v)=>.78+.25*v)
  for(const l of [[[-.1,.13,.05],[-.02,.165,.02],[.05,.155,.05],[.12,.11,.03]],[[0,.166,.02],[.02,.13,.09],[-.01,.08,.12]]])u.tube('plain',0x6b5a45,l,.004,4)
  const m=u.at(.36,.05,.1,.7);m.tube('oak',honey,[[0,.0,.2],[0,0,-.12]],.013,7);const h=m.at(0,0,-.12);for(const f of sides)h.tube('oak',0x9a6a3f,[[0,0,0],[f*.075,0,0]],.045,12)
 },
 // One brick gives back a different sound.
 kiln(m,{Z}){
  const b=m.at(-1.91,0,-Z+.46)
  const z=.06,c=0xd98a5e;b.box('brick',c,.38,2.06,z,.25,.09,.045,1);for(const [x,y,w,h] of [[.38,2.05,.29,.012],[.38,2.152,.29,.012],[.245,2.05,.012,.112],[.517,2.05,.012,.112]])b.box('plain',soot,x,y,z-.012,w,h,.03)
  // Where knuckles have been.
  disc(b,'plain',0xefb890,.38,2.105,z+.0235,.03)
 },
 // It was on the step one morning, still warm.
 rook(b){
  const u=b.at(0,2.08,.3,.5),c=0x6b3d22
  b.box('oak',walnut,0,1.94,.2,.5,.07,.36);b.beam('oak',walnut,[0,1.94,.04],[0,2.1,.3],.09)
  // Pommel, seat and cantle in one hide, and a flap either side.
  hide(u,'plain',c,(p,v)=>{const x=(p-.5)*.56,s=(v-.5)*2,ridge=.19+.1*max(0,(abs(x)-.13)/.15)**2+(x>0?.05*max(0,(x-.2)/.08):0);return [x,ridge-.21*abs(s)**2.2,s*(.13+.05*cos(x*5))]},12,8,(p,v)=>.75+.4*sin(v*PI))
  for(const f of sides){hide(u,'plain',0x54301b,(p,v)=>[-.02+(p-.5)*(.3+.06*v),-.0-.3*v,f*(.165+.03*v)],3,4);u.cord([[.02,.02,f*.19],[.03,-.2,f*.21],[.03,-.38,f*.21]],.006,0x3b2417);const l=[];for(let i=0;i<=14;i++){const a=i/14*tau;l.push([.03+.052*cos(a),-.44+.062*sin(a),f*.215])}u.tube('brass',0xb9b3a4,l,.008,6)}
  u.tube('brass',brass,[[.27,.27,-.03],[.3,.32,0],[.27,.27,.03]],.012,6)
 },
 // Two hundred and six. Everybody counts.
 white(b,{fire,wall}){
  const s=b.at(fire.out*1.5,0,1.1,-fire.out*2.2);s.put('chair',0,0,0,0,1.05);hide(s,'canvas',0xb8473b,(p,v)=>[(p-.5)*.4,.5+.045*sin(p*PI)*sin(v*PI),(v-.5)*.38],5,5)
  // Every stair, once, in chalk: forty-one fives and one over.
  const w=wall(-1).at(-2.36,0,0);w.box('oak',walnut,0,.98,.03,.78,1.36,.03);w.box('plain',0x23282a,0,1.02,.047,.7,1.28,.008)
  for(let i=0;i<206;i++){const g=floor(i/5),k=i%5,x=-.29+(g%6)*.112,y=2.17-floor(g/6)*.155,z=.0545;if(k<4)w.box('plain',chalk,x+k*.017,y-.05+.004*sin(i*7),z,.004,.095,.001);else{w.face('plain',chalk,[x-.012,y-.035,z],[x-.012,y-.042,z],[x+.066,y+.026,z],[x+.066,y+.033,z],1);w.face('plain',chalk,[x-.012,y-.042,z],[x+.066,y+.026,z],[x+.066,y+.033,z],[x-.012,y-.035,z],1)}}
 },
 // The Founder drank from this cup. And every Tuesday he stood in line for bread.
 crown(b,{bar,wall}){
  const u=b.at(bar.x+bar.w*.39,1.131,bar.z+.08);lathe(u,'oak',walnut,0,0,0,[[.155,0],[.16,.012],[.15,.03],[.13,.036],[.0001,.038]],18);u.put('chalice',0,.038,0,.6,1.05)
  lathe(u,'glass',0xdfeef0,0,.038,0,[[.12,0],[.122,.15],[.11,.24],[.08,.3],[.035,.335],[.0001,.345]],20);lathe(u,'glass',0xf4fbff,0,.38,0,[[.0001,0],[.016,.008],[.018,.02],[.0001,.036]],10);u.box('brass',brass,0,.004,.166,.11,.022,.006)
  // A book the size of a door, open at its one name.
  const k=b.at(bar.x-.88,1.131,bar.z+.06,.08);k.box('oak',0x5a2320,0,0,0,.98,.02,.62)
  for(const f of sides)hide(k,'plain',0xf0e6cf,(p,v)=>[f>0?p*.47:-.47+p*.47,.024+.05*sin(PI*(f>0?p*.86+.14:1-(p*.86)))**.6,.29-v*.58],7,1)
  const name=k.at(-.24,.078,.02);for(const [i,w] of [.18,.03].entries())name.box('plain',0x4a3222,i*.12-.02,0,0,w,.001,.012)
  k.tube('canvas',0xa83238,[[.01,.08,.28],[.02,.05,.33],[.03,-.02,.35],[.02,-.14,.35]],.011,5)
  // The hatch, with the last of today's bread, and its little door.
  const w=wall(1).at(-2.36,0,0);w.box('plain',0x1a120d,0,1,.02,.56,.62,.01)
  for(const [x,y,W,H] of [[0,.95,.7,.05],[0,1.61,.7,.06],[-.31,1,.06,.62],[.31,1,.06,.62]])w.box('oak',oak,x,y,.045,W,H,.07)
  w.box('oak',honey,0,.93,.12,.62,.03,.22);w.put('loaf',-.14,.96,.12,.4,.8);w.put('batard',.13,.96,.13,1.3,.7)
  const door=w.at(.34,1.03,.09,-1.15);door.box('oak',0x8a5c38,.27,0,0,.53,.56,.03);for(const y of [.1,.44])door.box('brass',iron,.16,y,.02,.3,.03,.008);door.box('oak',walnut,.27,.26,.02,.5,.03,.01)
  // The receipts on their nail, one sack free for each, and the last one blank.
  for(let i=0;i<7;i++)card(w,-.02+.018*(i%3)-.012*(i%2),1.83+.012*(i%4),.05+.004*i,.15,.2,i===6?0xf5eedd:0xe4d6b4,(i*.37)%.3-.14)
  w.tube('brass',iron,[[0,1.92,.03],[0,1.93,.1]],.005,5)
  const row=wall(1);for(const [i,x] of [-.5,-.29,-.05,.2,.44,2.16,2.38,2.58].entries())print(row,x,1.06+.03*sin(i*2.3)-(i%3===2?.06:0),i%3===2?.82:1.2,i%2?-1:1)
  print(door.at(0,0,.015),.2,.3,1.1,1);print(door.at(0,0,.015),.38,.37,.85,-1)
 },
 // It rings when somebody lies.
 bell(b,{door,Z}){
  const u=b.at(0,2.42,Z-.52),n=6;u.box('oak',walnut,0,.16,0,.62,.035,.06);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.1,h=.42-.045*i;u.cord([[x,.16,0],[x,.07,0]],.003);u.tube('plain',0xc3ccd3,[[x,.07,0],[x,.07-h,0]],.013,9)}
  u.cord([[0,.16,.0],[0,-.05,.035]],.003);lathe(u,'oak',honey,0,-.11,.035,[[.0001,0],[.03,.01],[.034,.03],[.03,.05],[.0001,.06]],10);for(const f of sides)u.cord([[f*.28,.19,0],[f*.28,.62,0]],.006)
 },
 // They put it in crooked and said it would settle.
 pine(b,{ceiling,bar,table}){
  const o=table.x>0?1:-1,x=o*.62,z=-1.2,p=[[x-.12,0,z+.1],[x+.05,ceiling*.5,z-.02],[x+.24,ceiling-.1,z-.12]];b.tube('oak',0xa8764a,p,t=>.17-.03*t,14)
  for(const t of [.1,.36,.62,.88])b.tube('brass',wrought,[t-.012,t+.012].map(q=>[x-.12+.36*q,ceiling*q-.06*q,z+.1-.22*q]),.185-.03*t,14)
  lathe(b,'oak',walnut,x-.12,0,z+.1,[[.3,0],[.31,.05],[.24,.09],[.18,.1]],14);for(let i=0;i<5;i++){const a=i/5*tau+.4,t=.52;b.tube('oak',honey,[[x+.07,ceiling*t,z-.03],[x+.07+.27*cos(a),ceiling*t+.03,z-.03+.27*sin(a)]],.014,6)}
 },
 // And it was only the one eel.
 tarn(b){
  const w=b.at(0,2.08,.04);w.box('oak',walnut,0,0,.05,.86,.42,.08);w.box('plain',0x2d4a48,0,.03,.093,.78,.36,.004)
  w.tube('plain',0x3d4430,[[-.33,.17,.12],[-.2,.26,.125],[-.05,.17,.13],[.1,.12,.13],[.22,.2,.125],[.33,.24,.12]],t=>.034*sin(min(1,.12+t*.95)*PI)**.45*(1-.5*t)+.004,9,(q,t)=>.8+.3*sin(t*60));w.tube('plain',0xf2ead0,[[-.315,.19,.147],[-.312,.19,.149]],.006,6)
  for(const x of [-.36,-.1,.28])for(let i=0;i<3;i++)w.tube('plain',0x5f8a4a,[[x+i*.03,.04,.1],[x+i*.03+.02*sin(i+x*9),.2,.105],[x+i*.03,.3-.04*i,.1]],.004,4)
  w.box('brass',brass,0,-.05,.1,.2,.05,.006);for(const [x,y,W,H] of [[0,-.0,.9,.045],[0,.4,.9,.045],[-.43,0,.045,.44],[.43,0,.045,.44]])w.box('oak',honey,x,y,.11,W,H,.05)
 },
 // Now she rings for supper.
 drift(b,{bar}){
  const u=b.at(bar.x+bar.w*.36,1.131,bar.z+.04);for(const f of sides)u.beam('oak',walnut,[f*.24,0,0],[f*.17,.5,0],.055);u.box('oak',walnut,0,.48,0,.46,.055,.07);u.put('bell',0,.5-.36,0,0,.62);u.box('oak',walnut,0,0,0,.6,.03,.22)
  u.cord([[0,.17,.02],[.01,.1,.05],[0,.05,.08]],.008)
 },
 // One spark. And then the curtains.
 powder(b,{bar}){
  // Ivy's little felt shoes. A copper stitch on each toe, no nails in the soles.
  const tray=b.at(bar.x-.82,1.131,bar.z+.08,-.16)
  tray.box('oak',walnut,0,0,0,.39,.035,.26)
  for(const f of sides){
   const c=tray.at(f*.08,.035,0,f*.19)
   c.box('canvas',0x8f231a,0,0,.015,.111,.067,.173)
   c.box('canvas',0xb63725,0,.066,-.022,.11,.067,.098)
   c.box('plain',soot,0,.132,-.022,.077,.004,.072)
   for(const y of [.077,.11])c.box('canvas',chalk,0,y,.03,.081,.008,.01)
   c.box('brass',brass,0,.068,.075,.074,.004,.008)
  }
 },
 ash(b,{wall}){
  const w=wall(-1).at(-2.36,1.2,0);w.box('oak',walnut,0,0,.03,.66,.92,.03);w.box('plain',0xe5dcc4,0,.05,.047,.56,.82,.006)
  const edge=u=>.3+.13*sin(u*7+.6)+.05*sin(u*23);for(let i=0;i<14;i++){const p=(q,y)=>[-.22+.44*(i+q)/14,y,.062+.012*sin((i+q)*1.7)],a=edge(i/14),c=edge((i+1)/14);w.face('canvas',0xc2563f,p(0,a+.07),p(1,c+.07),p(1,.8),p(0,.8),.8+.2*sin(i*1.7));w.face('canvas',0x2a1c17,p(0,a),p(1,c),p(1,c+.08),p(0,a+.08),1)}
  for(const [x,y,W,H] of [[0,-.02,.72,.05],[0,.89,.72,.05],[-.34,0,.05,.92],[.34,0,.05,.92]])w.box('oak',honey,x,y,.06,W,H,.05)
  w.box('brass',brass,0,.08,.056,.22,.055,.005)
 }
}
export function keepsakes(b,p,l){
 const it=own[l.port.id];if(!it)return
 const {room,w,d}=p,{hearth,bar,table,door,ceiling}=room,X=w/2,Z=d/2,out=hearth.x>0?1:-1
 // Things that belong to the fire are measured from it, and all else from the
 // middle of the room. A wall faces +z in its own frame, with x towards the door
 // on the right hand side and away from it on the left.
 const fireside=new Set(['west','oak','veil','elm','lamp','rook','white','tarn']),wall=f=>b.at(f*(X-.344),0,0,-f*PI/2)
 const counter=(room.pit||room.vault)&&l.port.id!=='kiln'?b.at(bar.x,0,bar.z,bar.a):b
 it(fireside.has(l.port.id)?b.at(hearth.x,0,hearth.z):counter,{fire:{out},bar:counter!==b?{...bar,x:0,z:0}:bar,table,door,ceiling,X,Z,wall})
}
