import {snowOn,meadow,weathering} from './seasonView.js'
import * as T from 'three'
import {field,reserved,seedAt} from '../shared/grove.js'
import {streetRandom} from '../shared/streets.js'
import {square} from '../shared/lakeside.js'
import {plate,leafy,grassDye} from './foliage.js'
import {weathered} from './wildRocks.js'
import {lowGrowth,litter,mapleLitter} from './woodlandLitter.js'
import {pool} from './woodlandNear.js'
import {wrack} from './woodlandWrack.js'
import {parting,stipple,whim} from './woodlandWind.js'
import {undergrowth,plant} from './undergrowth.js'
import {lotAt} from '../shared/farmland.js'
import {standAt} from '../shared/forestStand.js'

const {sin,cos,min,max,abs,floor}=Math
const {smoothstep}=T.MathUtils
// Plants lie shuffled within their tile, so that one that is made late can fill
// in all over instead of from one edge.
const STRIDE=241
const vertex=/* glsl */`
 attribute vec4 stem;
 attribute vec4 spray;
 attribute vec4 panel;
 attribute float petal;
 uniform float sides,dryGrass;
 uniform vec3 eye;
 uniform float breeze;
 uniform vec2 heading;
 uniform vec3 reach;
 uniform vec4 hush;
 uniform vec3 paws[4];
 uniform float copse;
 varying float keep;
 varying float seed;
 ${parting}
 ${whim}
`
const growth=/* glsl */`
 vec3 transformed=stem.xyz;
 vec2 side=spray.xy;
 // Crops seen from afar stand aside for the finer rows around your feet.
 float k=mod(spray.z,32.);
 float h=stem.w;
 // Where another year is coming through, this one lies down.
 vec2 lay=stem.xz-hush.xy;
 float laid=hush.w>0.?hush.w*(1.-smoothstep(hush.z*.7,hush.z,length(lay))):0.;
 if(distance(eye.xz,stem.xz)<14.){
  for(int i=0;i<4;i++){
   vec2 foot=stem.xz-paws[i].xy;
   float trail=paws[i].z*(1.-smoothstep(.22,1.44,dot(foot,foot)));
   if(trail>laid){laid=trail;lay=foot;}
  }
 }
 float stood=h;h*=1.-.8*laid;
 vec2 away=stem.xz-eye.xz;
 float range=length(vec3(away,max(0.,eye.y-stem.y-2.5)));
 // The tufts at your feet thin out over the same belt in which the broad ones
 // beyond them come up. Only the bushes stay whole until near the end of theirs.
 float whose=whim(stem.xz),far=reach.x;
 float growth=1.-(reach.z<=0.&&far>60.?gone(whose,far*.5,far,far*.1,range):reach.z>0.?gone(whose,far*.34,far*.98,far*.12,range):gone(whose,far*.32,far*.97,far*.16,range));
 if(k<4.)growth*=gone(whose,reach.y*.3,reach.y*.86,reach.y*.18,length(away));
 if(reach.z>0.)growth*=gone(whose,reach.z*.32,reach.z*.97,reach.z*.16,range);
 if(spray.z>31.5&&spray.z<63.5)growth*=gone(whose,11.,31.,5.,range);
 // Young trees have a model of their own from here in.
 keep=k==14.||k==15.?smoothstep(copse-4.,copse,length(away)):1.;seed=fract(dot(stem.xz,vec2(.5271,.3263)));
 if(keep<=0.)growth=0.;
 vec2 across=vec2(side.y,-side.x);
 vec3 card=vec3(position.x,position.y,position.z);
 vec2 axis=panel.xy,shift;
 float foot=panel.z,lean=panel.w;
 // Heath and juniper grow as cushions: petals leaning out around a middle.
 bool cushion=k>20.5&&k<24.5||k==10.;
 if(cushion){
  float a=petal*1.2566,mid=step(4.5,petal),u=uv.x-.5;
  vec2 away_=vec2(cos(a),sin(a))*(1.-mid);
  axis=vec2(-sin(a),cos(a));
  card=vec3(axis.x*u*.74,position.y*mix(.66,1.,mid),axis.y*u*.74);
  shift=away_*(.22-.14*position.y);
 }else{
  if(petal>sides-.5)growth=0.;
  // A young tree has one stem, and the pictures of it cross there.
  if(k==14.||k==15.){card.xz=axis*(uv.x-.5)*1.12;foot=lean=0.;}
  card.xz*=mix(.73,1.14,position.y);
  shift=vec2(-axis.y,axis.x)*(foot+lean*position.y);
 }
 vec2 dx=(card.x*side+card.z*across)*mix(.16,1.,growth);
 // Look along a sloping frond from above and it becomes a line. Test
 // against its plane at eye height so those edges fold away too.
 vec2 along=axis.x*side+axis.y*across;
 float span=length(along),rise=(eye.y-stem.y+.058+.045*h)/max(.05,1.045*h);
 float facing=abs(along.x*away.y-along.y*away.x-(foot+lean*rise)*span*span)/max(.05,length(away)*span);
 float fold=mix(1.,smoothstep(.04,.21,facing),smoothstep(.4,1.2,range)*(cushion?.0:1.));
 dx=(dx+(shift.x*side+shift.y*across)*growth)*fold;
 vec2 phase=stem.xz*.53;
 float wave=.5+.5*sin(dot(phase,vec2(.72,-.46))-breeze*1.47+sin(phase.y*.49+breeze*.65));
 float ripple=sin(3.21*phase.x+phase.y-breeze*3.25);
 // What comes up to the chest is walked through, not over: it leans out of the way.
 float tall=smoothstep(.69,1.2,h);
 float tip=card.y*growth*smoothstep(0.,.3,fold);
 transformed.xz+=dx+tip*tip*h*(.071*heading*wave+.027*vec2(heading.y,-heading.x)*ripple);
 float push=tip*(1.-smoothstep(.15,.97,range))*(1.-tall);
 if(tall>0.)transformed.xz+=parted(stem.xz,tip*h)*tall;
 transformed.xz+=away*push;
 // Looked down on, a plant leans back to show its face.
 float dive=smoothstep(.42,.9,(eye.y-stem.y)/max(1.,length(stem.xyz-eye)))*smoothstep(6.,14.,range);
 transformed.xz+=away/max(.1,length(away))*tip*h*dive*.95;
 transformed.y+=tip*h*(1.-.45*dive)-.058-.267*push-.045*h*(1.-card.y);
 if(laid>0.)transformed.xz+=lay/max(1.,length(lay))*tip*tip*stood*laid*.55;
 if(h<=0.||growth<=0.)transformed=stem.xyz-vec3(0.,.3,0.);
`

