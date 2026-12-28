import './handiwork.css'
import * as T from 'three'
import {single} from './props.js'
import {Mason} from './portsMason.js'
import {district} from '../shared/streets.js'
import {drum,verdict,lead,words,order,weigh,seized,stack,hollow,heard} from '../shared/handiwork.js'
// The pages of a story that are done with the hands: a drum to beat and a silence
// to leave, two words on a pan, a brick that knocks back, a bowl over a flame, a
// green glass to turn and a lump of slag to break. The journal still tells all of
// them to whoever would rather read.
const {sin,cos,hypot,abs,min,max,exp,PI,floor,atan2}=Math
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
const paint=new Map(),mat=(name,o)=>{let m=paint.get(name);if(!m)paint.set(name,m=new T.MeshStandardMaterial({name,...o}));return m}
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
// A straight stick from here to there.
const A=new T.Vector3(),B=new T.Vector3(),UP=new T.Vector3(0,1,0)
const rod=(a,b,r,m,R=r)=>{A.set(...a);B.set(...b).sub(A);const o=mesh(new T.CylinderGeometry(R,r,B.length(),10),m);o.quaternion.setFromUnitVectors(UP,B.clone().normalize());o.position.copy(A).addScaledVector(B,.5);return o}
const wood=()=>mat('Handiwork oak',{color:0x7a5232,roughness:.82}),dark=()=>mat('Handiwork iron',{color:0x34302c,roughness:.5,metalness:.7}),brass=()=>mat('Handiwork brass',{color:0xc79a4a,roughness:.34,metalness:.85})
function picture(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new (o.lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({map:t,...o.m});m.userData.mine=true;return m}
// Carpentry, in the same boards as everything else in town.
const build=(g,root,draw)=>{const b=new Mason({},{});draw(b);const o=b.finish(g.sites.palette);o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});root.add(o);return o}
const card=()=>document.getElementById('handiwork')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'handiwork',innerHTML:'<p></p><div class="row"></div><s></s>'}))

