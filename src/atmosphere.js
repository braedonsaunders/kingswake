// The same air, light and wind feed the sky, water, mist and distant shore.
// All radiances are scene linear. The game applies ACES after lighting.
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {echoUniforms,sunShadow} from './light.js'
import {cameraProjectionMatrix,cameraViewMatrix,positionGeometry,Fn,add,sub,smoothstep,abs,dot,vec3,mul,floor,fract,vec2,exp,mix,max,distance,pow,If,float,Loop,clamp,normalize,cross,vec4,mat3,select,varying} from 'three/tsl'
import {inputs,painted} from './webgpu/water.js'

const {sin,cos,PI}=Math
const {smoothstep:ease,lerp}=T.MathUtils
const tau=PI*2
const dayLength=2400

// Bake periodic turbulence once. Red is the height field, green is its
// broken-up border, blue the soft gusts and alpha fine grain. Sampling this
// at different scales keeps the cloud shadows inexpensive on the GPU.
function turbulence(){
 const n=512,bytes=new Uint8Array(n*n*4),rng=seeded(310),table=new Float32Array(n*n)
 for(let i=0;i<table.length;i++)table[i]=rng()
 function octave(x,y,f){
  x*=f;y*=f
  const i=Math.floor(x),j=Math.floor(y),a=i&(f-1),b=(i+1)&(f-1)
  const c=(j&(f-1))*n,d=((j+1)&(f-1))*n
  const u=ease(x-i,0,1),v=ease(y-j,0,1)
  return lerp(lerp(table[a+c],table[b+c],u),lerp(table[a+d],table[b+d],u),v)
 }
 for(let i=0;i<n*n;i++){
  const x=i%n/n,y=Math.floor(i/n)/n
  const gust=octave(x,y,8)
  const u=x+.054*gust+.006*octave(y,x,32),v=y+.05*octave(y,x,8)+.008*octave(x,y,32)
  const a=octave(u,v,8),b=octave(u,v,16),c=octave(u,v,32),d=octave(u,v,64)
  const e=octave(u,v,128),f=octave(u,v,256)
  bytes[i*4]=255*(a*.42+b*.24+c*.15+d*.096+e*.058+f*.036)
  bytes[i*4+1]=255*(c*.45+d*.27+e*.18+f*.1)
  bytes[i*4+2]=255*(gust*.66+octave(x,y,16)*.34)
  bytes[i*4+3]=255*table[i]
 }
 const texture=new T.DataTexture(bytes,n,n)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// Sample the same low cloud bank that crosses the disc in the sky. A
// narrow penumbra filters the fine grain so the key light eases in and
// out of shade while shafts and reflections follow its strength.
function cloudShadow(texture,sun,drift,weather){
 if(sun.y<.04)return 0
 const {data,width:n}=texture.image
 const x=n*(sun.x*.17/(sun.y+.13)+.244-drift*.001)-.5
 const z=n*(sun.z*.23/(sun.y+.13)+.164+drift*.00031)-.5
 const i=Math.floor(x),j=Math.floor(z)
 const sample=(a,b)=>data[4*((a&(n-1))+(b&(n-1))*n)]
 let sum=0
 for(let b=j-3;b<=j+3;b+=2)for(let a=i-3;a<=i+3;a+=2){
  sum+=lerp(lerp(sample(a,b),sample(a+1,b),x-i),lerp(sample(a,b+1),sample(a+1,b+1),x-i),z-j)
 }
 const threshold=.615-.165*weather
 return ease(sum/(16*255),threshold-.05,threshold+.16)*ease(sun.y,.04,.34)
}

function skyDome(scene,u,quality){
 const steps=quality==='low'?4:quality==='high'?8:6
 const {turbulence,drift,day,gold,cloudiness,submerged,dusk,lightDir,sunDir,moonDir,radiance,horizon,zenith,air}=inputs(u,'turbulence drift day gold cloudiness submerged dusk lightDir sunDir moonDir radiance horizon zenith air')
 const stars=Fn(([d])=>{
  // Stereographic projection has no seam in the northern sky.
  const p=d.xz.div(add(1,d.y)).toVar()
  const grain=turbulence.sample(p.mul(.86)).rgb.toVar()
  const band=sub(1,smoothstep(0,.27,abs(dot(d,vec3(.47,.12,-.87)).add(mul(.18,grain.g.sub(.5)))))).toVar()
  const sky=vec3(.006,.011,.022).mul(band,band).mul(grain.r).toVar()
  const grid=p.mul(158).toVar(),cell=floor(grid).toVar()
  const h=turbulence.sample(cell.add(.5).div(512)).bias(-5).a.toVar()
  const offset=add(.22,mul(.56,fract(vec2(113.5,47.6).mul(h)))).toVar()
  const uv=fract(grid).sub(offset).toVar()
  const power=smoothstep(.93,1,h).toVar()
  const core=exp(dot(uv,uv).negate().mul(mix(170,60,power))).toVar()
  sky.addAssign(mix(vec3(.47,.68,1),vec3(1,.8,.6),grain.g).mul(core,power).mul(power,.85))
  // Faint curtains drift across the northern horizon on clear nights.
  // Sample across the arc at different heights, so each streak follows
  // the same folded curtain as it rises into violet.
  const north=smoothstep(.1,.68,d.z.negate()).mul(sub(1,smoothstep(.35,.77,cloudiness))).toVar()
  const across=vec2(d.x.div(add(.72,d.y)),drift.mul(.00053)).toVar()
  const warp=turbulence.sample(across.mul(vec2(.52,1))).toVar()
  const altitude=d.y.sub(.23).sub(mul(.21,warp.r)).sub(mul(.061,warp.g)).toVar()
  const folded=across.add(vec2(mul(.037,altitude).add(mul(.04,warp.b)),mul(.057,altitude))).toVar()
  const strands=turbulence.sample(folded.mul(vec2(2.9,1))).g.toVar()
  const sheet=smoothstep(-.012,.078,altitude).mul(sub(1,smoothstep(.095,.42,altitude))).toVar()
  sky.addAssign(north.mul(sheet,sheet).mul(add(.27,mul(.93,strands).mul(strands))).mul(warp.b).mul(mix(vec3(.005,.146,.085),vec3(.059,.015,.134),smoothstep(.05,.32,altitude))))
  return sky.mul(smoothstep(0,.38,d.y))
 })
 const skyColor=Fn(([d])=>{
  const up=max(0,d.y).toVar()
  const solar=distance(d,sunDir).toVar(),lunar=distance(d,moonDir).toVar()
  const halo=exp(solar.negate().mul(5.2)).toVar()
  const raking=pow(max(0,dot(d,lightDir)),8).toVar()
  const heat=gold.mul(add(.22,mul(.78,halo))).toVar()
  const sky=mix(zenith,horizon,exp(up.negate().mul(sub(7.5,heat.mul(1.2))))).toVar()
  const flame=mix(vec3(1,.84,.56),vec3(1,.387,.125),gold).toVar()
  const sunUp=smoothstep(-.18,.13,sunDir.y).toVar()
  sky.addAssign(flame.mul(sunUp).mul(halo.mul(add(.15,gold.mul(.41))).add(mul(.79,exp(solar.negate().mul(11))))))
  sky.addAssign(vec3(.15,.09,.05).mul(day).mul(exp(up.negate().mul(up,12))))
  sky.addAssign(vec3(.055,.113,.23).mul(day.oneMinus()).mul(exp(lunar.negate().mul(4))))
  If(day.lessThan(.98).and(up.greaterThan(0)),()=>{
   sky.addAssign(stars(d).mul(day.oneMinus()))
  })
  // Sheared, high cirrus behind a bank of much lower cumulus. March a
  // shallow slab of the lower layer, sampling toward the light for the
  // self-shadow and the bright broken edge facing it.
  const look=d.xz.div(up.add(.13)).toVar()
  const wind=vec2(-1,.31).mul(drift,.001).toVar()
  const high=look.mul(vec2(.073,.23)).add(wind.mul(.51)).toVar()
  const veil=turbulence.sample(high.add(mul(.034,turbulence.sample(high.mul(.59)).gb))).toVar()
  const streak=smoothstep(.48,.8,veil.r.add(mul(.09,veil.g))).toVar()
  const pearl=mix(vec3(.085,.13,.23),vec3(.83,.9,1.13),day).toVar()
  pearl.assign(mix(pearl,vec3(1.48,.74,.42),heat))
  sky.addAssign(streak.mul(pearl).mul(add(.05,mul(.19,cloudiness))).mul(smoothstep(.02,.4,up)))
  const p=look.mul(vec2(.17,.23)).add(wind).add(vec2(.24,.16)).toVar()
  const billow=turbulence.sample(p.mul(2.03).add(wind.mul(.5))).toVar()
  p.addAssign(mul(.008,billow.gb))
  const wisps=turbulence.sample(p.mul(8.87).add(mul(.014,billow.bg)).sub(wind.mul(.4))).toVar()
  const stepUV=look.mul(vec2(.0014,.0016)).toVar()
  const lightUV=lightDir.xz.mul(.019).toVar()
  const shade=mix(vec3(.014,.023,.052),vec3(.155,.203,.313),day).toVar()
  shade.addAssign(vec3(.041,0,0).mul(gold))
  const edge=mix(vec3(.093,.16,.28),vec3(1.12,1,.89),day).toVar()
  edge.assign(mix(edge,vec3(1.66,.64,.185),gold.mul(.9)))
  edge.assign(mix(edge,vec3(1.46,.356,.144),dusk.mul(.81)))
  shade.assign(mix(shade,vec3(.192,.072,.166),dusk.mul(.69)))
  const opacity=float(0).toVar()
  const cloud=vec3(0).toVar()
  const threshold=sub(.615,mul(.165,cloudiness)).sub(mul(.123,wisps.r.sub(.5))).sub(mul(.051,wisps.g.sub(.5))).toVar()
  Loop(steps,({i})=>{
   const f=float(i).add(.5).div(float(steps)).toVar()
   const uv=p.add(f.sub(.5).mul(5,stepUV)).toVar()
   const v=turbulence.sample(uv).toVar()
   const broken=turbulence.sample(uv.mul(3.21).sub(wind.mul(.58))).toVar()
   const border=broken.r.sub(.5).add(mul(.44,broken.g.sub(.5))).toVar()
   const density=v.r.add(mul(.22,v.g.sub(.5))).add(mul(.26,border)).sub(threshold).sub(mul(.39,pow(abs(f.sub(.39)),2))).toVar()
   const absorb=smoothstep(-.009,.184,density).mul(3.95).div(float(steps)).toVar()
   const cover=turbulence.sample(uv.add(lightUV)).r.toVar()
   const lit=clamp(add(.51,mul(2.75,v.r.sub(cover))).sub(mul(2.89,density)).add(mul(.46,f)).add(mul(.48,border)),0,1).toVar()
   const rim=sub(1,smoothstep(-.03,.18,density)).toVar()
   const color=mix(shade,edge,lit.mul(lit)).mul(add(.76,mul(.43,broken.b))).toVar()
   color.addAssign(edge.mul(add(.07,mul(.37,raking))).mul(rim).mul(add(.66,mul(.72,wisps.b))))
   color.addAssign(radiance.mul(pow(raking,3)).mul(add(.055,mul(.23,rim))))
   cloud.addAssign(opacity.oneMinus().mul(absorb,color))
   opacity.addAssign(opacity.oneMinus().mul(absorb))
  })
  const show=smoothstep(.012,.24,up).toVar()
  sky.addAssign(cloud.sub(sky.mul(opacity)).mul(show))
  const through=sub(1,opacity.mul(show)).toVar()
  sky.addAssign(radiance.mul(add(.06,mul(.94,through))).mul(mul(.95,exp(solar.negate().mul(21))).add(mul(1.7,exp(solar.negate().mul(52))))).mul(sunUp))
  sky.addAssign(vec3(11,7,3.7).mul(sub(1,smoothstep(.022,.025,solar))).mul(sunUp).mul(add(.06,mul(.94,through))))
  If(lunar.lessThan(.22),()=>{
   const east=normalize(cross(moonDir,vec3(0,1,0))).toVar()
   const uv=vec2(dot(d,east),dot(d,cross(east,moonDir))).mul(35).toVar()
   const sea=turbulence.sample(uv.mul(.21)).toVar()
   const maria=smoothstep(.47,.61,sea.r.add(mul(.19,sea.g.sub(.5)))).toVar()
   const phase=clamp(add(.69,mul(.54,uv.x)).add(mul(.22,uv.y)),0,1).toVar()
   const disc=vec3(.93,1.31,1.84).mul(phase).mul(add(.64,mul(.39,sea.g)).sub(mul(.49,maria))).toVar()
   sky.addAssign(disc.mul(sub(1,smoothstep(.027,.029,lunar))).add(vec3(.23,.45,.82).mul(exp(lunar.negate().mul(23)))).mul(through))
  })
  return sky
 })

 const material=painted('West Reach sky',{side:T.BackSide,depthWrite:false})
 material.vertexNode=cameraProjectionMatrix.mul(vec4(mat3(cameraViewMatrix).mul(positionGeometry),1)).xyww
 material.outputNode=vec4(select(submerged.greaterThan(.5),air,skyColor(varying(positionGeometry).normalize())),1)
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),material)
 // Fill unoccupied pixels last. Infinite projection works unchanged for
 // survey and the oblique, reflected camera below the water.
 dome.frustumCulled=false
 dome.renderOrder=90
 scene.add(dome)
}

