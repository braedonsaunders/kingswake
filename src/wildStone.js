import * as T from 'three'
import {geologyFields} from './geologyFields.js'

const side=512
function texture(bytes) {
  const map = new T.DataTexture(new Uint8Array(bytes.buffer), side, side)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// Both sides of the crossing use the same three immutable fields. Bake
// during the title screen, outside the draw loop, and transfer ownership
// of the pixel buffers without copying. Headless mesh tests use the same
// generator synchronously if no Worker is available.
let maps,ready
function install([rock,grain,shale]){
 if(maps)return
 const shingle=texture(shale)
 shingle.anisotropy=2
 maps={joints:{value:texture(rock)},minerals:{value:texture(grain)},shingle:{value:shingle}}
}
export function warmStone(){
 if(maps||typeof Worker==='undefined')return
 return ready??=new Promise(resolve=>{
  let worker
  const done=()=>{worker?.terminate();resolve()}
  try{
   worker=new Worker(new URL('./geologyWorker.js',import.meta.url),{type:'module'})
   worker.onmessage=event=>{install(event.data);done()}
   worker.onerror=done
  }catch{done()}
 })
}
export function stoneMaps(){
 if(!maps)install(geologyFields())
 return maps
}

export const geology = /* glsl */`
  uniform sampler2D minerals;
  uniform sampler2D joints;
  vec4 projectStone(sampler2D field, vec3 p, vec3 weights) {
    return texture2D(field, p.zy) * weights.x
         + texture2D(field, p.xz) * weights.y
         + texture2D(field, p.xy) * weights.z;
  }
  vec4 stratum(vec3 q, vec3 weights, out vec3 gradient) {
    vec4 x = texture2D(joints, q.zy);
    vec4 y = texture2D(joints, q.xz);
    vec4 z = texture2D(joints, q.xy);
    gradient = weights.x * vec3(0.,x.b-.502,x.r-.502)
             + weights.y * vec3(y.r-.502,0.,y.b-.502)
             + weights.z * vec3(z.r-.502,z.b-.502,0.);
    return weights.x*x + weights.y*y + weights.z*z;
  }
`

export const granite = /* glsl */`
  vec3 weights = landN * landN;
  weights *= weights;
  weights /= max(dot(weights, vec3(1.)), 0.001);
  vec3 strike = vec3(p.x - p.y*.19 + p.z*.17, p.y + p.x*.238 - p.z*.208, p.z + p.y*.26 - p.x*.22);
  vec4 cloud = projectStone(minerals, strike*vec3(.034,.049,.034), weights);
  strike += vec3(.78*cloud.r, .68*cloud.r+.19*cloud.a, .74*cloud.r);
  vec3 bedSlope, fineSlope;
  vec4 bed = stratum(strike*vec3(.046,.056,.046), weights, bedSlope);
  vec4 rock = stratum(strike*vec3(.17,.237,.17)+.63, weights, fineSlope);
  // Cross-cutting steep faults break the inclined bedding into stacks.
  vec4 fault = projectStone(joints, vec3(strike.x-.36*p.y,p.y+.1*p.z,strike.z+.21*p.y)*vec3(.071,.018,.071)+.32,weights);
  float crack = 1.-smoothstep(.12,.43,fault.g+.12*(rock.g-.5));
  vec3 stoneSlope = .78*bedSlope + .31*fineSlope;
  vec4 grit = projectStone(minerals, p*.63, weights);
  float grain = grit.b-.5;
  float coarse = grit.a-.5;
  float mottling = .52*cloud.r + .28*rock.a + .2*grit.r;
  float oxide = smoothstep(.26,.76, .52*cloud.r + .33*bed.a + .15*rock.a);
  float lamina = smoothstep(.25,.72,cloud.a*.47 + rock.a*.34 + grit.a*.19);
  float mica = smoothstep(.51,.7,grit.g*.61 + grit.b*.39);
  float felsic = smoothstep(.53,.72, cloud.a*.47 + grit.a*.3 + rock.a*.23);
  float seam = (1.-smoothstep(.004,.031,abs(rock.a-.626+.045*grain))) * smoothstep(.38,.66,cloud.r);
  vec3 granite = mix(vec3(.115,.132,.158), vec3(.323,.272,.227), oxide);
  granite *= .69 + .5*lamina + .29*grain - .24*mica;
  granite += vec3(.18,.152,.125)*(seam + felsic + .46*smoothstep(.77,.94,grit.b));
  float rockRelief = .0045*grit.a + .0015*grit.g + .00085*grain;
  float faces = (.13 + 1.64*bed.g) * (.58 + .78*rock.g) * (.81+.37*fault.g-.42*crack*smoothstep(.22,.74,bed.a));
  float wetLine = p.y + .155*(grit.r-.5) + .23*(rock.a-.5);
  float film = 1.-smoothstep(.025,.37,wetLine);
  float seepage = smoothstep(.54,.71,fault.a+.06*grain) * smoothstep(.16,.55,.86-bed.g)
                * (1.-smoothstep(.43,3.91,wetLine)) * (1.-smoothstep(.23,.61,abs(landN.y)));
  float damp = max(film,.73*seepage);
  float colony = uncut * smoothstep(.25,.52,wetLine) *
      smoothstep(.512,.69, .33*cloud.r + .36*rock.a + .31*bed.a + landN.y*.06);
  float lace = .54*grit.r + .33*grit.g + .13*grit.b;
  float lichen = colony * smoothstep(.511,.628,lace+.12*grain);
  vec3 patina = mix(vec3(.077,.12,.049),vec3(.391,.396,.209),smoothstep(.53,.734,lace));
  patina *= .94+.42*grain+.64*coarse;
  granite = mix(granite, patina, .86*lichen);
  granite *= faces;
`

export const bump = /* glsl */`
  vec3 tilt = mat3(viewMatrix) * stoneSlope * stoneAmount;
  normal = normalize(normal - (tilt - normal*dot(normal,tilt)));
  vec3 dx = dFdx(-vViewPosition);
  vec3 dy = dFdy(-vViewPosition);
  vec3 r1 = cross(dy, normal);
  vec3 r2 = cross(normal, dx);
  float det = dot(dx, r1);
  vec3 grad = (dFdx(relief) * r1 + dFdy(relief) * r2) * sign(det);
  normal = normalize(normal - grad / max(.0000001, max(abs(det), length(grad)*3.8)));
`
