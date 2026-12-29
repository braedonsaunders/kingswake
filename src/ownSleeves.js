// The sleeves one looks down all day, cut like the clothes one has on: loose
// linen gathered into a wristband, a jersey with a ribbed welt, or a coat with
// its cuff turned back over two buttons. Decimetres, +Y from the wrist to the
// elbow, the outside of the arm towards +X.
import * as T from 'three'
import {kindOf,slotOf,lookOf} from '../shared/looks.js'
import {armour,wornOf} from '../shared/armour.js'
const {sin,cos,PI,min,max,exp,hypot,abs,floor}=Math,TAU=PI*2
const step=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function dice(seed){let s=seed;return ()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// Cloth on an arm that has been bent all morning: short creases that run round
// it more than along it, each with a lip of slack on either side.
function creases(n,seed,deep,from){
 const r=dice(seed),list=[]
 for(let i=0;i<n;i++){const y=from+(6.6-from)*r()**.9;list.push({a:r()*TAU,y,t:(r()-.5)*1.15+(r()<.5?.25:-.25),l:.34+.62*r(),w:.055+.085*r(),d:deep*(.45+.75*r())*(.75+.5*step(y,3.4,5.2))})}
 return (a,y,R)=>{
  let h=0
  for(const c of list){
   const dy=y-c.y;if(abs(dy)>1.1)continue
   let da=a-c.a;da-=TAU*Math.round(da/TAU);const x=da*R,u=dy*cos(c.t)-x*sin(c.t),v=x*cos(c.t)+dy*sin(c.t),e=(v/c.l)**2+(u/c.w/1.9)**2;if(e>6)continue
   const q=(u/c.w)**2;h-=c.d*(1-q*.8)*exp(-q*.62-(v/c.l)**2)
  }
  return h
 }
}
// rows: how high, how wide there; wrap(a,y,r) what is laid over it.
function tube(rows,wrap,n=84){
 const at=[],shade=[],idx=[],uv=[],m=rows.length
 rows.forEach(([y,r,dark=1],j)=>{for(let i=0;i<=n;i++){const a=i/n*TAU,[R,k=1]=wrap(a,y,r,j);at.push(cos(a)*R,y,sin(a)*R);uv.push(a/TAU,y);shade.push(dark*k)}})
 for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i,q=p+n+1;idx.push(p,q,p+1,p+1,q,q+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('shade',new T.Float32BufferAttribute(shade,1));g.setIndex(idx);g.computeVertexNormals()
 // The seam of the grid is not a seam in the cloth.
 const N=g.attributes.normal;for(let j=0;j<m;j++){const p=j*(n+1),q=p+n,x=N.getX(p)+N.getX(q),y=N.getY(p)+N.getY(q),z=N.getZ(p)+N.getZ(q),l=hypot(x,y,z)||1;N.setXYZ(p,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l)}
 return g
}
const span=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
// Darker down in a fold than on the ridge of it.
const hollow=h=>max(.42,min(1.08,1+h*(h<0?7.5:1.6)))
const inside=[[.5,.36,.12],[.16,.44,.2],[.015,.47,.45]]
const cuts={
 shirt(){
  const c=creases(58,11,.05,.75),pleat=(a,y)=>sin(a*17+1.3*sin(a*3))*.5+sin(a*29+2)*.3
  const body=(a,y,r)=>{const k=exp(-max(0,y-.46)*1.7),h=c(a,y,r)*step(y,.5,.95)+.034*pleat(a,y)*k+.018*sin(a*2+y*1.3)*step(y,.6,1.4);return [r+h,hollow(h)*(1-.3*exp(-(((y-.47)/.07)**2)))]}
  return [tube([...inside,[0,.505],[.03,.535],[.09,.545],[.36,.555],[.42,.548],[.445,.53,.62]],(a,y,r)=>[r+.004*sin(a*5+y*9),y>.075&&y<.1||y>.345&&y<.365?.72:1]),
   tube([[.44,.5,.5],[.5,.6],...span(.56,6.6,96).map(y=>[y,.62+.2*step(y,.46,1.7)+.07*step(y,2.6,5.6)-.035*step(y,5.8,6.6)])],body)]
 },
 knit(){
  const c=creases(34,23,.036,1),rib=(a,y)=>.017*sin(a*34)
  return [tube([...inside,[0,.5],[.03,.525],...span(.08,.86,12).map(y=>[y,.53+.012*y]),...span(.92,6.6,88).map(y=>[y,.555+.09*step(y,.86,1.25)+.12*step(y,1.2,5.4)])],(a,y,r)=>{const k=1-step(y,.84,.96),h=c(a,y,r)*step(y,.95,1.4)+.012*sin(a*2+y)*step(y,1,2);return [r+h+rib(a,y)*k,hollow(h)*(1-.34*k*(.5-.5*sin(a*34)))*(1-.3*exp(-(((y-.93)/.05)**2)))]},136)]
 },
 coat(){
  const c=creases(40,37,.062,1.5),fall=(a,y)=>.02*sin(a*2+y*1.1+.6)+.01*sin(a*3-y*1.7)
  const seam=a=>exp(-(((a-TAU*.27)/.035)**2))
  return [tube([[.5,.4,.12],[.2,.5,.18],[-.02,.545,.4],[-.05,.575],[-.035,.612],[.01,.628],[.6,.652],[1.16,.684],[1.235,.688],[1.262,.676],[1.262,.63,.5]],(a,y,r)=>{const h=y>-.04?.01*sin(a*3+1)+.006*sin(a*5+y*4):0;return [r+h,(y>1.13&&y<1.17||y>.02&&y<.05&&r>.62?.7:1)*(1-.35*seam(a)*(r>.6?1:0))]}),
   tube(span(1.12,6.6,92).map(y=>[y,.632+.145*step(y,1,4.6)]),(a,y,r)=>{const h=(c(a,y,r)+fall(a,y))*step(y,1.2,1.8);return [r+h-.012*seam(a),hollow(h)*(1-.42*exp(-(((y-1.26)/.075)**2)))*(1-.4*seam(a))]})]
 }
}
// --- the cloth itself
const cloths={shirt:0,knit:1,coat:2},sorts=new Map(),forms=new Map(),bone=()=>sorts.get('bone')||(sorts.set('bone',new T.MeshStandardMaterial({color:0x9c8767,roughness:.42})),sorts.get('bone')),horn=()=>sorts.get('horn')||(sorts.set('horn',new T.MeshStandardMaterial({color:0x2a1c12,roughness:.36})),sorts.get('horn'))
function cloth(kind){
 if(sorts.has(kind))return sorts.get(kind)
 const m=new T.MeshStandardMaterial({name:'Own '+kind,roughness:kind==='shirt'?.86:.95,side:T.DoubleSide}),band={value:new T.Vector4(1,1,1,0)}
 m.userData.band=band
 m.onBeforeCompile=s=>{
  s.uniforms.band=band
  s.vertexShader='attribute float shade;varying float vShade;varying vec3 vCloth;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvShade=shade;vCloth=position;')
  s.fragmentShader=`uniform vec4 band;varying float vShade;varying vec3 vCloth;
   float dotAt(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float woolly(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec2 o=vec2(0.,1.);
    return mix(mix(mix(dotAt(i),dotAt(i+o.yxx),f.x),mix(dotAt(i+o.xyx),dotAt(i+o.yyx),f.x),f.y),mix(mix(dotAt(i+o.xxy),dotAt(i+o.yxy),f.x),mix(dotAt(i+o.xyy),dotAt(i+o.yyy),f.x),f.y),f.z);}
`+s.fragmentShader
   .replace('#include <map_fragment>',`
    float round_=atan(vCloth.z,vCloth.x),wide=length(vCloth.xz),nap=0.;
    vec2 on=vec2(round_*.7,vCloth.y);
    ${kind==='shirt'?`
    {vec2 t=on*150.+vec2(woolly(vCloth*vec3(3.,26.,3.)),woolly(vCloth*vec3(26.,3.,26.)))*2.2,w=fwidth(on*150.);float see=1.-smoothstep(.7,1.6,max(w.x,w.y));
     float a=.5+.5*sin(t.x*3.14159),b=.5+.5*sin(t.y*3.14159);nap=mix(.5,max(a*step(.5,fract((floor(t.x)+floor(t.y))*.5)+.01),b*.9),see);
     float slub=woolly(vCloth*vec3(5.,60.,5.))*.5+woolly(vCloth*vec3(44.,4.,44.))*.5;
     diffuseColor.rgb*=(.93+.1*nap)*(.88+.24*slub);}`:kind==='knit'?`
    {vec2 t=vec2(round_*33.1,vCloth.y*20.);if(vCloth.y<.88)t.x=round_*34./6.28318*2.;vec2 w=fwidth(vec2(on.x*47.3,t.y));float see=1.-smoothstep(.35,.95,max(w.x,w.y));
     float c=fract(t.x)-.5,v=abs(fract(t.y+abs(c)*1.15)-.5)*2.,leg=smoothstep(.5,.36,abs(abs(c)-.24)*2.);
     nap=mix(.55,(1.-v*v)*leg,see);diffuseColor.rgb*=(.74+.34*nap)*(.9+.2*woolly(vCloth*31.));
     float row=smoothstep(.44,.5,abs(fract(vCloth.y*1.55)-.5)*2.);if(vCloth.y>.95)diffuseColor.rgb=mix(diffuseColor.rgb,band.rgb*(.74+.34*nap),band.w*row);}`:`
    {float f=woolly(vCloth*61.)*.5+woolly(vCloth*vec3(131.,117.,131.))*.5,g=woolly(vCloth*4.7)*.6+woolly(vCloth*15.)*.4;nap=f;
     float w=fwidth(on.y*110.),see=1.-smoothstep(.5,1.5,w);nap=mix(nap,nap*.6+.4*(.5+.5*sin((on.x+on.y)*345.)),see*.6);
     diffuseColor.rgb*=(.84+.26*nap)*(.84+.32*g);}`}
    diffuseColor.rgb*=vShade;`)
   .replace('#include <lights_physical_fragment>',`
    {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);float h0=dFdx(nap),h1=dFdy(nap);vec3 R1=cross(q1,normal),R2=cross(normal,q0);float det=dot(q0,R1);
     vec3 bent=abs(det)*normal-sign(det)*(h0*R1+h1*R2)*${kind==='knit'?'.0026':kind==='shirt'?'.0004':'.0006'};if(dot(bent,bent)>0.)normal=normalize(bent);}
    #include <lights_physical_fragment>
    // Loose fibres standing up along the edge of the arm, with the light behind them.
    material.diffuseColor+=diffuseColor.rgb*${kind==='shirt'?'.10':'.42'}*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);`)
 }
 m.customProgramCacheKey=()=>'own '+kind
 sorts.set(kind,m);return m
}
function build(kind){
 if(forms.has(kind))return forms.get(kind).clone()
 const g=new T.Group();g.name='sleeve-'+kind
 for(const part of cuts[kind]()){const m=new T.Mesh(part,cloth(kind));m.castShadow=m.receiveShadow=true;g.add(m)}
 const button=(y,r,size,mat)=>{
  const b=new T.Group(),a=PI*.42,disc=new T.Mesh(new T.LatheGeometry([[1,-.2],[1,.36],[.9,.5],[.72,.44],[.5,.32],[0,.3]].map(([x,h])=>new T.Vector2(x*size,h*size)),22),mat)
  disc.rotation.z=-PI/2;b.add(disc);b.position.set(cos(a)*r,y,sin(a)*r);b.rotation.y=-a;disc.castShadow=true;g.add(b)
 }
 if(kind==='shirt')button(.225,.553,.05,bone())
 if(kind==='coat'){button(.34,.643,.07,horn());button(.84,.667,.07,horn())}
 forms.set(kind,g);return g.clone()
}
// What comes down to the wrist of somebody dressed like this, and its dye.
// Nothing here for quilting and mail, which have a sleeve of their own.
const jersey=new Set(['gansey','cable','stripes'])
export function sleeveOf(p){
 const body=armour[wornOf(p,'body')]
 if(body)return body.show.wear==='furcoat'?{kind:'coat',dye:body.show.dye}:body.make==='hide'?{kind:'coat',dye:body.show.dye}:null
 const l=p?.look?.wear?p.look:lookOf(p||{},true),wear=l.wear||[],over=wear.find(n=>kindOf(n)==='coat'),whole=wear.find(n=>slotOf(n)==='whole'),top=wear.find(n=>slotOf(n)==='top')
 if(over)return {kind:'coat',dye:l.second}
 if(whole)return {kind:whole==='suit'?'coat':'shirt',dye:whole!=='robe'&&whole!=='gown'&&kindOf(whole)==='gown'?l.bottom:l.top}
 return {kind:jersey.has(top)?'knit':'shirt',dye:l.top,band:top==='stripes'}
}
const plain=new T.Color(0xe6dcc4)
// Puts the right one on an arm whose own quilted sleeve is the given child.
export function cutSleeve(arm,quilt,p){
 const want=sleeveOf(p),kind=want?.kind||null
 if(arm.userData.cut!==kind){
  arm.userData.cut=kind;arm.userData.cloth?.removeFromParent();arm.userData.cloth=null
  if(kind)arm.add(arm.userData.cloth=build(kind))
  quilt.visible=!kind
 }
 if(kind){const m=cloth(kind);m.color.setHex(want.dye??0xb9ab8c);if(kind==='knit')m.userData.band.value.set(plain.r,plain.g,plain.b,want.band?1:0)}
 return kind
}

// Decimetres. All the hand cameras share the eye's pitch and roll. Keep the
// shoulder end (including the widest coat) below the lower edge of their lens.
// Rotate towards the body only as far as necessary, never stretch the cloth.
const inward=new T.Vector3(),across=new T.Vector3()
export function tuckSleeve(heel,axis,fov=58){
 const a=fov*PI/360
 inward.set(0,-cos(a),sin(a))
 const need=(1.04-heel.dot(inward))/6.6,dot=axis.dot(inward)
 if(dot>=need)return
 across.copy(axis).addScaledVector(inward,-dot).normalize()
 axis.copy(inward).multiplyScalar(min(1,need)).addScaledVector(across,Math.sqrt(max(0,1-need*need)))
}
