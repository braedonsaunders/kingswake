import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {geology, granite, bump, stoneMaps} from './wildStone.js'
import {earthGLSL,earthUniforms} from './earth.js'
import {noise} from './wildFloor.js'

const vec = (x,y,z) => new T.Vector3(x,y,z)
const {sin,cos}=Math
const up = vec(0,1,0)
const turn = Math.PI*2

// Intersect inclined planes around a core. Keeping their edges sharp gives
// the boulders actual chipped silhouettes even in shadow and in the water.
export function block(seed, large=false, faces=10) {
  const rand = seeded(seed)
  const positions=[], normals=[], colors=[]
  function crystal(x,y,z,w,h,d,count) {
    const planes = []
    const cut = (a,b,c,r) => planes.push({n:vec(a,b,c).normalize(), r, points:[]})
    for(const sign of [-1,1]){
      cut(sign,.31*rand()-.16,.3*rand()-.15,.9)
      cut(.36*rand()-.18,sign,.34*rand()-.17,.93)
      cut(.29*rand()-.15,.33*rand()-.16,sign,.92)
    }
    for(let k=0;k<count;k++){
      const a=k*2.399+rand()*.62
      cut(Math.cos(a),rand()*2.9-1.32,Math.sin(a),.84+rand()*.31)
    }
    // A vertex belongs to three faces and lies inside all the other planes.
    for(let i=0;i<planes.length;i++) for(let j=0;j<i;j++) for(let k=0;k<j;k++){
      const a=planes[i], b=planes[j], c=planes[k]
      const q=vec().crossVectors(b.n,c.n), det=a.n.dot(q)
      if(Math.abs(det)<1e-5)continue
      q.multiplyScalar(a.r).addScaledVector(vec().crossVectors(c.n,a.n),b.r)
        .addScaledVector(vec().crossVectors(a.n,b.n),c.r).divideScalar(det)
      if(planes.some(f=>f.n.dot(q)>f.r+1e-5))continue
      a.points.push(q);b.points.push(q);c.points.push(q)
    }
    for(const {points,n} of planes){
      if(points.length<3)continue
      const center=points.reduce((p,q)=>p.add(q),vec()).divideScalar(points.length)
      const u=points[0].clone().sub(center).normalize()
      const v=vec().crossVectors(n,u)
      const angle=p=>Math.atan2(p.dot(v)-center.dot(v),p.dot(u)-center.dot(u))
      points.sort((a,b)=>angle(a)-angle(b))
      const normal=vec(n.x/w,n.y/h,n.z/d).normalize()
      const value=.87+.22*rand()
      for(let i=2;i<points.length;i++) for(const q of [points[0],points[i-1],points[i]]){
        const height=y+q.y*h
        positions.push(x+q.x*w,height,z+q.z*d)
        const light = value * T.MathUtils.lerp(.32,1,T.MathUtils.smoothstep(height,-.21,.39))
        colors.push(light,light,light)
        const m=normal.clone().lerp(q,.32).normalize()
        normals.push(m.x,m.y,m.z)
      }
    }
  }
  if(large) {
    crystal(-.11,.29,.04,.69,.84,.74,35)
    crystal(.46,.14,-.1,.46,.59,.62,20)
    crystal(-.24,.02,-.54,.52,.52,.37,18)
    crystal(-.57,.02,.31,.33,.46,.42,14)
  } else crystal(0,0,0,1,1,1,faces)
  const g=new T.BufferGeometry()
  for(const [k,v] of [['position',positions],['normal',normals],['color',colors]]){
    g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  }
  return g
}