function fieldMaterial(map,clock,reach,sides,from=0,hashed=true,copse=0){
 const base=new T.MeshLambertMaterial({map,alphaTest:.36,side:T.DoubleSide,vertexColors:true})
 const depth=new T.MeshDepthMaterial({map,alphaTest:.36,side:T.DoubleSide})
 for(const m of [base,depth]){
  leafy(m)
  if(hashed&&m===base)m.defines.HASHED=1
  m.customProgramCacheKey=()=> 'Woodland • herbs'
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{dryGrass:meadow,breeze:clock.time,eye:clock.contact,heading:clock.heading,paws:clock.paws,hush:clock.hush,reach:{value:new T.Vector3(reach,clock.grassRange.value.z,from)},sides:{value:sides},copse:{value:copse}})
   shader.vertexShader=vertex+shader.vertexShader
    .replace('#include <uv_vertex>',`#include <uv_vertex>
     // Stubble is the foot of the straw, and nothing above it.
     if(mod(spray.z,32.)==26.&&stem.w<.3)vMapUv.y*=.32;
     vMapUv=(clamp(vMapUv,.006,.994)+vec2(mod(spray.z,4.),floor(mod(spray.z,32.)*.25)))*vec2(.25,.125);`)
    .replace('#include <color_vertex>',`#include <color_vertex>
     vColor.rgb*=spray.w;
     // No two of a kind are the same green, and some always go first.
     float own=fract(sin(dot(floor(stem.xz*7.),vec2(12.9898,78.233)))*43758.5453),drift_=.5+.5*sin(stem.x*.21+2.*sin(stem.z*.17));
     vColor.rgb*=mix(vec3(.77,.81,1.11),vec3(1.22,1.01,.83),own*.58+drift_*.42)*(.79+.34*drift_);
     float variety=mod(spray.z,32.);
     if(variety<4.||variety==25.)vColor.rgb*=${grassDye};
     // Olive bracken, blue-green woodland ferns and young conifers.
     else if(variety==4.)vColor.rgb*=vec3(1.12,.98,.91);
     else if(variety==31.)vColor.rgb*=vec3(.92,.94,1.13);
     else if(variety==14.)vColor.rgb*=vec3(.85,.88,1.27);
     else if(variety==15.)vColor.rgb*=vec3(1.,.96,1.19);
     if(variety==26.)vColor.rgb*=vec3(1.1,.95,.72);
      if(spray.z>=63.5)vColor.rgb*=vec3(1.48,.52,1.18);`)
    .replace('#include <begin_vertex>',growth)
   shader.fragmentShader='varying float keep;\nvarying float seed;\n'+stipple+shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
    if(keep<1.&&stipple(gl_FragCoord.xy,seed)>=keep)discard;`)
   if(m===base)shader.fragmentShader=shader.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
     float d2=dot(vViewPosition,vViewPosition);
     if(d2<.64&&stipple(gl_FragCoord.xy,seed+.61)<1.-smoothstep(.2,.64,d2))discard;
     // Retain the fine tips of distant rushes as the mip footprint widens.
     float distant=smoothstep(12.,43.,length(vViewPosition));
     #ifdef HASHED
      // Once a blade is thinner than a pixel, keep as many pixels as there is
      // blade. Anything else grows into a solid bush or thins to nothing.
      float chance=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec2 fx=dFdx(vMapUv)*vec2(2048.,4096.),fy=dFdy(vMapUv)*vec2(2048.,4096.);
      float mip=smoothstep(.4,1.9,.5*log2(max(1.,max(dot(fx,fx),dot(fy,fy)))));
      if(mip>0.)diffuseColor.a=.36+mix(diffuseColor.a-.36,texture2D(map,vMapUv).a*1.35-.03-chance*.95,mip);
      // Straw is straw-coloured, not lemon, however the sun comes through it.
      float straw=smoothstep(.78,1.02,diffuseColor.r/max(.001,diffuseColor.g));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.83,.79,1.08),straw);
     #else
      diffuseColor.a*=1.+.81*distant;
     #endif`)
    .replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal*=faceDirection;')
  }
 }
 snowOn(base,true)
 return {base,depth}
}

