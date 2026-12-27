import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,dock,campfire,bench,sign,canoe,paddle,cavern,mist,flow,peeled,grey,tent,fireflies} from './backwoods.js'
import {lathe,hash,mix,norm} from './timbers.js'
import {curve} from './masonry.js'
import {makeFolk} from './folk.js'
import {has} from './props.js'
import {glowball} from './beacons.js'
import {bowstick,fiddle} from './siteMusic.js'
import {cave as C,heart as H,signs,wheels} from '../shared/sitesDeep.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt,hypot}=Math

// The six signs, each cut about half a unit high round the origin.
const glyph={
 sun(c){c.beginPath();c.arc(0,0,.2,0,7);c.fill();for(let i=0;i<12;i++){c.save();c.rotate(i*tau/12);c.beginPath();c.moveTo(-.045,.25);c.lineTo(0,i%2?.4:.5);c.lineTo(.045,.25);c.fill();c.restore()}},
 moon(c){c.beginPath();c.arc(0,0,.4,-2.2,2.2);c.bezierCurveTo(.12,.2,.12,-.2,.4*cos(2.2),-.4*sin(2.2));c.fill()},
 fish(c){c.beginPath();c.moveTo(-.46,0);c.bezierCurveTo(-.25,-.26,.12,-.24,.26,0);c.bezierCurveTo(.12,.24,-.25,.26,-.46,0);c.fill();c.beginPath();c.moveTo(.2,0);c.lineTo(.48,-.24);c.lineTo(.4,0);c.lineTo(.48,.24);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(-.29,-.04,.035,0,7);c.fill();c.lineWidth=.03;c.beginPath();c.arc(-.36,0,.2,-.9,.9);c.stroke();c.globalCompositeOperation='source-over'},
 pine(c){for(const [y,w,h] of [[-.46,.17,.3],[-.27,.26,.34],[-.04,.34,.36]]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y+h);c.lineTo(-w,y+h);c.fill()}c.fillRect(-.05,.3,.1,.18)},
 bear(c){c.beginPath();c.ellipse(0,.16,.25,.2,0,0,7);c.fill();for(const [x,y,r] of [[-.29,-.06,.085],[-.12,-.2,.095],[.1,-.21,.095],[.28,-.07,.085]]){c.beginPath();c.ellipse(x,y,r*.85,r*1.15,x,0,7);c.fill();c.beginPath();c.moveTo(x*1.15-.022,y-r-.04);c.lineTo(x*1.32,y-r-.17);c.lineTo(x*1.15+.03,y-r-.04);c.fill()}},
 loon(c){c.beginPath();c.moveTo(.48,.12);c.bezierCurveTo(.3,.34,-.2,.36,-.3,.14);c.bezierCurveTo(-.34,0,-.2,-.12,-.22,-.24);c.bezierCurveTo(-.26,-.34,-.36,-.3,-.52,-.24);c.bezierCurveTo(-.4,-.4,-.24,-.46,-.12,-.36);c.bezierCurveTo(0,-.26,-.08,-.1,.02,-.03);c.bezierCurveTo(.18,.03,.34,-.02,.48,.12);c.fill();c.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){c.beginPath();c.arc(-.02+(i%5)*.085,.07+floor(i/5)*.09,.018,0,7);c.fill()}c.beginPath();c.arc(-.21,-.31,.022,0,7);c.fill();c.globalCompositeOperation='source-over'}
}
function carved(names,r0,r1){
 const n=1024,make=()=>{const c=document.createElement('canvas');c.width=c.height=n;return [c,c.getContext('2d')]},[a,x]=make(),[e,y]=make(),k=n/2/r1
 x.fillStyle='#4f4940';x.fillRect(0,0,n,n);for(let i=0;i<5200;i++){const v=hash(i,1),s=1+5*hash(i,4);x.fillStyle=v<.5?`rgba(30,26,22,${.05+.14*hash(i,5)})`:`rgba(190,180,160,${.03+.1*hash(i,6)})`;x.fillRect(n*hash(i,2),n*hash(i,3),s,s*.7)}
 y.fillStyle='#000';y.fillRect(0,0,n,n)
 for(const c of [x,y]){c.lineCap='round';const mid=(r0+r1)/2,s=(r1-r0)*(r0?.86:.62)
  for(let i=0;i<6;i++)for(const pass of c===x?[1,0]:[0]){c.save();c.translate(n/2,n/2);c.rotate(i*tau/6);c.translate(pass*3,-(r0?mid:r1*.6)*k+pass*4);c.scale(s*k,s*k);c.fillStyle=c.strokeStyle=c===y?'#fff':pass?'rgba(20,14,8,.75)':'#c79a45';const layer=make();layer[1].setTransform(c.getTransform());layer[1].fillStyle=layer[1].strokeStyle=c.fillStyle;glyph[names[i]](layer[1]);c.setTransform(1,0,0,1,0,0);c.drawImage(layer[0],0,0);c.restore()}
  c.strokeStyle=c===y?'#3a2408':'#3a332a';c.lineWidth=6;for(let i=0;i<6;i++){const t=(i+.5)*tau/6;c.beginPath();c.moveTo(n/2+sin(t)*max(.12,r0)*k*1.02,n/2-cos(t)*max(.12,r0)*k*1.02);c.lineTo(n/2+sin(t)*r1*k*.97,n/2-cos(t)*r1*k*.97);c.stroke()}
 }
 const t=[a,e].map((c,i)=>{const q=new T.CanvasTexture(c);q.anisotropy=8;if(!i)q.colorSpace=T.SRGBColorSpace;return q})
 const g=new T.RingGeometry(max(.001,r0),r1,72,1),m=new T.MeshStandardMaterial({name:'Carved ring',map:t[0],emissiveMap:t[1],emissive:0xffa63c,emissiveIntensity:.35,roughness:.82,bumpMap:t[1],bumpScale:-3}),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/r1/2,.5+p.getY(i)/r1/2)
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.release=()=>{g.dispose();m.dispose();t.forEach(q=>q.dispose())};return o
}

