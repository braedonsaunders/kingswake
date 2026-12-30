import {rainbow} from './webgpu/placesEffects.js'
import {lightData} from './webgpu/lightField.js'
import {weatherAt,bowPower} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import * as T from 'three'
import {tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,shingles,dock,rowboat,campfire,bench,falls,pool,mist,flow,peeled,grey,fireflies,hollow} from './backwoods.js'
import {lathe,hash,mix,norm} from './timbers.js'
import {spot,plate,curve} from './masonry.js'
import {plant,creeper} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {sitePeople} from '../shared/sitePeople.js'
import {single,has} from './props.js'
import {glowball} from './beacons.js'
import {spine,trail,fort} from '../shared/sitesIsles.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt,hypot,exp}=Math
const open=(g,k)=>!!g.w?.province?.sites?.open?.[k]

// --- La Vase
function pales(b,G,[x0,z0],[x1,z1],seed,{h=3.4,gone=.16}={}){
 const L=hypot(x1-x0,z1-z0),n=round(L/.31),ax=(x1-x0)/L,az=(z1-z0)/L
 for(let i=0;i<=n;i++){
  const k=hash(i,seed),soft=hash(floor(i/7),seed+3);if(k<gone||soft<.14)continue
  const x=x0+ax*L*i/n,z=z0+az*L*i/n,y=G(x,z),broke=k<gone+.14||soft<.3,H=broke?h*(.3+.45*hash(i,seed+1)):h*(.92+.12*hash(i,seed+2)),lean=(hash(i,seed+4)-.5)*.2+(soft>.86?.5:0),r=.13+.035*hash(i,seed+5),top=[x-az*lean*H*.5+ax*.06*(k-.5),y+H,z+ax*lean*H*.5]
  log(b,[x,y-.4,z],top,r,{tint:grey[i%4],sides:7,end:broke?0xb99b74:0x8c8376});if(!broke){const q=mix([x,y,z],top,1.09);b.tube('oak',grey[(i+1)%4],[top,q],t=>r*(1-t)+.012,7)}
 }
 // The rail they were pinned to.
 for(let i=0;i<3;i++){if(hash(i,seed+9)<.3)continue;const p=mix([x0,0,z0],[x1,0,z1],i/3+.01),q=mix([x0,0,z0],[x1,0,z1],(i+1)/3-.01),s=.22;log(b,[p[0]+az*s,G(p[0],p[2])+2.3,p[2]-ax*s],[q[0]+az*s,G(q[0],q[2])+2.2-.3*hash(i,seed),q[2]-ax*s],.09,{tint:grey[i]})}
}
export function* lavase(kit){
 const {b,ground:G,lights,part,palette}=kit,{w,d}=fort,W=w/2,D=d/2
 dock(b,[0,35],[0,43],2.6,1.0,G,{cribs:5,seed:2});rowboat(kit,2.5,40,.05,{paint:0x5a6a62,trim:0xb9b19c,oars:true})
 // Logs laid side by side over the mud.
 for(let i=0;i<54;i++){const z=15.4+i*.37,y=max(.9,(G(-1,z)+G(1,z))/2+.05);log(b,[-1.25-.2*hash(i,1),y,z],[1.25+.2*hash(i,2),y-.03+.06*hash(i,3),z+.08*(hash(i,4)-.5)],.17,{tint:grey[i%4],sides:7})}
 yield
 pales(b,G,[-W,-D],[W,-D],1);pales(b,G,[-W,-D],[-W,7],2,{gone:.12});pales(b,G,[W,-D],[W,D],3);yield;pales(b,G,[-W,D],[-2.6,D],4,{gone:.1});pales(b,G,[2.2,D],[W-3.6,D],5,{gone:.1})
 // The gate: two great posts, a beam, and one leaf that still hangs.
 for(const f of [-1,1])log(b,[f*2.1,1.4,D],[f*2.1,6.1,D],.24,{tint:grey[1]});log(b,[-2.9,5.6,D+.1],[2.8,5.75,D-.05],.2,{tint:grey[2]});{const m=b.at(-1.85,2.1,D,.95);for(let i=0;i<6;i++)m.box('oak',grey[(i*3)%4],.17+i*.29,.05*hash(i,1),0,.28,2.9+.2*hash(i,2),.07);for(const y of [.5,2.3])m.box('oak',0x7b6a55,.86,y,.06,1.7,.16,.06);m.beam('oak',0x7b6a55,[.1,.6,.07],[1.65,2.3,.07],.14,.06);for(const y of [.55,2.35])m.box('plain',iron,.3,y,.1,.7,.07,.02)}
 yield
 // --- the blockhouse, three walls and most of a roof
 {
  const m=b.at(9.6,2,-6.6),A=3.7,row=.3
  const course=(p,q,y,r=.15,k=0)=>log(m,[p[0],y,p[1]],[q[0],y,q[1]],r,{tint:grey[(k*5+round(y*7))%4],sides:7})
  for(let j=0;j<22;j++){
   const y=.15+j*row,up=j>=11,E=up?A+.4:A,ragged=(k)=>j>13+5*hash(j,k)
   course([-E,-E],[E,-E],y,.15,1);course([E,-E],[E,E],y+.12,.15,2)
   if(!ragged(5))course([-E,-E],[-E,up?-E+2+3*hash(j,3):-.4],y+.12,.15,3)
   if(up?j<15:j<9){course([up?.4:1.4,E],[E,E],y,.15,4)}else if(j===10)course([-E,E],[E,E],y,.17,4)
  }
  for(const [x,z] of [[-A,A],[-A,-.3]])log(m,[x,-.4,z],[x,3.5,z],.2,{tint:grey[0]})
  for(let i=0;i<15;i++){const x=-A-.3+(i+.5)*(2*A+.6)/15;if(hash(i,7)<.16)continue;m.box('oak',grey[(i*3)%4],x,3.36,0,.5,.07,2*A+.6,.8)}
  for(let i=0;i<20;i++)m.box('oak',grey[(i*7)%4],-A+(i+.5)*2*A/20,.12,0,.36,.06,2*A-.2,.7)
  for(const [x,z,a] of [[A,-1.6,PI/2],[A,1.6,PI/2],[-1.6,-A,PI],[1.6,-A,PI]])for(const y of [1.5,4.9]){const q=m.at(x*(y>3?1.108:1),y,z*(y>3?1.108:1),a);q.box('plain',0x0c0a08,0,0,.02,.56,.2,.3)}
  // Half a roof on bare rafters.
  const E=A+.75,ey=6.75,ry=9.6;for(let i=0;i<7;i++){const x=-E+i*2*E/6;if(i<2)log(m,[x,ey,-E],[x*.98,ry-.4-1.4*(1-i),-.6-.9*(1-i)],.09,{tint:grey[2]});else for(const f of [-1,1])if(f<0||i>3)log(m,[x,ey,f*E],[x,ry,0],.09,{tint:grey[i%4]})}
  log(m,[-1.4,ry,0],[E,ry,0],.12,{tint:grey[1]});shingles(m,[E,ey+.1,-E-.1],[-1.6,ey+.1,-E-.1],[E,ry+.1,0],[-1.2,ry+.1,0],{seed:3,colours:[0x7b7468,0x8c8376,0x6b645a]});shingles(m,[1.1,ey+.1,E+.1],[E,ey+.1,E+.1],[1.5,ry+.1,0],[E,ry+.1,0],{seed:7,colours:[0x7b7468,0x8c8376,0x6b645a]})
  // What came down lies where it fell.
  for(let i=0;i<13;i++){const x=-A-1.8+3*hash(i,1),z=2.4*hash(i,2)+2.4;log(m,[x,.1+.2*hash(i,3),z],[x+2.4*(hash(i,4)-.2),.15+.7*hash(i,5),z+2.6*(hash(i,6)-.4)],.13,{tint:grey[i%4]})}
  m.put('barrel',2.7,.18,2.6,1);m.put('crate',2.4,.18,-2.6,.4);m.put('barrel',1.7,.18,-2.9,.4,.95)
 }
 yield
 // --- hearths, a well, a flagstaff
 {
  const m=b.at(-9.4,2,-9.2);for(let j=0;j<17;j++)for(let i=0;i<(j<6?5:3);i++){const k=j<6?1:.62-.012*j,y=.2+j*.38,x=(i-(j<6?2:1))*.52*k;if(j<4&&abs(x)<.5){if(i===2)boulder(m,0,y,-.6,.8,.5,.5,{seed:j,fine:1,moss:.1,tint:0x6b655c});continue}boulder(m,x,y,.1*sin(i*3+j),.68*k+.14,.46,1.2*k+.2,{seed:i*5+j,fine:2,a:i+j,moss:.35,tint:0x9c968a,unit:2})}
  boulder(m,0,1.75,.45,2.2,.36,.6,{seed:9,fine:2,moss:.3,tint:0x9c968a})
  for(const [p,q] of [[[-4.6,-3],[5.4,-3]],[[-4.6,-3],[-4.6,5]],[[5.4,-3],[5.4,2]],[[-4.6,5],[.6,5]]])for(let j=0;j<4;j++){if(hash(j,p[0])<.2*j)continue;log(m,[p[0]-.3,.2+j*.28,p[1]],[q[0]+.2*(1-j),.2+j*.28,q[1]-.7*j*hash(j,3)],.15,{tint:grey[(j+round(p[1]+9))%4]})}
  for(let i=0;i<24;i++)plant(m,[3,9,4][i%3],-3.8+8.6*hash(i,1),.05,-2.4+6.4*hash(i,2),.5+.3*hash(i,3),.6,i)
 }
 {const m=b.at(6,2,7);for(let k=0;k<5;k++)for(let i=0;i<11;i++){const a=(i+k*.5)*tau/11;boulder(m,1.0*sin(a),.12+k*.2,1.0*cos(a),.58,.28,.4,{seed:i+k*11,fine:1,a,moss:.3,tint:0x9c968a,unit:2})}m.round('plain',0x0e0c0a,0,.3,0,.86,.02,.86,18);for(const f of [-1,1])log(m,[f*1.15,0,0],[f*1.0,2.6,0],.08,{tint:grey[1]});log(m,[-1.3,2.45,0],[1.3,2.45,0],.09,{tint:grey[2]});m.cord([[.1,2.4,0],[.12,1.36,.02]],.014,0xcabfa6,5);m.put('bucket',.12,1.0,.02,.4)}
 log(b,[0,1.4,-.2],[.2,11,-.2],.13,{tint:grey[2],top:.06});b.at(.2,11,-.2).round('brass',gilt,0,0,0,.1,.12,.03,10)
 const rag=part(m=>{const q=(u,v)=>[u*2.1,-v*1.25-.12*u*u,.0];for(let i=0;i<7;i++)for(let j=0;j<4;j++){if(i>4&&hash(i,j+4)<.42)continue;const c=[0x8b99a4,0x9a5248,0x8b99a4,0xb9b19c][j],p=[q(i/7,j/4),q((i+1)/7,j/4),q((i+1)/7,(j+1)/4),q(i/7,(j+1)/4)];m.face('flag',c,p[3],p[2],p[1],p[0],1,[i/7,0,(i+1)/7,0,(i+1)/7,.1,i/7,.1])}},.26,10.7,-.2,.5);rag.userData.moves=true
 {const m=b.at(-1,2.02,-7.1);m.put('trestle',0,0,0,0,1);m.put('stool',.1,0,-1.1,1);m.put('candlestick',-.7,.76,-.1,0,1.1);m.box('canvas',0xcfc09a,.1,.765,0,.95,.006,.6);for(let i=0;i<5;i++)m.round('brass',brass,-.2+i*.16,.77,.2*sin(i*2),.012,.05,.004,6);m.put('compass',.62,.77,.16,.7,1)}
 {const m=b.at(3.2,2,13.9,PI);for(const f of [-1,1])log(m,[f*.6,-.3,0],[f*.6,2.1,0],.07,{tint:grey[1]});for(let i=0;i<5;i++)m.box('oak',grey[i%4],0,.85+i*.23,.02,1.3,.22,.05);m.box('canvas',0xd9cda8,0,1.02,.055,.86,.84,.008);for(let i=0;i<9;i++)m.box('plain',0x3a2f26,-.04+.03*hash(i,2),1.72-i*.075,.062,.6-.24*hash(i,1),.014,.003)}
 // Cold fire, blue.
 {const m=b.at(-7.4,2.05,4.6);for(let i=0;i<9;i++){const a=i*tau/9;boulder(m,.7*sin(a),.06,.7*cos(a),.36,.26,.3,{seed:i,fine:1,moss:.1})}for(let i=0;i<4;i++){const a=i*1.6;log(m,[-.5*sin(a),.1,-.5*cos(a)],[.5*sin(a),.2,.5*cos(a)],.06,{tint:0x2f2a26})}log(m,[-1.9,.2,1.2],[-.3,.2,1.9],.2,{tint:grey[1]});log(m,[.5,.2,-1.5],[1.9,.2,-.6],.2,{tint:grey[3]});m.box('canvas',0xe9e2cc,.95,.0,.8,.5,.02,.4);for(let i=0;i<7;i++)m.at(.8+.05*i,.03+.002*i,.75+.03*sin(i*3),i*.7).box('canvas',i%2?0xf0ead8:0x9a5248,0,0,0,.07,.003,.11)}
 const cold=[0,1,2].map(i=>{const o=glowball(0x5fb8ff,[5,3.2,2][i]);o.position.set(-7.4,2.5+i*.36,4.6);kit.root.add(o);return o}),wick=glowball(0x7fc8ff,2.4);wick.position.set(-1.7,3.06,-7.2);kit.root.add(wick)
 lights.push({x:-7.4,y:3.1,z:4.6,power:46,colour:0x4fa8ff,on:g=>(g.day??1)<.5},{x:-1.6,y:3.5,z:-6.6,power:30,colour:0x6fc0ff,on:g=>(g.day??1)<.5})
 yield
 for(let i=0;i<46;i++){const a=i*2.4,r=8+30*hash(i,1),x=r*sin(a),z=r*cos(a);if(abs(x)<3&&z>0||abs(x)>40)continue;const y=G(x,z);if(y<.2)continue;reeds(b,x,y,z,9,i)}
 const haze=mist(kit,[[-6,2.1,2,7,1.7],[6,2.1,-2,7,1.6],[0,2.1,10,7,1.5],[-10,2.1,-6,6,1.6],[2,1.2,24,7,1.6]],{tint:0xbfdcff,power:.1})
 const held=(g,n)=>n>.3&&!open(g,'lavase.relieved'),late=(g,n)=>n>.3
 const folk=makeFolk(kit,[{id:'sentry',x:1.6,z:D+.9,y:2.05,a:0,as:'guard',ghost:true,when:held},{id:'captain',x:-1,z:-6,y:2.05,a:0,as:'lord',ghost:true,when:held},
  {id:'c1',x:-8.5,z:6.1,y:1.98,a:2.6,as:'docker',ghost:true,pose:'sit',when:late},{id:'c2',x:-6.2,z:3.6,y:1.98,a:-.9,as:'sailor',ghost:true,pose:'sit',when:late},
  {id:'g1',x:9,z:-4.6,y:5.45,a:0,as:'guard',ghost:true,when:held},{id:'g2',x:-13,z:11.4,y:2.05,a:-.8,as:'guard',ghost:true,when:held},{id:'g3',x:12.6,z:9.6,y:2.05,a:.4,as:'merchant',ghost:true,pose:'lean',when:held}])
 return {update(o){folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night});haze.day(1-.8*o.night);const k=o.night*(.8+.2*sin(o.t*7)+.1*sin(o.t*17));cold.forEach((m,i)=>{m.material.uniforms.power.value=k*[.8,.7,.8][i];m.position.x=-7.4+.05*sin(o.t*5+i*2)});wick.material.uniforms.power.value=o.night*(open(o.g,'lavase.relieved')?0:.8)},dispose(){folk.dispose();for(const m of [...cold,wick])m.material.dispose()}}
}
// Rushes, some with brown heads.
export function reeds(b,x,y,z,n,seed){
 for(let i=0;i<n;i++){const a=hash(i,seed)*tau,r=.7*hash(i,seed+1),h=1+1.1*hash(i,seed+2),p=[x+r*sin(a),y-.1,z+r*cos(a)],lean=.22*(hash(i,seed+3)-.5),q=[p[0]+lean*h,y+h,p[2]+lean*.6*h];b.tube('plain',[0x6f7a3a,0x8a8a48,0x5a6a34][i%3],[p,mix(p,q,.55),q],t=>.013*(1-t*.8),3);if(i%3===0)b.tube('plain',0x4a2e1c,[mix(p,q,.82),mix(p,q,.94)],.026,5);else b.face('plain',[0x7f8a42,0x67743a][i%2],p,[p[0]+.03,p[1],p[2]],[q[0]+.25*sin(a),q[1]*.96,q[2]+.25*cos(a)])}
}

