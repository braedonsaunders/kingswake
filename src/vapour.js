import * as T from 'three'
import {lightUniforms} from './light.js'

// Smoke, dust, spray and flashes: one sheet of billows, one draw for the lot.
const {sin,cos,abs,min,max,hypot,random,floor}=Math
const {clamp}=T.MathUtils
export const SMOKE=0,WATER=1,FLASH=2,GLOW=3

// Four billows, baked once: which way each part faces, and how dense it is.
let baked
function billows(){
 if(baked)return baked
 const n=128,c=document.createElement('canvas');c.width=c.height=n*2
 const g=c.getContext('2d'),im=g.createImageData(n*2,n*2)
 for(let k=0;k<4;k++){
  const lobes=Array.from({length:26},(_,i)=>{
   const a=i*2.4+k*1.7,r=Math.sqrt((i+.5)/26)*.62*(.75+.5*random())
   return [r*cos(a),r*sin(a),.17+.17*random()]
  }),h=new Float32Array(n*n)
  const cell=(x,y)=>{const v=sin(x*127.1+y*311.7+k*74.7)*43758.5453;return v-floor(v)}
  const value=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,q=y-j,u=f*f*(3-2*f),w=q*q*(3-2*q);return (cell(i,j)*(1-u)+cell(i+1,j)*u)*(1-w)+(cell(i,j+1)*(1-u)+cell(i+1,j+1)*u)*w}
  const billow=(x,y)=>{let s=0,a=.5,f=1;for(let i=0;i<5;i++){s+=a*(1-abs(2*value(x*f+i*7,y*f-i*3)-1));a*=.48;f*=2.07}return s}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n*2-1,v=y/n*2-1
   let d=0
   for(const [a,b,r] of lobes){const q=1-((u-a)**2+(v-b)**2)/(r*r);if(q>0)d=max(d,Math.sqrt(q)*r*2.6+.12*d)}
   const q=billow(u*2.6+9,v*2.6+5)
   h[y*n+x]=max(0,d*(.42+.78*q))*Math.pow(max(0,1-(u*u+v*v)*.98),.6)
  }
  const at=(x,y)=>h[clamp(y,0,n-1)*n+clamp(x,0,n-1)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const dx=(at(x-2,y)-at(x+2,y))*3.6,dy=(at(x,y-2)-at(x,y+2))*3.6,l=127/hypot(dx,dy,1),i=((y+(k>1?n:0))*n*2+x+(k%2?n:0))*4
   im.data[i]=128+dx*l;im.data[i+1]=128+dy*l;im.data[i+2]=255*min(1,at(x,y)*1.05);im.data[i+3]=255
  }
 }
 g.putImageData(im,0,0)
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2
 return baked=t
}
export function vapour(count,{close=false}={}){
 const kw=lightUniforms(),geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));geo.setIndex([0,1,2,0,2,3])
 const lists={site:4,look:4,dye:4,tall:1}
 for(const [k,s] of Object.entries(lists))geo.setAttribute(k,lists[k]=new T.InstancedBufferAttribute(new Float32Array(count*s),s).setUsage(T.DynamicDrawUsage))
 const material=new T.ShaderMaterial({name:'Powder and spray',uniforms:{kw:kw.kw,kwGrain:kw.kwGrain,sheet:{value:billows()}},transparent:true,depthWrite:false,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec4 site,look,dye; attribute float tall;
   uniform vec4 kw[6];
   varying vec2 st; varying vec4 vLook,vDye; varying vec3 sunward; varying float above,thru;
   void main(){
    float seed=look.y,u=look.z,kind=look.x;
    vec4 mv=viewMatrix*vec4(site.xyz,1.);
    float away=-mv.z,turn=(seed*6.283+(seed>.5?1.:-1.)*u*.9)*step(kind,.5);
    vec2 q=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*position.xy;
    vec3 side=vec3(1.,0.,0.),up=vec3(0.,1.,0.);
    if(kind>.5&&kind<1.5){up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;side=normalize(cross(up,normalize(-mv.xyz)));}
    vec3 rise=(side*q.x+up*q.y*tall)*site.w;
    mv.xyz+=rise;
    above=site.y+dot(rise,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
    gl_Position=projectionMatrix*mv;
    st=position.xy;vLook=look;vDye=dye;
    vec3 sun=(viewMatrix*vec4(kw[0].xyz,0.)).xyz;
    // Lit in the frame of the turned card.
    sunward=vec3(mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*sun.xy,sun.z);
    thru=pow(max(0.,dot(normalize(mv.xyz),sun)),5.);
    // Thin about the eye, so a gunner can still find the mark.
    vLook.w*=${close?'smoothstep(.25,1.1,away)':'mix(.2,1.,smoothstep(3.,15.,away-site.w*.4))*smoothstep(.6,2.6,away)*(1.-smoothstep(420.,620.,away))'};
   }`,
  fragmentShader:`
   uniform sampler2D sheet,kwGrain; uniform vec4 kw[6];
   varying vec2 st; varying vec4 vLook,vDye; varying vec3 sunward; varying float above,thru;
   void main(){
    float kind=vLook.x,seed=vLook.y,u=vLook.z,alpha=vLook.w;
    vec4 c=vec4(0.);
    float r2=dot(st,st);
    if(kind<1.5){
     float cell=floor(seed*3.999);
     vec2 at=(st*.485+.5+vec2(mod(cell,2.),floor(cell*.5)))*.5;
     vec3 s=texture2D(sheet,at).rgb;
     float grain=texture2D(kwGrain,st*.21+seed*7.+vec2(0.,u*.13)).g;
     float d=s.b;
     vec3 n=vec3(s.rg*2.-1.,0.);n.y=-n.y;n.z=sqrt(max(.04,1.-dot(n.xy,n.xy)));
     if(kind<.5){
      // Smoke is eaten away from its thin places as it ages.
      float gone=mix(.02,.72,u*u*.4+u*.6);
      float a=smoothstep(gone,gone+.42+.25*u,d*(.72+.56*grain));
      float lam=clamp(dot(n,sunward)*.62+.38,0.,1.);
      float rim=thru*(1.-a*.75);
      vec3 light=.34*kw[2].rgb*(.75+.35*n.y)+.3*kw[3].rgb+kw[1].rgb*(.035+.235*lam*lam+.3*rim);
      float glow=vDye.a*max(0.,1.-u*3.2);
      c.rgb=vDye.rgb*light+vec3(8.5,2.5,.42)*glow*glow*(.08+1.3*d*d)*smoothstep(.12,.75,grain+.3*glow);
      c.a=a*alpha;
      c.rgb*=c.a;
     }else{
      // Water thrown up: a solid stem that breaks into beads from the top.
      vec2 q=vec2(st.x,st.y*.5+.5);
      float shape=(1.-smoothstep(.22+.5*q.y*(.4+u),.42+.62*q.y*(.5+u),abs(st.x)))*smoothstep(1.,.72-.3*u,q.y)*smoothstep(0.,.05,q.y);
      float bead=texture2D(kwGrain,vec2(st.x*.34+seed*3.,q.y*.36-u*.22+seed)).g*.62+texture2D(kwGrain,vec2(st.x*.9-seed,q.y*.8-u*.5)).r*.5;
      float gone=.18+.62*u+.25*q.y*u;
      float a=shape*smoothstep(gone,gone+.2,bead*.7+d*.35);
      float lam=clamp(dot(n,sunward)*.5+.5,0.,1.);
      c.rgb=vec3(.95,.98,.98)*(.46*kw[2].rgb+.5*kw[3].rgb+kw[1].rgb*(.1+.4*lam*lam+.45*thru));
      c.a=a*alpha;c.rgb*=c.a;
     }
     c*=smoothstep(-.12,.5+.3*step(kind,.5),above);
    }else if(kind<2.5){
     // The flash at the muzzle: a white heart with ragged tongues.
     float a=atan(st.y,st.x),r=sqrt(r2);
     float ray=.42+.5*texture2D(kwGrain,vec2(a*.35+seed*5.,seed)).g*(.6+.4*sin(a*7.+seed*40.));
     float f=smoothstep(ray,ray*.15,r)*(1.-u)*(1.-u);
     c=vec4(mix(vec3(3.,.75,.09),vec3(9.,6.2,3.1),smoothstep(.45,.0,r))*f*1.9,0.)*alpha;
    }else c=vec4(vDye.rgb*max(0.,.06/(r2+.06)-.057)*alpha,0.);
    gl_FragColor=c;
    if(max(c.r,c.a)<.002)discard;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(geo,material)
 mesh.name='Powder and spray';mesh.frustumCulled=false;mesh.renderOrder=4
 let n=0
 return {mesh,begin(){n=0},add(kind,x,y,z,size,seed,u,alpha,color,heat=0,tall=1){
  if(n>=count)return
  lists.site.setXYZW(n,x,y,z,size);lists.look.setXYZW(n,kind,seed,u,alpha);lists.dye.setXYZW(n,color[0],color[1],color[2],heat);lists.tall.setX(n++,tall)
 },end(){geo.instanceCount=n;mesh.visible=n>0;if(!n)return;for(const a of Object.values(lists)){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}},
 dispose(){geo.dispose();material.dispose()}}
}
