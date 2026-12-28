import * as T from 'three'
import {Mason,sides,oak,honey,iron,brass,tau} from './portsMason.js'
import {wrought,worn} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {single} from './props.js'
import {hallOf,shop,stroke,strokeSaid,weights,loads,tilt,words,blowing,blown,colours,hue,riddles} from '../shared/quayRooms.js'
// The things in the five workshops that move when a visitor puts a hand to
// them: a plane, a pair of scales, a press, a pipe of glass and a long table.
const {sin,cos,abs,min,max,PI,hypot,exp,floor,random}=Math,ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
// A small thing made on the spot from the mason's stock.
const make=(g,draw)=>{const b=new Mason({},{});draw(b);const o=b.finish(g.sites.palette);o.traverse(m=>{if(m.isMesh&&!m.isGoods)m.castShadow=true});return o}
const drop=o=>{o.removeFromParent();o.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()})}
const mat=(name,o)=>new T.MeshStandardMaterial({name,...o})

// --- a boat, and the plane that makes it one -----------------------------------
const L=4.5,half=t=>.62*max(0,sin(PI*(.17+.83*t)))**.72,keel=t=>.05*(2*t-1)**2+(t>.82?((t-.82)/.18)**2*.34:0),sheer=t=>.6+.2*(2*t-.86)**2
const skin=(t,u)=>{const a=u*PI/2;return [(t-.5)*L,keel(t)+(sheer(t)-keel(t))*(1-cos(a))**.86,half(t)*sin(a)**.72]}
const frameOf=g=>make(g,b=>{
 const line=Array.from({length:21},(_,i)=>{const t=i/20;return [(t-.5)*L,keel(t)-.03,0]})
 b.tube('oak',0x8a5c38,line,.034,6);b.tube('oak',0x8a5c38,[[L/2,keel(1)-.03,0],[L/2+.05,.62,0],[L/2+.03,sheer(1)+.1,0]],.034,6)
 for(const t of [.1,.26,.42,.58,.74,.88])for(const f of sides)b.tube('oak',0xa77446,Array.from({length:9},(_,i)=>{const [x,y,z]=skin(t,i/8);return [x,y+.012,f*max(0,z-.02)]}),.013,5)
 // The transom, cut from one wide board with a good deal of argument.
 const n=8,e=i=>skin(0,i/n);for(let i=0;i<n;i++){const p=e(i),q=e(i+1);b.face('oak',0x9a6a40,[p[0],p[1],-p[2]],[p[0],p[1],p[2]],[q[0],q[1],q[2]],[q[0],q[1],-q[2]],.95);b.face('oak',0x9a6a40,[p[0]+.02,p[1],p[2]],[p[0]+.02,p[1],-p[2]],[q[0]+.02,q[1],-q[2]],[q[0]+.02,q[1],q[2]],.8)}
})
// One strake of six on either side, each lying a finger's width over the last.
const strake=(g,i)=>make(g,b=>{
 const f=i%2?1:-1,k=i>>1,a=k/6,e=(k+1)/6+.018,n=22,c=[0xd8b483,0xcfa772,0xddbb8c][i%3]
 const P=(t,u,o)=>{const [x,y,z]=skin(t,min(1,u));return [x,y,f*(z+o)]}
 for(let j=0;j<n;j++){
  const s=j/n,t=(j+1)/n,A=P(s,a,.016),B=P(t,a,.016),C=P(t,e,.004),D=P(s,e,.004),A2=P(s,a,-.004),B2=P(t,a,-.004),C2=P(t,e,-.012),D2=P(s,e,-.012)
  const q=(...v)=>b.face('oak',c,...(f>0?v:[v[1],v[0],v[3],v[2]]),.93)
  q(A,B,C,D);q(B2,A2,D2,C2);q(A2,B2,B,A);if(k===5)q(D,C,C2,D2)
 }
})
// Two cuts of one pine board, drawn once: grey fur off the saw, then butter.
let cuts
const pine=()=>cuts??=[['#a58d6c','#6b5538',.95],['#f0d3a0','#c98f4f',.55]].map(([base,line,rough],k)=>{
 const c=document.createElement('canvas');c.width=1024;c.height=96;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,1024,96)
 for(let i=0;i<30;i++){const y=i/30*96+2*sin(i*2.3);x.strokeStyle=line;x.globalAlpha=(k?.16:.3)+.2*abs(sin(i*1.7));x.lineWidth=.6+1.5*abs(sin(i*3.1));x.beginPath();for(let j=0;j<=32;j++)x.lineTo(j*32,y+2.6*sin(j*.21+i*.12)+9*exp(-(((j-20)/3)**2))*(y<44?-1:1)*exp(-abs(y-44)/20));x.stroke()}
 x.globalAlpha=k?.5:.75;x.fillStyle=line;x.beginPath();x.ellipse(640,44,11,5,0,0,7);x.fill()
 if(!k){x.globalAlpha=.2;x.strokeStyle='#4b3c28';x.lineWidth=1.4;for(let i=0;i<120;i++){x.beginPath();x.moveTo(i*8.6,0);x.quadraticCurveTo(i*8.6+7,48,i*8.6-1,96);x.stroke()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return mat(k?'Planed pine':'Sawn pine',{map:t,roughness:rough})
})
export function makeShop(room,g,{say,send,note}){
 const {root,plan:q,h}=room,hull=new T.Group();hull.position.set(q.boat.x,.38,q.boat.z);root.add(hull);hull.add(frameOf(g))
 const bench=new T.Group(),W=q.bench.d;bench.position.set(q.bench.x,.875,q.bench.z);bench.rotation.y=-q.f*PI/2;root.add(bench)
 const from=-W/2+.45,run=W-.85,plank=make(g,b=>{for(const f of sides)b.box('brass',worn,f*(W/2-.3),.0,-.12,.05,.06,.05)});bench.add(plank)
 // One face as it came off the saw, and one the way the plane leaves it.
 const [sawn,fresh]=pine(),faces=[],PL=W-.4,X0=.05-PL/2,board=(m,y,l,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(l,h,d).translate(l/2,h/2,0),m);o.position.set(X0,y,.02);o.receiveShadow=o.castShadow=true;bench.add(o);faces.push(o);return o}
 const rough=board(sawn,0,PL,.029,.2),clean=board(fresh,.0285,PL,.0022,.197),chalk=board(mat('Chalk',{color:0xfffdf4,emissive:0xfff6df,emissiveIntensity:.35}),.0305,.009,.0012,.2);chalk.position.x=from+run*.9-.0045;clean.visible=false;let done_=0
 const plane=single('plane',{close:true}),carry=new T.Group();carry.add(plane);plane.rotation.y=0;plane.scale.setScalar(.95);carry.position.set(from,.03,.02);bench.add(carry)
 const curls=[];let planks=[],have=-1,p=null,good=0,wait=0,drying=0,swap=0
 const curlMat=mat('Shaving',{color:0xe8cb9c,roughness:.75,side:T.DoubleSide}),turns=6,steps=turns*14
 function curl(){
  const pos=[],idx=[];for(let i=0;i<=steps;i++){const a=i/steps*turns*tau,r=.012+.026*i/steps;for(const f of [0,1])pos.push(-r*sin(a),.03+.026+r*cos(a)*.95,(f-.5)*.075+.014*i/steps);if(i){const k=i*2;idx.push(k-2,k-1,k,k,k-1,k+1)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();geo.setDrawRange(0,0)
  const m=new T.Mesh(geo,curlMat);m.castShadow=true;bench.add(m);curls.push(m);if(curls.length>7){const o=curls.shift();o.removeFromParent();o.geometry.dispose()}
  return m
 }
 const book=()=>g.w.province?.halls?.[h.id]||{n:0,boats:0}
 // As far as the plane has been, on this board.
 function sweep(){const l=min(PL,from+run*done_-X0);clean.visible=done_>.02;if(!clean.visible)return;clean.scale.x=l/PL;const uv=clean.geometry.attributes.uv,q0=clean.geometry.userData.uv??=uv.array.slice();for(let i=0;i<uv.count;i++)uv.setX(i,q0[i*2]*l/PL);uv.needsUpdate=true}
 function show(n,now){
  if(n===have)return
  if(n<have)drying=now?0:g.clock
  const old=have;have=n
  while(planks.length>n)drop(planks.pop())
  while(planks.length<n){const o=strake(g,planks.length);hull.add(o);planks.push(o);if(old>=0){o.userData.t=g.clock;o.position.y=.9;g.sound?.emit?.('hammer',{v:.7,at:room.at(q.boat.x,.6,q.boat.z)})}}
 }
 function push(){
  if(wait>g.clock)return
  if(!p){p={k:0,v:.16+.1*random(),c:curl(),pace:.85+.4*random()};p.c.position.set(from-.07,0,0);g.sound?.emit?.('saw',{v:.5,rate:1.5,at:room.at(q.bench.x,.9,q.bench.z)});return}
  end()
 }
 function end(){
  const how=stroke(p.k),s=strokeSaid[how];good+=how==='long'?1:how==='fair'?.5:0;p.c.userData.t=g.clock;p.c.userData.out=(random()-.5)*.6
  if(how==='stop'){g.sound?.emit?.('knock',{v:1,at:room.at(q.bench.x,.9,q.bench.z),rate:.7});g.shake?.(.06)}else g.sound?.play('mark',.3)
  p.back=g.clock;p.how=how;const done=good>=shop.strokes
  note(done?'That one will do  ·  '+h.keeper.split(' ')[0]+' takes it to the boat':s[floor(random()*s.length)]);wait=g.clock+(done?2.4:.75);if(done){good=0;setTimeout(()=>send('hall',{op:'plank'}),700);swap=g.clock+.7}
 }
 return {
  update(dt,camera,t){
   show(book().n,have<0)
   // The finished board goes off to the boat, and a rough one comes down.
   if(swap&&t>swap){const k=(t-swap)/1.5,up=k<.45;if(!up&&done_){done_=0;sweep()}const y=up?1.6*ease(k/.45):.5*(1-ease((k-.45)/.5)),z=up?1.3*ease(k/.45):0;for(const o of faces){o.position.y=(o.userData.y??=o.position.y)+y;o.position.z=.02+z;o.visible=(o!==clean||done_>.02)&&!(k>.4&&k<.5)}if(k>=1)swap=0}
   for(const o of planks)if(o.userData.t!==undefined){const k=ease((t-o.userData.t)/.8);o.position.y=.9*(1-k);if(k>=1){delete o.userData.t}}
   if(p){
    if(!p.how){p.v+=dt*(.95*p.pace+1.1*p.k);p.k+=p.v*dt;if(p.k>=1.02)p.k=1.02,end()}
    const x=p.how?p.k*(1-ease((t-p.back-.15)/.5)):p.k;if(!p.how){done_=max(done_,x);sweep()}carry.position.x=from+run*x;carry.position.y=.03+(p.how?.06*sin(PI*min(1,max(0,(t-p.back-.15)/.5))):0)
    if(!p.how){p.c.position.x=from+run*x-.06;p.c.geometry.setDrawRange(0,floor(steps*min(1,p.k))*6)}else if(t-p.back>.7)p=null
   }
   for(const c of curls)if(c.userData.t){const k=(t-c.userData.t)*1.6,e=min(1,k);c.position.z=.02+.45*e;c.position.y=-.875*max(0,min(1,(k-.3)))**2;c.rotation.x=min(2,k*2);c.rotation.y=c.userData.out*e*3}
   if(p&&hypot(g.walker.x-room.at(q.bench.x,0,q.bench.z).x,g.walker.z-room.at(q.bench.x,0,q.bench.z).z)>3.2&&!p.how)end()
  },
  get busy(){return !!p&&!p.how},
  near(look){
   if(p&&!p.how)return {v:3,text:'Ease off',go:push}
   if(wait>g.clock)return null
   const s=look([[q.bench.x-q.f*.1,.9,q.bench.z]],2.3,.72);if(s)return {v:1,text:good?'Push again':'Push the plane',hint:'Stop at the chalk line',go:push}
   const b=look([[q.boat.x-1.2,.7,q.boat.z],[q.boat.x,.7,q.boat.z],[q.boat.x+1.2,.7,q.boat.z]],3,.8);if(b){const n=book().n;return {v:.2,text:n?'“'+(shop.planks-n>1?words[shop.planks-n]+' planks to go':'One more')+'”':'A new keel',still:true}}
  },
  event(m){if(m.op==='plank'){show(m.n);if(m.last){g.sound?.play('success',.8);say(m.last,'Twelve planks, and she is a boat. They carry her out through the doors with everybody shouting “<i>Left!</i>”, and put her in the lake. She floats.',{kind:'Launched this morning',time:8})}}if(m.op==='enough')note(h.keeper.split(' ')[0]+' takes the plane away. “Leave some for tomorrow”')},
  state:()=>({have,good,k:p?.k||0,how:p?.how||''}),
  dispose(){for(const c of curls)c.geometry.dispose();for(const o of faces)o.geometry.dispose();chalk.material.dispose();curlMat.dispose();drop(hull);drop(bench)}
 }
}

// --- a beam, two pans and four weights ----------------------------------------------
export function makeScales(room,g,{say,send,note}){
 const {root,plan:q,h}=room,base=[q.beam.x,2.2,q.beam.z],arm=1.13,drop_=1.3
 const beam=make(g,b=>{
  for(const f of sides){b.tube('brass',brass,[[0,.02,0],[f*arm*.5,.035,0],[f*arm,0,0]],t=>.03-.016*t,10);b.tube('brass',brass,[[f*arm,0,0],[f*(arm+.035),.035,0],[f*(arm+.01),.07,0]],.009,7)}
  lathe(b,'brass',brass,0,-.05,0,[[.0001,0],[.05,.01],[.06,.05],[.05,.09],[.02,.12],[.012,.3],[.0001,.36]],16);b.tube('brass',iron,[[0,0,-.09],[0,0,.09]],.014,8)
 });beam.position.set(...base);root.add(beam)
 const pan=()=>{const o=make(g,b=>{
  const n=24,dish=[[.0001,0],[.16,.004],[.25,.03],[.3,.07],[.306,.074]];for(let k=1;k<dish.length;k++)for(let i=0;i<n;i++){const a=i/n*tau,e=(i+1)/n*tau,[r,y]=dish[k-1],[R,Y]=dish[k],P=(r,y,a)=>[r*cos(a),y-drop_,r*sin(a)];b.face('brass',brass,P(r,y,e),P(r,y,a),P(R,Y,a),P(R,Y,e),1);b.face('brass',0xb98640,P(r,y-.005,a),P(r,y-.005,e),P(R,Y-.005,e),P(R,Y-.005,a),.8)}
  for(let i=0;i<3;i++){const a=(i+.5)/3*tau;b.tube('brass',worn,[[.012*cos(a),-.04,.012*sin(a)],[.3*cos(a),.07-drop_,.3*sin(a)]],.0045,5)}
  lathe(b,'brass',brass,0,-.07,0,[[.0001,0],[.02,.01],[.02,.04],[.0001,.06]],10)});root.add(o);return o}
 const pans=[pan(),pan()],spot=q.bench,brassy=weights.map((n,i)=>{const s=.55+.2*i,o=make(g,b=>{lathe(b,'brass',brass,0,0,0,[[.0001,0],[.1,0],[.105,.008],[.1,.02],[.085,.11],[.05,.14],[.03,.15],[.03,.17],[.05,.185],[.05,.2],[.0001,.215]].map(([r,y])=>[r*s,y*s]),20);for(let k=0;k<=i;k++)b.box('plain',0x3a2a12,(k-i/2)*.022*s,.05*s,.1*s-.004,.008*s,.035*s,.004)});root.add(o);return {n,o,s,at:0,k:1,from:[0,0,0]}})
 let tip=0,spin=0,load=null,which=-1,done=0,swap=0
 const me=()=>g.p.halls?.[h.id],index=()=>((me()?.w||0)+h.id.charCodeAt(1))%loads.length
 function bring(){which=index();if(load){load.removeFromParent()}const l=loads[which];load=single(l.prop);load.scale.setScalar(l.s);root.add(load);swap=g.clock;for(const w of brassy)if(w.at)move(w,0);done=0}
 const home=i=>[spot.x+(i-1.5)*.45,.505,spot.z],hang=k=>{const e=k*arm;return [base[0]+e*cos(tip),base[1]-drop_+e*sin(-tip)*-1*-1,base[2]]}
 const place=w=>{if(!w.at)return home(brassy.indexOf(w));const same=brassy.filter(v=>v.at===w.at),i=same.indexOf(w),a=i/max(1,same.length)*tau+.6,r=same.length>1||w.at<0?.17:0,[x,y,z]=hang(w.at);return [x+r*cos(a),y+.012,z+r*sin(a)+(w.at<0?.06:0)]}
 function move(w,to){w.from=w.o.position.toArray();w.at=to;w.k=0;g.sound?.emit?.('metal',{v:.35,rate:1.1-.12*brassy.indexOf(w),at:room.at(...w.from)})}
 function turn(w){move(w,w.at===0?1:w.at===1?-1:0)}
 return {
  update(dt,camera,t){
   if(which<0||done&&t-done>5.5&&which!==index())bring()
   const l=loads[which],on=brassy.map(w=>w.k<.9?0:w.at),d=tilt(l.n,on),want=max(-1,min(1,d/9))*.2
   spin+=((want-tip)*9-spin*1.9)*dt;tip+=spin*dt;beam.rotation.z=-tip
   for(const [i,k] of [[0,-1],[1,1]]){pans[i].position.set(base[0]+k*arm*cos(tip),base[1]-k*arm*sin(tip),base[2]);pans[i].rotation.z=spin*.09*sin(t*3)}
   const lp=pans[0].position,s=ease((t-swap)/.6);load.position.set(lp.x,lp.y-drop_+.012+.8*(1-s),lp.z);load.rotation.y=.6+.03*sin(t)
   for(const w of brassy){w.k=min(1,w.k+dt*2.1);const p=place(w),e=ease(w.k);if(w.at)p[1]=pans[w.at>0?1:0].position.y-drop_+.012;w.o.position.set(w.from[0]+(p[0]-w.from[0])*e,w.from[1]+(p[1]-w.from[1])*e+.42*sin(PI*e)*(w.k<1?1:0),w.from[2]+(p[2]-w.from[2])*e)}
   if(!done&&!d&&brassy.every(w=>w.k>=1)&&brassy.some(w=>w.at)&&abs(tip)<.012&&abs(spin)<.02){done=t;send('hall',{op:'weigh',at:brassy.map(w=>w.at)});g.sound?.emit?.('bell-ship',{v:.6,at:room.at(...base)})}
  },
  near(look){
   if(done)return null
   const l=loads[which<0?index():which],what=l.name.replace(/^(A|An|One|Somebody’s) /,'the ').replace(/[,.].*$/,'').toLowerCase()
   const s=look(brassy.map(w=>{const p=w.o.position;return [p.x,p.y+.08*w.s,p.z]}),3.1,.955)
   if(s){const w=brassy[s.i];return {v:1.6,text:w.at===0?'The '+words[w.n]+', on the empty side':w.at===1?'The '+words[w.n]+', in beside '+what:'The '+words[w.n]+', back on the bench',go:()=>w.k>=1&&turn(w)}}
   const b=look([[q.beam.x,1.5,q.beam.z],[q.beam.x-1,1,q.beam.z],[q.beam.x+1,1,q.beam.z]],3,.8);if(b)return {v:.3,text:l.name+'  ·  '+(tilt(l.n,brassy.map(w=>w.at))<0?'heavier':'lighter')+' than that',still:true}
  },
  event(m){if(m.op==='weigh'){const l=loads.find(l=>l.n===m.n);say(words[m.n][0].toUpperCase()+words[m.n].slice(1)+' pounds',l.said,{kind:l.name,time:5.5,note:m.gold?'+'+m.gold+' crowns':'No more crowns today. Only the glory'})}},
  state:()=>({load:which<0?null:loads[which].n,at:brassy.map(w=>w.at),tip:+tip.toFixed(3),done:!!done}),
  weights:brassy,
  dispose(){for(const o of [beam,...pans,...brassy.map(w=>w.o)])drop(o);load?.removeFromParent()}
 }
}

// --- the press -------------------------------------------------------------------------
export function makePress(room,g,{send,note,paper}){
 const {root,plan:q,h}=room,c=new T.Group();c.position.set(q.press.x,0,q.press.z);root.add(c);const back=-.55
 // What runs in and out: a stone in a box, with a page of type locked up on it.
 const bed=make(g,b=>{
  b.box('oak',honey,0,0,0,.66,.075,.86);b.box('marble',0xcfcac0,0,.075,0,.58,.03,.78);b.box('plain',0x2d2b2a,0,.105,0,.5,.016,.68)
  for(let i=0;i<3;i++)for(let j=0;j<22;j++){if(i===1&&j>2&&j<9){if(j===3)b.box('oak',0x4a2c1a,0,.121,-.14,.14,.008,.19);continue}b.box('plain',j<2&&i!==1?0x55565a:0x6c6e72,(i-1)*.158,.121,-.31+j*.0295,j<2?.15:.142-(i*5+j)%4*.006,.006,j<2?.022:.013)}
  for(const f of sides)b.tube('brass',wrought,[[f*.33,.04,.44],[f*.33,.04,.5]],.012,6)
 });const slide=new T.Group();slide.add(bed);slide.position.set(0,.777,.62);c.add(slide)
 // The lid, hinged at the near end, with a clean sheet pinned to the inside of it.
 const lid=new T.Group(),inner=make(g,b=>{for(const f of sides)b.box('oak',oak,f*.27,0,-.35,.035,.025,.74);for(const z of [-.71,0])b.box('oak',oak,0,0,z,.56,.025,.035);b.box('canvas',0xd9cba6,0,.008,-.35,.52,.006,.7);b.face('lime',0xf6efdc,[-.2,.004,-.62],[.2,.004,-.62],[.2,.004,-.1],[-.2,.004,-.1],1)});lid.add(inner);lid.position.set(0,.128,.42);slide.add(lid)
 // The same sheet, a moment later.
 const printed=make(g,b=>{const u=b.at(0,.0035,-.36);u.face('lime',0xf6efdc,[-.2,-.0,-.26],[.2,0,-.26],[.2,0,.26],[-.2,0,.26],1);const l=(x,z,w,h)=>u.face('plain',0x231f1c,[x-w/2,-.0012,z-h/2],[x+w/2,-.0012,z-h/2],[x+w/2,-.0012,z+h/2],[x-w/2,-.0012,z+h/2],1);l(0,.215,.3,.03);l(0,.185,.34,.003);for(const c of [-1,0,1])for(let i=0;i<14;i++){if(c===0&&i<6){if(!i)l(0,.13,.1,.075);continue}l(c*.118,.165-i*.027,.1-((i*5+c+7)%4)*.006,.007)}});printed.visible=false;lid.add(printed)
 const platen=make(g,b=>{b.box('oak',0x5b3a26,0,0,0,.56,.11,.6);b.box('plain',0x2a2624,0,-.02,0,.52,.02,.56);lathe(b,'brass',worn,0,.11,0,[[.08,0],[.09,.03],[.05,.06],[.05,.12],[.055,.13],[.044,.15],[.044,.36],[.055,.38],[.0001,.4]],14);for(let i=0;i<9;i++)lathe(b,'brass',wrought,0,.26+i*.024,0,[[.044,0],[.056,.006],[.044,.012]],14)});platen.position.set(0,1.02,back);c.add(platen)
 const bar=make(g,b=>{b.tube('brass',wrought,[[0,0,0],[.16,.0,.12],[.3,.0,.42],[.34,.01,.78]],t=>.022-.004*t,8);b.tube('oak',honey,[[.335,.008,.6],[.342,.01,.86]],.027,9);lathe(b,'brass',wrought,0,-.04,0,[[.05,0],[.06,.02],[.06,.06],[.05,.08]],12)});bar.position.set(0,1.36,back);c.add(bar)
 const balls=sides.map(f=>{const o=make(g,b=>{lathe(b,'oak',honey,0,.07,0,[[.02,0],[.016,.05],[.024,.12],[.0001,.15]],10);lathe(b,'plain',0x1c1713,0,-.03,0,[[.0001,0],[.05,.006],[.085,.035],[.088,.07],[.05,.1],[.02,.105]],16)});c.add(o);return {o,f}})
 let step=0,at=-9,open=1,pull=0,inn=0,fresh=null
 const verbs=['Ink the type','Fold the paper down, and run it in','Pull the bar','Take the page'],busy=()=>g.clock-at<[0,1.5,1.25,1.15][step]
 function go(){
  if(busy())return
  const p=room.at(q.press.x,1,q.press.z),e=(k,o,s=0)=>s?setTimeout(()=>g.sound?.emit?.(k,{at:p,...o}),s*1000):g.sound?.emit?.(k,{at:p,...o})
  if(step===3){step=0;at=g.clock-9;fresh=null;g.sound?.play('page',.9);send('hall',{op:'print'});return paper()}
  step++;at=g.clock
  if(step===1)for(let i=0;i<4;i++)e('pat',{v:.6,rate:.8+.08*i},.12+i*.3)
  if(step===2){e('cloth',{v:.6});e('creak',{v:.45,rate:1.4},.45)}
  if(step===3){e('creak',{v:.8,rate:.9});e('thump',{v:.9,rate:.8},.42);setTimeout(()=>g.shake?.(.09),430)}
 }
 return {
  update(dt,camera,t){
   const s=t-at,a=step===1?s:9
   balls.forEach(({o,f},i)=>{const k=min(1,a/1.45),up=abs(sin(k*PI*4+(i?PI/2:0)));if(step===1&&k<1){o.position.set(f*.1+.08*sin(k*9),.99+.14*up,.62-.2+.4*k);o.rotation.z=f*.25}else{o.position.set(.62+.12*f,.99-.95,.5+.12*f);o.rotation.z=f*.1;if(step!==1)o.position.y=.045}})
   // Lid shut, bed in. Then out again after the pull, and the lid up.
   const shut=step===2?ease(s/.5):step===3?1-ease((s-.75)/.4):0,into=step===2?ease((s-.5)/.7):step===3?1-ease((s-.5)/.45):0
   lid.rotation.x=(1-shut)*2.5;printed.visible=step===3&&s>.5;slide.position.z=.62-1.17*into
   const pulled=step===3?ease(s/.42)*(1-ease((s-.5)/.4)):0;bar.rotation.y=.1+pulled*1.15;platen.position.y=1.02-.062*pulled
  },
  near(look){if(busy())return {v:.1,busy:true};const s=look([[q.press.x,1,q.press.z+.5],[q.press.x+.3,1.3,q.press.z],[q.press.x,1,q.press.z]],2.7,.74);return s&&{v:1,text:verbs[step],go}},
  event(){},
  state:()=>({step}),
  dispose(){drop(c)}
 }
}

// --- glass ---------------------------------------------------------------------------------
let ball
const netted=()=>ball??=new T.SphereGeometry(1,28,20)
export function makeGlass(room,g,{say,send,note}){
 const {root,plan:q,h}=room,front=q.furnace.z+q.furnace.d/2,Yp=1.215,end=-.62-.42
 const pipe=new T.Group();root.add(pipe);const tube=make(g,b=>{b.tube('brass',wrought,[[0,0,0],[0,0,1.52]],.0105,8);b.tube('oak',oak,[[0,0,1.02],[0,0,1.36]],.02,9);lathe(b,'brass',worn,0,-.013,1.5,[[.0001,0],[.016,.003],[.016,.023],[.0001,.026]],8)});pipe.add(tube);pipe.position.set(0,Yp,end)
 const glow=mat('Hot glass',{color:0xffffff,transparent:true,opacity:.96,roughness:.08,emissive:0xff5a10,emissiveIntensity:3}),bulb=new T.Mesh(netted(),glow);
 // Thin in the middle and thick at the rim, as a bubble is to look through.
 glow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float kwRim=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),1.6);totalEmissiveRadiance*=mix(vec3(.5,.42,.4),vec3(2.1,2.9,3.6),kwRim);')}
 bulb.visible=false;root.add(bulb)
 // An iron ring that stands behind it. Fill the ring, and it is a float.
 const centre=[0,Yp,end-.12],gauge=make(g,b=>{const n=36,R=blowing.ring+.006;b.tube('brass',wrought,Array.from({length:n+1},(_,i)=>[R*cos(i/n*tau),R*sin(i/n*tau),0]),.0065,6);b.tube('brass',wrought,[[0,-R,0],[0,-R-.62,0],[.0,-Yp+.02,.0]],.011,6);for(let i=0;i<3;i++){const a=i/3*tau+.5;b.tube('brass',wrought,[[0,-Yp+.2,0],[.2*cos(a),-Yp+.012,.2*sin(a)]],.01,5)}});gauge.position.set(...centre);root.add(gauge)
 const shelf=[-q.f*(room.w/2-.36-.23),-q.f],rows=[1.94,1.44,.94,.44],floats=new T.InstancedMesh(netted(),mat('Floats',{color:0xffffff,transparent:true,opacity:.8,roughness:.05,metalness:.08,emissive:0xffffff,emissiveIntensity:.0}),blowing.most);floats.count=0;floats.frustumCulled=false;floats.castShadow=false;root.add(floats)
 const slot=i=>{const row=i/6|0,k=i%6,d=q.rack.d;return [q.rack.x,rows[row]+.115,q.rack.z+(k-2.5)*(d/6.2)]},M=new T.Matrix4(),C=new T.Color(),I=new T.Quaternion();let shown='',step=0,at=-9,r=0,v=0,born=null,flying=null
 function racks(){const list=g.p.halls?.floats||[],key=list.join()+(flying?'~':'');if(key===shown)return;shown=key;const n=min(blowing.most,list.length)-(flying?1:0);for(let i=0;i<max(0,n);i++){const s=list[i],k=s%2?.112:.088,p=slot(i);floats.setMatrixAt(i,M.compose(new T.Vector3(p[0],p[1]-.115+k+.003,p[2]),I,new T.Vector3(k,k,k)));floats.setColorAt(i,C.set(colours[hue(s>>1)][1]))}floats.count=max(0,n);floats.instanceMatrix.needsUpdate=true;if(floats.instanceColor)floats.instanceColor.needsUpdate=true}
 const sfx=(k,o)=>g.sound?.emit?.(k,{at:room.at(...centre),...o})
 function go(){
  if(step===0){step=1;at=g.clock;sfx('rush',{v:.5});return}
  if(step===2){step=3;at=g.clock;v=0;sfx('burner',{v:.35});return}
  if(step===3)stop()
 }
 function stop(){
  const how=blown(r);step=4;at=g.clock;born=how
  if(how==='good'||how==='fair'){send('hall',{op:'float',r});sfx('match',{v:.4})}
  else if(how==='small'){note('It is a very nice glass pea');}
  else{sfx('snap',{v:.8});if(how==='burst'){sfx('glass-shut',{v:.9});g.shake?.(.07)}note(how==='burst'?'It goes. There is glass in places that had never had glass in them':'Too wide for the ring. It sags, sighs, and gives up')}
 }
 return {
  update(dt,camera,t){
   racks();const s=t-at,dip=step===1?sin(PI*ease(s/1.7)):0;pipe.position.z=end-.72*dip
   if(step===1){r=s>.85?.05*ease((s-.85)/.4):0;if(s>1.75){step=2;at=t}}
   if(step===3){v=min(1,v+dt*.8);r+=dt*(.012+.05*(r/.1))*v*.62;if(r>=blowing.full){r=blowing.full;stop()}}
   const out=step===4?s:0,gone=step===4&&born!=='good'&&born!=='fair'
   bulb.visible=step>0&&r>0&&!(gone&&out>(born==='burst'?.02:.9))&&!(step===4&&!gone&&out>2.35)
   const wob=1+.03*sin(t*7)*(step===3?1:.3);let R=r*(gone&&born!=='burst'?1-ease(out/.9)*.75:1)
   bulb.scale.set(R*wob,R*(2-wob)*(gone?1-.4*ease(out/.7):1),R*(step===2?1.25:1.04));bulb.position.set(0,Yp-(gone?.12*ease(out/.8):0),pipe.position.z-R*.86-.004)
   // From white hot to whatever colour it was always going to be.
   const cool=step===4&&!gone?ease(out/1.5):0;const big=min(1,r/blowing.ring);glow.emissiveIntensity=(step===3?2.1-1.25*big:2.1)*(1-cool);glow.emissive.setRGB(1,.3-.19*big,.05-.04*big);glow.opacity=.95-.2*cool;if(flying)glow.color.set(0x7a3a1c).lerp(C.set(colours[hue(flying.hue)][1]),cool);else glow.color.set(0x7a3a1c)
   if(step===4&&!gone&&flying&&out>1.5){const i=max(0,min(blowing.most,g.p.halls?.floats?.length||1)-1),p=slot(i),e=ease((out-1.5)/.85),k=flying.good?.112:.088;bulb.position.set(bulb.position.x+(p[0]-bulb.position.x)*e,bulb.position.y+(p[1]-bulb.position.y)*e+.25*sin(PI*e),bulb.position.z+(p[2]-bulb.position.z)*e);bulb.scale.lerp(new T.Vector3(k,k,k),e)}
   if(step===4&&out>(gone?1.1:2.4)){step=0;r=0;flying=null;shown=''}
   if(step===3&&hypot(g.walker.x-room.at(0,0,-.2).x,g.walker.z-room.at(0,0,-.2).z)>3.4)stop()
  },
  get busy(){return step===3},
  near(look){
   if(step===1||step===4)return {v:.1,busy:true}
   if(step===3)return {v:3,text:'Stop',go}
   const s=look([[0,1.15,-.5],[0,1.2,-1.1],[0,1.1,0]],3,.8);return s&&{v:1,text:step?'Blow':'Gather some glass',hint:step?'Fill the iron ring, and stop':'',go}
  },
  event(m){if(m.op==='float'){flying=m;shown='';const c=colours[hue(m.hue)];say(m.good?'A glass float':'A float, more or less',(m.good?['Round, all the way round. ','It rings when you put it down. ','Not a bubble in it, except the one. '][m.hue%3]:'It has a flat side, and a personality. ')+(hue(m.hue)===6?'And it is ruby. That is gold, in the glass. Nobody meant to.':'It has come out '+c[0]+'.'),{kind:h.name,time:6,note:m.gold?'+'+m.gold+' crowns  ·  It goes on your shelf':'It goes on your shelf'})}},
  state:()=>({step,r:+r.toFixed(4),floats:floats.count,born}),
  dispose(){drop(tube);drop(gauge);bulb.removeFromParent();glow.dispose();floats.material.dispose();floats.dispose()}
 }
}