function tuftGeometry(stems,sprays,tile,lo,hi,sides,cards){
 const geo=new T.InstancedBufferGeometry()
 const pos=[],norm=[],color=[],uv=[],panel=[],petal=[],indices=[]
 for(let i=0;i<cards;i++){
  const turn=sides===2?i*1.72:i*2.0944,k=i*4,c=cos(turn),s=sin(turn)
  for(const y of [0,1])for(const d of [-1,1]){
   const w=.5*d
   pos.push(w*c,y,w*s)
   norm.push(w*c,.91,w*s)
   uv.push(.5+w,y)
   color.push(y?1.12:.074,y?1.03:.092,y?1.09:.078)
   panel.push(c,s,sides===2?0:.06,sides===2?.17:.28);petal.push(i)
  }
  indices.push(k,k+2,k+1,k+2,k+3,k+1)
 }
 for(const [k,a] of [['position',pos],['normal',norm],['color',color],['uv',uv],['panel',panel],['petal',petal]])geo.setAttribute(k,new T.Float32BufferAttribute(a,{uv:2,panel:4,petal:1}[k]||3))
 geo.setIndex(indices)
 geo.setAttribute('stem',new T.InstancedBufferAttribute(new Float32Array(stems),4))
 geo.setAttribute('spray',new T.InstancedBufferAttribute(new Float32Array(sprays),4))
 geo.instanceCount=stems.length/4
 geo.boundingSphere=new T.Sphere(new T.Vector3(tile.x,(lo+hi)*.5,tile.z),Math.hypot(tile.span*.71+2,(hi-lo)*.5+2))
 return geo
}

