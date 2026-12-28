// Original natural-history plates. The same profile cuts the body sections
// of the swimming mesh and locates fins, eyes and colour bands on its skin.
import * as T from 'three'
import {seeded} from '../shared/rules.js'
const {sin,cos,PI}=Math
const paints={
 // Body height, back, shoulder, flank, belly, fins, ray, dark pattern
 perch:[105,'#222d27','#707d33','#ecb54b','#f8e6b1','#da5214','#ffb545','#1e3026'],
 sunfish:[159,'#28493a','#647a47','#d88629','#ffb940','#ce622e','#efbb69','#452c24'],
 bass:[109,'#192d29','#75613d','#b69c57','#ede3b7','#6d482b','#daa36e','#362e1d'],
 large:[117,'#18332a','#435637','#989641','#efe8bd','#464f2b','#bac082','#17241e'],
 pike:[70,'#182e2c','#384f36','#788451','#d6dab0','#bf5d25','#e2ae60','#e8d886'],
 muskie:[75,'#303a2a','#636444','#b0a367','#e9d8b8','#995128','#d09d57','#322f1c'],
 whitefish:[90,'#293e45','#627f83','#c4d2ca','#fff6e5','#40545b','#9aa6a4','#1a353e'],
 walleye:[95,'#29352d','#736a39','#caac50','#fff1c8','#98732d','#d6bb65','#2c2e1d'],
 rockbass:[138,'#262c1c','#5b5a30','#a48a4a','#d8c68e','#5b5230','#b89c5c','#1c1d14'],
 cisco:[72,'#27494f','#6b979a','#d3dedc','#fdfaf0','#66797a','#b4c2bd','#1c3a40'],
 sturgeon:[66,'#201f1a','#4a4534','#83765a','#e4d8b8','#4c4635','#92835f','#2a261c'],
 burbot:[80,'#282922','#514328','#a29863','#e0d09d','#665537','#c9a866','#25251c']
}
const cache=new Map()
const W=1000,H=440,cy=220
const lerp=(a,b,t)=>a+(b-a)*t
function anatomy(id){
 const flat=id==='pike'||id==='muskie',ling=id==='burbot',round=id==='sunfish'||id==='rockbass',bony=id==='sturgeon'
 const h=paints[id][0],eye=bony?152:flat?195:round?147:ling?123:116
 const height=bony?[.05,.2,.36,.6,.82,.95,1,1,.98,.94,.88,.8,.7,.56,.4,.3,.2]:flat?[.1,.23,.28,.52,.71,.89,.98,1,.99,.94,.88,.8,.7,.55,.32,.26,.37]:
  round?[.05,.25,.5,.74,.93,1,.995,.948,.854,.74,.615,.48,.33,.22,.14,.13,.18]:
  ling?[.11,.39,.64,.83,.94,1,.99,.96,.92,.86,.81,.77,.72,.6,.5,.45,.37]:
  [.055,.28,.53,.715,.88,.975,1,.97,.92,.84,.735,.62,.48,.345,.245,.22,.27]
 function profile(x){
  const i=Math.min(15.9999,Math.max(0,(x-33)/49)),k=i|0,u=i-k
  const a=height[k],b=height[k+1]
  const m=(b-(height[k-1]??a))*.5,n=((height[k+2]??b)-a)*.5
  const r=h*(lerp(a,b,u*u*(3-2*u))+u*(1-u)*(m*(1-u)-n*u))
  const y=cy-(bony?-20*Math.exp(-((i/2.6)**2))+16*sin(i*PI/16):flat?-12*Math.exp(-((i/3)**2)):14*sin(i*PI/16))+(round?14:0)
  return {r,y,top:y-r,base:y+r}
 }
 return {profile,flat,ling,round,bony,h,eye}
}
export function plate(id){
 if(cache.has(id))return cache.get(id)
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d'),rand=seeded(435+Object.keys(paints).indexOf(id))
 const {profile,flat,ling,round,bony,h,eye}=anatomy(id),white=id==='whitefish'||id==='cisco',rocky=id==='rockbass'
 const [,back,olive,gold,cream,fin,ray,mark]=paints[id]
 function path(d,fill,stroke,width=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  return p
 }
 function dot(x,y,a,b,tint,angle=0){
  c.fillStyle=tint;c.beginPath();c.ellipse(x,y,a,b,angle,0,PI*2);c.fill()
 }
 function gradient(x,y,x2,y2,...stops){
  const g=c.createLinearGradient(x,y,x2,y2)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
 }
 // Fan of translucent membranes, coloured veins and forked terminal rays.
 function fan(base,tips,shade=fin){
  const [bx,by,ex,ey]=base
  const g=gradient(bx,by,tips[1][0],tips[1][1],back,shade,ray)
  const d='M'+bx+' '+by+tips.map(([x,y])=>' L'+x+' '+y).join('')+'L'+ex+' '+ey+'Z'
  path(d,g,back,2.4)
  for(let i=0;i<tips.length-1;i++){
   const [x,y]=tips[i],[xx,yy]=tips[i+1]
   const n=Math.max(2,Math.floor(Math.hypot(x-xx,y-yy)/5))
   for(let j=0;j<n;j++){
    const z=(i+j/n)/(tips.length-1)
    const a=lerp(bx,ex,z),b=lerp(by,ey,z)
    const u=lerp(x,xx,j/n),v=lerp(y,yy,j/n)
    const d='M'+a+' '+b+' Q'+((u+a)*.5-7)+' '+((v+b)*.5)+' '+u+' '+v
    path(d,null,rand()<.6?back+'91':cream+'70',j===0?2.6:1.3)
    if(j===0)path(d,null,ray,1.4)
   }
  }
 }
 const tail=profile(810)
 fan([782,tail.top,782,tail.base],bony?[[872,150],[948,92],[978,72],[950,122],[916,172],[893,205],[886,238],[884,266],[858,262]]:ling?[[894,155],[945,177],[958,208],[954,236],[935,266],[892,275]]:
  [[885,155],[964,121],[957,158],[932,192],[white?889:918,217],[944,262],[961,304],[925,293],[875,268]])
 function dorsal(a,b,rise,rays,spiky,shade){
  const tips=[]
  for(let j=0;j<=rays;j++){
   const t=j/rays,x=lerp(a,b,t),v=.21+.78*Math.sin((t*.88+.12)*PI)**.48
   tips.push([x+10+t*25,profile(x).top-rise*v*(spiky&&j%2?.81:1)])
  }
  fan([a,profile(a).top+17,b,profile(b).top+22],tips,shade)
 }
 if(flat||bony)dorsal(bony?632:589,bony?722:714,bony?50:59,12)
 else if(ling){dorsal(293,391,38,10);dorsal(434,780,41,21)}
 else if(white){dorsal(id==='cisco'?356:309,id==='cisco'?462:457,68,9);dorsal(672,701,19,5)}
 else{
  dorsal(round?219:242,round?457:449,round?41:69,22,true,olive)
  dorsal(round?420:478,round?569:630,round?55:49,14,false,olive)
 }
 const rear=flat||bony,belly=profile(rear?620:558).base
 fan([rear?610:515,belly-26,rear?730:655,belly-39],[[rear?686:597,belly+46],[rear?751:675,belly+31],[rear?743:651,belly-1]])
 if(bony)fan([500,profile(500).base-20,560,profile(560).base-22],[[556,profile(500).base+32],[588,profile(520).base+28],[592,profile(540).base+8]])
 if(!ling)fan([329,profile(329).base-20,390,profile(390).base-26],[[386,profile(329).base+44],[420,profile(329).base+41],[438,profile(329).base+22]])
 if(ling)path('M67 233 Q47 282 83 300',null,olive,4)
 const shape=new Path2D()
 shape.moveTo(32,cy)
 for(let x=33;x<=817;x+=2)shape.lineTo(x,profile(x).top)
 for(let x=817;x>=33;x-=2)shape.lineTo(x,profile(x).base)
 shape.closePath()
 const skin=gradient(0,cy-h-13,0,cy+h,back,olive,gold,cream,cream)
 path(shape,skin,back,3)
 c.save();c.clip(shape)
 const face=flat?281:bony?246:round?249:224
 c.globalAlpha=.77
 if(id==='perch'||id==='muskie'||id==='bass'){
  const n=id==='perch'?7:12
  for(let i=0;i<n;i++){
   const x=face+i*(765-face)/(n-1)
   const {top,r}=profile(x),w=(id==='perch'?29:14)*(1-i/n*.46)
   const b=top+r*(1.07+rand()*.47)
   path('M'+(x-w)+' '+(top-32)+' Q'+x+' '+cy+' '+(x+9)+' '+b+' Q'+(x+w)+' '+(top+25)+' '+(x+w*.8)+' '+(top-32)+'Z',mark)
  }
 }
 for(let j=0;j<(bony?260:670);j++){
  const x=76+rand()*750,{y,r}=profile(x),u=rand()*2-1
  const pike=id==='pike',stripe=id==='large'&&Math.abs(u)<.21+sin(x*.035)*.101
  if(pike&&u<.65){dot(x,y+r*u,rand()*11+2,rand()*4+2,mark+'a0',-.39);continue}
  if(rocky){const row=Math.round((u*.5+.5)*13)/13*2-1,X=face+Math.round((x-face)/19)*19;if(X>face&&row<.62)dot(X+(Math.round(row*7)%2)*6,profile(X).y+profile(X).r*row,5.2,3.4,mark+'c8');if(j%9===0)dot(x,y+r*u*.7,26+rand()*22,13+rand()*12,mark+'38',1.4);continue}
  if(ling||stripe||id==='walleye'&&u<.25||u<-.49)dot(x,y+r*u,4+rand()*12,2+rand()*8,mark+(stripe?'ee':ling?'91':'4d'),rand()*1.4)
 }
 c.globalAlpha=1
 // Overlapping scallops pick up cool skylight across the lateral line.
 if(!bony)for(let j=-15;j<=15;j++){
  for(let x=face+(j%2)*6;x<825;x+=12){
   const {r,y}=profile(x),u=j/15
   const k=y+r*u,rx=4+rand()*3,ry=3+r/31
   c.beginPath();c.ellipse(x,k,rx,ry,-.19,-1.25,1.55)
   c.strokeStyle=rand()<.38?'#241b1460':'#e9ffd044';c.lineWidth=1.4;c.stroke()
   if(rand()<.34)dot(x+2,k-2,2,1,rand()<.72?'#fff9b98f':'#a8eae3b9',-.4)
  }
 }
 const glow=gradient(0,cy-h,0,cy+h,'#0e1716a8','#c5eaff1b','#ffffff00','#e9c28419','#553018a9')
 path(shape,glow)
 for(let i=0;i<3800;i++)dot(32+rand()*802,cy-h-14+rand()*(2*h+20),rand()*2,.73,rand()<.5?'#201a102e':'#ffefbc36')
 for(let i=0;i<2;i++)path('M'+face+' '+(cy+2*i)+' Q455 '+(cy-18+2*i)+' 820 '+(cy+i*2),null,i?'#fff6ca90':'#101e239b',1.6)
 // A sturgeon has no scales. It has five rows of bone, and a skin like a cat's tongue.
 if(bony){
  for(let i=0;i<2600;i++){const x=face+rand()*580,{y,r}=profile(x),u=rand()*2-1;dot(x,y+r*u,1.5,1,rand()<.5?'#f7e9c03c':'#17140c40')}
  const shield=(x,y,w,t,a=0)=>{c.save();c.translate(x,y);c.rotate(a);path('M'+-w+' 0 Q'+-w*.3+' '+-t+' '+w*.5+' '+-t*.8+' L'+w+' 0 L'+w*.5+' '+t*.8+' Q'+-w*.3+' '+t+' '+-w+' 0Z',gradient(0,-t,0,t,cream,gold,back),back,1.8);path('M'+-w*.8+' 0 L'+w*.95+' 0',null,'#fff4cfb0',1.7);for(const v of [-.5,.5])path('M'+-w*.5+' 0 L'+w*.35+' '+t*v*1.2,null,back+'88',1);c.restore()}
  for(let i=0;i<13;i++){const x=face+22+i*28,p=profile(x);shield(x,p.top+9,17-i*.45,11-i*.3)}
  for(let i=0;i<33;i++){const x=face+30+i*16.6,p=profile(x);shield(x,p.y+3+4*sin(i*.2),8.6,12-i*.18)}
  for(let i=0;i<10;i++){const x=face+34+i*26,p=profile(x);shield(x,p.base-9,14,7)}
 }
 const jaw=profile(eye).y+15
 const head=gradient(80,cy-h*.8,240,cy+h,back,olive,gold,cream)
 const rim=profile(face).top+29
 const lid='M13 20 L'+(face-72)+' '+rim+' Q'+(face+58)+' '+(cy-4)+' '+(face-12)+' '+(profile(face).base-7)+' L80 360H10Z'
 path(lid,head,back,3)
 path('M'+(face-60)+' '+(rim+8)+' Q'+(face+34)+' '+cy+' '+(face-28)+' '+(profile(face).base-8),null,cream+'ab',5)
 const cheek=flat?236:177
 // The plates of its skull, and a long nose to find things with.
 if(bony)for(const d of ['M62 219 Q120 196 236 188','M112 206 Q150 226 238 222','M150 178 Q172 206 168 246','M196 172 Q206 206 200 262','M228 180 Q246 214 232 268'])path(d,null,back+'c0',2.6)
 else for(let i=0;i<6;i++){
  const x=cheek-i*8
  path('M'+x+' '+(jaw-23+i*9)+' q27 2 34 12',null,round&&!rocky?'#6edfce':rand()>.46?'#ffe194b8':'#21291787',rand()*4+1)
 }
 if(rocky)dot(214,cy-8,11,12,'#14160f')
 else if(round){
  dot(213,cy-3,21,17,'#122023')
  dot(231,cy-4,6,13,'#f36428')
  for(let k=0;k<45;k++)dot(260+rand()*176,cy-94+rand()*165,6,4,'#e46420a5')
 }
 const lip=flat?153:id==='large'?152:108
 if(bony){const m=profile(128).base;path('M112 '+(m-5)+' q17 13 33 1 q-14 -7 -33 -1Z','#c9a596',back,2)}
 else path('M26 '+(jaw-8)+' Q80 '+(jaw+7)+' '+lip+' '+(jaw+2)+' Q86 '+(jaw+16)+' 14 '+(jaw+4),cream,back,3)
 if(!bony)path('M27 '+(jaw-9)+' Q75 '+(jaw+3)+' '+(lip+4)+' '+(jaw+1),null,'#251b13',5)
 const ey=profile(eye).y-profile(eye).r*.36
 const radius=bony?7:flat||ling?13:id==='walleye'||rocky?24:19
 dot(eye,ey,radius+5,radius+4,back)
 dot(eye,ey,radius+2,radius+1,'#f4cf80')
 dot(eye,ey,radius-1,radius-2,rocky?'#c4281a':id==='bass'?'#ae4a22':'#987032')
 dot(eye-2,ey,radius*.67,radius*.69,'#090e13')
 dot(eye-5,ey-4,radius*.22,radius*.15,'#fff9e2',-.63)
 dot(eye+4,ey+3,1.7,1.7,'#b8fff8')
 dot(flat?92:65,ey+7,4,2.4,back)
 c.restore()
 if(bony)for(let k=0;k<4;k++)path('M'+(82+k*7)+' '+(profile(82+k*7).base-3)+' q-5 14 '+(2+k*2)+' 27',null,k%2?cream:gold,3.4)
 fan([face,cy+10,face-4,cy+38],[[face+58,cy+12],[face+134,cy+32],[face+114,cy+63],[face+66,cy+68]],round&&!rocky?'#fc962c':fin)
 cache.set(id,canvas)
 return canvas
}