// --- the long table -----------------------------------------------------------------------------
const bits={
 scute(b){const c=0xcdbf9d,k=.075;for(const [p,s] of [[[-k,0,0],[0,0,k*.8]],[[0,0,k*.8],[k,0,0]],[[k,0,0],[0,0,-k*.8]],[[0,0,-k*.8],[-k,0,0]]])b.face('marble',c,p,s,[0,.045,0],null,.95);b.tube('marble',c,[[-k,.008,0],[0,.05,0],[k,.008,0]],t=>.007*(1-.4*abs(2*t-1)),6)},
 coral(b){lathe(b,'lime',0xd8ceb6,0,0,0,[[.0001,0],[.085,.004],[.092,.02],[.075,.045],[.0001,.052]],11);for(let i=0;i<9;i++){const a=i*2.4,r=.017*Math.sqrt(i)*1.45,x=r*cos(a),z=r*sin(a),R=.011+.003*(i%3);b.tube('lime',0x8f856f,Array.from({length:9},(_,k)=>[x+R*cos(k/8*tau),.053-r*.1,z+R*sin(k/8*tau)]),.0022,4);b.round('lime',0x8f856f,x,.05-r*.1,z,.004,.005,.004,6)}},
 runner(b){for(let i=0;i<10;i++){const P=t=>[-.13+.26*t,.012+(t>.6?(t-.6)**2*.55:0)];const [x,y]=P(i/10),[X,Y]=P((i+1)/10);b.face('brass',0xa9a49a,[x,y,.028],[X,Y,.028],[X,Y,-.028],[x,y,-.028],1.1);b.face('brass',0x6f6a62,[x,y-.007,-.028],[X,Y-.007,-.028],[X,Y-.007,.028],[x,y-.007,.028],.8);b.face('brass',0x7d776d,[x,y-.007,.028],[X,Y-.007,.028],[X,Y,.028],[x,y,.028],.8)}for(const x of [-.09,-.02,.05])b.round('plain',0x231f1c,x,.013,0,.006,.002,.006,8)},
 pipe(b){b.tube('lime',0xf1ebdc,[[-.08,.01,.02],[0,.011,0],[.07,.012,-.02]],.0065,8);b.tube('lime',0xf1ebdc,[[.095,.012,.03],[.125,.012,.042]],.0062,8);lathe(b,'lime',0xefe7d4,-.095,.006,.03,[[.0001,0],[.014,.004],[.018,.02],[.019,.034],[.014,.036]],10)},
 seal(b){for(const [x,z,r,k] of [[-.03,.0,.026,.2],[.04,.012,.02,1]]){lathe(b,'plain',0x77787c,x,.003,z,[[.0001,0],[r,.0],[r+.002,.003],[r,.007],[r*.75,.0075],[r*.7,.006],[.0001,.006]],16);for(let i=0;i<4;i++)b.box('plain',0x55565a,x+(i-1.5)*r*.32,.009,z,.003,.0015,r*.9*(i%2?.7:1))}},
 core(b){for(const [i,[x,l,c]] of [[-.115,.08,0x6e6a68],[-.03,.055,0x6b4a86],[.03,.035,0xe9e2d6],[.07,.075,0x6e6a68]].entries())b.tube('marble',c,[[x,.02,.01-i*.002],[x+l,.02,.008-i*.002]],.018,12)},
 stamp(b){b.tube('oak',honey,[[-.15,.028,.03],[.07,.03,-.01]],.011,8);b.at(.09,.03,-.013,.18).box('brass',0x5a5652,0,-.028,0,.06,.056,.11,.8);b.at(.09,.03,-.013,.18).box('brass',0x8b867e,.0,-.02,.058,.03,.038,.006);b.at(.09,.03,-.013,.18).box('brass',0x8b867e,.0,-.002,.062,.03,.006,.006)},
 haws(b){lathe(b,'oak',0xa77446,0,0,0,[[.03,0],[.055,.006],[.07,.028],[.066,.028],[.05,.01],[.0001,.008]],16);for(let i=0;i<15;i++){const a=i*2.4,r=.012*Math.sqrt(i);lathe(b,'oak',[0x7a4a2c,0x91603a,0x6a3a24][i%3],r*cos(a),.01+.004*(i%2),r*sin(a),[[.0001,0],[.006,.003],[.0065,.007],[.0001,.012]],7)}},
 chain(b){const link=(x,z,a,t)=>{const p=Array.from({length:17},(_,i)=>{const u=i/16*tau,s=.026*cos(u),v=.014*sin(u);return [x+s*cos(a)-v*sin(a)*(t?.2:1),.012+(t?v*1:0),z+s*sin(a)+v*cos(a)*(t?.2:1)]});b.tube('brass',0x5b4a3e,p,.0048,6)};for(let i=0;i<6;i++)link(-.12+i*.038,.02*sin(i*1.3),.3*cos(i*1.3),i%2);b.tube('brass',0x5b4a3e,[[.1,.012,-.035],[.118,.014,.03]],.0085,8)},
 float(b){const P=[[.012,0],[.03,.012],[.042,.04],[.045,.07],[.04,.1],[.028,.128],[.012,.14]];const m=b.at(-.068,.044,0);for(let k=1;k<P.length;k++)for(let i=0;i<14;i++){const a=i/14*tau,e=(i+1)/14*tau,V=([r,x],u)=>[x,r*sin(u),r*cos(u)];m.face('oak',0xc98f5c,V(P[k-1],a),V(P[k-1],e),V(P[k],e),V(P[k],a),.95)}}
}
export function makeFinds(room,g,{say,send,note,converse}){
 const {root,plan:q,h}=room,lay=riddles.map((r,i)=>{const o=make(g,b=>bits[r.id](b)),x=q.table.x+(i-(riddles.length-1)/2)*.35,z=q.table.z+.05;o.position.set(x,.852,z);o.scale.setScalar(1.25);o.rotation.y=.3*sin(i*7);root.add(o);return {r,o,x,z,k:0,a:o.rotation.y}})
 const glint=make(g,b=>{}),tags=lay.map(l=>{const o=make(g,b=>lathe(b,'brass',brass,0,0,0,[[.0001,0],[.012,.001],[.012,.004],[.0001,.005]],12));o.position.set(l.x+.055,.858,l.z+.315);o.visible=false;root.add(o);return o})
 const first=h.keeper.split(' ')[0],knows=()=>g.p.halls?.knows||[];let aim=null,on=null
 const cap=s=>s[0].toUpperCase()+s.slice(1)
 function page(l,node){
  on=l;const {r}=l,known=knows().includes(r.id)
  converse(known&&!node?'told':node||'ask',{
   ask:{text:`${h.keeper} turns it over, twice. “${r.name}. I was told three things about this. Two of them were lies. Go on. Which one do <i>you</i> like?”`,choices:r.tell.map((t,i)=>({say:t,i})),leave:'Put it down'},
   no:{text:`“No,” says ${first}, delighted. “That is what the last one said, too. <i>I</i> made that one up.”`,choices:[...r.tell.map((t,i)=>({say:t,i})).filter(c=>!l.no?.includes(c.i))],leave:'Put it down'},
   yes:{text:`“I <i>thought</i> so,” says ${first}. ${r.true}`,tail:l.tail,leave:'Put it down'},
   told:{text:r.true,leave:'Put it down'}
  },c=>{if(c.i===undefined)return false;send('hall',{op:'riddle',k:r.id,i:c.i});return true})
 }
 return {
  update(dt,camera,t){
   const list=knows();lay.forEach((l,i)=>{const up=aim===l&&g.mode==='play'?1:0;l.k+=(up-l.k)*(1-exp(-dt*9));l.o.position.y=.852+.05*l.k;l.o.rotation.y=l.a+(l.k>.02?.5*sin(t*1.1)*l.k:0);tags[i].visible=list.includes(l.r.id)})
  },
  near(look){const s=look(lay.map(l=>[l.x,.9,l.z]),2.3,.965);aim=s?lay[s.i]:null;return aim&&{v:1.5,text:aim.r.name,hint:knows().includes(aim.r.id)?'':'What is it?',go:()=>page(aim)}},
  event(m){
   if(m.op!=='riddle'||!on||on.r.id!==m.k)return
   if(!m.yes){(on.no??=[]).push(m.i);g.sound?.play('mark',.4);return page(on,'no')}
   ;(g.p.halls??={}).knows=[...new Set([...knows(),m.k])];g.sound?.play('coin',.7);on.tail=(m.gold?'+'+m.gold+' crowns  ·  ':'')+(m.all?'That is all ten of them. '+first+' has gone to make another card':m.n+' of '+riddles.length+' known');page(on,'yes')
  },
  state:()=>({aim:aim?.r.id,knows:knows().length}),
  dispose(){for(const l of lay)drop(l.o);for(const o of tags)drop(o);drop(glint)}
 }
}
