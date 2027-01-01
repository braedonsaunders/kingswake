import {sides,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {banner,colours} from './portsStreet.js'
import {bell} from './portsTrades.js'
import {wrought} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {rug} from './prints.js'
import {has,high} from './props.js'
import {bough} from './foliage.js'
import {run,pale,walnut,straw,black,walls,column,steps,carpet,stained,cast,wheel,taper,branch,crown,brazier,bench,table,board,seatOf,briar,rose,boat,oar,hash,norm} from './portsGreatWork.js'
import {lamp,each,hullShell,logShell,reedShell,keepShell,exchangeShell,naveShell,glassShell,forgeShell,palaceShell} from './portsGreat.js'
// What each town has put in its great hall. First the big things, then, for
// whoever has come in, the small ones.
const {PI,sin,cos,max,min,floor,abs,round,sqrt}=Math
const flat=(b,name,x,y,z,w,d,a=0)=>{const m=b.at(x,y,z,a);m.face('print',0xffffff,[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2],1,(()=>{const n={chart:[0,1024],pilot:[1024,1024]}[name],s=1024;return [n[0]/2048,(n[1]+s)/2048,(n[0]+s)/2048,(n[1]+s)/2048,(n[0]+s)/2048,n[1]/2048,n[0]/2048,n[1]/2048]})())}
const sheetOf=(b,x,y,z,w,d,a=0,c=0xf2e8cf)=>{const m=b.at(x,y,z,a);m.face('plain',c,[-w/2,0,d/2],[w/2,0,d/2],[w/2,.002,-d/2],[-w/2,.002,-d/2]);each(4,i=>m.face('plain',0x8a7a60,[-w*.36,.004,d*(.3-i*.18)+.006],[w*(.36-.1*(i%2)),.004,d*(.3-i*.18)+.006],[w*(.36-.1*(i%2)),.004,d*(.3-i*.18)-.006],[-w*.36,.004,d*(.3-i*.18)-.006]))}
const tack=(b,x,y,z,w,c)=>each(w,i=>b.put(c[i%c.length],x+(i-(w-1)/2)*.42,y,z+(i%2?.09:-.08),i*1.9,.9))
const shores=Object.keys(colours)
// The backs of the big chairs are what people remember.
const outline=(w,h,top)=>top==='point'?[[-w/2,0],[w/2,0],[w/2,h*.72],[w*.2,h*.9],[0,h],[-w*.2,h*.9],[-w/2,h*.72]]:top==='round'?[[-w/2,0],[w/2,0],...run(8,t=>[w/2*cos(PI*t),h-w/2+w/2*sin(PI*t)])]:[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]

const rooms={
 west(b,o,stage){
  const {q,l}=o,{X,Z,seat}=q
  hullShell(b,o,stage,[0x9c8062,0x8c7054,0xab8e6e,0x957a5c])
  if(stage===1){
   steps(b,q,'oak',0x8a6242,honey);carpet(b,q,1.9,0x24485c,gilt)
   wheel(b.at(0,0,-Z),0,6.1,1.75,[0x2f6f86,0xd9b24f,0x9e321c],{n:16,tone:walnut,frame:'oak'});cast(b.at(0,0,-Z),0,4.6,2.6,3,4.4,[0x7fc4d8,0xf2d480,0xd06a4a],{k:.4,shaft:.05,slant:0})
   // A racing eight, slung under the keel.
   const s=boat(b,0,6.9,.3,9.6,.95,.42,[0xb8743c,0xa9682f,0xc58449],{rail_:0xe8c88a,n:20});for(const z of [-2.6,2.6]){for(const f of sides)b.cord([[f*.42,7.36,z+.3],[f*.7,9.2,z+.3],[f*1,10.7,z+.3]],.016,0xd8c49a);b.cord([[-.45,7.2,z+.3],[-.3,6.86,z+.3],[0,6.82,z+.3],[.3,6.86,z+.3],[.45,7.2,z+.3]],.016,0xd8c49a)}
   for(const f of sides){const m=table(b,f*4.15,1.1,.98,4.6,{c:0xa9784a});for(const k of sides)bench(b,f*4.15+k*.86,1.1,4.3,k>0?PI/2:-PI/2)}
   // One oar for every quay on the lake, blade up.
   for(const f of sides)each(9,i=>{const id=shores[(f>0?0:9)+i],x=f*(1.9+i*.42),t=.8-.1*i;if(abs(x)<X-.3)oar(b,[x,.34*(abs(x)<3.2),-Z+.2],[x,min(3.5,3.4),-Z+.12],colours[id][0])})
   moulding(b,'oak',walnut,[[-5.6,2.3,-Z+.2],[-1.7,2.3,-Z+.2]],[0,0,1],[[-.04,-.05],[.05,-.05],[.05,.05],[-.04,.05]]);moulding(b,'oak',walnut,[[1.7,2.3,-Z+.2],[5.6,2.3,-Z+.2]],[0,0,1],[[-.04,-.05],[.05,-.05],[.05,.05],[-.04,.05]])
   for(const [x,z] of [[-2.3,-3.2],[2.3,-3.2],[-2.3,2.4],[2.3,2.4]])b.lamp(x,4.3,z,1.6,{a:x,glow:5.2}),b.cord([[x*1.15,9.2,z],[x,4.3,z]],.012,0xbfa67c)
   // The seat is the stern of the boat they won in.
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1.1,c:0x7a4a2a,dye:l.dye});board(b.at(0,y-.1,z-.42),'oak',0x24485c,[[-.5,0],[.5,0],[.86,.75],[.78,1.45],[0,1.72],[-.78,1.45],[-.86,.75]],0,.09,{centre:[0,.8],r:.035})
   const star=b.at(0,y+.98,z-.4);each(8,i=>{const a=i*PI/4,r=i%2?.17:.3;star.face('brass',i%2?brass:gilt,[0,0,.05],[sin(a-.35)*.07,cos(a-.35)*.07,.02],[sin(a)*r,cos(a)*r,.02],[sin(a+.35)*.07,cos(a+.35)*.07,.02])})
  }else{
   for(const f of sides){flat(b,f>0?'chart':'pilot',f*4.15,.766,.4,.86,.86,f*PI/2);sheetOf(b,f*4.25,.768,2.4,.5,.36,.4);b.put('tankard',f*4.4,.76,-.5,1);b.put('mug',f*3.9,.76,2.9,2);b.put('compass',f*4,.77,-.15,1,1.3);branch(b,f*4.15,1.6,{y:.76,h:.32,n:3,glow:1.9});b.put('loaf',f*4.05,.76,-.95,.5)}
   b.put('coil',-5.2,0,4.9,1);b.put('anchor',5.1,0,4.8,.6,.8);b.put('chest',5.2,0,-4.6,-.5);b.put('barrel',-5.3,0,-4.8,1);b.put('barrel',-4.5,0,-5.4,2);b.put('lantern',-5.3,.87,-4.8,1);b.put('helm',0,2.62,-Z+.18,0,1.05)
  }
 },
 drift(b,o,stage){
  const {q,l}=o,{X,Z,seat}=q
  hullShell(b,o,stage,[0x8f7f6c,0x7a8486,0x96705e,0x85886f,0x988a76,0x6f7f86,0xa2957e])
  if(stage===1){
   steps(b,q,'oak',0x7d6450,0x9b8a6a);rug(b,'faded',0,.02,1.2,2.6,4.2,.12);rug(b,'kilim',.3,.024,-2.3,1.9,3.2,-.16)
   // Every window is off a different ship.
   const m=b.at(0,0,-Z);wheel(m,-2.6,5.4,.95,[0x7fb0a8,0xd9b24f],{n:8,tone:walnut,frame:'oak'});stained(m,.6,4.3,1.5,1.5,{frame:'oak',tone:0x5d6a6e,cols:[0x9fc4c8,0xe9dfc0],field:0xdfe8dc,edge:0x7a9a94,seed:3,heads:1});stained(m,3,4.7,.8,1.1,{point:0,frame:'oak',tone:0x8a4a34,cols:[0xe8c890],field:0xf0e2c0,edge:0xb08850,seed:5,heads:1});cast(m,.6,4.3,1.8,2,4.2,[0xc9e0d8,0xf0e2c0],{k:.35,slant:0})
   for(const [x,z,s] of [[-2.2,-2.6,1.5],[2.5,-.4,1.3],[-1.9,3.6,1.7],[1.8,4.4,1.2]])b.lamp(x,4+s*.3,z,s,{a:x,glow:4.8}),b.cord([[x*1.2,9.4,z],[x,4+s*.3,z]],.012,0xbfa67c)
   table(b,-4.3,1.4,2,3,{c:0x8a6242});for(const z of [-.4,1.2,2.8])0
   // The back of the chair is somebody's rudder, somebody's wheel and somebody's rail.
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1,c:0x5d6a6e,dye:0x9b4a34,trim:brass});board(b.at(0,y,z-.4),'oak',0x8b7a62,[[-.45,0],[.42,0],[.5,1.1],[.16,1.75],[-.3,1.6],[-.5,.9]],0,.08,{edge:null,centre:[0,.8]});b.put('helm',0,y+.55,z-.33,0,1.2)
  }else{
   for(const [k,[f,z,y,a]] of [[1,-3.4,2.6,-PI/2],[1,1.6,3,-PI/2],[-1,-1.8,2.8,PI/2],[-1,3.4,2.5,PI/2]].entries())b.put('figurehead',f*(X-1.55),y,z,a+(k%2?.1:-.08),1.15)
   const S=[['chair',-1.9,.4,.7],['stool',-1.4,2.3,.1],['chair',1.6,.6,-.8],['keg',2.1,2.3,.2],['stool',1.3,3.4,1],['crate',-1.7,3.9,.3]];for(const [n,x,z,a] of S){b.put(n,x,0,z,a+PI);b.seat(x,n==='keg'?.9:.46,z,PI*0+a,0,'stool')}
   b.put('chest',4,0,-2.7,-.5,1.1);b.put('barrel',5.1,0,-2.7,1);b.put('candlestick',4.9,0,-1.6,.6,1.2);b.put('bell',4.1,.62,-2.6,0,1.1);b.put('capstan',4.4,0,3.2,.5,.8);b.put('binnacle',-5.4,0,-4.4,.6);b.put('clock',-5.35,0,3.9,PI/2);b.put('clock',-5.3,0,4.7,PI/2-.2,.9);b.put('anchor',5.2,0,.9,1.2,.9);b.put('trough',1,0,-9,0,.01)
   tack(b,-4.3,.76,1,3,['jug','goblet','compass']);b.put('lute',-4.9,.76,2.2,.6);b.put('bust',-3.8,.76,2.5,.9,1.1);b.put('vase',-4.8,.76,.2,1);b.put('ledger',-4,.76,1.6,.4);branch(b,-4.4,.75,{y:.76,h:.34,n:3,glow:2});b.put('whale',4.8,0,4.7,-2.3,1);b.put('gull',.5,5.98,-Z+.5,.4)
  }
 },
 oak(b,o,stage){
  const {q,l}=o,{X,Z,seat,h}=q,trees=[[3.7,2.9],[-3.7,2.9],[3.7,-2.3],[-3.7,-2.3]]
  logShell(b,o,stage,[0xa88a68,0x9a7c5c,0xb59674],[0,3.9,2.3,2.75])
  if(stage===1){
   steps(b,q,'oak',0x8a6242,0xb98a55,{});stained(b.at(0,0,-Z),0,3.9,2.3,2.1,{frame:'oak',tone:walnut,cols:[0x6fae5a,0xe0a93c],field:0xcfe0a0,edge:0x3f7a3e,heart:0xf2c14e,heads:1});cast(b.at(0,0,-Z),0,3.9,2.4,2.6,3.6,[0xa8d870,0xf2cf70],{k:.42,slant:0})
   // Four oaks that were here first. They have been let grow through the roof.
   for(const [k,[x,z]] of trees.entries()){
    const g=(t,i)=>[x+.16*sin(t*3+k)*t,7.6*t,z+.14*cos(t*4+k*2)*t]
    b.tube('bark',0x9a8a74,run(12,g),t=>.44*(1+.55*max(0,.12-t)*8)*(1-.34*t),14);each(6,i=>{const a=i/6*tau+k;b.tube('bark',0x8f8068,[[x+.32*cos(a),.5,z+.32*sin(a)],[x+.58*cos(a),.14,z+.58*sin(a)],[x+.95*cos(a),-.04,z+.95*sin(a)]],t=>.13*(1-.7*t),7)})
    each(5,i=>{const a=i/5*tau+k*1.3,y=4+i*.62,p=g(y/7.6),R=1.7+.5*hash(k,i),e=[p[0]+R*cos(a),y+1.5+.4*hash(i,k),p[2]+R*sin(a)],mid=[p[0]+R*.5*cos(a),y+.5,p[2]+R*.5*sin(a)];if(abs(e[0])>X-.1||abs(e[2])>Z-.1)return
     b.tube('bark',0x9a8a74,[p,mid,e],t=>.17*(1-.72*t),8)
     each(7,j=>{const t=.45+j*.09,c=t<.75?mid:e,u=a+(j%2?.9:-.9)+j*.3,s=[mid[0]+(e[0]-mid[0])*min(1,(t-.45)*1.9),mid[1]+(e[1]-mid[1])*min(1,(t-.45)*1.9),mid[2]+(e[2]-mid[2])*min(1,(t-.45)*1.9)],L=.75;leafy(b,s,[s[0]+L*1.5*cos(u),s[1]+.12,s[2]+L*1.5*sin(u)],[-sin(u),0,cos(u)],1.15,j%3?10:2,p)})})
   }
   // The fire everybody sits round, on stumps cut to size.
   lathe(b,'stone',granite,0,0,.7,[[1.12,0],[1.12,.3],[1,.4],[.82,.4],[.78,.12],[.0001,.1]],18);b.fire(0,.16,.7,.85,1,{n:7,smoke:0,halo:9,sparks:true});each(5,i=>b.tube('bark',0x6a5a48,[[.5*cos(i*1.3),.16,.7+.5*sin(i*1.3)],[-.2*cos(i*1.3),.42,.7-.2*sin(i*1.3)]],.08,7))
   for(const a of [-2.35,-1.45,1.45,2.35]){const x=2.35*sin(a),z=.7+2.35*cos(a);stump(b,x,z,.3,.46)}
   for(const f of sides)each(3,i=>{bench(b,f*5.75,-4.2+i*3.6,2.6,-f*PI/2,{c:0xa87850})})
   const [x,y,z]=seat;throneOfOak(b,x,y,z,l)
   for(const z of [-4.2,4.6])crown(b,0,5.2,z,.95,9,11,{glow:5.4})
  }else{
   for(const [k,[x,z]] of trees.entries()){b.put('lantern',x+.55*(x>0?-1:1),1.9,z+.2,k);b.tube('brass',wrought,[[x+.3*(x>0?-1:1),2.5,z+.1],[x+.55*(x>0?-1:1),2.52,z+.2],[x+.55*(x>0?-1:1),2.42,z+.2]],.012,5);b.effect('halo',x+.55*(x>0?-1:1),2.1,z+.2,2.4)}
   b.put('axe',1.15,.34,-4.35,.4);b.put('saw',5.95,1.35,-1.6,-PI/2);b.put('basket',5.3,0,-5.2,1,1.5);b.put('apples',-5.2,0,-5.2,1);b.put('owl',-3.4,4.55,-2.0,.8);b.put('hen',2.2,0,4.6,2);b.put('mug',.95,.41,1.2,1);b.put('stockpot',-.75,.42,1.2,1,1.2);b.put('woodpile',5.3,0,5.2,1);b.put('spinning',-5.1,0,5,.9)
  }
 },
 pine(b,o,stage){
  const {q,l}=o,{X,Z,seat,h,rise}=q
  logShell(b,o,stage,[0xc2a27a,0xb4946c,0xcdb08a],[0,3.7,1.7,3.2])
  if(stage===1){
   steps(b,q,'oak',0xa9784a,pale);stained(b.at(0,0,-Z),0,3.7,1.7,2.5,{frame:'oak',tone:walnut,cols:[0x4f8a6a,0xe0c080],field:0xdfead0,edge:0x2f5f4a,heart:0xf0d060,heads:1,point:2});cast(b.at(0,0,-Z),0,3.7,1.9,2.8,3.6,[0xb8e0b0,0xf2dc90],{k:.36,slant:0})
   // Six masts, stepped and stayed as if there were a wind in here.
   for(const f of sides)for(const [k,z] of [-3.4,.2,3.8].entries()){
    const x=f*5.1,H=h+rise*(1-5.1/7)-.35;lathe(b,'oak',0xd9a566,x,0,z,[[.34,0],[.34,.3],[.29,.36],[.27,H*.6],[.2,H]],16);lathe(b,'oak',walnut,x,0,z,[[.44,0],[.46,.08],[.42,.2],[.36,.26]],16);for(const y of [1.1,2.6,4.2,5.8])lathe(b,'brass',wrought,x,y,z,[[.285,-.05],[.31,-.045],[.31,.045],[.285,.05]],16)
    b.beam('oak',0xc08a50,[x,5.2,z],[f*1.6,h+1.6,z],.16,.2)
    for(const s of sides){b.cord([[x,6.4,z],[x+s*.02,3,z+s*.9],[x,.3,z+s*1.35]],.014,0x5a4a38);if(s*f>0)0}
   }
   // The one they are working on, on trestles, with the bark still on one end.
   for(const z of [-2.4,.4,3.2]){b.box('oak',walnut,-3.1,.5,z,1.1,.12,.16);for(const f of sides)b.beam('oak',oak,[-3.1+f*.5,0,z+.18],[-3.1+f*.32,.55,z],.08),b.beam('oak',oak,[-3.1+f*.5,0,z-.18],[-3.1+f*.32,.55,z],.08)}
   b.tube('oak',0xe0b070,[[-3.1,.94,-3.1],[-3.1,.94,1.6],[-3.1,.94,3.2]],t=>.24+.07*t,18);b.tube('bark',0x8a6a4c,[[-3.1,.94,3.1],[-3.1,.94,4.05]],.345,14);b.round('oak',0xf0c98a,-3.1,.94,-3.1,.001,.001,.001,6)
   const t=table(b,3.2,1.3,1.2,2.4,{c:0xb98a55,h:.86})
   for(const z of [-4.4,1,5])crown(b,0,4.9,z,.85,8,11,{glow:5.2})
   // A crosstree for a back, and a pennant.
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1,c:0xa06e42,dye:l.trim});for(const f of sides){b.tube('oak',0xd9a566,[[f*.42,y-.1,z-.36],[f*.34,y+1.5,z-.4],[f*.05,y+2.5,z-.44]],.05,9);b.tube('oak',0xd9a566,[[f*.42,y+.9,z-.37],[0,y+1.02,z-.36]],.035,8)};board(b.at(0,y,z-.4),'oak',0x33634c,outline(.62,1.55,'point'),0,.05,{centre:[0,.7]});b.face('canvas',l.dye,[0,y+2.2,z-.4],[.9,y+2.3,z-.3],[0,y+2.52,z-.4]);b.face('canvas',l.dye,[0,y+2.52,z-.4],[.9,y+2.3,z-.3],[0,y+2.2,z-.4])
  }else{
   sheetOf(b,3.15,.868,1.5,.95,.7,.1,0xf4ead0);sheetOf(b,3.3,.872,.7,.6,.42,-.3,0xe8dcc0);b.put('compass',3.5,.87,2.1,1,1.3);b.put('scrolls',2.85,.86,2.15,1);b.put('ledger',3.6,.86,.4,.4);branch(b,3.2,1.05,{y:.86,h:.3,n:3,glow:2.2});b.put('stool',2.2,0,1.2,1);b.seat(2.2,.46,1.2,0,0,'stool')
   b.put('axe',-2.2,0,2,.6,1,null,0,.2);b.put('plane',-3.1,1.2,.2,PI/2,1.3);b.put('saw',-3.1,1.22,-1.4,.9,1);b.put('bucket',-2.1,0,-.8,1);b.put('ladder',-5.2,0,-1.6,PI/2,1.7);b.put('coil',4.3,0,-5,1);b.put('coil',4.4,.2,-5.05,2,.9);b.put('goose',.9,.17,-3.3,2.6)
   // Shavings, as long as a ribbon.
   each(46,i=>{const x=-3.1+(hash(i,1)-.5)*1.7,z=-3+hash(i,2)*5.6,a=hash(i,3)*tau,r=.05+.04*hash(i,4);const P=t=>[x+cos(a)*(t*.22)+r*cos(t*9),.03+r+r*sin(t*9),z+sin(a)*(t*.22)];for(let j=0;j<6;j++){const p=P(j/6),e=P((j+1)/6),w=[-sin(a)*.03,0,cos(a)*.03];const q=[p.map((v,k)=>v-w[k]),p.map((v,k)=>v+w[k]),e.map((v,k)=>v+w[k]),e.map((v,k)=>v-w[k])];b.face('oak',0xf0cd90,...q);b.face('oak',0xe0b878,...q.reverse())}})
  }
 },
 veil(b,o,stage){
  const {q,l}=o,{X,Z,seat}=q
  reedShell(b,o,stage,{light:[0xe2f0e0,0xc4e0d4]})
  const pool=[0,-.55,4.4,5.8]
  if(stage===1){
   steps(b,q,'oak',0xb79a66,0x9c7a48)
   // Open water in the middle of the floor. The lake is let in under the wall.
   const [px,pz,pw,pd]=pool,W=pw/2,D=pd/2;b.face('plain',0x12302c,[px-W,.05,pz+D],[px+W,.05,pz+D],[px+W,.05,pz-D],[px-W,.05,pz-D]);b.face('spring',0x24564e,[px-W,.3,pz+D],[px+W,.3,pz+D],[px+W,.3,pz-D],[px-W,.3,pz-D])
   for(const [x0,z0,x1,z1,s] of [[-W,-D,W,-D,[0,0,-1]],[W,-D,W,D,[1,0,0]],[W,D,-W,D,[0,0,1]],[-W,D,-W,-D,[-1,0,0]]]){b.tube('oak',straw,[[px+x0,.36,pz+z0],[px+x1,.36,pz+z1]],.11,10);b.tube('oak',0xb98f4e,[[px+x0,.16,pz+z0],[px+x1,.16,pz+z1]],.13,10)}
   // Her chair is in a punt, and the punt is on a rope.
   const [x,y,z]=seat;const m=boat(b,0,.2,z,2.9,1.15,.3,[0x2f5a5a,0x37686a,0x2a5050],{rail_:0xd6b878});seatOf(b,x,y,z-.1,{w:.8,c:0x9c7a48,dye:l.dye,foot:.3,trim:brass});for(let i=-4;i<=4;i++)b.tube('oak',i%2?straw:0xb98f4e,[[i*.085,y-.05,z-.46],[i*.13,y+.8,z-.6],[i*.17,y+1.55-.02*i*i,z-.62]],.035,7);b.tube('oak',0x9c7a48,run(10,t=>{const i=t*8-4;return [i*.155,y+1.12-.01*i*i,z-.57]}),.04,7)
   b.cord([[.1,.5,z+1.4],[.5,.36,z+2.2],[1.4,.5,pz+D]],.014,0xb09a70)
   for(const f of sides)each(3,i=>{const Zi=-3.4+i*3;bench(b,f*4.85,Zi,2.5,-f*PI/2,{c:0xb98f4e,h:.4})})
   for(const [x,z,c] of [[-3.3,-3.4,1.5],[3.3,-3.4,1.5],[-3.3,2,1.5],[3.3,2,1.5],[0,4.6,1.3]]){b.cord([[x*.9,8,z],[x,4.1,z]],.01,0x9c7a48);b.lamp(x,4.1,z,c,{glow:4.6})}
  }else{
   // Lilies, and candles set on the water in walnut shells.
   each(15,i=>{const x=(hash(i,1)-.5)*3.9,z=-.55+(hash(i,2)-.5)*5.3;if(abs(x)<.8&&z<-.6&&z>-4)return;const r=.13+.12*hash(i,3),a=hash(i,4)*tau;let last;for(let k=0;k<=10;k++){const t=a+k/10*(tau-.5);const v=[x+r*cos(t),.312,z+r*sin(t)];if(last)b.face('plain',i%3?0x3f7a44:0x5a9450,[x,.313,z],v,last);last=v};if(i%4===0)rose(b,[x,.32,z],.09,0xf4e6ee,i)})
   for(const [x,z] of [[-1.5,.8],[1.3,1.4],[-.6,1.9],[1.7,-.5],[-1.7,-1.6],[.5,.5]]){lathe(b,'oak',0x8a5a34,x,.3,z,[[.0001,0],[.07,.015],[.1,.05],[.085,.05],[.0001,.03]],10);taper(b,x,.33,z,.7,1.5)}
   b.put('trap',5.4,0,4.9,1);b.put('trap',5.0,0,5.5,2);b.put('netheap',-5.1,0,4.9,1);b.put('fishbasket',-4.2,0,5.4,1);b.put('basket',5.2,0,-5,1,1.6);b.put('urnflowers',-3.6,.17,-5.5,1);b.put('urnflowers',3.6,.17,-5.5,2);b.put('loon',1.2,.24,.9,2.4,.9)
  }
 },
 tarn(b,o,stage){
  const {q,l}=o,{X,Z,seat}=q
  reedShell(b,o,stage,{mat:0xc4a868,light:[0xf2e6b4,0xe0d898]})
  if(stage===1){
   steps(b,q,'oak',0x8a6a42,straw,{skip:s=>s.x});carpet(b,q,1.7,0x2f6a48,gilt)
   // Two sides, two rows each, and green rushes to sit on.
   for(const f of sides){
    b.box('oak',0x7a5a38,f*4.45,0,.6,1.9,.29,7,.7);b.box('oak',0x7a5a38,f*5.35,0,.6,1.9,.6,7,.7)
    for(const [x,y] of [[4.05,.31],[5.2,.62]]){b.box('oak',0x6a4a30,f*x,y,.6,.5,.38,6.7,.8);b.box('canvas',0x3f7d50,f*x,y+.38,.6,.5,.08,6.66,.9);b.box('oak',0x6a4a30,f*(x+.27),y,.6,.06,.98,6.8,.8);moulding(b,'oak',honey,[[f*(x+.27),y+.99,-2.8],[f*(x+.27),y+.99,4]],[-f,0,0],[[-.05,-.03],[.06,-.03],[.07,.01],[-.05,.04]]);b.seat(f*x,y+.46,.6,-f*PI/2,6.6,f<0?'aye':'no')}
   }
   const t=table(b,0,-1.6,1.5,.85,{c:0x7a5a38,h:.8});b.box('canvas',0x2f6a48,0,.79,-1.6,1.56,.022,.7)
   // Lamps in eel traps, for want of anything better, two hundred years ago.
   for(const x of [-1.9,1.9])for(const z of [-3.6,.4,4.2]){b.cord([[x,8.2,z],[x,4.7,z]],.012,0x7a6a48);b.put('trap',x,4.05,z,z,1.15);b.effect('wick',x,4.4,z,.07,.15);b.effect('halo',x,4.35,z,4.6)}
   // The chair, under the eel.
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1,c:0x6a4a30,dye:0x2f6a48});board(b.at(0,y,z-.4),'oak',0x6a4a30,outline(1,1.75,'round'),0,.07,{centre:[0,.8]});each(7,i=>b.tube('oak',straw,[[(i-3)*.12,y+.1,z-.36],[(i-3)*.12,y+1.35-.03*(i-3)**2,z-.36]],.034,6))
   b.tube('brass',0x3f6a52,run(40,t=>[1.15*sin(t*tau*1.5)*(1-.35*t),y+.2+2.6*t,z-.5+.08*cos(t*9)]),t=>.1*min(1,t*7)*(1-.35*t),10);lathe(b,'brass',0x4f8264,1.15*sin(tau*1.5)*.65,y+2.76,z-.45,[[.06,0],[.1,.08],[.09,.2],[.04,.3],[.0001,.33]],10)
  }else{
   b.put('mace',0,.84,-1.6,PI/2,1.5,null,PI/2);b.put('ledger',.5,.815,-1.6,.2,1.2);b.put('goblet',-.5,.815,-1.7,1);branch(b,.05,-1.85,{y:.81,h:.32,n:3,glow:2});for(const f of sides){sheetOf(b,f*4.05,.78,-1.4+f,.3,.24,.5);b.put('hat_straw',f*5.2,1.1,3+f*.4,1);b.put('urnflowers',f*2.2,0,-4.3,f)}
   b.put('stool',0,0,-.75,0);b.put('basket',5.2,0,-4.6,.4,1.6);b.put('netheap',-5.2,0,-4.9,2);b.put('cat',-5.2,1.1,1.7,.7)
  }
 },
 thorn(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  keepShell(b,o,stage,{stone:0x9a7a74,arch:0xb8a698,glass:{cols:[0xa82838,0xf0c070],field:0xe8c8b0,edge:0x6a1a28,heart:0xf2b040},floor:[0x7a6a66,0x685a58]})
  if(stage===1){
   steps(b,q,'stone',0x7a6a66,0xc8b8a8);carpet(b,q,2.2,l.dye,gilt)
   // Three iron briars a side, up the columns and into the roof.
   for(const f of sides)for(const [k,z] of [-3.2,1.2,5.6].entries()){
    lathe(b,'stone',0xb8a698,f*3.4,0,z,[[.52,0],[.52,.24],[.4,.34],[.36,.5],[.0001,.5]],16)
    each(3,j=>{const a0=j/3*tau+k,P=t=>{const a=a0+t*5.4*(f>0?1:-1),r=.17+.03*sin(t*8+j)+(t>.72?(t-.72)*(6+j*1.5):0),out=t>.72?a0+k*.9:a;return [f*3.4+r*cos(out),.45+t*(H-1.2),z+r*sin(out)]};briar(b,run(34,P),t=>.085*(1-.6*t),{every:.42,thorn:.12,roses:3,dye:0xb02a38,seed:j+k})})
   }
   briar(b,run(40,t=>[-X+.5+t*(2*X-1),9.4+1.1*sin(t*PI)+.25*sin(t*17),-6.2]),.07,{every:.3,roses:7,dye:0xb02a38});briar(b,run(40,t=>[X-.5-t*(2*X-1),9.1+1.3*sin(t*PI)+.25*cos(t*15),-6.4]),.06,{every:.3,roses:5,dye:0xb02a38})
   // The portcullis, which has not come all the way down since it was hung.
   const g=b.at(0,0,Z-.24);each(9,i=>{const x=-1.8+i*.45;g.beam('plain',iron,[x,3.35,0],[x,6.4,0],.075);g.round('plain',wrought,x,3.12,0,.001,.24,.05,6)});each(6,i=>g.beam('plain',iron,[-2,3.6+i*.5,0],[2,3.6+i*.5,0],.06,.05));for(const f of sides)g.box('stone',0xb8a698,f*2.3,0,.02,.34,6.6,.4)
   for(const f of sides)for(const z of [-4.4,0,4.4]){banner(b.at(f*(X-.44),0,z,-f*PI/2),0,4.6,0,1.05,2.3,z?l.dye:l.trim,'thorn')}
   for(const f of sides){brazier(b,f*2.5,-5.4,{glow:6});brazier(b,f*2.5,3.4,{glow:6})}
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1.15,d:.8,c:0x3a2622,dye:l.dye,m:'oak'});board(b.at(0,y,z-.42),'oak',0x4a2c28,outline(1,1.7,'point'),0,.08,{centre:[0,.8],edge:0x6a6a70});each(7,i=>{const u=i-3;briar(b,run(12,t=>[u*(.12+.17*t),y+.2+t*(2.7-.16*u*u),z-.5-.25*t+.08*sin(t*6+i)]),.055,{every:.2,thorn:.1,roses:i%2?0:1,dye:0xb02a38,seed:i})})
  }else arms(b,q,l,[-5.6,-1.6,2.9,6.9])
 },
 elm(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  keepShell(b,o,stage,{stone:0x9aa888,arch:0xd8d4b8,glass:{cols:[0x3f7a56,0xe6c860],field:0xdde4c0,edge:0x2a5a3e,heart:0xf0d060},floor:[0x8c907c,0x767a68]})
  if(stage===1){
   steps(b,q,'oak',0x6a4a30,0xa87c4c);carpet(b,q,2,l.dye,gilt,Z-.5,-5.7)
   for(const [m,w,side] of walls(b,q))if(side!=='front'){const n=round(w/1.2);each(n,i=>{const x=-w/2+(i+.5)*w/n;m.panel('oak',0x6e4c31,x,.2,.06,w/n-.02,4.2,.75);moulding(m,'oak',0x8a6240,[[x-.45,.7,.07],[x+.45,.7,.07],[x+.45,4,.07],[x-.45,4,.07],[x-.45,.7,.07]],[0,0,1],[[-.01,-.04],[.03,-.04],[.05,0],[.03,.04],[-.01,.04]],{ends:false})});moulding(m,'oak',walnut,[[-w/2,4.45,.06],[w/2,4.45,.06]],[0,0,1],[[-.02,-.08],[.08,-.08],[.16,.02],[.16,.08],[-.02,.08]],{ends:false})}
   // The bench: as high as a horse, so that nobody sees the judge's slippers.
   const D=-Z+2.55,y=.51,d=b.at(0,y,D);d.box('oak',0x5b3a26,0,0,0,4.6,1.02,.9);d.box('oak',0x8a5c38,0,1.02,0,4.8,.07,1.05);each(5,i=>{const x=(i-2)*.9;d.panel('oak',0x7a4e30,x,.14,.455,.76,.74);moulding(d,'oak',honey,[[x-.33,.2,.46],[x+.33,.2,.46],[x+.33,.82,.46],[x-.33,.82,.46],[x-.33,.2,.46]],[0,0,1],[[-.01,-.03],[.025,-.03],[.04,0],[.025,.03],[-.01,.03]],{ends:false})});each(4,i=>d.box('brass',gilt,(i-1.5)*.9,.16,.47,.03,.74,.03))
   for(const f of sides)for(const z of [0,1.7,3.4,5.1])bench(b,f*4.1,z,4.2,PI,{back:.52,c:0x8a5c38,h:.45})
   // A railed box for whoever it is about.
   const k=b.at(4.6,0,-3.7);k.box('oak',0x6a4a30,0,0,0,2,.2,1.6);for(const [x,z,w,e] of [[0,.76,2,.08],[-.96,0,.08,1.6],[.96,0,.08,1.6]]){k.box('oak',0x8a5c38,x,1.08,z,w+.06,.07,e+.06);each(w>1?8:6,i=>{const t=(i+.5)/(w>1?8:6)-.5;lathe(k,'oak',honey,x+(w>1?t*w:0),.2,z+(w>1?0:t*e),[[.03,0],[.045,.1],[.022,.25],[.04,.5],[.024,.75],[.035,.88]],7)})}
   // An elm in relief behind the judge, gilt, one leaf for every road.
   const e=b.at(0,0,-Z+.12);const limb=(x,y,a,r,n)=>{const L=n*.42,X1=x+sin(a)*L,Y1=y+cos(a)*L;e.tube('brass',0xc89a4a,[[x,y,0],[(x+X1)/2+.05*cos(a*3),(y+Y1)/2,.04],[X1,Y1,0]],t=>r*(1-.4*t),7);if(n>1)for(const s of [-1,1])limb(X1,Y1,a+s*(.3+.1*n*.5),r*.62,n-1);else for(let i=0;i<4;i++){const u=a+(i-1.5)*.7;e.face('brass',i%2?gilt:0x9ab05a,[X1,Y1,.05],[X1+sin(u-.4)*.12,Y1+cos(u-.4)*.12,.08],[X1+sin(u)*.24,Y1+cos(u)*.24,.05],[X1+sin(u+.4)*.12,Y1+cos(u+.4)*.12,.08])}};e.tube('brass',0xc89a4a,[[0,4.8,0],[.05,5.6,.05],[0,6.4,0]],t=>.2-.05*t,9);for(const a of [-.75,-.25,.25,.75])limb(0,6.3,a,.12,4)
   for(const z of [-4.4,.4,5.4])crown(b,0,5.7,z,1.05,10,H,{glow:6,metal:brass})
   const [x,yy,z]=seat;seatOf(b,x,yy,z,{w:1.05,c:0x4a2e20,dye:l.dye});board(b.at(0,yy,z-.4),'oak',0x4a2e20,outline(1,2,'point'),0,.08,{centre:[0,.9]});b.box('canvas',l.dye,0,yy+.15,z-.385,.66,1.05,.05)
  }else{
   const D=-Z+2.55;b.put('ledger',-.5,1.6,D,0,1.3);b.put('tomes',1.3,1.6,D,.3);b.put('tomes',1.35,1.74,D,.9,.8);b.put('hammer',.55,1.62,D+.1,1.2,.9,null,PI/2);sheetOf(b,0,1.605,D+.1,.42,.3,.1);branch(b,-1.7,D,{y:1.6,h:.36,n:3,glow:2.4});branch(b,1.9,D,{y:1.6,h:.36,n:3,glow:2.4})
   b.put('scrolls',-2.1,1.6,D+.15,1);b.put('stool',4.6,.2,-3.7,0);b.put('bookshelf',-6.75,0,-3.2,PI/2);b.put('bookshelf',-6.75,0,-4.9,PI/2);b.put('hat_circlet',4.4,.45,3.5,1);b.put('hat_straw',-3.2,.45,1.8,2);b.put('basket',-5.3,.45,5.1,1);for(const f of sides)banner(b.at(f*(X-.44),0,-6.5,-f*PI/2),0,8.6,0,1.1,2.6,l.dye,'elm')
  }
 },
 rook(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  keepShell(b,o,stage,{stone:0x55525c,arch:0x716d78,glass:{cols:[0x5a6f9a,0xc8d4ea],field:0xaebbd4,edge:0x2f3a5a,heart:0xd84a3a},floor:[0x4a4850,0x3e3c44]})
  if(stage===1){
   steps(b,q,'stone',0x45434b,0x8a8690);carpet(b,q,2.4,0x5e1420,0xb0a89a)
   // Beams for perching, and what perches on them.
   for(const z of [-4.4,0,4.4]){b.box('oak',0x2a2220,0,7.3,z,2*X-.3,.34,.34);for(const f of sides)b.beam('oak',0x2a2220,[f*(X-.2),5.9,z],[f*(X-1.6),7.35,z],.2)}
   each(17,i=>{const z=[-4.4,0,4.4][i%3],x=-5.9+floor(i/3)*2.15+hash(i,2)*1.1,s=1.9+.7*hash(i,1);ironRook(b.at(x,7.64,z,(hash(i,3)-.5)*1.3),s*.33)})
   for(const f of sides){column(b,'stone',0x55525c,f*3.6,-4.2,.4,6.4,{head:0x8a8690,foot:0x8a8690});ironRook(b.at(f*3.6,6.4,-4.2,-f*.5),1,true)}
   for(const f of sides){brazier(b,f*2.4,-2.2,{glow:6.2});brazier(b,f*2.4,3.4,{glow:6.2});for(const z of [-4.4,0,4.4])banner(b.at(f*(X-.44),0,z,-f*PI/2),0,4.6,0,1.1,2.5,z?0x5e1420:0x26262e,'rook')}
   // The north, on a table, with the marshal's pins in it.
   const t=table(b,-4.3,.4,1.9,3.9,{c:0x3a2c26,h:.88});flat(b,'chart',-4.3,.888,.4,3.5,1.7,PI/2)
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1.2,d:.82,c:0x201c1e,dye:0x5e1420,trim:0x8a8690});board(b.at(0,y,z-.42),'oak',0x201c1e,[[-.5,0],[.5,0],[.56,1.6],[.3,2.5],[0,2.9],[-.3,2.5],[-.56,1.6]],0,.1,{centre:[0,1.2],edge:0x8a8690})
   // Two wings behind it, every feather a blade.
   for(const f of sides)each(11,i=>{const a=.18+i*.135,L=2.7-.11*i,w=.13,p=[f*.45,y+1.5-i*.05,z-.55-.01*i],d=[f*sin(a),cos(a)],n=[f*cos(a),-sin(a)],e=t=>[p[0]+d[0]*L*t,p[1]+d[1]*L*t],A=e(.1),B=e(.8),C=e(1);const v=(o,k)=>[o[0]+n[0]*w*k,o[1]+n[1]*w*k,p[2]];const face=[v(A,-.6),v(A,.6),v(B,1),v(B,-1)];b.face('brass',black,...(f>0?[...face].reverse():face));b.face('brass',black,...(f>0?face:[...face].reverse()));for(const s of [[v(B,-1),v(B,1),[...C,p[2]]]]){b.face('brass',0x3a3a44,...s);b.face('brass',0x3a3a44,...[...s].reverse())}})
  }else{
   arms(b,q,l,[-6,6.7]);const pins=[[-3.9,1.7],[-4.6,.9],[-4.1,.1],[-4.8,-.5],[-3.8,-.9],[-4.4,1.3]];for(const [i,[x,z]] of pins.entries()){b.tube('brass',i%2?gilt:wrought,[[x,.89,z],[x,1.06,z]],.007,5);b.face('canvas',i%2?0x5e1420:0x34486c,[x,1.0,z],[x+.09,1.03,z],[x,1.06,z]);b.face('canvas',i%2?0x5e1420:0x34486c,[x,1.06,z],[x+.09,1.03,z],[x,1.0,z])}
   branch(b,-4.9,2,{y:.88,h:.36,n:3,glow:2.4});branch(b,-3.8,-1.2,{y:.88,h:.36,n:3,glow:2.4});b.put('horse',-4.5,.89,.4,1);b.put('helmet',5.4,0,-6,1);b.put('chest',5.9,0,-7.8,-.6,1.1);b.put('goblet',-3.6,.88,.7,1);each(9,i=>{const x=-3.5+hash(i,5)*7,z=-4+hash(i,6)*9,a=hash(i,7)*tau;b.face('plain',0x1c1a22,[x,.026,z],[x+.05*cos(a+.5),.026,z+.05*sin(a+.5)],[x+.3*cos(a),.026,z+.3*sin(a)],[x+.05*cos(a-.5),.026,z+.05*sin(a-.5)])})
  }
 },
 powder(b,o,stage){
  const {q,l}=o,{Z,seat}=q
  exchangeShell(b,o,stage,{wall:0xe2c6a5,glass:{cols:[0xae3e24,0x407e75],field:0xdce7cd,edge:0x254944,heart:0xf2bd56}})
  if(stage===1){
   steps(b,q,'stone',granite,lime)
   carpet(b,q,1.72,l.dye,gilt,Z-.45,-2.47)
   seatOf(b,...seat,{w:1.15,c:walnut,dye:l.dye})
   const back=b.at(0,0,-Z)
   wheel(back,0,8.7,1.95,[l.dye,0xddaf54,0x528886],{n:12})
   cast(back,0,8,3,3,4,[0xe6ae68,0x92b5b4],{k:.4,slant:0})
  }
  for(const f of sides){
   const m=b.at(f*4.35,0,.35)
   if(stage===1){
    table(m,0,0,1.6,5.4,{h:.84,c:walnut})
    for(let j=0;j<7;j++)m.box('oak',j%2?0x9f7245:0xc09968,0,.84,-2.23+j*.3,1.35,.047,.294)
    m.box('brass',brass,-f*.38,.89,0,.17,.05,5.24)
    banner(m,0,8.9,-Z+.86,1.65,4.3,f<0?l.dye:0x326565)
   }else{
    for(let i=-50;i<=50;i++)m.box('oak',black,-f*.34,.94,i*.05,i%10?.056:.14,.006,.009)
    m.put('scale',f*.34,.84,.72,.2)
    m.put('hammer',f*.2,.84,1.65,.34)
    m.put('lantern',f*.44,.84,2.27,1.4)
   }
  }
 },
 cairn(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  exchangeShell(b,o,stage,{wall:0xe8cfa8,glass:{cols:[0xf0a050,0xf8e0b0],field:0xf6e8c8,edge:0xb8602c,heart:0xffc860}})
  if(stage===1){
   steps(b,q,'stone',0xa89c86,lime);carpet(b,q,1.7,l.dye,gilt,Z-.6,-2.4)
   wheel(b.at(0,0,-Z),0,9.1,1.7,[0xd8742c,0xf2d080,0x4a6a80],{n:12});cast(b.at(0,0,-Z),0,8,3,3,4,[0xf8b868,0xf8e0b0],{k:.4,slant:0})
   // The great scales. A crate one side, a cairn the other, and a cat to settle it.
   const s=b.at(0,0,-1.75);s.box('stone',lime,0,0,0,.78,.4,.78);s.box('stone',granite,0,.4,0,.62,.2,.62);lathe(s,'brass',brass,0,.6,0,[[.2,0],[.24,.08],[.12,.2],[.1,1.4],[.16,1.55],[.09,1.7],[.08,4.1],[.17,4.25],[.12,4.4],[.0001,4.62]],16)
   moulding(s,'brass',brass,run(16,t=>[(t-.5)*5.4,4.55+.16*cos((t-.5)*PI*2)-.05*(t-.5),0]),[0,0,1],[[-.05,-.09],[.05,-.09],[.065,0],[.05,.09],[-.05,.09],[-.065,0]]);board(s.at(0,4.6,.09),'brass',gilt,[[-.09,0],[.09,0],[0,.7]],0,.02,{edge:null,centre:[0,.2]})
   for(const f of sides){const x=f*2.55,y=f>0?.52:.42,z=.35;for(let i=0;i<4;i++){const a=(i+.5)/4*tau;s.tube('brass',wrought,[[f*2.62,4.5,0],[x+.85*cos(a),y+.16,z+.85*sin(a)]],.014,5)};lathe(s,'brass',brass,x,y-.1,z,[[.0001,0],[.5,.02],[.86,.14],[.93,.26],[.88,.26],[.8,.17],[.0001,.06]],26)}
   // Kept in the order they were won, one stone on another.
   const [x,y,z]=seat;for(const [u,h,w,d] of [[0,-.46,1.3,.85],[0,-.14,1.15,.8]])rough(b,u,y+h,z,w,.33,d,0x9a9082,h);for(const f of sides){rough(b,f*.62,y+.16,z,.24,.26,.78,0xa89e8e,f);rough(b,f*.6,y+.4,z+.05,.3,.12,.84,0x8c8274,f+3)};rough(b,0,y+.1,z-.5,1.2,.55,.3,0x9a9082,5);rough(b,.05,y+.62,z-.5,1.02,.45,.28,0xaaa090,6);rough(b,-.04,y+1.05,z-.5,.8,.4,.26,0x8c8274,7);rough(b,.03,y+1.43,z-.5,.52,.3,.24,0xa89e8e,8);rough(b,0,y+1.71,z-.5,.28,.2,.2,0xc0b6a4,9);b.box('canvas',l.dye,0,y-.02,z+.06,.9,.07,.64);b.seat(0,y+.03,z,0,0,'throne')
   slates(b,q,l)
  }else{
   b.put('crate',2.4,.68,-1.45,.3,1);b.put('crate',2.75,.68,-1.1,1.3,.8);b.put('sack',2.3,.68,-1.05,1,.6);for(const [i,[x,y,z,s]] of [[-2.6,.6,-1.5,.62],[-2.35,.6,-1.15,.5],[-2.8,.6,-1.1,.45],[-2.55,.92,-1.35,.42]].entries())rough(b,x,y,z,s*.9,s*.6,s*.8,0x8c8274,i+20);b.put('cat',2.5,1.13,-1.5,.4,.9)
   gallery(b,q,['sack','crate','barrel','sack','keg','grain'])
   for(const f of sides){b.put('desk',f*6.6,0,1.9,-f*PI/2);b.put('stool',f*5.8,0,1.9,0);b.seat(f*5.8,.46,1.9,f*PI/2,0,'stool');b.put('scale',f*6.6,.83,2.2,-f*PI/2);b.put('gold',f*6.5,.83,1.6,1);b.put('ledger',f*6.45,.83,1.9,-f*PI/2+.2,1.1);branch(b,f*6.7,1.35,{y:.83,h:.3,n:2,glow:2})}
  }
 },
 salt(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  exchangeShell(b,o,stage,{wall:0xe6ecea,floor:[0xeef0ec,0x3f7a86],glass:{cols:[0x6fc0c8,0xf0f6f0],field:0xe6f4f2,edge:0x2f7a88,heart:0xf2c878}})
  if(stage===1){
   steps(b,q,'marble',0xf2f4f0,0xffffff);carpet(b,q,1.7,0x236477,gilt)
   stained(b.at(0,0,-Z),0,6.2,2.7,3.2,{cols:[0x6fc0c8,0xf0f6f0],field:0xe6f4f2,edge:0x2f7a88,heart:0xf2c878,cell:.3,heads:1});cast(b.at(0,0,-Z),0,6.2,3,3.6,3.6,[0xa0e0e4,0xf4f8f0],{k:.4,slant:0})
   // Two heaps, raked to a point every evening.
   for(const f of sides){const x=f*3,z=-1.6;for(const [r,y] of [[1.12,.04],[1.12,.34]])lathe(b,'brass',wrought,x,y,z,[[r,0],[r+.02,.02],[r+.02,.07],[r,.09]],26);each(18,i=>{const a=i/18*tau;b.at(x+1.08*sin(a),0,z+1.08*cos(a),a).box('oak',i%2?honey:0x9a6a40,0,0,0,.37,.5,.05)});heap(b,x,.38,z,1.05,1.35,f)}
   // Blocks out of the pan, a hundredweight each, that nobody would buy because of the colour.
   const [x,y,z]=seat,S=(u,v,w,W,h,d,i)=>{const c=[0xf6e6e2,0xf2d8d4,0xfaf2ee,0xeef2f4][floor(hash(i,1)*4)];b.box('marble',c,u,v,w,W-.012,h-.012,d-.012,.9)}
   S(-.3,y-.5,z,.6,.46,.8,1);S(.3,y-.5,z,.6,.46,.8,2);for(const f of sides){S(f*.66,y-.5,z,.32,.42,.8,3+f);S(f*.66,y-.08,z,.32,.36,.8,5+f)};each(5,i=>{const w=1.2-i*.16;S(-w/4,y-.05+i*.36,z-.5,w/2,.36,.3,10+i);S(w/4,y-.05+i*.36,z-.5,w/2,.36,.3,20+i)});b.box('canvas',0x236477,0,y-.04,z+.06,.9,.07,.62);b.seat(0,y+.02,z,0,0,'throne')
   for(const f of sides){const m=table(b,f*6.3,1.9,1,3.2,{c:0xb08a5c,h:.92});b.box('oak',0x7a5436,f*6.3,0,1.9,.86,.8,3,.8)}
  }else{
   for(const f of sides){b.put('scale',f*6.2,.92,1.2,-f*PI/2,1.1);b.put('gold',f*6.1,.92,2.1,1);b.put('gold',f*6.3,.92,2.35,2,.8);b.put('ledger',f*6.1,.92,2.8,-f*PI/2+.2,1.2);branch(b,f*6.4,1.7,{y:.92,h:.32,n:3,glow:2.2});b.put('sack',f*6.9,0,4.4,1);b.put('sack',f*6.4,0,4.9,2);b.put('sack',f*7,0,5.3,.4);b.put('spade',f*3.6,.5,-.75,.4,1,null,.25)}
   gallery(b,q,['sack','sack','barrel','grain','sack','crate'])
  }
 },
 lamp(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  glassShell(b,o,stage,{cols:[0x1f8a86,0xf09a3c,0x7ac8a8],field:0xf4e4b8,edge:0x0f5a5e,heart:0xffd060})
  if(stage===1){
   steps(b,q,'marble',0xd8d2c4,brass);carpet(b,q,1.6,l.dye,gilt,-1.1)
   // One candle. It was twice as high.
   lathe(b,'stone',granite,0,0,.2,[[1.12,0],[1.12,.18],[.98,.24],[.98,.5],[.86,.56],[.0001,.56]],28);lathe(b,'brass',brass,0,.56,.2,[[.86,0],[.9,.06],[.78,.14],[.62,.12]],28)
   const R=t=>.56-.05*t+.03*sin(t*9);lathe(b,'plain',0xf0dfb4,0,.6,.2,run(14,t=>[R(t),t*6.6]).concat([[.5,6.72],[.4,6.66],[.12,6.52],[.0001,6.5]]),26,.9)
   each(30,i=>{const a=hash(i,1)*tau,y0=7.2-hash(i,2)*1.2*(i%3),L=1+3.6*hash(i,3),r=.055+.05*hash(i,4);b.tube('plain',0xf6e8c4,run(9,t=>{const y=y0-L*t,k=R(max(0,(y-.6)/6.6))+.015;return [k*cos(a+.08*sin(t*5+i)),y,.2+k*sin(a+.08*sin(t*5+i))]}),t=>r*(.6+.4*t+(t>.86?.5:0)),7)});each(8,i=>{const a=i/8*tau+.3;heapWax(b,.75*cos(a),.7,.2+.75*sin(a),.2+.1*hash(i,8))})
   b.tube('plain',0x2a1c14,[[0,7.1,.2],[.02,7.4,.2],[.06,7.62,.2]],.035,6);b.fire(.04,7.45,.2,.42,1.5,{n:4,sparks:false,halo:9});b.effect('halo',0,5.4,.2,7)
   // Everybody who has ever minded it has hung up a lamp.
   each(26,i=>{const a=i*2.399,r=1.75+2.4*hash(i,1),x=max(-X+.7,min(X-.7,r*cos(a))),z=max(-Z+.8,min(Z-.8,.2+r*1.35*sin(a))),y=4.2+4.6*hash(i,2);b.cord([[x,H,z],[x,y,z]],.006,0x6a5a48);b.lamp(x,y,z,1+.7*hash(i,3),{a:i,glow:i%3?0:4.4})})
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:.95,c:walnut,dye:l.dye,trim:brass});board(b.at(0,y,z-.4),'oak',0x1f5a5a,outline(.95,1.8,'round'),0,.07,{centre:[0,.8]});each(11,i=>{const a=(i-5)*.26;b.tube('brass',gilt,[[sin(a)*.3,y+1.36+cos(a)*.3,z-.36],[sin(a)*(i%2?.62:.78),y+1.36+cos(a)*(i%2?.62:.78),z-.36]],t=>.028*(1-t)+.004,5)})
  }else{
   for(const f of sides){b.put('cabinet',f*4.2,0,-5.3,-f*PI/2+f*.2,.85);b.put('ladder',f*4.5,0,2.1,-f*PI/2,1.9);b.put('candle',f*.85,.56,1,1);b.put('sidetable',f*4.3,0,5.2,0);b.put('candlestick',f*4.3,.75,5.2,1,1.1);b.put('candlestick',f*4.55,.75,5.05,2,.8);b.effect('halo',f*4.3,1.1,5.2,2.2)};b.put('bucket',1.5,0,1.5,1);b.put('stool',-1.7,0,-1.4,1);b.seat(-1.7,.46,-1.4,.7,0,'stool');b.put('cat',-1.05,.56,-.5,2.4,.95)
  }
 },
 bell(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  glassShell(b,o,stage,{cols:[0x3a6fae,0xd8ecf6,0xe6c860],field:0xe8f0f4,edge:0x24486e,heart:0xf2d070})
  if(stage===1){
   steps(b,q,'marble',0xdcdcd8,0x9fb4c0);carpet(b,q,1.7,l.dye,gilt)
   // Seven to a beam, and every beam a little lower in its voice.
   for(const [k,z] of [-3,.2,3.4].entries()){b.box('oak',0x4a3526,0,6.6-k*.0,z,2*X-.3,.34,.36);if(k)each(7,i=>{const r=.17+.028*i+.05*(2-k),x=-3.4+i*1.13,y=5.95-r*1.35;b.tube('brass',wrought,[[x,6.6,z],[x,y+1.2*r,z]],.02,6);bell(b,x,y,z,r,{stock:false,metal:[0xd8a24a,0xc88c3c,0xe0b060][k]})})}
   // The first seven have ropes to them, and are hung by src/greatHalls.js.
   // The horn: blown in one breath, and nobody has said whose.
   const [sx,y,z]=seat;const h=b.at(0,y+2.5,z-.5);lathe(h.at(0,0,0),'glass',0x3f9ac8,0,0,0,[[.09,0],[.12,.5],[.2,1],[.42,1.5],[.85,1.9],[1.2,2.05],[1.24,2.1]],30);lathe(h,'glass',0xd89a30,0,0,0,[[1.21,2.03],[1.27,2.06],[1.27,2.12],[1.2,2.1]],30);h.tube('brass',brass,[[0,.02,0],[0,-.5,0],[0,-.9,.1]],.07,9)
   seatOf(b,sx,y,z,{w:1,c:0x35526a,dye:0x2f5d81});board(b.at(0,y,z-.4),'oak',0x35526a,outline(.95,1.8,'round'),0,.07,{centre:[0,.8]});bell(b,0,y+1.05,z-.28,.24,{stock:false})
   for(const f of sides){b.box('oak',0x5a4332,f*4.2,0,.9,.95,.5,5.6,.8);b.box('oak',0x7a5a40,f*4.2,.5,.9,1,.05,5.7);b.box('oak',0x5a4332,f*4.5,.55,.9,.36,.4,5.6,.8);b.box('oak',0x7a5a40,f*4.5,.95,.9,.4,.04,5.7)
    each(9,i=>{const zz=-1.6+i*.62;for(const [x,yy,s] of [[4,.55,1],[4.5,.99,.8]]){const c=[0x2f8ac0,0xb8402e,0xd08a1c,0x2c9468][(i+(s<1?2:0))%4],k=s*(.75+.4*hash(i,s*9+f));lathe(b,'glass',c,f*x,yy,zz,i%3===0?[[.0001,0],[.1*k,.01],[.16*k,.12*k],[.14*k,.28*k],[.05*k,.38*k],[.05*k,.5*k],[.08*k,.55*k]]:i%3===1?[[.09*k,0],[.02*k,.04],[.02*k,.22*k],[.12*k,.3*k],[.15*k,.46*k],[.13*k,.52*k]]:[[.0001,0],[.13*k,.02],[.19*k,.16*k],[.16*k,.32*k],[.0001,.4*k]],14)}})}
   for(const z of [-4.8,1.8,5]){b.cord([[0,H,z],[0,4.9,z]],.01,0x6a5a48);b.lamp(0,4.9,z,1.5,{glow:5})}
  }else{
   for(const f of sides){b.put('sidetable',f*4.2,0,-4.7,0);b.put('urnflowers',f*4.2,.75,-4.7,1,.8);b.put('hammer',f*3.7,.56,3.9,1,.8,null,PI/2);b.put('bench',f*2.4,0,5.7,PI);b.seat(f*2.4,.46,5.6,PI,1.1,'bench')};b.put('ledger',-4.05,.56,-1.5,1);branch(b,3.3,-5.6,{h:1.5});branch(b,-3.3,-5.6,{h:1.5})
  }
 },
 saint(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  naveShell(b,o,stage,{glass:{cols:[0x3f64b8,0xf0a83c,0x7ab0e0],field:0xe6ecf4,edge:0x2a4080,heart:0xffc850}})
  if(stage===1){
   steps(b,q,'marble',0xe2d8c2,lime);carpet(b,q,1.8,l.dye,gilt)
   const m=b.at(0,0,-Z);wheel(m,0,9.8,2.35,[0x3f64b8,0xf0a83c,0xa8c8f0],{n:16});for(const x of [-1.5,0,1.5])stained(m,x,3.6,1.05,2.4+(x?0:.5),{cols:[0x3f64b8,0xf0a83c],field:0xe6ecf4,edge:0x2a4080,heart:0xffc850,heads:2,cell:.2,seed:x+9});cast(m,0,3.6,4,5.6,4.4,[0x7fa0f0,0xffd080,0xc0d8f8],{k:.55,shaft:.06,slant:0})
   // Six beds, and a lamp to each.
   for(const f of sides)for(const z of [-2.8,.8,4.4]){const c=b.at(f*(X-.5),0,z,-f*PI/2);c.box('oak',0x8a6242,0,.32,.62,1.12,.1,2);for(const s of sides)for(const e of [-.34,1.58])lathe(c,'oak',oak,s*.5,0,e,[[.05,0],[.06,.05],[.04,.12],[.045,.9],[.065,.96],[.0001,1.04]],9);c.box('oak',0x9a7050,0,.5,-.34,1,.42,.05);c.box('oak',0x9a7050,0,.36,1.58,1,.26,.05)
    pillow(c,0,.42,.62,1.06,.2,1.86,0xf6f1e4);pillow(c,0,.6,-.05,.74,.15,.4,0xffffff);pillow(c,0,.46,1.02,1.1,.2,1.12,[0x6f8fc0,0xb86a5a,0x7fa080][abs(round(z))%3])}
   for(const f of sides)for(const z of [-4.6,-1,2.6,6.2])lamp(b,f*3.35,3.3,z,5.5,1.2,3.8)
   for(const z of [-3,3.6])crown(b,0,6.4,z,1.15,12,13.4,{glow:6,metal:brass})
   // A font that runs, for hands.
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:.95,c:0xa87c50,dye:0x3a5787,trim:brass});board(b.at(0,y,z-.4),'oak',0xa87c50,outline(.9,1.7,'round'),0,.06,{centre:[0,.8]});b.box('canvas',0x3a5787,0,y+.2,z-.38,.6,.9,.05)
   for(const f of sides)each(6,i=>{const X_=f*(2.1+i*.26),h=.5+.09*(i%3)+.1*(5-i);lathe(b,'stone',lime,X_,.51,-Z+.7,[[.09,0],[.05,.05],[.05,h-.06],[.09,h]],10);taper(b,X_,.51+h,-Z+.7,1.1,i%3?0:2.6)})
  }else{
   for(const f of sides)for(const [k,z] of [-2.8,.8,4.4].entries()){b.put('stool',f*5.2,0,z+1,1);b.seat(f*5.2,.46,z+1,-f*PI/2,0,'stool');b.put('sidetable',f*6.55,0,z+1.02,0,.72);b.put(['flowers','pitcher','vase'][k],f*6.55,.55,z+1.02,1);b.put('bowl',f*6.35,.55,z+.88,1,.9)}
   b.put('basket',2.3,0,-5,1,1.7);b.put('bolts',-2.6,0,-4.9,.4);b.put('urnflowers',3.4,.51,-7.4,1);b.put('urnflowers',-3.4,.51,-7.4,2);b.put('cat',5.6,.66,1.5,1);b.put('tomes',6.5,.55,4.1,1,.8)
  }
 },
 white(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q,S=q.steps[1],P=q.steps[0]
  naveShell(b,o,stage,{stone:0xf4f3ee,floor:[0xf6f4ee,0xc4ccd2],cz:[2.6,6.2],ribs:0xffffff,web:0xf2f1ec,glass:{cols:[0x4587ce,0xd8eaff,0xf6d480],field:0xf2f6fa,edge:0x3a6aa8,heart:0xffe08a}})
  if(stage===1){
   // Seventeen steps, and a chair.
   const n=17,z1=S.z+S.d/2;each(n,i=>{const y=P.y*(i+1)/n,z=z1-(i+1)*S.d/n;b.box('marble',0xf4f1ea,0,y-P.y/n-.02,z+S.d/n/2+.02,S.w,P.y/n+.02,S.d/n+.04,.86);b.box('marble',0xffffff,0,y-.045,z+S.d/n+.03,S.w,.045,.06)})
   b.box('marble',0xf4f1ea,0,0,P.z,P.w+6.4,P.y-.05,P.d,.84);b.face('marble',0xf6f4ee,[-P.w/2-3,P.y,P.z+P.d/2],[P.w/2+3,P.y,P.z+P.d/2],[P.w/2+3,P.y,P.z-P.d/2],[-P.w/2-3,P.y,P.z-P.d/2])
   for(const f of sides){
    // Water comes down beside the climb, for company.
    each(n,i=>{const y=P.y*(i+1)/n+.34,z=z1-(i+.5)*S.d/n;b.box('marble',0xeae7de,f*3,0,z,1.4,y,S.d/n+.01,.82);b.face('spring',0xaed4e6,[f*3-.45,y+.02,z+S.d/n/2],[f*3+.45,y+.02,z+S.d/n/2],[f*3+.45,y+.02,z-S.d/n/2],[f*3-.45,y+.02,z-S.d/n/2]);b.face('spring',0xd4ecf6,[f*3-.45,y+.02-P.y/n,z+S.d/n/2+.012],[f*3+.45,y+.02-P.y/n,z+S.d/n/2+.012],[f*3+.45,y+.02,z+S.d/n/2+.012],[f*3-.45,y+.02,z+S.d/n/2+.012])
     if(i%3===1)for(const s of sides)taper(b,f*3+s*.58,y,z,1.1,i%6===1&&s*f<0?2.8:0)})
    for(const s of sides)moulding(b,'marble',0xffffff,[[f*3+s*.58,.38,z1],[f*3+s*.58,P.y+.38,z1-S.d]],[s,0,0],[[-.1,-.06],[.1,-.06],[.12,0],[.1,.05],[-.1,.05],[-.12,0]])
    moulding(b,'marble',0xffffff,[[f*3.72,P.y+.95,-Z],[f*3.72,P.y+.95,P.z+P.d/2]],[-f,0,0],[[-.08,-.05],[.08,-.05],[.1,0],[.08,.05],[-.08,.05]]);each(10,i=>lathe(b,'marble',0xf6f4ee,f*3.72,P.y,-Z+.2+i*.36,[[.05,0],[.03,.1],[.07,.36],[.03,.7],[.05,.9]],8))
    banner(b.at(f*(X-.12),0,-2.9,-f*PI/2),0,8,0,.9,3.6,0x4080a1,'white')
   }
   const m=b.at(0,0,-Z);wheel(m,0,9.7,2.5,[0x4587ce,0xd8eaff,0xf6d480],{n:18});cast(m,0,9,4,4.6,8.4,[0xa8d0ff,0xffffff,0xffeab0],{k:.45,shaft:.09,slant:0});each(3,i=>{const x=(i-1)*.9;const N=[0,0,1],v=(p,k)=>b.vertex('shaft',0xe6f2ff,p,N,0,0,k),w=.8,A=[v([x*1.6-w,11.5,-Z+.4],0),v([x*1.6,11.5,-Z+.4],.1),v([x*1.6+w,11.5,-Z+.4],0)],B=[v([x-w,3.1,-Z+2.6],0),v([x,3.1,-Z+2.6],.05),v([x+w,3.1,-Z+2.6],0)];each(2,j=>b.link('shaft',A[j],B[j],B[j+1],A[j],B[j+1],A[j+1]))})
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:.95,m:'marble',c:0xffffff,dye:0x4080a1});board(b.at(0,y-.1,z-.4),'marble',0xfaf8f2,outline(.95,2.1,'point'),0,.16,{centre:[0,.9]})
   for(const z of [5.4])crown(b,0,6.6,z,1.2,12,13.6,{glow:6,metal:brass})
   for(const f of sides)lamp(b,f*3.35,3.4,4.4,5.5,1.2,4)
  }else{
   for(const f of sides){bench(b,f*5.8,.8,2.6,-f*PI/2,{c:0xc8b48c});bench(b,f*5.8,4.4,2.6,-f*PI/2,{c:0xc8b48c});b.put('urnflowers',f*2.7,P.y,-Z+.7,1);b.put('urnflowers',f*3,0,z0(q)+.7,f)};b.put('hat_coif',5.8,.47,4.9,1);b.put('sack',5.6,0,2.6,1,.7);b.put('pitcher',-5.8,.47,4.9,1)
   // Where people leave what they were carrying.
   for(const [i,n] of ['bucket','trowel','basket','ledger','hammer','lantern'].entries())b.put(n,3.6+i*.28,0,-Z+4.4+(i%2)*.4,i,1)
  }
 },
 kiln(b,o,stage){
  const {q,l}=o,{X,Z,seat,h}=q
  forgeShell(b,o,stage)
  if(stage===1){
   steps(b,q,'brick',0xa89086,0xc8b0a0);bricks(b,0,.7)
   // Four stools of the town's own brick, and one gap for whoever is speaking.
   for(const a of [-2.25,-1.35,1.35,2.25]){const x=3.05*sin(a),z=.7+3.05*cos(a),m=b.at(x,0,z,a);each(6,j=>{for(const f of sides)m.box('brick',[0xb3978a,0xc2a596,0xa08a80][(j+(f>0))%3],j%2?0:f*.17,j*.075,j%2?f*.17:0,j%2?.66:.33,.072,j%2?.33:.66,.85)});m.box('canvas',l.dye,0,.45,0,.6,.05,.6);b.seat(x,.5,z,a+PI,0,'stool')}
   lathe(b,'brick',0xa08a80,0,0,.7,[[.95,0],[.95,.42],[.88,.48],[.7,.48],[.66,.2],[.0001,.16]],24);b.fire(0,.2,.7,.75,.7,{n:6,halo:8.5});
   // The two small ovens that fire what is judged here.
   for(const f of sides){const x=f*3.9,z=-5.1;lathe(b,'brick',0xb09a90,x,0,z,[[1.08,0],[1.1,.4],[1.06,1.2],[.86,1.9],[.5,2.5],[.34,3],[.32,4.4],[.36,h+1.8]],22);for(const y of [.5,1.35,2.1])lathe(b,'plain',iron,x,y,z,[[(y>2?.78:y>1?1.03:1.1),-.05],[(y>2?.82:y>1?1.07:1.14),0],[(y>2?.75:y>1?1:1.1),.05]],22);const m=b.at(x,0,z,-f*.5);m.panel('fire',0xff8a2c,0,.42,1.115,.5,.5,.5);m.arch(0,.92,1.1,.25,.16,.18,0xc88a62,.4,8);for(const s of sides)m.box('brick',0xc88a62,s*.33,.3,1.1,.16,.62,.18);m.box('plain',iron,0,.36,1.16,.7,.06,.16);m.effect('halo',0,.8,1.5,4.4)}
   for(const f of sides)for(const z of [-1.8,1.9,4.9]){const m=b.at(f*(X-.02),0,z,-f*PI/2);for(const y of [.55,1.2,1.85]){m.box('oak',0x8a6242,0,y,.2,2.3,.05,.36);for(const s of sides)m.box('oak',walnut,s*1.1,0,.2,.07,2.4,.34)}}
   for(const z of [-3,1,4.6])lamp(b,0,4.8,z,h+3,1.5,4.8)
   const [x,y,z]=seat;for(const f of sides){b.box('brick',0xb3978a,f*.6,y-.5,z,.26,.78,.8,.85);b.box('brick',0xc88a62,f*.6,y+.28,z,.32,.06,.86)};b.box('brick',0xb3978a,0,y-.5,z,.96,.44,.78,.85);b.box('brick',0xa89086,0,y-.5,z-.52,1.46,1.5,.28,.85);b.at(0,0,z-.36).arch(0,y+1,0,.5,.23,.32,0xc88a62,.4,10);b.box('canvas',l.dye,0,y-.06,z+.04,.86,.08,.66);b.seat(0,y+.02,z,0,0,'throne');b.effect('halo',0,y+1.4,z+.3,3)
  }else{
   const pots=['vase','jug','planter','bowl','jar','beaker','amphora'];for(const f of sides)for(const [k,z] of [-1.8,1.9,4.9].entries())for(const [j,y] of [.6,1.25,1.9].entries())each(5,i=>{const n=pots[floor(hash(i+j*5+k*15,f)*pots.length)];if(high(n)<.62&&!(j<2&&high(n)>.55))b.put(n,f*(X-.22),y,z+(i-2)*.44,i*2.1,min(1,.5/high(n)),[0xd08a5a,0xc2a596,0xe0b080,0x8a9a90][i%4])})
   b.put('trowel',.75,.48,.35,1);b.put('wheelbarrow',2.9,0,-3.3,2.4,.9);b.put('bucket',-2.6,0,-3.3,1);b.put('grindstone',-3.6,0,-3,.6,.9);b.put('cat',-1.6,.17,-3.2,.7)
   each(26,i=>{const r=floor(i/9);b.box('brick',[0xb3978a,0xc2a596,0xa08a80][i%3],4.2-(i%3)*.25,r*.075,3.3+floor(i%9/3)*.13-.13,.235,.07,.115)})
  }
 },
 ash(b,o,stage){
  const {q,l}=o,{X,Z,seat,h,rise}=q
  forgeShell(b,o,stage,{brick:0x7d6f6c})
  if(stage===1){
   steps(b,q,'plain',0x4b4a4e,0x77767c);
   // A round table with a fire for a middle.
   const T=b.at(0,0,.5);lathe(T,'plain',0x46444a,0,0,0,[[.55,0],[.62,.08],[.4,.2],[.36,.55],[.8,.68],[.86,.72]],26);lathe(T,'brass',0x6a686e,0,.72,0,[[.86,0],[1.72,.0],[1.76,.03],[1.76,.09],[1.7,.12],[.86,.12],[.82,.08]],40);lathe(T,'plain',0x2a2422,0,.6,0,[[.84,.2],[.8,.06],[.4,.02],[.0001,.02]],26);T.fire(0,.68,0,.95,.55,{n:7,halo:8.5});each(26,i=>{const a=i*2.4,r=.12+.62*sqrt(hash(i,1));T.at(r*cos(a),.66,r*sin(a),a).box('fire',[0xff7a20,0xffa040,0xd83a10][i%3],0,0,0,.11,.07,.1,.5)});each(12,i=>{const a=i/12*tau;T.round('brass',gilt,1.6*cos(a),.835,1.6*sin(a),.03,.02,.02,8)})
   for(const a of [.55,1.57,2.6].flatMap(a=>[a,-a])){const x=2.75*sin(a),z=.5+2.75*cos(a),m=b.at(x,0,z,a);m.box('plain',0x3c3a40,0,.42,0,.52,.05,.48);for(const f of sides)for(const g of sides)m.beam('plain',0x3c3a40,[f*.24,0,g*.22],[f*.2,.43,g*.19],.05);for(const f of sides)m.beam('plain',0x3c3a40,[f*.22,.44,.22],[f*.24,1.15,.3],.05);for(const y of [.72,1.06])m.box('plain',0x55535a,0,y,.27,.5,.1,.04);m.box('canvas',l.trim,0,.465,-.01,.44,.05,.4);b.seat(x,.52,z,a+PI,0,'chair')}
   // The ladle, on its crane, above everybody's papers.
   b.beam('plain',iron,[-X,5.6,.5],[X,5.6,.5],.18,.28);for(const x of [.55,.65])b.tube('brass',wrought,[[x,5.6,.5],[x,4,.5]],.012,5);const K=b.at(.6,3.05,.5);lathe(K,'plain',0x38363a,0,0,0,[[.0001,0],[.3,.03],[.4,.2],[.44,.72],[.48,.74],[.46,.78],[.4,.74],[.36,.5],[.0001,.46]],20);lathe(K,'fire',0xff8a30,0,.6,0,[[.4,0],[.0001,.02]],18,.7);for(const f of sides)K.beam('plain',iron,[f*.46,.5,0],[0,1.05,0],.05);K.effect('halo',0,1,0,4.4)
   // The furnace that has not been let out since the walls went up round it.
   const F=b.at(-3.6,0,-5.1);F.box('brick',0x94827c,0,0,0,2.4,2.5,2.2,.8);F.box('plain',iron,0,2.5,0,2.56,.12,2.36);F.beam('brick',0x887870,[0,2.6,-.2],[0,h+2.6,-.2],1.2,1);F.panel('fire',0xff8a2c,0,.6,1.106,1,.7,.35);F.arch(0,1.3,1.1,.5,.2,.2,0x9a6048,.6,9);for(const s of sides)F.box('plain',iron,s*.62,.2,1.13,.14,1.2,.1);for(let i=-2;i<=2;i++)F.box('plain',iron,i*.2,.6,1.13,.04,.8,.04);F.effect('halo',0,1.1,1.6,6);F.fire(0,.62,.86,.7,.6,{n:4,halo:0,depth:.4})
   for(const x of [-2.4,2.4])for(const z of [-1,4.4]){b.tube('brass',wrought,run(8,t=>[x+.02*(floor(t*8)%2?1:-1),h-1+(-3*t),z]),.022,5);b.lamp(x,h-4,z,1.5,{glow:4.6})}
   const [x,y,z]=seat;seatOf(b,x,y,z,{w:1.1,m:'plain',c:0x46444a,dye:l.dye,trim:0xb06a2c});board(b.at(0,y,z-.42),'plain',0x46444a,outline(1.05,2,'square'),0,.1,{centre:[0,1],edge:0xb06a2c});each(6,i=>{const a=(i-2.5)*.3;b.tube('brass',0xd88a3c,[[sin(a)*.12,y+.75,z-.36],[sin(a)*.34+.04*sin(i),y+1.15,z-.35],[sin(a)*.46,y+1.3+.35*cos(a*1.6),z-.36]],t=>.035*(1-t)+.004,5)})
  }else{
   b.put('anvil',3.9,0,-4.5,.6,1.1);b.put('hammer',3.9,.86,-4.5,1,1,null,PI/2);b.put('warhammer',4.5,0,-5.5,-.6,1.4);b.put('tub',2.9,0,-4.9,1);for(const [i,n] of ['pick','spade','axe'].entries())b.put(n,X-.2,.0,-2.6+i*.5,-PI/2,1,null,.12);sheetOf(b,1.3,.845,1.2,.34,.26,.7);sheetOf(b,-1.2,.845,-.2,.34,.26,-.6);b.put('tankard',-1.05,.84,1.5,1);b.put('ledger',.4,.84,-.85,.3);b.put('goblet',1.45,.84,-.1,1);b.put('chest',4.2,0,5.2,-2.6);b.put('grindstone',-4,0,4.8,.7)
  }
 },
 crown(b,o,stage){
  const {q,l}=o,{X,Z,H,seat}=q
  palaceShell(b,o,stage)
  if(stage===1){
   steps(b,q,'marble',0xe9dfcc,0xf6efe0);carpet(b,q,3.1,l.dye,gilt)
   const m=b.at(0,0,-Z);wheel(m,0,18.4,2.9,[0x9b2636,0xf2c75c,0x3a5a92],{n:18})
   // Every shore on the lake has its colours on a column.
   for(const f of sides){for(const [i,z] of [-7.6,-3.8,0,3.8,7.6,11.4].entries()){const id=shores[(f>0?0:9)+i];banner(b.at(f*(5.6-.64),0,z,-f*PI/2),0,7.8,0,1,3,colours[id][0],id)};for(const [i,z] of [-3.8,3.8,9.5].entries()){const id=shores[(f>0?6:15)+i];banner(b.at(f*(X-.1),0,z+(i<2?1.9:0),-f*PI/2),0,7.6,0,1.2,3.2,colours[id][0],id)}
    for(const z of [-5.7,-1.9,1.9,5.7]){lamp(b,f*5.6,4.6,z,G_(q),1.7,5.4)};for(const z of [-6.3,1.9,9.5]){crownStand(b,f*2.7,z)}
    for(const z of [-1.9,5.7]){const s=b.at(f*(X-.75),0,z,-f*PI/2);s.box('marble',0xd8c8b0,0,0,0,1.1,1,1);s.box('marble',lime,0,1,0,1.25,.1,1.15)}
   }
   // The cloth behind it, from a crown the size of a cartwheel.
   const [x,y,z]=seat,V=(u,t)=>{const w=.35+2.5*t**.7,fold=.16*sin(u*26)*(.3+t);return [u*w,13.4-t*(13.4-y+.35),z-.62-.0*t+fold*.6+.15*(1-t)]};for(let i=0;i<34;i++)for(let j=0;j<9;j++){const u0=i/34*2-1,u1=(i+1)/34*2-1,a=V(u0,(j+1)/9),c=V(u1,(j+1)/9),d=V(u1,j/9),e=V(u0,j/9);b.face('canvas',abs(u0+.03)>.93?gilt:l.dye,a,c,d,e,.72+.28*cos(u0*26))}
   lathe(b,'brass',gilt,0,13.2,z-.5,[[.75,0],[.86,.06],[.86,.24],[.78,.3]],26);each(10,i=>{const a=i/10*tau;b.at(.8*sin(a),13.5,z-.5+.8*cos(a),a).beam('brass',gilt,[0,0,0],[0,.6,.12],.12,.03);b.round('brass',brass,.86*sin(a),14.1,z-.5+.92*cos(a),.05,.1,.02,8)})
   // And the chair: too wide for one person, on purpose.
   const T=b.at(0,0,z);seatOf(b,x,y,z,{w:1.5,d:.95,c:0xc89a4a,m:'brass',dye:l.dye});board(b.at(0,y,z-.5),'brass',0xd8a850,[[-.7,0],[.7,0],[.78,1.9],[.5,2.5],[.2,2.72],[0,3.1],[-.2,2.72],[-.5,2.5],[-.78,1.9]],0,.12,{centre:[0,1.3],r:.05});b.box('canvas',l.dye,0,y+.2,z-.485,1.02,1.7,.06);for(const f of sides){lathe(b,'brass',gilt,f*.78,y-.5,z-.5,[[.09,0],[.11,.1],[.07,.3],[.08,2.3],[.12,2.42],[.06,2.5],[.13,2.66],[.0001,2.86]],12)};each(18,i=>{const a=(i-8.5)/9*1.35;b.tube('brass',gilt,[[sin(a)*.3,y+2.15+cos(a)*.3,z-.47],[sin(a)*.52,y+2.15+cos(a)*.5,z-.47]],t=>.022*(1-t)+.004,5)});lathe(b.at(0,y+2.15,z-.47,0),'stained',0xff5a4a,0,-.12,0,[[.0001,0],[.12,.06],[.12,.16],[.0001,.24]],12)
  }else{
   for(const f of sides){b.put(f>0?'lion':'eagle',f*(X-.75),1.1,-1.9,-f*PI/2,f>0?2.2:1);b.put('bust',f*(X-.75),1.1,5.7,-f*PI/2,1.9);for(const z of [1.9,9.5]){b.put('bench',f*(X-.6),0,z,-f*PI/2,1.1);b.seat(f*(X-.65),.5,z,-f*PI/2,1.2,'bench')};b.put('urnflowers',f*3.6,.17,-9.6,1,1.4);b.put('urnflowers',f*2.6,1.19,-Z+.9,1,1.3)
    // A rope on two posts, which is all that has ever kept anybody off it.
    lathe(b,'brass',gilt,f*1.5,1.19,-Z+3.1,[[.14,0],[.14,.03],[.03,.08],[.03,.86],[.07,.9],[.0001,1]],12);b.cord(run(8,t=>[f*(1.5+1.4*t),2.02-.5*sin(t*PI)*.6,-Z+3.1]),.026,0x9b2636);lathe(b,'brass',gilt,f*2.9,1.19,-Z+3.1,[[.14,0],[.14,.03],[.03,.08],[.03,.86],[.07,.9],[.0001,1]],12)}
   b.put('broom',-2.75,1.19,-Z+1.5,.4,1,null,-.14)
  }
 }
}
const G_=()=>10.6,z0=q=>q.steps[1].z+q.steps[1].d/2
// A spray of oak leaves from its twig to its tip.
function leafy(b,from,to,side,w,form,mid){
 let last;for(let j=0;j<=2;j++){const t=j/2,q=[-1,1].map(e=>{const p=[0,1,2].map(m=>from[m]+(to[m]-from[m])*t+side[m]*w*.5*e);p[1]-=.16*w*t*t;return b.vertex('bough',0xffffff,p,norm([p[0]-mid[0],-.4,p[2]-mid[2]]),...bough(form,.5+.5*e,t),.8+.2*t)});if(last)b.link('bough',last[0],last[1],q[1],last[0],q[1],q[0]);last=q}
}
// --- Things more than one of them has -------------------------------------------
function stump(b,x,z,r,h){b.round('bark',0x8f7a5e,x,0,z,r*1.12,h,r,12,false);each(4,i=>{const a=.75*r*(1-i*.25);b.round('oak',i%2?0xd8ab6c:0xc09052,x,h-.002+i*.002,z,a*1.33,.003,a*1.33,14)});b.seat(x,h,z,0,0,'stool')}
function throneOfOak(b,x,y,z,l){
 b.round('bark',0x8f7a5e,x,y-.5,z,.72,.5,.64,16,false);b.round('oak',0xd0a062,x,y-.002,z,.62,.004,.62,18);b.round('oak',0xb88448,x,y+.003,z,.4,.003,.4,16)
 // The rest of the trunk, left standing behind, with its heart cut out.
 const n=18;for(let i=0;i<n;i++){const A=t=>PI*(.94+t*1.12),a=A(i/n),c=A((i+1)/n),H=t=>1.65+.5*sin(t*PI)+.16*hash(floor(t*n),3),p=(a,r,h)=>[x+r*cos(-a)*1,y-.5+h,z+r*sin(-a)*-1],R=.74,r=.6
  const lo=i/n,hi=(i+1)/n,out=[p(a,R,0),p(c,R,0),p(c,R*.94,H(hi)+.5),p(a,R*.94,H(lo)+.5)],inn=[p(c,r,.45),p(a,r,.45),p(a,r*.97,H(lo)+.5),p(c,r*.97,H(hi)+.5)]
  b.face('bark',0x9a8a74,...out,.85);b.face('bark',0x9a8a74,...[...out].reverse(),.85);b.face('oak',0xc8985a,...inn,.8);b.face('oak',0xc8985a,...[...inn].reverse(),.8);b.face('oak',0xe0b878,out[3],out[2],inn[3],inn[2]);b.face('oak',0xe0b878,inn[2],inn[3],out[2],out[3])}
 b.box('canvas',0x356247,x,y-.01,z+.06,.66,.07,.5);b.seat(x,y+.03,z,0,0,'throne')
}
// A rook of beaten iron, a metre high at 1. open: with its wings up.
function ironRook(b,s,open=false){
 const c=0x24242c,e=0x3c3c48;lathe(b.at(0,0,0),'brass',c,0,0,0,[[.0001,.05],[.16,.12],[.22,.32],[.2,.55],[.12,.74],[.1,.8]].map(([r,y])=>[r*s,y*s]),10)
 lathe(b,'brass',c,0,.76*s,.03*s,[[.08,0],[.13,.06],[.13,.16],[.07,.24],[.0001,.26]].map(([r,y])=>[r*s,y*s]),10);b.beam('brass',0x4a4a56,[0,.9*s,.12*s],[0,.84*s,.36*s],.05*s,.07*s)
 for(const f of sides){b.tube('brass',e,[[f*.07*s,.1*s,.02*s],[f*.08*s,0,.05*s]],.018*s,5);b.round('fire',0xd84a3a,f*.085*s,.9*s,.11*s,.016*s,.02*s,.01*s,6)
  if(open)each(6,i=>{const a=.35+i*.24,L=(1.05-.08*i)*s,p=[f*.16*s,.62*s-i*.03*s,-.05*s],t=[p[0]+f*sin(a)*L,p[1]+cos(a)*L,p[2]-.1*s],w=.07*s,q=[[p[0]-w*cos(a)*f,p[1]+w*sin(a),p[2]],[p[0]+w*cos(a)*f,p[1]-w*sin(a),p[2]],[t[0]+w*.7*cos(a)*f,t[1]-w*.7*sin(a),t[2]],[t[0]-w*.4*cos(a)*f,t[1]+w*sin(a),t[2]]];b.face('brass',i%2?c:e,...q);b.face('brass',i%2?c:e,...[...q].reverse())})
  else{const q=[[f*.2*s,.62*s,.05*s],[f*.25*s,.35*s,0],[f*.1*s,.05*s,-.42*s],[f*.12*s,.5*s,-.16*s]];b.face('brass',e,...q);b.face('brass',e,...[...q].reverse())}}
 const q=[[-.09*s,.22*s,-.12*s],[.09*s,.22*s,-.12*s],[.12*s,-.12*s,-.42*s],[-.12*s,-.12*s,-.42*s]];b.face('brass',c,...q);b.face('brass',c,...[...q].reverse())
}
// Whoever wore these is taller in the telling every year.
function arms(b,q,l,at){
 for(const f of sides)for(const z of at){
  const m=b.at(f*(q.X-.62),0,z,-f*PI/2);m.box('oak',0x4a3024,0,0,0,.7,.12,.6);m.round('oak',walnut,0,.12,0,.04,1.5,.035,9)
  // Breastplate, faulds and shoulders on a pole.
  lathe(m,'brass',0x8c8f98,0,.95,0,[[.24,0],[.21,.1],[.19,.18],[.24,.34],[.25,.5],[.16,.62],[.08,.66]],16);lathe(m,'brass',0x74777f,0,.68,0,[[.33,0],[.31,.02],[.27,.16],[.235,.3]],16);for(const s of sides){lathe(m.at(s*.27,1.42,0,0),'brass',0x9a9da6,0,0,0,[[.0001,.15],[.08,.13],[.13,.05],[.13,-.06]].reverse(),12);m.tube('brass',0x74777f,[[s*.3,1.36,0],[s*.36,1.08,.04],[s*.3,.86,.12]],t=>.055-.012*t,9)}
  m.put('helmet',0,1.56,0,PI,1.1);m.put('sword',.02,.12,.2,0,.95);m.at(0,1.12,.245).panel('canvas',l.dye,0,0,0,.14,.26)
  const w=b.at(f*(q.X-.05),0,z+(z>0?-1.15:1.15),-f*PI/2);if(has('shield')){w.put('shield',0,2,.12,0,.9);for(const s of sides)w.put('sword',s*.3,1.7,.08,0,.9,null,0,s*.5)}
 }
}
// Rough blocks, no two edges alike.
function rough(b,x,y,z,w,h,d,c,seed=0){
 const j=(i,k)=>1+(hash(seed*7+i,k)-.5)*.16,P=(i,sx,sy,sz)=>[x+sx*w/2*j(i,1),y+(sy>0?h*j(i,2):0),z+sz*d/2*j(i,3)],A=[P(0,-1,0,1),P(1,1,0,1),P(2,1,1,1),P(3,-1,1,1),P(4,-1,0,-1),P(5,1,0,-1),P(6,1,1,-1),P(7,-1,1,-1)]
 for(const [a,e,f,g,s] of [[0,1,2,3,.85],[5,4,7,6,.7],[1,5,6,2,.8],[4,0,3,7,.8],[3,2,6,7,1]])b.face('rock',c,A[a],A[e],A[f],A[g],s)
}
function heap(b,x,y,z,r,h,seed=0){
 const n=26,P=(i,t)=>{const a=i/n*tau,k=r*(1-t)*(1+.06*sin(a*5+seed)+.04*sin(a*11));return [x+k*sin(a),y+h*(t*(1.1-.1*t))-.05*sin(a*3)*(1-t),z+k*cos(a)]};for(let j=0;j<7;j++)for(let i=0;i<n;i++){const u=j/7,v=(j+1)/7;j<6?b.face('marble',0xffffff,P(i,u),P(i+1,u),P(i+1,v),P(i,v),.88+.12*hash(i,j)):b.face('marble',0xffffff,P(i,u),P(i+1,u),P(i,1),null,.95)}
}
const heapWax=(b,x,y,z,r)=>lathe(b,'plain',0xf6e8c4,x,y-.14,z,[[r,0],[r*.9,.06],[r*.5,.12],[.0001,.14]],10)
// Something soft: x, y, z the middle of its underside.
function pillow(b,x,y,z,w,h,d,c){const n=8,P=(i,j)=>{const u=i/n*2-1,v=j/n*2-1;return [x+u*w/2,y+h*(1-u**6)*(1-v**6)*(.92+.08*sin(u*5+v*7)),z+v*d/2]};for(let i=0;i<n;i++)for(let j=0;j<n;j++)b.face('canvas',c,P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),.94)}
function bricks(b,x,z){for(let k=0;k<4;k++){const R=1.35+k*.42,n=round(R*8.4);each(n,i=>{const a=i/n*tau,c=(i+1)/n*tau-.02,p=(r,t)=>[x+r*sin(t),.02,z+r*cos(t)];b.face('brick',[0xb3978a,0xc07a54,0x8f4d36][(i+k)%3],p(R+.4,a),p(R+.4,c),p(R,c),p(R,a),.9)})}}
const crownStand=(b,x,z)=>{lathe(b,'brass',gilt,x,0,z,[[.3,0],[.3,.05],[.1,.14],[.05,.3],[.05,1.3],[.1,1.38],[.05,1.46],[.05,1.9]],14);const m=b.at(x,1.75,z);each(8,i=>{const a=i/8*tau,r=i%2?.4:.28,y=i%2?0:.26;m.tube('brass',gilt,[[0,-.05,0],[r*.6*cos(a),-.02+y*.5,r*.6*sin(a)],[r*cos(a),y+.06,r*sin(a)]],.016,5);taper(m,r*cos(a),y+.07,r*sin(a),1)});m.effect('halo',0,.4,0,4.6)}
// Whatever has been bought and not yet been fetched.
const gallery=(b,q,names)=>{const g=4.76;for(const f of sides)each(7,i=>{const z=-5+i*1.55,n=names[(i+(f>0?0:2))%names.length];if(abs(z)<.5)return;b.put(n,f*(6.5+.3*hash(i,f)),g,z,i*1.7,1);if(i%2)b.put(names[(i+3)%names.length],f*(6.1),g,z+.7,i*2.3,.85)})}
// What things fetch, in chalk.
function slates(b,q,l){for(const f of sides){const m=b.at(f*(q.X-.06),0,-1.9,-f*PI/2);m.box('oak',walnut,0,1.3,.02,2.7,1.9,.06);m.panel('plain',0x232a2a,0,1.4,.056,2.5,1.7);each(7,i=>{const y=2.85-i*.21,w=.55+.5*hash(i,f);m.panel('plain',0xd8dcd4,-1.05+w/2,y,.06,w,.035);each(3,k=>m.panel('plain',0xd8dcd4,.35+k*.36,y,.06,.1+.12*hash(i,k+f),.035))})}}

export function great(b,p,l,stage){
 const q=p.great,o={q,l,id:l.port.id,rng:streetRandom(p.seed)};if(!stage)return
 rooms[q.id]?.(b,o,stage)
}
