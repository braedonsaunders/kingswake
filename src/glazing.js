import * as T from 'three'

// Leaded glass. The uv is in metres up and across a window, cut into lozenges
// by lead cames. No two quarries sit quite true in their leads or were blown
// alike, so each throws back its own piece of the sky. `emissive` is the light
// of the room behind and is coloured by the vertices, as is the glass by day.
const head=`
#define KW_GLASS
varying vec2 vPane;
uniform float paneTime;
float paneHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float paneLead,paneTone,paneGlow;
`
const body=`
{
 vec2 g=vPane*PANE,k=vec2(g.x+g.y,g.x-g.y),cell=floor(k),f=k-cell,e=min(f,1.-f),w=max(fwidth(k),vec2(1e-4));
 vec3 at=(cameraPosition-vViewPosition*mat3(viewMatrix));
 vec2 seed=cell+floor(at.xz*.21)*17.+floor(at.y*.3)*5.;
 // Lead keeps its share of the light once it is thinner than a pixel.
 float lead=.052;
 vec2 on=(1.-smoothstep(max(vec2(lead)-w*.5,0.),vec2(lead)+w*.75,e))*min(vec2(1.),lead*2.2/w+.35);
 paneLead=max(on.x,on.y);
 float near=1.-smoothstep(.16,.8,max(w.x,w.y));
 vec3 N=normalize(normal*mat3(viewMatrix)),S=normalize(vec3(N.z,0.,-N.x)+vec3(1e-4,0.,0.));
 float a=paneHash(seed),b=paneHash(seed+41.7),c=paneHash(seed+93.1);
 vec2 tilt=(vec2(a,b)-.5)*.15+vec2(f.x-f.y,f.x+f.y-1.)*.07*(b-.3);
 tilt+=.017*vec2(sin(at.y*31.+a*9.+3.*sin(at.x*19.+at.z*17.)),sin((at.x+at.z)*27.+b*9.+2.*sin(at.y*23.)));
 vec3 bent=normalize(N+(S*tilt.x+vec3(0.,1.,0.)*tilt.y)*near);
 // The came is a rounded strip of lead standing clear of the glass.
 vec2 slope=on*sign(f-.5)*-smoothstep(0.,lead,e);
 bent=normalize(mix(bent,normalize(N+(S*(slope.x+slope.y)+vec3(0.,1.,0.)*(slope.x-slope.y))*.8),paneLead*near));
 normal=normalize((viewMatrix*vec4(bent,0.)).xyz);
 paneTone=mix(1.,.72+.5*c,near);
 vec3 metal=diffuseColor.rgb*(.2+.3*paneTone)*mix(vec3(1.),mix(vec3(.82,1.,.86),vec3(1.06,.98,.8),a),.6);
 diffuseColor.rgb=mix(metal,vec3(.055,.058,.064),paneLead);
 roughnessFactor=mix(.045+.07*c*near+.2*(1.-near)*.5,.5,paneLead);
 // A candle or two stands somewhere behind the glass.
 float flame=1.+.07*sin(paneTime*5.3+at.x*.7+at.z)+.05*sin(paneTime*11.7+at.z*.9);
 paneGlow=flame*mix(1.06,.5,smoothstep(.1,1.9,vPane.y))*(.72+.5*paneTone*.8)*(1.-paneLead*.97);
}
`
const clock={value:0}
export const glassTime=t=>{clock.value=t%3600}
export function glazing({name,color=0xffffff,emissive=0,clear=false,quarries=[5.6,3.7]}){
 const m=new T.MeshStandardMaterial({name,color,emissive,vertexColors:true,roughness:.08,metalness:0})
 if(clear){m.transparent=true;m.side=T.DoubleSide;m.forceSinglePass=true;m.depthWrite=false}
 // In the text of the shader, because a copy of a material forgets its defines.
 const pane='vec2('+quarries.map(v=>v.toFixed(3))+')'
 m.onBeforeCompile=shader=>{
  shader.uniforms.paneTime=clock
  if(clear)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'diffuseColor.a=mix(.12+.12*clamp(paneTone-.7,0.,1.),1.,paneLead);\n#include <opaque_fragment>')
  shader.vertexShader='varying vec2 vPane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=uv;')
  shader.fragmentShader=head+shader.fragmentShader
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+body.replace('PANE',pane))
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=paneGlow*vColor.rgb;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(vec3(.105),vec3(.2),paneLead);')
 }
 m.customProgramCacheKey=()=>'glazing'+pane+clear
 return m
}

// The lit windows of whatever the players build, shared so that they can all
// be turned up together at dusk.
let lit
export const litGlass=()=>lit??=glazing({name:'Lit glass',color:0x6a675c,emissive:0xff9a3a,quarries:[9,6]})
// Plain panes in a wooden sash. By day they only show the sky.
let sash
export const sashGlass=()=>sash??=glazing({name:'Sash glass',color:0x4f5a5c,emissive:0xff9a3a,quarries:[9,6]})
export function candles(day,time){
 glassTime(time)
 if(lit)lit.emissiveIntensity=1.5*(1-.94*day)
 if(sash)sash.emissiveIntensity=1.5*Math.max(0,1-1.12*day)
}