// --- the fish
export function* sturgeon(kit){
 const {b,ground:G,lights,root}=kit,bone=[0xe6dcc4,0xdcd0b4,0xefe7d2,0xd2c5a8],B=(i)=>bone[((i%4)+4)%4]
 const at=x=>{const s=spine(x);return [x,s.y,s.z]}
 // One bone after another from the tail to the neck.
 let i=0;for(let x=-21;x<15.2;x+=.82,i++){
  const p=at(x),q=at(x+.66),k=min(1,(x+25)/16)*(x>11?.92:1),r=.2+.3*k
  b.tube('lime',B(i),[p,mix(p,q,.5),q],t=>r*(1+.24*abs(2*t-1)**2),10);b.tube('lime',0x9c8e74,[q,at(x+.82)],r*.72,8)
  const m=mix(p,q,.5),H=.5+1.0*k;b.tube('lime',B(i+1),[[m[0],m[1]+r*.6,m[2]],[m[0]-.16,m[1]+r+H*.6,m[2]+.03],[m[0]-.42,m[1]+r+H,m[2]]],t=>.15*k*(1-t*.7)+.03,6)
  for(const f of [-1,1])b.tube('lime',B(i),[[m[0],m[1],m[2]+f*r*.7],[m[0]-.2,m[1]-.12,m[2]+f*(r+.55*k)]],t=>.13*k*(1-t*.6),6)
 }
 yield
 for(let k=0,x=-9.4;x<11.4;x+=1.62,k++)for(const f of [-1,1]){
  if(k===3&&f>0||k===9&&f<0)continue
  const s=at(x),u=(x-2)/13,R=4.3*sqrt(max(.1,1-u*u))*(.96+.08*hash(k,f)),drop=s[1]-G(x-1,s[2]+f*R)+.35,broke=hash(k,f+4)<.16
  const pts=[];for(let j=0;j<=(broke?6:10);j++){const t=j/10,a=t*2.05;pts.push([x-1.7*t*t,s[1]+.12*sin(a*1.4)-drop*(1-cos(a*.86))/(1-cos(2.05*.86)),s[2]+f*R*sin(a)*(1+.05*sin(k*2+t*4))])}
  b.tube('lime',B(k+(f>0?1:0)),pts,t=>.2*(1-t*.55)*(broke&&t>.9?.6:1),8)
 }
 yield
 // The armour down its back, and more of it lying in the sand.
 const star=(m,s,c)=>{const n=8,P=[];for(let j=0;j<n;j++){const a=j*tau/n,r=s*(j%2?.62:1)*(j===0||j===4?1.25:1);P.push([r*cos(a),0,r*sin(a)*.8])}for(let j=0;j<n;j++){const p=P[j],q=P[(j+1)%n];m.face('lime',c,q,p,[-.12*s,s*.42,0],undefined,.8);m.face('lime',0x9c8e74,p,q,[0,-.06,0],undefined,.6)}}
 for(let k=0,x=-17;x<14;x+=2.05,k++){const s=at(x);star(b.at(s[0]-.2,s[1]+1.35*min(1,(x+25)/16)+.35,s[2]),.85*min(1,(x+25)/15),B(k))}
 for(let k=0;k<26;k++){const x=-18+36*hash(k,1),z=-9+15*hash(k,2);if(hypot(x-6,z-5)<2.6)continue;star(b.at(x,G(x,z)+.02,z,k*1.3),.34+.4*hash(k,3),B(k))}
 // The tail stands up on its own long upper lobe.
 for(let k=0;k<15;k++){const t=k/14,s=at(-21+2.4*t),L=6.2*(1-t)**.8+1.2;b.tube('lime',B(k),[s,[s[0]-L*.5,s[1]+L*.52*(1-t*.55),s[2]+.12*sin(k)],[s[0]-L*.94,s[1]+L*.82*(1-t*.9),s[2]+.28*sin(k*2)]],q=>.1*(1-q*.75),5)}
 for(let k=0;k<9;k++){const t=k/8,s=at(-20.4+2.6*t);b.tube('lime',B(k),[s,[s[0]-1.3+t*.9,(s[1]+1.5)/2,s[2]+.5],[s[0]-2.6+2.2*t,1.52,s[2]+.9]],q=>.075*(1-q*.6),5)}
 for(const f of [-1,1])for(let k=0;k<11;k++){const t=k/10,z=at(11)[2]+f*2.7;b.tube('lime',B(k),[[11.6-t*.9,1.9,z],[10.2-t*3.4,1.78,z+f*(2.9-t*1.4)],[8.6-t*4.6,1.5,z+f*(5-t*2.6)]],q=>.075*(1-q*.6),5)}
 yield
 {// The skull, bigger than a boat.
  if(has('fishskull')){const o=single('fishskull');o.scale.setScalar(7.4);o.rotation.set(0,PI/2,0);o.position.set(17.6,1.15,-3.4);o.traverse(m=>{m.castShadow=m.receiveShadow=true});root.add(o)}
  for(const f of [-1,1])for(let k=0;k<4;k++)b.tube('lime',B(k),[[14.4,3.4-k*.34,-3.2+f*.6],[14.0-k*.2,2.7-k*.3,-3.2+f*(1.7+.1*k)],[13.2-k*.3,1.7,-3.2+f*(1.5)]],t=>.13*(1-t*.5),6)
 }
 // Rollo and his boat.
 {const m=b.at(10.6,G(10.6,7.8),7.8,1.2),boat=rowboat(kit,10.6,7.8,1.2,{paint:0x8f3a2b,trim:0xe9dcc0,rest:true,y:G(10.6,7.8)+.95,oars:false});boat.rotation.z=PI-.06;boat.position.y=G(10.6,7.8)+.98;for(const z of [-1.4,1.3])log(m,[-1,.14,z],[1,.14,z],.14)}
 campfire(b,7.4,G(7.4,6.6),6.6,.9,{smoke:.3});lights.push({x:7.4,y:2.7,z:6.6,power:18,colour:0xff9448});b.put(has('kettle')?'kettle':'pot',7.9,G(8,6.6)+.32,6.3,1,1)
 {const x=4.2,z=7.4,y=G(x,z);log(b,[x,y-.4,z],[x,y+2.2,z],.06,{tint:grey[1]});const m=b.at(x,y+1.45,z+.08,.1);m.box('oak',0x9a8468,0,0,0,1.7,.55,.05)}
 for(const p of ['trout','perch'])if(has(p))b.put(p,8.6,G(8.6,7)+.5,7,1,.9)
 for(let k=0;k<4;k++)log(b,[12.6+.2*k,G(12.4,5)-.2,4.6+k*.5],[13.6+.3*k,G(12.4,5)+2.6,4.2+k*.5],.022,{tint:peeled[k%4],sides:6})
 {// a wind that has bones to play
  for(let k=0;k<5;k++){const s=at(-2+k*1.62),x=s[0]-.4,z=s[2]+1.1;for(let j=0;j<4;j++){const p=[x+.16*(j-1.5),s[1]-.4,z];b.cord([p,[p[0],p[1]-.7-.12*j,p[2]]],.005,0xd8cba6,3);b.tube('lime',B(j),[[p[0],p[1]-.7-.12*j,p[2]],[p[0],p[1]-1.05-.16*j,p[2]]],.024,5)}}
 }
 const shine=fireflies(kit,0,1.55,-1,50,.25,24,150,{colours:[0x4fe0ff,0x6fffd8],size:.7})
 const folk=makeFolk(kit,sitePeople('sturgeon',kit.ground))
 return {update(o){flow(o.t);shine.night(o.night);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})},dispose(){folk.dispose()}}
}

