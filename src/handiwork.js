import {birch} from './birch.js'
import {benchWork,oarVerb,placeWork,workPose} from './oarWork.js'
import * as T from 'three'
import {single} from './props.js'
import {Mason} from './portsMason.js'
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

// The first three lessons use the ordinary workbench. Pieces are local
// until the player accepts the result, just like the other mend steps.
function firstCraft(root,say,g,{id}){
 const line=id==='shanty.line',canoe=id==='shanty.canoe'
 const red=mat('Wren’s yarn',{color:0xa92521,roughness:1})
 const parts=[],verbs=[],marks=[]
 function fit(verb,x,z,...pieces){
  const group=new T.Group()
  group.add(...pieces);root.add(group)
  group.visible=false
  parts.push(group);verbs.push(verb);marks.push([x,.81,z])
 }
 if(line){
  root.add(rod([-.79,.77,0],[.4,.77,0],.022,wood(),.009))
  const thread=mat('Twisted line',{color:0xffebb9})
  fit('Wind three turns round the tip',.34,0,...[0,1,2].map(i=>rod([.34+i*.013,.77,0],[.35+i*.013,.77,0],.016,thread)),
   rod([.36,.77,0],[-.28,.76,.19],.003,thread))
  const cork=mesh(new T.SphereGeometry(.035,18,10),wood(),.01,.776,.102)
  cork.scale.x=1.8;cork.rotation.y=.29
  fit('Slide on the cork float',.01,.1,cork,rod([.04,.775,.093],[.08,.775,.082],.026,red,.008))
  const hook=mesh(new T.TorusGeometry(.032,.005,8,20,PI*1.35),brass(),-.34,.75,.16)
  hook.rotation.x=PI/2;hook.rotation.z=.5
  fit('Tie on the hook',-.31,.18,hook,rod([-.28,.76,.19],[-.32,.75,.18],.005,brass()))
  fit('Mark the depth with Wren’s wool',-.1,.13,rod([-.12,.757,.09],[-.09,.757,.18],.009,red))
 }else if(canoe){
  // The very same sheathing and ribs as the boat launched at the jetty.
  const boat=new T.Group()
  boat.position.y=.54;boat.rotation.y=PI/2
  root.add(boat)
  const shell=new Mason(),sets=Array.from({length:4},()=>new Mason())
  birch(shell,i=>sets[i< -6?0:i>6?1:i<0?2:3])
  boat.add(shell.finish(g.sites.palette))
  for(const [j,b] of sets.entries()){
   fit(j<2?'Set a short rib at the end':'Press a long rib into the middle',[-1,1,-.38,.38][j],0,b.finish(g.sites.palette))
   boat.add(parts[j])
  }
 }else{
  const steel=mat('Honed edge',{color:0xdde4e7,metalness:.42,roughness:.3})
  const iron=mat('Heated tang',{color:0x635456,emissive:0xd94e14,emissiveIntensity:.8})
  const blade=mesh(new T.BoxGeometry(.66,.023,.073),iron,.05,.77,0)
  root.add(blade,rod([-.48,.77,0],[-.27,.77,0],.017,dark()))
  fit('Draw out the point',.32,0,rod([.36,.77,0],[.5,.77,-.04],.034,iron,.001))
  fit('Hammer the edge',.08,0,rod([-.26,.77,.036],[.38,.77,.036],.011,steel))
  fit('Quench the blade',0,0,rod([-.29,.77,-.11],[-.29,.77,.11],.019,brass()))
  fit('Drive on the ash grip',-.38,0,rod([-.47,.77,0],[-.3,.77,0],.032,wood()),mesh(new T.SphereGeometry(.034,12,8),brass(),-.48,.77,0))
 }
 let n=0,at=-2
 const show=()=>say.card(verbs[n]|| (line?'The line is ready':canoe?'The bark is taut':'A good edge'),parts.map((_,i)=>[i<n,'']))
 return {
  begin:show,tap:()=>verbs[n]||'Done',
  use(on,t){
   if(n===parts.length||t-at<.55)return
   at=t;say.grip(marks[n]);parts[n++].visible=true
   say.sound(line?'cloth':canoe?'knock':n===3?'hiss':n===4?'knock':'metal',{v:.5,rate:.94+n*.06})
   show()
  },
  update(dt,t){
   if(!line&&!canoe)paint.get('Heated tang').emissiveIntensity=n>=3?0:.8
   if(n)parts[n-1].position.y=.18*(1-ease((t-at)/.45))
   if(n===parts.length&&t-at>1)say.read()
  },state:()=>({n})
 }
}

