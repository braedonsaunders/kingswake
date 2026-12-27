import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,dock,rowboat,sign,lanternLine,campfire,bench,peeled,grey} from './backwoods.js'
import {lathe,hash,mix,norm,add} from './timbers.js'
import {makeFolk} from './folk.js'
import {has} from './props.js'
import {stage as S,seats,boats,lights as most} from '../shared/siteMusic.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt}=Math
const paper=[0xffb45e,0xff8a4a,0xffd58a,0xe9654a,0xf2b0a0]

// An instrument small enough to be held, strung along +Y.
export function fiddle(palette){
 const b=new Mason(),c=0x8a4a26,shape=[];for(let i=0;i<=28;i++){const t=i/28*PI,y=-.17*cos(t),w=.1*sqrt(max(0,sin(t)))*(1-.34*Math.exp(-((y-.01)**2)/.0022))*(y<0?1.08:.9);shape.push([w,y])}
 for(let i=0;i<28;i++){const [w,y]=shape[i],[v,z]=shape[i+1];b.face('oak',c,[-w,y,.022],[w,y,.022],[v,z,.022],[-v,z,.022]);b.face('oak',c,[w,y,-.022],[-w,y,-.022],[-v,z,-.022],[v,z,-.022]);for(const f of [-1,1]){const q=[[f*w,y,-.022],[f*w,y,.022],[f*v,z,.022],[f*v,z,-.022]];b.face('oak',0x6b371b,...(f>0?q.reverse():q))}}
 b.box('oak',0x2a1a12,0,.05,.028,.026,.3,.012);b.box('oak',0x6b371b,0,.17,.0,.024,.2,.02);b.round('oak',0x2a1a12,0,.36,.0,.022,.05,.02,10);b.box('oak',0xc9a06a,0,-.05,.034,.05,.012,.02)
 for(let i=0;i<4;i++)b.beam('brass',0xe8dcc0,[-.012+i*.008,-.13,.04],[-.009+i*.006,.36,.036],.0016,.0016)
 return b.finish(palette)
}
export function bowstick(palette){const b=new Mason();b.tube('oak',0x6b371b,[[0,0,.05],[0,.012,-.3],[0,0,-.66]],.0055,6);b.beam('canvas',0xeae0c8,[0,-.022,.03],[0,-.012,-.64],.009,.002);return b.finish(palette)}
export function drum(b,x,y,z,r,h,c=0x8f3a2b){
 lathe(b,'oak',c,x,y,z,[[r*.96,0],[r,h*.1],[r*1.04,h*.5],[r,h*.9],[r*.97,h]],26);for(const e of [.04,.92])lathe(b,'brass',brass,x,y+h*e,z,[[r*1.03,0],[r*1.05,h*.03],[r*1.03,h*.06]],26)
 lathe(b,'canvas',0xe9dfc6,x,y+h-.01,z,[[r*.98,0],[r*.5,.012],[.001,.014]],26)
 const n=16;b.cord(Array.from({length:n+1},(_,i)=>{const a=i*tau/n;return [x+r*1.055*sin(a),y+(i%2?h*.92:h*.08),z+r*1.055*cos(a)]}),.007,0xe6dcc0,4)
}
// One paper boat with a flame in it, for all of them.
function paperLights(){
 const g=new T.CylinderGeometry(.17,.12,.26,8,1,true),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({name:'Paper light',color:0xffffff,toneMapped:true}),most)
 m.name='Paper lights';m.frustumCulled=false;m.castShadow=false
 const c=new T.Color();for(let i=0;i<most;i++)m.setColorAt(i,c.setHex(paper[i%5]).multiplyScalar(2.1))
 return m
}

