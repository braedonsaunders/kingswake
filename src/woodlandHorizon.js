import {treeDye,treeTone} from './woodlandColour.js'
import {groveTops} from './groveTops.js'
import {exposure} from './seasonView.js'
import * as T from 'three'
import {field,groveCell,reserved,seedAt,spacing} from '../shared/grove.js'
import {shelter,movingAir,stipple} from './woodlandWind.js'
import {streetRandom} from '../shared/streets.js'
import {crownLean} from './crowns.js'

// Lighting a million distant leaves individually costs more than the
// water. Light the two sides of each rounded crown at its vertices and
// retain the self-shadow and transmitted colour in the portrait itself.
const vertex=/* glsl */`
 #include <common>
 #include <lights_pars_begin>
 #include <fog_pars_vertex>
 #include <logdepthbuf_pars_vertex>
 attribute vec4 stand;
 uniform vec4 frost;
 attribute vec4 portrait;
 varying vec2 leafUV;
 #ifdef GROVE
 varying vec4 overhead;
 varying vec2 lightAxis;
 #endif
 varying vec3 pigment;
 varying float coverage;
 varying float seed;
 uniform vec3 limits,aloft;
 const float leans[16]=float[16](${crownLean.map(v=>v.toFixed(2)).join()});
 ${treeDye}
 #ifdef GROVE
 // The eight mixed stands in tools/forest/bake, from white pine to oak.
 const vec3 standDye[8]=vec3[8](
  vec3(.99,.90,1.42),vec3(1.10,.96,1.30),vec3(1.10,.94,1.25),vec3(.87,.85,1.42),
  vec3(1.01,.92,1.29),vec3(.97,.89,1.28),vec3(1.03,.92,1.36),vec3(1.07,.94,1.26));
 #endif
 // Two rows of eight single trees above two rows of four groves.
 vec2 single(float form,float sx,float y){form=greenForm(form);return vec2((mod(form,8.)+.5+sx)*.125,(2.-step(7.5,form)+y)/3.);}
 ${shelter}
 void main(){
  vec3 delta=stand.xyz-cameraPosition;
  seed=fract(dot(stand.xz,vec2(.5271,.3263)));
  float range=length(delta.xz);
  vec3 right=vec3(-delta.z,0.,delta.x)/max(.01,range);
  float h=stand.w;
  float sx=position.x;
  float y=position.y;
  float shift=portrait.z;
  #ifdef GROVE
   bool islet=portrait.x>=8.;
   // Every tree and every grove hands over at a distance of its own, quickly.
   // All of them fading together leaves a shore of loose dots against the sky.
   float outer=1.-smoothstep(-70.,0.,range-limits.z*mix(.78,1.,seed)),mid=mix(limits.y,aloft.y,aloft.x);
   float inner=smoothstep(-16.,0.,range-mid*(islet?mix(mix(.5,.8,aloft.x),mix(.68,.96,aloft.x),seed):mix(mix(.54,.8,aloft.x),mix(.84,.99,aloft.x),seed)));
   float life=outer*inner;
   leafUV=islet?single(portrait.x-8.,sx,y):
    vec2((mod(portrait.x,4.)+.5+sx)*.25,(1.-step(3.5,portrait.x)+y)/6.);
   float foot=islet?.034:.28;
  #else
   shift=sin(2.*portrait.z)*3.;
   float inner=smoothstep(limits.x-8.,limits.x-3.,range+shift);
   float outer=1.-smoothstep(-16.,0.,range-limits.y*mix(.7,1.,seed));
   float life=inner*outer*(1.-aloft.x);
   leafUV=single(portrait.x,sx,y);
   float foot=.034;
  #endif

  vec3 world=delta+right*(sx*portrait.y);
  // The pictures stand up straight. Lean each one the way its own model
  // leans, so the crown stays put when one takes over from the other.
  #ifdef GROVE
   if(islet){
    float form=portrait.x-8.;
  #else
   {
    float form=portrait.x;
  #endif
    float lean=leans[int(form+.5)];
    vec2 axis=vec2(cos(portrait.z),-sin(portrait.z));
    world.xz+=(y-foot)*1.14*lean*axis*h/17.1;
   }
  #ifndef GROVE
   life*=1.-surveyCut(stand.xz)*smoothstep(.02,.21,y);
   world.xz+=heading*sway(stand.xz,h*y);
  #else
   if(islet)world.xz+=heading*sway(stand.xz,h*y);
  #endif
  coverage=life;
  // From above, a picture lies back until it hides the ground behind it.
  float down=clamp(-delta.y/max(1.,range),0.,1.5),lie=min(.92,down*1.15)*smoothstep(26.,90.,-delta.y)*(1.-aloft.x),rise=h*(y-foot);
  world.y+=rise*sqrt(1.-lie*lie*.72);
  world.xz+=normalize(delta.xz+vec2(1e-4))*rise*lie;
  #ifdef GROVE
   // Far groves are side portraits. At steep angles their projected
   // height collapses to a stripe. Roll them back into a crown patch.
   float top=islet?0.:smoothstep(.1,.37,down)*aloft.x;
   vec2 radial=vec2(right.z,-right.x);
   float width=abs(portrait.y);
   vec3 canopy=delta+right*(sx*width);
   canopy.xz+=radial*(y-.5)*width;
   canopy.y+=h*.42;
   world=mix(world,canopy,top);
   vec3 sunlight=vec3(.0,1.,.0);
   #if NUM_DIR_LIGHTS > 0
    sunlight=directionalLights[0].direction*mat3(viewMatrix);
   #endif
   vec2 slant=vec2(dot(sunlight,right),dot(sunlight.xz,radial));
   float clump=floor(seed*4.);
   overhead=vec4((vec2(sx+.5,y)+vec2(mod(clump,2.),floor(clump*.5)))*.5,top,portrait.x);
   lightAxis=slant;
  #endif
  vec4 mvPosition=vec4(mat3(viewMatrix)*world,1.);
  gl_Position=projectionMatrix*mvPosition;
  if(inner<=0.||outer<=0.||h<=0.)gl_Position=vec4(0.,0.,2.,1.);
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
  vec3 N=normalize(vec3(0.,.78,0.)+right*(sx*sign(portrait.y)*1.37)-normalize(delta)*.48);
  N=mat3(viewMatrix)*N;
  vec3 light=ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
   light+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.79);
  #endif
  #if NUM_DIR_LIGHTS > 0
   for(int i=0;i<NUM_DIR_LIGHTS;i++){
    float a=dot(N,directionalLights[i].direction);
    light+=directionalLights[i].color*(.12+max(0.,a)*.81);
   }
  #endif
  float face=y;
  #ifdef GROVE
   face=mix(y,.76,top);
   vec3 dye=islet?treeDye(portrait.x-8.,portrait.z):standDye[int(portrait.x)];
  #else
   vec3 dye=treeDye(portrait.x,portrait.z);
  #endif
  pigment=light*.3183*portrait.w*dye*mix(vec3(.38,.52,.67),vec3(1.35,1.36,1.14),face);
  #ifdef KW_FROST
   float species=mod(portrait.x,4.);
   if(species==1.||species==2.){
    pigment*=mix(vec3(1.),species==1.?vec3(4.3,1.15,.31):vec3(4.7,.47,.38),frost.x);
    pigment*=vec3(1.+.24*frost.w,1.+.4*frost.w,1.);
    coverage*=1.-.98*frost.y;
   }else pigment*=vec3(1.+.5*frost.z,1.+.17*frost.z,1.+.72*frost.z);
  #endif
 }`
