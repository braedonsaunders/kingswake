// The gardens on either side of the great stair. Every town had the same slope
// to deal with and the same two walls to deal with it, and no two of them agreed
// on what to do next. Metres from the middle of the plot, +z down to the square.
import {has} from './props.js'
import {tau,sides,oak,honey,iron,lime,granite} from './portsMason.js'
import {lathe,hash,norm} from './timbers.js'
import {bough,bloom} from './foliage.js'
import {streetRandom} from '../shared/streets.js'
import {plant,crown,clipped} from './portsGreens.js'
import {bell} from './portsTrades.js'
const {sin,cos,PI,floor,max,min,round,abs,hypot}=Math
const geranium=0,blush=1,marigold=2,snapdragon=3,daisy=4,petunia=5,ivy=6,trailing=7,rose=8,foxglove=9,hosta=10,nasturtium=11
const linden=12,cherry=13,box=14,rowan=15,spruce=3,fir=7,cedar=11,tamarack=15
const each=(n,f)=>{for(let i=0;i<n;i++)f(i)},earth=0x2b2018,bark=0x8a7458,weathered=[0x9a8c78,0x8a7d6c,0xa89a84,0x7c7062]
// What it is walled with, what grows there from the back to the front, the tree
// at the far corner, and on each side the thing people come to look at.
const gardens={
 west:{wall:'stone',tall:[foxglove,snapdragon],low:[geranium,daisy,petunia],tree:linden,things:['boat','anchor']},
 oak:{wall:'log',tall:[hosta,foxglove],low:[hosta,daisy],tree:rowan,things:['stumps','barrow']},
 veil:{wall:'wattle',tall:[hosta],low:[hosta,daisy],tree:cherry,things:['pond','lanterns'],pond:'loon'},
 thorn:{wall:'stone',tall:[rose],low:[rose,blush],hedge:true,tree:box,things:['roses','lion']},
 cairn:{wall:'stone',tall:[snapdragon,marigold],low:[marigold,nasturtium],tree:linden,things:['kitchen','stones']},
 elm:{wall:'stone',tall:[daisy],low:[daisy,blush],hedge:true,tree:box,things:['bust','urns']},
 lamp:{wall:'stone',tall:[foxglove],low:[petunia,daisy],tree:cherry,things:['lanterns','lanterns']},
 saint:{wall:'stone',tall:[foxglove,rose],low:[daisy,hosta,blush],tree:cherry,things:['dial','hives']},
 salt:{wall:'stone',tall:[snapdragon,daisy],low:[daisy,petunia],tree:rowan,gravel:0xe9e4d8,things:['jars','salt']},
 kiln:{wall:'brick',tall:[marigold,snapdragon],low:[nasturtium,marigold],tree:rowan,things:['jars','pots']},
 rook:{wall:'stone',tall:[foxglove],low:[ivy,hosta],tree:box,things:['scarecrow','kitchen']},
 white:{wall:'stone',tall:[daisy,foxglove],low:[daisy],tree:cherry,lawn:true,things:['arches','dial']},
 crown:{wall:'stone',tall:[rose,foxglove],low:[geranium,blush,daisy],hedge:true,tree:box,lawn:true,things:['horse','lion']},
 bell:{wall:'stone',tall:[foxglove,snapdragon],low:[petunia,blush],tree:linden,things:['bells','bells']},
 pine:{wall:'log',tall:[hosta],low:[daisy,hosta],tree:rowan,things:['nursery','woodpile']},
 tarn:{wall:'wattle',tall:[hosta,snapdragon],low:[hosta,petunia],tree:cherry,things:['pond','ballot'],pond:'turtle'},
 drift:{wall:'drift',tall:[snapdragon],low:[geranium,nasturtium],tree:linden,things:['lady','buoys']},
 ash:{wall:'brick',tall:[marigold],low:[nasturtium,marigold],tree:rowan,things:['beams','anvil']}
}
// --- walls ----------------------------------------------------------------------
function walls(b,g,q,w,l,stage,last,k){
 const {z0,z1,y,foot}=q,d=z0-z1,h=y-foot+.35,mid=(z0+z1)/2,base=foot-.35,style=g.wall
 const runs=[[0,z0-.17,w,0],[-w/2+.17,mid,d,PI/2],[w/2-.17,mid,d,-PI/2],...(last?[[0,z1+.17,w,PI]]:[])]
 if(stage===0){
  b.box('plain',g.gravel||earth,0,style==='stone'||style==='brick'?y-.5:base,mid,w-.44,style==='stone'||style==='brick'?.4:y-.1-base,d-.1)
  if(style==='stone'||style==='brick')for(const [x,z,L,a] of runs)b.at(x,0,z,a).box(style==='brick'?'brick':'stone',style==='brick'?0xb06a50:l.rock||granite,0,base,0,L-(a===0||a===PI?0:.02),h-.1,.34)
  return
 }
 if(stage===2)return
 for(const [n,[x,z,L,a]] of runs.entries()){
  const m=b.at(x,0,z,a)
  if(style==='stone'||style==='brick'){
   // Coping in lengths, each a little out of true.
   const c=max(1,round(L/1.15));each(c,i=>{const r=hash(i+n*7+k*3,L),s=L/c;m.box('stone',lime,-L/2+(i+.5)*s,y-.1+r*.012,.012,s-.014,.1,.42,.86+.16*r)})
   m.box('stone',granite,0,base,.03,L+.02,.44,.38,.8)
  }else if(style==='wattle'){
   const c=max(2,round(L/.42)),V=max(3,round(h/.085));each(c+1,i=>m.round('oak',weathered[i%4],-L/2+i*L/c,base,0,.034,h+.05+.05*hash(i,n),.026,6))
   each(V,j=>m.tube('oak',[0xa08058,0x8f7048,0xb29468][j%3],Array.from({length:c*2+1},(_,i)=>[-L/2+i*L/c/2,base+.04+j*(h-.06)/V,.045*(i%2?((i>>1)+j)%2?1:-1:0)]),.03,5))
  }else{
   const grey=style==='drift',R=grey?.115:.13,V=max(2,Math.ceil(h/(R*1.86)))
   each(V,j=>{const o=(j+n)%2?.1:-.04,yy=y-R-j*R*1.86;m.tube(grey?'oak':'bark',grey?weathered[(j+n)%4]:bark,[[-L/2-o,yy+.015*sin(j*3+n),0],[0,yy+.02*sin(j+n*2),.01],[L/2+o,yy,0]],t=>R*(.94+.1*sin(t*5+j)),9);for(const f of sides){const e=m.at(f*(L/2+o),yy,0,f*PI/2);e.round('oak',0xd3a566,0,0,0,.001,.001,.001,4);disc(e,R*.94)}})
   each(max(2,round(L/2.4)),i=>m.round(grey?'oak':'bark',grey?weathered[1]:bark,-L/2+(i+.5)*L/max(2,round(L/2.4)),base,.17,.075,h+.12,.06,7))
  }
 }
}
function disc(b,r){const n=12,c=[0,0,.002];each(n,i=>{const p=a=>[r*sin(a),r*cos(a),.002];b.face('oak',0xd9ae70,c,p((i+1)/n*tau),p(i/n*tau))})}
// Three sorts of rose, in drifts.
const blooms=[0xffffff,0xffe0d6,0xfff0d0]
// --- planting ---------------------------------------------------------------------
function bed(b,g,q,w,rnd,keep){
 const d=q.z0-q.z1-.44,mid=(q.z0+q.z1)/2,y=q.y-.1,W=w-.8,n=round(W*d*(g.lawn?4.6:10.5))
 each(n,i=>{
  // Evenly strewn, tall ones to the back.
  const x=((i*.754877+rnd()*.03)%1-.5)*W,u=(i*.56984+rnd()*.03)%1,z=q.z1+.3+u*d;if(keep&&keep(x,z-mid))return
  const edge=min(W/2-abs(x),u*d,(1-u)*d);if(g.lawn&&edge>.55&&rnd()<.72)return
  const back=u<.4,list=back?g.tall:g.low,what=list[floor(rnd()*list.length)],low=what===hosta||what===ivy
  const h=(low?.34:what===foxglove?.92:what===rose?.62:what===snapdragon?.6:.42)*(.8+.42*rnd())
  plant(b,what,x,y-.02,z,h,h*(what===foxglove?.68:low?1.7:1.2),rnd()*tau,{lean:.06+.1*rnd(),shade:(.76+.32*rnd())*(what===rose?1.5:what===hosta?1.16:1),color:what===rose?blooms[floor(x*.8+9)%3]:0xffffff})
 })
 // Over the edge, down the front of the wall.
 each(round(w*(g.wall==='wattle'?.6:1.7)),i=>{const x=(rnd()-.5)*(w-.7),L=.35+rnd()*min(.8,q.y-q.foot-.1),what=rnd()<.6?trailing:ivy,shade=.86+.26*rnd();b.spray(what,[x,q.y-.02,q.z0-.42],[x+.03,q.y+.05,q.z0+.1],[.42,0,.05],[0,.9,.3],{steps:1,shade});b.spray(what,[x+.03,q.y+.05,q.z0+.04],[x+(rnd()-.5)*.14,q.y-L,q.z0+.12],[.44,0,.05],[0,.3,.95],{bow:.07,shade})})
}
// Clipped box, as long as it needs to be.
function hedge(b,x0,x1,z,y,h,t,rnd,along=false){
 const L=abs(x1-x0),m=along?b.at(z,0,(x0+x1)/2,PI/2):b.at((x0+x1)/2,0,z,0);m.box('moss',0x3a5226,0,y,0,L-.08,h-.05,t-.1,.8)
 const n=round(L/.24);each(n,i=>{const x=-L/2+(i+.5)*L/n;for(const [Y,Z,N] of [[h,0,[0,1,0]],[h*.62,t/2,[0,.2,1]],[h*.62,-t/2,[0,.2,-1]],[h*.24,t/2,[0,.1,1]],[h*.24,-t/2,[0,.1,-1]]]){const s=.3+.07*rnd(),q=(rnd()-.5)*1.4;m.spray(box,[x,y+Y-(N[1]===1?.05:s*.45),Z*.86],[x+s*.2*sin(q),y+Y+(N[1]===1?s*.34:s*.42),Z*1.1],[s*cos(q),s*.3*sin(q),N[1]===1?s*.8:0],N,{steps:1,shade:.7+.42*rnd(),flip:rnd()<.5?-1:1})}})
}
// A young tree out of the woods, all boughs. h: to the tip.
function sapling(b,x,y,z,h,form,rnd){
 b.tube('bark',0x9a836a,[[x,y,z],[x+.01,y+h*.5,z],[x,y+h*.96,z]],t=>.022*h*(1-.85*t),6)
 const n=round(16+h*9);each(n,i=>{const f=i/n,a=i*2.39996+rnd()*.5,L=h*(.34*(1-f)**.85+.05),Y=y+h*(.1+.86*f),o=[x,Y,z],e=[x+sin(a)*L,Y+L*(.12+.5*f),z+cos(a)*L],s=norm([cos(a),.2*(rnd()-.5),-sin(a)]),tone=.72+.4*rnd();let last
  for(let j=0;j<=2;j++){const t=j/2,p=[-1,1].map(k=>{const v=[0,1,2].map(m=>o[m]+(e[m]-o[m])*t+s[m]*L*.56*k);v[1]-=.16*L*t*t;return b.vertex('bough',0xffffff,v,norm([v[0]-x,.55*L,v[2]-z]),...bough(form,.5+.5*k,t),tone*(.62+.38*t))});if(last)b.link('bough',last[0],last[1],p[1],last[0],p[1],p[0]);last=p}})
}
const pad=(b,x,y,z,r,a)=>{let last;for(let k=0;k<=10;k++){const t=a+k/10*(tau-.5),v=[x+r*cos(t),y,z+r*sin(t)];if(last)b.face('plain',k%3?0x3f7a44:0x4f8a4a,[x,y+.002,z],v,last);last=v}}
// A cane with a crook at the top and something hung from it.
const cane=(b,x,y,z,h,f)=>b.tube('plain',iron,[[x,y,z],[x,y+h*.8,z],[x+f*.05,y+h*.95,z],[x+f*.18,y+h,z],[x+f*.29,y+h*.95,z],[x+f*.3,y+h*.9,z]],.014,6)
// --- the things -----------------------------------------------------------------------
// b: the middle of the lowest bed on top of the soil. W, D: how much of it there is.
const things={
 boat(b,W,D,rnd){
  // She will not float again. She is full of geraniums.
  const m=b.at(0,.02,0,PI/2+.12),n=12,B=.62,L=min(1.9,W*.36),half=t=>B*(1-abs(t)**2.6)**.7,Y=t=>.5+.14*t*t
  for(const f of sides)for(let j=0;j<4;j++)for(let i=0;i<n;i++){const t=i/n*2-1,u=(i+1)/n*2-1,p=(t,k)=>[f*half(t)*(.5+.5*(k/4)**.6),Y(t)*(k/4)-.04,t*L],c=j===3?0xe9dcc0:[0x35606e,0x2f5764,0x3b6876][j],q=[p(t,j),p(u,j),p(u,j+1),p(t,j+1)];f>0?m.face('oak',c,...q.reverse(),.9):m.face('oak',c,...q,.9);const r=q.map(v=>[v[0]*.96,v[1],v[2]*.98]).reverse();m.face('oak',0x6b5138,...r,.7)}
  for(const f of sides)m.tube('oak',honey,Array.from({length:n+1},(_,i)=>{const t=i/n*2-1;return [f*half(t),Y(t)-.03,t*L]}),.028,6)
  m.face('plain',earth,[-B*.8,.36,-L*.8],[-B*.8,.36,L*.8],[B*.8,.36,L*.8],[B*.8,.36,-L*.8]);each(46,()=>{const t=(rnd()-.5)*1.7,x=(rnd()-.5)*1.6*half(t);plant(m,[geranium,geranium,petunia,daisy][floor(rnd()*4)],x,.33,t*L,.42+.14*rnd(),.52,rnd()*tau,{lean:.1,shade:.8+.3*rnd()})})
  for(const f of sides)b.tube('oak',0x9c7a50,[[f*.5-1.1,.02,.75],[f*.5+.9,.62,.42]],.026,6)
 },
 anchor(b,W,D){b.put('anchor',0,.02,0,.35,1.5,null,-.24);b.cord(Array.from({length:14},(_,i)=>[.2+i*.13,.05+.04*sin(i*1.7),.3+.26*sin(i*.8)]),.024)},
 stumps(b){b.put('stump',0,0,0,.5,1.1);if(has('owl'))b.put('owl',0,.5,0,.4,1.5);for(const [x,z,s] of [[-1.5,.5,.7],[1.4,-.2,.8],[-.9,-.8,.5]])b.put('stump',x,0,z,x,s);b.put('hatchet',1.4,.42,-.2,.4,1,null,.3)},
 barrow(b,W,D,rnd){const m=b.at(0,0,0,.6);m.put('wheelbarrow',0,0,0,0,1.15);each(15,()=>plant(m,[geranium,marigold,petunia][floor(rnd()*3)],(rnd()-.5)*.56,.5,(rnd()-.5)*.6,.36,.42,rnd()*tau,{lean:.1,shade:.85+.25*rnd()}))},
 pond(b,W,D,rnd,g){
  const w=min(W*.34,2.2),d=D*.4,n=26,P=(i,k=1)=>{const a=i/n*tau,r=1+.09*sin(a*3)+.05*sin(a*5+1);return [w*r*k*sin(a),.03,d*r*k*cos(a)]};each(n,i=>{b.face('spring',0x35564a,[0,.03,0],P(i),P(i+1),.8);const s=P(i+.5,1.05),k=.17+.08*rnd();b.round('rock',0xb8b2a6,s[0],-.03,s[2],k*1.1,k*.72,k*.7,7,true)})
  each(9,i=>{const a=i*2.4,r=.25+.5*rnd();pad(b,w*r*sin(a),.045,d*r*cos(a),.13+.08*rnd(),a)});each(5,i=>{const a=i*1.9;plant(b,hosta,w*1.16*sin(a),0,d*1.16*cos(a),.5,.8,a)})
  each(16,i=>{const x=w*(.74+.2*rnd()),z=(rnd()-.5)*d,h=.7+.5*rnd();b.tube('oak',0x6f8a42,[[x,.0,z],[x+.05*rnd(),h*.6,z],[x+.16*(rnd()-.3),h,z+.05]],.009,4);if(i%3===0)b.tube('oak',0x6a4426,[[x+.02,h*.96,z+.02],[x+.03,h*1.14,z+.02]],.022,5)})
  g.pond==='turtle'?(b.round('rock',0x9a948a,-w*.35,-.02,d*.1,.3,.12,.22,8,true),b.put('turtle',-w*.35,.1,d*.1,1.1,1.3)):b.put('loon',-w*.2,.0,0,2.2,.95)
 },
 lanterns(b,W,D,rnd){each(7,i=>{const x=(i/6-.5)*W*.86,z=(i%2?-.24:.26)*D,h=1.15+.5*rnd(),f=i%2?1:-1;cane(b,x,0,z,h,f);b.lamp(x+f*.3,h*.9-.04,z,.72,{glow:1.1,tint:[0x9fe0b8,0xffd08a,0xf0a0a0][i%3]})})},
 roses(b,W,D,rnd){for(const x of [-W*.26,0,W*.26]){const m=b.at(x,0,0);for(const f of sides)m.tube('plain',iron,[[f*.55,0,0],[f*.55,1.5,0],[f*.42,1.86,0],[0,2.08,0]],.017,6);each(58,i=>{const t=i/57,a=t*PI,X=-.56*cos(a)*(sin(a)>.94?.9:1),Y=max(.1,min(2.06,sin(a)**.55*2.06));m.spray(i%4?rose:ivy,[X*.94,Y-.14,(rnd()-.5)*.14],[X*1.06+(rnd()-.5)*.16,Y+.16,(rnd()-.5)*.26],[.3*cos(i),0,.3*sin(i)],[X,.8,.5],{shade:1+.4*rnd(),flip:rnd()<.5?-1:1})})}},
 lion(b){pedestal(b,.62);b.put('lion',0,.62,0,0,1.15)},
 horse(b){pedestal(b,.8,1.1);b.put('horse',0,.8,0,0,1.5)},
 hives(b,W,D,rnd){
  // Straw skeps on a plank. The bees belong to the hospice, and know it.
  for(const f of sides)b.box('oak',weathered[1],f*1.35,-.05,0,.12,.42,.5);b.box('oak',weathered[2],0,.37,0,3.1,.06,.56)
  for(const [i,x] of [-1.05,0,1.05].entries()){const R=.33+.03*hash(i,2),p=[];for(let k=0;k<=10;k++){const t=k/10,q=R*Math.sqrt(max(0,1-t**2.6));p.push([q+.012*(k%2),t*.6])}lathe(b,'hemp',0xe0b868,x,.43,0,p.map(([a,h])=>[max(.0001,a),h]),18);b.round('plain',0x1c1208,x,.44,R-.01,.07,.05,.05,8);b.tube('hemp',0xc89a50,[[x-.05,1.02,0],[x-.04,1.1,0],[x+.04,1.1,0],[x+.05,1.02,0]],.016,5)}
 },
 bust(b){pedestal(b,1.02,.5);b.put('bust',0,1.02,0,0,1.55)},
 urns(b,W){for(const x of [-W*.28,0,W*.28])b.put('urnflowers',x,0,0,x,1.35)},
 kitchen(b,W,D,rnd){
  const rows=max(3,round(D/.56)),kinds=['cabbage','pumpkin','carrots','cabbage','onions'];each(rows,j=>{const z=(j/(rows-1)-.5)*D*.86;b.box('plain',0x6b4e36,0,-.03,z,W*.86,.08,.36,1.1);b.box('plain',0x7a5a40,0,.03,z,W*.85,.05,.2,1.1);const k=kinds[(j+1)%5],n=round(W*.8/(k==='pumpkin'?.72:.48));each(n,i=>{const x=((i+.5)/n-.5)*W*.78;k==='carrots'||k==='onions'?plant(b,hosta,x,.04,z,.24,.3,i,{shade:1.1}):b.put(k,x,.05,z+(rnd()-.5)*.06,rnd()*6,(k==='pumpkin'?.8:1)*(.8+.4*rnd()))})})
  const x=W*.43;b.round('oak',weathered[1],x,0,-D*.3,.03,1.1,.025,6);b.box('oak',0xe6d5ae,x,.8,-D*.3+.03,.62,.24,.02);b.put('trowel',x-.3,.03,D*.1,1,1)
 },
 stones(b,W,D,rnd){
  // How many can be got to stand on how few. There is a competition.
  for(const [x,z,n,s] of [[0,0,7,1],[-1.5,.3,5,.8],[1.45,-.2,6,.72],[-2.6,-.4,4,.66],[2.55,.35,4,.8]]){if(abs(x)>W*.44)continue;let y=-.04;each(n,i=>{const r=s*(.34-.034*i)*(.8+.4*rnd()),h=r*(.52+.2*rnd());b.at(x+(rnd()-.5)*.05,y,z,rnd()*tau).round('rock',[0xc2b9aa,0xa49c90,0xd0c6b4,0x958f88][floor(rnd()*4)],0,0,0,r,h*.52,r*1.12,9,true);b.at(x+(rnd()-.5)*.03,y+h*.5,z,rnd()*tau).round('rock',0xb5ac9e,0,0,0,r*1.12,h*.46,r*.7,9,true);y+=h*.94})}
 },
 dial(b){
  lathe(b,'stone',lime,0,-.02,0,[[.62,0],[.62,.1],[.34,.16],[.2,.3],[.16,.8],[.3,.98],[.42,1.02],[.42,1.09],[.0001,1.1]],20);lathe(b,'brass',0xd0a050,0,1.09,0,[[.36,0],[.36,.02],[.0001,.022]],24);b.face('brass',0xb8863a,[-.004,1.11,-.24],[-.004,1.11,.2],[-.004,1.4,.2]);b.face('brass',0xb8863a,[.004,1.4,.2],[.004,1.11,.2],[.004,1.11,-.24]);each(12,i=>{const a=i/12*tau;b.at(0,0,0,a).box('plain',0x3a2c18,0,1.112,.3,.012,.003,.07)})
 },
 jars(b,W,D,rnd){for(const [i,x] of [-W*.3,-W*.02,W*.27].entries()){const s=1.15+.5*hash(i,3),m=b.at(x,0,(i%2?-.2:.15)*D,i);m.put(['amphora','jar','vase'][i],0,-.04,0,0,s,[0xd08558,0xc56f46,0xd99a6a][i]);each(7,()=>plant(m,[trailing,nasturtium,geranium][floor(rnd()*3)],(rnd()-.5)*.2,[.86,.5,.62][i]*s,(rnd()-.5)*.2,.36,.44,rnd()*tau,{lean:.16}))}},
 pots(b,W,D,rnd){
  // The ones that cracked in the firing. Something can always be got to live in them.
  each(11,i=>{const x=((i+.5)/11-.5)*W*.84,z=(rnd()-.5)*D*.5,s=1+rnd()*.8,lying=i%4===2,m=b.at(x,0,z,rnd()*tau);m.put(['pot','planter','jug','bowl','pot'][i%5],0,lying?.14*s:-.05,0,0,s,[0xc4633c,0xd08050,0xa84f34][i%3],lying?1.35:.1*(rnd()-.5));if(!lying)each(4,()=>plant(m,[marigold,nasturtium][floor(rnd()*2)],(rnd()-.5)*.14,.16*s,(rnd()-.5)*.14,.32,.36,rnd()*tau,{lean:.1}));else plant(m,nasturtium,.05,.02,.24*s,.3,.44,0,{lean:.2})})
  for(let j=0;j<4;j++)for(let i=0;i<5-j;i++)b.box('brick',[0xb06a4a,0x9c5638,0xc07a56][(i+j)%3],W*.36+(i-(4-j)/2)*.25,j*.1,-D*.32,.235,.09,.12)
 },
 salt(b,W,D,rnd){b.put('scale',0,0,0,.2,1.3);for(const x of [-W*.28,W*.28]){lathe(b,'plain',0xf6f2ea,x,-.02,0,[[.62,0],[.5,.18],[.3,.42],[.1,.6],[.0001,.64]],16);b.put('spade',x+.42,.1,.2,x,1,null,-.3)}},
 scarecrow(b){
  // It was put up to keep the rooks off. They think it is one of them.
  b.round('oak',weathered[1],0,0,0,.045,1.72,.035,7);b.beam('oak',weathered[2],[-.78,1.36,0],[.78,1.4,0],.055);lathe(b,'canvas',0x4a4238,0,.62,0,[[.36,0],[.3,.1],[.24,.4],[.23,.72],[.12,.84],[.0001,.86]],12);for(const f of sides){b.beam('canvas',0x4a4238,[f*.16,1.36,0],[f*.62,1.38,0],.2,.16);each(7,i=>b.beam('canvas',0xcaa860,[f*.6,1.38+.02*(i-3),0],[f*(.76+.03*(i%3)),1.34+.03*(i-3),.05*(i%2?1:-1)],.012))}
  b.round('canvas',0xc8b084,0,1.62,0,.14,.13,.16,10,true);b.round('canvas',0xc8b084,0,1.5,0,.09,.13,.14,10,false);b.round('canvas',0x2c2a30,0,1.74,0,.27,.025,.27,14);b.round('canvas',0x2c2a30,0,1.76,0,.15,.17,.11,12);for(const f of sides)b.round('plain',0x14100e,f*.05,1.62,.13,.016,.02,.01,6)
  for(const [x,y,a] of [[-.66,1.41,.5],[.42,1.41,-.8],[.7,1.43,2.2],[.02,1.93,.2]])b.put('crow',x,y,0,a,1)
  b.put('crow',-1.4,.02,.4,1.9,1);b.put('crow',1.1,.02,.6,-2,1)
 },
 arches(b,W,D,rnd){each(3,i=>{const x=(i-1)*W*.28,m=b.at(x,0,0);for(const f of sides){lathe(m,'plain',0xf4efe4,f*.6,-.02,0,[[.13,0],[.13,.1],[.08,.16],[.075,1.4],[.12,1.5],[.12,1.58],[.0001,1.59]],12)}m.arch(0,1.56,0,.6,.14,.22,0xf4efe4);each(9,()=>plant(m,daisy,(rnd()<.5?-1:1)*(.6+(rnd()-.5)*.4),0,(rnd()-.5)*.5,.5,.6,rnd()*tau))});if(has('dove'))b.put('dove',0,2.3,0,0,1)},
 bells(b,W,D,rnd){const n=5;for(const f of sides)b.round('oak',honey,f*W*.36,0,0,.06,1.75,.05,8);b.beam('oak',honey,[-W*.36-.2,1.72,0],[W*.36+.2,1.72,0],.1);each(n,i=>{const x=((i+.5)/n-.5)*W*.66,s=.1+.022*i;b.cord([[x,1.7,0],[x,1.5,0]],.01);bell(b,x,1.5-s*1.29,0,s,{stock:false})});for(const f of sides)each(8,i=>b.spray(ivy,[f*W*.36,.1+i*.2,.05],[f*W*.36+(rnd()-.5)*.3,.42+i*.2,.12],[.3,0,.1],[0,.4,.9],{shade:.8+.3*rnd()}))},
 nursery(b,W,D,rnd){
  // For anybody who has ever cut one down. A crown each, or your word.
  const n=max(4,floor(W/1.05));for(const [j,z] of [-D*.28,D*.24].entries())each(n,i=>sapling(b,((i+.5)/n-.5)*W*.86,0,z,(.7+.62*hash(i,j))*(1+j*-.2),[spruce,fir,cedar,tamarack][(i+j)%4],rnd));b.round('oak',weathered[0],W*.44,0,D*.36,.03,.95,.025,6);b.box('oak',0xe6d5ae,W*.44,.66,D*.36+.03,.58,.24,.02);b.put('can',-W*.42,0,D*.34,1,1.1)
 },
 woodpile(b){b.put('woodpile',0,0,0,0,1.5);b.put('axe',1.4,.1,.2,.4,1,null,-.3);b.put('stump',1.35,-.05,.35,1,.7)},
 ballot(b,W){
  // Everybody who lost is remembered here, and gets a flower.
  for(const x of [-W*.3,-W*.1,W*.1,W*.3]){b.round('oak',0xe9dcc0,x,0,0,.04,1.05,.035,7);b.box('oak',[0x2f7a56,0x9b2636,0x35606e,0xb8863a][round((x/W+.3)*5)],x,.62,.03,.72,.36,.025);b.box('plain',0xf4ead0,x,.76,.045,.5,.035,.01);b.box('plain',0xf4ead0,x-.05,.69,.045,.36,.025,.01)}
 },
 lady(b,W,D,rnd){
  // She came ashore by herself in a gale, and was asked to stay.
  b.at(0,-.35,0,0).put('figurehead',0,0,0,0,1.5,null,-.12);each(20,i=>{const a=i*2.4,r=.5+.25*rnd();plant(b,[geranium,snapdragon,nasturtium][i%3],r*sin(a),0,r*cos(a),.5,.56,a,{lean:.1})});b.put('deadwood',-1.9,-.05,.2,.4,1.1);b.put('deadwood',2,-.05,-.1,2.4,.9)
 },
 buoys(b,W,D){const y=1.5;for(const f of sides)b.round('oak',weathered[0],f*W*.38,-.1,0,.06,1.72,.05,7);const P=t=>[(t-.5)*W*.76,y-.34*sin(t*PI),0];b.cord(Array.from({length:13},(_,i)=>P(i/12)),.016);each(7,i=>{const [x,Y]=P((i+.8)/7.6);b.cord([[x,Y,0],[x,Y-.16,0]],.008);const c=[0xb03a2e,0xe9dcc0,0x2f6d7e,0xe0a030][i%4];lathe(b,'oak',c,x,Y-.62,0,[[.0001,0],[.07,.05],[.12,.2],[.1,.36],[.03,.45],[.0001,.46]],10);b.round('oak',0xf0e6d0,x,Y-.42,0,.121,.07,.121,10)})},
 beams(b,W,D,rnd){
  // What was left of the old hall. It flowers better than the hall ever did.
  for(const [x,z,X,Y,Z,r] of [[-1.5,.4,-1.0,2.1,-.1,.11],[-.4,-.4,-.7,1.6,.2,.09],[.7,.3,1.3,1.9,-.2,.1],[-1.8,-.3,1.7,.2,.5,.12],[1.9,-.2,2.0,1.1,-.3,.09]]){if(abs(x)>W*.45||abs(X)>W*.45)continue;b.tube('bark',0x2a2422,[[x,-.1,z],[(x+X)/2,Y/2,(z+Z)/2],[X,Y,Z]],t=>r*(1-.35*t),8);each(9,i=>{const t=.1+i*.09;b.spray(i%3?nasturtium:trailing,[x+(X-x)*t,Y*t-.08,z+(Z-z)*t],[x+(X-x)*t+(rnd()-.5)*.4,Y*t+.28,z+(Z-z)*t+.2],[.4,0,.1],[0,.5,.8],{shade:.85+.3*rnd()})})}
 },
 anvil(b,W,D,rnd){b.put('stump',0,-.1,0,0,1);b.put('anvil',0,.38,0,.4,1.35);each(8,i=>plant(b,marigold,(rnd()-.5)*1.6,0,(rnd()-.5)*1.2,.4,.5,i));for(const f of sides)b.put('mace',f*W*.3,0,0,f,1)}
}
function pedestal(b,h,w=.8){b.box('stone',granite,0,-.02,0,w+.3,.14,w+.3);b.box('stone',lime,0,.12,0,w,h-.2,w);b.box('stone',granite,0,h-.08,0,w+.14,.08,w+.14)}
// How much ground a thing wants kept clear of flowers.
const plots={boat:[2,.8],pond:[2.5,1.3],kitchen:[99,99],nursery:[99,99],stones:[3,.7],pots:[99,.8],lion:[.7,.7],horse:[1,1],hives:[1.7,.6],woodpile:[1.8,.7],dial:[.75,.75],stumps:[1.9,1],barrow:[.8,.8],scarecrow:[.4,.4],anvil:[.6,.6],salt:[2.6,.8]}
export function terrace(b,p,l,stage){
 const g=gardens[p.id]||gardens.west,{w,beds,f,column}=p,n=beds.length
 beds.forEach((q,k)=>walls(b,g,q,w,l,stage,k===n-1,k))
 if(stage===0){
  // From out on the lake it is only green.
  beds.forEach(q=>b.box('moss',g.gravel?0xc9c8a4:g.lawn?0x7f9c4c:0x4c5a2c,0,q.y-.3,(q.z0+q.z1)/2,w-.42,.215,q.z0-q.z1-.1,.9));return
 }
 if(stage===2){for(const q of p.perches)b.seat(q.x-p.x,q.y-p.y,q.z-p.z,q.a,1.5,'bench');return}
 const rnd=streetRandom(p.seed^0x3c71),what=g.things[f>0?1:0],at=column===0?min(1,n-1):floor(n/2)
 beds.forEach((q,k)=>{
  const D=q.z0-q.z1-.44,mid=(q.z0+q.z1)/2,has_=k===at&&(column===0||column===2),[pw,pd]=has_?plots[what]||[.5,.4]:[0,0]
  const tree=k===n-1&&!(has_&&pw>9),tx=f*(w/2-1.15),hedged=g.hedge&&(k+column)%2===0
  bed(b,g,q,w,rnd,(x,z)=>abs(x)<pw&&abs(z)<pd||tree&&hypot(x-tx,z)<.3)
  if(hedged)for(const e of sides)hedge(b,-w/2+.5,w/2-.5,mid+e*(D/2-.22),q.y-.1,.42,.36,rnd)
  if(has_)things[what](b.at(0,q.y-.1,mid,0),w-.9,D,rnd,g)
  if(tree){const m=b.at(tx,q.y-.14,mid,rnd()*tau);g.tree===box?clipped(m,rnd,2.2+rnd()*.7,.06):crown(m,rnd,g.tree,3.2+rnd()*1.2,.1)}
 })
}