export function* music(kit){
 const {b,root,ground,palette,lights,g}=kit
 // --- the raft
 {
  const m=b.at(S.x,S.y,S.z)
  for(let k=-23;k<23;k++){const x=(k+.5)*.39,h=sqrt(max(0,S.r**2-x*x));if(h<.3)continue;m.box('oak',[0xa98a62,0x9b7c56,0xb39468,0x8f7250][(k+46)%4],x,-.06,0,.378,.06,h*2,.8)}
  const rim=Array.from({length:49},(_,i)=>{const a=i*tau/48;return [S.r*sin(a),-.16,S.r*cos(a)]});m.tube('oak',0x6f573d,rim,.15,9)
  for(let i=0;i<14;i++){const a=i*tau/14+.1;log(m,[S.r*.93*sin(a),-1.35,S.r*.93*cos(a)],[S.r*.93*sin(a),-.12,S.r*.93*cos(a)],.2,{tint:grey[i%4]});if(i%2)lathe(m,'oak',0x7a5a3c,S.r*.7*sin(a),-1.2,S.r*.7*cos(a),[[.34,0],[.42,.4],[.34,.8],[.001,.81]],14)}
  // A shell of bent ribs, with sailcloth laced between.
  const ribs=7,R=7.6,rib=(k,t,out=0)=>{const lean=-.1+k*.22,r=(R+out)*(1-k*.045),x=r*cos(t),h=(r*1.02)*sin(t);return [x,h*cos(lean),2.4+h*sin(lean)*1.0]}
  for(let k=0;k<ribs;k++){m.tube('oak',k?peeled[k%4]:0xc79a5e,Array.from({length:29},(_,i)=>rib(k,i/28*PI)),k?.09:.17,9)}
  for(let k=1;k<ribs-1;k++){const n=28,q=(i,e)=>{const t=i/n*PI,p=rib(k+e,t,-.05);return p};for(let i=1;i<n-1;i++){const col=[0xf0e3c4,0x9b3d2c,0xf0e3c4,0x2d5561,0xf0e3c4][k-1];const v=[q(i,0),q(i+1,0),q(i+1,1),q(i,1)];m.face('canvas',col,...v,.95);m.face('canvas',col,...v.reverse(),.8)}}
  // The sun and a loon in gold over the middle of it.
  for(let i=0;i<24;i++){const a=i*tau/24;m.beam('brass',gilt,[.62*cos(a),R*1.02+.75+.62*sin(a),1.62],[(i%2?.86:1.08)*cos(a),R*1.02+.75+(i%2?.86:1.08)*sin(a),1.62],.07,.03)}
  m.at(0,R*1.02+.75,1.62,0).round('brass',gilt,0,-.0,0,.0,.0);lathe(m.at(0,R*1.02+.75,1.62),'brass',gilt,0,0,0,[[.001,-.5],[.35,-.36],[.5,0],[.35,.36],[.001,.5]],20)
  for(let i=1;i<14;i++){const p=rib(0,i/14*PI,.0);m.cord([p,[p[0],p[1]-.32,p[2]-.12]],.006,0x6a5a45,4);const s=.2,c=paper[i%5];lathe(m,'fire',c,p[0],p[1]-.32-s*1.7,p[2]-.12,[[s*.35,0],[s*.8,s*.25],[s,s*.8],[s*.8,s*1.4],[s*.35,s*1.7]],12);m.effect('halo',p[0],p[1]-.5,p[2]-.12,2)}
  for(const f of [-1,1])for(const z of [-5.6,-2]){log(m,[f*(S.r-1.6)*(z<-3?.8:1),0,z],[f*(S.r-1.6)*(z<-3?.8:1),1.0,z],.05);m.lamp(f*(S.r-1.6)*(z<-3?.8:1),1.5,z,.9);}
  drum(m,2.9,.0,1.5,.62,.78);drum(m,4.1,.0,1.0,.42,.95,0x2d5561);drum(m,2.1,0,2.6,.36,.6,0xc28a3a)
  bench(m,-3.1,0,1.7,.25,1.4);bench(m,3.2,0,2.5,PI-.1,1.5);m.put('stool',-1.2,0,2.4,0);m.put('barrel',5.6,0,2.4,1);m.put('tankard',5.5,.93,2.4,1);m.put('tankard',5.8,.93,2.2,2);m.put('jug',-4.6,0,2.8,1);m.put('case',-5.2,0,1.6,.4)
  if(has('lute')&&false)m.put('lute',.6,.0,3,1)
  for(let i=0;i<5;i++)m.box('canvas',[0x7b2f25,0xc8a868,0x2f4a55,0xc8a868,0x7b2f25][i],0,.012,-1.6+i*.55,7,.012,.55)
  lights.push({x:0,y:4.2,z:S.z-1.5,power:46,colour:0xffa65a},{x:-5,y:3,z:S.z,power:22},{x:5,y:3,z:S.z,power:22})
 }
 yield
 const G=(x,z)=>ground(x,z)
 dock(b,[0,-2.2],[0,24],2.6,S.y,G,{posts:3,rail:1,seed:4});dock(b,[0,-6.2],[0,-1.8],2.6,1.35,G,{y1:S.y,seed:3});dock(b,[16,-3],[16,11.5],2.4,.6,G,{posts:2.8,seed:8});dock(b,[16,-7],[16,-3],2.4,1.3,G,{y1:.6,seed:9})
 for(let z=1;z<24;z+=5.5)for(const f of [-1,1])b.lamp(f*1.3,2.05,z,.6,{glow:2.2})
 lights.push({x:0,y:2.4,z:6,power:12},{x:0,y:2.4,z:17,power:12},{x:16,y:1.6,z:9,power:14,colour:0xffa65a})
 // Paper waiting to be lit, at the end of the small dock.
 b.at(15.2,.6,10.6,.2).box('oak',0x8a6a47,0,0,0,.7,.42,.9);for(let i=0;i<7;i++){const s=.14,x=15.02+(i%2)*.32,z=10.3+floor(i/2)*.2;lathe(b,'canvas',paper[i%5],x,1.03,z,[[s*.7,0],[s,s*1.6]],8)}b.put('candle',15.2,1.03,11,0,1)
 yield
 // --- the bank
 for(const s of seats)bench(b,s.x,G(s.x,s.z)-.02,s.z,s.a,3.5,{r:.18})
 for(const [i,f] of [-1,1].entries()){
  const x=f*19,z=-16.4,y=G(x,z),m=b.at(x,y,z,-f*.5+PI*0),dye=i?0x2d5561:0x9b3d2c
  for(const e of [-1,1])for(const d of [-1,1])log(m,[e*2.3,-.3,d*1.2],[e*2.3,d>0?2.35:2.9,d*1.2],.055,{tint:peeled[1]})
  for(let k=0;k<10;k++){const u=-2.6+k*.52,q=[[u,2.3,1.75],[u+.52,2.3,1.75],[u+.52,2.98,-1.35],[u,2.98,-1.35]],c=k%2?0xefe3c6:dye;m.face('canvas',c,...q);m.face('canvas',c,...q.slice().reverse(),.7);m.face('canvas',c,[u,2.04+.05*(k%2),1.78],[u+.52,2.04+.05*(k%2),1.78],q[1],q[0]);m.face('canvas',c,[u+.52,2.04,1.77],[u,2.04,1.77],q[0],q[1],.7)}
  m.box('oak',0x8a6a47,0,.0,.75,4.4,.98,.5);for(let k=0;k<9;k++)m.box('oak',peeled[k%4],-2+k*.5,.05,1.01,.47,.9,.03);m.box('oak',0xb08a5c,0,.98,.75,4.6,.06,.72)
  if(!i){for(let k=0;k<3;k++){m.put('barrel',-1.5+k*1.2,0,-.75,k,1);m.put('keg',-1.4+k*1.2,.93,-.75,PI/2,1)}for(let k=0;k<8;k++)m.put('tankard',-1.9+k*.5,1.04,.7+.12*(k%2),k);m.put('jug',1.9,1.04,.6,1)}
  else{for(let k=0;k<4;k++)m.put(['loaf','cheese','pie','ham'][k],-1.6+k*.95,1.04,.72,k,1);m.put('apples',1.95,1.04,.7,1,.7);m.put('sack',-1.6,0,-.7,1,.9);m.put('crate',0,0,-.8,.2);m.put('fishbasket',1.4,0,-.7,1)}
  m.lamp(-1.5,2.35,1.2,.8);m.lamp(1.5,2.35,1.2,.8);lights.push({x:x-f*.6,y:y+2.2,z:z+1.4,power:16})
 }
 const post=(x,z,h=4.2)=>{const y=G(x,z);log(b,[x,y-.6,z],[x,y+h,z],.1,{tint:peeled[3]});return [x,y+h-.06,z]}
 const P=[post(-24,-12),post(-13,-27),post(0,-31),post(13,-27),post(24,-12),post(6,-6,3.6),post(-6,-6,3.6)]
 for(let i=0;i<4;i++)lanternLine(b,P[i],P[i+1],7,{sag:.8,colours:paper,glow:1.8});for(const i of [0,1,2])lanternLine(b,P[6],P[i],8,{sag:1,colours:paper,glow:1.8});for(const i of [2,3,4])lanternLine(b,P[5],P[i],8,{sag:1,colours:paper,glow:1.8})
 // Out to the stage, over people's heads and then over the water.
 for(const f of [-1,1])lanternLine(b,P[f>0?5:6],[f*7.4,S.y+4.4,S.z+1.2],13,{sag:1.7,colours:paper,glow:1.8})
 lights.push({x:0,y:4,z:-12,power:20,colour:0xffab62},{x:-12,y:4,z:-14,power:16},{x:12,y:4,z:-14,power:16})
 campfire(b,0,G(0,-18.5),-18.5,1.25,{smoke:.3});lights.push({x:0,y:G(0,-18.5)+1.3,z:-18.5,power:26,colour:0xff8f3c})
 yield
 // --- boats that came to listen
 const out=boats.map(([x,z,a,i])=>{
  const o=rowboat(kit,x,z,a,{L:4.6+.5*(i%3),B:1.55+.1*(i%2),paint:[0x2f6d5e,0x8a3a2a,0x27536f,0xb58a34,0xe6dcc6][i%5],trim:i%2?0xe9dcc0:0x5b3a26,oars:i%3>0,load:m=>{
   log(m,[.0,.2,-1.5],[.0,1.65,-1.75],.022,{tint:peeled[1]});m.lamp(0,1.72,-1.78,.7,{glow:2.6});m.put(['basket','jug','sack','keg'][i%4],.15,.1,1.3,i,.7);if(i%2)for(let k=0;k<3;k++)m.box('canvas',[0x7b2f25,0xc8a868,0x2f4a55][(k+i)%3],0,.105,-.5+k*.42,.9,.05,.42)}})
  b.cord([[x-1.9*sin(a)*1.1,.5,z-1.9*cos(a)*1.1],[x-3.2*sin(a),-1.2,z-3.2*cos(a)],[x-4*sin(a),-3,z-4*cos(a)]],.012,0xb9a983,5)
  return o
 })
 const lanterns=paperLights();root.add(lanterns)
 // The shine round each of them, all in one draw.
 const shine=new T.BufferGeometry();shine.setAttribute('position',new T.BufferAttribute(new Float32Array(most*3),3));shine.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:most},(_,i)=>new T.Color(paper[i%5]).toArray()).flat(),3))
 const shining=new T.ShaderMaterial({name:'Paper shine',transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,uniforms:{power:{value:0}},
  vertexShader:'uniform float power;varying vec3 vC;void main(){vC=color*power;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(1900./-v.z,5.,150.);}',
  fragmentShader:`varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;gl_FragColor=vec4(vC*(.05/(d+.05)-.0476)*.9,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const glow=new T.Points(shine,shining);glow.frustumCulled=false;glow.renderOrder=6;root.add(glow)
 yield
 // --- the band, the bank, and whoever is still upright
 const lute=has('lute')?[[1,'lute',.05,-.12,-.06,PI*.5,.2,1.2,1]]:[]
 const fid=()=>[[1,fiddle(palette),.02,-.14,.02,PI,-.5,.3,1],[-1,bowstick(palette),0,-.06,-.02,0,0,0,1]]
 const N=(g,n)=>n>.28,D=(g,n)=>n<=.28
 const face=(x,z)=>Math.atan2(S.x-x,S.z-z)
 const crowd=[],kinds=['sailor','goodwife','merchant','docker','maid','crone','elder','deckhand','clerk','rover','smith','cook','archer','lord'],dyes=[0x7a3f2c,0x2f5d6b,0x4d6b3a,0x5a3a5e,0xa57a2f,0x8a3a2a,null]
 for(const [i,s] of seats.entries())for(const e of [-1,0,1]){if(hash(i*3+e,2)<.45)continue;const x=s.x+cos(s.a)*e*1.05,z=s.z-sin(s.a)*e*1.05;crowd.push({id:'sit'+crowd.length,x,z,y:G(x,z)-.06,a:face(x,z),as:kinds[(i*5+e+3)%14],dye:dyes[(i+e+2)%7]||undefined,pose:hash(i,e+4)<.42?'clap':'sit',sits:.5,when:N,far:70});if(hash(i,e+4)<.42)Object.assign(crowd.at(-1),{y:G(x,z)-.02,x:x-sin(s.a)*.55*-1,z:z+cos(s.a)*.55*1})}
 for(let i=0;i<7;i++){const a=i*tau/7,x=3.6*sin(a),z=-11.6+2.5*cos(a);crowd.push({id:'step'+i,x,z,y:G(x,z),a:a+PI/2,as:kinds[(i*3+1)%14],dye:dyes[(i*2)%7]||undefined,pose:'dance',when:N,far:80,ring:[0,-11.6,a]})}
 const folk=makeFolk(kit,[
  {id:'leader',x:-1.9,z:S.z-3.4,y:S.y,a:PI,as:'rover',dye:0x9b3d2c,pose:'lute',holds:lute,when:N,far:160},{id:'leader',x:-1.9,z:S.z-3.4,y:S.y,a:PI,as:'rover',dye:0x9b3d2c,when:D},
  {id:'fid',x:1.6,z:S.z-2.6,y:S.y,a:PI-.2,as:'maid',dye:0x2f5d6b,pose:'fiddle',holds:fid(),when:N,far:160},
  {id:'fid2',x:-4.2,z:S.z-.6,y:S.y,a:PI+.35,as:'elder',pose:'fiddle',holds:fid(),when:N,far:160},
  {id:'sing',x:0,z:S.z-4.3,y:S.y,a:PI,as:'goodwife',dye:0xa57a2f,pose:'sing',when:N,far:160},
  {id:'drums',x:3.2,z:S.z+2.45,y:S.y,a:PI,as:'smith',pose:'drum',sits:.5,when:N,far:160},
  {id:'low',x:-3.1,z:S.z+1.65,y:S.y,a:PI+.25,as:'merchant',pose:'lute',sits:.5,holds:lute,when:N,far:160},
  {id:'brewer',x:-19.3,z:-17.1,y:G(-19,-17),a:.5,as:'cook',dye:0x4d6b3a},{id:'baker',x:19.3,z:-17.1,y:G(19,-17),a:-.5,as:'crone'},
  {id:'dancer',x:3.6,z:-8.2,y:G(3.6,-8.2),a:PI*.9,as:'docker',dye:0xa57a2f,when:N},{id:'sleeper',x:seats[1].x,z:seats[1].z,y:G(seats[1].x,seats[1].z)-.06,a:PI,as:'docker',dye:0xa57a2f,pose:'sit',when:D},
  ...crowd,
  ...boats.slice(0,6).map(([x,z,a,i])=>({id:'afloat'+i,x:x+.25*sin(a),z:z+.25*cos(a),y:-.22,a:face(x,z),as:kinds[(i*4+2)%14],dye:dyes[i%6]||undefined,pose:'sit',when:N,far:90}))
 ])
 const p=new T.Object3D(),drift=(i,t)=>{
  // Each goes out from the dock and round with the eddy of the bay.
  const s=2.4*i**.58,a=i*2.39996+t*.0042*(1+.4*hash(i,3)),r=11+s*3.1
  return [16+(r*sin(a)*.95)*(.35+.65*Math.min(1,i/9))+(i<9?0:-8)*Math.min(1,(i-9)/30||0),18+r*.62*cos(a)+s*1.1]
 }
 return {
  update(o){
   folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})
   if(o.night>.28)for(const q of folk.all)if(q.o.ring&&q.group.visible){const [cx,cz,a]=q.o.ring,k=a+o.t*.5;q.group.position.x=cx+2.7*sin(k);q.group.position.z=cz+2.7*cos(k);q.group.position.y=G(q.group.position.x,q.group.position.z);q.group.rotation.y=k-PI/2+PI}
   if(o.d<500)for(const f of out)f.bob(o.t)
   const n=min(most,44+o.read('lantern'));let j=0
   lanterns.visible=o.night>.12
   if(lanterns.visible&&o.d<900){for(let i=0;i<n;i++){const [x,z]=drift(i+1,o.t);if(ground(x,z)>-.25){continue}p.position.set(x,.14+.03*sin(o.t*1.4+i),z);p.rotation.set(.05*sin(o.t+i),i,.05*cos(o.t*.8+i));p.scale.setScalar(1+.25*hash(i,6));p.updateMatrix();lanterns.setMatrixAt(j,p.matrix);shine.attributes.position.setXYZ(j,x,.3,z);j++}
    lanterns.count=j;lanterns.instanceMatrix.needsUpdate=true;shine.setDrawRange(0,j);shine.attributes.position.needsUpdate=true}
   glow.visible=lanterns.visible;shining.uniforms.power.value=o.night
  },
  dispose(){folk.dispose();lanterns.material.dispose();shining.dispose();lanterns.dispose()}
 }
}