// A broken lip along a bedding plane. The thin end recedes into the
// cliff. Slopes change sharply along the exposed, chipped edge.
function plate(seed){
  const rand=seeded(seed),positions=[],colors=[]
  const top=[],base=[]
  const count=9
  for(let k=0;k<count;k++){
    const a=(k+.36*rand())*turn/count,r=.63+.45*rand()
    const x=r*cos(a),z=r*sin(a)
    base.push(vec(1.24*x,-.55,1.1*z))
    top.push(vec(x,.71-z*.46+rand()*.25,z))
  }
  const center=vec(.03,.92,0)
  function triangle(a,b,c,value){
    for(const p of [a,b,c]){
      positions.push(p.x,p.y,p.z)
      const brightness=value*(p.y<0?.38:1)
      colors.push(brightness,brightness,brightness)
    }
  }
  for(let j=0;j<count;j++){
    const k=(j+1)%count
    triangle(top[k],top[j],center,.97+rand()*.059)
    triangle(base[j],top[j],top[k],.83)
    triangle(base[j],top[k],base[k],.77)
    if(j>0&&k)triangle(base[0],base[j],base[k],.41)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}

export function rockMaterial(t,damage=0,shelf=false) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  // The scan is of brown sandstone. The lake lies on pink and grey gneiss.
  const shield=!!(t.source||t).country
  const declarations='varying vec3 vRockPosition; varying vec3 vRockNormal;\n'
  material.customProgramCacheKey=()=>(shelf?'Outcrop':damage?'Cracked ironstone':'Stone')+(shield?' • gneiss':'')
  material.onBeforeCompile=shader=>{
    if(damage)shader.uniforms.strikeDamage={value:damage}
    Object.assign(shader.uniforms,stoneMaps(t),earthUniforms())
    shader.vertexShader=declarations+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vRockPosition = (modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      vRockNormal = inverseTransformDirection(transformedNormal,viewMatrix);`)
    shader.fragmentShader=(damage?'uniform float strikeDamage;\n':'')+declarations+geology+earthGLSL+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p = vRockPosition;
        vec3 landN = normalize(vRockNormal);
        float uncut = 1.;
        ${granite}
        float relief = rockRelief;
        float stoneAmount = ${shelf?'1.':'.58'};
        ${shelf?'':`
        vec4 chips = projectStone(joints,p*vec3(.78,1.05,.78)+.71,weights);
        vec4 crystal = projectStone(minerals,p*2.51,weights);
        float vein = 1.-smoothstep(.006,.057,abs(grit.a-.57+.08*(crystal.a-.5)));
        float quartz = smoothstep(.48,.78,crystal.b*.4+crystal.g*.42+chips.a*.18);
        granite += vec3(.164,.153,.132)*(quartz + vein*smoothstep(.42,.7,chips.a));
        granite *= (.32+1.23*chips.g)*(.67+.6*crystal.b);
        relief += .0008*crystal.g+.002*chips.g;
        `}
        ${damage?`
        vec4 cleft = projectStone(joints,p*vec3(.29,.36,.32)+.43,weights);
        float width = smoothstep(.03,.91,strikeDamage);
        float split = 1.-smoothstep(.16+width*.24,.24+width*.26,cleft.g+.21*(rock.a-.5));
        float broken = smoothstep(.62-width*.54,.75-width*.54,grit.r);
        float core = split * broken;
        granite *= 1.-.92*core;
        granite += vec3(.206,.121,.047)*smoothstep(.55,.76,cleft.g)*broken;
        relief -= .04*core;
        `:''}
        // Colour and grain come from the scan. The procedural strata tint it
        // and carry the fractures.
        float worth=dot(granite,vec3(.2126,.7152,.0722));
        vec3 strain=clamp(granite/max(.02,worth),.62,1.45)*(.5+2.2*smoothstep(.01,.42,worth));
        vec3 q=vec3(mod(p.x,48.),p.y,mod(p.z,48.));
        soilStart(q.xz,length(vViewPosition));
        float mossy=smoothstep(.45,.95,landN.y+.5*(cloud.r-.5))*smoothstep(.4,.62,cloud.a);
        face(L_CLIFF,q,landN,1.-.8*mossy,${shield?'mix(vec3(.98,1.3,2.05),vec3(.78,1.17,2.1),smoothstep(.35,.65,cloud.b))':'vec3(.74,.8,.92)'}*strain);
        face(L_MOSS,q,landN,mossy,vec3(.85,.95,.78)*strain);
        soilEnd();
        diffuseColor.rgb *= soilC * (1.-.5*damp);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor = mix(clamp(soilR*1.15,.3,1.),.29,damp);`)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+bump+'\nnormal=normalize(normal+mat3(viewMatrix)*soilN*1.1);')
  }
  return material
}

export function slopeNormal(t,x,z,r=.29){
  return vec(t.height(x-r,z)-t.height(x+r,z),2*r,t.height(x,z-r)-t.height(x,z+r)).normalize()
}

// Positive Y of the cluster points out from the rock face. On a near-cliff
// the low profile, sunken heel and continuous mineral strata make it part
// of the outcrop. Keep its centre on the actual mineable node.
export function placeBoulder(temp,n,ground,normal){
  const slope=T.MathUtils.smoothstep(normal.y,.22,.95)
  const crest=T.MathUtils.smoothstep(ground,8,13)*(1-T.MathUtils.smoothstep(Math.abs(n.z),5,10))
  temp.position.set(n.x,ground,n.z).addScaledVector(normal,-(.135+.13*crest)*n.s)
  temp.quaternion.setFromUnitVectors(up,normal)
  temp.rotateY(n.id*2.71)
  temp.scale.set(n.s*(.84+slope*.16)*(1-.24*crest),n.s*(.52+.53*slope)*(1-.39*crest),n.s*(.73+.27*slope)*(1-.24*crest))
}