const fragment=/* glsl */`
 uniform sampler2D sheet;
 #ifdef GROVE
 uniform sampler2D treeTops;
 #endif
 uniform vec4 frost;
 varying vec2 leafUV;
 #ifdef GROVE
 varying vec4 overhead;
 varying vec2 lightAxis;
 #endif
 varying vec3 pigment;
 varying float coverage;
 varying float seed;
 ${stipple}
 #include <fog_pars_fragment>
 #include <logdepthbuf_pars_fragment>
 void main(){
  #include <logdepthbuf_fragment>
  vec4 texel=texture2D(sheet,leafUV,-.4);
  vec2 dx=dFdx(leafUV*vec2(4096.,3072.)),dy=dFdy(leafUV*vec2(4096.,3072.));
  float lod=.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy))));
  #ifdef GROVE
   if(overhead.z>0.){
    vec4 crown=texture2D(treeTops,overhead.xy);
    vec3 hue=mix(vec3(.033,.1,.037),vec3(.082,.176,.031),step(.5,mod(overhead.w,4.))*step(mod(overhead.w,4.),2.5));
    float tone=max(.12,1.34*crown.r/max(.2,crown.a)-.16+.58*dot(crown.gb-.5*crown.a,lightAxis));
    texel=mix(texel,vec4(hue*tone,crown.a),overhead.z);
   }
  #endif
  if(texel.a*(1.+.2*lod)<.42||coverage<1.&&stipple(gl_FragCoord.xy,seed)>=coverage)discard;
  float turning=max(0.,texel.r-.69*texel.g);
  texel.rg+=vec2(-.88,.63)*turning;
  #ifdef KW_FROST
   float leafLight=dot(texel.rgb,vec3(.38,.51,.11));
   texel.rgb=mix(texel.rgb,leafLight*vec3(.84,1.48,.36),min(1.,frost.w*2.7));
   texel.rgb=mix(texel.rgb,leafLight*vec3(.64,1.08,.88)+.24*smoothstep(.095,.32,leafLight),frost.z);
  #endif
  gl_FragColor=vec4(texel.rgb*pigment,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`

