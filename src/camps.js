import {stencil,hex} from './bandColours.js'
import {factions} from '../shared/factions.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {wind,standard} from './webgpu/places.js'
import {furnish} from './outlawCamp.js'
import * as T from 'three'
import {Mason,sides,gilt,oak,tau} from './portsMason.js'
import {band,lathe,moulding,norm,slab} from './timbers.js'
import {wrought,worn} from './portsIronwork.js'
import {blaze,burning} from './flames.js'
import {yard} from './shipwright.js'
import {has} from './props.js'
import {box,lid,hoard,chest} from './relics.js'
import {hollow} from '../shared/caves/ground.js'
import {campPoint} from '../shared/combat.js'
import {makePerson} from './people.js'
import {wear} from './figures.js'
import {errand} from './errands.js'
import {distance,inside,seeded} from '../shared/rules.js'

// Outlaw camps. A ridge tent pitched to the lie of the ground, a kettle over
// the fire, the band's colours on a pole and their takings in a chest. They
// are put together a piece at a time while the player is still far off.
const {sin,cos,PI,max,min,abs,floor:down}=Math
const {damp}=T.MathUtils
const pole=0x6d4a30,dull=0x8b8478
const colours=[['#8a3f1c','#c0622a'],['#4c4a28','#6f6b3a'],['#5b1d1b','#8c2f29'],['#22304a','#3a4f76'],['#6e2418','#9d3c24'],['#4d3a22','#7d6138']]