export function understory(chart,quality,clock,copse=0){
 // Generate the same native cover before and after a tile is unloaded.
 // Excavation and foundations mask it separately in clearPlants().
 const native=chart.source||chart,country=native.country
 const high=quality==='high',low=quality==='low'
 const span=15,reach=high?37:low?25:33
 const count=low?17:high?28:24
 const map=plate('herbs')
 const sides=country&&!low?3:2
 const {base,depth}=fieldMaterial(map,clock,reach,sides,0,!low,copse)
 // Nothing but moss takes root in the face of a cliff.
 const wall=(x,z,y)=>abs(native.height(x+.6,z)-y)>.72||abs(native.height(x,z+.6)-y)>.72
 const band=high?171:low?96:135
 const shrubs=fieldMaterial(map,clock,band,sides,0,!low,copse)
 // Between the two: fewer and broader tufts of just the same plants, so that a
 // hillside is as green across the bay as it is underfoot.
 const wide=30,out=high?118:low?52:88,rare=low?20:high?31:27,far=fieldMaterial(map,clock,out,2,reach,!low)
 function* meadow(tile){
  const stems=[],sprays=[],rnd=streetRandom(seedAt(tile.i,tile.j+91)),step=wide/rare
  if(!country||rows(tile.x,tile.z))return
  let lo=Infinity,hi=-Infinity
  for(let o=0;o<rare*rare;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(rare*rare)
   const x=tile.i*wide+(i%rare+rnd())*step,z=tile.j*wide+(floor(i/rare)+rnd())*step,a=rnd()*6.28318,pick=rnd(),size=rnd(),roll=rnd()
   if(native.fast(x,z)<-2||reserved(native,x,z,0,true))continue
   const y=native.height(x,z);if(y<-1.2||!undergrowth(country,x,z,y,false,pick,size,roll)||wall(x,z,y))continue
   stems.push(x,y,z,plant.high*1.12);sprays.push(plant.wide*1.62*cos(a),plant.wide*1.62*sin(a),plant.kind+(plant.fire?64:0),plant.light);lo=min(lo,y);hi=max(hi,y+plant.high)
  }
  if(!stems.length)return
  const geo=tuftGeometry(stems,sprays,tile,lo,hi,2,2);tile.heights=Float32Array.from({length:geo.instanceCount},(_,i)=>stems[4*i+3])
  const m=new T.Mesh(geo,far.base);m.name='Meadow across the way';m.receiveShadow=!low;m.customDepthMaterial=far.depth;return m
 }
 function* thickets(tile){
  const stems=[],sprays=[]
  const rnd=streetRandom(seedAt(tile.i,tile.j+17))
  // Standing corn needs a closer stand than bushes do.
  const field_=country?.mix(tile.x,tile.z)[5]>.4,n=field_?low?26:38:22,step=tile.span/n
  let lo=Infinity,hi=-Infinity
  for(let o=0;o<n*n;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(n*n)
   const x=tile.i*tile.span+(i%n+rnd())*step
   const z=tile.j*tile.span+(floor(i/n)+rnd())*step
   if(native.fast(x,z)<-3.4)continue
   if(country){
    const y=native.height(x,z),a=rnd()*6.28318,pick=rnd(),size=rnd(),roll=rnd()
    if(y<-1.4||!undergrowth(country,x,z,y,true,pick,size,roll)||reserved(native,x,z,0,true)||wall(x,z,y))continue
    const crop=plant.kind===26||plant.kind===27||plant.kind===2&&field_
    if(field_&&!crop&&rnd()>.36)continue
    stems.push(x,y,z,plant.high)
    sprays.push(plant.wide*cos(a),plant.wide*sin(a),plant.kind+(crop?32:plant.fire?64:0),plant.light)
    lo=min(lo,y);hi=max(hi,y+plant.high)
    continue
   }
   const moisture=field(x*.129-z*.084,z*.119+x*.058)
   const growth=field(x*.063-11,z*.071)
   if(moisture<.31&&growth<.58)continue
   const y=native.height(x,z)
   if(y<-.46||reserved(native,x,z,0,true))continue
   const a=rnd()*6.28318,pick=rnd(),size=rnd()
   let k,h,w
   if(y<.52){
    if(moisture<.42)continue
    k=size<.21?13:12
    w=1.54+1.22*pick
    h=(.82+size*.61)*(.67+.68*moisture)
   }else{
    if(pick>.17+smoothstep(growth,.35,.9)*.64)continue
    k=moisture<.28?pick<.32?14:15:moisture>.81?10:growth>.63?8:9
    h=k>=14?1.43+size*2.05:.46+1.25*size
    w=k>=14?h*.92:.97+size*1.15
   }
   stems.push(x,y,z,h)
   sprays.push(w*cos(a),sin(a)*w,k,.55+growth*.39)
   lo=min(lo,y);hi=max(hi,y+h)
  }
  if(!stems.length)return
  return patch(tile,stems,sprays,lo,hi,shrubs.base,shrubs.depth)
 }
 function patch(tile,stems,sprays,lo,hi,material,shadow){
  // Only a tile with heath on it pays for the extra petals.
  let heath=false
  for(let i=2;i<sprays.length&&!heath;i+=4){const k=sprays[i];heath=k>20&&k<25||k===10}
  const geo=tuftGeometry(stems,sprays,tile,lo,hi,sides,heath?6:sides)
  tile.heights=Float32Array.from({length:geo.instanceCount},(_,i)=>stems[4*i+3])
  const m=new T.Mesh(geo,material)
  m.name='Bracken, meadow and marsh'
  m.receiveShadow=!low
  m.customDepthMaterial=shadow
  return m
 }
 // Nothing loose stays on a rock face.
 const sheer=(x,y,z)=>abs(native.height(x+.45,z)-y)+abs(native.height(x,z+.45)-y)>.5
 const rows=(x,z)=>country&&country.mix(x,z)[5]>.5
 function* seed(tile){
  const stems=[],sprays=[],stones=[],leaves=[],pads=[]
  const rnd=streetRandom(seedAt(tile.i,tile.j))
  let lo=Infinity,hi=-Infinity
  const step=span/count
  const tileStand=country?standAt(country,tile.x,tile.z,native.height(tile.x,tile.z)):null
  const leafCut=tileStand?.strength>.35?(tileStand.kind==='sugar_bush'||tileStand.kind==='birch_hill'?.16:tileStand.kind==='hemlock_dark'||tileStand.kind==='burn'?.88:.45):.45
  // Dense but discontinuous. Groups of the same species follow boggy
  // hollows and dry openings across tile boundaries in world coordinates.
  for(let o=0;o<count*count;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(count*count)
   let x=tile.i*span+(i%count+rnd())*step
   let z=tile.j*span+(floor(i/count)+rnd())*step
   if(rows(tile.x,tile.z)){
    // Drilled in rows, as the shader ploughs them.
    const l=lotAt(x,z)
    if(l.crop<2){const v=l.across?x:z,r=(Math.round(v*8.2/6.28318-.25)+.25)*6.28318/8.2+(v-Math.round(v))*.12;if(l.across)x=r;else z=r}
   }
   if(native.fast(x,z)<-4||reserved(native,x,z,0,true))continue
   const y=native.height(x,z)
   if(country){
    if(y<-1.4)continue
    const a=rnd()*6.28318,pick=rnd(),scale=rnd(),roll=rnd(),m=country.mix(x,z),pool=country.still(x,z),dry=y-(pool??0)
    const stony=m[0]*.08+m[8]*.16+m[9]*.05+m[2]*.03+m[7]*.05+(dry<.5&&dry>-.4?.34*(1-m[1]-m[3]-m[4]-m[9]*.8):0)
    if(scale<stony&&(pool===null||dry>-.25)&&!sheer(x,y,z))stones.push(x,y,z,a,.028+.28*pick**3)
    const grown=undergrowth(country,x,z,y,false,pick,rnd(),roll)
    if(plant.pad)pads.push(x,pool??0,z,a,plant.pad)
    if(dry>.1&&pick>leafCut&&m[0]+m[2]+m[7]*.5>roll&&!sheer(x,y,z))leaves.push(x,y,z,a)
    if(!grown||wall(x,z,y))continue
    stems.push(x,y,z,plant.high);sprays.push(plant.wide*cos(a),plant.wide*sin(a),plant.kind+(plant.fire?64:0),plant.light)
    lo=min(lo,y);hi=max(hi,y+plant.high)
    continue
   }
   if(y<-.52)continue
   const patch=field(x*.49,z*.47)
   const damp=field(x*.129-z*.084,z*.119+x*.058)
   const sun=field(x*.045+27,z*.068)
   const a=rnd()*6.28318,pick=rnd(),scale=rnd()
   let k,h,w,light
   if(y<.56){
    if(scale<.58)stones.push(x,y,z,a,.026+.31*pick**3)
    const depth=(.54-y)
    const colony=damp*.6+patch*.4+min(.22,max(0,.51-abs(.41-depth))*.32)
    if(colony<.54||depth>.76&&damp<.68)continue
    k=pick<.14?13:12
    h=(1.12+scale*.79)*(k===12?.81:1)*(.73+.37*damp)
    w=.64+.84*scale
    light=.69+.47*patch
   }else{
    if(scale<.079||y<1.45&&scale<.35)stones.push(x,y,z,a,.029+.26*pick**3)
    const density=.68*patch+.32*damp
    if(pick>.41+patch*.36)leaves.push(x,y,z,a)
    if(density<.22||pick>.91+min(0,(density-.49)*1.6))continue
    const tint=field(x*.089+23,z*.14-16)
    if(pick<.036+.18*smoothstep(density,.61,.87)){
     k=scale<.17?14:tint<.48?9:tint<.69?8:tint<.83?10:11
     w=.64+scale*.63
     h=k===14?.79+1.07*rnd():w*(.47+.35*rnd())
     if(k===14)w=h*.94
    }else if(pick<.21&&damp>.4){
     k=sun>.77?5:4
     w=.61+.47*scale
     h=.73*w
    }else if(pick<.31&&tint>.61){
     k=sun<.53?7:6
     w=.32+.18*scale
     h=(.42+.31*scale)*(k===6?1.16:1)
    }else{
     k=sun>.69?(pick<.34?2:1):tint<.41?3:0
     w=.9+.57*scale
     h=(.17+.34*scale+.17*patch)*(.64+density*.59)*(k===2?1.35:1)
    }
    light=(.52+.39*tint+.33*patch)*(.86+.21*sun)
   }
   stems.push(x,y,z,h);sprays.push(w*cos(a),w*sin(a),k,light)
   lo=min(lo,y);hi=max(hi,y+h)
  }
  tile.stones=stones
  tile.leaves=leaves
  tile.pads=pads
  if(!stems.length)return
  return patch(tile,stems,sprays,lo,hi,base,depth)
 }
 return {span,reach,seed,thickets,band,meadow,wide,out}
}

