import {cuts,cutDirs} from './caves/cut.js'
import {weatherAt} from '../shared/skies.js'
import {vaultGLSL} from './highseasSky.js'
import {cloudGLSL,cloudUniforms} from './cloudShade.js'
import {exposure,meadow} from './seasonView.js'
import {roadMap,roadGLSL} from './roads.js'
import * as T from 'three'
import {earthGLSL,earthUniforms,period} from './earth.js'
import {bankGround} from './bank.js'
import {dressPoint} from './ground.js'
import {square} from '../shared/lakeside.js'
import {stoneMaps,geology} from './wildStone.js'
import {trodden,treadGLSL} from './trodden.js'

// Granite breaks along its joints: tall uneven blocks, each leaning its own
// way, dark in the cracks, and streaked by what runs down from the top.
const jointGLSL=`
 vec2 shard2(vec2 c){c=mod(c,vec2(${period/4}.,${period/4}.));return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}
 vec4 shards(vec2 q,vec2 cell){
  vec2 g=q/cell,c=floor(g),f=g-c;float a=9.,b=9.;vec2 id=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec2 o=vec2(float(i),float(j)),h=shard2(c+o),d=abs(o+.06+.88*h.yx-f);float m=max(d.x*(1.1-.5*h.x),d.y*(.75+.5*h.y));
   if(m<a){b=a;a=m;id=h;}else if(m<b)b=m;
  }
  return vec4(id-.5,b-a,a);
 }
 // One wall: great slabs, and the smaller pieces they are coming apart into.
 vec4 wall(vec2 q){
  vec2 n=texture2D(minerals,q/24.).rb-.5,r=q+n*vec2(2.6,1.7)+vec2(.35*sin(q.y*1.0472),0.);
  vec4 big=shards(r,vec2(4.,8.)),bit=shards(r+n.yx,vec2(1.5,2.));
  float loose=smoothstep(-.1,.22,big.x+n.x);
  float crack=max(1.-smoothstep(0.,.045,big.z),(1.-smoothstep(0.,.07,bit.z))*loose*.6)*smoothstep(-.22,.12,n.y+.4*bit.y);
  return vec4(big.xy*vec2(1.25,.8)+bit.xy*vec2(.75,.6)*(.25+.75*loose),big.y*.5+bit.x*.35*loose,crack);
 }
 void fracture(vec3 q,vec3 way,float w,float range){
  vec2 f=pow(abs(way.xz),vec2(4.));f/=f.x+f.y+.0001;
  vec4 a=f.x>.05?wall(q.zy):vec4(0.),b=f.y>.05?wall(q.xy):vec4(0.);
  float near=1.-smoothstep(220.,640.,range);
  soilN+=(f.x*vec3(0.,a.y,a.x)+f.y*vec3(b.x,b.y,0.))*w*near;
  // Rust and lampblack run down from every shelf.
  float stain=texture2D(minerals,vec2(f.x>f.y?q.z:q.x,q.y*.12)/12.).g;
  soilC*=mix(vec3(1.),(1.+.5*(f.x*a.z+f.y*b.z))*(1.-.6*(f.x*a.w+f.y*b.w))*mix(vec3(.62,.6,.6),vec3(1.16,1.06,.98),smoothstep(.36,.6,stain)),w*near);
 }
`
// The survey is projected in real metres. Near the camera evaluate against
// exact island rings. Beyond the breakers the 20 m raster is sufficient.
function shoreMaterial(chart,firepit,roads,sky){
 const mat=new T.MeshStandardMaterial({roughness:1})
 const varying='varying vec3 bank, bankNormal, grid; varying vec2 strata; varying vec4 landA,landB;\n'
 const frost=exposure(mat)
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,cloudUniforms)
  shader.fragmentShader=cloudGLSL+shader.fragmentShader
  for(const key of ['sunDir','moonDir','horizon','zenith','gold','storm','day'])shader.uniforms[key]=sky[key]
  shader.uniforms.caveCuts={value:cuts}
  shader.uniforms.caveCutDir={value:cutDirs}
  shader.uniforms.frost=frost
  shader.uniforms.dryGrass=meadow
  Object.assign(shader.uniforms,stoneMaps(chart),earthUniforms(),trodden,roads.uniforms,{firepit:{value:firepit}})
  shader.vertexShader='attribute vec2 surface; attribute vec4 groundA,groundB;\n'+varying+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 local=mat3(modelMatrix)*position;
   bank=local+modelMatrix[3].xyz;
   grid=vec3(local.x+mod(modelMatrix[3].x,${period}.),bank.y,local.z+mod(modelMatrix[3].z,${period}.));
   bankNormal=normal;
   strata=surface;landA=groundA;landB=groundB;`)
  // A submerged lake or river bed cannot catch a second reflection of the sun.
  shader.fragmentShader='uniform vec4 caveCuts[4]; uniform vec2 caveCutDir[4];\n#define KW_BANK\n'+varying+geology+earthGLSL+jointGLSL+treadGLSL+roadGLSL+'uniform vec3 sunDir,moonDir,horizon,zenith; uniform float gold,storm,day,rutWet;\n'+vaultGLSL+'uniform float dryGrass; uniform vec4 frost; uniform vec4 firepit;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    vec3 landN=normalize(bankNormal),p=bank;
    if(caveCuts[0].z>0.)for(int i=0;i<4;i++){if(caveCuts[i].z<=0.)break;vec2 cd=p.xz-caveCuts[i].xy,dir=caveCutDir[i];if(dot(dir,dir)<.5){if(length(cd)<caveCuts[i].z)discard;}else{vec2 cq=vec2(-cd.x*dir.y+cd.y*dir.x,dot(cd,dir));if(all(lessThan(abs(cq),caveCuts[i].zw)))discard;}}
    // The bed is only known by its distance from shore, which leaves a crease
    // down the middle of every creek. Water has worn those away.
    landN=normalize(mix(landN,vec3(0.,1.,0.),.88*smoothstep(-.1,-.7,p.y)*(1.-smoothstep(.05,.34,abs(strata.x)))*smoothstep(.75,.9,landN.y)));
    float range=length(vViewPosition);
    float uncut=1.-smoothstep(.05,.34,abs(strata.x));
    vec4 needles=texture2D(minerals,p.xz*.32);
    vec4 mid=texture2D(minerals,p.xz*.034);
    vec4 cover=texture2D(minerals,p.xz*.00163);
    // Two turned copies at odd scales, so that nothing repeats from the air.
    vec4 broad=texture2D(minerals,mat2(.788,-.616,.616,.788)*p.xz*.0117+.37);
    vec4 vast=texture2D(minerals,mat2(.454,.891,-.891,.454)*p.xz*.0043+.61);
    float high=smoothstep(60.,260.,range);
    mid=mix(mid,broad,high*.62);
    float grain=needles.b-.5;
    float level=landN.y+.13*(mid.r-.5)+.09*(needles.g-.5);
    float steep=1.-smoothstep(.7,.84,level);
    float forest=smoothstep(.2,.7,cover.a*.42+cover.r*.58+mid.g*.19);
    float beach=(1.-smoothstep(.28,.95,p.y+.5*(mid.r-.5)))*uncut;
    // A worn path wanders beyond the tents, ending in the leaf litter.
    vec2 delta=p.xz-firepit.xy;
    vec2 lane=vec2(dot(delta,vec2(firepit.z,-firepit.w)),dot(delta,firepit.wz));
    float scuff=needles.g*.40+needles.r*.48+grain*.24-.45;
    float tread=1.-smoothstep(2.05,5.75,length(lane*vec2(1.1,.95))+scuff*1.91);
    float trail=(1.-smoothstep(.26,1.02,abs(lane.x-.57*sin(lane.y*.65)-.45)+scuff))*
      smoothstep(1.,3.,lane.y)*(1.-smoothstep(4.,11.,lane.y));
    float worn=trod(p.xz);
    float bare=max(max(tread,trail),smoothstep(.38,.62,worn+scuff*.34*step(.02,worn)))*uncut;
    float mire=landA.x*uncut,lea=landA.y*uncut,crop=landA.z*uncut,dome=landA.w*uncut,dune=landB.x*uncut,leafy=landB.y,sunk=landB.z*2.5,seep=landB.w*uncut;
    beach=max(beach*(1.-mire),dune);
    float ash=1.-smoothstep(.41,1.46,length(lane-vec2(.45,.84))+scuff*.42);
    soilStart(grid.xz,range);
    float left=1.;
    face(L_CLIFF,grid,landN,steep*.75,vec3(.8,1.08,1.7));
    face(L_MOSS,grid,landN,steep*smoothstep(.45,.6,mid.a)*.8,vec3(.8,.82,.86));
    if(steep>.02)fracture(grid,landN,steep,range);
    left-=steep;
    float dug=(1.-uncut)*left;
    soil(L_MUD,grid.xz,dug*.6,vec3(.7,.6,.52));
    soil(L_GRAVEL,grid.xz,dug*.5,vec3(.85));
    left-=dug;
    // The road: packed earth with grass down the middle where only the horse
    // walks, two ruts, and water standing in the ruts where it is low.
    vec2 cart=roadHere(p.xz);
    float way=smoothstep(.16,.8,cart.x+.42*(mid.r-.5)+.3*(needles.r-.5))*uncut,off=cart.y*4.,rut=0.,puddle=0.,rimMud=0.,crown=0.;
    if(way>.01){
     float worked=smoothstep(.3,.7,mid.b*.5+broad.g*.5);
     rut=(1.-smoothstep(.1,.36,abs(off-.79+.14*(needles.g-.5))))*way*mix(.5,1.,worked);
     crown=(1.-smoothstep(.2,.62,off+.5*(needles.r-.5)))*step(off,.98)*smoothstep(.36,.6,broad.r*.55+mid.g*.45+.12)*way;
     // Shallow basins along each wheel track. A wider damp bank dries last.
     if(off<1.45&&range<65.){
      vec2 phase=mat2(1.17,.69,-.76,1.36)*p.xz;
      float trough=sin(dot(p.xz,vec2(.403,-.521)));
      float depth=.49*sin(phase.x+trough)+.35*sin(phase.y)+.26*trough+.85*(broad.b-.5)+.25*(mid.r-.5)+rutWet*.26;
      float across=(off-.79+.1*(mid.b-.5))*(3.1-.5*rutWet);
      float basin=depth-.49-across*across+.064*(needles.g-.5);
      float levelRoad=way*smoothstep(.94,.993,landN.y)*(1.-smoothstep(34.,65.,range));
      rimMud=smoothstep(-.56,-.08,basin)*levelRoad;
      puddle=smoothstep(-.09,.14,basin)*levelRoad;
     }
     soil(L_TRAIL,grid.xz,left*way*(1.-crown)*.85,vec3(1.08,.9,.69)*(.8+.45*mid.g));
     soil(L_GRAVEL,grid.xz,left*way*(1.-crown)*(1.-rut)*.3*smoothstep(.4,.6,mid.a),vec3(.86,.74,.6));
     soil(L_MUD,grid.xz,left*rut*.8,vec3(.82,.66,.5));
     soil(L_GRASS,grid.xz,left*crown,vec3(.82,.98,.5));
     left*=1.-way;
    }
    float shingle=smoothstep(.4,.56,mid.b*.6+.4*needles.r)*(1.-.94*dune);
    soil(L_PEBBLES,grid.xz,left*beach*shingle,vec3(.86,.82,.74));
    soil(L_SAND,grid.xz,left*beach*(1.-shingle),mix(vec3(1.75,1.6,1.32),vec3(2.8,2.76,2.62)*(.9+.2*mid.a),dune));
    left*=1.-beach;
    float packed=worn>.02?smoothstep(.3,.62,mid.g*.5+mid.b*.5)*(1.-max(tread,trail)):0.;
    soil(L_MUD,grid.xz,left*bare*(worn>.02?.45+.55*packed:0.),vec3(1.12,.96,.78));
    soil(L_TRAIL,grid.xz,left*bare*(1.-.8*packed),mix(vec3(.74,.68,.6),vec3(.16),ash));
    left*=1.-bare;
    // Bare shield: pink and grey gneiss, with lichen on its back and moss,
    // needles and grass where a crack holds a little earth.
    float crack=smoothstep(.645,.71,mix(mid.r*.55+needles.g*.3+mid.b*.15,broad.r*.42+vast.r*.33+mid.b*.15+.05,high));
    float bald=dome*(1.-crack*.86);
    vec3 gneiss=mix(vec3(1.32,1.72,2.6),vec3(.98,1.5,2.7),smoothstep(.35,.65,cover.g*.6+mid.a*.4));
    // Drawn out in bands, pink and dark, all along the grain of the country.
    float band=sin(dot(p.xz,vec2(.62,.79))*1.35+7.*mid.g+2.2*needles.b)*.6+sin(dot(p.xz,vec2(.55,.83))*.31+9.*mid.b)*.55;
    gneiss*=mix(vec3(1.),mix(vec3(.66,.64,.62),vec3(1.24,1.04,.98),smoothstep(-.55,.6,band)),1.-.6*high);
    soil(L_CLIFF,grid.xz,left*bald*.95,gneiss);
    float lichen=smoothstep(.5,.68,mid.a*.6+needles.r*.4);
    soil(L_MOSS,grid.xz,left*bald*lichen*.4,vec3(1.2,1.38,1.2));
    left*=1.-bald*.93;
    // Peat, sedge and standing water.
    soil(L_MUD,grid.xz,left*mire*.8,vec3(.42,.36,.27));
    soil(L_GRASS,grid.xz,left*mire*smoothstep(.42,.62,mid.g*.6+needles.r*.4),vec3(1.02,.92,.5));
    left*=1.-mire*.95;
    // The clay plain, in long lots: stubble, hay, green rye and turned earth.
    vec2 lot=floor(vec2(p.x/182.+.13*sin(p.z*.004),p.z/410.));
    float crops=fract(lot.x*.61803+lot.y*.75488);
    float rows=mix(.5+.5*sin((fract(crops*7.)<.5?p.x:p.z)*8.2),.5,smoothstep(35.,110.,range));
    float ploughed=step(.82,crops),stubble=step(crops,.32),wheaten=step(crops,.56)-stubble,blooming=step(crops,.66)*step(.56,crops);
    float line=1.-smoothstep(.006,.016,abs(fract(p.x/182.+.13*sin(p.z*.004)+.5)-.5));
    // Every second line across is a road: two ruts, and grass where the horse walks.
    float road=abs(p.z-820.*floor(p.z/820.+.5))+.35*(broad.r-.5)+.3*(needles.r-.5)*step(range,60.);
    float furrow=crop*(1.-smoothstep(.24,.44,abs(road-.84)))*left*(1.-smoothstep(60.,240.,range)*.35);
    float lane_=crop*(1.-smoothstep(1.9,3.1,road))*left;
    ploughed*=1.-smoothstep(3.6,2.6,road);
    // Turned earth: a crest and a trench every two feet, and the light on one side of each.
    float turn=fract(crops*7.)<.5?p.x:p.z,fade_=1.-smoothstep(.12,.42,fwidth(turn));
    vec2 sunside=vec2(.6);
    #if NUM_DIR_LIGHTS > 0
    {vec3 sunF=directionalLights[0].direction*mat3(viewMatrix);sunside=vec2((fract(crops*7.)<.5?sunF.x:sunF.z)/max(.25,sunF.y),sunF.y);}
    #endif
    vec4 lumps=texture2D(minerals,p.xz*1.9+.31);
    float clod=(needles.r-.5)*.8+(mid.g-.5)*.5+(needles.a-.5)*.6+(lumps.r-.5)*.9*fade_;
    float w0=turn*8.2+clod*1.6,crest=.5+.5*sin(w0)+clod*.55,crest1=.5+.5*sin(w0+.9*sign(sunside.x))+clod*.4;
    float turned=ploughed*crop;
    soil(L_MUD,grid.xz,left*crop*mix(.3,.95,ploughed),mix(vec3(1.05,.86,.66),vec3(1.22,.98,.76),rows)*mix(1.,.72+.4*rows,ploughed));
    soil(L_GRASS,grid.xz,left*crop*(1.-ploughed*(1.-line))*mix(.62+.38*rows,.3+.7*rows,stubble),mix(mix(vec3(.86,.98,.46),vec3(1.72,1.45,.86),max(stubble,wheaten*.8)),vec3(.8,.95,.5),line));
    left*=1.-crop*.96;
    vec3 grassLight=mix(vec3(.56,1.11,.73),vec3(1.12,.97,.82),dryGrass);
    soil(L_GRASS,grid.xz,left*lea*.95,mix(vec3(.95,1.02,.55),vec3(1.5,1.3,.68),smoothstep(.35,.65,mid.b))*grassLight);
    soil(L_TRAIL,grid.xz,left*lea*smoothstep(.62,.74,mid.r*.6+needles.a*.4)*.45,vec3(.58,.5,.38));
    left*=1.-lea*.94;
    soil(L_MUD,grid.xz,left*seep*.55,vec3(.5,.46,.36));
    soil(L_MOSS,grid.xz,left*seep*.5,vec3(.72,.95,.5));
    left*=1.-seep*.75;
    float litter=smoothstep(.30,.50,needles.a*.3+mid.b*.45+forest*.3);
    float open1=smoothstep(.56,.70,mid.r*.7+needles.r*.3)*.7;
    soil(L_MUD,grid.xz,left*open1*(1.-litter)*.7,vec3(.5,.42,.33));
    // Maple woods lie ankle deep in leaves. Pines lay down a red-brown carpet.
    soil(L_LEAVES,grid.xz,left*litter*mix(forest*.35,1.,leafy),mix(vec3(1.55,1.14,.76),vec3(2.35,1.58,.95),leafy));
    soil(L_FOREST,grid.xz,left*(1.-litter*leafy)*mix(.3,1.,max(forest,1.-leafy)),mix(vec3(1.3,.9,.56),vec3(1.12,.92,.6),leafy));
    // Cushions of moss lie in the damp shade between them.
    float cushion=smoothstep(.5,.64,mid.a*.5+needles.g*.28+broad.b*.22);
    soil(L_MOSS,grid.xz,left*cushion*(1.-.6*leafy)*1.1,vec3(.62,.86,.3));
    soil(L_GRASS,grid.xz,left*(1.-litter*forest)*(1.-forest)*.9,grassLight*vec3(.74,.84,.5));
    soilEnd();
    if(turned>.01){
     float relief=clamp(1.+(crest-crest1)*clamp(abs(sunside.x),.35,1.6)*1.1,.35,1.7)*mix(.5,1.15,smoothstep(.05,.75,crest));
     vec3 loam=mix(vec3(.062,.04,.026),vec3(.15,.105,.068),smoothstep(.2,.95,crest+.25*(mid.b-.5)))*(.55+.5*needles.g+.45*mix(.5,smoothstep(.3,.7,lumps.g),fade_));
     soilC=mix(soilC,loam*mix(1.,relief,fade_),turned*.93*(1.-steep));
    }
    soilC=mix(soilC,mix(vec3(.1,.115,.038),vec3(.17,.15,.065),mid.g)*(.6+.8*needles.g),lane_*.8);
    soilC=mix(soilC,mix(vec3(.21,.16,.108),vec3(.14,.1,.066),smoothstep(.45,.6,mid.b))*(.62+.76*needles.b),furrow*.94);
    // Between the leaves it is dark. A floor all of one brown is a carpet.
    float woods=(1.-steep)*(1.-beach)*(1.-bare)*uncut*(1.-min(1.,crop+dune+mire))*(1.-bald)*(1.-way);
    soilC*=mix(1.,clamp(.28+7.4*dot(soilC,vec3(.3,.6,.1)),.34,1.5),woods*(1.-.75*soilFar)*.85)*mix(1.,.82,woods);
    float stoneAmount=steep;
    // Past the reach of the drawn blades the ground takes on their colour.
    float grown=mix(.17,1.,smoothstep(9.,58.,range))*(1.-steep)*(1.-beach)*(1.-bare)*uncut*(1.-min(1.,crop+dune))*(1.-bald)*(1.-way*(1.-.75*crown));
    if(way>.01){soilC*=mix(1.,.6,rut*(1.-soilFar*.6));soilC*=1.-.6*rimMud;soilN*=1.-puddle;}
    vec3 sward=mix(grassLight*vec3(.12,.145,.036),mix(vec3(.06,.088,.024),vec3(.115,.082,.028),leafy*smoothstep(.4,.6,mid.b)),forest);
    sward=mix(mix(sward,grassLight*mix(vec3(.1,.16,.036),vec3(.2,.19,.05),smoothstep(.4,.62,mid.b)),lea),mix(vec3(.085,.12,.032),vec3(.2,.168,.042),smoothstep(.4,.6,mid.b)),mire);
    sward=mix(sward,mix(vec3(.105,.115,.05),vec3(.135,.095,.045),smoothstep(.45,.62,mid.b)),dome);
    soilC=mix(soilC,sward*(.45+1.1*mid.g)*(.7+.6*needles.g),grown*mix(.72,.94,smoothstep(40.,110.,range)));
    // Beyond the drawn trees the slope takes the colour of its canopy.
    vec3 distant=mix(vec3(.075,.1,.03),vec3(.022,.05,.026),forest)*(.54+.92*mid.r);
    // Seen from the air there is always canopy, or marsh, and never bare floor.
    float aloft=smoothstep(45.,170.,cameraPosition.y);
    float away=smoothstep(mix(200.,70.,aloft),mix(900.,300.,aloft),range)*mix(smoothstep(.4,6.,p.y),smoothstep(.12,.7,p.y),aloft);
    distant=mix(distant,mix(vec3(.115,.12,.042),mix(vec3(.030,.052,.019),vec3(.085,.058,.017),smoothstep(.52,.66,mid.b))*(.45+1.05*needles.r),smoothstep(1.1,3.4,p.y+1.6*(mid.r-.5)))*(.7+.6*mid.g),aloft);
    // Each kind of country keeps its own colour to the horizon.
    distant=mix(distant,mix(vec3(.034,.058,.026),mix(vec3(.12,.115,.026),vec3(.2,.105,.022),smoothstep(.42,.62,mid.a*.6+cover.r*.4)),leafy*.75)*(.5+.85*mid.r),.75);
    // The bare shield has a grain. Ice ground it along its bands, pink and grey,
    // and pines stand in rows wherever a crack runs through it.
    float run=dot(p.xz,vec2(.62,.79)),over=dot(p.xz,vec2(-.79,.62)),wave=5.5*vast.g+3.*broad.b;
    float strip=texture2D(minerals,vec2(run/70.+.11*wave,over/420.)).r,thin=texture2D(minerals,vec2(run/23.+.17*wave,over/170.)+.4).g;
    vec3 shield_=mix(vec3(.335,.25,.2),vec3(.22,.215,.205),smoothstep(.36,.62,strip))*(.62+.8*thin);
    shield_=mix(shield_,vec3(.15,.155,.115),smoothstep(.5,.66,mid.a*.5+vast.b*.5)*.55);
    shield_=mix(shield_,vec3(.045,.066,.026)*(.6+.9*needles.g),smoothstep(.53,.62,thin*.55+broad.r*.45)*.9);
    vec3 field_=mix(vec3(.16,.19,.052),vec3(.37,.275,.1),stubble);
    field_=mix(mix(field_,vec3(.4,.27,.075),wheaten),mix(vec3(.21,.2,.09),vec3(.36,.34,.22),mid.r),blooming);
    field_=mix(mix(field_,vec3(.15,.1,.062),ploughed),vec3(.075,.11,.035),line*.8);
    distant=mix(distant,field_*(.8+.35*mid.g),crop);
    {float wide_=max(1.7,fwidth(p.z)*.8);distant=mix(distant,vec3(.235,.185,.125),crop*(1.-smoothstep(wide_*.8,wide_*1.7,road))*min(1.,2.6/wide_));}
    distant=mix(distant,grassLight*mix(vec3(.17,.185,.055),vec3(.25,.215,.085),mid.b),lea*.9);
    distant=mix(distant,mix(vec3(.155,.135,.055),vec3(.095,.115,.04),smoothstep(.4,.6,mid.b))*(.7+.6*mid.r),mire);
    distant=mix(distant,mix(shield_,vec3(.085,.09,.05),crack*.6)*(.8+.4*mid.a),dome*.9);
    distant=mix(distant,vec3(.5,.41,.27),dune);
    // Ferns and moss close over the brown between the stems.
    float ferns=(1.-min(1.,mire+crop+lea+dome+dune))*aloft*smoothstep(.35,.75,p.y)*smoothstep(.34,.62,mid.g*.5+needles.r*.3+cover.b*.2);
    soilC=mix(soilC,vec3(.052,.074,.02)*(.5+1.*needles.g),ferns*.8*(1.-steep));
    soilC=mix(soilC,distant,away);
    // Nothing that grows lies flat. Lumps and hollows of a few metres, lit
    // from where the sun stands, for all that is past the drawn blades.
    #if NUM_DIR_LIGHTS > 0
    float lumpy=smoothstep(26.,80.,range)*(1.-smoothstep(500.,1300.,range))*(1.-steep)*(1.-beach)*(1.-bare)*uncut*(1.-crop*.8)*(1.-dome*.55);
    if(lumpy>.01){
     vec3 sunW=directionalLights[0].direction*mat3(viewMatrix);
     vec2 to=sunW.xz/max(.3,length(sunW.xz));
     vec4 l0=texture2D(minerals,p.xz*.14+.2),l1=texture2D(minerals,(p.xz+to*.9)*.14+.2),l2=texture2D(minerals,(p.xz+to*.36)*.32);
     float swell=(l0.r-l1.r)*1.15+(l0.b-l1.b)*.7+(needles.r-l2.r)*.55,hollow=smoothstep(.3,.62,l0.r*.5+needles.r*.3+l0.b*.2);
     soilC*=mix(1.,clamp(1.+swell*min(3.4,1.5/max(.2,sunW.y)),.25,1.9)*mix(.55,1.2,hollow),lumpy);
    }
    #endif
    // From further off, and from the air, a pale line through the trees.
    float ribbon=roadFar(p.xz)*uncut;ribbon=max(ribbon*(1.-roadNear),max(way*roadNear,ribbon*.8)*away);
    soilC=mix(soilC,vec3(.27,.205,.13)*(.72+.56*mid.g),ribbon*.9);
    float damp=max((1.-smoothstep(.02,.33,p.y+.2*(needles.r-.5)))*(1.-min(1.,sunk*30.)),max(mire*.45*smoothstep(.62,.4,mid.g),seep*.5));
    // Pond water is weak tea.
    if(sunk>.004)soilC*=mix(1.,.62,min(1.,sunk*14.))*exp(-sunk*vec3(.8,1.15,2.1))*(1.-.4*away);
    // The lake too, though clearer. A swimmer looks through less of it.
    float drowned=max(0.,-p.y)*uncut*smoothstep(-.05,.5,cameraPosition.y)*(1.-min(1.,sunk*30.));
    soilC*=exp(-min(drowned,4.)*vec3(.5,.62,1.25));
    #ifdef KW_FROST
     float drift=clamp(.42+needles.r*.31+mid.g*.37-way*.13-rut*.38,.0,1.);
     float snowCover=smoothstep(.33,.82,landN.y)*smoothstep(-.02,.075,p.y)*smoothstep(.01,.74,frost.z*drift);
     soilC*=mix(vec3(1.),vec3(1.16,.86,.64),max(frost.x,frost.y));
     soilC*=mix(vec3(1.),vec3(.93,1.25,.76),frost.w);
     soilC=mix(soilC,vec3(.86,.89,.93)*(.81+.28*drift),snowCover);
     // No wave has wet the shore since the lake froze.
     damp*=1.-snowCover;puddle*=1.-snowCover;rimMud*=1.-snowCover;
    #endif
    diffuseColor.rgb*=soilC*(1.-damp*.5)*strata.y*(.8+.42*mid.g);`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal=normalize(mat3(viewMatrix)*mix(landN+soilN*(1.05-.8*away),vec3(0.,1.,0.),puddle));`)
   .replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=mix(mix(clamp(soilR*1.15,.3,1.),.3,damp*.8),.39,rimMud);`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #ifdef USE_SHADOWMAP
     float sunlight=mix(1.,cloudShade(p.xz-cameraPosition.xz),cloudBand.y);
     reflectedLight.directDiffuse*=sunlight;
     reflectedLight.directSpecular*=sunlight;
    #endif`)
   .replace('#include <opaque_fragment>',`
    if(puddle>.001){
     vec3 ray=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
     float grazing=1.-clamp(ray.y,0.,1.);
     float glass=.065+.84*pow(grazing,5.);
     vec3 skyLight=vault(ray);
     outgoingLight=mix(outgoingLight,mix(outgoingLight*.69,skyLight,glass),puddle);
    }
    #include <opaque_fragment>`)
 }
 return mat
}