// Cloth hung by its upper edge, blown about on the GPU.
function windcloth(map){
 const cloth=new T.MeshStandardMaterial({name:'Standard',map,side:T.DoubleSide,roughness:.86}),clock={value:0}
 cloth.kw=wind('camp standard',clock,standard)
 return {material:cloth,clock}
}
export function warmStandard(scene){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const flag=new T.Mesh(new T.PlaneGeometry(),windcloth(map).material)
 flag.castShadow=flag.receiveShadow=true
 warmLayout(scene,flag)
}
function device(kind,f){
 const c=document.createElement('canvas');c.width=384;c.height=640
 const g=c.getContext('2d'),[dark,light]=f?['#'+new T.Color(f.colour).multiplyScalar(.46).getHexString(),hex(f.colour)]:colours[kind],field=g.createLinearGradient(0,0,384,0)
 for(const [t,v]of[[0,dark],[.3,light],[.62,dark],[.82,light],[1,dark]])field.addColorStop(t,v)
 g.fillStyle=field;g.fillRect(0,0,384,640)
 // Homespun: slubs, weather stains, and a hem roughly whipped in cord.
 const r=seeded(kind*91+7)
 for(let i=0;i<900;i++){g.globalAlpha=.05+.07*r();g.fillStyle=r()<.5?'#000':'#ffe2b0';g.fillRect(r()*384,r()*640,2+r()*26,1.4)}
 for(let i=0;i<14;i++){const x=r()*384,y=r()*640,s=40+r()*90,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(20,12,6,.32)');q.addColorStop(1,'rgba(20,12,6,0)');g.globalAlpha=1;g.fillStyle=q;g.fillRect(x-s,y-s,2*s,2*s)}
 g.globalAlpha=.8;g.strokeStyle='#d9bd86';g.lineWidth=5;g.setLineDash([15,11]);g.strokeRect(15,15,354,610);g.setLineDash([])
 // Their mark, daubed in lime wash with a wide brush.
 g.globalAlpha=.93;g.strokeStyle=g.fillStyle='#e9d9b4';g.lineCap=g.lineJoin='round'
 g.translate(192,270)
 const line=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 if(f)stencil(g,f)
 else if(kind===0||kind===4){// a flame, or the rook
  if(kind===0){g.beginPath();g.moveTo(0,-140);g.bezierCurveTo(30,-70,96,-40,78,40);g.bezierCurveTo(66,96,-66,96,-78,36);g.bezierCurveTo(-90,-10,-46,-28,-44,-74);g.bezierCurveTo(-18,-52,-8,-92,0,-140);g.fill();g.fillStyle=light;g.beginPath();g.moveTo(4,-26);g.bezierCurveTo(16,6,44,16,34,48);g.bezierCurveTo(22,74,-28,72,-34,44);g.bezierCurveTo(-36,20,-4,12,4,-26);g.fill()}
  else{g.beginPath();g.moveTo(-124,-22);g.quadraticCurveTo(-86,-62,-54,-58);g.quadraticCurveTo(20,-60,54,-8);g.lineTo(140,54);g.lineTo(84,48);g.lineTo(112,86);g.lineTo(50,60);g.quadraticCurveTo(-26,72,-56,14);g.quadraticCurveTo(-64,-14,-84,-20);g.closePath();g.fill();line(9,[-8,58],[-14,106],[-40,112]);line(9,[18,58],[20,106],[-4,114]);g.fillStyle=dark;g.beginPath();g.arc(-68,-34,6,0,7);g.fill()}
 }else if(kind===1){// crossed axes
  for(const f of[-1,1]){line(17,[f*-88,124],[f*70,-108]);g.beginPath();g.moveTo(f*44,-98);g.quadraticCurveTo(f*56,-150,f*112,-146);g.quadraticCurveTo(f*142,-96,f*108,-58);g.quadraticCurveTo(f*92,-78,f*66,-70);g.closePath();g.fill()}
 }else if(kind===2){// antlers over a skull
  g.beginPath();g.moveTo(-44,-26);g.quadraticCurveTo(0,-54,44,-26);g.lineTo(34,34);g.lineTo(18,98);g.quadraticCurveTo(0,112,-18,98);g.lineTo(-34,34);g.closePath();g.fill()
  for(const f of[-1,1]){line(13,[f*32,-34],[f*84,-68],[f*104,-140]);line(11,[f*70,-60],[f*62,-122]);line(10,[f*94,-100],[f*134,-116]);g.save();g.fillStyle=dark;g.beginPath();g.ellipse(f*22,8,9,15,f*.3,0,7);g.fill();g.restore()}
 }else{// a broken crown
  g.beginPath();g.moveTo(-108,76);g.lineTo(-122,-74);g.lineTo(-58,2);g.lineTo(-26,-104);g.lineTo(-4,-8);g.lineTo(-20,24);g.lineTo(4,44);g.lineTo(-10,76);g.closePath();g.fill()
  g.beginPath();g.moveTo(20,86);g.lineTo(32,50);g.lineTo(12,28);g.lineTo(28,-6);g.lineTo(46,-96);g.lineTo(76,8);g.lineTo(136,-60);g.lineTo(116,90);g.closePath();g.fill()
 }
 // Runs of paint.
 g.globalAlpha=.6;for(let i=0;i<9;i++)line(3,[-90+i*23,60+r()*30],[-90+i*23+r()*3,96+r()*70])
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return t
}

// Reusable sagging ridge tent pitched to the local terrain with twin straw ticks inside.
export function* ridgeTent(baseMason,ground,cloth,u0=0,v0=0,rot=0){
 const c0=cos(rot),s0=sin(rot),y0=ground(u0,v0)
 const b=u0||v0||rot?baseMason.at(u0,y0,v0,rot):baseMason
 const gLocal=(x,z)=>ground(u0+c0*x+s0*z,v0-s0*x+c0*z)-(u0||v0||rot?y0:0)
 const far=-2.64,near=-.48,ridge=2.18+max(0,gLocal(0,far)),foot=[-1,1].map(s=>Array.from({length:9},(_,k)=>gLocal(1.44*s,far+(near-far)*k/8)))
 const sheet=(s,u,v)=>{
  const row=foot[s<0?0:1],k=min(7.999,max(0,v*8)),i=down(k),low=row[i]+(row[i+1]-row[i])*(k-i)+.07
  const belly=sin(PI*u),slack=sin(PI*v),ply=.02*sin(23*v+3*u)*belly+.012*sin(41*v-5*u)*u
  return [s*(1.44*u-.15*belly-.04*slack*u+ply),ridge+(low-ridge)*u-.09*slack*(1-u)-.1*belly+ply*.6,far+(near-far)*v+.03*belly*sin(9*u)]
 }
 const leaf=(s,u,v)=>{
  const e=.01,p=sheet(s,u,v),q=sheet(s,u+e,v),r=sheet(s,u,v+e),a=q.map((w,i)=>w-p[i]),d=r.map((w,i)=>w-p[i])
  const n=norm([a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]])
  return n[1]<0?n.map(w=>-w):n
 }
 for(const s of sides){
  for(let k=0;k<14;k++){
   const at=f=>(i,e)=>{const u=i/12,v=(k+e)/14,n=leaf(s,u,v),p=sheet(s,u,v);return [p.map((w,j)=>w-(f<0?n[j]*.012:0)),f<0?n.map(w=>-w):n,u*.7,v*.9,cloth,(f<0?.5:.92)*(1-.42*max(0,u-.72)/.28)*(.93+.07*sin(k*2.3))]}
   band(b,'canvas',12,at(1));band(b,'canvas',12,at(-1))
  }
  yield
  for(const v of[1/3,2/3])b.tube('canvas',cloth,Array.from({length:11},(_,i)=>{const p=sheet(s,i/10,v),n=leaf(s,i/10,v);return p.map((w,j)=>w+n[j]*.002)}),.011,5,()=>.8)
  b.cord(Array.from({length:17},(_,i)=>sheet(s,1,i/16)),.013,0xd9c08c)
  for(const v of[0,1])b.cord(Array.from({length:11},(_,i)=>sheet(s,i/10,v)),.013,0xd9c08c)
  for(const v of[.02,.33,.67,.98]){
   const z=far+(near-far)*v,x=s*(v>.1&&v<.9?1.76:1.88),h=gLocal(x,z),q=sheet(s,.84,v),k=[x+s*.02,h+.15,z]
   b.tube('oak',pole,[[x-s*.07,h-.14,z],[x+s*.05,h+.2,z]],w=>.024-.009*(1-w),7)
   b.cord([q,q.map((w,i)=>w+(k[i]-w)*.5-(i===1)*.02),k],.008,0xe0c793)
   b.cord(Array.from({length:10},(_,i)=>[k[0]+.028*cos(i*1.4),k[1]-.012+.003*i,k[2]+.028*sin(i*1.4)]),.007,0xe0c793)
  }
  band(b,'canvas',10,(i,e)=>{
   const v=i/10,q=sheet(s,.13+v*.84,1),g=sin(PI*v)**.7,w=e*(.34-.2*g),fold=.05*sin(e*9+v*4)*g
   return [[q[0]-s*(w*.8),q[1]-e*.05,q[2]+.03+.05*e+fold],norm([-s*.3,.1,1]),e*.3,v*.7,cloth,.86-.1*e]
  })
  const tie=sheet(s,.56,1);b.cord(Array.from({length:9},(_,i)=>{const a=i/8*tau;return [tie[0]-s*.07+.1*cos(a),tie[1],tie[2]+.06+.06*sin(a)]}),.011,0xe0c793)
  yield
 }
 b.tube('bark',0x9a8069,[[.02,ridge-.03,far-.28],[-.012,ridge+.012,(far+near)/2],[0,ridge-.01,near+.3]],w=>.045-.009*w,9)
 for(const z of[far+.04,near-.03]){
  const h=gLocal(0,z)
  b.tube('bark',0x9a8069,[[.03,h-.25,z],[-.02,h+(ridge-h)*.5,z],[0,ridge-.05,z]],w=>.05-.012*w,9)
  for(const f of sides)b.tube('bark',0x9a8069,[[0,ridge-.12,z],[f*.055,ridge-.02,z],[f*.09,ridge+.13,z]],w=>.03-.01*w,7)
  b.cord(Array.from({length:32},(_,i)=>[.062*cos(i*.8),ridge-.05+.06*sin(i*.8),z-.035+i*.0022]),.009,0xdcc08a)
 }
 for(const f of[-1,1])band(b,'canvas',12,(i,e)=>{
  const u=i/6-1,q=sheet(u<0?-1:1,abs(u),0),low=gLocal(q[0],far)+.02,y=e?q[1]:low,wave=.03*sin(u*13)*(1-e)
  return [[q[0],y,far+wave+f*.007],[0,0,-f],u*.6,e*.7,cloth,f>0?.45:.72]
 })
 yield
 const floor=(x,z,h=.02)=>[x,gLocal(x,z)+h,z]
 for(let k=0;k<7;k++)band(b,'canvas',8,(i,e)=>[floor(-.95+i*.24,-2.45+(k+e)*.26,.03),[0,1,0],i*.1,(k+e)*.1,0x7a6448,.8])
 for(const [x,tone]of[[-.52,0xa98d63],[.52,0x8d7a5c]]){
  band(b,'canvas',12,(i,e)=>[[0,0,0],[0,1,0],0,0,tone])
  for(let k=0;k<6;k++)band(b,'canvas',12,(i,e)=>{
   const a=-PI*.05+i/12*PI*1.1,z=-2.35+(k+e)*.25,l=.13+.015*sin(k*3+e*3+x*5),p=[x-.34*cos(a),gLocal(x,z)+.02+max(0,sin(a))**.6*l,z]
   return [p,norm([-cos(a),1.4*sin(a)+.2,0]),i*.08,(k+e)*.1,tone,.92]
  })
  for(let k=0;k<7;k++)band(b,'canvas',12,(i,e)=>{
   const a=i/12*PI,j=(k+e)/7,z=-1.98+j*1.12,g=.012*sin(i*2.1+j*8)
   return [[x-(.385+g)*cos(a),gLocal(x,z)+.03+sin(a)**.55*(.185+g),z],norm([-cos(a),1.3*sin(a)+.1,0]),i*.05,j*.4,x<0?0x5a3a2a:0x46525c,.95]
  })
  b.tube('canvas',0xb7a27c,[[x-.25,gLocal(x,-2.3)+.19,-2.29],[x,gLocal(x,-2.3)+.22,-2.29],[x+.25,gLocal(x,-2.3)+.19,-2.29]],w=>.03+.075*sin(PI*min(1,max(0,w)))**.35,10)
 }
 b.lamp(0,ridge-.12,-1.3,.7,{glow:0})
}