// Minute geometry visible looking down through the grass. The same stone
// strata continue across the waterline into the banks and offshore skerries.
// Water lilies: five or six round leaves with a notch, floating flat, and on
// some of them a white flower.
function lilies(){
 const g=new T.BufferGeometry(),position=[],color=[],index=[]
 const rnd=streetRandom(90210)
 for(let k=0;k<6;k++){
  const a=k*2.399+rnd(),r=k?.2+.13*k:.02,x=cos(a)*r,z=sin(a)*r,s=.13+.09*rnd(),turn=rnd()*6.28,at=position.length/3,red=rnd()<.24
  const c=red?[.2,.085,.05]:[.075+.05*rnd(),.17+.05*rnd(),.045]
  position.push(x,.012+.004*k,z);color.push(c[0]*1.35,c[1]*1.25,c[2]*1.1)
  for(let j=0;j<=11;j++){
   const b=turn+.2+j/11*5.88
   position.push(x+cos(b)*s,.012+.004*k+(j%4===1?.012:.002),z+sin(b)*s)
   color.push(c[0],c[1],c[2])
   if(j)index.push(at,at+j+1,at+j)
  }
 }
 for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++){
  const a=(k+ring*.5)*.7854,at=position.length/3,l=.075-.02*ring,h=.05+.035*ring
  for(const [d,w,y] of [[.008,0,.03],[l*.6,.021,.03+h*.55],[l*.6,-.021,.03+h*.55],[l,0,.03+h]]){
   position.push(.03+cos(a)*d-sin(a)*w,y,-.02+sin(a)*d+cos(a)*w);color.push(.86,.84-.03*ring,.78-.12*ring)
  }
  index.push(at,at+1,at+2,at+1,at+3,at+2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
export function chips(root,chart,quality,stone,clock){
 const {group,begin,end}=pool(root,quality)
 const tuft=lowGrowth(group,clock,quality,chart)
 const ashore=wrack(group,chart)
 const gravel=group('Shale and shingle',weathered(711,false,1),stone,870)
 const litterMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const fallen=group('Fallen leaves',litter(),litterMat,1300)
 const floating=chart.country||chart.source?.country?group('Water lilies',lilies(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),1400):null
 const temp=new T.Object3D()
 const near=quality==='high'?15:quality==='low'?9:12,lawn=clock.grassRange.value.z
 let px=Infinity,pz=Infinity,rev=-1
 return function detail(x,z,floor,excluded,revision){
  if((px-x)**2+(pz-z)**2<1.44&&rev===floor.revision+revision+weathering.revision)return
  px=x;pz=z;rev=floor.revision+revision+weathering.revision
  begin()
  for(const t of floor.cache.values()){
   if(!t.stones||abs(t.x-x)>22+t.span*.5||abs(t.z-z)>22+t.span*.5)continue
   for(let i=0;i<t.stones.length;i+=5){
    const X=t.stones[i],y=t.stones[i+1],Z=t.stones[i+2],a=t.stones[i+3],s=t.stones[i+4]
    const d=(X-x)**2+(Z-z)**2
    // The bigger a stone, the further off it is seen.
    const last=near*(.42+.58*max(a*7.1%1,min(1,s*3.6)))
    if(d>near*near&&a<6.12||excluded({x:X,z:Z})||chart.map?.has(square(X,Z))&&abs(chart.height(X,Z)-y)>.045)continue
    ashore(t,i,X,y,Z,a,d,excluded)
    if(d>last*last)continue
    const f=1-smoothstep(d,(last*.74)**2,last*last)
    temp.position.set(X,y-s*(1-f),Z)
    temp.rotation.set(.16*sin(a),a,.32*cos(a))
    temp.scale.set(s,s*(.34+.35*abs(cos(2*a))),s*.81)
    temp.updateMatrix()
    gravel(temp.matrix,.82+.51*sin(a*3))
   }
   if(floating)for(let i=0;i<(t.pads?.length??0);i+=5){
    const X=t.pads[i],Z=t.pads[i+2],a=t.pads[i+3],d=(X-x)**2+(Z-z)**2
    if(d>27*27||excluded({x:X,z:Z}))continue
    temp.position.set(X,t.pads[i+1]+.004,Z);temp.rotation.set(0,a,0)
    temp.scale.setScalar(t.pads[i+4]*(1-smoothstep(d,20*20,27*27)));temp.updateMatrix()
    floating(temp.matrix,1,1,1)
   }
   const near2=max(8,lawn)+t.span*.5
   if(abs(t.x-x)>near2||abs(t.z-z)>near2)continue
   for(let i=0;i<t.leaves.length;i+=4){
    const X=t.leaves[i],y=t.leaves[i+1],Z=t.leaves[i+2],angle=t.leaves[i+3]
    const d=(X-x)**2+(Z-z)**2
    if(d>64||excluded({x:X,z:Z})||chart.map?.has(square(X,Z))&&abs(chart.height(X,Z)-y)>.036)continue
    const s=(.061+.086*abs(cos(angle)))*(1-smoothstep(d,(3+3.4*(angle*5.3%1))**2,(5+3*(angle*5.3%1))**2))
    temp.position.set(X,y+.008,Z)
    temp.rotation.set(sin(angle*3)*.092,angle,cos(angle*3)*.081)
    temp.scale.set(s,s,s*1.32)
    temp.updateMatrix()
    const light=.24+.17*sin(angle*2)
    if(weathering.snow<.45)fallen(temp.matrix,...mapleLitter(weathering,.5+.5*sin(angle*5),light))
   }
   if(!t.mesh)continue
   const {stem:a,spray}=t.mesh.geometry.attributes
   for(let i=0;i<a.count;i++){
    const X=a.getX(i),y=a.getY(i),Z=a.getZ(i)
    const d=(X-x)**2+(Z-z)**2
    if(d>lawn*lawn||a.getW(i)===0)continue
    const angle=sin(X*1.81+Z*2.65)*9
    tuft(X,y,Z,a.getW(i),d,spray.getZ(i),angle,excluded)
   }
  }
  end()
 }
}
