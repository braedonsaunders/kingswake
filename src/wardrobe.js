import cuts from './wardrobeCuts.js'

// What everybody has in the chest at the foot of the bed. A figure wears up to
// four things that take a dye of their own, and has a skin and a head of hair;
// so twenty figures are enough for a town where nobody has a twin.
const wool={linen:0xd6cab0,cream:0xc4b18c,oat:0xa8916c,stone:0x8b8880,slate:0x55595e,coal:0x37383c,walnut:0x57412e,tan:0x86673f,rust:0x8c4627,madder:0x8b2f28,wine:0x5b2331,ochre:0xb0812b,moss:0x5f6a37,pine:0x33472f,teal:0x2e5858,indigo:0x2b3e61,sky:0x6c8aa0,plum:0x573f5d,rose:0xa3666a,straw:0xc2a35a}
// Plant dyes on homespun: never quite as loud as the name of the colour.
const mute=h=>{const c=[h>>16,h>>8&255,h&255],g=c[0]*.3+c[1]*.59+c[2]*.11;return c.reduce((n,v)=>n*256+Math.round((g+(v-g)*.66)*.84),0)}
const of=s=>s.split(' ').map(n=>mute(wool[n]))
const tops=of('linen cream oat linen sky rust moss ochre madder indigo stone rose teal straw plum'),legs=of('walnut coal indigo pine tan slate plum wine moss walnut teal oat'),extra=of('madder ochre indigo pine walnut tan teal wine sky moss coal rust straw plum'),aprons=of('linen cream oat linen stone sky tan'),coats=of('wine indigo pine walnut coal teal plum rust moss slate madder ochre'),scarves=of('madder ochre linen sky indigo straw rust teal cream plum moss rose')
// A yellow kerchief against black curls looked like a second head of hair.
const kerchiefs=of('madder wine teal sky indigo rose moss plum rust pine')
const hair=[0x15110e,0x251a12,0x3a281a,0x4c3320,0x552f19,0x64361c,0x6f552f,0x8a7449,0x5d5955],old=[0x8f8c87,0xb9b5ad,0xd2cfc8,0x5c5853,0x7a7067]
// How much of the light a skin gives back, against the one in the picture.
const skins=[[1,1,1],[1.03,.99,.96],[.9,.83,.78],[.74,.62,.54],[.55,.42,.35],[.4,.28,.22]],dark=[[1,1,1],[1.18,1.2,1.18],[1.45,1.52,1.5],[1.3,1.34,1.3],[.85,.82,.8],[1,1,1]]
const deep=new Set(['smith','captain','lad','cub','lass']),aged=new Set(['sailor','smith','elder','lord']),covered=new Set(['goodwife','crone','deckhand','cook','merchant'])
const small=new Set(['lad','cub','lass']),fresh=[0x1b1512,0x2c1e14,0x4c3320,0x64361c,0x7a4a22,0x8a6a3a,0xa8864c,0x8c4422]
const aproned=new Set(['goodwife','cook']),coated=new Set(['merchant','elder','captain','lord','clerk','rover','guard','abbess'])
export const garments=['top','bottom','second','hair']
// The one garment that used to be all a dye could reach.
const main={goodwife:1,deckhand:3,cook:1,crone:2,docker:2,sailor:2}
for(const k of ['lad','cub','lass'])cuts[k]=cuts.clerk
export const skinsOf=kind=>deep.has(kind)?dark:skins
export const lightOf=kind=>(cuts[kind]||[0,0,0,0]).map(v=>v?1/Math.max(.006,v):0)
export const wears=(kind,i)=>!!cuts[kind]?.[i]
// What there is to choose from, for somebody who would rather choose.
export const chest={wool:Object.values(wool).map(mute),hair:[...hair,...old],scarf:Object.values(wool).map(mute),covered,tone:k=>skinsOf(k)}
// A whole outfit, dealt from any source of chance between 0 and 1.
export function outfit(kind,rnd){
 const pick=list=>list[Math.floor(rnd()*list.length)],mine=v=>rnd()<.16?null:v
 const top=mine(pick(coated.has(kind)?coats:tops)),bottom=mine(pick(aproned.has(kind)?coats:legs)),second=mine(pick(aproned.has(kind)?aprons:extra))
 const h=small.has(kind)?pick(fresh):mine(pick(kind==='deckhand'?kerchiefs:covered.has(kind)?scarves:aged.has(kind)?old:hair)),n=rnd()
 // A face as well, out of the same draw. A child's is painted on, and stays as it is.
 let s=Math.floor(n*2147483646)+1;const shape=small.has(kind)?undefined:Array.from({length:8},()=>{s=s*48271%2147483647;const v=s/2147483647*2-1;return Math.round(v*85)/100})
 return {top,bottom,second,hair:h,skin:n<.4?0:n<.58?1:n<.73?2:n<.85?3:n<.94?4:5,...(shape?{shape}:{})}
}
// A plain colour is a dye for the garment that shows most.
export const asLook=(kind,look)=>typeof look==='number'?{[garments[main[kind]??0]]:look}:look||{}
// Four numbers the shader can take apart again.
export function packed(kind,look){
 if(look==null)return [-1,-1,-1,0]
 look=asLook(kind,look)
 const h=look.hair??(kind==='maid'?0xc09259:null),five=v=>Math.round((v&255)/255*31)
 return [look.top??-1,look.bottom??-1,look.second??-1,(h==null?0:32768+five(h>>16)*1024+five(h>>8)*32+five(h))+65536*(look.skin||0)]
}
export const dyeVertex=many=>`
${many?'attribute':'uniform'} vec4 dyeing; uniform vec4 cutLight; uniform vec3 tones[6];
flat varying vec3 vTop,vBottom,vSecond,vHair,vTone; flat varying vec4 vWorn;
vec3 kwVat(float v,float k){vec3 c=floor(mod(vec3(v/65536.,v/256.,v),256.))/255.;return c*(c*(c*.305306+.682171)+.012523)*k;}
`
export const dyeVertexMain=`
 vWorn=vec4(greaterThanEqual(dyeing.xyz,vec3(0.)),mod(floor(dyeing.w/32768.),2.))*vec4(greaterThan(cutLight,vec4(0.)));
 vTop=kwVat(max(0.,dyeing.x),cutLight.x);vBottom=kwVat(max(0.,dyeing.y),cutLight.y);vSecond=kwVat(max(0.,dyeing.z),cutLight.z);
 {float h=mod(dyeing.w,32768.);vec3 c=vec3(floor(h/1024.),floor(mod(h,1024.)/32.),mod(h,32.))/31.;vHair=c*(c*(c*.305306+.682171)+.012523)*cutLight.w;}
 vTone=tones[int(dyeing.w/65536.)];
`
export const dyeFragment=`uniform sampler2D cuts; uniform vec4 cutLight;
flat varying vec3 vTop,vBottom,vSecond,vHair,vTone; flat varying vec4 vWorn;
`
// Cloth keeps its folds and its wear and only changes colour. What is as light
// as that garment usually is comes out as the dye that was asked for.
export const dyeFragmentMain=`
 vec4 cut=texture2D(cuts,vMapUv);float kwSkin=min(min(cut.x,cut.y),min(cut.z,cut.w));cut-=kwSkin;
 {vec4 on=cut*vWorn;float a=min(1.,dot(on,vec4(1.)));
  if(a>.003){
   vec4 r=min(vec4(dot(diffuseColor.rgb,vec3(.24,.68,.08))),2.4/max(cutLight,vec4(1e-3)));
   // Dark hair is mostly shine. Take that down, or a fair head comes out in stripes.
   r.w=pow(r.w*cutLight.w+1e-4,.5)*.98/max(cutLight.w,1e-3);r*=on;
   diffuseColor.rgb=mix(diffuseColor.rgb,min((vTop*r.x+vBottom*r.y+vSecond*r.z+vHair*r.w)/a,vec3(.86)),a*.95);
  }}`
