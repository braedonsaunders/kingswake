import * as T from 'three'
import {Mason} from './portsMason.js'
import {lathe} from './masonry.js'
import {band,norm} from './timbers.js'
import {makeFolk} from './folk.js'
import {inferno} from './flames.js'
import {glowball} from './beacons.js'
import {steamerAt,crossing} from '../shared/steamer.js'
const {sin,cos,PI,abs,min,max,hypot,pow,sqrt}=Math
const tau=PI*2,{smoothstep,damp}=T.MathUtils
const HULL=0xe2dccb,RED=0x5a2a22,TRIM=0x2c4a3c,ROOF=0x9a9280,DECK=0x9a7a56,BLACK=0x26231f,GOLD=0xd9a441,WHITE=0xefe8d6

// Paint that is only partly there. It lets go in flecks, chars as it burns, and
// has a cold edge to it when nothing else is lighting it.
const power={k:{value:0},fire:{value:0},rim:{value:1},lamps:{value:0},clock:{value:0}}
function paint(name,{window=false,...o}={}){
 const m=new T.MeshStandardMaterial({name:'Steamer · '+name,vertexColors:true,roughness:.82,...o})
 m.onBeforeCompile=s=>{
  s.uniforms.gK=power.k;s.uniforms.gFire=power.fire;s.uniforms.gRim=power.rim;s.uniforms.gLamps=power.lamps;s.uniforms.gClock=power.clock
  s.vertexShader='varying vec3 vOld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOld=position;')
  s.fragmentShader='varying vec3 vOld;uniform float gK,gFire,gRim,gLamps,gClock;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    {float fleck=fract(sin(dot(floor(vOld*5.),vec3(12.9,78.2,37.7)))*437.58),h=fract(52.9829189*fract(dot(gl_FragCoord.xy+61.*fract(gClock*7.3),vec2(.06711056,.00583715))));
    if(mix(h,fleck,.35)>gK*1.02)discard;}`)
   .replace('#include <emissivemap_fragment>',window?`totalEmissiveRadiance=diffuseColor.rgb*(gLamps*(.86+.14*sin(gClock*3.1+vOld.z*2.3))+gFire*(3.2+1.9*sin(gClock*11.+vOld.z*3.1)*sin(gClock*7.3+vOld.z)))*vec3(1.,.5,.19);diffuseColor.rgb*=.1;`
   :`diffuseColor.rgb*=1.-.8*gFire;
    float lick=.55+.45*sin(gClock*8.7+vOld.z*1.3+sin(gClock*5.1+vOld.y*2.))*sin(gClock*6.1-vOld.z*.7);
    totalEmissiveRadiance+=vec3(1.,.27,.045)*gFire*lick*(.16+.55*smoothstep(1.2,5.,vOld.y)*smoothstep(12.5,6.,vOld.y));
    {float near=0.;for(int i=0;i<4;i++){float z=i==0?-7.:i==1?-2.6:i==2?5.6:10.4;vec3 q=vec3(abs(vOld.x)-3.3,vOld.y-3.9,vOld.z-z);near+=1./(.5+dot(q,q));}
    float q=length(vOld-vec3(0.,9.4,-11.));near+=1.2/(.6+q*q*.6);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.52,.2)*near*gLamps*(1.-gFire)*.55;}
    totalEmissiveRadiance+=vec3(.2,.34,.42)*gRim*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4)*.2;`)
 }
 return m
}

// Lines of the hull, bow at 0 and stern at 1.
const half=t=>3.55*min(1,pow(t/.3,.62))*(1-.3*pow(max(0,(t-.8)/.2),2))
const sheer=t=>1.75+.95*pow(max(0,1-t/.36),2)+.5*pow(max(0,(t-.72)/.28),2)
const Z=t=>-17.5+34*t
function hull(b){
 const n=40,rows=[[-1.3,.42,RED],[-.5,.78,RED],[.12,.93,RED],[.12,.93,HULL],[.9,.98,HULL],['s',1,HULL],['s',1.02,TRIM],['r',1.02,TRIM]]
 const at=(t,[y,w])=>[half(t)*w,y==='s'?sheer(t):y==='r'?sheer(t)+.62:y,Z(t)]
 for(const f of [-1,1])for(let j=0;j<rows.length-1;j++){
  if(j===2)continue
  band(b,'oak',n,(i,e)=>{const t=i/n,r=rows[j+e],p=at(t,r),q=at(min(1,t+.02),r),o=at(max(0,t-.02),r),dz=q[2]-o[2],dx=q[0]-o[0];return [[p[0]*f,p[1],p[2]],norm([f*dz,-.25*(1-j/6),-dx]),p[2]/1.5,p[1]/1.3,rows[j+1][2],.72+.28*min(1,(p[1]+1.3)/2)]})
 }
 // Flat across the stern, and a stem with a bit of gilt on it.
 b.face('oak',HULL,[-half(1)*.93,.12,16.5],[half(1)*.93,.12,16.5],[half(1),sheer(1)+.6,16.5],[-half(1),sheer(1)+.6,16.5])
 b.beam('oak',TRIM,[0,-1.2,-17.5],[0,sheer(0)+.85,-17.75],.2,.3)
 band(b,'oak',n,(i,e)=>{const t=i/n;return [[(e?1:-1)*half(t),sheer(t),Z(t)],[0,1,0],e*4,Z(t)/1.5,DECK]})
 for(const f of [-1,1])b.tube('oak',WHITE,Array.from({length:n+1},(_,i)=>[f*half(i/n)*1.03,sheer(i/n)+.65,Z(i/n)]),.07,6)
}
function cabin(b,x,z,w,d,y,h,every,{tall=1.05,sill=.75}={}){
 b.box('oak',HULL,x,y,z,w,h,d);b.box('oak',TRIM,x,y,z,w+.06,.22,d+.06);b.box('oak',WHITE,x,y+h-.18,z,w+.1,.18,d+.1)
 for(const f of [-1,1]){
  const n=max(1,Math.floor(d/every))
  for(let i=0;i<n;i++){const v=b.at(x+f*w/2,y,z-d/2+(i+.5)*d/n,f*PI/2);v.panel('lit',0xffd9a0,0,sill,.035,.58,tall);v.box('oak',WHITE,0,sill-.09,.03,.78,.08,.09);v.box('oak',WHITE,0,sill+tall,.03,.78,.1,.09);for(const e of [-1,1])v.box('oak',TRIM,e*.44,sill-.02,.03,.24,tall+.04,.05);v.box('oak',WHITE,0,sill,.045,.035,tall,.02);v.box('oak',WHITE,0,sill+tall*.55,.045,.58,.035,.02)}
  const m=max(1,Math.floor(w/1.25))
  for(let i=0;i<m;i++){const v=b.at(x-w/2+(i+.5)*w/m,y,z+f*d/2,f>0?0:PI);v.panel('lit',0xffd9a0,0,sill,.035,.5,tall);v.box('oak',WHITE,0,sill-.09,.03,.7,.08,.09);v.box('oak',WHITE,0,sill+tall,.03,.7,.1,.09)}
 }
}
function rail(b,p,h=.92){
 for(let i=0;i<p.length-1;i++){
  const [a,c]=[p[i],p[i+1]],n=max(1,Math.round(hypot(c[0]-a[0],c[2]-a[2])/1.25)),at=t=>[0,1,2].map(k=>a[k]+(c[k]-a[k])*t),up=(q,y)=>[q[0],q[1]+y,q[2]]
  b.beam('oak',WHITE,up(a,h),up(c,h),.08,.06);b.beam('oak',WHITE,up(a,h*.12),up(c,h*.12),.05)
  for(let k=0;k<=n;k++){b.beam('oak',WHITE,at(k/n),up(at(k/n),h),.055);if(k<n){b.beam('oak',WHITE,up(at(k/n),h*.12),up(at((k+1)/n),h),.03);b.beam('oak',WHITE,up(at((k+1)/n),h*.12),up(at(k/n),h),.03)}}
 }
}
const WHEEL=[0,1.15,1.2],R=3.1
function box(b,f){
 const x0=f*3.45,x1=f*5.3,[,y,z]=WHEEL,n=18,arc=i=>-.12+(PI+.24)*i/n
 const p=(i,r)=>[x1,y+r*sin(arc(i)),z+r*cos(arc(i))]
 const quad=(c,a,p,q,r)=>f>0?b.face('oak',c,a,p,q,r):r?b.face('oak',c,p,a,r,q):b.face('oak',c,a,q,p,null)
 for(let i=0;i<n;i++){
  // A rising sun, cut out of boards.
  const lo=.8,hi=R-.32
  quad(i%2?GOLD:0x8c2f22,p(i,lo),p(i+1,lo),p(i+1,hi),p(i,hi));quad(WHITE,p(i,hi),p(i+1,hi),p(i+1,R+.08),p(i,R+.08));quad(TRIM,p(i,0),p(i,lo),p(i+1,lo))
 }
 band(b,'oak',n,(i,e)=>{const a=arc(i);return [[e?x1+f*.06:x0,y+(R+.08)*sin(a),z+(R+.08)*cos(a)],[0,sin(a),cos(a)],e*1.3,a*2,WHITE,.94]})
 // The guards she carries it on, fore and aft.
 b.box('oak',DECK,f*4.35,1.62,z,1.9,.16,13.6);b.box('oak',TRIM,f*5.32,1.5,z,.12,.3,13.7)
 for(const e of [-1,1]){b.beam('oak',HULL,[f*5.2,1.6,z+e*6.6],[f*3.5,.5,z+e*6.6],.16);b.beam('oak',HULL,[f*5.2,1.6,z+e*4.2],[f*3.5,.4,z+e*4.2],.16);rail(b,[[f*5.25,1.78,z+e*3.4],[f*5.25,1.78,z+e*6.7],[f*3.6,1.78,z+e*6.7]],.85)}
}
function paddle(){
 const b=new Mason()
 for(const f of [-1,1]){
  for(const x of [3.75,5.0]){for(let i=0;i<12;i++){const a=i*tau/12,c=(i+1)*tau/12;b.beam('oak',0x7a4a34,[f*x,0,0],[f*x,2.75*sin(a),2.75*cos(a)],.1,.14);for(const r of [1.7,2.6])b.beam('plain',BLACK,[f*x,r*sin(a),r*cos(a)],[f*x,r*sin(c),r*cos(c)],.07,.09)}}
  for(let i=0;i<12;i++){const a=i*tau/12,v=[2.35*sin(a),2.35*cos(a)],w=[2.95*sin(a),2.95*cos(a)];b.beam('oak',0x8a5a3c,[f*4.38,v[0],v[1]],[f*4.38,w[0],w[1]],1.45,.08)}
 }
 b.beam('plain',BLACK,[-5.2,0,0],[5.2,0,0],.26);return b
}
function boatlet(b,x,y,z){
 const v=b.at(x,y,z),n=14
 for(const f of [-1,1])for(let j=0;j<4;j++)band(v,'oak',n,(i,e)=>{const t=i/n*2-1,w=.62*sqrt(max(0,1-pow(abs(t),2.4)))+.02,a=(j+e)/4*PI/2;return [[f*w*sin(a),-.52*cos(a)*(1-.35*t*t)+.18*t*t,t*2.1],norm([f*sin(a),-cos(a)*.8,t*.5]),t*1.4,a,j>2?TRIM:WHITE]})
 for(const e of [-1.2,1.2]){v.tube('plain',BLACK,[[0,-.6,e],[.0,1.0,e],[.12*Math.sign(x),1.32,e],[.5*Math.sign(x),1.4,e]],.045,6);v.cord([[.45*Math.sign(x)*.2,1.36,e],[0,.05,e]],.02,0xb9a37a,5)}
 v.box('plain',0xbdb49a,0,.12,0,1.05,.05,3.4)
}
// Folded and unfolded a thousand times a day, up over the roof where all the
// passengers could watch it.
function beamEngine(){
 const b=new Mason(),p=[[0,.0,-2.5],[0,.62,0],[0,0,2.5],[0,-.62,0]]
 for(let i=0;i<4;i++)b.beam('plain',BLACK,p[i],p[(i+1)%4],.2,.24)
 b.beam('plain',BLACK,p[1],p[3],.16);b.beam('plain',BLACK,p[0],p[2],.12);b.round('brass',GOLD,-.22,-.16,0,.18,.32,.18,14);return b
}
const LAMPS=[[0,9.4,-11],[-3.2,4.0,-7],[3.2,4.0,-7],[-3.2,4.0,-2.6],[3.2,4.0,-2.6],[-3.2,4.0,5.6],[3.2,4.0,5.6],[-3.2,4.0,10.4],[3.2,4.0,10.4],[0,6.3,13.2],[-1.62,6.6,-7.8,0xff4a30],[1.62,6.6,-7.8,0x48ff9a]]
function build(palette){
 const own={oak:paint('boards',{map:palette.oak.map}),plain:paint('iron',{roughness:.6}),brass:paint('brass',{roughness:.4}),hemp:paint('line'),lit:paint('window',{window:true})}
 const b=new Mason()
 hull(b)
 cabin(b,0,2.2,5.0,19.5,1.78,2.42,1.5)
 // The hurricane deck, on its row of posts.
 b.box('oak',ROOF,0,4.2,2.3,7.1,.1,22.4);b.box('oak',WHITE,0,4.12,2.3,7.3,.1,22.6)
 for(const f of [-1,1])for(let z=-8.4;z<14;z+=2.2){if(abs(z-1.2)<3.2)continue;b.beam('oak',WHITE,[f*3.38,1.8,z],[f*3.38,4.15,z],.09);for(const e of [-1,1])b.beam('oak',WHITE,[f*3.38,3.6,z],[f*3.38,4.1,z+e*.42],.05)}
 rail(b,[[-3.45,4.3,-1.95],[-3.45,4.3,-8.8],[3.45,4.3,-8.8],[3.45,4.3,-1.95]]);rail(b,[[-3.45,4.3,4.4],[-3.45,4.3,13.4],[3.45,4.3,13.4],[3.45,4.3,4.4]])
 for(const f of [-1,1])box(b,f)
 cabin(b,0,9.6,3.3,5.4,4.3,1.95,1.3,{tall:.7,sill:.8});b.box('oak',ROOF,0,6.25,9.6,3.9,.1,6)
 // The wheelhouse.
 cabin(b,0,-6.3,2.7,2.7,4.3,2.35,.85,{tall:1.15,sill:.95});b.box('oak',TRIM,0,6.65,-6.3,3.3,.1,3.3);lathe(b,'brass',GOLD,0,6.75,-6.3,[[.34,0],[.2,.12],[.08,.3],[.14,.44],[.09,.56],[.02,.78]],14)
 // Funnel, pipe and stays.
 lathe(b,'plain',BLACK,0,4.3,-1.7,[[.9,0],[.9,.35],[.66,.5],[.62,5.4],[.62,6.6],[.78,6.9],[.8,7.15],[.7,7.2],[.55,7.0]],26);b.round('plain',0x9c3b24,0,9.0,-1.7,.645,.9,.645,24)
 b.tube('brass',GOLD,[[.95,4.3,-1.7],[.95,8.6,-1.7],[.95,8.9,-1.7]],.07,8);b.round('brass',GOLD,.95,8.9,-1.7,.12,.3,.09,10)
 for(const [x,z] of [[-3.2,-6],[3.2,-6],[-3.2,3.4],[3.2,3.4]])b.cord([[x,4.3,z],[x*.12,10.3,-1.7+(z+1.7)*.06]],.022,0x4a4640,5)
 for(const f of [-1,1])for(const e of [-1,1])b.beam('oak',WHITE,[f*.8,4.3,3.3+e*1.35],[f*.32,7.9,3.3],.22)
 b.beam('plain',BLACK,[-.55,7.85,3.3],[.55,7.85,3.3],.2)
 // A mast to hang a light from, and lift barrels with.
 b.tube('oak',0xb98a52,[[0,sheer(.2),-11],[0,9.8,-11.1]],t=>.17-.08*t,10);b.beam('oak',0xb98a52,[0,3.4,-11],[1.1,6.8,-14.9],.13)
 for(const [x,z] of [[-2.6,-9.6],[2.6,-9.6],[0,-17]])b.cord([[x,sheer(max(0,(z+17.5)/34))+.6,z],[0,9.2,-11.1]],.022,0x6a5f4c,5);b.cord([[1.1,6.75,-14.9],[1.1,3.0,-14.9]],.02,0xb9a37a,5);b.cord([[0,9.6,-11.1],[1.1,6.8,-14.9]],.018,0xb9a37a,5)
 b.tube('oak',WHITE,[[0,4.3,13.9],[0,8.4,14.7]],.06,8)
 b.face('plain',0x9c2f24,[0,7.9,14.62],[0,6.9,14.42],[0,6.7,16.3],[0,7.6,16.5]);b.face('plain',0x9c2f24,[0,6.9,14.42],[0,7.9,14.62],[0,7.6,16.5],[0,6.7,16.3])
 for(const f of [-1,1])boatlet(b,f*2.75,5.1,8.2)
 // The winter, for six camps.
 const y=z=>sheer((z+17.5)/34)+.02
 for(const [i,[x,z]] of [[-1.5,-10.2],[-.7,-10.4],[-1.1,-11.2],[1.5,-10.1],[2.1,-9.6],[-2.1,-9.5]].entries()){const v=b.at(x,y(z),z,i);lathe(v,'oak',0x8a5f38,0,0,0,[[.27,0],[.35,.28],[.36,.45],[.35,.62],[.28,.9],[.02,.9]],14);for(const h of [.14,.72])v.round('plain',BLACK,0,h,0,.33,.06,.335,14)}
 for(const [i,[x,z,s]] of [[.9,-12.4,.9],[1.8,-12.2,.75],[1.2,-13.3,.8],[-.7,-12.9,.85],[-1.6,-12.4,.7]].entries()){const v=b.at(x,y(z),z,i*.7);v.box('oak',0xa57d4e,0,0,0,s,s*.7,s*.8);v.box('oak',0x7d5a35,0,s*.7,0,s*1.03,.05,s*.84)}
 for(const [i,[x,z,h]] of [[-.3,-14.1,0],[.4,-14.3,0],[.05,-14.6,0],[0,-14.3,.34]].entries()){const v=b.at(x,y(z)+h,z,i*1.3);lathe(v,'hemp',0xd6c39a,0,0,0,[[.3,0],[.42,.12],[.4,.28],[.2,.38],[.09,.42],[.14,.5],[.02,.5]],12)}
 const root=new T.Group();root.name='Old steamer'
 const still=b.finish(own);root.add(still)
 const wheel=paddle().finish(own);wheel.position.set(...WHEEL);root.add(wheel)
 const rock=beamEngine().finish(own);rock.position.set(0,7.95,3.3);root.add(rock)
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 const glows=LAMPS.map(([x,y,z,c])=>{const m=glowball(c||0xffb45a,c?1.5:2.3);m.position.set(x,y,z);root.add(m);return m})
 // Everything that burns.
 const list=[],put=(...a)=>list.push(a)
 for(let i=0;i<9;i++){const z=-7+i*2.3;for(const f of [-1,1])put('flame',f*(2.7+.2*sin(i*3+f)),2.3+.5*sin(i*5+f),z+.5*f,1.7+.4*sin(i),3.0+.8*sin(i*2.3+f));put('flame',1.6*sin(i*2.1),4.3,z,2.6+.6*sin(i*1.7),4.6+1.5*sin(i*3.1))}
 put('flame',0,6.3,-6.3,2.6,4.8);put('flame',0,5.7,9.6,3,5.2);put('flame',0,4.6,3.3,3.2,6.4)
 for(const f of [-1,1]){put('flame',f*4.4,3.7,.3,2.4,4.2);put('flame',f*4.5,3.4,2.6,2,3.4)}
 for(const z of [-8,-3,2,7,12])put('spark',0,5,z,3.4,17)
 for(const [z,w] of [[-6,3.2],[0,4.2],[6,4.2],[11,3.4]])put('smoke',0,8,z,w,.9)
 for(const [z,w] of [[-5,30],[3,46],[10,30]])put('halo',0,5,z,w)
 const blaze=inferno(list,'fire');blaze.frustumCulled=false;root.add(blaze)
 const reek=inferno([['smoke',0,11.4,-1.7,1.3,.12]],'smoke');reek.frustumCulled=false;root.add(reek)
 const far=glowball(0xff7a2c,34);far.position.y=6;root.add(far)
 return {root,wheel,rock,glows,blaze,reek,far,own}
}

export function makeSteamer(scene,chart,g,palette){
 const v=new T.Vector3()
 let owed=null,ship=null,folk=null,idle=0,left=null,k=0,seen=0,called=null,turn=0,omen=null,last=null,given=new Set()
 const site={id:'steamer',yaw:0,index:7}
 function make(){
  ship=build(palette);scene.add(ship.root)
  const kit={root:ship.root,palette,site,g,toWorld:(x,z)=>{const r=ship.root,a=-r.rotation.y;return {x:r.position.x+x*cos(a)-z*sin(a),z:r.position.z+x*sin(a)+z*cos(a)}}}
  folk=makeFolk(kit,[[3.05,-4.6,PI/2,'cook'],[-3.05,-3.9,-PI/2,'maid'],[3.05,6.4,PI/2,'docker'],[-3.05,7.4,-PI/2,'elder'],[0,-8.3,PI,'captain'],[-3.05,11.6,-PI/2,'goodwife']].map(([x,z,a,as],i)=>({id:'hand'+i,x,z,y:4.3,a,as,ghost:true,pose:i%3===1?'lean':'cheer',far:240})))
 }
 function drop(){
  folk.dispose();ship.root.traverse(o=>{if(o.isGoods||o.userData.shared)return;o.geometry?.dispose();if(o.material?.name==='Far light')o.material.dispose()})
  for(const m of Object.values(ship.own))m.dispose()
  ship.root.removeFromParent();ship=folk=null
 }
 const tell=id=>{if(!given.has(id)&&!g.p?.skies?.includes(id)){given.add(id);g.skies?.see(id)}}
 function event(m){if(m.type==='phantom')omen=m}
 function update(dt,camera,wave){
  const time=g.w?.time||0,lit=!!g.w?.province?.sites?.open?.['fraser.lit'],me=g.walker||(g.mode==='nav'?g.p?.ship:null)||camera.position
  let s=omen&&crossing(omen,time)
  if(omen&&!s&&time>omen.at+95)omen=null
  if(!s)s=steamerAt(time,lit)
  g.haunts=null
  if(owed&&(!s?.fog||k<.12&&s.k<.4||left&&k<.12)){tell(owed);owed=null}
  const d=s?hypot(s.x-camera.position.x,s.z-camera.position.z):1e9
  if(!s||d>11000){if(ship&&(idle+=dt)>4)drop();last=s;return}
  idle=0;if(!ship)make()
  const key=(s.fog?'f'+omen.at:'p')+(s.pass??''),near=hypot(s.x-me.x,s.z-me.z),reach=s.fog?22:s.lit?24:170
  // She lets you come only so close.
  if(near<reach&&left!==key&&s.k>.5){left=key;if(s.fire>.3){v.set(s.x,2,s.z);g.sound?.near('sizzle',v,me,1.2)}s.fog?owed='lantern':tell(s.lit?'november':'burning')}
  k=damp(k,left===key?0:s.k,left===key?.8:1.6,dt)
  if(last?.pass!==s.pass&&!s.fog)k=0
  if(last?.fire>.5&&!s.speed&&s.k<.5&&near<900)tell('burning')
  last=s
  const {root,wheel,rock,glows,blaze,reek,far}=ship,t=g.clock,on=k>.004
  root.visible=on;if(!on)return
  const y=wave?wave(s.x,s.z,t):0
  root.position.set(s.x,y*.6+.1,s.z);root.rotation.set(.012*sin(t*.7),-s.yaw,.02*sin(t*.53),'YXZ')
  turn+=dt*s.speed/2.9;wheel.rotation.x=-turn;rock.rotation.x=.24*sin(turn)
  const night=1-(g.day??1),fire=s.fire*k
  power.k.value=smoothstep(k,0,.92);power.fire.value=s.fire;power.clock.value=t%1000;power.rim.value=(.35+.65*night)*(1-s.fire);power.lamps.value=(.35+1.7*night)*(s.fog?1.6:1)
  blaze.visible=fire>.01;blaze.material.uniforms.power.value=fire;reek.material.uniforms.power.value=k*(1-s.fire)*.8
  far.visible=fire>.01;far.material.uniforms.power.value=fire*(1.25+.2*sin(t*9.1)+.14*sin(t*15.7))*(.35+.65*smoothstep(d,40,400))
  for(const [i,m] of glows.entries())m.material.uniforms.power.value=k*(.35+.75*night)*(s.fire>.5?0:1)*(s.fog?5.5:1)*(1+.06*sin(t*7+i*2))
  for(const q of folk.all)q.o.when=()=>k>.55&&s.fire<.05
  folk.update({t,g,camera,night:night>.5})
  const at={x:s.x,y:3,z:s.z}
  g.haunts=[...(fire>.02?[['steamer',min(1,fire*1.1),{...at,r:900}]]:[]),['paddles',k*(s.speed>1?.9:.2),{...at,r:s.fog?340:420}]]
  // One long note, when there is somebody to hear it.
  const hail=s.fog?170:s.lit?620:1500
  if(near<hail&&called!==key&&k>.5){called=key;g.sound?.near('steam-whistle',at,me,1)}
  // Looking at her for a while is enough.
  v.set(s.x-camera.position.x,0,s.z-camera.position.z).normalize();const face=v.dot(camera.getWorldDirection(new T.Vector3()))
  seen=s.fire<.3&&face>.6&&near<(s.fog?150:420)&&(s.fog||s.lit)&&k>.6?seen+dt:max(0,seen-dt)
  if(seen>(s.fog?1.6:3.5)){seen=-1e3;s.fog?owed='lantern':tell('november')}
  else if(seen<-500&&near>3000)seen=0
 }
 return {update,event,state:()=>({on:!!ship?.root.visible,k:+k.toFixed(2),fire:last?.fire||0,at:last&&{x:Math.round(last.x),z:Math.round(last.z)},fog:!!omen})}
}