// Each of these sets something down and says what a hand can do with it. on: the
// thing has been begun. Every one of them ends in say.read() or say.choose(n).
const acts={
 // --- Drumskin ------------------------------------------------------------------
 'thorn/stroke':{role:'court',side:.95,out:1.15,ask:'“The drum, if you please. The whole yard is waiting.”',make(root,say){
  const red=mat('Drum shell',{color:0x8c2a20,roughness:.55}),rope=mat('Drum cord',{color:0xd9c9a2,roughness:.9}),hide=mat('Drum skin',{color:0xe6d6b4,roughness:.78}),top=.86
  root.add(mesh(new T.CylinderGeometry(.3,.285,.46,32,1,true),red,0,top-.24,0))
  for(const y of [top-.015,top-.455]){const h=mesh(new T.TorusGeometry(.304,.02,8,36),brass(),0,y,0);h.rotation.x=PI/2;root.add(h)}
  const skin=mesh(new T.CircleGeometry(.297,36),hide,0,top,0);skin.rotation.x=-PI/2;root.add(skin)
  const at=(i,y)=>{const a=i/16*2*PI;return [.315*cos(a),y,.315*sin(a)]};for(let i=0;i<16;i++)root.add(rod(at(i,i%2?top-.03:top-.44),at(i+1,i%2?top-.44:top-.03),.006,rope))
  for(let i=0;i<3;i++){const a=i/3*2*PI+PI/6;root.add(rod([.2*cos(a),top-.44,.2*sin(a)],[.36*cos(a),0,.36*sin(a)],.02,wood()))}
  const sticks=[-1,1].map(e=>{const g=new T.Group();g.add(rod([0,0,0],[0,0,-.36],.013,wood(),.009),mesh(new T.SphereGeometry(.022,12,10),wood(),0,0,-.37));root.add(g);return {e,g,hit:-9}})
  const goose=single('goose');goose.position.set(-1.05,0,.1);goose.rotation.y=.9;root.add(goose);let n=0,last=0,hop=-9,over=false
  const said=['The goose looks up','The guard has a hand on the cart','Lord Thorn watches from his chair','Somebody in the yard is counting too','<em>One more for the gate</em>','The guard takes his hand off the cart','Lord Thorn stands to read the charge','“Fire!” Somebody runs for the well']
  const face=(text,k)=>say.card(text,Array.from({length:drum.most},(_,i)=>[i<n,['gate','rope','fire'][i-5]||'']),k)
  return {
   verb:on=>on?'Beat the drum':'Take up the sticks',at:[[0,top,0]],far:2.5,
   use(on,t){
    if(over)return;if(!on){n=0;last=t;face('<em>Six opens the gate  ·  Seven calls the hangman  ·  Eight is for a fire</em>');return true}
    n++;last=t;hop=t;sticks[n%2].hit=t;say.sound('knock',{v:1.1,rate:.46});say.sound('thump',{v:.8,rate:.62});say.shake(.07);face(said[n-1],1)
    if(n>=drum.most)over=t
   },
   update(dt,t,on){
    for(const s of sticks){const k=t-s.hit,up=on?1:0,lift=k<.09?k/.09:exp(-(k-.09)*7);s.up=(s.up||0)+(up-(s.up||0))*min(1,dt*6);const u=s.up;s.g.position.set(s.e*(.1+.05*u),top+.018+.17*u,.17+.17*u);s.g.rotation.set(u*(k<.6?.34-.86*lift*(k<.09?1:1):.34),s.e*(.5-.25*u),0);if(k<.6)s.g.position.y-=.05*lift*u}
    skin.position.y=top-.012*exp(-(t-hop)*16)*cos((t-hop)*70);const h=max(0,1-(t-hop)/.34);goose.position.y=.16*sin(PI*h)*(h>0?1:0);goose.rotation.y=.9+.5*sin(n*2.4)
    if(!on)return
    const left=1-(t-last)/drum.quiet
    if(!over&&n>=drum.least)face(said[n-1],max(0,left))
    if(!over&&n&&left<=0){if(verdict(n)<0){n=0;last=1e9;face('<em>Nobody moves. The clerk turns his glass over. From the beginning</em>')}else over=t}
    if(over&&t-over>.7){say.choose(verdict(n));over=false;n=0;last=1e9}
   },state:()=>({beats:n})
  }
 }},
 // --- A Pound of Silence -----------------------------------------------------------
 'cairn/guess':{role:'market',side:.95,out:1.2,make(root,say,g){
  const top=.84,lift=.56,arm=.27,drop=.36,beam=new T.Group(),pans=[],type=mat('Type metal',{color:0x8d9297,roughness:.42,metalness:.75})
  build(g,root,b=>{for(let i=0;i<4;i++)b.box('oak',[0xa9774a,0xb07f50,0x9f6f44,0xab7a4c][i],0,top-.045,(i-1.5)*.142,1.02,.045,.138);for(const x of [-.4,.4]){b.box('oak',0x7a5232,x,top-.1,0,.05,.055,.5);for(const z of [-.2,.2])b.beam('oak',0x84593a,[x,top-.09,z],[x*1.1,0,z*1.25],.05);b.beam('oak',0x7a5232,[x*1.06,.28,-.225],[x*1.06,.28,.225],.035)}b.beam('oak',0x7a5232,[-.42,.28,0],[.42,.28,0],.035)})
  root.add(mesh(new T.CylinderGeometry(.075,.095,.025,24),brass(),0,top+.012,-.1),rod([0,top,-.1],[0,top+lift,-.1],.012,brass()),mesh(new T.SphereGeometry(.024,14,10),brass(),0,top+lift+.02,-.1))
  beam.position.set(0,top+lift,-.1);beam.add(rod([-arm,0,0],[0,.014,0],.007,brass(),.011),rod([0,.014,0],[arm,0,0],.011,brass(),.007));root.add(beam)
  for(const e of [-1,1]){const p=new T.Group(),dish=mesh(new T.LatheGeometry([[0,0],[.07,.003],[.11,.016],[.128,.036]].map(v=>new T.Vector2(...v)),28),brass());dish.material.side=T.DoubleSide;dish.position.y=-drop;p.add(dish);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;p.add(rod([0,0,0],[.125*cos(a),.034-drop,.125*sin(a)],.0022,brass()))}root.add(p);pans.push({e,p})}
  const plate=(text,w,h,size)=>picture(w,h,(x)=>{x.fillStyle='#a9aeb2';x.fillRect(0,0,w,h);x.strokeStyle='#63686c';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#22262a';x.font='700 '+size+'px Cinzel, Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+4)},{lit:true,m:{roughness:.5,metalness:.35}})
  const six=plate('VI',128,128,84),weight=mesh(new T.CylinderGeometry(.045,.052,.075,24),dark());const tag=mesh(new T.CircleGeometry(.036,24),six,0,.0385,0);tag.rotation.x=-PI/2;weight.add(tag);root.add(weight)
  const blocks=words.map((w,i)=>{const long=.1+.018*w.length*.5,g=new T.BoxGeometry(long,.05,.07),p=plate(w.toUpperCase(),256,112,76),q=plate(w.toUpperCase(),256,96,66),o=mesh(g,[type,type,p,type,q,type]);root.add(o);return {w,o,i,on:false,k:1,from:[0,0,0],home:[(i-1)*.25,top+.026,.17]}})
  let tip=0,spin=0,sure=-1
  const on=()=>blocks.filter(b=>b.on),place=b=>{if(!b.on)return b.home;const p=pans[1].p.position,i=on().indexOf(b);return [p.x+(i?.006:-.004),p.y-drop+.031+.051*i,p.z+(i?.004:0)]}
  const tell=()=>{const l=on().map(b=>b.w),d=weigh(l)-seized;say.card(l.length?'<em>'+l.join(' and ')+'</em>  ·  '+(d?abs(d)+(d<0?' too light':' too heavy'):'six on the nose'):'<em>Two words. The censor took six</em>')}
  return {
   list:()=>[...blocks.map(b=>({b,p:b.o.position.toArray()})),...(on().length===2?[{hand:true,p:[pans[1].p.position.x,top+lift-.1,-.1]}]:[])],
   at:[[0,top+.2,0]],far:2.4,
   verb:(on_,s)=>!s?'Weigh the missing words':s.hand?'Order “'+on().map(b=>b.w).join('” and “')+'”':'“'+s.b.w[0].toUpperCase()+s.b.w.slice(1)+'”  ·  '+(s.b.on?'back on the table':'onto the pan'),
   use(begun,t,s){
    if(!s)return tell(),true
    if(s.hand){sure=order(on().map(b=>b.w));say.sound('coin',{v:.5});say.choose(sure);return true}
    const b=s.b;if(!b.on&&on().length===2){say.note('Two words, and no more');return true}
    b.from=b.o.position.toArray();b.on=!b.on;b.k=0;say.sound('metal',{v:.4,rate:1.5-.12*lead[b.w]});tell();return true
   },
   update(dt,t){
    const d=weigh(on().filter(b=>b.k>.85).map(b=>b.w))-seized,want=max(-1,min(1,d/5))*.3;spin+=((want-tip)*26-spin*3.1)*dt;tip+=spin*dt;beam.rotation.z=-tip
    for(const {e,p} of pans)p.position.set(e*arm*cos(tip),top+lift-e*arm*sin(tip),-.1),p.rotation.z=spin*.12
    const l=pans[0].p.position;weight.position.set(l.x,l.y-drop+.044,l.z)
    for(const b of blocks){b.k=min(1,b.k+dt*2.4);const p=place(b),k=ease(b.k);b.o.position.set(...p.map((v,i)=>b.from[i]+(v-b.from[i])*k+(i===1&&b.k<1?.14*sin(PI*k):0)));b.o.rotation.y=b.on?.12:(b.i-1)*-.06}
   },begin(){for(const b of blocks)b.from=[...b.home]},state:()=>({on:on().map(b=>b.w),tip:+tip.toFixed(3)})
  }
 }},
 // --- The Hollow Brick ----------------------------------------------------------------
 'kiln/sample':{role:'market',side:1.05,out:1.2,ask:'“One of these has something in it. Knuckles, not a hammer. You will know.”',make(root,say,g){
  const L=.225,H=.085,D=.11,base=.62,clay=['#a8553a','#9a4833','#b56a4c'].map((c,k)=>picture(160,96,x=>{x.fillStyle=c;x.fillRect(0,0,160,96);for(let i=0;i<520;i++){const a=sin(i*12.9898+k*7)*43758.5453,b=sin(i*78.233+k*3)*24634.6345,u=(a-floor(a))*160,v=(b-floor(b))*96,s=.6+2.4*abs(sin(i*3.7))**5;x.fillStyle=i%3?'rgba(60,20,12,.32)':'rgba(236,180,140,.3)';x.beginPath();x.ellipse(u,v,s*1.5,s,i,0,7);x.fill()}for(let i=0;i<5;i++){x.fillStyle='rgba(50,24,20,.13)';x.beginPath();x.ellipse(30+i*31*(k+1)%160,20+i*23%90,26,11,i,0,7);x.fill()}x.strokeStyle='rgba(40,16,10,.4)';x.lineWidth=5;x.strokeRect(0,0,160,96)},{lit:true,m:{roughness:.95}})),geo=new T.BoxGeometry(L-.008,H-.007,D),bricks=[],secret=hollow(g.p.id)
  build(g,root,b=>{for(let i=0;i<3;i++)b.box('oak',[0x9a6c44,0xa67548,0x916440][i],0,base-.045,-.19+i*.14,1.4,.045,.135);for(const x of [-.55,.55]){b.box('oak',0x76502f,x,base-.11,-.05,.07,.065,.4);for(const z of [-.2,.1])b.beam('oak',0x84593a,[x,base-.1,z],[x*1.06,0,z*1.3-.02],.055)}})
  for(let y=0;y<stack.up;y++)for(let x=0;x<stack.across;x++){const i=y*stack.across+x,X=(x-(stack.across-1)/2)*L+(y%2?.05:-.05),Y=base+H/2+y*H;root.add(mesh(geo,clay[(i*7+1)%3],X+.02,Y,-.13));const o=mesh(geo,clay[(i*5+y)%3],X,Y,0);o.rotation.y=.03*sin(i*4.7);root.add(o);bricks.push({i,o,x:X,y:Y,k:0,hit:-9})}
  // What lives in it: a clay bird on a nail.
  const bird=new T.Group(),pale=mat('Clay bird',{color:0xd9b48a,roughness:.85});bird.add(mesh(new T.SphereGeometry(.02,12,10),pale),mesh(new T.SphereGeometry(.012,10,8),pale,0,.018,.014));const beak=mesh(new T.ConeGeometry(.005,.014,8),pale,0,.017,.03);beak.rotation.x=PI/2;bird.add(beak);bird.visible=false;root.add(bird)
  let found=false,out=0
  return {
   list:()=>out?[]:bricks.map(b=>({b,p:[b.x,b.y,.05]})),at:[[0,base+.13,.05]],far:2.3,
   verb:(on,s)=>!s?'Knock on the bricks':found&&s.b.i===secret?'Lift it out':'Knock',
   use(on,t,s){
    if(!s)return say.card('<em>One of them is hollow. Knock, and listen</em>'),true
    if(found&&s.b.i===secret){out=t;say.sound('stone',{v:.7,rate:.9});say.card('');return true}
    const h=heard(s.b.i,secret);s.b.hit=t
    if(h==='hollow'){found=true;say.sound('knock',{v:.9,rate:1.35});say.later(.34,()=>say.sound('knock',{v:.45,rate:2.1}));say.later(.5,()=>say.sound('knock',{v:.4,rate:2.1}));say.card('Something in there knocked back')}
    else{say.sound('stone',{v:.55,rate:h==='near'?1.5:1});say.card(h==='near'?'<em>That one rang a little. It has a neighbour</em>':'<em>Solid all the way through</em>')}
    return true
   },
   update(dt,t){
    for(const b of bricks)b.o.position.set(b.x,b.y,-.006*exp(-(t-b.hit)*14))
    if(!out)return
    const k=ease((t-out)/.9),b=bricks[secret];b.o.position.set(b.x,b.y+.1*k,.24*k);b.o.rotation.x=-.5*k
    bird.visible=true;bird.position.set(b.x,b.y-.004+.0*k,-.045);bird.rotation.x=.4*sin((t-out)*7)*exp(-(t-out)*.35)
    if(t-out>.9&&!b.told){b.told=1;say.sound('knock',{v:.4,rate:2.2});say.later(.3,()=>say.sound('knock',{v:.35,rate:2.2}))}
    if(t-out>2.2&&!b.read){b.read=1;say.read()}
   },state:()=>({secret,found,out:!!out})
  }
 }},
 // --- The Ninth Bowl ---------------------------------------------------------------------
 'bowls/sink':{thing:true,make(root,say){
  const bowl=new T.Group(),model=single('bowl',{close:true});model.scale.setScalar(1.05);bowl.add(model);root.add(bowl)
  const m=picture(256,256,x=>{
   x.translate(128,128);const glow=x.createRadialGradient(0,0,8,0,0,126);glow.addColorStop(0,'rgba(255,196,104,1)');glow.addColorStop(.72,'rgba(240,150,60,.9)');glow.addColorStop(1,'rgba(200,100,30,0)');x.fillStyle=glow;x.fillRect(-128,-128,256,256);x.strokeStyle='#4a1f0a';x.fillStyle='#4a1f0a';x.lineCap='round';x.lineWidth=4
   x.beginPath();x.moveTo(-84,34);x.quadraticCurveTo(-60,72,0,72);x.quadraticCurveTo(60,72,84,34);x.closePath();x.stroke()
   // Nine of them, getting out. The smallest has a star.
   for(let i=0;i<9;i++){const X=-72+i*18,s=i===8?.62:1,Y=30-(i>5?(i-5)*13:0);x.beginPath();x.arc(X,Y-34*s,5*s,0,7);x.stroke();x.beginPath();x.moveTo(X,Y-28*s);x.lineTo(X,Y-12*s);x.moveTo(X-7*s,Y-22*s);x.lineTo(X+7*s,Y-(i%2?27:18)*s);x.moveTo(X,Y-12*s);x.lineTo(X-5*s,Y);x.moveTo(X,Y-12*s);x.lineTo(X+5*s,Y);x.stroke()}
   x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?5:12;x.lineTo(84+r*cos(a),-36+r*sin(a))}x.fill()
  },{m:{transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}})
  const under=new T.Mesh(new T.CircleGeometry(.062,32),m);under.rotation.x=PI/2;under.position.y=-.003;bowl.add(under);let k=0,done=0
  return {
   hold:'Hold it over the flame',begin(){say.card('<em>There is something under the glaze</em>','',.001)},
   update(dt,t,on,holding){
    k=max(0,min(1,k+(done||on&&holding?dt/2.1:-dt/1.1)));const e=ease(k);bowl.position.set(.02-.19*e,.54+.3*e,.03-.1*e);bowl.rotation.set(-1.32*e+.02*sin(t*2.1)*e,.4*(1-e),.03*sin(t*1.7)*e);m.opacity=ease((k-.45)/.5)*(.92+.08*sin(t*13))
    if(on&&!done)say.card(k>.5?'Scratches. Little people':'<em>There is something under the glaze</em>','',max(.001,k))
    if(on&&!done&&k>=1){done=t;say.sound('mark',{v:.4});say.card('Nine of them, getting out of a boat')}
    if(done&&t-done>1.9){done=0;k=1;say.read()}
   },state:()=>({k:+k.toFixed(2),done:!!done})
  }
 }},
 // --- Moths at Noon -------------------------------------------------------------------------
 'lamp/lens':{thing:true,make(root,say){
  const R=.19,glass=new T.Group();glass.position.set(0,1.2,.2);root.add(glass);const ring=mesh(new T.TorusGeometry(R,.013,10,44),brass()),stand=mesh(new T.TorusGeometry(R+.022,.009,8,30,PI),dark(),0,1.2,.2);stand.rotation.z=PI;root.add(stand,rod([0,.74,.2],[0,1.2-R-.02,.2],.013,dark()));for(let i=0;i<4;i++)ring.add(mesh(new T.SphereGeometry(.014,10,8),brass(),(R+.01)*cos(i*PI/2),(R+.01)*sin(i*PI/2),0))
  const m=picture(512,512,x=>{
   x.translate(256,256);const g=x.createRadialGradient(0,20,20,0,0,250);g.addColorStop(0,'#d6ffd0');g.addColorStop(.55,'#5fc98a');g.addColorStop(1,'#1d5a44');x.fillStyle=g;x.beginPath();x.arc(0,0,254,0,7);x.fill()
   x.fillStyle='rgba(9,38,30,.9)';x.beginPath();x.moveTo(-150,70);x.quadraticCurveTo(-120,132,-20,134);x.quadraticCurveTo(110,134,158,58);x.lineTo(120,72);x.closePath();x.fill()
   x.lineWidth=9;x.strokeStyle='rgba(9,38,30,.9)';for(const [X,h] of [[-70,170],[22,205],[98,140]]){x.beginPath();x.moveTo(X,76);x.lineTo(X+4,76-h);x.stroke();for(const [a,w] of [[.28,40],[.6,31],[.86,22]]){const y=76-h*a;x.fillStyle='rgba(9,38,30,.78)';x.beginPath();x.moveTo(X-w,y);x.quadraticCurveTo(X+10,y+14,X+w,y);x.lineTo(X+w*.8,y-h*.22);x.quadraticCurveTo(X+8,y-h*.16,X-w*.8,y-h*.22);x.closePath();x.fill()}}
   x.strokeStyle='rgba(214,255,226,.45)';x.lineWidth=5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-190+i*14,150+i*16);x.quadraticCurveTo(0,128+i*17,190-i*14,150+i*16);x.stroke()}
   x.strokeStyle='rgba(240,255,244,.6)';x.lineWidth=2;x.beginPath();x.moveTo(-250,-40);x.lineTo(-60,-96);x.lineTo(60,-20);x.lineTo(248,-70);x.moveTo(-60,-96);x.lineTo(-20,-250);x.stroke()
  },{m:{transparent:true,opacity:.94,side:T.DoubleSide,toneMapped:false}})
  const disc=new T.Mesh(new T.CircleGeometry(R,48),m);glass.add(disc,ring)
  const wing=picture(64,48,x=>{x.fillStyle='#d3dcc0';for(const e of [-1,1]){x.beginPath();x.ellipse(32+e*13,18,14,10,e*.5,0,7);x.fill();x.beginPath();x.ellipse(32+e*9,33,9,8,-e*.4,0,7);x.fill()}x.fillStyle='#6d6a4a';x.fillRect(30.5,10,3,28)},{m:{transparent:true,depthWrite:false,side:T.DoubleSide}}),fleet=Array.from({length:12},(_,i)=>{const o=new T.Mesh(new T.PlaneGeometry(.05,.037),wing);o.visible=false;root.add(o);return {o,a:i*2.4,r:.03+.012*i,s:.7+.06*(i%5)}})
  let a=PI,v=0,done=0,click=0
  const off=()=>abs(atan2(sin(a),cos(a)))
  return {
   hold:'Turn the glass',begin(){say.card('<em>A ship, and she is upside down</em>')},
   update(dt,t,on,holding){
    v+=((on&&holding&&!done?.42+.95*min(1,max(0,off()-.12)/.7):0)-v)*min(1,dt*(holding?6:10));a+=v*dt;glass.rotation.z=a+(done?0:.02*sin(t*1.3));click+=v*dt;if(click>.26){click=0;say.sound('metal',{v:.12,rate:2.2})}
    if(on&&!done){say.card(off()<.24?'There. Let go':off()<1?'She is coming upright':'<em>A ship, and she is upside down</em>');if(off()<.24&&!holding&&v<.12){done=t;say.sound('glint',{v:.6});say.card('The sails are moving')}}
    if(done){a-=atan2(sin(a),cos(a))*min(1,dt*6);m.opacity=.94-.3*ease((t-done)/1.5)}
    for(const f of fleet){const k=done?(t-done)*f.s-.1:0;f.o.visible=k>0;if(k>0){const r=f.r+.34*k,b=f.a+k*1.7;f.o.position.set(r*sin(b),1.2+.1*sin(b*2.3)+.33*k,.22+.3*k+.1*cos(b));f.o.rotation.set(-.5,b,.5*sin(k*5));f.o.scale.set(.35+.65*abs(cos(t*19+f.a)),1,1)}}
    if(done&&t-done>2.4&&!disc.read){disc.read=1;say.read()}
   },state:()=>({off:+off().toFixed(2),done:!!done})
  }
 }},
 // --- Cold Iron --------------------------------------------------------------------------------
 'ash/forge':{thing:true,make(root,say){
  const crust=mat('Slag',{color:0x2e2a28,roughness:.7,metalness:.35}),g=new T.IcosahedronGeometry(.13,2),p=g.attributes.position;for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i);const k=1+.16*sin(A.x*61+A.y*37)+.1*sin(A.z*83-A.x*29);p.setXYZ(i,A.x*k*1.25,A.y*k*.8,A.z*k)}g.computeVertexNormals()
  const lump=mesh(g,crust,-.02,.8,0),mould=mesh(new T.BoxGeometry(.2,.035,.12),dark(),-.02,.735,0);mould.visible=false;root.add(lump,mould);const etch=new T.Mesh(new T.PlaneGeometry(.18,.1),picture(256,144,x=>{x.fillStyle='#2a2623';x.fillRect(0,0,256,144);x.strokeStyle='#d8903e';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(128,132);x.lineTo(128,84);for(const e of [-1,1]){x.moveTo(128,96);x.quadraticCurveTo(128+e*56,92,128+e*78,30);for(const [a,b,c,d] of [[36,82,30,44],[58,66,56,26],[72,44,98,34]]){x.moveTo(128+e*a,b);x.lineTo(128+e*c,d)}}x.stroke()}));etch.rotation.x=-PI/2;etch.position.y=.0185;mould.add(etch)
  const chips=Array.from({length:14},(_,i)=>{const o=mesh(new T.TetrahedronGeometry(.016+.012*((i*7)%5)/5),crust);o.visible=false;root.add(o);return {o,t:-9,v:[0,0,0]}});let hits=0,hit=-9,done=0
  return {
   tap:()=>hits<3?'Break the slag':null,begin(){say.card('<em>Something is in it</em>',[0,1,2].map(()=>[false,'']))},
   use(on,t){
    if(!on)return true;if(t-hit<.45||hits>2)return;hits++;hit=t;say.sound('pick',{v:.9,rate:1.05-.06*hits});say.shake(.1);say.swing();say.card(['A crack, right across','It is hollow','A mould. For something with antlers'][hits-1],[0,1,2].map(i=>[i<hits,'']))
    chips.slice((hits-1)*4,(hits-1)*4+6).forEach((c,i)=>{c.t=t;c.v=[.9*sin(i*2.4+hits),1.5+.3*(i%3),.9*cos(i*2.4+hits)]});if(hits===3)done=t
   },
   update(dt,t){
    lump.visible=hits<3;mould.visible=hits>=3;lump.scale.setScalar(1-.14*hits);lump.rotation.y=hits*.7;lump.position.y=.8+.012*exp(-(t-hit)*20)
    for(const c of chips){const k=t-c.t;c.o.visible=k<1.4;if(k<1.4){const y=.8+c.v[1]*k-4.9*k*k;c.o.position.set(c.v[0]*k*.8,max(.02,y),c.v[2]*k*.8);if(y>.02)c.o.rotation.set(k*9,k*7,0)}}
    if(done&&t-done>1.7){done=0;say.read()}
   },state:()=>({hits})
  }
 }}
}
export const handled=Object.keys(acts)