export function atmosphere(scene,terrain,quality,renderer){
 const uniforms={
  turbulence:{value:turbulence()},drift:{value:0},day:{value:1},gold:{value:0},
  cloudiness:{value:0},submerged:{value:0},dusk:{value:0},
  sunDir:{value:new T.Vector3()},moonDir:{value:new T.Vector3()},lightDir:{value:new T.Vector3()},
  radiance:{value:new T.Color()},air:{value:new T.Color()},horizon:{value:new T.Color()},zenith:{value:new T.Color()},...echoUniforms()
 }
 skyDome(scene,uniforms,quality)
 const key=new T.DirectionalLight(),dome=new T.HemisphereLight()
 key.castShadow=quality!=='low'
 key.shadow.normalBias=.026
 key.shadow.bias=-.00016
 const cast=sunShadow(renderer,key,{span:28,reach:128})
 Object.assign(uniforms,{sunView:key.shadow,keyLight:key,fillLight:dome})
 scene.add(key,key.target,dome)
 scene.fog=new T.FogExp2()
 const tint=new T.Color(),center=new T.Vector3()
 const sun=uniforms.sunDir.value,moon=uniforms.moonDir.value,light=uniforms.lightDir.value
 let lastTime=0,solarTime=-1
 function update(time,cam,sharedTime,survey){
  // World state arrives in ticks. Smooth small steps, but honour a
  // reconnect, an explicit time jump or the start of a different day.
  const dt=Math.max(0,time-lastTime)
  lastTime=time
  if(Math.abs(sharedTime-solarTime)>.6)solarTime=sharedTime
  else solarTime=lerp(solarTime,sharedTime,1-Math.exp(-dt*7))
  const worldTime=solarTime
  // 40 minutes per day, with a longer summer afternoon. Opening light
  // crests the granite saddle about a minute and a half after sunrise.
  const seconds=(worldTime+110)%dayLength
  const arc=seconds/1580*PI
  const sunHeight=seconds<1580?Math.pow(Math.max(0,sin(arc)),.71)*1.16:-.74*sin((seconds-1580)/820*PI)
  const azimuth=.151+tau*(seconds-110)/dayLength
  sun.set(sin(azimuth)*cos(sunHeight),sin(sunHeight),-cos(azimuth)*cos(sunHeight))
  const moonHeight=seconds<1580?-.75*sin(arc):.85*sin((seconds-1580)*PI/820)
  const ma=-.44+tau*(seconds-1840)/dayLength
  moon.set(sin(ma)*cos(moonHeight),sin(moonHeight),-cos(ma)*cos(moonHeight))
  const twilight=ease(sun.y,-.22,.22)
  const day=uniforms.day.value=ease(sun.y,-.2,.31)
  const gold=uniforms.gold.value=ease(sun.y,-.17,.11)*(1.-ease(sun.y,.35,.78))
  const dusk=uniforms.dusk.value=ease(seconds,1050,1450)*(1-ease(seconds,1580,1680))*gold
  const weather=uniforms.cloudiness.value=.48-.19*cos(worldTime*.0063)+.09*sin(worldTime*.016)
  const underwater=cam.position.y<0&&terrain.wet(cam.position.x,cam.position.y,cam.position.z)
  uniforms.submerged.value=underwater?1:0
  uniforms.drift.value=worldTime
  light.copy(moon).lerp(sun,twilight)
  light.y=Math.max(.2,light.y)
  light.normalize()
  const shadow=cloudShadow(uniforms.turbulence.value,sun,worldTime,weather)
  const strength=(1-.22*weather)*(1-.32*shadow)
  key.color.setHex(0xabcfff).lerp(tint.setHex(0xfff4d4),twilight).lerp(tint.setHex(0xffb15a),gold)
  key.color.lerp(tint.setHex(0xff8649),dusk*.53)
  key.intensity=(.93*(1.-twilight)+ease(sun.y,-.04,.36)*(3.77+1.32*gold))*strength
  uniforms.radiance.value.copy(key.color).multiplyScalar(key.intensity*.55)
  dome.color.setHex(0xa4c6fb).lerp(tint.setHex(0xbcd9ff),day)
  dome.groundColor.setHex(0x778fbe).lerp(tint.setHex(0xb19482),day)
  dome.intensity=.93+day*.42-.19*gold+.08*shadow
  if(underwater){
   key.color.setHex(0x97e0e8)
   key.intensity*=.27
   dome.color.setHex(0x72d7db)
   dome.groundColor.setHex(0x26848b)
  }
  const horizon=uniforms.horizon.value.setRGB(.042,.089,.16)
  horizon.lerp(tint.setRGB(.68,.87,1.),day).lerp(tint.setRGB(1.32,.55,.215),gold*.87).lerp(tint.setRGB(1.14,.38,.18),dusk)
  const zenith=uniforms.zenith.value.setRGB(.002,.006,.023)
  zenith.lerp(tint.setRGB(.018,.133,.314),day).lerp(tint.setRGB(.012,.084,.214),gold).lerp(tint.setRGB(.026,.058,.16),dusk)
  const air=uniforms.air.value.setHex(0x203c62)
  air.lerp(tint.setHex(0xa1c1ce),day).lerp(tint.setHex(0xcfb294),gold*.48).lerp(tint.setHex(0xae8c80),dusk*.65)
  if(underwater)air.setRGB(.005,.077,.09).multiplyScalar(.31+.69*day)
  scene.fog.color.copy(air)
  scene.fog.density=underwater?.135:(.00565+weather*.0011)*lerp(1,.39,ease(cam.position.y,14,74))

  center.set(survey?.x??cam.position.x,4,survey?.z??cam.position.z)
  cast.follow(center,light,survey?Math.max(46,cam.position.y*1.29):28)
 }
 return {uniforms,update,cast}
}