export function makeCamp(scene,game,c){
 let job=pitch(scene,game,c),animate,disposed=false,flag=game.w.encounters?.[c.id]?.garrison
 const step=(dt,camera)=>{
  if(disposed)return
  const next=game.w.encounters?.[c.id]?.garrison
  if(animate&&flag!==next){
   animate.dispose();animate=null;flag=next
   job=pitch(scene,game,c)
  }
  if(job){
   const until=performance.now()+.78
   do{
    const part=job.next()
    if(part.done){animate=part.value;job=null;break}
   }while(performance.now()<until)
  }
  animate?.(dt,camera)
 }
 step.dispose=()=>{
  disposed=true;job=null
  animate?.dispose?.();animate=null
 }
 return step
}

// A domed wren’s nest, with its little side entrance facing down the road.
function wren(palette,u,y,v){
 const b=new Mason(),cup=b.at(u,y+1.04,v+1.32)
 cup.round('plain',0x42301c,0,-.09,0,.072,.16,.084,10)
 for(let i=0;i<22;i++){
  const a=tau*i/22,r=.092+.016*sin(7*a)
  const reach=.14+.092*cos(i*17)
  cup.tube('oak',[0x75512b,0xbd914c,0x937033][i%3],
   [[.073*sin(a),.073*cos(a),-.08],[r*sin(a),r*cos(a),.04],[1.34*r*sin(a+.42),r*cos(a+.42)-.04,reach]],.006,5)
 }
 for(let j=0;j<10;j++){
  const r=.098-.006*j
  cup.cord(Array.from({length:19},(_,i)=>{
   const a=tau*i/18+j*.07
   return [r*sin(a),r*cos(a)+j*.002,j*.013+.007*cos(a*5+j)]
  }),.011,j%2?0xbf9a5a:0x886736)
 }
 // A cocked tail, chestnut back and pale eyebrow.
 const bird=cup.at(.028,.125,-.06,-.88)
 for(const side of sides){
  bird.tube('plain',0x714026,[[side*.013,-.014,0],[side*.014,.02,.006]],.003)
  bird.tube('plain',0x683820,[[0,.042,-.02],[side*.011,.097,-.065]],.009)
 }
 bird.tube('plain',0xa85a24,[[0,.048,-.041],[0,.042,-.018],[0,.042,.012],[0,.052,.032],[0,.071,.042],[0,.078,.06]],t=>.006+.026*sin(t*PI),12)
 bird.tube('plain',0xe3ae72,[[0,.036,.011],[0,.029,.029],[0,.05,.046],[0,.068,.054]],.014)
 for(const side of sides){
  bird.tube('plain',0x76401d,[[side*.014,.05,-.041],[side*.026,.04,.003],[side*.021,.045,.019]],.011)
  bird.tube('plain',0xffdfa1,[[side*.015,.082,.029],[side*.017,.082,.056]],.003)
  bird.round('plain',0x160f0a,side*.018,.071,.05,.004,.008)
 }
 bird.tube('plain',0x3a2918,[[0,.072,.055],[0,.071,.086]],t=>.006*(1-t))
 return b.finish(palette)
}