// --- the pot
// Rain or mist/haze at That Little Island (or where the viewer stands): never on a clear blue day.
export const bow=(t,sx=13192,sz=-5664,cx=sx,cz=sz,wet=0)=>{
 const rain=max(weatherAt(t,sx,sz).rain,weatherAt(t,cx,cz).rain)
 const mistK=max(fogAt(t,sx).k,fogAt(t,cx).k)
 return min(1,max(
  T.MathUtils.smoothstep(rain,.04,.35),
  T.MathUtils.smoothstep(wet,.12,.45)*.85,
  T.MathUtils.smoothstep(mistK,.16,.55)*.72
 ))
}
export function* gold(kit){
 const {b,ground:G,lights,root,site}=kit
 const m=b.at(0,8.5,-1.6);hollow(m,1.75,7.4,{seed:4,gap:.7})
 // It has been dead for years, and it does not seem to know.
 const tips=[];for(let i=0;i<7;i++){const a=i*.9+.5,p=[1.2*sin(a),5+.5*hash(i,1),1.2*cos(a)],q=[(2.8+1.2*hash(i,2))*sin(a),7.2+1.8*hash(i,3),(2.8+1.2*hash(i,2))*cos(a)];m.tube('bark',0xb8ab9a,curve([p,mix(p,q,.5).map((v,k)=>v+(k===1?-.3:0)),q],4),t=>.26*(1-t*.8),7);for(let k=0;k<3;k++){const c=a+(k-1)*.7,t=[q[0]+1.2*sin(c),q[1]+.4+.6*hash(i,k),q[2]+1.2*cos(c)];m.tube('bark',0xb8ab9a,[q,t],s=>.06*(1-s*.7),5);tips.push(t)}tips.push(q,mix(p,q,.7))}
 for(const [i,t] of tips.entries())for(let k=0;k<11;k++){const u=norm([hash(i,k)-.5,hash(k,i+3)-.35,hash(i+k,5)-.5]),c=t.map((v,j)=>v+u[j]*.85*hash(k,i+7)**.5),s=.7+.3*hash(k,i);m.spray(12,c.map((v,j)=>v-u[j]*s*.5),c.map((v,j)=>v+u[j]*s*.5),norm([u[2],.2,-u[0]]).map(v=>v*s),norm([c[0],(c[1]-5)*1.3,c[2]]),{shade:1.05})}
 yield
 {const q=m.at(0,.12,.15);q.put('cauldron',0,0,0,0,2.7);const coin=has('gold');if(coin)for(let i=0;i<3;i++)q.put('gold',.1*sin(i*2.1),.64+.05*i,.1*cos(i*2.1),i*2,2);for(let i=0;i<210;i++){const a=i*2.4,r=(i<90?.33:.5+.7*hash(i,1))*sqrt(hash(i,3)),y=i<90?.66+.16*(1-r/.33)+.02*hash(i,4):.0,z=r*cos(a)+(i<90?0:.35);const c=q.at(r*sin(a),y,z,i);c.round('brass',i%3?0xffd060:0xffe79a,0,0,0,.042,.009,.042,10)}q.at(.34,.8,.2,-.3).face('canvas',0xf0e6c8,[-.1,0,0],[.1,.02,0],[.1,.02,-.15],[-.1,0,-.15])}
 // Seven rings of flowers in the proper order.
 const order=[[0,0xffffff],[11,0xffffff],[2,0xffffff],[10,0xffffff],[4,0xbfd8ff],[5,0xc8b8ff],[9,0xffffff]]
 for(let r=0;r<7;r++){const R=3.5+r*.62,n=round(R*5.4);for(let i=0;i<n;i++){const a=-1.95+3.9*(i+hash(i,r)*.6)/n;const x=R*sin(a),z=-1.6+R*cos(a);if(abs(x)<.55&&z>0||hypot(x-5.6,z-4.4)<1.3)continue;plant(b,order[r][0],x,G(x,z)-.03,z,.34+.16*hash(i,r+3),.46,i,{cross:i%2===0})}yield}
 boulder(b,5.6,G(5.6,4.4)+.2,3.9,1.5,.75,1.1,{seed:4,moss:.5});for(let i=0;i<13;i++){const a=i*tau/13,r=9.4+1.6*hash(i,3);boulder(b,r*sin(a),G(r*sin(a),r*cos(a))+.1,r*cos(a),1+1.6*hash(i,1),.8+.6*hash(i,2),1.2,{seed:i,a:i,moss:.7})}
 lights.push({x:0,y:9.9,z:-1.1,power:15,colour:0xffd070})
 const f=fireflies(kit,0,8.6,0,13,3.4,13,90,{colours:[0xff5a4a,0xff9a3c,0xffe04a,0x6fe06a,0x5aa8ff,0x7a6aff,0xc86aff],size:1.1})
 // The bow turns to face whoever is looking, about the one foot that matters, only in rain/haze opposite the sun.
 const R=1150,W=72,geo=new T.RingGeometry(R-W,R+W,120,1,0,PI),mat=rainbow(R,W)
 const arc=new T.Mesh(geo,mat);arc.name='Rainbow';arc.frustumCulled=false;arc.renderOrder=4;root.add(arc)
 return {update(o){
   flow(o.t);const e=o.eye,d=hypot(e.x,e.z),a=Math.atan2(e.x,e.z)
   arc.rotation.y=a;arc.position.set(R*cos(a),-6,-R*sin(a))
   const time=o.g.w?.time??o.t,cam=o.camera.position
   const sx=lightData[0],sy=lightData[1],sz=lightData[2],sh=hypot(sx,sz)
   const dx=site.x-cam.x,dz=site.z-cam.z,dh=hypot(dx,dz)
   const antiSun=sh>.001&&dh>1?-(dx*sx+dz*sz)/(dh*sh):0
   const opp=T.MathUtils.smoothstep(antiSun,.2,.68)
   const sunArc=T.MathUtils.smoothstep(o.day,.12,.45)*(1-T.MathUtils.smoothstep(sy,.62,.76))
   const air=bow(time,site.x,site.z,cam.x,cam.z,lightData[11]||0)
   const skyBow=max(bowPower(time,cam.x,cam.z,sy),bowPower(time,site.x,site.z,sy))
   const power=air*opp*sunArc*(1-T.MathUtils.smoothstep(skyBow,.02,.18))*T.MathUtils.smoothstep(d,160,700)*(1-T.MathUtils.smoothstep(d,5600,7000))
   mat.uniforms.power.value=power;arc.visible=power>.01
   f.night(max(o.night,.55*air*sunArc))
  },dispose(){geo.dispose();mat.dispose()}}
}