export function* mine(kit){
 const {b,ground:G,lights,part,root}=kit,dark=0x7a736a
 // --- the yard
 {const m=b.at(0,3,20.4);for(const f of [-1,1])log(m,[f*1.75,-.6,0],[f*1.6,3.3,0],.2,{tint:0x8a7356});log(m,[-2.3,3.3,.05],[2.3,3.36,-.05],.24,{tint:0x9a8060});for(const f of [-1,1])m.beam('oak',0x8a7356,[f*1.62,2.3,.02],[f*.9,3.16,.02],.16,.18)
  sign(kit,'IRON ISLAND\nMINING CO.',{x:0,y:7.0,z:20.9,w:2.7,h:.72,size:.4,double:false});for(const f of [-1,1])m.tube('plain',iron,[[f*1.1,3.5,.3],[f*1.1,3.75,.5]],.014,4);b.lamp(1.85,6.0,20.9,.9);b.lamp(-1.85,6.0,20.9,.9)}
 for(let i=0;i<34;i++){const z=-1+i*1.05;for(const f of [-1,1])if(i<33)b.box('plain',0x5a4a3c,f*.42,3.06,z+.5,.06,.08,1.06);b.box('oak',grey[i%4],0,2.98,z,1.3,.09,.2)}
 {const cart=(z,full)=>{const m=b.at(0,3.15,z);for(const f of [-1,1])for(const g of [-1,1])for(let i=0;i<10;i++){const a=i*tau/10,c=(i+1)*tau/10;m.face('plain',0x3a322b,[f*.42,.17,g*.42],[f*.42,.17+.17*sin(a),g*.42+.17*cos(a)],[f*.42,.17+.17*sin(c),g*.42+.17*cos(c)]);m.face('plain',0x3a322b,[f*.42,.17,g*.42],[f*.42,.17+.17*sin(c),g*.42+.17*cos(c)],[f*.42,.17+.17*sin(a),g*.42+.17*cos(a)])}
  const P=(x,y,z)=>[x*(.5+.16*y),.3+y*.78,z*(.62+.16*y)];for(const [p,q,s,t] of [[P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1)],[P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1)],[P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1)],[P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1)]]){m.face('oak',0x7b6147,p,q,s,t);m.face('oak',0x4a3a2c,q,p,t,s,.6)}m.box('oak',0x5a4634,0,.28,0,1,.05,1.24);for(const y of [.36,1.02])for(const f of [-1,1])m.box('plain',iron,0,y,f*(.66+.1*(y>.5)),1.1+.3*(y>.5),.06,.02)
  if(full)for(let i=0;i<13;i++)boulder(m,-.4+.8*hash(i,1),.95+.12*hash(i,2),-.5+hash(i,3),.36,.28,.32,{seed:i,fine:1,moss:0,tint:0x7a5a48,a:i})};cart(15.4,true);cart(29.6,false)}
 for(let i=0;i<40;i++){const a=hash(i,1)*tau,r=2.6*sqrt(hash(i,2)),w=.4+.7*hash(i,3);boulder(b,7.6+r*sin(a),3+max(0,1.5-r*.6)*hash(i,4)+.1,27+r*cos(a),w,w*.7,w*.8,{seed:i,fine:1,a:i,moss:0,tint:[0x7a5a48,0x8b8378,0x6b625a][i%3]})}
 tent(b.at(-8.6,3,22.6,.7),{dye:0xb9a47c});campfire(b,-7,3,27,.9,{smoke:.25});b.put(has('kettle')?'kettle':'pot',-7,3.44,27,1,1);b.put('pick',-3.6,3.1,21.8,.4,1,null,-.9);b.put('spade',-3.1,3.1,21.6,.9,1);b.put('barrel',4.4,3,22.4,1);b.put('crate',5.2,3,23.3,.5);b.put('stool',-5.8,3,27.8,1);b.put('tomes',5.2,3.62,23.3,1,1);lights.push({x:-7,y:4.1,z:27,power:17,colour:0xff9448},{x:1.5,y:5.2,z:21.4,power:14})
 yield
 // --- the drift: timber sets, and rock laid over the top
 for(let i=0;i<8;i++){const z=18-i*2.5,m=b.at(0,3,z);for(const f of [-1,1])log(m,[f*1.5,-.1,0],[f*1.32,2.5,0],.13,{tint:0x8a7356});log(m,[-1.62,2.6,0],[1.62,2.6+.05*sin(i),0],.15,{tint:0x9a8060});if(i<7)for(let k=0;k<6;k++)m.box('oak',grey[(k+i)%4],-1.2+k*.48,2.74,-1.25,.44,.05,2.5,.6);if(i%3===1){m.lamp(.86,2.5,.1,.8,{glow:2.6});lights.push({x:.6,y:5.1,z:z+.4,power:13})}
  for(const f of [-1,1])for(let k=0;k<2;k++)boulder(b,f*(2.35+.3*hash(i,k)),3.7+k*1.7,z-1.2,2,2.3,2.9,{seed:i*3+k+f,a:i,moss:.0,tint:dark,fine:3})
  boulder(b,.4*sin(i*3),7.5+.4*hash(i,2)+max(0,5-i*.3)*0,z-1.1,6.4,3.4,3.9,{seed:i+20,a:i*.4,moss:.6,tint:0x8f897e,fine:4});if(i>1)boulder(b,.6*cos(i*2),10+.3*hash(i,5),z-1.1,6.6,3.6,4.2,{seed:i+40,a:i,moss:.7,tint:0x8f897e,fine:4})}
 yield
 // --- the room with the door in it
 cavern(b,C.x,2.9,C.z,C.r,C.h,{seed:2,gaps:[[0,.2,3.4],[PI,.42,7.6]],tint:dark});yield;cavern(b,H.x,2.9,H.z,H.r,H.h,{seed:5,gaps:[[0,.42,7]],tint:0x6b625a})
 for(const [i,[x,z,w]] of [[0,-6,15],[-7,-3,10],[7,-3,10],[-7,-11,10],[7,-11,10],[0,-13,11],[0,-24,12],[-6,-23,9],[6,-23,9],[0,-30,10],[-5,-30,8],[5,-30,8]].entries())boulder(b,x,(i<6?11.4:13)+.6*hash(i,2),z,w,4.6,w*.86,{seed:i+60,a:i,moss:.75,tint:0x8f897e,fine:5})
 for(let i=0;i<24;i++){const a=i*tau/24+.1,r=C.r-1.1-1.1*hash(i,1);if(abs(sin(a))<.3)continue;const w=.7+1.3*hash(i,2);boulder(b,C.x+r*sin(a),3+w*.14,C.z+r*cos(a),w,w*.7,w*.9,{seed:i,fine:2,a:i,moss:0,tint:dark})}
 for(let i=0;i<16;i++){const a=i*2.4,r=2+5.6*hash(i,1),x=C.x+r*sin(a),z=C.z+r*cos(a),y=3+C.h*sqrt(max(.1,1-(r/C.r)**2)),L=.6+1.5*hash(i,3);b.tube('rock',0x9a9184,[[x,y+.4,z],[x+.04,y-L*.5,z],[x,y-L,z]],t=>.2*(1-t)+.012,7)}
 yield
 const door=new T.Group();door.position.set(0,6.4,C.back);root.add(door);door.userData.moves=true
 const back=new Mason();{const n=48,Z=-.9;for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n,P=(t,z,r)=>[r*sin(t),r*cos(t),z];back.face('stone',0x8b8378,P(a,Z,3.5),P(a,-.04,3.5),P(c,-.04,3.5),P(c,Z,3.5));back.face('stone',0x6f675d,[0,0,Z],P(c,Z,3.5),P(a,Z,3.5))}
  for(const r of [3.46,2.44,1.42])back.tube('brass',0xa87a3a,Array.from({length:61},(_,i)=>[r*sin(i*tau/60),r*cos(i*tau/60),.02]),.05,6)}
 const slab=back.finish(kit.palette);door.add(slab)
 const rings=[['outer',2.46,3.44],['middle',1.44,2.42],['inner',0,1.4]].map(([id,r0,r1])=>{const o=carved(signs[id],r0,r1);door.add(o);return {id,o,at:null}})
 // A frame of cut stone round it, and a mark at the top.
 {const m=b.at(0,6.4,C.back+.1);for(let i=0;i<22;i++){const a=(i+.5)*tau/22;if(cos(a)<-.86)continue;m.beam('stone',i%2?0x9a9184:0x8b8378,[3.62*sin(a-.13),3.62*cos(a-.13),-.35],[3.62*sin(a+.13),3.62*cos(a+.13),-.35],.62,1.1)}m.face('brass',gilt,[-.26,4.05,.3],[0,3.5,.32],[.26,4.05,.3]);
  for(const f of [-1,1])for(let k=0;k<5;k++)boulder(b,f*(4.7+.7*hash(k,3)),3.4+k*1.6,C.back+.1-.5*hash(k,2),2.6,2.4,2.6,{seed:k*2+f+9,a:k,moss:0,tint:dark,fine:3});for(let k=0;k<4;k++)boulder(b,-3+k*2,10.7,C.back+.5,3.4,2.6,4.2,{seed:k+31,moss:0,tint:dark,fine:3})}
 const needle=part(m=>{m.cord([[0,0,0],[0,-2.0,0]],.012,0xcabfa6,4);m.tube('plain',0x2b2825,[[0,-2.0,0],[0,-2.25,0],[0,-2.62,0]],t=>t<.4?.07:.07*(1-(t-.4)/.6)+.004,8);m.round('brass',gilt,0,-2.06,0,.05,.05,.05,10)},0,12.3,C.back+1.3);needle.userData.moves=true
 const spin=wheels.map(w=>{const m=b.at(w.x,3,-12.6);lathe(m,'stone',0x9a9184,0,-.1,0,[[.5,0],[.5,.16],[.34,.24],[.28,1.0],[.36,1.1],[.36,1.24],[.001,1.25]],12);m.box('plain',iron,0,1.25,0,.16,.34,.16)
  const o=part(q=>{q.tube('plain',0x3a322b,Array.from({length:25},(_,i)=>[.56*sin(i*tau/24),.56*cos(i*tau/24),0]),.035,7);for(let i=0;i<6;i++){const a=i*tau/6;q.tube('plain',0x3a322b,[[0,0,0],[.56*sin(a),.56*cos(a),0]],.022,5);q.tube('oak',0x8a6238,[[.56*sin(a),.56*cos(a),.02],[.6*sin(a),.6*cos(a),.2]],.028,6)}q.round('brass',brass,0,-.07,0,.08,.14,.08,10)},w.x,4.6,-12.44);o.userData.moves=true
  const n={outer:1,middle:2,inner:3}[w.id];for(let i=0;i<n;i++)m.box('brass',gilt,(i-(n-1)/2)*.13,.55,.3,.05,.22,.03);return {id:w.id,o,at:null}})
 for(const f of [-1,1]){b.lamp(f*4.8,6.4,-9.6,1.1,{glow:4});log(b,[f*4.8,3,-9.6],[f*4.8,6.6,-9.6],.07,{tint:0x8a7356})}
 lights.push({x:0,y:7.4,z:-12.6,power:34,colour:0xffb45a},{x:-4.4,y:6,z:-8.6,power:22},{x:4.4,y:6,z:-8.6,power:22})
 {const m=b.at(-7.7,3.6,-11.3,PI/2-.5);m.box('stone',0xa39a8c,0,.0,0,1.9,1.7,.3);for(let i=0;i<8;i++)m.box('plain',0x2f2a24,-.05+.06*hash(i,1),1.42-i*.16,.153,1.5-.4*hash(i,2),.03,.005)}
 {const m=b.at(-5.6,3,-3,.4);m.put('trestle',0,0,0,PI/2,1);m.put('lantern',.1,.76,.5,1,1);m.put('scrolls',0,.77,-.3,.4,1);m.put('pick',.3,.0,1.6,.4,1,null,-1.1)}
 yield
 // --- what they shut in
 const veins=new T.ShaderMaterial({name:'Iron heart',uniforms:{t:{value:0},power:{value:1}},
  vertexShader:'varying vec3 p,n,e;void main(){p=position;n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}',
  fragmentShader:`uniform float t,power;varying vec3 p,n,e;
   float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
   float N(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
   void main(){vec3 q=p*1.5;float a=abs(N(q)+.5*N(q*2.1+3.)-.74),b=abs(N(q*2.4+9.)-.5);float beat=pow(.5+.5*sin(t*2.1),6.)+.6*pow(.5+.5*sin(t*2.1-.7),8.);
    float line=smoothstep(.07,.0,a)+.5*smoothstep(.04,.0,b),glow=smoothstep(.34,.0,a);vec3 N2=normalize(n),V=normalize(e);float rim=pow(1.-max(0.,dot(N2,V)),3.);
    vec3 c=vec3(.005,.004,.004)*(1.+2.*max(0.,dot(N2,normalize(vec3(.3,.8,.5)))))+vec3(1.,.36,.06)*(line*(1.1+2.6*beat)+glow*(.09+.3*beat))+vec3(1.,.75,.4)*line*line*beat*1.4+vec3(1.,.42,.12)*rim*(.25+.5*beat);
    gl_FragColor=vec4(c*power,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
 const g=new T.IcosahedronGeometry(1.25,4),P=g.attributes.position;for(let i=0;i<P.count;i++){const v=new T.Vector3().fromBufferAttribute(P,i),k=1+.16*sin(v.x*3.1+1)*sin(v.y*2.7)+.1*sin(v.z*5.3+v.x*4)+.04*sin(v.y*11);v.multiplyScalar(k);v.y*=1.25;P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals()
 const core=new T.Mesh(g,veins);core.position.set(H.x,6.3,H.z);root.add(core);const halo=glowball(0xff8a3a,9);halo.position.copy(core.position);root.add(halo)
 const orbit=Array.from({length:22},(_,i)=>{const o=part(m=>boulder(m,0,0,0,.14+.3*hash(i,1),.2+.1*hash(i,2),.2,{seed:i,fine:1,moss:0,tint:0x3a3432,unit:1}));o.userData.moves=true;return {o,r:1.9+1.7*hash(i,3),y:5.2+2.6*hash(i,4),v:(.18+.3*hash(i,5)),p:i*1.7}})
 lathe(b,'rock',0x5a524b,H.x,2.8,H.z,[[2.3,0],[1.9,.5],[1.3,1.0],[1.1,1.3],[.001,1.35]],14);for(let i=0;i<20;i++){const a=i*tau/20,r=3.1+.6*hash(i,1);b.tube('rock',0x4a4340,[[H.x+r*sin(a),2.8,H.z+r*cos(a)],[H.x+r*.92*sin(a),3.2+.7*hash(i,2),H.z+r*.92*cos(a)],[H.x+r*.72*sin(a),3.6+1.3*hash(i,3),H.z+r*.72*cos(a)]],t=>.17*(1-t)+.01,6)}
 const glow={x:H.x,y:6.6,z:H.z+2.4,power:60,colour:0xff7a30};lights.push(glow)
 const folk=makeFolk(kit,[{id:'nettie',x:-4.7,z:25.4,y:3,a:.2,as:'crone',dye:0x6b4a2f}])
 let away=0
 return {update(o){
   flow(o.t);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night});const won=o.open('heart')
   away=T.MathUtils.damp(away,won?1:0,.55,o.dt);door.position.x=away*7.4;slab.rotation.z=-away*2.1;door.visible=away<.985
   for(const q of rings){const want=o.read(q.id)*tau/6;if(q.at===null)q.at=want;let d=want-q.at;d=Math.atan2(sin(d),cos(d));if(d<-.2)d+=tau;q.at+=Math.sign(d)*min(abs(d),o.dt*1.5);q.o.rotation.z=q.at-away*2.1;q.o.material.emissiveIntensity=.35+1.9*T.MathUtils.smoothstep(won?1:0,0,1)*(.7+.3*sin(o.t*3))}
   for(const q of spin){const want=o.read(q.id)*tau/6;if(q.at===null)q.at=want;let d=want-q.at;d=Math.atan2(sin(d),cos(d));if(d<-.2)d+=tau;q.at+=Math.sign(d)*min(abs(d),o.dt*1.5);q.o.rotation.z=-q.at*2}
   const calm=won?.08:1;needle.rotation.z=calm*(.1*sin(o.t*1.4)+.06*sin(o.t*3.7));needle.rotation.x=calm*.05*sin(o.t*1.9)
   const beat=(.5+.5*sin(o.t*2.1))**6;veins.uniforms.t.value=o.t;core.rotation.y=o.t*.13;core.rotation.x=.2*sin(o.t*.21);core.position.y=6.3+.14*sin(o.t*.8);halo.position.copy(core.position);halo.visible=core.visible=away>.02;halo.material.uniforms.power.value=.5+.5*beat;glow.power=away>.02?44+40*beat:0
   for(const q of orbit){const a=q.p+o.t*q.v;q.o.visible=away>.02;q.o.position.set(H.x+q.r*sin(a),q.y+.18*sin(o.t*.9+q.p),H.z+q.r*cos(a));q.o.rotation.set(a*2,a*1.4,q.p)}
  },dispose(){folk.dispose();veins.dispose();halo.material.dispose()}}
}

// --- the brigade
const loop=t=>{const a=t;return [150*sin(a),100+58*cos(a)*(.8+.2*sin(a*2))]}
export function* brigade(kit){
 const {b,ground:G,lights,part,root,palette}=kit
 // Two canoes upside down on poles, with beds under them, and one the right way up.
 for(const [i,[x,z,a]] of [[-13,8,.5],[14.4,6.4,-.4]].entries()){
  const o=part(m=>canoe(m,{L:10.6,B:1.7,D:.68,end:[0x2f5661,0x8f3a2b][i]}),x,G(x,z)+1.75,z,a);o.rotation.set(0,a,PI*.9*(i?1:-1)+(i?.0:0),'YXZ')
  const m=b.at(x,G(x,z),z,a);for(const e of [-3,3])for(const f of [-1,1])log(m,[f*1.15,-.2,e],[-f*.35,2.0,e],.05,{tint:peeled[i]});for(let k=0;k<3;k++){m.box('canvas',[0x7b2f25,0x3f5a6b,0xcfc3a4][k],-.1+(k%2)*.3,.02,-2.6+k*2.3,.9,.12,1.9);if(has('bedroll'))m.put('bedroll',.1,.12,-3.3+k*2.3,0,.9)}
  const cloth=[[-1.0,1.5,-4],[-2.2,.05,-4],[-2.2,.05,4],[-1.0,1.5,4]].map(([u,v,w])=>[u*(i?-1:1),v,w]);m.face('canvas',0xcfc3a4,...cloth);m.face('canvas',0xbcae8c,...cloth.slice().reverse())
 }
 yield
 {const o=part(m=>{canoe(m,{L:10.6,B:1.7,D:.68,end:0x3f6b45});m.at(0,.1,-1).put(has('backpack')?'backpack':'sack',0,0,0,1,1)},-4.6,G(-4.6,20)+.06,20,.12);o.rotation.z=.12;for(let k=0;k<3;k++){const q=part(m=>paddle(m),-3.4+k*.12,G(-3.4,17)+.62,16.8+k*.2,k);q.rotation.x=.35}}
 // Bales, squared and corded.
 const bale=(m,x,y,z,a,c)=>{const q=m.at(x,y,z,a);q.box('canvas',c,0,0,0,.72,.46,.5);for(const u of [-.2,.2])q.box('hemp',0x9a8458,u,-.004,0,.03,.47,.512);q.box('hemp',0x9a8458,0,.2,0,.73,.03,.512);q.box('plain',0x2b2622,-.05,.12,.252,.24,.12,.004)}
 for(let i=0;i<34;i++){const row=floor(i/9),k=i%9;bale(b,-10.9+k*.8+(row%2)*.35,G(-9,-6)+row*.47,-6.4+.5*(row>1?0:hash(i,2)*.2)+(i%2)*.52*(row<2?1:0),.05*(hash(i,1)-.5),[0xb9a47c,0xc9b48c,0xa8906a,0x8f7a58][i%4])}
 tent(b.at(9,G(9,-6.4),-6.4,-.3),{w:3.2,d:3.4,h:2.3,dye:0xd8caa4})
 yield
 {const m=b.at(0,1.9,3);campfire(m,0,0,0,1.5,{smoke:.5});for(const f of [-1,1])log(m,[f*1.2,-.3,.0],[f*1.05,1.65,0],.05,{tint:peeled[2]});log(m,[-1.4,1.6,0],[1.4,1.6,0],.05,{tint:peeled[0]});m.tube('plain',iron,[[-.3,1.55,0],[-.3,1.0,0]],.012,4);m.put('cauldron',-.3,.62,0,0,1.5);m.put('stockpot',.5,.1,.5,1,1)}
 for(const [x,z,a] of [[-3.2,1.2,1.3],[-2.2,6,.7],[2.8,.4,-.5],[3.6,4.2,1.5]])bench(b,x,G(x,z),z,a,2.2)
 for(let i=0;i<9;i++){const a=i*.7;b.put(['mug','bowl','tankard'][i%3],3.3*sin(a),1.92,3+3.3*cos(a),i,1)}
 b.put('barrel',-6.4,1.9,-4.8,1);b.put('sack',-5.4,1.9,-4.6,2);b.put('chest',-7.6,1.9,-3.7,PI-.2,.9);b.put('axe',5.6,1.95,-1.5,1,1);for(let i=0;i<3;i++)b.put(has('woodpile')?'woodpile':'crate',6.2+i*.9,1.9,-1.9,.1*i,1)
 // A red shirt or two on a line, which is as near as anyone gets to washing.
 {const P=[[-7,-1],[-7.6,4]].map(([x,z])=>{log(b,[x,1.4,z],[x,4.2,z],.05,{tint:peeled[1]});return [x,4,z]});b.cord([P[0],mix(P[0],P[1],.5).map((v,i)=>i===1?v-.2:v),P[1]],.01,0xcabfa6,4);for(let k=0;k<4;k++){const p=mix(P[0],P[1],.16+k*.2),y=p[1]-.18,c=[0x8f2f25,0xe9dfc6,0x3f5a6b,0xa8452f][k],q=[[p[0],y,p[2]-.28],[p[0],y,p[2]+.28],[p[0]+.05,y-.72,p[2]+.26],[p[0]+.05,y-.72,p[2]-.26]];b.face('canvas',c,...q);b.face('canvas',c,...q.slice().reverse())}}
 for(const [x,z] of [[-6,13],[6,13],[0,-7]]){log(b,[x,G(x,z)-.4,z],[x,G(x,z)+2.6,z],.06,{tint:peeled[3]});b.lamp(x,G(x,z)+2.6,z+.12,.9,{glow:3})}
 lights.push({x:0,y:3.4,z:3.2,power:40,colour:0xff9448},{x:6,y:G(6,13)+2,z:13,power:12},{x:-6,y:G(-6,13)+2,z:13,power:12})
 yield
 // --- three more on the water, going round while they wait
 const boats=[0,1,2].map(i=>{const o=part(m=>{canoe(m,{L:10.6,B:1.7,D:.68,end:[0x8f3a2b,0x2f5661,0xc79a3f][i]});for(let k=0;k<5;k++)bale(m,.02*(k%2),.1,-1.7+k*.78,PI/2,[0xb9a47c,0xa8906a,0xc9b48c][k%3]);log(m,[0,.5,4.5],[0,1.9,4.7],.02,{tint:peeled[0],sides:6});m.lamp(0,1.9,4.9,.8,{glow:3})});o.userData.moves=true;return {o,p:i*.13}})
 const blade=part(m=>paddle(m)),wood=()=>{const o=blade.clone();return o};blade.visible=false
 const crew=boats.flatMap((_,i)=>[3.1,1.75,-2.1,-3.4].map((z,k)=>({id:'p'+i+k,x:0,z:0,boat:i,seat:[(k%2?.36:-.36)*(k<3?1:0),.02,z],y:0,a:0,as:['sailor','docker','merchant','deckhand','rover','settler'][(i*4+k)%6],dye:[0x8f2f25,0x3f5a6b,0x6b6236,0x9a7a3f][(i+k)%4],pose:'paddle',side:k%2?1:-1,turns:false,far:260,holds:[[k%2?-1:1,wood(),.02,-.12,0,0,0,0,1]]})))
 const folk=makeFolk(kit,[{id:'guide',x:3.8,z:4.6,y:1.9,a:-1.2,as:'captain',dye:0x7b2f25},
  {id:'f1',x:-1.8,z:.4,y:1.9,a:.5,as:'rover',dye:0x3f5a6b,pose:'fiddle',holds:[[1,fiddle(palette),.02,-.07,.0,PI*.5,0,0,1],[-1,bowstick(palette),0,-.08,0,0,0,0,1]]},{id:'f2',x:2.6,z:1.0,y:1.9,a:-.8,as:'docker',dye:0x8f2f25,pose:'clap'},{id:'f3',x:-3.1,z:1.6,y:1.86,a:1.3,as:'sailor',pose:'sit'},{id:'f4',x:-2.6,z:6,y:1.86,a:2.4,as:'elder',dye:0x6b6236,pose:'sit'},{id:'f5',x:-1.6,z:6.6,y:1.86,a:2.7,as:'deckhand',dye:0xa8452f,pose:'sit'},{id:'f6',x:-1.5,z:3.7,y:1.9,a:1.6,as:'cook',pose:'tend'},{id:'f7',x:1.2,z:6.6,y:1.9,a:PI+.2,as:'merchant',dye:0x2f5661,pose:'sing'},{id:'f8',x:-5.2,z:15.4,y:G(-5.2,15.4),a:.2,as:'sailor',dye:0x9a7a3f,pose:'tend'},...crew])
 for(const q of folk.all)if(q.o.boat!==undefined){boats[q.o.boat].o.add(q.group);q.group.position.set(...q.o.seat)}
 return {update(o){
   for(const [i,q] of boats.entries()){const t=o.t*.0115-q.p,[x,z]=loop(t),[u,v]=loop(t+.01);q.o.position.set(x,-.14+.05*sin(o.t*1.1+i*2),z);q.o.rotation.set(.012*sin(o.t*1.3+i),Math.atan2(u-x,v-z),.03*sin(o.t*.9+i*1.7));for(const k of folk.all)if(k.o.boat===i){k.o.x=x;k.o.z=z}}
   folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night});for(const q of folk.all)if(q.o.boat!==undefined)q.group.rotation.y=PI
  },dispose(){folk.dispose()}}
}