function* pitch(scene,game,c){
 const garrison=game.w.encounters?.[c.id]?.garrison
 if(garrison)c={...c,faction:garrison}
 const {t}=game,rng=seeded(c.x*486),root=new T.Group(),base=t.height(c.x,c.z)
 root.name=c.name;root.position.set(c.x,base,c.z);root.rotation.y=c.facing
 const ground=(x,z)=>{const q=campPoint(c,x,z);return t.height(q.x,q.z)-base}
 const b=new Mason(),kind=c.seed!=null?c.seed%6:c.rank%6
 const f=factions[c.faction],cloth=f?.colour||[0xd4a27c,0xb9b08c,0xc79a8b,0xa4acb8,0xc98d72,0xd8c39c][kind]
 const line=c.bell&&new Mason()
 if(c.bell||c.objects?.length)yield* furnish(b,c,ground,line,cloth,ridgeTent,base,root)
 if(!c.open&&!c.fort)yield* ridgeTent(b,ground,cloth,0,0,0)
 yield
 // --- the fire, and a kettle on its crane of three poles
 const fx=c.fort?2.4:.45,fz=c.fort?1.2:.84,fy=ground(fx,fz)
 for(let i=0;i<11;i++){
  const a=i/11*tau+.12*sin(i*5),r=.5+.03*sin(i*3),x=fx+r*cos(a),z=fz+r*sin(a)
  b.put('boulder'+(1+i%4),x,ground(x,z)-.04,z,a*2.3,.105+.03*((i*7)%5)/5,0x8d8379)
 }
 lathe(b,'plain',0x17120f,fx,fy-.02,fz,[[.46,.015],[.3,.045],[.0001,.055]],14)
 for(let i=0;i<7;i++){const a=i*2.399,r=.4;b.tube('bark',i%2?0x3a2a22:0x5b4636,[[fx+r*cos(a),fy+.07,fz+r*sin(a)],[fx-.05*cos(a),fy+.17+.03*(i%3),fz-.05*sin(a)]],w=>.042-.008*w,8)}
 if(has('embers'))b.put('embers',fx,fy+.02,fz,.4,.62)
 for(let i=0;i<3;i++){
  const a=i*tau/3+.5,x=fx+.74*cos(a),z=fz+.74*sin(a)
  b.tube('bark',0x7b6350,[[x,ground(x,z)-.12,z],[fx+.36*cos(a+.05),fy+.82,fz+.36*cos(a+.05)],[fx-.07*cos(a),fy+1.68,fz-.07*sin(a)]],w=>.03-.008*w,8)
 }
 b.cord(Array.from({length:44},(_,i)=>[fx+.055*cos(i*.8),fy+1.5+.0025*i,fz+.055*sin(i*.8)]),.01,0xdcc08a)
 for(let i=0;i<9;i++){const y=fy+1.5-i*.062;b.tube('brass',worn,Array.from({length:9},(_,k)=>{const a=k/8*tau,u=.013*cos(a);return [fx+(i%2?u:0),y+.036*sin(a)-.03,fz+(i%2?0:u)]}),.0045,5)}
 b.tube('brass',wrought,Array.from({length:13},(_,k)=>{const a=k/12*PI;return [fx+.17*cos(a),fy+.76+.2*sin(a),fz]}),.008,6)
 if(has('cauldron'))b.put('cauldron',fx,fy+.52,fz,.7,.4)
 else lathe(b,'brass',wrought,fx,fy+.52,fz,[[.0001,0],[.12,.02],[.18,.1],[.19,.18],[.165,.24],[.185,.27]],18)
 lathe(b,'plain',0x6b3d1a,fx,fy+.735,fz,[[.15,0],[.0001,.006]],14)
 yield
 // --- camp clutter: a log to sit on, chopping block, rack of arms, stores
 const seat=c.fort?[3.55,1.6]:[1.52,1.12],sa=c.fort?.3:.7,sy=ground(...seat)
 b.at(seat[0],sy,seat[1],sa).tube('bark',0xa38a73,[[-.02,.15,-.72],[.02,.16,0],[-.01,.15,.72]],.17,12)
 for(const f of sides){const m=b.at(seat[0],sy,seat[1],sa),q=m.vertex('oak',0xd0a671,[-.01,.15,f*.722],[0,0,f],.5,.5);let last;for(let i=0;i<=14;i++){const a=i/14*tau,v=m.vertex('oak',0xb58a58,[-.01+.17*cos(a),.15+.17*sin(a),f*.722],[0,0,f],.5+.12*cos(a),.5+.12*sin(a));if(i)f>0?m.link('oak',q,last,v):m.link('oak',q,v,last);last=v}}
 b.put('mug',seat[0]-.05,sy+.325,seat[1]-.3,1,1);if(has('loaf'))b.put('loaf',seat[0]+.12,sy+.33,seat[1]+.2,2,.8)
 // Chopping stump and split firewood pile for wood-chopping camp life.
 const [cx,cz]=c.fort?[5.9,3.4]:[3.1,2.35],cy=ground(cx,cz)
 b.round('bark',0x6e523a,cx,cy-.05,cz,.28,.56,.28,10)
 b.round('oak',0xcfa872,cx,cy+.5,cz,.25,.03,.25,10)
 if(has('woodpile'))b.put('woodpile',cx+.55,ground(cx+.55,cz-.35)-.02,cz-.35,.6,.85)
 if(!c.fort){
  const [x,z]=[1.98,-.12],h=ground(x,z),m=b.at(x,h,z,-1.25)
  for(const f of sides)for(const g of sides)m.tube('bark',0x8b725c,[[f*.52+g*.03,-.15,g*.26],[f*.52,.62,g*.02],[f*.52-g*.02,.92,-g*.07]],w=>.027-.006*w,7)
  m.tube('bark',0x8b725c,[[-.66,.8,0],[.66,.8,.01]],.026,8)
  for(const f of sides)m.cord(Array.from({length:26},(_,i)=>[f*.52+.04*cos(i*.8),.8+.045*sin(i*.8),-.02+i*.0016]),.008,0xdcc08a)
  for(const [n,px,s,a]of[['sword',-.36,1,.03],['axe',-.1,1,-.05],['sword',.14,.94,-.02],['mace',.36,1,.05]])if(has(n))m.put(n,px,.03,.22,PI/2*(n==='sword'?0:1),s,null,-.24,a)
  if(has('shield'))m.put('shield',.3,.02,.36,.12,.9,[0xb06a4a,0x8b8a5c,0x9a5650,0x5f7396,0xa35a42,0xa58a60][kind],-.32)
  for(const [n,x,z,a,s]of[['barrel',-1.95,.95,.4,.72],['crate',-2.35,.42,.9,.62],['sack',-2.02,1.48,2,.85],['sack',-2.38,1.12,.4,.75],['bucket',1.02,1.72,1,.8],['netheap',2.1,-1.5,.6,.5]])if(has(n)){const y=ground(x,z);b.put(n,x,y-.02,z,a,s)}
  if(has('ham'))b.put('ham',-1.95,ground(-1.95,.95)+.66,.95,1.3,.8)
  if(has('bottle'))b.put('bottle',-2.35,ground(-2.35,.42)+.5,.42,1,1)
 }
 yield
 // --- the pole for their colours
 const px=c.fort?4.2:-1.83,pz=c.fort?-2.8:-.32,py=ground(px,pz)
 b.tube('bark',0x957c66,[[px,py-.3,pz],[px+.02,py+1.6,pz],[px-.01,py+3.2,pz],[px,py+4.5,pz]],w=>.056-.022*w,10)
 b.tube('bark',0x957c66,[[px-.6,py+3.95,pz+.06],[px,py+3.97,pz+.065],[px+.58,py+3.93,pz+.06]],.022,8)
 b.cord(Array.from({length:34},(_,i)=>[px+.05*cos(i*.8),py+3.95+.05*sin(i*.8),pz-.03+i*.0024]),.009,0xdcc08a)
 for(const [k,a]of[[0,.4],[1,2.5],[2,4.4]]){const x=px+.26*cos(a),z=pz+.26*sin(a);b.put('boulder'+(1+k),x,ground(x,z)-.05,z,a,.13,0x8d8379)}
 if(has('horns'))b.put('horns',px,py+4.45,pz,0,1)
 else for(const f of sides)b.tube('lime',0xe8dcc0,[[px,py+4.44,pz],[px+f*.12,py+4.5,pz],[px+f*.2,py+4.62,pz],[px+f*.19,py+4.76,pz]],w=>.026*(1-w)+.003,8)
 const bannerTex=device(kind,f),wind=windcloth(bannerTex),geo=new T.PlaneGeometry(.94,1.56,12,16),q=geo.attributes.position
 // Hang the torn hem far enough forward to clear the pole at full slack.
 for(let i=0;i<q.count;i++){const u=q.getX(i)/.47,v=.5-q.getY(i)/1.56;q.setZ(i,.21*v);q.setY(i,q.getY(i)+max(0,v-.82)/.18*(.1+.17*abs(sin(u*7.3+1))))}
 const banner=new T.Mesh(geo,wind.material);banner.position.set(px,py+3.13,pz+.09);banner.castShadow=banner.receiveShadow=true;root.add(banner)
 yield
 // --- the takings
 const [hx,hz]=c.chest||[-.94,.28],hy=ground(hx,hz),s=.86,small=new Mason(),top=new Mason(),gold=new Mason()
 box(small);lid(top);hoard(gold)
 yield
 const palette=yard(),coffer=new T.Group(),cover=top.finish(palette),loot=gold.finish(palette)
 cover.position.set(0,.04+chest.H,-chest.D);coffer.add(small.finish(palette),cover,loot)
 coffer.position.set(hx,hy+.01,hz);coffer.scale.setScalar(s);root.add(coffer);coffer.visible=!c.fort
 yield
 const cord=c.bell&&line?.finish(palette)
 if(cord)root.add(cord)
 let captive,capLug,freedLocal=null
 const bound=c.prisoner||c.bellCaptive
 if(bound){
  const [bx,bz]=bound,by=ground(bx,bz)
  b.tube('bark',0x6e523a,[[bx,by-.2,bz],[bx,by+1.55,bz]],.085,8)
  for(let k=0;k<4;k++)b.cord([[bx-.1,by+.55+k*.08,bz],[bx,by+.55+k*.08,bz+.1],[bx+.1,by+.55+k*.08,bz],[bx,by+.55+k*.08,bz-.1],[bx-.1,by+.55+k*.08,bz]],.016,0xd8be8b)
  const seed=c.id.split('').reduce((a,ch)=>a*31+ch.charCodeAt(0),7)
  captive=wear(makePerson('settler'),seed)
  captive.group.position.set(bx,by,bz+.32);captive.group.rotation.y=0
  capLug=errand(captive.group)
  root.add(captive.group)
 }
 let kegs,chuteLogs,chuteFallen,gunSpike,nest,shift
 const powder=c.objects?.find(o=>o[0]==='powder'||o[0]==='boiler')
 if(powder){
  const [kind,u,v]=powder,rack=new Mason()
  if(kind==='boiler'){
   const y=ground(u,v)
   rack.box('brick',0x61382a,u,y-.08,v,1.55,.52,1.2)
   rack.tube('brass',0x35393e,[[u-.75,y+.92,v],[u+.75,y+.92,v]],.52,14)
   rack.round('brass',0xc79a40,u,y+1.45,v,.14,.42,.14,10)
   rack.round('plain',0xe8d9b4,u,y+1.68,v+.12,.14,.14,.05,10)
   for(const f of [-1,1]){
    const x=u+f*1.02,hy=ground(x,v+.35)
    rack.put('barrel',x,hy,v+.35,0,1.22,0xb62d1c)
    for(const h of [.24,.72])rack.round('plain',0xed3d1c,x,hy+h,v+.35,.44,.16,.44,14)
   }
  }else{
   for(const f of [-1,1]){
    const x=u+f*.42,y=ground(x,v)
    rack.put('barrel',x,y,v,0,1.25,0xb62d1c)
    for(const h of [.24,.73])rack.round('plain',0xed3d1c,x,y+h,v,.45,.18,.45,14)
    rack.cord([[x,y+1.07,v],[x+.03,y+1.25,v],[x+.2,y+1.29,v+.15]],.026,0x36281b)
   }
  }
  kegs=rack.finish(palette);root.add(kegs)
 }
 const chute=c.objects?.find(o=>o[0]==='chute')
 if(chute){
  const [,u,v]=chute,y=ground(u,v),up=new Mason(),down=new Mason()
  for(let r=0;r<3;r++)for(let j=0;j<3-r;j++){
   const z=v-1.2+j*.72+r*.36,ly=y+1.75-(z-v+2.1)*.26+r*.38
   up.tube('bark',j%2?0x7d5638:0x6e4a30,[[u-1.55,ly,z],[u+1.55,ly,z]],.22,9)
  }
  for(let j=0;j<5;j++){
   const tx=u-1.4+j*.75,tz=v+4.2+j*1.15,ty=ground(tx,tz)+.22
   down.tube('bark',j%2?0x785236:0x64422a,[[tx-1.4,ty,tz-.35],[tx+1.4,ty,tz+.45]],.22,9)
  }
  chuteLogs=up.finish(palette);root.add(chuteLogs)
  chuteFallen=down.finish(palette);chuteFallen.visible=false;root.add(chuteFallen)
 }
 const gun=c.objects?.find(o=>o[0]==='fieldgun')
 if(gun){
  const [,u,v]=gun,y=ground(u,v),sp=new Mason()
  sp.beam('brass',0x25272a,[u,y+1.16,v-.42],[u+.08,y+1.65,v-.35],.07,.07)
  sp.box('plain',0xd8a848,u,y+1.14,v-.42,.26,.09,.18)
  gunSpike=sp.finish(palette);gunSpike.visible=false;root.add(gunSpike)
 }
 root.add(b.finish(palette))
 const lights=blaze(fx,fy+.1,fz,.92,.95,{n:7,smoke:c.radius?1.38:.42,halo:c.radius?5.2:3.4})
 for(const [type,spots] of Object.entries(b.fx))for(const spot of spots)lights.push([type,...spot])
 const flames=burning(lights)
 root.add(flames);scene.add(root)
 let opened,seen=false
 const run=(dt,camera)=>{
  const {w,p,clock}=game,state=w.encounters?.[c.id]||{},gap=distance(p,c)
  root.visible=!state.retired&&(gap<(c.berths?360:c.radius?192:110)||game.mode==='survey'&&gap<110)&&!w.builds.some(o=>o.done&&inside(o,c,2.5))&&t.height(c.x,c.z)>.15
  if(!root.visible)return
  root.position.y=t.height(c.x,c.z)
  cover.rotation.x=damp(cover.rotation.x,state.looted?-1.85:0,6,dt)
  if(!state.looted)opened=null
  if(state.looted)opened??=seen?clock:-99
  seen=true;loot.visible=opened!=null&&clock-opened<5
  banner.position.y=damp(banner.position.y,py+(state.cleared?1.24:3.13),3,dt)
  wind.clock.value=clock%3600
  if(cord)cord.visible=!state.cut
  if(kegs)kegs.visible=!state.blown
  if(chuteLogs)chuteLogs.visible=!state.chuteTripped
  if(chuteFallen)chuteFallen.visible=!!state.chuteTripped
  if(gunSpike)gunSpike.visible=!!state.gunSpiked
  if(state.nest&&gun&&!nest){
   nest=wren(palette,gun[1],ground(gun[1],gun[2]),gun[2])
   root.add(nest)
  }
  if(state.shift!=null&&gap<72){
   shift??=[-1,1,0].map((side,i)=>{
    const who=wear(makePerson('settler'),156+i)
    root.add(who.group)
    return {who,side,id:i+1,paces:true}
   })
   for(const worker of shift){
    const {who,side,id}=worker,age=w.time-state.shift-1.8*id
    who.group.visible=age>=0
    if(age<0)continue
    const d=min(14,age*1.46),turn=max(0,d-10)
    const x=side*(.38+.6*turn),z=-16+d-.18*turn
    let y=ground(x,z)
    if(z< -11){
     const q=campPoint(c,x,z)
     y=(hollow(q.x,base+(11+z)*.45,q.z)?.lo??base+y)-base
    }
    who.group.position.set(x,y,z)
    who.group.rotation.y=PI+(d===14?-side*1.6:turn?side*.63:0)
    who.update(w.time,d<14?1:0,0,false,worker,w.time)
   }
  }
  flames.visible=!state.cleared
  if(captive){
   if(!state.freed&&!(c.bellCaptive&&state.cleared)){
    freedLocal=null;captive.group.visible=true
    const [bx,bz]=bound
    captive.group.position.set(bx,ground(bx,bz),bz+.32)
    captive.update(w.time,0,0,false,{act:'bound'},w.time)
    capLug.do('crouch',1,clock,{since:clock})
   }else{
    freedLocal??=seen?clock:-99
    const gone=clock-freedLocal
    captive.group.visible=gone>=0&&gone<6
    if(captive.group.visible){
     const [bx,bz]=bound,nx=bx+gone*.6,nz=bz+.32+gone*1.45
     captive.group.position.set(nx,ground(nx,nz),nz);captive.group.rotation.y=.38
     captive.update(w.time,1,0,false,{},w.time)
    }
   }
  }
 }
 run.dispose=()=>{
  captive?.dispose?.()
  if(shift)for(const {who} of shift)who.dispose?.()
  scene.remove(root)
  root.traverse(o=>{
   if(o.userData.goods)o.release()
   else if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()
  })
  bannerTex.dispose();wind.material.dispose()
 }
 return run
}