function material(map,limits,aloft,group,clock){
 const m=new T.ShaderMaterial({
  name:group?'Forest skyline':'Tree portraits',
  uniforms:{...T.UniformsUtils.clone({...T.UniformsLib.lights,...T.UniformsLib.fog}),
   ...movingAir(clock),sheet:{value:map},limits:{value:limits},aloft:{value:aloft}},
  lights:true,fog:true,side:T.DoubleSide,
  defines:group?{GROVE:1}:{},vertexShader:vertex,fragmentShader:fragment
 })
 if(group)m.uniforms.treeTops={value:groveTops()}
 m.uniforms.frost=exposure(m)
 return m
}
function batch(tile,mat,values,props,low,high,margin){
 if(!values.length)return
 const geo=new T.InstancedBufferGeometry()
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
 geo.setAttribute('stand',new T.InstancedBufferAttribute(new Float32Array(values),4))
 geo.setAttribute('portrait',new T.InstancedBufferAttribute(new Float32Array(props),4))
 geo.instanceCount=values.length/4
 geo.boundingSphere=new T.Sphere(new T.Vector3(tile.x,(low+high)/2,tile.z),Math.hypot(tile.span*.71+margin,(high-low)*.5))
 const mesh=new T.Mesh(geo,mat)
 mesh.name=mat.name
 return mesh
}

// A 38 m sampling interval misses whole skerries. Index only small ring
// envelopes at load time, then resolve their actual stems on demand in
// the skyline tile. An island keeps its position and outline across the
// full passage, down to the last tree harvested by another player.
function isletIndex(chart,span){
 const table=new Map()
 for(let k=1;k<chart.coast?.length;k++){
  const ring=chart.coast[k]
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
  for(const [x,z] of ring){
   west=Math.min(west,x);east=Math.max(east,x)
   north=Math.min(north,z);south=Math.max(south,z)
   if((east-west)*(south-north)>32000)break
  }
  if((east-west)*(south-north)>32000)continue
  const box={ring,west,east,north,south}
  for(let i=Math.floor(west/span);i<=Math.floor(east/span);i++){
   for(let j=Math.floor(north/span);j<=Math.floor(south/span);j++){
    const key=i+65536*j
    if(!table.has(key))table.set(key,[])
    table.get(key).push(box)
   }
  }
 }
 return table
}

function contains(b,x,z){
 if(x<b.west||x>b.east||z<b.north||z>b.south)return false
 let inside=false
 for(let i=1;i<b.ring.length;i++){
  const p=b.ring[i-1],q=b.ring[i]
  if((p[1]>z)!==(q[1]>z)&&x<p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))inside=!inside
 }
 return inside
}

