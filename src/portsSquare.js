import * as T from 'three'
import {sides,tau,oak,honey,iron,brass,gilt,lime,granite,soot} from './portsMason.js'
import {band,lathe,moulding,slab,scale,hash} from './timbers.js'
import {bell} from './portsTrades.js'
import {high} from './props.js'
// Every town has put something up in its square, and is a little prouder of it
// than it needs to be. What the plaques say is in shared/squares.js.
const {sin,cos,PI,hypot,min,max}=Math
const patina=0x86a898,bronze=0xa87a42,dark=0x6d5230,slate=0x55565f,sea=0xb8b1a3
const post=[[-.09,-.09],[.09,-.09],[.105,-.075],[.105,.075],[.09,.09],[-.09,.09],[-.105,.075],[-.105,-.075]]
// Turned work lying on its side, with its face towards +z.
function dial(b,m,c,x,y,z,profile,n=44,shade=1){
 // From the middle out over the face, and round behind.
 const way=profile[0][0]>profile.at(-1)[0]?[...profile].reverse():profile
 let d=0
 for(let k=1;k<way.length;k++){
  const [r0,h0]=way[k-1],[r1,h1]=way[k],l=hypot(r1-r0,h1-h0)||1,out=(h0-h1)/l,up=(r1-r0)/l
  band(b,m,n,(i,e)=>{const t=i/n*tau,[r,h]=way[e?k:k-1];return [[x+r*sin(t),y+r*cos(t),z+h],[sin(t)*out,cos(t)*out,up],i/n*tau*max(r0,r1),d+e*l,c,shade]})
  d+=l
 }
}
function plinth(b,R,h,c=granite,{m='stone',foot=.36,n=36}={}){
 lathe(b,m,c,0,-.02,0,[[R+foot,0],[R+foot,.15],[R+foot-.05,.2],[R+.05,.2]],n)
 lathe(b,m,c,0,.18,0,[[R+.05,0],[R+.06,.07],[R,.13],[R-.03,h-.4],[R+.03,h-.32],[R+.07,h-.26],[R+.07,h-.19],[R+.03,h-.18],[0,h-.18]],n)
}
// Large engraved titles. The doorstep reader has the inscription and the
// smaller postscript, and remains usable without resolving fine print.
export const inscriptions={
 west:'FOUNDER’S|BUTTON',oak:'SYLHAVEN|ACORN',veil:'EVERLASTING|REEDS',thorn:'HERON|GUN',
 cairn:'HONEST|SCALES',elm:'FIRST|MAST',lamp:'FOG|LAMPS',saint:'FERRYWOMAN|ORRA',salt:'TRUE|NOON',
 kiln:'FIRST|POTS',rook:'THE|ROOK',white:'FIRST STAIR',crown:'THE|FOUNDER',bell:'GREAT|BELL',
 pine:'WHITE|PINE',tarn:'OLD|BARTHOLOMEW',drift:'WEST WIND',ash:'THE|SWORD',powder:'THE LAST|NAIL'
}
export function engrave(id,{at,a,w,h}){
 const c=document.createElement('canvas')
 c.width=512;c.height=Math.round(512*h/w)
 const g=c.getContext('2d'),lines=inscriptions[id].split('|')
 const gradient=g.createLinearGradient(0,0,0,c.height)
 for(const [k,v] of [[0,'#ad7543'],[.46,'#ffdf8f'],[1,'#d19a54']])gradient.addColorStop(k,v)
 g.fillStyle=gradient;g.fillRect(0,0,512,c.height)
 g.strokeStyle='#724717';g.lineWidth=4;g.strokeRect(8,8,496,c.height-16)
 g.textAlign='center';g.textBaseline='middle'
 const step=c.height/(lines.length+.32)
 g.font='bold '+Math.round(step*.93)+'px Georgia,serif'
 lines.forEach((s,i)=>{
  const y=(i+.7)*step
  g.fillStyle='#fff4b6';g.fillText(s,256,y+2,425)
  g.fillStyle='#261609';g.fillText(s,256,y,425)
 })
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.63,emissiveMap:map,emissive:0x747474}))
 mesh.name=lines.join(' ');mesh.rotation.y=a;mesh.position.set(...at)
 mesh.release=()=>{map.dispose();mesh.geometry.dispose();mesh.material.dispose()}
 return mesh
}
function plate(b,y,z,w=.56,h=.27){
 b.box('brass',dark,0,y-.02,z-.05,w+.05,h+.04,.12);b.box('brass',bronze,0,y,z+.006,w,h,.024)
 b.goods.plaque={at:b.point(0,y+h/2,z+.020),a:b.a,w,h}
 for(const f of sides)for(const g of sides)dial(b,'brass',gilt,f*(w/2-.024),y+h/2+g*(h/2-.024),z+.018,[[.013,0],[.011,.008],[0,.01]],8)
}
const works={
 west(b){
  plinth(b,.72,.72);plate(b,.27,.82)
  const y=1.7
  for(const f of sides)moulding(b,'brass',dark,[[f*.62,.7,0],[f*.7,.95,0],[f*.86,1.2,0]],[0,0,1],scale(post,.8),{up:[f,0,0]})
  dial(b,'brass',brass,0,y,0,[[0,.0],[.66,.0],[.73,.05],[.83,.12],[.95,.12],[1.03,.05],[1.05,-.03],[1.0,-.11],[.88,-.14],[0,-.14]],56)
  dial(b,'brass',gilt,0,y,.0,[[.9,.121],[.9,.135],[.87,.135],[.87,.121]],56)
  const eye=.25
  for(const f of sides)for(const g of sides){dial(b,'plain',soot,f*eye,y+g*eye,0,[[.13,.004],[0,.004]],20);dial(b,'brass',gilt,f*eye,y+g*eye,0,[[.13,.002],[.145,.03],[.175,.03],[.19,.002]],24)}
  // Sewn on, so that nobody walks off with it.
  for(const [k,f] of [[0,1],[1,-1]])for(let j=0;j<3;j++){const o=(j-1)*.05;b.cord(Array.from({length:9},(_,i)=>{const t=i/8,u=(t-.5)*2*eye;return [u*f+o*.7,y+u+(f>0?-o:o)*.7,.0+(.09+k*.045)*Math.pow(sin(t*PI),.5)]}),.026,0xb5432f,7)}
 },
 oak(b){
  plinth(b,.78,.66);plate(b,.26,.88)
  const y=.64
  lathe(b,'brass',dark,0,y,0,[[.16,0],[.2,.05],[.46,.12],[.68,.3],[.76,.52],[.75,.62],[.66,.66],[.6,.64]],32)
  for(let j=0;j<6;j++)for(let i=0;i<26;i++){const t=j/5,r=[.45,.6,.7,.755,.77,.75][j]
   const m=b.at(0,y+.1+j*.095,0,(i+(j%2)/2)/26*tau);m.box('brass',(i*7+j*3)%4?0x7d6238:0x94754a,0,-.02,r,.105+.055*t,.11,.05)}
  lathe(b,'brass',brass,0,y,0,[[.62,.6],[.68,.8],[.69,1.05],[.65,1.35],[.55,1.65],[.4,1.88],[.22,2.03],[.09,2.1],[.05,2.2],[.03,2.3],[0,2.31]],36)
  for(let i=0;i<14;i++){const a=i/14*tau;b.tube('brass',bronze,[[.692,.86],[.7,1.05],[.66,1.35],[.56,1.65],[.41,1.88]].map(([r,h])=>[r*sin(a),y+h,r*cos(a)]),t=>.012*(1-t*.6),5)}
 },
 veil(b){
  lathe(b,'stone',granite,0,-.02,0,[[1.56,0],[1.56,.12],[1.46,.18],[1.42,.5],[1.48,.56],[1.48,.64],[1.24,.64],[1.22,.4]],36);plate(b,.2,1.44)
  b.round('spring',0x24463f,0,.44,0,1.24,.03,1.24,28)
  for(let i=0;i<34;i++){
   const a=i*2.4,r=.12+.72*hash(i,1),x=r*sin(a),z=r*cos(a),h=1.5+1.75*hash(i,2)-r*.5,lean=.08+.5*hash(i,3),q=a+hash(i,4)-.5
   const at=t=>[x+sin(q)*lean*t*t,.4+h*t,z+cos(q)*lean*t*t]
   if(i%3){b.tube('brass',i%2?patina:0x7a9c86,Array.from({length:7},(_,k)=>at(k/6*(i%2?1.05:.9))),t=>.03*(1-t*.86),5);continue}
   b.tube('brass',patina,Array.from({length:7},(_,k)=>at(k/6)),t=>.017-.006*t,6)
   b.tube('brass',0x7c5230,[.76,.78,.85,.92,.94].map(at),t=>.052*Math.pow(sin(max(.06,min(.94,t))*PI),.35),9)
  }
  b.put('loon',.62,.43,.62,2.2,.72,0xd8b98a);b.put('loon',-.75,.43,.42,-1.1,.5,0xd8b98a)
 },
 thorn(b){
  plinth(b,.82,.6,0xb09386);plate(b,.25,.92)
  lathe(b,'plain',iron,0,.56,0,[[.36,0],[.39,.06],[.39,.16],[.35,.2],[.335,.8],[.37,.84],[.37,.93],[.33,.97],[.3,1.55],[.33,1.59],[.33,1.67],[.28,1.71],[.235,2.36],[.27,2.42],[.31,2.52],[.3,2.62],[.26,2.66],[.15,2.66],[.14,2.3]],28)
  b.beam('plain',iron,[-.52,1.98,0],[.52,1.98,0],.15)
  b.put('flowers',0,3.1,0,.4,1.15,0xffb4b0);b.put('flowers',.1,3.02,.1,2.6,.85,0xffc9a8);b.put('herbs',-.08,3.2,-.05,1,1)
  // Briars, three of them, that have been told to stop.
  for(let j=0;j<3;j++){
   const f=j%2?-1:1,at=t=>{const a=j*2.1+f*t*6.4,y=.56+2.35*Math.pow(t,.9),r=(y<1.5?.44:y<2.3?.38:.33)+.05*sin(t*31+j);return [r*sin(a),y,r*cos(a)]}
   b.tube('oak',0x4d5a30,Array.from({length:44},(_,k)=>at(k/43)),t=>.03*(1-t*.6),6)
   for(let k=2;k<42;k++){
    const [x,y,z]=at((k+hash(k,j)*.6)/43),l=hypot(x,z),u=[x/l,0,z/l],s=.055+.03*hash(j,k),o=.05
    for(const g of sides){const c=(k+j)%3?0x4f7a34:0x6d9440,p=[x+u[0]*o,y,z+u[2]*o],q=[-u[2]*g,.4,u[0]*g];b.face('canvas',c,p,[p[0]+q[0]*s+u[0]*.02,p[1]-.03,p[2]+q[2]*s+u[2]*.02],[p[0]+q[0]*s*2,p[1]+s*.5,p[2]+q[2]*s*2],[p[0]+q[0]*s,p[1]+.06,p[2]+q[2]*s]);b.face('canvas',c,[p[0]+q[0]*s,p[1]+.06,p[2]+q[2]*s],[p[0]+q[0]*s*2,p[1]+s*.5,p[2]+q[2]*s*2],[p[0]+q[0]*s+u[0]*.02,p[1]-.03,p[2]+q[2]*s+u[2]*.02],p)}
    if(k%4===j%4){const R=.065+.025*hash(k,7),X=x+u[0]*.07,Z=z+u[2]*.07;lathe(b,'canvas',0xb5303a,X,y-R*.4,Z,[[0,0],[R*.7,R*.2],[R,R*.7],[R*.9,R*1.1],[R*.6,R*1.2]],9);lathe(b,'canvas',0x8c1f2c,X,y-R*.4,Z,[[R*.62,R*1.05],[R*.4,R*1.25],[0,R*1.1]],7)}
   }
  }
 },
 cairn(b){
  plinth(b,.7,.7,0xc99f7c);plate(b,.28,.8)
  lathe(b,'brass',bronze,0,.68,0,[[.3,0],[.34,.05],[.34,.12],[.2,.2],[.13,.34],[.11,.6],[.14,.66],[.14,.7],[.1,.76],[.075,1.9],[.12,1.96],[.12,2.06],[.05,2.14],[.09,2.22],[.1,2.3],[.05,2.38],[.0001,2.46]],24)
  const tip=.17,y=2.72,L=1.16,end=f=>[f*L,y-f*tip,0]
  b.tube('brass',brass,[end(-1),[-.6,y+.12+tip*.5,0],[-.2,y+.12,0],[0,y+.1,0],[.2,y+.1,0],[.6,y+.1-tip*.5,0],end(1)],t=>.03+.035*sin(t*PI),10)
  dial(b,'brass',gilt,0,y+.1,.06,[[.12,0],[.12,.02],[.05,.05],[0,.05]],20)
  for(const f of sides){
   const [x,Y]=end(f),p=Y-1.12
   for(let k=0;k<3;k++){const a=k/3*tau+.3;b.tube('brass',gilt,[[x,Y,0],[x+.4*sin(a),p+.06,.4*cos(a)]],.007,4)}
   lathe(b,'brass',brass,x,p,0,[[0,-.03],[.2,-.02],[.36,.02],[.43,.08],[.45,.08],[.44,.06],[.36,-.0],[0,0]],28)
   if(f>0)b.put('pike',x,p+.09,0,.5,.98)
   else for(let k=0;k<4;k++)b.put('gold',x+.13*sin(k*1.7),p+(k===3?.12:.0),.13*cos(k*1.7)*(k<3),k,1.35)
  }
 },
 elm(b){
  plinth(b,.7,.5,0x9aa08d,{foot:.5});plate(b,.23,.81,.52,.22)
  b.tube('oak',honey,[[0,.4,0],[.01,3,0],[0,7.1,0]],t=>.17-.075*t,14)
  for(const y of [1.2,2.6,4.1,6.2])lathe(b,'plain',iron,0,y,0,[[.13,0],[.172,.004],[.17,.07],[.13,.074]],14)
  // The nest is a sherry cask with the lid off.
  const n=5.1;lathe(b,'oak',oak,0,n,0,[[0,.03],[.5,.03],[.5,0],[.52,0],[.58,.3],[.6,.55],[.58,.95],[.55,.95],[.56,.5],[.5,.08]],22)
  for(const h of [.12,.5,.82])lathe(b,'plain',iron,0,n+h,0,[[.54,0],[.612-.03*Math.abs(h-.5)*2,.004],[.612-.03*Math.abs(h-.5)*2,.05],[.54,.054]],22)
  for(const f of sides)for(const g of sides)moulding(b,'oak',honey,[[f*.1,n-.55,g*.1],[f*.4,n+.02,g*.4]],[g,0,-f],scale(post,.4))
  for(let k=0;k<4;k++){
   const m=b.at(0,0,0,k*PI/2+PI/4),foot=u=>[u*.34,.42,.98],head=u=>[u*.12,n+.1,.6]
   for(const u of [-1,0,1])m.cord([foot(u),[foot(u)[0]*.55+head(u)[0]*.45,2.6,.79],head(u)],.014,0xb8a37a)
   for(let j=1;j<13;j++){const t=j/13.4,x=.34-.22*t,z=.98-.38*t-.02*sin(t*PI),y=.42+(n-.32)*t;m.cord([[-x,y,z],[0,y-.02,z],[x,y,z]],.009,0xc7b48c)}
  }
  b.put('gull',0,7.08,0,.7,1);b.put('lantern',.3,n+.94,.42,0,.7)
 },
 lamp(b){
  plinth(b,.6,.56,0x93a59f,{foot:.5});plate(b,.24,.71)
  b.tube('plain',iron,[[0,.4,0],[.05,1.2,.03],[-.05,2.2,-.02],[.02,3.3,.03],[0,4.3,0]],t=>.15-.1*t,10)
  for(let i=0;i<4;i++){const a=i/4*tau+.6;b.tube('plain',iron,[[.05*sin(a),1.0,.05*cos(a)],[.17*sin(a),.68,.17*cos(a)],[.42*sin(a),.55,.42*cos(a)]],t=>.075-.03*t,7)}
  for(let i=0;i<13;i++){
   const a=i*2.4+.5,y=1.55+i*.215,L=1.22-.065*i+(i%2)*.12,s=sin(a),c=cos(a),at=(r,h)=>[s*r,y+h,c*r]
   b.tube('plain',iron,[at(.03,0),at(L*.3,.26),at(L*.68,.42),at(L*.94,.34),at(L,.19),at(L*.96,.1),at(L*.9,.12)],t=>.036-.022*t,7)
   for(const [t,g] of [[.42,1],[.62,-1],[.8,1]]){const p=at(L*t,.35),l=.13;b.face('brass',patina,p,[p[0]+c*g*l*.5+s*l*.4,p[1]+.04,p[2]-s*g*l*.5+c*l*.4],[p[0]+c*g*l*1.2,p[1]+.07,p[2]-s*g*l*1.2],[p[0]+c*g*l*.5-s*l*.4,p[1]+.04,p[2]-s*g*l*.5-c*l*.4]);b.face('brass',patina,[p[0]+c*g*l*.5-s*l*.4,p[1]+.04,p[2]-s*g*l*.5-c*l*.4],[p[0]+c*g*l*1.2,p[1]+.07,p[2]-s*g*l*1.2],[p[0]+c*g*l*.5+s*l*.4,p[1]+.04,p[2]-s*g*l*.5+c*l*.4],p)}
   b.lamp(s*L*.985,y+.17,c*L*.985,.82,{a,glow:i%4?0:2.4})
  }
  b.lamp(0,4.62,0,1.1,{glow:3});b.tube('plain',iron,[[0,4.3,0],[.12,4.55,0],[.08,4.7,0],[0,4.66,0]],.018,6)
  // And the one at the bottom, with nothing on it.
  b.tube('brass',brass,[[0,1.32,.1],[0,1.5,.4],[0,1.56,.72],[0,1.47,.84],[0,1.38,.8],[0,1.39,.75]],t=>.026-.012*t,7)
 },
 salt(b){
  plinth(b,1.12,.74,0xdcc3a4);plate(b,.29,1.21)
  lathe(b,'marble',0xfff2dd,0,.74,0,[[1.16,0],[1.17,.05],[1.12,.08],[.0,.08]],44)
  lathe(b,'brass',gilt,0,.82,0,[[1.04,0],[1.04,.006],[1.0,.006],[1.0,0]],44);lathe(b,'brass',gilt,0,.82,0,[[.74,0],[.74,.006],[.72,.006],[.72,0]],44)
  for(let h=-6;h<=6;h++){const a=PI+Math.atan2(sin(h*PI/12)*.72,cos(h*PI/12));for(let k=0;k<4;k++){const m=b.at(0,.82,0,a+(k?k*.055:0));k?m.box('brass',bronze,0,0,.97,.012,.004,.06):m.box('brass',brass,0,0,.62,h%3?.018:.034,.007,h%3?.68:.86)}}
  const up=[[0,.82,.62],[0,.82,-.7],[0,2.05,-.7],[0,1.98,-.62]]
  slab(b,'brass',patina,up.map(([,y,z])=>[.03,y,z]),.06)
  b.tube('brass',gilt,[[0,.83,.64],[0,2.06,-.72]],.028,8);lathe(b,'brass',gilt,0,2.03,-.71,[[.0001,0],[.07,.05],[.09,.12],[.06,.19],[.0001,.22]],14)
  b.put('coil',.98,-.02,.98,.4,.9);b.put('gull',-.72,.82,.5,2.2,.95)
 },
 kiln(b){
  plinth(b,.66,.6,0xa8694f);plate(b,.26,.77)
  b.tube('plain',iron,[[0,.4,0],[0,4.6,0]],.03,7)
  let y=.6;const list=[['planter',3.1,0xc96f4a],['pot',1.35,0xb0563a],['jar',2.7,0xd8a45e],['stockpot',2.6,0x8f4a35],['amphora',.82,0xcf7a4e],null,['vase',1.75,0x6f9a93],['pot',.85,0xc7613f],['jug',2.1,0xe0b277],['planter',1.5,0x9c4b36],['jar',1.3,0x7fa3a0]]
  list.forEach((q,i)=>{
   if(!q){
    // The place that is being kept.
    lathe(b,'plain',iron,0,y,0,[[.0,0],[.24,0],[.25,.012],[.0,.012]],18);for(let k=0;k<4;k++){const a=k/4*tau+.4;b.tube('plain',iron,[[.22*sin(a),y,.22*cos(a)],[.22*sin(a),y+.46,.22*cos(a)]],.012,5)}
    lathe(b,'plain',iron,0,y+.45,0,[[.0,0],[.24,0],[.25,.012],[.0,.012]],18);y+=.462;return
   }
   const [n,s,c]=q;b.put(n,.035*sin(i*2.3),y,.035*cos(i*3.1),i*1.9,s,c);y+=high(n)*s-.015
  })
  b.put('flowers',0,y-.06,0,1,.9)
 },
 rook(b){
  plinth(b,.98,.6,0x8a8996);plate(b,.26,1.09)
  lathe(b,'stone',slate,0,.58,0,[[.92,0],[.95,.05],[.95,.17],[.88,.23],[.8,.27],[.83,.33],[.83,.42],[.7,.5],[.56,.75],[.49,1.1],[.47,1.6],[.5,1.85],[.6,1.98],[.66,2.02],[.66,2.12],[.6,2.17],[.7,2.27],[.74,2.33],[.74,2.62],[.56,2.62],[.56,2.45],[0,2.45]],40)
  for(let i=0;i<8;i++)b.at(0,3.18,0,i/8*tau).box('stone',0x61626d,0,0,.65,.32,.26,.2)
  for(let i=0;i<5;i++)b.put('crow',[.62,-.5,.1,-1.2,1.1][i],[3.44,3.44,3.03,-.02,.17][i],[.18,.42,-.1,.95,.86][i],[1.2,-.6,2.4,.5,-2][i],[1,1.05,.95,1,.9][i])
 },
 white(b){
  const W=0xfffaee,n=11,rise=.27,turn=.5
  lathe(b,'stone',lime,0,-.02,0,[[1.6,0],[1.6,.12],[1.55,.17],[0,.17]],40)
  lathe(b,'marble',W,0,.1,0,[[.17,0],[.17,3.6],[.22,3.66],[.22,3.74],[.12,3.8],[.17,3.94],[.12,4.07],[.0001,4.11]],20)
  const at=(r,a,y)=>[r*sin(a),y,r*cos(a)],edge=[]
  for(let i=0;i<n;i++){
   const a=.55+i*turn*.92,y=.15+(i+1)*rise,o=1.4
   slab(b,'marble',W,[at(.13,a+turn,y),at(.13,a,y),at(o,a,y),at(o,a+turn,y)],.1)
   b.face('marble',0xe9e2d2,at(.13,a,y-rise),at(o-.05,a+.03,y-rise),at(o-.05,a+.03,y-.1),at(.13,a,y-.1),.9);b.face('marble',0xe9e2d2,at(o-.05,a+.03,y-rise),at(.13,a,y-rise),at(.13,a,y-.1),at(o-.05,a+.03,y-.1),.9)
   for(const k of [.12,.62]){const u=a+turn*k,p=at(o-.08,u,y);lathe(b,'brass',gilt,...p,[[.022,0],[.03,.03],[.014,.09],[.012,.4],[.024,.46],[.012,.52],[.012,.86]],7);edge.push(at(o-.08,u,y+.86))}
  }
  edge.unshift(at(1.34,.3,1.1));b.tube('brass',gilt,edge,.026,8);plate(b,.19,1.5,.5,.1)
 },
 crown(b){
  plinth(b,.92,1.7,0xe7d9bb);plate(b,.95,.96,.7,.34)
  for(let i=0;i<8;i++){const m=b.at(0,0,0,i/8*tau+tau/16);m.tube('brass',gilt,Array.from({length:9},(_,k)=>{const t=(k/8-.5)*.66;return [t,.62-.12*cos(t/.66*PI),.93-.28*t*t]}),t=>.018+.022*sin(t*PI),6)}
  for(const f of sides){
   // A pair of boots, and very good ones.
   const m=b.at(f*.29,1.7,-.12,f*.24),c=0x94683a
   m.box('brass',dark,0,0,.17,.3,.06,.72);m.box('brass',dark,0,0,-.13,.27,.11,.2)
   m.tube('brass',c,[[0,.2,-.2],[0,.2,-.02],[0,.18,.2],[0,.155,.38],[0,.14,.5]],t=>.15+.02*sin(t*PI)-.055*t*t,14);dial(m,'brass',c,0,.14,.495,[[.095,0],[.086,.04],[.062,.072],[.03,.09],[0,.095]],14)
   m.tube('brass',c,[[0,.16,-.1],[0,.38,-.1],[0,.62,-.13],[0,.9,-.14],[0,1.2,-.12]],t=>.165-.03*sin(t*PI)+.045*t,16)
   lathe(m,'brass',brass,0,1.02,-.12,[[.205,0],[.245,.02],[.262,.2],[.25,.22],[.2,.21],[.18,.1]],20);lathe(m,'plain',soot,0,1.2,-.12,[[.2,0],[0,-.01]],18)
   for(let k=0;k<3;k++)m.tube('brass',dark,[[-.16,.27+k*.07,-.04],[0,.31+k*.075,.07-.01*k],[.16,.27+k*.07,-.04]],.012,5)
   dial(m,'brass',gilt,0,.33,.075,[[.045,0],[.045,.014],[0,.02]],10);m.tube('brass',gilt,[[-.02,.26,-.24],[0,.26,-.36],[0,.27,-.4]],.018,6)
  }
 },
 bell(b){
  for(const z of [-.62,.62])moulding(b,'oak',oak,[[-1.35,.12,z],[1.35,.12,z]],[0,0,1],scale(post,1.3));for(const x of [-.8,.8])moulding(b,'oak',honey,[[x,.34,-1.0],[x,.34,1.0]],[1,0,0],scale(post,1.15))
  const y=.46,r=1.22;bell(b,0,y,0,r,{stock:false,metal:patina})
  for(let k=0;k<3;k++){const a=k/3*PI;b.tube('brass',patina,Array.from({length:9},(_,i)=>{const t=i/8*PI,o=.24*cos(t);return [o*sin(a),y+1.28*r+.26*sin(t)*1.2,o*cos(a)]}),.045,8)}
  const line=[[1.0,.02],[.955,.11],[.87,.2],[.775,.36],[.72,.52],[.7,.6],[.68,.72]]
  // The Sunday it was rung.
  for(let k=1;k<line.length;k++){const pt=(j,w)=>{const [R,h]=line[j],a=.42+(j%2?.05:-.03)+w*(1-j/7)*.024;return [(R*r+.012)*sin(a),y+h*r,(R*r+.012)*cos(a)]};b.face('plain',0x14110d,pt(k-1,-1),pt(k-1,1),pt(k,1),pt(k,-1))}
  b.box('stone',granite,0,-.02,1.32,.72,.2,.26);b.box('brass',brass,0,.18,1.32,.6,.02,.2);for(let j=0;j<3;j++)for(let k=0;k<7;k++)b.box('plain',soot,-.23+k*.077,.2,1.27+j*.05,.05,.002,.018)
 },
 pine(b){
  const y=1.62,R=1.22,wob=i=>1+.022*sin(i/44*tau*3+1)+.014*sin(i/44*tau*7)
  for(const f of sides){moulding(b,'oak',oak,[[f*.98,-.02,-.02],[f*.98,1.0,-.02]],[1,0,0],scale(post,1.35),{up:[0,0,1]});moulding(b,'oak',oak,[[f*.98,.12,-.62],[f*.98,.12,.62]],[1,0,0],scale(post,1.25));for(const g of sides)moulding(b,'oak',oak,[[f*.98,.2,g*.56],[f*.98,.86,g*.06]],[1,0,0],scale(post,.8))}
  moulding(b,'oak',oak,[[-1.2,.52,-.02],[1.2,.52,-.02]],[0,0,1],scale(post,1.3))
  const ring=(m,c,r0,z0,r1,z1,N)=>band(b,m,44,(i,e)=>{const t=i/44*tau,r=(e?r1:r0)*wob(i);return [[r*sin(t),y+r*cos(t),e?z1:z0],N==='o'?[sin(t),cos(t),0]:[0,0,N],m==='oak'?r*2.4:i/44*7,m==='oak'?t*.05:e*.35,c,1]})
  ring('bark',0x8a6f58,R,-.17,R,.15,'o');ring('bark',0x9b8068,R,.15,R-.06,.17,1)
  const rings=30;for(let k=0;k<rings;k++){const a=(R-.06)*Math.pow(k/rings,.86),c=(R-.06)*Math.pow((k+1)/rings,.86);ring('oak',k%2?[0xd9b07a,0xe3bd88,0xcfa56c][k%3]:[0x9c6d3e,0xa97a48,0x8d5f35][k%3],a,.17,c,.17,1)}
  ring('oak',0xb98c58,0,-.17,R,-.17,-1)
  for(const [a,l] of [[2.2,.95],[4.4,.6],[5.6,.4]]){const s=sin(a),c=cos(a),w=.016;b.face('plain',0x2a1c10,[.03*s,y+.03*c,.173],[l*R*s+w*c,y+l*R*c-w*s,.173],[l*R*1.02*s,y+l*R*1.02*c,.173],[l*R*s-w*c,y+l*R*c+w*s,.173])}
  for(const [r,a] of [[.36,.7],[.62,.95],[.9,.55],[1.0,1.15],[1.17,.8]]){const x=r*sin(a),Y=y+r*cos(a);dial(b,'brass',gilt,x,Y,.17,[[.018,0],[.018,.03],[.028,.034],[.024,.046],[0,.05]],10);b.cord([[x,Y,.2],[x+.05,Y-.05,.21],[x+.1,Y-.07,.19]],.004);b.box('canvas',0xf3e6c6,x+.15,Y-.11,.182,.13,.075,.006)}
  plate(b,.62,.18,.6,.24)
 },
 tarn(b){
  plinth(b,.82,.98);plate(b,.42,.9)
  b.put('turtle',0,.97,0,.5,3.6,0xb7965e)
  for(const f of sides){b.tube('brass',gilt,Array.from({length:12},(_,k)=>{const a=k/11*2.6;return [f*sin(a)*.44,.52-cos(a)*.17+.03,.87+.02*sin(a*2)-.1*sin(a)*sin(a)]}),t=>.02*(1-t*.6),5)}
 },
 drift(b){
  lathe(b,'stone',granite,0,-.02,0,[[1.58,0],[1.58,.16],[1.52,.22],[0,.24]],36);plate(b,.0+.02,1.56,.5,.14)
  b=b.at(0,0,0,.62)
  const wood=(pts,r0,r1,k)=>b.tube('oak',[sea,0xa79f90,0xc6bfae,0x978d7d][k%4],pts,t=>(r0+(r1-r0)*t)*(1+.12*sin(t*9+k)),7),w=(p,k,s=.05)=>p.map((v,i)=>v+s*(hash(k,i+p[0]*9)-.5))
  let n=0
  // Four legs, a barrel of a body, a hump, and a face only the lake could love.
  for(const [x,z,X] of [[-.62,.2,-.55],[-.72,-.2,-.6],[.5,.2,.46],[.62,-.22,.5]]){for(let k=0;k<3;k++)wood([w([x+k*.03,.2,z],n,.05),w([x+(k-1)*.05,.62,z*1.05],n+1,.08),w([X,1.02,z*1.1],n+2,.06),w([X*.96,1.5,z*.9],n+3,.05)],.045,.075,n++);b.round('oak',0x8b8171,x+.03,.2,z,.075,.09,.07,9)}
  for(let k=0;k<26;k++){const a=k*2.4,r=.33*Math.sqrt((k+.5)/26)+.06,y=1.52+r*sin(a)*1.12,z=r*cos(a)*.86;wood([w([-.86,y*.55+.68,z*.55],k),w([-.45,y+.02,z*1.05],k+1),w([.15,y+.05,z*1.1],k+2),w([.62,y*.8+.42,z*.8],k+3)],.05,.075,n++)}
  for(let k=0;k<7;k++)wood([w([-.1,1.86,(k-3)*.045],k),w([.3,2.12-.02*k,(k-3)*.05],k),w([.72,1.95,(k-3)*.05],k)],.05,.06,n++)
  for(let k=0;k<9;k++){const a=k/9*tau;wood([w([.55,1.72+.2*sin(a),.17*cos(a)],k),w([.88,1.95+.14*sin(a),.12*cos(a)],k),w([1.12,2.12+.09*sin(a),.09*cos(a)],k)],.07,.05,n++)}
  for(let k=0;k<7;k++){const a=k/7*tau;wood([w([1.02,2.16+.1*sin(a),.09*cos(a)],k,.03),w([1.3,2.05+.08*sin(a),.075*cos(a)],k,.03),w([1.54,1.86+.07*sin(a),.07*cos(a)],k,.03)],.055,.06,n++)}
  wood([[1.08,2.02,0],[1.1,1.82,.02],[1.06,1.62,0]],.05,.02,1);b.put('stone1',1.2,2.2,.1,0,.12,0x222222);b.put('stone1',1.2,2.2,-.1,0,.12,0x222222)
  for(const f of sides){
   wood([[1.0,2.26,f*.08],[.96,2.4,f*.3],[.92,2.5,f*.58],[.9,2.72,f*.86],[.88,3.0,f*.98]],.06,.022,2);wood([[1.02,2.3,f*.12],[1.1,2.46,f*.17],[1.14,2.44,f*.32]],.025,.01,3)
   for(let k=0;k<6;k++){const t=k/5,z=.34+.6*t,y=2.44+.36*t*t+.03;wood([[.93,y,f*z],[.95+.1*sin(k*2),y+.2,f*(z+.03)],[.92+.14*sin(k*2+1),y+.38+.1*sin(k*3),f*(z+.09*cos(k*2))]],.035,.01,k)}
   wood([[1.06,2.28,f*.1],[1.0,2.36,f*.24]],.045,.02,0)
  }
  b.put('deadwood',-.5,.2,.75,.4,.6,0xd8d0c0);b.put('stone2',.95,.2,.8,1,.5)
 },
 powder(b){
  plinth(b,1.21,.86,slate)
  plate(b,.32,1.31,.82,.36)
  // A bent spike, copied from the one pulled out of the lintel.
  const spine=[[0,.84,0],[.08,1.57,.02],[.76,2.54,0],[.76,3.53,0]]
  b.tube('brass',bronze,spine,t=>.07+.15*Math.min(1,t*2),6)
  lathe(b,'brass',patina,.76,3.49,0,[[.22,0],[.54,.07],[.6,.13],[.56,.26],[0,.31]],8)
  for(const f of sides){
   const m=b.at(f*.52,.86,0,.32*f)
   m.box('oak',soot,0,0,0,.25,.11,1.21)
   for(const z of [-.44,.42])m.round('brass',gilt,0,.1,z,.046,.035,.06,7)
  }
 },
 ash(b){
  plinth(b,.86,.64,0x77706c);plate(b,.27,.96)
  b.put('anvil',.12,.63,0,.0,1.45);b.put('sword',-.02,2.98,0,0,1,null,0,PI)
  for(let k=0;k<5;k++){const a=k*1.3+.4;b.put('hammer',1.02*sin(a),.18,1.02*cos(a),a,[1,.9,1.1,.8,1][k],null,.42)}
 }
}
export function centrepiece(b,p,id){
 const m=b.at(0,0,0,(p.x>0?-1:1)*.95)
 if(id==='saint')plate(m,.27,1.5)
 else works[id](m)
}