// The boom has to be visible from the helm even before the crew goes ashore.
// Keep the painted piles up when the rope is cut and the iron sinks.
export function riverChain(scene,c){
 let piles,boom
 return (eye,state)=>{
  const near=!state?.retired&&distance(eye,c)<245
  if(near&&!piles){
   const f=factions[c.faction],b=new Mason(),iron=new Mason()
   for(const x of [19,41]){
    for(const z of [8.63,9.37]){
     b.round('bark',0x60402a,x,-5,z,.27,9.4,.23,10)
     for(let j=0;j<5;j++)b.round('oak',j%2?f.trim:f.colour,x,2.2+j*.42,z,.27,.42,.27,10)
    }
    b.box('oak',0x482f1f,x,4.4,9,.68,.14,1.42)
    b.round('brass',0x454039,x,1.1,9,.42,.88,.42,12)
    b.round('oak',0x57301f,x,4.54,9,.144,4.15,.083,8)
    b.box('canvas',f.colour,x,4.54,9,1.4,1.24,.07)
    b.tube('canvas',f.trim,Array.from({length:25},(_,i)=>[x+.38*cos(i*tau/24),5.16+.38*sin(i*tau/24),9]),.078,6)
   }
   // Against the spruce, even the white hoops disappear at a cable's
   // length. Run signal cloth up over the water and drop it with the chain.
   const line=x=>6.36+.017*(x-30)**2
   iron.cord(Array.from({length:25},(_,i)=>[19+i*22/24,line(19+i*22/24),9]),.048,0xceb383)
   for(let j=-4;j<=4;j++){
    const x=30+j*2.3
    for(let k=-4;k<=4;k++){
     const u=x+k*.24,h=2.4-.14*Math.abs(k)
     iron.box('canvas',j%2?f.colour:f.trim,u,line(u)-h,9+.08*sin(u*6),.241,h,.052)
    }
   }
   const level=x=>.62+.008*(x-30)**2
   for(let i=0;i<55;i++){
    const x=19.2+i*.4
    iron.tube('brass',i%2?0x333538:0x71614d,Array.from({length:13},(_,j)=>{
     const u=x+.27*cos(tau*j/12),v=.135*sin(tau*j/12)
     return [u,level(u)+(i%2?v:0),9+(i%2?0:v)]
    }),.047,6)
   }
   for(let x=21;x<41;x+=3){
    const y=level(x)
    iron.round('oak',0xce6e23,x,y-.27,9,.27,.57,.27,8)
    iron.round('oak',f.trim,x,y-.09,9,.28,.19,.28,8)
    iron.round('oak',0x593e2b,x,y+.26,9,.047,1.33,.047,7)
    iron.box('canvas',f.colour,x,y+.94,9,.78,.64,.042)
    iron.box('canvas',f.trim,x,y+1.14,9,.78,.15,.058)
   }
   piles=b.finish(yard());boom=iron.finish(yard());piles.add(boom)
   piles.position.set(c.x,0,c.z);piles.rotation.y=c.facing;scene.add(piles)
  }
  if(piles){
   piles.visible=near
   boom.visible=!(state?.cut||state?.blown||state?.cleared)
  }
 }
}