export function makeHandiwork(scene,chart,g){
 const base=new T.Group();base.name='Handiwork';scene.add(base)
 const done=new Set();let set=null,looked=-9,on=false,then=null,queue=[],tapped=-9,shown='',from=null
 const el=typeof document==='undefined'?null:card()
 // The card over the work: a line, a row of marks, and how much is left of something.
 function write(text,marks,k){
  if(!el)return;const now=text+JSON.stringify(marks||'');if(now!==shown){shown=now;el.querySelector('p').innerHTML=text;el.querySelector('.row').innerHTML=(marks||[]).map(([n,c])=>'<i class="'+c+(n?' in':'')+'"></i>').join('');el.classList.toggle('on',!!text)}
  el.style.setProperty('--k',k?max(0,min(1,k)).toFixed(3):0)
 }
 const hush=()=>{on=false;then=null;from=null;write('')}
 const world=p=>{const c=cos(set.a),s=sin(set.a);return {x:set.x+p[0]*c+p[2]*s,y:set.y+p[1],z:set.z-p[0]*s+p[2]*c}}
 const say={
  card:write,note:t=>g.note(t),shake:n=>g.shake?.(n),swing(){if(!g.swing)g.swing=.001},later:(s,f)=>queue.push({at:g.clock+s,f}),
  sound:(k,o={})=>set&&g.sound?.emit?.(k,{...o,at:{x:set.x,y:set.y+1,z:set.z}}),
  // It has been done, and now there is something to read.
  read(){const f=then,k=set?.key;hush();done.add(k);if(f)f();else g.quests.read(k)},
  choose(line){const k=set?.key;hush();g.quests.settle(k,line)}
 }
 const free=(town,x,z)=>[[0,0],[.42,0],[-.42,0],[0,.42],[0,-.42]].every(([a,b])=>!town.blocked(x+a,z+b))
 // Beside whoever it belongs to, on whichever side there is room for it.
 function lay(key,entry){
  const act=acts[key],q=g.walker
  if(act.thing){const one=g.questFolk?.of(entry);return one&&{x:one.at.x,y:one.at.y,z:one.at.z,a:one.root.rotation.y}}
  const port=chart.ports.find(p=>p.id===entry.page.at.split('.')[0]);if(hypot(port.x-q.x,port.z-q.z)>700)return null
  const town=district(chart.source||chart,port),n=town.npc.find(n=>n.role===act.role);if(hypot(n.x-q.x,n.z-q.z)>45)return null
  const f=[sin(n.yaw),-cos(n.yaw)],r=[cos(n.yaw),sin(n.yaw)]
  const lie=(x,z)=>{const l=town.local(x,z);return town.level(l.x,l.z)}
  if(set?.key===key&&set.town===town)return set
  for(const k of [0,.35,-.35,.7,1.05,1.4,1.75,2.1,2.45,2.8])for(const e of [1,-1]){
   const x=n.x+f[0]*(act.out+k)+r[0]*act.side*e,z=n.z+f[1]*(act.out+k)+r[1]*act.side*e,y=lie(x,z),stand=[x+f[0]*.95,z+f[1]*.95]
   if(abs(y-n.y)<1.6&&free(town,x,z)&&!town.blocked(...stand)&&[[.45,.3],[-.45,.3],[.45,-.3],[-.45,-.3]].every(([a,b])=>abs(lie(x+a,z+b)-y)<.04)&&abs(lie(...stand)-y)<.2)return {x,z,y,a:atan2(f[0],f[1]),town}
  }
  return null
 }
 function clear(){if(!set)return;hush();set.root.removeFromParent();set.root.traverse(m=>{if(!m.isMesh||m.geometry.userData.shared)return;m.geometry.dispose();for(const k of [].concat(m.material))if(k.userData.mine)k.map.dispose(),k.dispose()});if(set.town)set.town.blocked=set.keep;set=null}
 function look(){
  const q=g.walker;let key=null,entry=null
  if(q&&!q.swim&&!q.deck)for(const k of handled){const e=g.quests.current(k);if(e){key=k;entry=e;const at=lay(k,e);if(at){if(set?.key===k&&hypot(at.x-set.x,at.z-set.z)<.05)return;if(set&&set.key===k&&on)return;clear();const root=new T.Group();root.position.set(at.x,at.y,at.z);root.rotation.y=at.a;base.add(root);set={key:k,...at,root};if(at.town){const keep=set.keep=at.town.blocked,X=at.x,Z=at.z;at.town.blocked=(x,z)=>hypot(x-X,z-Z)<.5||keep(x,z)}set.act=acts[k].make(root,say,g);set.act.begin&&!acts[k].thing&&set.act.begin();return}}}
  if(g.mode!=='dialog')clear()
 }
 // The nearest of the things in it to the middle of one's eye.
 function aimed(){
  const q=g.walker,P=q.pitch||0,d=[sin(q.yaw)*cos(P),sin(P),-cos(q.yaw)*cos(P)],eye=(q.y||0)+1.67;let best=null
  const see=(s,p,min)=>{const w=world(p),x=w.x-q.x,y=w.y-eye,z=w.z-q.z,l=hypot(x,y,z),k=(x*d[0]+y*d[1]+z*d[2])/l;if(k>min&&(!best||k>best.k))best={s,k,w}}
  for(const s of set.act.list?.()||[])see(s,s.p,.985);if(!best)for(const p of set.act.at||[])see(null,p,.9);return best
 }
 function begin(f,t=g.clock){if(on)return;on=true;then=f||null;from={x:g.walker.x,z:g.walker.z};if(acts[set.key].thing)set.act.begin?.()}
 return {
  update(dt){
   const t=g.clock;for(let i=queue.length-1;i>=0;i--)if(t>=queue[i].at){const [q]=queue.splice(i,1);q.f()}
   if(t-looked>.5){looked=t;look()}
   if(!set)return
   const q=g.walker;if(on&&(!q||q.swim||hypot(q.x-set.x,q.z-set.z)>3.6||g.mode!=='play'))hush()
   if(hypot((q?.x??1e9)-set.x,(q?.z??1e9)-set.z)<40)set.act.update(dt,t,on,on&&(g.holding?.()||t-tapped<.32))
  },
  // E on the page itself, or on whoever has it.
  before(key,entry,f){
   if(!set||set.key!==key||done.has(key)||on)return on&&set?.key===key
   const why=g.quests.why(key);if(why){g.note(why);return true}
   if(acts[key].thing){begin(f);tapped=g.clock;return true}
   const who=entry.spot.who;g.places?.say(who.name,acts[key].ask||entry.page.text,{kind:entry.story.title,time:7});then=f;return true
  },
  near(){
   const q=g.walker;if(!set||done.has(set.key)&&!acts[set.key].role||!q||q.swim||q.deck||g.p.flight)return null
   const act=set.act;if(done.has(set.key))return null
   if(on&&act.hold)return act.state().done?{v:3,busy:true}:{v:3,x:set.x,z:set.z,text:act.hold,hint:'hold',go(){tapped=g.clock}}
   if(on&&act.tap){const text=act.tap();return text?{v:3,x:set.x,z:set.z,text,go(){act.use(true,g.clock)}}:{v:3,busy:true}}
   if(!act.verb||hypot(set.x-q.x,set.z-q.z)>act.far||abs(set.y-q.y)>1.4)return null
   const a=aimed();if(!a&&!(on&&!act.list))return null
   const why=!on&&g.quests.why(set.key);if(why)return {v:1.6,...a.w,still:true,text:'<em class="tale">'+act.verb(false,null)+'</em>  ·  '+why,go:()=>g.note(why)}
   const s=on?a?.s:null;if(on&&act.list&&!s)return null
   return {v:on?3:1.6,...(a?.w||{x:set.x,z:set.z}),text:on?act.verb(true,s):'<em class="tale">'+act.verb(false,null)+'</em>',go(){if(!on){begin(then);act.use(false,g.clock,null)}else act.use(true,g.clock,s)}}
  },
  stop:hush,get busy(){return on},
  state:()=>set?{key:set.key,y:+set.y.toFixed(2),x:+set.x.toFixed(2),z:+set.z.toFixed(2),a:+set.a.toFixed(2),on,...set.act.state?.()}:null,
  // For tests: where one of the things is.
  spots:()=>set?(set.act.list?.()||(set.act.at||[[0,1,0]]).map(p=>({p}))).map(s=>({...world(s.p),name:s.b?.w??s.b?.i??(s.hand?'hand':'')})):[]
 }
}