// --- the lamp on the Goose Islands
export function* fraser(kit){
 const {b,ground:G,lights,root,palette}=kit
 for(let j=0;j<13;j++){const y=2.5+j*.26,r=.98-.052*j,n=max(4,round(r*8.4));for(let i=0;i<n;i++){const a=(i+j*.5)*tau/n;boulder(b,r*sin(a),y,-.2+r*cos(a),.78,.46,.62,{seed:i+j*13,fine:2,a,moss:j<4?.4:.1,tint:[0xb4ada0,0xa39c90,0xc2bbae][(i+j)%3],unit:2})}}
 lathe(b,'rock',0x6b655c,0,2.4,-.2,[[1.0,0],[.4,3.3],[.001,3.3]],12);lathe(b,'rock',0xa39c90,0,5.7,-.2,[[.62,0],[.66,.12],[.5,.2],[.001,.22]],14)
 {const m=b.at(0,3.15,.86);m.box('stone',0xb9b2a4,0,0,0,.95,.8,.2);for(let i=0;i<4;i++)m.box('plain',0x3a352e,0,.6-i*.13,.103,.66-.2*hash(i,3),.034,.006)}
 {const m=b.at(0,5.9,-.2);lathe(m,'plain',0x2b2825,0,0,0,[[.34,0],[.34,.06],[.26,.1]],8);for(let i=0;i<8;i++){const a=i*tau/8;m.beam('plain',0x2b2825,[.27*sin(a),.08,.27*cos(a)],[.27*sin(a),.78,.27*cos(a)],.03,.03)}lathe(m,'plain',0x2b2825,0,.76,0,[[.36,0],[.38,.05],[.2,.26],[.08,.32],[.08,.42],[.001,.44]],8);m.tube('plain',0x2b2825,Array.from({length:13},(_,i)=>[.1*sin(i*tau/12),1.27+.1*cos(i*tau/12),0]),.014,5)
  lathe(m,'brass',brass,0,.08,0,[[.1,0],[.12,.08],[.05,.14],[.05,.2]],10)}
 const flame=new T.Mesh(new T.SphereGeometry(.09,12,10),new T.MeshBasicMaterial({name:'Lamp flame',color:new T.Color(6,3.6,1.5)}));flame.scale.y=1.9;flame.position.set(0,6.32,-.2);root.add(flame);const halo=glowball(0xffb45a,2.2);halo.position.copy(flame.position);root.add(halo)
 lights.push({x:0,y:6.1,z:.9,power:22,colour:0xffb060,on:g=>open(g,'fraser.lit')})
 b.put('jar',.72,3.06,.95,0,.8);b.put('flowers',-.75,3.06,.98,.4,.8);b.put('flowers',.38,3.06,1.12,2,.6);for(let i=0;i<9;i++)b.put(i%3?'candle':'vase',-1.4+.35*i,3.05,1.3+.3*hash(i,2),i,.7)
 for(let i=0;i<30;i++){const a=i*tau/30,r=4.6+6*hash(i,1),x=r*sin(a),z=r*cos(a);if(abs(x)<1.4&&z>0)continue;const y=G(x,z),w=1.2+2.6*hash(i,2);boulder(b,x,y+w*.14,z,w,w*.6,w*.86,{seed:i,a:i,moss:y>.6?.4:0,tint:0xa8a195})}
 plate(b.at(0,0,0),'rock',0xa8a195,0,2.7,3.04)
 yield
 // --- what lies off the point, on her side, with her back to the weather
 {
  const X=4,Z=56,Y=max(-9.2,G(X,Z)),m=b.at(X,Y,Z,1.15),char=[0x2c2724,0x38312b,0x463c32,0x241f1c]
  m.box('oak',char[0],0,-.1,0,.5,.5,27)
  for(let i=0;i<19;i++){const z=-12.6+i*1.4,k=sqrt(max(.05,1-(z/14)**2)),W=3.7*k;for(const f of [-1,1]){const L=f<0?1:.35+.6*hash(i,2);if(hash(i,f+4)<.14)continue;const pts=[];for(let j=0;j<=6;j++){const t=j/6*L;pts.push([f*W*sin(t*1.65),.1+3.1*t**1.7*(f<0?1:.8),z])}m.tube('oak',char[i%4],pts,.13,5)}}
  for(let j=0;j<9;j++){const t=.2+j*.09;for(let s=0;s<4;s++){if(hash(j,s)<.34)continue;const z0=-11.5+s*5.8,z1=z0+5.5,p=z=>{const k=sqrt(max(.05,1-(z/14)**2));return [-3.8*k*sin(t*1.65),.1+3.1*t**1.7,z]};m.beam('oak',char[(j+s)%4],p(z0),mix(p(z0),p(z1),.98).map((v,i)=>i?v:p((z0+z1)/2)[0]*.5+v*.5),.08,.34)}}
  // Boiler, wheel, funnel.
  {const q=m.at(.4,1.25,-1.5,0);for(let i=0;i<20;i++){const a=i*tau/20,c=(i+1)*tau/20,P=(t,z)=>[1.15*sin(t),1.15*cos(t),z];q.face('plain',0x4a3024,P(a,-2.6),P(a,2.6),P(c,2.6),P(c,-2.6),.8);q.face('plain',0x3a261d,[0,0,2.6],P(c,2.6),P(a,2.6));q.face('plain',0x3a261d,[0,0,-2.6],P(a,-2.6),P(c,-2.6));if(i%2)for(const z of [-2.4,-.8,.8,2.4])q.box('plain',0x5a3a2a,...P(a,z).map((v,k)=>k<2?v*1.01:v),.07,.07,.07)}q.round('plain',0x4a3024,0,1.0,1.2,.4,1.0,.42,14)}
  const wheel=m.at(-4.6,.6,2.5,0);for(const x of [-.6,.6])for(let r=0;r<2;r++)wheel.tube('plain',0x4a3024,Array.from({length:29},(_,i)=>[x,2.6+(r?2.5:1.5)*sin(i*tau/28)*.98,(r?2.5:1.5)*cos(i*tau/28)]),.06,5);for(let i=0;i<14;i++){if(hash(i,9)<.24)continue;const a=i*tau/14;wheel.beam('oak',char[i%4],[0,2.6+2.5*sin(a),2.5*cos(a)],[0,2.6+1.9*sin(a),1.9*cos(a)],1.5,.06);wheel.beam('plain',0x4a3024,[.6,2.6,0],[.6,2.6+2.5*sin(a),2.5*cos(a)],.05,.05)}
  m.tube('plain',0x3f2b22,[[2.4,.6,3],[4.6,.3,6.4],[5.4,.28,8]],.5,12)
  for(let i=0;i<20;i++){const x=-6+13*hash(i,1),z=-13+26*hash(i,2);log(m,[x,G(X,Z)-Y+.12,z],[x+1.8*(hash(i,3)-.5),.18+.5*hash(i,4),z+3*hash(i,5)],.09,{tint:char[i%4],end:0x38312b,sides:6})}
  const g=b.at(3,Y,50.6,.3);g.box('plain',0x3b2a22,0,0,0,1.3,.16,.9);g.box('plain',0x33251f,0,.16,0,1.2,.7,.8);g.box('plain',0x44302a,0,.86,0,1.35,.06,.95);g.box('plain',0x1c1512,0,.3,.41,.5,.34,.02);g.put(has('kettle')?'kettle':'pot',-.3,.93,0,1,1.1);g.put('pan',.32,.93,.05,2,1);for(let i=0;i<7;i++)g.at(1.2+i*.1,.02,.3,PI/2).round('lime',0xe4e0d4,0,.0,0,.13,.02,.12,14)
  g.at(-1.5,.26,.5,.4).round('brass',0x7f8f6a,0,0,0,.34,.42,.16,16)
  for(let i=0;i<12;i++){const x=-9+20*hash(i,6),z=44+20*hash(i,7),y=G(x,z);boulder(b,x,y+.1,z,1+1.6*hash(i,8),.8,1.2,{seed:i,a:i,moss:.2,tint:0x7f7a70})}
 }
 const shoal=['perch','trout','pike'].filter(has).flatMap((k,i)=>Array.from({length:[9,5,1][i]},(_,j)=>{const o=single(k);o.scale.setScalar([1.1,1.2,1.5][i]);root.add(o);return {o,r:2.4+3.6*hash(j,i),y:-7.4+2.2*hash(j,i+3),v:(.24+.2*hash(j,i+5))*(j%2?1:-1),p:j*1.7+i}}))
 return {update(o){const lit=open(o.g,'fraser.lit');flame.visible=lit;halo.visible=lit;flame.scale.x=1+.12*sin(o.t*11);halo.material.uniforms.power.value=(.12+.88*o.night)*(1+.08*sin(o.t*9))
   for(const s of shoal){s.o.visible=o.under!==false;const a=s.p+o.t*s.v;s.o.position.set(3+s.r*sin(a)*1.6,s.y+.3*sin(o.t*.4+s.p),53+s.r*cos(a));s.o.rotation.y=a+(s.v>0?PI/2:-PI/2)+PI/2+.2*sin(o.t*5+s.p)}
  },dispose(){flame.material.dispose();flame.geometry.dispose();halo.material.dispose()}}
}