function topology(n){
 const indices=[],edge=[],stride=n+1
 for(let i=0;i<n;i++){
  for(let j=0;j<n;j++){
   const k=i*stride+j
   indices.push(k,k+stride,k+1,k+1,k+stride,k+stride+1)
  }
 }
 for(let i=0;i<n;i++)edge.push(i)
 for(let i=0;i<n;i++)edge.push(i*stride+n)
 for(let i=0;i<n;i++)edge.push(n*stride+n-i)
 for(let i=0;i<n;i++)edge.push((n-i)*stride)
 for(let i=0;i<edge.length;i++){
  const j=(i+1)%edge.length,k=stride*stride
  indices.push(edge[i],edge[j],k+i,k+i,edge[j],k+j)
 }
 return {indices:new Uint16Array(indices),edge}
}

// Build a leaf grid incrementally so streaming a 48x48 tile while flying never
// blocks a frame. Includes a slim vertical skirt so mismatched levels never gap.
function shoreTileJob(chart,mat,x,z,size,n,net){
 const step=size/n,m=n+3,row=n+1,count=row*row+net.edge.length
 const samples=new Float32Array(m*m)
 const near=step<=8,land=(chart.source||chart).country,coarse=step>2
 let high=-Infinity,phase=0,rj=-1
 let vs,ns,a,b
 return function work(until){
  if(land)land.coarse=coarse
  if(phase===0){
   for(;rj<=n+1;rj++){
    let k=(rj+1)*m
    const v=z+step*rj
    for(let i=-1;i<=n+1;i++,k++){
     const h=near?chart.height(x+step*i,v):chart.fast(x+step*i,v)
     if(h>high)high=h
     samples[k]=h
    }
    if(((rj+1)&3)===3&&rj<n+1&&performance.now()>until){rj++;if(land)land.coarse=false;return null}
   }
   // Only a diver can see the deep floor. Keep it on the finest ring
   // so the camera can cross the waterline without rebuilding terrain.
   if(high< -4&&size>32){if(land)land.coarse=false;return {mesh:null,canCast:false}}
   vs=new Float32Array(count*3);ns=new Float32Array(count*3)
   a=new Uint8Array(4*count);b=new Uint8Array(4*count)
   phase=1;rj=0
  }
  const dy=2*step
  for(;rj<=n;rj++){
   let k=rj*row
   const v=z+step*rj
   for(let i=0;i<=n;i++,k++){
    const idx=(rj+1)*m+i+1,h=samples[idx]
    const dx=samples[idx-1]-samples[idx+1],dz=samples[idx-m]-samples[idx+m]
    const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz),k3=k*3
    vs[k3]=i*step;vs[k3+1]=h;vs[k3+2]=rj*step
    ns[k3]=dx*inv;ns[k3+1]=dy*inv;ns[k3+2]=dz*inv
    if(land)dressPoint(a,b,k,x+i*step,v,h,land,!near)
   }
   if((rj&3)===3&&rj<n&&performance.now()>until){rj++;if(land)land.coarse=false;return null}
  }
  if(land)land.coarse=false
  const drop=Math.min(58,1.4*step+.45),base=row*row
  for(let i=0;i<net.edge.length;i++){
   const e=net.edge[i],t=base+i,e3=e*3,t3=t*3
   vs[t3]=vs[e3];vs[t3+1]=vs[e3+1]-drop;vs[t3+2]=vs[e3+2]
   ns[t3]=ns[e3];ns[t3+1]=ns[e3+1];ns[t3+2]=ns[e3+2]
   if(land){
    const e4=e*4,t4=t*4
    a[t4]=a[e4];a[t4+1]=a[e4+1];a[t4+2]=a[e4+2];a[t4+3]=a[e4+3]
    b[t4]=b[e4];b[t4+1]=b[e4+1];b[t4+2]=b[e4+2];b[t4+3]=b[e4+3]
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(vs,3))
  geo.setAttribute('normal',new T.BufferAttribute(ns,3))
  geo.setAttribute('surface',new T.BufferAttribute(net.surface??=Float32Array.from({length:count*2},(_,i)=>i%2),2))
  geo.setAttribute('groundA',new T.BufferAttribute(a,4,true))
  geo.setAttribute('groundB',new T.BufferAttribute(b,4,true))
  geo.setIndex(new T.BufferAttribute(net.indices,1))
  geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,mat)
  if(high< -4)mesh.layers.set(1)
  mesh.position.set(x,0,z);mesh.updateMatrix();mesh.matrixAutoUpdate=false
  mesh.receiveShadow=size<=512
  const canCast=size<=256&&high>=-4
  mesh.castShadow=false
  return {mesh,canCast}
 }
}