// Shallow facets, talus and gravel. Slivers on steep rock are constrained
// to a narrow band at the surface, and cleared if an excavation clips it.
// None of this detail participates in the terrain raycast or density field.
export function scatterStone(t,quality,material,bed,addPatch) {
  const rand=seeded(5831), low=quality==='low'
  const chips=addPatch('Lakeshore shale',block(148,false,5),material,low?27:42,true)
  const gravel=addPatch('Trail gravel',block(4628,false,3),material,low?9:13,false)
  const spalls=[737,851,919].map(s=>addPatch('Exposed ledges',plate(s),bed,low?39:53,true))
  const m=new T.Matrix4(), temp=new T.Object3D(), color=new T.Color()
  function deposit(batch,x,y,z,n,angle,w,h,d,r,light){
    temp.position.set(x,y,z).addScaledVector(n,-h*.23)
    temp.quaternion.setFromUnitVectors(up,n)
    temp.rotateY(angle)
    temp.scale.set(w,h,d)
    temp.updateMatrix()
    batch.add(temp.matrix,color.setRGB(light,light*.969,light*.93),r)
  }
  for(let i=0;i<(low?9100:16400);i++){
    const x=(rand()-.5)*127,z=(rand()-.5)*132,y=t.height(x,z)
    if(y<-.29||y>1.2)continue
    const n=slopeNormal(t,x,z,.2)
    if(n.y<.52||noise(x*.36,z*.33)<.33)continue
    const w=(.042+.26*rand()**2)*(1.24-y*.45)
    deposit(chips,x,y,z,n,rand()*turn,w,w*(.36+.52*rand()),w*(.49+.39*rand()),w,.74+rand()*.54)
  }
  for(let i=0;i<(low?290:670);i++){
    const z=15+rand()*22,x=(rand()-.5)*4,y=t.height(x,z)
    if(y<.16||noise(x*1.35,z*1.4)<.32)continue
    const w=.012+.063*rand()**3
    deposit(gravel,x,y,z,slopeNormal(t,x,z),rand()*turn,w,w*.54,w*.83,w,.62+rand()*.82)
  }

  const axis=vec(.238,1,-.208)
  for(let i=0;i<(low?1680:2890);i++){
    const x=(rand()-.5)*82,z=(rand()-.5)*19,y=t.height(x,z)
    if(y<-.07||noise(x*.39,z*.42)<.39)continue
    const n=slopeNormal(t,x,z)
    if(n.y>.66)continue
    const u=vec().crossVectors(axis,n).normalize()
    const v=vec().crossVectors(u,n)
    const w=.37+rand()**1.7*1.39, h=.161+.067*rand(), d=w*(.26+.51*rand())
    // Reject convex folds which would leave a free end hanging in air.
    const origin=vec(x,y,z).addScaledVector(n,-.118)
    let seated=true
    for(const s of [u,v]) for(const sign of [-1,1]){
      const q=origin.clone().addScaledVector(s,(s===u?w:d)*sign*.81)
      const depth=t.density(q.x,q.y,q.z)
      if(depth>-.013||depth<-.33)seated=false
    }
    if(!seated)continue
    u.applyAxisAngle(n,(rand()-.5)*.41)
    v.crossVectors(u,n)
    m.makeBasis(u,n,v).scale(vec(w,h,d)).setPosition(origin)
    const light=.94+.17*rand()
    spalls[i%3].add(m,color.setRGB(light,light,light),w)
  }
}

// A thin lens of exposed stone and a few trailing shoots follow the base
// of cliff pines. Compute the basis from the live normal as cuts can change
// which way a root overhangs. A carved-away root takes its shelf with it.
export function rootShelves(scene,t,nodes,material,instances,foliage){
 const ledge=instances(scene,plate(7839),material,nodes.length*3,true,'Root ledges')
 const ferns=instances(scene,foliage.geometry,foliage.material,nodes.length,true,'Rock polypody')
 const bank=vec(),u=vec(),v=vec(),pos=vec(),scale=vec()
 const m=new T.Matrix4(),tint=new T.Color()
 function reset(){ledge.count=ferns.count=0}
 function anchor(n,ground,normal){
  u.crossVectors(up,normal).normalize()
  u.applyAxisAngle(normal,.13*sin(n.id*4.28)-.12)
  v.crossVectors(u,normal)
  bank.set(n.x,ground,n.z)
  for(let i=-1;i<=1;i++){
   const reach=n.s*(i===0?.69:.37)
   pos.copy(bank).addScaledVector(u,i*.64*n.s).addScaledVector(v,.19+.14*(i+1))
   const depth=t.density(pos.x,pos.y,pos.z)
   if(Math.abs(depth)>.24)continue
   pos.addScaledVector(normal,-depth-.093)
   if(t.density(pos.x,pos.y,pos.z)>-.012)continue
   scale.set(reach,.254-.048*Math.abs(i),.39+.115*cos(n.id*4.1+i))
   m.makeBasis(u,normal,v).scale(scale).setPosition(pos)
   ledge.setMatrixAt(ledge.count,m)
   tint.setRGB(.82,.87,.69).multiplyScalar(.87+.13*sin(4*i+n.id))
   ledge.setColorAt(ledge.count++,tint)
  }
  pos.copy(bank).addScaledVector(normal,.038)
  m.makeBasis(u,normal,v).scale(scale.set(1.33*n.s,.62,.94*n.s)).setPosition(pos)
  ferns.setMatrixAt(ferns.count,m)
  tint.setRGB(.78,1.03,.58).multiplyScalar(.92+.34*sin(n.id*4.1))
  ferns.setColorAt(ferns.count++,tint)
 }
 return {reset,anchor,ledge,ferns}
}