const models=new Map()
export function swimmingFish(id){
 if(!models.has(id)){
  const {profile}=anatomy(id)
  const map=new T.CanvasTexture(plate(id))
  map.colorSpace=T.SRGBColorSpace
  const pos=[],uv=[],ix=[]
  function vertex(x,y,z){
   pos.push((x-500)/950,(cy-y)/950,z/950)
   uv.push(x/W,1-y/H)
  }
  const segments=56,rings=18
  for(let i=0;i<=segments;i++){
   const x=lerp(33,817,i/segments),{r,y}=profile(x)
   for(let j=0;j<=rings;j++){
    const a=2*PI*j/rings
    vertex(x,y+r*cos(a),sin(a)*r*.59)
    if(i&&j){
     const n=pos.length/3-1,k=n-rings-1
     ix.push(n,k,n-1,k,k-1,n-1)
    }
   }
  }
  // Continuous median fins and caudal fan, split into strips so the rays
  // follow the undulating spine. Alpha test picks out the serrated edges.
  for(let i=0;i<=segments;i++){
   const x=W*i/segments
   vertex(x,0,0);vertex(x,H,0)
   const n=pos.length/3-1
   if(i)ix.push(n-3,n-2,n-1,n-1,n-2,n)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(ix);geometry.computeVertexNormals()
  models.set(id,{geometry,map})
 }
 const {geometry,map}=models.get(id),beat={value:0}
 const mat=new T.MeshStandardMaterial({map,alphaTest:.28,side:T.DoubleSide,roughness:.32,emissiveMap:map,emissive:0x383326})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.beat=beat
  shader.vertexShader='uniform float beat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float sweep=.055+.135*smoothstep(-.21,.51,position.x);
    transformed.z+=sin(beat-6.7*position.x)*sweep;
    transformed.x-=.065*cos(2.*beat)*sweep;`)
 }
 const mesh=new T.Mesh(geometry,mat)
 mesh.userData.beat=beat
 return mesh
}