// Coarse parents remain live while their children stream. Reusing parent
// tiles for subsequent turns and a discard margin around the player prevents
// a burst of terrain generation when the helm swings back to the shore.
export function coasts(scene,chart,quality,sky){
 // Double vertices per tile and match the center-distance split ratio so vertex
 // spacing stays slightly finer than before with ~3x fewer terrain draw calls.
 const n=quality==='high'?64:quality==='low'?32:48
 const firepit=new T.Vector4(1e5,1e5,1,0)
 const roads=roadMap(),net=topology(n)
 roads.uniforms.rutWet={value:0}
 const mat=shoreMaterial(chart,firepit,roads,sky)
 const root=new T.Group()
 root.name='Canadian Shield';root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false
 scene.add(root);root.updateMatrixWorld(true)
 const attach=m=>{m.visible=false;root.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false}
 const place=m=>{m.updateMatrix();m.matrixWorldAutoUpdate=true;m.updateMatrixWorld(true);m.matrixWorldAutoUpdate=false}
 const store=new Map(),draw=[]
 let far=12288
 const lod=quality==='high'?.88:quality==='low'?.46:.56
 let cx=Infinity,cz=Infinity,revision=0,budget=0,pending=false,urgent=false,lastVersion=0,spade=false,rush=0,strokes=0
 function visit(x,z,size){
  const dx=Math.max(0,x-cx,cx-x-size),dz=Math.max(0,z-cz,cz-z-size)
  const dist=dx*dx+dz*dz
  if(dist>far*far)return true
  const key=x+':'+z+':'+size
  let tile=store.get(key)
  const edits=size===16?chart.map?.get(square(x,z)):null
  const stamp=edits&&edits.length*16+(chart.map.has(square(x+16,z))?1:0)+(chart.map.has(square(x-16,z))?2:0)+(chart.map.has(square(x,z-16))?4:0)+(chart.map.has(square(x,z+16))?8:0)
  // Ground that has been dug since. What was there stays in sight until the new
  // shape is ready, and what lies underfoot does not wait for its turn.
  if(edits&&(!tile||stamp!==tile.revision)){
   if(performance.now()>(dist<900?strokes:budget)){
    pending=true;if(dist<14400)urgent=true
    if(!tile?.mesh)return false
   }else{
    const bank=tile?.bank||bankGround(chart,mat,x,z),mesh=bank.update(edits)
    if(tile&&!tile.bank&&tile.mesh){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    if(tile?.bank)place(mesh);else attach(mesh)
    tile={bank,mesh,canCast:true,revision:stamp,last:revision};store.set(key,tile)
   }
  }
  if(tile&&tile.job){
   tile.last=revision
   if(performance.now()<=budget){
    const out=tile.job(budget)
    if(out){tile.job=null;tile.mesh=out.mesh;tile.canCast=out.canCast;if(out.mesh)attach(out.mesh)}
   }
   if(tile.job){pending=true;if(dist<14400)urgent=true;return false}
  }
  if(!tile){
   if(performance.now()>budget){pending=true;if(dist<14400)urgent=true;return false}
   const job=shoreTileJob(chart,mat,x,z,size,n,net)
   const out=job(budget)
   if(out){
    tile={mesh:out.mesh,canCast:out.canCast,revision:stamp,last:revision};store.set(key,tile)
    if(out.mesh)attach(out.mesh)
   }else{
    tile={mesh:null,job,canCast:false,revision:stamp,last:revision};store.set(key,tile)
    pending=true;if(dist<14400)urgent=true;return false
   }
  }
  tile.last=revision
  let show=true
  // Only split 32 m leaves down to 16 m when terrain edits exist in that square,
  // or when somebody stands there with a spade: then it is ready before they dig.
  const hasEdit=size===32&&chart.map&&(chart.map.has(square(x,z))||chart.map.has(square(x+16,z))||chart.map.has(square(x,z+16))||chart.map.has(square(x+16,z+16)))||size===32&&spade&&dist<64
  if(size>32&&dist<size*size*lod*lod||hasEdit&&dist<3600){
   const s=size/2,first=draw.length
   // The ground underfoot comes first.
   const u=cx<x+s?0:s,v=cz<z+s?0:s
   const ready=visit(x+u,z+v,s)&&visit(x+s-u,z+v,s)&&visit(x+u,z+s-v,s)&&visit(x+s-u,z+s-v,s)
   // A partially streamed set would fight its parent for depth. Only
   // swap in the children as a complete set, retaining the cached work.
   if(!ready)draw.length=first
   show=!ready
  }
  if(show&&tile.mesh){
   tile.mesh.castShadow=tile.canCast&&dist<25600
   draw.push(tile.mesh)
  }
  return true
 }
 function refresh(x,z,initial=false,up=0,digging=false){
  // Sample the passing shower even when we have just arrived.
  const now=sky.drift.value
  roads.uniforms.rutWet.value=Math.max(sky.rain.value,.8*weatherAt(now-66,x,z).rain,.42*weatherAt(now-132,x,z).rain)
  if(!pending&&chart.version===lastVersion&&spade===digging&&Math.abs(x-cx)+Math.abs(z-cz)<7)return
  if(chart.version!==lastVersion)rush=performance.now()+900
  spade=digging
  roads.update(x,z)
  const camp=chart.camps?.find(c=>Math.abs(c.x-x)<180&&Math.abs(c.z-z)<180)
  if(camp)firepit.set(camp.x,camp.z,Math.cos(camp.facing),Math.sin(camp.facing))
  else firepit.set(1e5,1e5,1,0)
  lastVersion=chart.version;far=12288+Math.min(1,up/1100)*8192
  if(Math.abs(x-cx)+Math.abs(z-cz)>2200)initial=true
  cx=x;cz=z;revision++;pending=false
  const until=performance.now()
  // Somebody is waiting to see what their spade did.
  strokes=until+(initial?240:8)
  budget=until+(initial?240:until<rush?6:urgent?3.5:2)
  urgent=false
  for(const mesh of draw)mesh.visible=false
  draw.length=0
  const span=8192
  const a=Math.floor(x/span),b=Math.floor(z/span)
  visit(a*span,b*span,span)
  for(let i=Math.floor((x-far)/span);i<=Math.floor((x+far)/span);i++)
   for(let j=Math.floor((z-far)/span);j<=Math.floor((z+far)/span);j++)if(i!==a||j!==b)visit(i*span,j*span,span)
  for(const mesh of draw)mesh.visible=true
  if(!pending||store.size>400){
   const cut=revision-(pending?24:7)
   for(const [key,tile] of store){
    if(tile.last>=cut)continue
    if(tile.mesh){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    store.delete(key)
   }
  }
 }
 refresh.stats=()=>({pending,chunks:store.size,visible:root.children.filter(m=>m.visible).length})
 return refresh
}
