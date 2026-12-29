import * as T from 'three'
import {iceClock,iceTile,iceHeight,plateSize,ragged,every,tileSize} from '../shared/ice.js'
import {plot} from '../shared/navy.js'

// The frozen lake. One sheet, lit by the same sun, lamps and sky as the land
// beside it, and drawn from the same tiles that say what bears (shared/ice.js).
// Every plate, floe and drift belongs to a place in the world. The eye only
// decides how much of it can still be made out.
const slots=16,wide=slots*tileSize
export const iceUniforms=()=>({
 iceTiles:{value:null},icePlate:{value:new T.Vector2()},iceInto:{value:new T.Vector2()},
 iceLevel:{value:0},iceThaw:{value:0}
})
// Shared with the water, which lies still under it.
export const iceGLSL=`
 uniform highp sampler2D iceTiles;
 uniform vec2 icePlate,iceInto;
 uniform float iceLevel,iceThaw;
 // The plate under a place, and how far into its square.
 void icePlace(vec2 rel,out ivec2 c,out vec2 f){
  vec2 p=(rel+iceInto)/${plateSize.toFixed(1)},g=floor(p);
  c=ivec2(icePlate)+ivec2(g);f=p-g;
 }
 vec4 iceNode(ivec2 c){return floor(texelFetch(iceTiles,c&${wide-1},0)*255.+.5);}
 // Metres to the track, how soon it freezes, how shallow, and if it is lake.
 vec4 iceAt(ivec2 c,vec2 f){
  vec2 g=floor(f);c+=ivec2(g);f-=g;
  ivec2 b=(c+30000)/${every}-10000;
  f=(vec2(c-b*${every})+f)/${every}.;
  vec4 q=mix(mix(iceNode(b),iceNode(b+ivec2(1,0)),f.x),mix(iceNode(b+ivec2(0,1)),iceNode(b+ivec2(1,1)),f.x),f.y);
  return vec4(q.r*.25-32.,q.g/500.+.15,q.b/255.,q.a/255.);
 }
 float iceMargin(vec4 q,float loose){
  float gap=q.x-loose;
  return iceLevel-(gap<=0.?1.28:max(q.y+iceThaw*.56*q.z,1.09-.04*gap));
 }
 float iceStill(vec4 q){return .94*clamp((iceLevel-q.y-iceThaw*.56*q.z+.16)/.14,0.,1.);}
`
const plates=`
 uint iceHash(ivec2 c){
  uint h=(uint(c.x)*0x27d4eb2du)^(uint(c.y)*0x165667b1u);
  h=(h^(h>>15))*0x85ebca6bu;h=(h^(h>>13))*0xc2b2ae35u;
  return h^(h>>16);
 }
 vec3 iceSeed(ivec2 c){
  uint h=iceHash(c);
  return vec3(.1+.8*vec2(float(h&2047u),float((h>>11)&2047u))/2047.,float(h>>22)/1023.*2.-1.);
 }
 vec3 iceSeeds[9];
 int icePick,iceNext;
 vec2 iceWay;
 // Whose piece this is. The rim is how far it is to the next one.
 ivec2 iceCell(ivec2 at,vec2 f,out vec3 s,out float rim){
  float best=99.;icePick=0;
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){
   int n=j*3+i;
   vec3 q=iceSeed(at+ivec2(i-1,j-1));
   q.xy+=vec2(float(i-1),float(j-1))-f;
   iceSeeds[n]=q;
   float d=dot(q.xy,q.xy);
   if(d<best){best=d;icePick=n;}
  }
  s=iceSeeds[icePick];rim=9.;
  for(int n=0;n<9;n++){
   if(n==icePick)continue;
   vec2 d=iceSeeds[n].xy-s.xy;
   float e=dot(.5*(iceSeeds[n].xy+s.xy),d)/length(d);
   if(e<rim){rim=e;iceNext=n;iceWay=d/length(d);}
  }
  return at+ivec2(icePick%3-1,icePick/3-1);
 }
`
const pars=iceGLSL+`
 varying vec2 iceRel;
 uniform vec2 iceLay,iceBlow;
 uniform vec4 iceRun;
 uniform vec4 iceHull[12],iceSize[12];
 uniform sampler2D iceGrain;
`+plates+`
 vec2 iceDx,iceDy;
 vec2 iceTurn(vec2 v){return vec2(dot(v,vec2(.84,.5426)),dot(v,vec2(-.5426,.84)));}
 vec4 iceTex(vec2 q,vec2 size){return textureGrad(iceGrain,q/size,iceDx/size,iceDy/size);}
 // A loose piece of the broken sheet at this place, if there is one: how whole
 // the picture of it is, how far in from its edge, which it is, and which way out.
 float iceFloe(ivec2 at,vec2 g,float many,float crowd,float room,float aa,out float into,out float own,out vec2 way){
  g*=many;vec2 b=floor(g);vec3 s;float r;
  ivec2 id=iceCell(at*int(many)+ivec2(b)+ivec2(40009,-50021)*int(many),g-b,s,r);
  own=float(iceHash(id+ivec2(3,1))&1023u)/1023.;way=iceWay;
  float size=${plateSize.toFixed(1)}/many,round_=.5+.28*fract(own*43.),far=length(s.xy);
  // Corners are the first to go.
  if(round_-far<r){r=round_-far;way=-s.xy/max(far,.01);}
  into=r*size-(.03+(.02+.3*fract(own*13.7))*room*min(1.,size*.5));
  return own<crowd?smoothstep(-aa,aa,into):0.;
 }
 // Lumps of one size as a height, with its slopes along and across the wind.
 vec3 iceLumps(vec2 q,vec2 size,float reach,vec4 pick){
  float h=dot(iceTex(q,size),pick);
  return vec3(h,(dot(iceTex(q+vec2(reach,0.),size),pick)-h)/reach,(dot(iceTex(q+vec2(0.,reach*.4),size),pick)-h)/(reach*.4));
 }
`
const body=`
 vec3 iceN=vec3(0.,1.,0.);
 float iceRough=.96;
 {
  vec2 rel=iceRel;
  vec2 ax=dFdx(rel),ay=dFdy(rel);
  float major=sqrt(max(dot(ax,ax),dot(ay,ay))),area=abs(ax.x*ay.y-ax.y*ay.x);
  // Metres of ice to one point of the picture.
  float px=sqrt(area),range=length(rel);
  ivec2 at;vec2 f;
  icePlace(rel,at,f);
  vec4 here=iceAt(at,f);
  // Farther off than the tiles reach there is only the white.
  float known=1.-smoothstep(7300.,8200.,range);
  here=mix(vec4(40.,.42,0.,1.),here,known);
  if(here.w<.25)discard;
  float base=iceLevel-here.y-iceThaw*.56*here.z,cold=clamp((base+.16)/.14,0.,1.);
  float edge=max(0.,(1.09-iceLevel)*25.),gap=here.x-edge;
  // As much of this point as is closed, when plates are too small to see.
  float foot=min(major,abs(dFdx(gap))+abs(dFdy(gap))+px*.35);
  float shut=max(clamp(.5+gap/max(5.2,foot),0.,1.),1.-44./max(foot,44.))*smoothstep(-.012,.012,base);
  bool sure=gap>13.&&base>.05,gone=gap<-13.||base<-.06;
  float blur=smoothstep(2.4,4.6,px),pick=kwDither(gl_FragCoord.xy);
  bool holds=sure;
  vec3 seed=vec3(0.);float rim=9.,lip=99.;vec2 lipWay=vec2(0.);
  ivec2 plate=at;
  bool cells=blur<1.&&!gone&&(here.x<30.||!sure);
  if(cells){
   plate=iceCell(at,f,seed,rim);rim*=${plateSize.toFixed(1)};
   if(!sure&&!gone){
    holds=iceMargin(iceAt(at,seed.xy+f),seed.z*${ragged.toFixed(1)})>=0.;
    // How far it is to open water, for whoever stands on a sound plate.
    if(holds&&px<1.2)for(int n=0;n<9;n++){
     if(n==icePick)continue;
     vec2 d=iceSeeds[n].xy-seed.xy;
     float e=dot(.5*(iceSeeds[n].xy+seed.xy),d)/length(d)*${plateSize.toFixed(1)};
     if(e<min(lip,3.2)&&iceMargin(iceAt(at,iceSeeds[n].xy+f),iceSeeds[n].z*${ragged.toFixed(1)})<0.){lip=e;lipWay=d/length(d);}
    }
   }
  }
  // --- What lies on the ice ---
  iceDx=iceTurn(ax);iceDy=iceTurn(ay);
  vec2 q=iceLay+iceTurn(rel);
  // Several sizes that never come round together, so that no patch is met twice.
  vec4 t0=iceTex(q,vec2(1440.,480.)),t1=iceTex(q+vec2(37.,11.),vec2(450.,144.)),t2=mix(iceTex(q,vec2(72.,18.)),vec4(.5),smoothstep(.7,3.,px));
  float land_=iceTex(q.yx+vec2(911.,170.),vec2(4800.,7200.)).r,mid=iceTex(q+vec2(5.,71.),vec2(800.,225.)).r;
  float lay=.5+.75*(land_-.5)+.5*(t0.b-.5)+.42*(mid-.5)+(.34*(t1.r-.5)+.2*(t1.b-.5))*(1.-.7*smoothstep(3.,9.,px))+.2*(t2.r-.5)+.1*(t2.g-.5);
  // Blown clear in long patches. Grey where the snow has soaked and frozen.
  float soft=.012+.02*smoothstep(.3,6.,px)+.05*smoothstep(3.,12.,px);
  float snow=smoothstep(.375-soft,.375+soft,lay-.12*iceThaw-.1*(1.-smoothstep(.2,.75,iceLevel)));
  float grey=smoothstep(.3,.385,lay+.12*(t2.b-.5));
  vec3 white=vec3(.86,.89,.93)*(.93+(.24-.16*smoothstep(3.,9.,px))*(t1.r-.5)+.2*(t0.g-.5)+.16*(t2.r-.5));
  vec3 clear=mix(vec3(.052,.092,.112),vec3(.27,.335,.375),grey)*(.8+.5*t2.b);
  // From high up a bare patch is mostly the thin streaks of snow that lie on it.
  clear=mix(clear,white*.72,.55*smoothstep(1.5,9.,px));
  if(snow<.99&&px<1.1){
   // Long cracks of the cold nights, white in the dark ice. They bend, they
   // end, and they seldom meet.
   ivec2 big=(at+30000)/7-4285;vec3 s4;float r4;
   vec4 t4=iceTex(q+vec2(17.,29.),vec2(61.,53.));
   ivec2 one=iceCell(big+ivec2(9311,-7177),(vec2(at-big*7)+f)/7.+(t1.rg-.5)*.4+(t4.rg-.5)*.34+(t2.rb-.5)*.1,s4,r4);
   float tie=float(iceHash(one+big+ivec2(9311+iceNext%3-1,iceNext/3-7178))&255u)/255.;
   float w=.03+.06*t2.g*tie;r4=abs(r4*43.4);
   clear=mix(clear,vec3(.62,.7,.75),step(tie,.5)*(1.-smoothstep(w,w+max(px,.03),r4))*min(1.,.12/max(px,.001))*.85);
  }
  vec3 skin=mix(clear,white,snow);
  float rough=mix(mix(.16,.5,grey),.97,snow);
  // Hard ridges the wind has carved, and the long low swells beyond them.
  float low=1.-smoothstep(1.2,6.,px),fine=1.-smoothstep(.05,.42,px);
  vec2 tilt=vec2(0.);
  if(low>.01){vec3 h=iceLumps(q,vec2(144.,36.),max(1.2,px),vec4(.62,0.,.38,0.));tilt+=h.yz*.62*low*(.3+.7*snow);}
  if(fine>.01){vec3 h=iceLumps(q+vec2(3.,7.),vec2(20.,5.),max(.09,px),vec4(0.,.3,.7,0.));tilt+=h.yz*.17*fine*(.12+.88*snow);skin*=1.+(h.x-.5)*.18*fine*snow;}
  // At one's feet: crusts broken off at the lee side, and the grain of the snow.
  float feet=1.-smoothstep(.006,.05,px);
  if(feet>.01){
   vec3 h=iceLumps(q+vec2(1.,4.)+(t2.rb-.5)*2.,vec2(5.2,2.1),max(.02,px),vec4(.45,0.,.55,0.)),k=iceLumps(q,vec2(.83,.71),max(.004,px),vec4(0.,.5,0.,.5));
   float crust=smoothstep(.46,.54,h.x);
   tilt+=(h.yz*.09*(.4+1.6*crust*(1.-crust)*4.)+k.yz*.0045)*feet*(.1+.9*snow);
   skin*=1.+((crust-.5)*.1+(k.x-.5)*.16)*feet*(.25+.75*snow);
  }
  // Near the track the sheet has been broken and has frozen together again.
  float frozen=smoothstep(.43,.58,t0.r*.58+mid*.42+.22*(t1.b-.5))*cold;
  float worked=(1.-smoothstep(18.,30.,here.x))*(1.-frozen)*(1.-smoothstep(4.,44.,here.x+22.*(mid-.5)))*cold*known;
  skin=mix(skin,vec3(.41,.485,.55)*(.8+.4*t2.r),worked*(1.-smoothstep(.36,.56,t1.b*.6+t2.b*.4))*.75);
  if(cells){
   float own=float(iceHash(plate+ivec2(17,5))&255u)/255.,sharp=1.-blur;
   ivec2 other=at+ivec2(iceNext%3-1,iceNext/3-1);
   // Only here and there has a crack stayed open to be seen.
   float pair=float(iceHash(plate+other)&255u)/255.,shown=step(pair,.6*worked*worked);
   skin*=1.+(own-.62)*.16*worked*sharp;
   tilt+=(vec2(own,fract(own*7.3))-.5)*.07*worked*sharp;
   float w=.02+.2*pair*t2.g;
   float seam=1.-smoothstep(w,w+.05+px*.7,rim+.34*(t2.b-.5));
   skin=mix(skin,mix(vec3(.3,.375,.42),white*.98,smoothstep(.42,.56,t2.r)),seam*shown*.62*sharp*min(1.,.3/max(px,.05)));
  }
  // Water has washed up over the edge and frozen there.
  if(lip<3.){
   float wash=1.-smoothstep(.15,1.1+1.7*t2.r,lip+.8*(t2.b-.5));
   skin=mix(skin,vec3(.34,.43,.48)*(.75+.5*t2.g),wash*.72);rough=mix(rough,.4,wash*.8);
   tilt-=iceTurn(lipWay)*.5*(1.-smoothstep(0.,.3,lip))*(1.-smoothstep(.1,.4,px));
  }
  // --- Where it does not bear ---
  // Grey new ice, loose floes and the black water between them.
  float inside=max(0.,-gap),far=0.;
  // The last ship's own dark thread wanders between the banks it has thrown up.
  float reach_=smoothstep(.4,.6,iceTex(q+vec2(333.,91.),vec2(1440.,1200.)).b);
  float heavy=mix(1.,mix(.22,.86,reach_),smoothstep(0.,mix(13.,20.,reach_),inside+26.*(t1.b-.5)+20.*(mid-.5)))*cold;
  heavy=max(heavy,.8*(1.-smoothstep(0.,.05,-base))*(1.-cold));
  float wake=0.;
  for(int i=0;i<12;i++){
   vec4 h=iceHull[i],z=iceSize[i];
   if(z.x<=0.)break;
   vec2 d=rel-h.xy;float a=dot(d,h.zw),b=abs(dot(d,vec2(-h.w,h.z)));
   if(abs(a)>z.x+z.z||b>z.y*2.+3.)continue;
   // Nothing lies inside a hull, and a lane stays open astern of her.
   float bow=z.y*(1.-pow(clamp(abs(a)/z.x,0.,1.),4.));
   if(abs(a)<z.x&&b<bow-.12)discard;
   if(a<z.x&&z.z>0.){
    float gone_=clamp((z.x-a)/(z.x+z.z),0.,1.);
    wake=max(wake,(1.-gone_*gone_)*(1.-smoothstep(z.y*.8,z.y*1.25+.3,b+1.5*(t2.b-.5))));
   }
  }
  heavy=mix(heavy,.69+.31*smoothstep(.55,2.6,px),frozen)*(1.-wake);
  vec3 floe=vec3(.46,.55,.61),dark=vec3(.012,.026,.031);
  vec3 open_=mix(dark,mix(floe*.9,white*.72,.5*reach_),heavy*.7+.05);float openRough=mix(.12,.75,heavy);
  if(!holds&&blur<1.){
   // Large pieces among small ones, crowded where they have drifted together.
   // Their edges are chewed, not cut.
   vec4 t3=iceTex(q,vec2(11.,9.));
   float pack=iceTex(q+vec2(60.,20.),vec2(48.,40.)).b,own,into,own2,into2,aa=max(px,.03)*.6,room=1.35-heavy;
   float crowd=heavy+(pack-.5)*1.5*smoothstep(0.,.4,heavy)*(1.-heavy*.6);
   vec2 g=f+(t3.rg-.5)*.17,way,way2;
   float solid=iceFloe(at,g,4.,crowd,room,aa,into,own,way),big=iceFloe(at,g+.31,2.,crowd*.62-.1,room,aa,into2,own2,way2);
   // What froze since the last ship: thin and dark, and flowered with frost,
   // with all the crumbs of the breaking frozen into it.
   float bits=iceTex(q,vec2(3.6,3.2)).g;
   float crumbs=smoothstep(.5,.62,crowd*.34+.18+.6*(t3.g-.5)+.5*(bits-.5)+.17)*smoothstep(.1,.5,heavy);
   float skim=smoothstep(.38,.44,heavy*.62+.5*(t2.b-.5)+.25*(t3.r-.5)+.5*(pack-.5)-wake)>pick*.999?1.:0.;
   vec3 thin=mix(vec3(.05,.078,.092),vec3(.2,.25,.28),smoothstep(.42,.66,t2.g*.5+t1.b*.5))*(.85+.3*t3.r);
   thin=mix(thin,floe*(.7+.7*bits),crumbs*.85);
   vec3 top=thin;vec2 lean=vec2(bits-.5,t3.a-.5)*.25*crumbs;float nr=mix(.24,.7,crumbs),near_=1.-smoothstep(.12,.5,px);
   for(int k=0;k<2;k++){
    float on=k==0?solid:big,in_=k==0?into:into2,who=k==0?own:own2;vec2 out_=k==0?way:way2;
    if(on<=0.)continue;
    vec3 c=mix(floe*(.62+.4*fract(who*9.1)),white*.86,.85*smoothstep(.45,1.,fract(who*21.)+.3*(t2.r-.5)))*(.8+.36*t3.b);
    // A wet rim that the light falls off, and a hump of snow in the middle.
    float brow=1.-smoothstep(0.,k==0?.13:.2,in_);
    c=mix(c,vec3(.24,.33,.37),brow*.55*near_);
    vec2 l=(vec2(fract(who*17.),fract(who*29.))-.5)*.16-iceTurn(out_)*(brow*.75+.09)*near_+vec2(t3.r-.5,bits-.5)*.3*near_;
    top=mix(top,c,on);lean=mix(lean,l,on);nr=mix(nr,.85,on);
   }
   solid=max(solid,big);vec3 near=top;
   if(solid<.5&&skim<.5&&crumbs<.5){
    // The real water shows here. From far off it is painted, one and the same dark.
    if(pick>=smoothstep(1.,1.9,px))discard;
    near=dark;nr=.1;lean=vec2(0.);
   }
   open_=mix(near,open_,blur);openRough=mix(nr,openRough,blur);
   if(!holds){tilt=mix(lean,vec2(0.),blur);}
   // Looking down past the lip, the cut side of the plate stands behind it.
   vec3 look_=normalize(vec3(rel.x,${iceHeight}-cameraPosition.y,rel.y));
   if(px<.09&&!gone){
    vec2 p2=rel+look_.xz*(.15/max(.02,-look_.y));ivec2 c2;vec2 f2;vec3 sx;float rx;
    icePlace(p2,c2,f2);iceCell(c2,f2,sx,rx);
    if(iceMargin(iceAt(c2,sx.xy+f2),sx.z*${ragged.toFixed(1)})>=0.){open_=vec3(.24,.36,.41)*(.7+.6*t2.g);openRough=.45;tilt=vec2(0.);}
   }
  }
  // Snow catches on the rafts where pressure has piled them together.
  float bank=1.-smoothstep(1.,8.,abs(gap+26.*(mid-.5)+16.*(t1.b-.5)));
  open_=mix(open_,skin*(.93+.18*bank),frozen*(1.-wake)*smoothstep(.32,2.6,px));
  float whole=mix(holds?1.:0.,shut,blur);
  if(blur>=1.)whole=shut;
  skin=mix(open_,skin,whole);rough=mix(openRough,rough,whole);
  if(!holds)tilt*=mix(1.,whole,blur);
  // --- Loose snow, running before the wind ---
  if(iceRun.w>.01){
   vec2 u=iceRun.xy+vec2(dot(rel,iceBlow),dot(rel,vec2(-iceBlow.y,iceBlow.x)));
   iceDx=vec2(dot(ax,iceBlow),dot(ax,vec2(-iceBlow.y,iceBlow.x)));iceDy=vec2(dot(ay,iceBlow),dot(ay,vec2(-iceBlow.y,iceBlow.x)));
   // They wind a little, and always along the same bends.
   u.y+=(iceTex(q+vec2(71.,13.),vec2(480.,400.)).r-.5)*22.;
   vec2 v=u-vec2(iceRun.z*.18,0.);
   float gust=iceTex(v,vec2(1440.,360.)).r*.6+iceTex(v,vec2(480.,90.)).b*.4;
   float a=iceTex(u,vec2(240.,16.)).b*.55+iceTex(v+vec2(0.,5.),vec2(180.,9.)).g*.45;
   float blown=smoothstep(.48,.64,a)*smoothstep(.42,.56,gust)*iceRun.w*mix(whole,1.,.3)*(1.-smoothstep(1500.,4000.,range));
   skin=mix(skin*(1.-.16*iceRun.w*smoothstep(.34,.48,a)*(1.-blown)*(1.-smoothstep(300.,1500.,range))),vec3(.93,.95,.975),blown*.76);rough=mix(rough,.97,blown*.7);
  }
  diffuseColor.rgb=skin;iceRough=rough;
  vec2 back=vec2(tilt.x*.84-tilt.y*.5426,tilt.x*.5426+tilt.y*.84);
  iceN=normalize(vec3(-back.x,1.,-back.y));
 }
`
function sheetMaterial(u,own){
 const m=new T.MeshStandardMaterial({roughness:1})
 m.name='Lake ice'
 m.userData.run=own.iceRun.value
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u,own)
  shader.vertexShader='varying vec2 iceRel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niceRel=position.xz;')
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\n'+pars)
   .replace('#include <color_fragment>',body)
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(mat3(viewMatrix)*iceN);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=iceRough;')
 }
 return m
}
// Rings about the eye, so that no edge is ever long on the picture.
function rings(){
 const radii=[1.5,5,15,45,130,380,1100,3200,9000,21000],n=48,p=[0,0,0],index=[]
 for(const r of radii)for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push(r*Math.sin(a),0,r*Math.cos(a))}
 for(let i=0;i<n;i++)index.push(0,1+i,1+(i+1)%n)
 for(let k=0;k<radii.length-1;k++)for(let i=0;i<n;i++){
  const a=1+k*n+i,b=1+k*n+(i+1)%n
  index.push(a,a+n,b,b,a+n,b+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3))
 g.setIndex(index)
 return g
}
// The tiles about the eye, each in the slot that its place in the world gives
// it. Moving on replaces the farthest, and never shifts the others.
function tiles(chart,renderer,u){
 const held=new Array(slots*slots).fill(null)
 let map,patch,ca,cb,net,todo=[]
 function open(){
  const blank=new Uint8Array(wide*wide*4)
  for(let i=0;i<blank.length;i+=4){blank[i]=255;blank[i+3]=128}
  map=new T.DataTexture(blank,wide,wide)
  map.name='Ice tiles';map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
  renderer.initTexture(map)
  patch=new T.DataTexture(new Uint8Array(tileSize*tileSize*4),tileSize,tileSize)
  u.iceTiles.value=map
 }
 const to=new T.Vector2()
 return (ice,x,z,ms)=>{
  if(!map)open()
  const span=plateSize*every*tileSize,a=Math.floor(x/span),b=Math.floor(z/span)
  if(a!==ca||b!==cb||net!==ice.net){
   ca=a;cb=b;net=ice.net;todo=[]
   for(let j=-slots/2;j<slots/2;j++)for(let i=-slots/2;i<slots/2;i++){
    const k=(a+i&slots-1)+(b+j&slots-1)*slots,t=held[k]
    if(!t||t.a!==a+i||t.b!==b+j||net.tiles.get(t.a+4096*t.b)!==t)todo.push({a:a+i,b:b+j,k,d:(i+.5)**2+(j+.5)**2})
   }
   todo.sort((a,b)=>b.d-a.d)
  }
  const until=performance.now()+ms
  while(todo.length){
   const q=todo.pop(),t=iceTile(chart,net,q.a,q.b)
   held[q.k]=t;patch.image.data=t.data;patch.needsUpdate=true
   renderer.copyTextureToTexture(patch,map,null,to.set((q.a&slots-1)*tileSize,(q.b&slots-1)*tileSize))
   if(performance.now()>until)break
  }
  return todo.length
 }
}
const wrap=(v,n)=>v-Math.floor(v/n)*n
// Fine enough along the lake, seen from a man's height, only with a filter of its own.
function grain(renderer,shared){
 const {data,width,height}=shared.image,t=new T.DataTexture(data,width,height)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true
 return t
}
export function iceSheet(scene,chart,renderer,u,shared){
 const own={
  iceLay:{value:new T.Vector2()},iceBlow:{value:new T.Vector2(1,0)},iceRun:{value:new T.Vector4()},iceGrain:{value:null},
  iceHull:{value:Array.from({length:12},()=>new T.Vector4())},iceSize:{value:Array.from({length:12},()=>new T.Vector4())}
 }
 const load=tiles(chart,renderer,u)
 let sheet,ready=false,time,heading=1.87,run=0,blow=0,settled=false
 function build(camera){
  own.iceGrain.value=grain(renderer,shared)
  sheet=new T.Mesh(rings(),sheetMaterial(u,own))
  sheet.name='Frozen lake';sheet.frustumCulled=false;sheet.receiveShadow=true
  // Last of what is solid, so that nothing is drawn under a house or a hull.
  sheet.renderOrder=6;sheet.visible=false
  scene.add(sheet)
  renderer.compileAsync(sheet,camera,scene).then(()=>{ready=true},()=>{ready=true})
 }
 // Loose snow runs with the wind of the hour. When it goes round, the snow
 // lies down first and gets up again in the new direction: nothing sweeps
 // sideways over the lake.
 function drift(dt,x,z,wind){
  const yaw=wind?.yaw??1.87,force=Math.max(0,Math.min(1,((wind?.speed??10)-8.2)/3.4))
  const off=Math.abs(Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading)))
  if(!settled){settled=true;heading=yaw;blow=force}
  if(off>.45&&blow<.02)heading=yaw
  blow+=((off>.45?0:force*(1-u.iceThaw.value))-blow)*(1-Math.exp(-dt*(off>.45?.9:.35)))
  run=wrap(run+dt*(3+8*force),14400)
  const s=Math.sin(heading),c=-Math.cos(heading)
  own.iceBlow.value.set(s,c)
  own.iceRun.value.set(wrap(x*s+z*c-run,14400),wrap(z*s-x*c,14400),run,blow)
 }
 function update(dt,w,camera,wind,hulls){
  const ice=iceClock(chart,w,plot),on=ice?.level>.055
  u.iceLevel.value=on?ice.level:0
  if(!on){if(sheet)sheet.visible=false;return false}
  const {x,y,z}=camera.position
  if(!sheet)build(camera)
  load(ice,x,z,sheet.visible?1.2:9)
  u.iceThaw.value=ice.thaw
  const i=Math.floor(x/plateSize),j=Math.floor(z/plateSize)
  u.icePlate.value.set(i,j);u.iceInto.value.set(x-i*plateSize,z-j*plateSize)
  own.iceLay.value.set(wrap(x*.84+z*.5426,14400),wrap(z*.84-x*.5426,14400))
  drift(dt,x,z,wind)
  hulls?.(own.iceHull.value,own.iceSize.value,x,z)
  sheet.position.set(x,iceHeight,z)
  sheet.visible=ready&&y>-.05
  return sheet.visible
 }
 return {update,uniforms:own,get mesh(){return sheet}}
}