// --- the lights in Cache Bay
export function* wisps(kit){
 const {b,ground:G,lights,root,site}=kit
 dock(b,[0,-4],[0,15],2.2,1.0,G,{cribs:5,seed:9});rowboat(kit,2.2,11,.04,{paint:0x3f5a4a,trim:0xb9b19c})
 for(const [i,[x,z]] of trail.slice(0,-1).entries()){
  const [u,v]=trail[i+1],L=hypot(u-x,v-z),m=b.at(x,1.5,z,Math.atan2(u-x,v-z)),n=round(L/.3)
  for(let k=0;k<=n;k++){if(hash(k,i)<.03)continue;m.at(0,0,L*k/n,(hash(k,i+3)-.5)*.12).box('oak',grey[(k*3+i)%4],.05*(hash(k,i+5)-.5),-.035,0,1.5+.18*hash(k,i+1),.05,.265,.72+.25*hash(k,2))}
  for(const f of [-1,1])log(m,[f*.55,-.12,-.3],[f*.55,-.12,L+.3],.08,{tint:grey[2],sides:6})
  for(let k=0;k<L/3.4;k++)for(const f of [-1,1]){const s=k*3.4+.6;log(m,[f*.62,-2,s],[f*.62,.02+(hash(k,i+f)<.3?.75:0),s],.075,{tint:grey[(k+1)%4],sides:6})}
  b.at(x,0,z);if(i%2===0)yield
 }
 // Still water either side, with pads on it.
 for(const [i,[x,z]] of trail.entries()){const px=x+(i%2?9:-9),pz=z-3;pool(kit,px,.34,pz,8,{edge:a=>7.6*(1+.14*sin(a*3+i)+.08*sin(a*5)),colour:0x0f2620,shallow:0x2f4a30,clear:.93})
  for(let k=0;k<16;k++){const a=k*2.4,r=1.4+4.6*sqrt(hash(k,i)),s=.2+.2*hash(k,i+2),lx=px+r*sin(a),lz=pz+r*cos(a),n=9;for(let j=0;j<n;j++){const p=.3+j*(tau-.6)/n,q=.3+(j+1)*(tau-.6)/n;b.face('plain',[0x3f6b34,0x4d7a3a,0x5a7a36][k%3],[lx,.365,lz],[lx+s*sin(p),.37,lz+s*cos(p)],[lx+s*sin(q),.37,lz+s*cos(q)])}if(k%5===0)for(let j=0;j<8;j++){const p=j*tau/8;b.face('plain',j%2?0xffffff:0xffe3ee,[lx,.38,lz],[lx+.1*sin(p-.3),.44,lz+.1*cos(p-.3)],[lx+.17*sin(p),.53,lz+.17*cos(p)],[lx+.1*sin(p+.3),.44,lz+.1*cos(p+.3)])}}
  for(let k=0;k<9;k++){const a=k*.7+i,r=6.6+1.4*hash(k,i+5);reeds(b,px+r*sin(a),.3,pz+r*cos(a),11,k+i*9)}
 }
 yield
 // Drowned cedars, grey as old rope.
 for(let i=0;i<34;i++){const a=hash(i,1),x=-27+54*hash(i,2),z=-10-84*a;if(trail.some(([u,v])=>hypot(u-x,v-z)<4.2))continue;const y=G(x,z),h=5+7*hash(i,3),t=[x+1.3*(hash(i,4)-.5),y+h,z+1.3*(hash(i,5)-.5)];b.tube('bark',0xc9c0b2,[[x,y-.4,z],mix([x,y,z],t,.5),t],q=>.24*(1-q*.8)*(1+.8*max(0,.12-q)*5),7);for(let k=0;k<7;k++){const s=.3+.6*hash(k,i),p=mix([x,y,z],t,s),c=k*2.1+i,L=1.7*(1.1-s);b.tube('bark',0xc9c0b2,[p,[p[0]+L*.6*sin(c),p[1]+.06,p[2]+L*.6*cos(c)],[p[0]+L*sin(c),p[1]-.2,p[2]+L*cos(c)]],q=>.045*(1-q*.7),4)}}
 yield
 {const m=b.at(-3,1.45,-101.6);hollow(m,1.9,4.6,{seed:8,gap:.66,roots:10,tint:0xcfc6b6});m.put('chest',0,.1,.2,0,1);m.put('candle',.8,.08,.9,0,1.2);m.put('candle',-.85,.08,.75,1,1);for(let i=0;i<26;i++){const a=.8+i*.19,r=1.75+.2*hash(i,2),y=.3+2.6*hash(i,3);m.at(r*1.2*sin(a),y,r*1.2*cos(a),a).round('lime',[0xe8dcc0,0xd8a070][i%2],0,0,.05,.03,.05,.12,8)}}
 {const m=b.at(2.1,1.05,-2.2,-.2);log(m,[0,-1,0],[0,2.1,0],.07,{tint:grey[1]});m.box('oak',0x8a7a62,0,1.45,.08,1.15,.46,.05);m.box('oak',0x9a8a70,.04,.98,.09,.86,.32,.05);for(let i=0;i<2;i++)m.box('plain',0x2f2a24,0,1.74-.17*i,.108,.9-.2*i,.075,.004);m.box('plain',0xe9e2cc,.04,1.12,.118,.62,.05,.004)}
 for(const [x,z] of [[-1.4,-5.4]]){log(b,[x,.4,z],[x,3.2,z],.06,{tint:grey[2]});b.lamp(x+.2,3.1,z+.1,.8,{glow:2})}
 const flies=fireflies(kit,0,.8,-46,54,3.2,96,260,{colours:[0xd6ff6a,0xb8ff5a]}),haze=mist(kit,trail.map(([x,z],i)=>[x+(i%2?7:-7),.5,z,8,1.5]),{tint:0xcfe4ff,power:.075})
 // One light that goes ahead and waits, and a few that only drift.
 const lead=glowball(0x7fdcff,2.6),core=glowball(0xe8fbff,.8),drift=[0,1,2,3,4].map(i=>{const o=glowball([0x7fdcff,0x9fffe0,0x8fb8ff][i%3],1.5);root.add(o);return o});root.add(lead,core)
 const lamp={x:0,y:2.8,z:-6,power:24,colour:0x7fdcff,on:g=>(g.day??1)<.4};lights.push(lamp)
 let at=0,seen=0;const pos=new T.Vector3(trail[0][0],2.7,trail[0][1])
 return {update(o){
   flow(o.t);flies.night(o.night);haze.day(1-.75*o.night)
   const e=o.eye,n=trail.length-1
   if(o.night<.3||hypot(e.x-pos.x,e.z-pos.z)>70)at=0
   // It keeps a little ahead of whoever is following, and never leaves them behind.
   while(at<n&&hypot(e.x-trail[at][0],e.z-trail[at][1])<6.5)at++
   const [x,z]=trail[at],end=at===n,tx=end?-3+1.6*sin(o.t*.7):x+.7*sin(o.t*.9),tz=end?-99.4+1.2*cos(o.t*.7):z+.7*cos(o.t*.7);seen=T.MathUtils.damp(seen,o.night>.3?1:0,1.4,o.dt)
   pos.x=T.MathUtils.damp(pos.x,tx,1.3,o.dt);pos.z=T.MathUtils.damp(pos.z,tz,1.3,o.dt);pos.y=2.75+.32*sin(o.t*1.3)+.12*sin(o.t*3.1)
   lead.position.copy(pos);core.position.copy(pos);const k=seen*(.85+.15*sin(o.t*4.3));lead.material.uniforms.power.value=k*.8;core.material.uniforms.power.value=k;lamp.x=pos.x;lamp.y=pos.y;lamp.z=pos.z
   for(const [i,m] of drift.entries()){const a=o.t*(.05+.016*i)+i*1.9;m.position.set(18*sin(a*1.3+i),1.7+.6*sin(o.t*.5+i*2),-46+42*cos(a));m.material.uniforms.power.value=seen*(.3+.25*sin(o.t*.8+i*3))}
  },dispose(){for(const m of [lead,core,...drift])m.material.dispose()}}
}