// Each of these sets something down and says what a hand can do with it. on: the
// thing has been begun. Every one of them ends in say.read() or say.choose(n).
const acts={
 'bay/tools':{thing:true,make:firstCraft},
 'crossing':benchWork,
 'bell/seam':{thing:true,make(root,say){
  const wool=mat('Prison blue',{color:0x143e66,roughness:1}),lining=mat('Lining',{color:0xbaa783,roughness:1})
  const yarn=mat('Net thread',{color:0x277ec4,roughness:.94})
  const side=mesh(new T.BoxGeometry(.76,.029,.21),wool,0,.78,-.11)
  root.add(side,mesh(new T.BoxGeometry(.76,.03,.42),lining,0,.746,0))
  root.add(mesh(new T.BoxGeometry(.76,.038,.195),wool,0,.78,.117))
  for(let i=-16;i<=16;i++){
   const x=i*.021
   root.add(rod([x,.775,-.07],[x+.02,.775,.08],.011,yarn))
  }
  const stitches=[-.31,-.105,.105,.31].map((x,i)=>{
   const knot=new T.Group()
   knot.position.set(x,.81,0)
   root.add(knot)
   for(let j=-1;j<=1;j++)knot.add(rod([j*.022,0,-.057],[j*.022+.01,0,.068],.008,lining))
   const pin=mesh(new T.SphereGeometry(.023,12,8),brass(),0,.032,.048)
   knot.add(pin)
   return {p:[x,.81,0],b:{i},knot,pin}
  })
  let n=0,done=0
  return {
   begin(){say.card('Pull the loose stitch by the brass pin')},
   list:()=>stitches.slice(n),verb:()=> 'Pick out a stitch',
   use(on,t,hit){
    if(hit!==stitches[n]){say.sound('thump',{v:.25});say.card('Still tight. Work from the loose end.');return}
    hit.knot.visible=false
    say.sound('knock',{rate:1.65,v:.3})
    if(++n===4){done=t;say.card('Blue cord inside. The same three strands as the net.')}
    else say.card('Follow the loose end')
   },
   update(dt,t){
    for(const {pin,b} of stitches)pin.visible=b.i===n
    side.position.z+=(-.11-n*.034-side.position.z)*min(1,dt*6)
    if(done&&t-done>1.7)say.read()
   },state:()=>({n})
  }
 }},
 'bell/sights':{thing:true,make(root,say){
  const rails=[-.065,.11].map((z,i)=>{
   const post=new T.Group()
   root.add(post)
   post.position.set(0,1.23,z)
   post.add(rod([0,-.46,0],[0,-.075,0],.018,dark()),mesh(new T.TorusGeometry(.09,.012,8,28),i?brass():dark()))
   root.add(rod([-.36,.765,z],[.36,.765,z],.022,wood()))
   return post
  })
  const lever=new T.Group()
  root.add(lever)
  lever.position.set(-.37,.78,.19)
  lever.add(rod([0,0,0],[0,.3,0],.019,dark()),rod([-.06,.3,0],[.06,.3,0],.035,wood()))
  root.add(rod([0,.73,-.195],[0,1.37,-.195],.008,brass()),rod([-.07,1.23,-.195],[.07,1.23,-.195],.008,brass()))
  let phase=0,n=0,done=0
  const start=()=>say.card('Hold to slide the '+(n?'brass':'iron')+' sight. Release over the pin.')
  return {
   begin:start,hold:'Slide the sight',
   update(dt,t,on,holding){
    if(done){
     lever.rotation.x=ease((t-done)*3)*1.38
     if(t-done>1.85)say.read()
     return
    }
    if(holding)phase+=dt*1.17
    for(let i=n;i<2;i++)rails[i].position.x=(i?1:-1)*.29*cos(i===n?phase:0)
    if(abs(rails[n].position.x)<.06){
     if(holding){say.card('Let go now');return}
     rails[n++].position.x=phase=0
     say.sound('metal',{v:.38})
     if(n===2){
      done=t
      for(const [delay,rate] of [[.3,.82],[.77,1.06]])say.later(delay,()=>say.sound('bell',{rate,v:.65}))
      say.card('One pull. Two strokes.')
      return
     }
    }
    start()
   },state:()=>({n,off:abs(rails[n]?.position.x||0)})
  }
 }},
 'bell/winch':{make(root,say,g){
  const drum=new T.Group(),net=new T.Group(),rope=mat('Wet warp',{color:0x836339,roughness:.92})
  root.add(drum,net)
  drum.position.set(0,1.18,0)
  for(const side of [-1,1]){
   root.add(rod([side*.34,0,0],[side*.34,1.33,0],.055,wood()))
   drum.add(rod([side*.245,0,0],[side*.28,0,0],.178,wood()))
   root.add(rod([side*.4,.84,.13],[side*.21,.84,.13],.015,brass()))
  }
  drum.add(rod([-.44,0,0],[.48,0,0],.048,dark()),rod([.46,0,0],[.46,.23,0],.027,brass()),rod([.46,.23,0],[.59,.23,0],.036,wood()))
  for(let i=-8;i<=8;i++)drum.add(rod([.028*i-.014,0,0],[.028*i+.012,0,0],.115,rope))
  for(let i=-4;i<=4;i++){
   const x=.068*i
   net.add(rod([x,-.52,.13],[x,.48,.13],.007,rope))
   net.add(mesh(new T.SphereGeometry(.027,9,6),brass(),x,0,.13))
  }
  for(let i=-4;i<=4;i++)net.add(rod([-.28,.107*i,.13],[.28,.107*i,.13],.007,rope))
  let lift=0,stop=0,click=0
  return {
   hold:'Wind the drum',begin(){say.card('Level the knots with the brass pins')},
   update(dt,t,on,holding){
    if(stop){if(t-stop>.85)say.read();return}
    if(holding){
     lift+=dt*.31
     if(lift>1){lift=0;say.sound('thump',{v:.7});say.card('The rope slipped. Take up the slack.')}
     if((click+=dt)>.27){click=0;say.sound('knock',{rate:.84,v:.38})}
    }
    drum.rotation.x=-lift*8
    net.position.y=.18+lift*.86
    const level=abs(net.position.y-.84)<.083
    if(level&&!holding){stop=t;say.sound('metal',{v:.62});say.card('Seventeen loops. All taking the same weight.')}
    else say.card(level?'Let go now':lift>.86?'Past the pins. Wind through.':'Level the knots with the brass pins',[],lift)
   },state:()=>({lift,stop})
  }
 }},

 // --- Drumskin ------------------------------------------------------------------
 'thorn/stroke':{make(root,say,g,entry){
  const bell=entry.id==='bell.beat'
  const red=mat('Drum shell',{color:0x8c2a20,roughness:.55}),rope=mat('Drum cord',{color:0xd9c9a2,roughness:.9}),hide=mat('Drum skin',{color:0xe6d6b4,roughness:.78}),top=.86
  root.add(mesh(new T.CylinderGeometry(.3,.285,.46,32,1,true),red,0,top-.24,0))
  for(const y of [top-.015,top-.455]){const h=mesh(new T.TorusGeometry(.304,.02,8,36),brass(),0,y,0);h.rotation.x=PI/2;root.add(h)}
  const skin=mesh(new T.CircleGeometry(.297,36),hide,0,top,0);skin.rotation.x=-PI/2;root.add(skin)
  const at=(i,y)=>{const a=i/16*2*PI;return [.315*cos(a),y,.315*sin(a)]};for(let i=0;i<16;i++)root.add(rod(at(i,i%2?top-.03:top-.44),at(i+1,i%2?top-.44:top-.03),.006,rope))
  for(let i=0;i<3;i++){const a=i/3*2*PI+PI/6;root.add(rod([.2*cos(a),top-.44,.2*sin(a)],[.36*cos(a),0,.36*sin(a)],.02,wood()))}
  const sticks=[-1,1].map(e=>{const g=new T.Group();g.add(rod([0,0,0],[0,0,-.36],.013,wood(),.009),mesh(new T.SphereGeometry(.022,12,10),wood(),0,0,-.37));root.add(g);return {e,g,hit:-9}})
  const goose=single('goose');goose.visible=!bell;goose.position.set(-1.05,0,.1);goose.rotation.y=.9;root.add(goose);let n=0,last=0,hop=-9,over=false
  const said=bell?['One','Two for the doors','Three','Four for the boats','<em>Now let the silence stand</em>','That was the all-clear. Try again.']:['The goose looks up','The guard has a hand on the cart','Lord Thorn watches from his chair','Somebody in the yard is counting too','<em>One more for the gate</em>','The guard takes his hand off the cart','Lord Thorn stands to read the charge','“Fire!” Somebody runs for the well']
  const face=(text,k)=>say.card(text,Array.from({length:bell?5:drum.most},(_,i)=>[i<n,bell?'':['gate','rope','fire'][i-5]||'']),k)
  return {
   verb:on=>on?'Beat the drum':'Take up the sticks',at:[[0,top,0]],far:2.5,
   use(on,t){
    if(over)return;if(!on){n=0;last=t;face(bell?'<em>Two for the doors. Two for the boats. One for the line.</em>':'<em>Six opens the gate  ·  Seven calls the hangman  ·  Eight is for a fire</em>');return true}
    n++;last=t;hop=t;sticks[n%2].hit=t;say.sound('knock',{v:1.1,rate:.46});say.sound('thump',{v:.8,rate:.62});say.shake(.07);face(said[n-1],1)
    if(bell&&n>5){n=0;last=1e9}else if(n>=drum.most)over=t
   },
   update(dt,t,on){
    for(const s of sticks){const k=t-s.hit,up=on?1:0,lift=k<.09?k/.09:exp(-(k-.09)*7);s.up=(s.up||0)+(up-(s.up||0))*min(1,dt*6);const u=s.up;s.g.position.set(s.e*(.1+.05*u),top+.018+.17*u,.17+.17*u);s.g.rotation.set(u*(k<.6?.34-.86*lift*(k<.09?1:1):.34),s.e*(.5-.25*u),0);if(k<.6)s.g.position.y-=.05*lift*u}
    skin.position.y=top-.012*exp(-(t-hop)*16)*cos((t-hop)*70);const h=max(0,1-(t-hop)/.34);goose.position.y=.16*sin(PI*h)*(h>0?1:0);goose.rotation.y=.9+.5*sin(n*2.4)
    if(!on)return
    const left=1-(t-last)/drum.quiet
    if(!over&&n>=(bell?5:drum.least))face(said[n-1],max(0,left))
    if(!over&&n&&left<=0){if(bell?n!==5:verdict(n)<0){n=0;last=1e9;face(bell?'<em>Jon shakes his head. From the beginning.</em>':'<em>Nobody moves. The clerk turns his glass over. From the beginning</em>')}else over=t}
    if(over&&t-over>.7){say.choose(bell?undefined:verdict(n));over=false;n=0;last=1e9}
   },state:()=>({beats:n})
  }
 }},
 // --- A Pound of Silence -----------------------------------------------------------
 'cairn/guess':{make(root,say,g,entry){
  const tackle=entry.id==='bell.weight',names=tackle?{boat:'pin',man:'hook',king:'shackle'}:null
  const label=w=>names?.[w]||w
  const top=.84,lift=.56,arm=.27,drop=.36,beam=new T.Group(),pans=[],type=mat('Type metal',{color:0x8d9297,roughness:.42,metalness:.75})
  build(g,root,b=>{for(let i=0;i<4;i++)b.box('oak',[0xa9774a,0xb07f50,0x9f6f44,0xab7a4c][i],0,top-.045,(i-1.5)*.142,1.02,.045,.138);for(const x of [-.4,.4]){b.box('oak',0x7a5232,x,top-.1,0,.05,.055,.5);for(const z of [-.2,.2])b.beam('oak',0x84593a,[x,top-.09,z],[x*1.1,0,z*1.25],.05);b.beam('oak',0x7a5232,[x*1.06,.28,-.225],[x*1.06,.28,.225],.035)}b.beam('oak',0x7a5232,[-.42,.28,0],[.42,.28,0],.035)})
  root.add(mesh(new T.CylinderGeometry(.075,.095,.025,24),brass(),0,top+.012,-.1),rod([0,top,-.1],[0,top+lift,-.1],.012,brass()),mesh(new T.SphereGeometry(.024,14,10),brass(),0,top+lift+.02,-.1))
  beam.position.set(0,top+lift,-.1);beam.add(rod([-arm,0,0],[0,.014,0],.007,brass(),.011),rod([0,.014,0],[arm,0,0],.011,brass(),.007));root.add(beam)
  for(const e of [-1,1]){const p=new T.Group(),dish=mesh(new T.LatheGeometry([[0,0],[.07,.003],[.11,.016],[.128,.036]].map(v=>new T.Vector2(...v)),28),brass());dish.material.side=T.DoubleSide;dish.position.y=-drop;p.add(dish);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;p.add(rod([0,0,0],[.125*cos(a),.034-drop,.125*sin(a)],.0022,brass()))}root.add(p);pans.push({e,p})}
  const plate=(text,w,h,size)=>picture(w,h,(x)=>{x.fillStyle='#a9aeb2';x.fillRect(0,0,w,h);x.strokeStyle='#63686c';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#22262a';x.font='700 '+size+'px Cinzel, Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+4)},{lit:true,m:{roughness:.5,metalness:.35}})
  const six=plate('VI',128,128,84),weight=mesh(new T.CylinderGeometry(.045,.052,.075,24),dark());const tag=mesh(new T.CircleGeometry(.036,24),six,0,.0385,0);tag.rotation.x=-PI/2;weight.add(tag);root.add(weight)
  const blocks=words.map((w,i)=>{const long=.1+.018*w.length*.5,g=new T.BoxGeometry(long,.05,.07),p=plate(label(w).toUpperCase(),256,112,76),q=plate(label(w).toUpperCase(),256,96,66),o=mesh(g,[type,type,p,type,q,type]);root.add(o);return {w,o,i,on:false,k:1,from:[0,0,0],home:[(i-1)*.25,top+.026,.17]}})
  let tip=0,spin=0,sure=-1
  const on=()=>blocks.filter(b=>b.on),place=b=>{if(!b.on)return b.home;const p=pans[1].p.position,i=on().indexOf(b);return [p.x+(i?.006:-.004),p.y-drop+.031+.051*i,p.z+(i?.004:0)]}
  const tell=()=>{const l=on().map(b=>b.w),d=weigh(l)-seized;say.card(l.length?'<em>'+l.map(label).join(' and ')+'</em>  ·  '+(d?abs(d)+(d<0?' too light':' too heavy'):'six on the nose'):tackle?'Find six pounds in two pieces':'<em>Two words. The censor took six</em>')}
  return {
   list:()=>[...blocks.map(b=>({b,p:b.o.position.toArray()})),...(on().length===2?[{hand:true,p:[pans[1].p.position.x,top+lift-.1,-.1]}]:[])],
   at:[[0,top+.2,0]],far:2.4,
   verb:(on_,s)=>tackle?(!s?'Weigh the tackle':s.hand?'Press the pan':label(s.b.w)):!s?'Weigh the missing words':s.hand?'Order “'+on().map(b=>b.w).join('” and “')+'”':'“'+s.b.w[0].toUpperCase()+s.b.w.slice(1)+'”  ·  '+(s.b.on?'back on the table':'onto the pan'),
   use(begun,t,s){
    if(!s)return tell(),true
    if(tackle&&s.hand){
     if(weigh(on().map(b=>b.w))!==seized){say.card('Not level yet. Take a piece off.');return true}
     say.sound('coin',{v:.6});say.read();return true
    }
    if(s.hand){sure=order(on().map(b=>b.w));say.sound('coin',{v:.5});say.choose(sure);return true}
    const b=s.b;if(!b.on&&on().length===2){say.note(tackle?'Only two pieces':'Two words, and no more');return true}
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
 'kiln/sample':{make(root,say,g){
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
 'lamp/lens':{thing:true,make(root,say,g,entry){
  const bell=entry.id==='bell.glass',start=bell?'<em>Bring the hanging weight upright</em>':'<em>A ship, and she is upside down</em>'
  const R=.19,glass=new T.Group();glass.position.set(0,1.2,.2);root.add(glass);const ring=mesh(new T.TorusGeometry(R,.013,10,44),brass()),stand=mesh(new T.TorusGeometry(R+.022,.009,8,30,PI),dark(),0,1.2,.2);stand.rotation.z=PI;root.add(stand,rod([0,.74,.2],[0,1.2-R-.02,.2],.013,dark()));for(let i=0;i<4;i++)ring.add(mesh(new T.SphereGeometry(.014,10,8),brass(),(R+.01)*cos(i*PI/2),(R+.01)*sin(i*PI/2),0))
  const m=picture(512,512,x=>{
   x.translate(256,256);const g=x.createRadialGradient(0,20,20,0,0,250);g.addColorStop(0,'#d6ffd0');g.addColorStop(.55,'#5fc98a');g.addColorStop(1,'#1d5a44');x.fillStyle=g;x.beginPath();x.arc(0,0,254,0,7);x.fill()
   if(bell){
    // The small return hammer shows through the hollow in the first.
    x.strokeStyle='#875427';x.lineWidth=13;x.beginPath();x.arc(0,-127,18,0,2*PI);x.stroke()
    x.fillStyle='#443825';x.fillRect(-15,-112,30,166)
    x.beginPath();x.arc(0,74,72,0,2*PI);x.fill()
    x.fillStyle='#e8c874';x.beginPath();x.arc(0,74,50,0,2*PI);x.fill()
    x.fillStyle='#563918';x.fillRect(5,29,11,45);x.beginPath();x.arc(10,83,23,0,2*PI);x.fill()
    return
   }
   x.fillStyle='rgba(9,38,30,.9)';x.beginPath();x.moveTo(-150,70);x.quadraticCurveTo(-120,132,-20,134);x.quadraticCurveTo(110,134,158,58);x.lineTo(120,72);x.closePath();x.fill()
   x.lineWidth=9;x.strokeStyle='rgba(9,38,30,.9)';for(const [X,h] of [[-70,170],[22,205],[98,140]]){x.beginPath();x.moveTo(X,76);x.lineTo(X+4,76-h);x.stroke();for(const [a,w] of [[.28,40],[.6,31],[.86,22]]){const y=76-h*a;x.fillStyle='rgba(9,38,30,.78)';x.beginPath();x.moveTo(X-w,y);x.quadraticCurveTo(X+10,y+14,X+w,y);x.lineTo(X+w*.8,y-h*.22);x.quadraticCurveTo(X+8,y-h*.16,X-w*.8,y-h*.22);x.closePath();x.fill()}}
   x.strokeStyle='rgba(214,255,226,.45)';x.lineWidth=5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-190+i*14,150+i*16);x.quadraticCurveTo(0,128+i*17,190-i*14,150+i*16);x.stroke()}
   x.strokeStyle='rgba(240,255,244,.6)';x.lineWidth=2;x.beginPath();x.moveTo(-250,-40);x.lineTo(-60,-96);x.lineTo(60,-20);x.lineTo(248,-70);x.moveTo(-60,-96);x.lineTo(-20,-250);x.stroke()
  },{m:{transparent:true,opacity:.94,side:T.DoubleSide,toneMapped:false}})
  const disc=new T.Mesh(new T.CircleGeometry(R,48),m);glass.add(disc,ring)
  const wing=picture(64,48,x=>{x.fillStyle='#d3dcc0';for(const e of [-1,1]){x.beginPath();x.ellipse(32+e*13,18,14,10,e*.5,0,7);x.fill();x.beginPath();x.ellipse(32+e*9,33,9,8,-e*.4,0,7);x.fill()}x.fillStyle='#6d6a4a';x.fillRect(30.5,10,3,28)},{m:{transparent:true,depthWrite:false,side:T.DoubleSide}}),fleet=Array.from({length:bell?0:12},(_,i)=>{const o=new T.Mesh(new T.PlaneGeometry(.05,.037),wing);o.visible=false;root.add(o);return {o,a:i*2.4,r:.03+.012*i,s:.7+.06*(i%5)}})
  let a=PI,v=0,done=0,click=0
  const off=()=>abs(atan2(sin(a),cos(a)))
  return {
   hold:'Turn the glass',begin(){say.card(start)},
   update(dt,t,on,holding){
    v+=((on&&holding&&!done?.42+.95*min(1,max(0,off()-.12)/.7):0)-v)*min(1,dt*(holding?6:10));a+=v*dt;glass.rotation.z=a+(done?0:.02*sin(t*1.3));click+=v*dt;if(click>.26){click=0;say.sound('metal',{v:.12,rate:2.2})}
    if(on&&!done){say.card(off()<.24?'There. Let go':off()<1?'Nearly upright':start);if(off()<.24&&!holding&&v<.12){done=t;say.sound('glint',{v:.6});say.card(bell?'A second shadow in the first':'The sails are moving')
     if(bell){say.sound('metal',{rate:.55});say.later(.44,()=>say.sound('metal',{rate:.83,v:.53}))}}}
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

// The optional practical reply sits alongside the written replies. A finished
// activity goes through the very same choice, distance and tool checks.
const activities={
 'shanty.line':['bay/tools','Tie the line',2],
 'shanty.canoe':['bay/tools','Set the ribs',4],
 'shanty.morning':['bay/tools','Finish the blade',4],
 'bell.blue':['bell/seam','Unpick the cuff.'],
 'bell.chair':['bell/sights','Set both sights.',3],
 'bell.weight':['cairn/guess','Weigh the tackle.'],
 'bell.line':['bell/winch','Haul the net.',2],
 'bell.glass':['lamp/lens','Turn the glass against the light.'],
 'bell.beat':['thorn/stroke','Play Jon’s five strokes.'],
 'town-thorn':['thorn/stroke','Take up the sticks.'],
 cairn:['cairn/guess','Put the words on the scales.'],
 'town-kiln':['kiln/sample','Knock on the bricks.'],
 'town-bowls':['bowls/sink','Hold the bowl over the flame.',1],
 'town-lamp':['lamp/lens','Turn the green glass.'],
 'town-ash':['ash/forge','Break the slag.']
}
export function activity({id,index,step}){
 if(step?.work)return ['crossing',oarVerb(step.work)]
 const a=activities[id]
 if(a&&index===(a[2]||0))return a
}
function bench(g,root,key){
 const bowl=key==='bowls/sink',h=bowl?.54:.73
 build(g,root,b=>{
  for(const x of [-.35,.35])for(const z of [-.21,.21])b.box('oak',0x613e29,x,0,z,.075,h-.05,.08)
  for(const x of [-.35,.35])b.box('oak',0x784728,x,.16,0,.056,.065,.43)
  for(let i=-1;i<=1;i++)b.box('oak',0x926139,0,h-.058,i*.204,.91,.058,.2)
  if(bowl){
   b.put('candlestick',-.19,h,-.11,0,.62)
   b.lamp(-.19,h+.14,-.11,.4,{glow:.75})
  }
 })
}

export function makeHandiwork(scene,g){
 let work=null,finished
 const el=typeof document==='undefined'?null:card()
 function stop(){
  if(!work)return
  const {root,pitch}=work
  if(g.walker)g.walker.pitch=pitch
  root.removeFromParent()
  root.traverse(m=>{
   if(!m.isMesh||m.geometry.userData.shared)return
   m.geometry.dispose()
   for(const k of [].concat(m.material))if(k.userData.mine){k.map.dispose();k.dispose()}
  })
  el?.classList.remove('on')
  work=null
 }
 function begin(entry,finish){
  stop()
  const [key]=activity(entry),q=g.walker
  const root=new T.Group(),start={x:q.x,z:q.z},queue=[]
  const town=entry.id==='salt.dawn'?g.townAt?.():null
  if(town?.port?.id==='salt')q.yaw=town.yaw+PI
  const a=-q.yaw,r=key==='crossing'?.98:key==='kiln/sample'?1.13:1.28
  root.position.set(q.x-r*sin(a),q.y,q.z-r*cos(a))
  root.rotation.y=a
  const x=root.position.x,y=q.y,z=root.position.z
  const w=work={root,key,start,pitch:q.pitch,queue,id:entry.id,record:entry.index}
  const end=choice=>{
   if(work!==w)return
   if(w.anchor)finished={id:w.id,index:w.record}
   stop();finish(choice)
  }
  const say={
   note:t=>g.note?.(t),shake:n=>g.shake?.(n),swing(){if(!g.swing)g.swing=.001},
   answer(){
    w.reply=g.clock
    w.look=q.pitch;w.heading=q.yaw
   },
   grip(p){
    w.touch={at:g.clock,point:root.localToWorld(new T.Vector3(...p))}
   },
   later:(s,f)=>queue.push({at:g.clock+s,f}),
   sound:(k,o)=>g.sound?.emit?.(k,{...o,at:{x,y,z}}),
   card(text,marks,k){
    if(!el)return
    if(text!==w.text){
     w.text=text
     el.querySelector('p').innerHTML=text
     el.querySelector('.row').innerHTML=(marks||[]).map(([n,c])=>'<i class="'+c+(n?' in':'')+'"></i>').join('')
     el.classList.toggle('on',!!text)
    }
    el.style.setProperty('--k',k?max(0,min(1,k)).toFixed(3):0)
   },
   read:()=>end(),choose:end
  }
  if(entry.step?.yaw!=null){
   placeWork(root,workPose(entry,g.w))
   w.anchor=entry
  }else if(acts[key].thing&&entry.id!=='shanty.canoe')bench(g,root,key)
  const act=w.act=acts[key].make(root,say,g,entry)
  act.begin?.()
  if(!acts[key].thing)act.use?.(false,g.clock,null)
  q.pitch=key==='crossing'?-.7:key==='lamp/lens'||key==='bell/sights'?-.4:key==='cairn/guess'?-.46:-.65
  if(w.anchor){
   act.update(0,g.clock)
   const [px,py,pz]=act.list()[0].p
   const target=root.localToWorld(new T.Vector3(px,py,pz))
   q.pitch=atan2(target.y-(q.swim?g.swimmer?.eye??q.y+1.01:q.y+1.67),hypot(target.x-q.x,target.z-q.z))
   q.yaw=atan2(target.x-q.x,q.z-target.z)
  }
  scene.add(root)
 }
 function update(dt){
  if(!work)return
  const {start,act,queue,id,record}=work,t=g.clock,q=g.walker
  if(!q||q.swim&&!work.anchor?.step.wet||g.mode!=='play'||hypot(q.x-start.x,q.z-start.z)>.62||g.p.jobs?.open[id]?.s!==record)return stop()
  if(work.anchor?.step.post)placeWork(work.root,workPose(work.anchor,g.w))
  while(queue.length&&queue[0].at<=t)queue.shift().f()
  act.update(dt,t,true,g.holding?.())
  if(work?.reply!=null&&t-work.reply<.72){
   const k=ease((t-work.reply)/.72),bird=work.anchor?.step.work==='jess'
   q.pitch=work.look+((bird?.19:.044)-work.look)*k
   if(bird)q.yaw=work.heading+(work.anchor.step.yaw-work.heading)*k
  }
 }
 function offer(){
  if(!work)return null
  const {root,act}=work,q=g.walker
  const p=q.pitch||0,direction=new T.Vector3(sin(q.yaw)*cos(p),sin(p),-cos(q.yaw)*cos(p))
  let best=.989,hit
  for(const o of act.list?.()||[]){
   const v=root.localToWorld(new T.Vector3(...o.p))
   const score=v.sub(new T.Vector3(q.x,q.swim?g.swimmer?.eye??q.y+1.01:q.y+1.67,q.z)).normalize().dot(direction)
   if(score>best){hit=o;best=score}
  }
  const text=act.hold||act.tap?.()||(!act.list||hit?act.verb?.(true,hit):'Aim at a piece')
  return {text:text||'Wait',hint:act.hold?'hold':'',go(){
   if(!act.hold&&(!act.list||hit))act.use?.(true,g.clock,hit)
  }}
 }
 // Use the same two-camera contact as stroking a dog. The fingers close
 // at the sighted spot just before the prop starts to move.
 function grip(){
  const h=work?.touch
  if(!h)return null
  const t=g.clock-h.at
  if(t>.75){delete work.touch;return null}
  return {point:h.point,k:ease(t/.19)*ease((.75-t)/.32),back:ease((t-.19)/.47),lift:0}
 }
 return {begin,update,offer,stop,grip,solved:e=>finished?.id===e.id&&finished.index===e.index,get signal(){
   if(work?.reply==null)return 0
   const s=g.clock-work.reply
   return s>.85&&s<1.24||s>1.65&&s<2.03?work.record+1:0
  },get busy(){return !!work},get job(){return work?.id},
  state:()=>work&&{key:work.key,...work.act.state()},
  spots:()=>work?.act.list?.().map(o=>({...work.root.localToWorld(new T.Vector3(...o.p)),name:o.b?.w??o.b?.i??'hand'}))}
}
