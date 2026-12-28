import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {geology, granite, bump, stoneMaps} from './wildStone.js'
import {earthGLSL,earthUniforms} from './earth.js'

const vec = (x,y,z) => new T.Vector3(x,y,z)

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

// The scan is of brown sandstone. The lake lies on pink and grey gneiss.
export function rockMaterial(damage=0) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  const declarations='varying vec3 vRockPosition; varying vec3 vRockNormal;\n'
  material.customProgramCacheKey=()=>damage?'Cracked ironstone':'Stone'
  material.onBeforeCompile=shader=>{
    if(damage)shader.uniforms.strikeDamage={value:damage}
    Object.assign(shader.uniforms,stoneMaps(),earthUniforms())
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
        float stoneAmount = .58;
        vec4 chips = projectStone(joints,p*vec3(.78,1.05,.78)+.71,weights);
        vec4 crystal = projectStone(minerals,p*2.51,weights);
        float vein = 1.-smoothstep(.006,.057,abs(grit.a-.57+.08*(crystal.a-.5)));
        float quartz = smoothstep(.48,.78,crystal.b*.4+crystal.g*.42+chips.a*.18);
        granite += vec3(.164,.153,.132)*(quartz + vein*smoothstep(.42,.7,chips.a));
        granite *= (.32+1.23*chips.g)*(.67+.6*crystal.b);
        relief += .0008*crystal.g+.002*chips.g;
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
        face(L_CLIFF,q,landN,1.-.8*mossy,mix(vec3(.98,1.3,2.05),vec3(.78,1.17,2.1),smoothstep(.35,.65,cloud.b))*strain);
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
