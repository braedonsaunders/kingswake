import {Vector4} from 'three'
import {dayOfYear,seasonAt,yearStartFor,dateLine} from '../shared/season.js'
// A lake has one sky, shared by the terrain, timber and both tree distances.
// Keep the summer shaders intact. Only change program at the start or end
// of the cold season, and update the colours of stationary stands in steps.
const surfaces=new Set()
const colour={value:new Vector4()}
export let weathering={leaves:0,bare:0,snow:0,cold:0,spring:0,revision:0}
// Meadow grasses dry before the first maples turn. Cultivated wheat
// has its own growth cycle and is deliberately excluded.
export const meadow={value:0}
let sample,offset,mode=false
function switchTo(m,on){
 m.defines??={}
 if(on)m.defines.KW_FROST=1
 else delete m.defines.KW_FROST
 m.needsUpdate=true
}
// Whoever previews a month has it everywhere on this side of the wire: in the
// air, on foot and at the helm. The lake keeps the same month for them in
// server/season.js, so the ice in the picture is the ice underfoot. The date
// that everybody else has stays in lakeYear.
export function seeMonth(g){
 const {w}=g,month=g.p?.preview
 if(!w)return w
 if(w.lakeYear!==undefined){w.yearStart=w.lakeYear;delete w.lakeYear}
 if(month>=1&&month<=12){w.lakeYear=w.yearStart;w.yearStart=yearStartFor(w.time,month,7)}
 return w
}
export const dateOn=w=>(w.lakeYear===undefined?'':'Preview  ·  ')+dateLine(w)
export function seasonView(w){
 if(!w)return
 const t=Math.floor(w.time/10)
 if(sample===t&&w.yearStart===offset)return
 sample=t;offset=w.yearStart
 const d=dayOfYear(w),state=seasonAt(w)
 // Mostly green through August, then pale seed heads and dry stems.
 const ripening=Math.max(0,Math.min(1,(d-84)/24))
 meadow.value=.1+.9*ripening*ripening*ripening
 const spring=1-Math.min(1,Math.abs(d-55)/13)
 const r=Math.round(state.leaves*26)+Math.round(state.bare*33)*40+Math.round(state.snow*24)*2000+Math.round(spring*12)*60000
 weathering={...state,spring,revision:r}
 colour.value.set(state.leaves,state.bare,state.snow,spring)
 const on=!!(state.leaves||state.bare||state.snow||spring)
 if(on!==mode){mode=on;for(const m of surfaces)switchTo(m,on)}
}
export function exposure(m){
 m.defines??={}
 surfaces.add(m)
 m.addEventListener('dispose',()=>surfaces.delete(m))
 if(mode)switchTo(m,true)
 return colour
}
export function snowOn(m,grass=false,kind=""){
 if(surfaces.has(m))return
 const weather=exposure(m),compile=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>cache+(grass?'_grass':'_roof')+kind
 m.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer)
  if(!m.defines.KW_FROST)return
  shader.uniforms.frost=weather
  const coord=kind==='slate'||kind==='boardwood'||kind==='bridge'
  if(coord){
   shader.vertexShader='attribute vec2 snowCoord; varying vec2 vSnow;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSnow=snowCoord;')
   shader.fragmentShader='varying vec2 vSnow;\n'+shader.fragmentShader
  }
  const fragment=grass?`
   float strawFall=frost.x*.7+frost.y*.65;
   diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.39,.5,.11))*vec3(1.52,1.03,.52),min(1.,strawFall));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.63,.72),frost.z*.83);
  `:`
   float skyFace=transformNormalByInverseViewMatrix(normalize(vNormal),viewMatrix).y;
   float dust=smoothstep(.14,.66,skyFace)*smoothstep(.015,.68,frost.z);
   ${kind==='slate'?'dust*=smoothstep(.62,1.31,length(vSnow)+.18*sin(6.*vSnow.y));':''}
   ${kind==='boardwood'?'float path=vSnow.x+.13*sin(vSnow.y*.89)+.045*sin(vSnow.y*4.6);dust*=.41+.59*smoothstep(.02,.51,abs(abs(path)-.28));':''}
   ${kind==='bridge'?'dust*=.42+.58*smoothstep(.10,.36,abs(abs(vSnow.x)-.79));':''}
   ${kind==='deck'?'dust*=.48;':''}
   float flakes=.94+min(.09,diffuseColor.g*.7);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.965,.97)*flakes,dust*.965);
   normal=normalize(mix(normal,normalize(vNormal),dust*.67));
  `
  shader.fragmentShader='uniform vec4 frost;\n'+shader.fragmentShader.replace('#include <lights_physical_fragment>',fragment+'\n#include <lights_physical_fragment>')
  if(grass)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_fragment>',fragment+'\n#include <lights_lambert_fragment>')
 }
}
export const hardwood=n=>n.form%4===1||n.form%4===2
export const naked=n=>weathering.bare>0&&hardwood(n)&&weathering.bare>=Math.abs(n.angle*.31831)%1
export function foliage(crown,n,k,amber){
 const {leaves,bare,spring,snow}=weathering
 // The portraits use the same variation in treeDye.
 const r=1+.21*amber,g=1+.12*amber,b=1-.1*amber
 if(hardwood(n)){
  if(naked(n))return
  const red=n.form===6||n.form===2&&amber>-.45
  const early=leaves<.58&&!bare?Math.min(1,Math.max(0,(leaves-.37*(Math.abs(n.angle*1.73)%1)-(n.form===6?0:.18))*3)):1
  const a=Math.min(1,early*leaves+bare*.86*(1-Math.min(1,spring*4)))
  crown(n.pose,k*(r*(1-a)+a*(red?4.7:4.3)+.24*spring),k*(g*(1-a)+a*(red?.32:.99)+.38*spring),k*(b*(1-a)+a*.28),n.prune)
 }else crown(n.pose,k*r*(1+snow*.38),k*g,k*b*(1+snow*.68),n.prune)
}