// The picture that suits a far stand: which of the eight groves it is, or
// none at all over fields, marsh, ponds and bare rock.
const stand={form:0,tall:0}
function standing(c,x,z,roll,pick){
 const m=c.mix(x,z),w=c.forest(x,z)
 const wooded=m[0]*(.45+.75*w.shut)+m[2]*.75+m[7]*.5+m[10]*.16+m[8]*(.12+.35*w.shut)+m[3]*.12+m[4]*.18+m[6]*.05
 if(roll>wooded*1.25||c.still(x,z)!==null)return false
 const leaf=w.leaf,needle=w.pine+w.jack+w.spruce+w.fir+w.cedar+w.larch,share=leaf/(leaf+needle+.05),clump=.6*field(x*.006,z*.006)+.4*pick
 const low=m[2]+m[3]+m[4]+m[7]*.4+m[8]*.4
 stand.form=m[2]+m[3]+m[4]>.5||w.cedar+w.larch>.42&&share<.5?5:share>.62?w.tall>15.5&&w.shut>.6?clump>.5?2:7:clump>.62?7:clump>.36?1:4:
  share>.36?clump>.6?7:clump>.32?0:1:w.spruce+w.fir>w.pine+w.jack?3:w.jack>w.pine*.8&&clump>.45?4:clump>.45?6:0
 stand.tall=(13+.95*w.tall)*(1-.34*Math.min(1,low))
 return true
}
function mark(n,values,props,offshore=false){
 n.slot=values.length/4
 n.tone=treeTone(n)
 n.shift=Math.sin(n.angle*2)*3
 values.push(n.x,n.y,n.z,n.height*1.14)
 props.push(n.form+(offshore?8:0),n.height*(.84+.05*Math.sin(n.angle*3))*(n.angle<3.14?-1:1),n.angle,n.tone)
}

export function horizon(chart,map,detail,quality,clock){
 const low=quality==='low',high=quality==='high'
 const far=high?5600:low?4230:4930,mid=high?530:low?355:462
 const limits=new T.Vector3(detail,mid,far),aloft=new T.Vector3(0,mid,0)
 const masses=material(map,limits,aloft,true,clock),singles=material(map,limits,aloft,false,clock)
 const cell=low?45:38
 const grid=28
 const islets=isletIndex(chart,cell*grid)
 function* skyline(tile){
  const values=[],props=[]
  let bottom=Infinity,top=-Infinity
  const boxes=islets.get(tile.i+65536*tile.j)
  if(boxes){
   const ids=[]
   const x0=tile.i*tile.span,x1=x0+tile.span,z0=tile.j*tile.span,z1=z0+tile.span
   let work=0
   for(const b of boxes){
    const within=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1&&contains(b,x,z)
    const first=Math.floor(Math.max(x0,b.west)/spacing),last=Math.floor(Math.min(x1,b.east)/spacing)
    const topRow=Math.floor(Math.max(z0,b.north)/spacing),end=Math.floor(Math.min(z1,b.south)/spacing)
    for(let i=first;i<=last;i++){
     for(let j=topRow;j<=end;j++){
      if(++work%32===0)yield
      const n=groveCell(chart,i,j,within)
      if(n?.type!=='tree')continue
      ids.push(n.id)
      mark(n,values,props,true)
      bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
     }
    }
   }
   if(ids.length)tile.ids=ids
  }
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    const seed=seedAt(i,j+137),random=streetRandom(seed)
    const x=(i+.08+.84*random())*cell,z=(j+.08+.84*random())*cell
    const coarse=chart.fast(x,z)
    if(coarse<.15||coarse>5.5&&(seed&3)===0)continue
    const y=chart.height(x,z)
    if(y<.59||reserved(chart,x,z,cell*.46))continue
    if(boxes?.some(b=>contains(b,x,z)))continue
    const patch=field(x*.006,z*.006),shade=.68+field(x*.011+9,z*.013)*.46
    const country=chart.country
    if(country&&!standing(country,x,z,random(),random()))continue
    const size=country?stand.tall*(.86+.4*random()):(24+random()*13)*(.77+.34*patch)
    const width=cell*(1.45+random()*.71)*(y<1.51?.68:coarse>5.5?1.11:1)
    values.push(x,y,z,size)
    props.push(country?stand.form:random()<.53?0:patch>.72?2:patch>.58?1:3,random()<.5?width:-width,random()*2-1,shade)
    bottom=Math.min(bottom,y-size*.28);top=Math.max(top,y+size)
   }
   if(i%2===0)yield
  }
  return batch(tile,masses,values,props,bottom,top,47)
 }
 function* woodlot(tile){
  const values=[],props=[],nodes=[]
  let bottom=Infinity,top=-Infinity
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    const n=groveCell(chart,i,j)
    if(!n)continue
    nodes.push(n)
    if(n.type==='rock')continue
    mark(n,values,props)
    bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
   }
   if(i%2===0)yield
  }
  tile.nodes=nodes
  return batch(tile,singles,values,props,bottom,top,11)
 }
 return {skyline,woodlot,aloft,mid,range:mid+14,far,midSpan:grid*spacing,farSpan:grid*cell}
}
