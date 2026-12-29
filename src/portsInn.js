import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {banner} from './portsStreet.js'
import {fielded} from './portsTrades.js'
import {wrought,worn} from './portsIronwork.js'
import {moulding,lathe,scale} from './timbers.js'
import {rug} from './prints.js'
import {lookOf,facing,wallSections,ground,hanging,between} from './portsInnLooks.js'
import {has,high,size} from './props.js'
import {keepsakes,taken,kept,clear} from './portsInnKeepsakes.js'

const {cos,sin,PI,floor,max,min,abs,round}=Math,walnut=0x5b3a26

// Four walls, a floor and a beamed ceiling behind an open door. The room on the
// other side of the gate is built the same way.
export function shell(b,l,{w,d,door,ceiling,endWall},look,stage){
 const base=-.12,X=w/2,Z=d/2,cap_=look.cap||oak
 if(stage===0){
  const wing=X-door*.5
  b.box('stone',l.rock,0,base,-Z+.173,w,ceiling-base,.346,.51)
  for(const f of sides){
   wallSections(d-.66,base,ceiling,endWall!=null&&endWall!==f,(z,y,len,h)=>
    b.box('stone',l.rock,f*(X-.171),y,z,.342,h,len,.55))
   b.box('stone',l.rock,f*(X-wing/2),base,Z-.173,wing,ceiling-base,.346,.51)
  }
  b.box('stone',l.rock,0,2.61,Z-.173,door,ceiling-2.61,.346)
  return
 }
 if(stage!==1)return
 // A recessed doorway with thick splayed oak jambs.
 for(const f of sides){
  b.box('oak',oak,f*(door/2+.046),0,Z-.14,.203,2.75,.601)
  b.box('stone',granite,f*door*.501,0,Z-.14,.307,.342,.734)
  b.beam('oak',oak,[f*door*.5,2.21,Z+.068],[f*(door*.5-.41),2.64,Z+.068],.14,.184)
 }
 b.box('oak',soot,0,2.53,Z-.068,door+.53,.279,.551)
 b.box('oak',honey,0,2.575,Z+.22,door+.29,.16,.063)
 b.box('stone',lime,0,0,Z-.051,door,.023,.679)
 b.box('oak',look.sky,0,ceiling-.084,0,w-.591,.114,d-.614)
 const n=max(3,floor(w/2.21))
 for(let j=0;j<=n;j++){
  const x=(w-.86)*(j/n-.5)
  b.box('oak',look.beam,x,ceiling-.31,0,.196,.246,d-.52)
  for(const f of sides){
   b.beam('oak',honey,[x,ceiling-.826,f*(Z-.36)],[x,ceiling-.274,f*(Z-1.062)],.121)
   if(f===-1||Math.abs(x)>door*.5+.11)b.box('oak',oak,x,.03,f*(Z-.374),.168,ceiling-.22,.124)
  }
 }
 // Boards underfoot, worn pale down the middle, and limewash over oak panelling.
 const lay=[],inside=d-.66
 for(let i=0,x=-X+.34;x<X-.36;i++){const k=.2+.07*sin(i*2.7)**2;lay.push([x+k/2,min(k,X-.34-x)]);x+=k}
 if(!ground(b,look,w,d))for(const [i,[x,k]]of lay.entries()){
  const cut=(i*.618%1-.5)*inside*.7,walked=1.05-.3*min(1,abs(x)/2.6)
  for(const [from,to]of[[-inside/2,cut],[cut,inside/2]])b.face('oak',look.boards[i%3?0:1],[x-k/2+.003,.012,to],[x+k/2-.003,.012,to],[x+k/2-.003,.012,from+.004],[x-k/2+.003,.012,from+.004],walked*(.9+.12*sin(i*5+from)))
 }
 b.box('plain',0x17100c,0,.0,0,w-.7,.006,inside)
 const chalk=look.chalk
 const panelling=(m,wide,z,skip=()=>false,windows=false)=>{
  const open=windows&&endWall!=null
  if(facing(m,look,wide,z,ceiling,l,{windows,open}))return
  wallSections(wide,.86,ceiling-.09,open,(x,y,w,h)=>m.panel('lime',chalk,x,y,z-.022,w,h))
  m.panel('oak',look.cap?look.wain:walnut,0,0,z,wide,.88)
  const n=max(2,round(wide/.82)),step=wide/n
  for(let i=0;i<n;i++){const x=(i+.5)*step-wide/2;if(!skip(x))fielded(m,look.wain,x-step*.42,x+step*.42,.2,.77,z+.004,.06)}
  moulding(m,'oak',cap_,[[-wide/2,.85,z],[wide/2,.85,z]],[0,0,1],cap)
  moulding(m,'oak',cap_,[[-wide/2,.09,z],[wide/2,.09,z]],[0,0,1],foot)
 }
 panelling(b.at(0,0,0),w-.7,-Z+.372)
 for(const f of sides){
  const wing=X-door*.5-.36
  panelling(b.at(f*(door/2+wing/2+.06),0,0,PI),wing-.1,-Z+.372)
  const side=b.at(f*(X-.356),0,0,-f*PI/2)
  panelling(side,inside,.012,undefined,f!==endWall)
  if(f===endWall)continue
  for(const s of sides){
   const x=1.33*s
   if(endWall==null){
    side.panel('oak',soot,x,.94,.02,1.3,1.62)
    side.panel('lit',0xe9ab63,x,1.03,.03,1.09,1.4)
   }else{
    side.panel('clearPane',0xc9e0db,x,1.03,.03,1.09,1.4)
    for(const k of sides){
     side.box('oak',walnut,x+k*.57,1.02,-.16,.06,1.42,.4)
     side.box('oak',walnut,x,1.7+k*.7,-.16,1.16,.06,.4)
    }
   }
   for(const k of sides)moulding(side,'oak',oak,[[x+k*.6,.98,.03],[x+k*.6,2.5,.03]],[0,0,1],scale(cap,.9),{up:[-k,0,0]})
   moulding(side,'oak',oak,[[x-.72,2.52,.03],[x+.72,2.52,.03]],[0,0,1],scale(cap,1.5))
   moulding(side,'oak',honey,[[x-.76,.96,.03],[x+.76,.96,.03]],[0,0,1],[[-.02,-.05],[.13,-.04],[.15,-.015],[.15,.02],[.13,.03],[-.02,.03]])
   side.box('oak',soot,x,1.03,.05,.05,1.42,.05)
   side.box('oak',soot,x,1.72,.05,1.1,.046,.045)
   // Short curtains, tied back.
   for(const k of sides)for(let q=0;q<4;q++){const u=x+k*(.5-q*.055),r=.03;side.tube('canvas',f>0?l.trim:l.dye,[[u,2.46,.1],[u+k*.01,2,.1],[u+k*(.03+q*.03),1.6,.11],[u+k*.015,1.15,.1]],t=>r*(1+.35*sin(q*2+1)*(t>.5?.6:1)*(1-Math.abs(t-.66)*.6)),7,(p,at)=>.62+.38*(q%2))}
   side.tube('brass',worn,[[x-.7,2.47,.1],[x+.7,2.47,.1]],.012,7)
  }
 }
}
const cap=[[-.03,-.045],[.045,-.045],[.06,-.03],[.06,-.005],[.085,.012],[.085,.04],[-.03,.04]],foot=[[-.02,-.08],[.035,-.08],[.035,.05],[.015,.08],[-.02,.08]]
// The bar and benches follow the same plan as the collision surfaces in
// streets.js. This room is the ground floor of the inn facing the quay.
export function taproom(b,p,l,stage){
 const ceiling=p.room.ceiling
 const {w,d,room}=p,X=w/2,Z=d/2
 const {door,table,hearth,screen,endWall}=room,look=lookOf(l.port.id)
 // Build shelves, counter, rail and contents in the frame of the serving
 // wall. The sign over the door and the furnishings stay in the room.
 const a=room.bar.a,bar=a?{x:0,z:-.89,w:room.bar.w}:room.bar
 const counter=a?b.at(room.bar.x+.89*sin(a),0,room.bar.z+.89*cos(a),a):b
 shell(b,l,{w,d,door,ceiling,endWall},look,stage)
 if(!stage)return
 const near=stage===2
 if(!near){
  // The long oak counter and service shelves.
  counter.box('oak',walnut,bar.x,.02,bar.z,bar.w,1,.64)
  const front=counter.at(bar.x,0,bar.z+.322),bays=max(3,round(bar.w/.8)),bay=bar.w/bays
  for(let i=0;i<bays;i++)fielded(front,look.bar,(i+.5)*bay-bar.w/2-bay*.4,(i+.5)*bay-bar.w/2+bay*.4,.2,.86,.004,.07)
  for(let i=0;i<=bays;i++){
   const x=i*bay-bar.w/2
   moulding(front,'oak',oak,[[x,.08,.01],[x,.95,.01]],[0,0,1],[[-.02,-.055],[.03,-.055],[.05,-.035],[.05,.035],[.03,.055],[-.02,.055]],{up:[1,0,0]})
   lathe(front,'oak',honey,x,.88,.045,[[.03,0],[.05,.03],[.035,.06],[.06,.11],[.06,.14]],8)
  }
  moulding(front,'oak',oak,[[-bar.w/2,.09,0],[bar.w/2,.09,0]],[0,0,1],foot)
  for(const f of sides){const end=counter.at(bar.x+f*bar.w/2,0,bar.z,f*PI/2);fielded(end,look.bar,-.26,.26,.2,.86,.004,.07);moulding(end,'oak',oak,[[-.34,.09,0],[.34,.09,0]],[0,0,1],foot)}
  // A slab of elm for the top, its edge rubbed round by sleeves.
  moulding(counter,'oak',0xb8854f,[[bar.x-bar.w/2-.06,1.076,bar.z],[bar.x,1.073,bar.z],[bar.x+bar.w/2+.06,1.076,bar.z]],[0,0,1],[[-.4,-.05],[.36,-.05],[.4,-.03],[.425,0],[.415,.03],[.38,.055],[-.4,.055]])
  // Dresser behind it.
  counter.box('oak',walnut,bar.x,.48,-2.72,bar.w,2.38,.12,.9)
  for(let i=0;i<round(bar.w/.2);i++)counter.panel('oak',look.shelf,bar.x-bar.w/2+(i+.5)*bar.w/round(bar.w/.2),.5,-2.655,bar.w/round(bar.w/.2)-.008,2.34)
  for(const y of [1.045,1.565,2.125])moulding(counter,'oak',honey,[[bar.x-bar.w/2,y,-2.535],[bar.x+bar.w/2,y,-2.535]],[0,0,1],[[-.13,-.035],[.15,-.035],[.165,-.02],[.165,.01],[.18,.02],[.18,.036],[-.13,.036]])
  moulding(counter,'oak',oak,[[bar.x-bar.w/2-.1,2.82,-2.54],[bar.x+bar.w/2+.1,2.82,-2.54]],[0,0,1],[[-.14,-.1],[.15,-.1],[.17,-.06],[.17,-.02],[.24,.05],[.24,.09],[-.14,.09]])
  for(let i=0;i<=2;i++)counter.box('oak',oak,bar.x+(i-1)*(bar.w/2-.04),.5,-2.56,.075,2.24,.33)
  counter.box('oak',walnut,bar.x,.02,-2.56,bar.w,.98,.36)
  for(let i=0;i<bays;i++)fielded(counter,0x8a5c38,bar.x+(i+.5)*bay-bar.w/2-bay*.42,bar.x+(i+.5)*bay-bar.w/2+bay*.42,.14,.94,-2.378,.06)
 }
 if(!near){
  // The sign hangs in a carved frame.
  for(const [at,to]of[[[-.9,1.13],[.9,1.13]],[[.9,2.67],[-.9,2.67]],[[.9,1.13],[.9,2.67]],[[-.9,2.67],[-.9,1.13]]])
   moulding(b,'oak',0x7a5230,[[...at,-2.6],[...to,-2.6]],[0,0,1],[[-.03,-.06],[.02,-.075],[.06,-.05],[.045,-.01],[.03,.03],[-.03,.04]].map(([o,u])=>[o,-u]),{up:[to[1]-at[1],at[0]-to[0],0]})
 }
 const rng=streetRandom(p.seed)
 bench(b.at(table.x,0,table.z),table.w,near,l,rng)
 grate(b.at(hearth.x,0,hearth.z,hearth.a),near,l)
 if(room.settle)settle(b,room.settle,l,near)
 if(screen)partition(b.at(screen.x,0,screen.z),screen.d,ceiling,look,near)
 if(!near)return
 keepsakes(b,p,l)
 rug(b,['rug','kilim','faded'][p.seed%3],0,.014,.32,1.72,3.3)
 hanging(b.at(.04,0,.17),look,ceiling,w*.5)
 for(const y of [1.08,1.61,2.168]){
  const n=floor((bar.w-.5)/.24)
  for(let i=0;i<n;i++){
   if(rng()<.21)continue
   bottle(counter,bar.x+(i-(n-1)*.5)*.24,y,-2.514,rng)
  }
 }
 for(let i=0;i<5;i++)if(!clear[l.port.id]?.(i))cup(counter,bar.x+(i-2)*.31,1.131,bar.z+.145,i)
 counter.put('keg',bar.x-bar.w*.42,1.131,bar.z-.02,PI/2,.5)
 // A smoking rail over the counter with the week's meat and herbs on hooks.
 const rail=ceiling-.42,at=bar.z-.32
 for(const f of sides)counter.tube('brass',wrought,[[bar.x+f*bar.w*.4,ceiling-.08,at],[bar.x+f*bar.w*.4,rail,at]],.009,6)
 counter.tube('brass',wrought,[[bar.x-bar.w*.44,rail,at],[bar.x+bar.w*.44,rail,at]],.014,8)
 for(const [i,[name,s]]of[['ham',.85],['garlic',.9],['ham',.7],['herbs',.9],['garlic',.8],['herbs',.8]].entries())hung(counter,name,bar.x+(i/5-.5)*bar.w*.74,rail,at,.1+.05*(i%3),i*1.3,s)
 // Whoever keeps the bar has to see what is in the bottles.
 for(const f of sides){counter.cord([[bar.x+f*bar.w*.222,rail,at],[bar.x+f*bar.w*.222,rail-.12,at+.02]],.005,iron);counter.lamp(bar.x+f*bar.w*.222,rail-.12,at+.02,.62,{a:f,glow:1.75})}
 // Two charts and a hanging for the long wall.
 for(const f of sides){
  if(f===endWall)continue
  const side=b.at(f*(X-.35),0,0,-f*PI/2),z=.03
  const c=kept[l.port.id];between(side,look,f,l,p.seed,z,c?.[0]===f?c[1]:0)
 }
 bottle(counter,bar.x+bar.w*.3,1.131,bar.z-.146,rng)
 if(!clear[l.port.id])bottle(counter,bar.x-bar.w*.3,1.131,bar.z-.069,rng)
 for(const f of sides){counter.round('brass',0xb48a4c,bar.x+bar.w*.381*f,.27,bar.z+.53,.036,.06,.036);counter.beam('brass',0xb48a4c,[bar.x+bar.w*.381*f,.3,bar.z+.53],[bar.x+bar.w*.381*f,.12,bar.z+.352],.03)}
 counter.tube('brass',0xb48a4c,[[bar.x-bar.w*.425,.3,bar.z+.53],[bar.x,.3,bar.z+.53],[bar.x+bar.w*.425,.3,bar.z+.53]],.026,10)
 if(room.barrels.length){
  for(const f of room.barrels){
   const u=b.at(f*(X-1.068),0,1.91)
   u.put('barrel',0,0,0,f,1.14)
   u.put('candelabra',.05,.99,0,f,.62)
  }
 }
}
// A window settle for the length of bare wall beside an end counter.
function settle(b,s,l,near){
 const m=b.at(s.x,0,s.z,PI),w=s.w
 if(!near){
  m.box('oak',walnut,0,.02,0,w,.41,.61)
  m.box('oak',honey,0,.41,0,w+.06,.08,.64)
  m.box('oak',walnut,0,.48,-.27,w,.66,.1)
  m.seat(0,.51,.05,0,w-.2,'bench')
  return
 }
 const n=round(w/.7)
 for(let i=0;i<n;i++){
  const x=(i+.5)*w/n-w/2
  fielded(m,l.trim,x-w/n*.42,x+w/n*.42,.57,1.04,-.21,.043)
  m.box('canvas',l.dye,x,.49,.05,w/n-.025,.075,.49)
 }
 for(const f of sides){
  m.box('oak',oak,f*w/2,.46,0,.085,.34,.62)
  m.box('oak',honey,f*w/2,.78,0,.145,.08,.69)
 }
 m.lamp(0,2.21,-.015,.64,{glow:1})
 m.beam('oak',oak,[0,2.39,-.37],[0,2.39,0],.053)
 m.beam('brass',worn,[0,2.21,0],[0,2.39,0],.02)
 const k=b.at(s.x,0,-2.61)
 banner(k,0,2.54,.08,1.26,1.42,l.dye,l.port.id)
 k.box('brass',worn,0,2.56,.08,1.49,.046,.048)
}
// A half-panelled oak screen leaves the card table open to the fire.
function partition(b,d,h,look,near){
 if(!near){
  b.box('oak',walnut,0,.015,0,.12,1.19,d)
  for(const z of [-d/2,0,d/2]){
   b.box('oak',look.beam,0,0,z,.174,h-.12,.16)
   b.box('oak',honey,0,1.22,z,.21,.09,.19)
  }
  for(const y of [1.14,2.16,h-.21])b.box('oak',oak,0,y,0,.18,.116,d+.12)
  for(let i=1;i<16;i++)if(i!==8)b.round('oak',honey,0,1.25,d*(i/16-.5),.026,.92,.026,6)
  return
 }
 for(const f of sides){
  const side=b.at(.065*f,0,0,f*PI/2)
  for(const end of sides)fielded(side,look.bar,d*end*.25-d*.19,d*end*.25+d*.19,.17,.97,0,.06)
 }
}
function hung(b,name,x,y,z,drop,a,s){
 if(!has(name))return
 b.cord([[x,y+.012,z+.014],[x,y+.018,z],[x,y,z-.012],[x,y-drop,z],[x,y-drop-.05,z]],.0045)
 b.put(name,x,y-drop-high(name)*s,z,a,s)
}
function cup(b,x,y,z,k=0){b.put(k%4===3?'goblet':k%4===1?'mug':'tankard',x,y,z,x*9+k,1)}
function bottle(b,x,y,z,rng){
 const k=['bottle','flask','phial','bottle','jug','ewer','jar'][floor(rng()*7)]
 b.put(k,x,y,z,rng()*6,k==='jug'?.8:k==='ewer'||k==='jar'?.78:.95)
}
function bench(b,w,near,l,rng){
 if(!near){
  // A trestle board, a cloth down the middle and a form either side.
  for(let i=0;i<3;i++)moulding(b,'oak',i===1?0xb8854f:honey,[[-w/2,.835,(i-1)*.332],[0,.831,(i-1)*.332],[w/2,.835,(i-1)*.332]],[0,0,1],[[-.163,-.045],[.163,-.045],[.166,-.03],[.166,.03],[.156,.043],[-.156,.043],[-.166,.03],[-.166,-.03]])
  for(let k=0;k<2;k++)b.box('canvas',k?gilt:l.trim,0,.876-k*.003,0,w*.985,.005,k?.47:.43)
  for(const f of sides){
   const x=f*(w/2-.24);b.seat(0,.5,f*.93,f>0?Math.PI:0,w,'table')
   for(const k of sides)lathe(b,'oak',oak,x,0,k*.32,[[.06,0],[.075,.03],[.07,.08],[.05,.12],[.045,.2],[.075,.3],[.085,.38],[.06,.46],[.05,.5],[.07,.56],[.07,.79]],12)
   moulding(b,'oak',oak,[[x,.76,-.42],[x,.76,.42]],[1,0,0],[[-.05,-.05],[.05,-.05],[.05,.05],[-.05,.05]])
   moulding(b,'oak',oak,[[x,.1,-.32],[x,.1,.32]],[1,0,0],[[-.03,-.035],[.03,-.035],[.03,.035],[-.03,.035]])
   moulding(b,'oak',honey,[[-w/2,.465,f*.904],[w/2,.465,f*.904]],[0,0,1],[[-.155,-.03],[.155,-.03],[.162,-.02],[.162,.02],[.15,.032],[-.15,.032],[-.162,.02],[-.162,-.02]])
   for(const k of sides)for(const q of sides)b.tube('oak',oak,[[k*(w/2-.22),.44,.904*f+q*.07],[k*(w/2-.19),.22,.904*f+q*.1],[k*(w/2-.16),0,.904*f+q*.13]],t=>.03-.008*t,8)
  }
  moulding(b,'oak',oak,[[-w/2+.24,.12,0],[w/2-.24,.12,0]],[0,0,1],[[-.04,-.03],[.04,-.03],[.04,.03],[-.04,.03]])
  return
 }
 const n=max(2,floor(w/.94))
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  const y=.884
  b.put(['stew','platter','pie','chicken'][i%4],x,y,.2,i,i%4===2?.85:1)
  if(i%4===1){b.put('batard',x-.02,y+.03,.2,.6,.72);b.put('cheese',x+.3,y,.29,2,.55)}
  if(i%4===0)b.put('spoon',x+.19,y,.23,.2,.8)
  cup(b,x+.267,y,-.17,i);cup(b,x-.33,y,-.29,i+1)
  if(i%2===0)bottle(b,x-.12,y,-.22,rng)
  else{b.put('candle',x-.1,y,-.05,i,1.1);b.put('loaf',x-.3,y,.05,i,.7)}
 }
}
function grate(b,near,l){
 if(!near){
  b.box('stone',granite,0,0,-.097,2,.181,.871)
  b.panel('plain',soot,0,.171,-.288,1.501,1.45)
  for(const f of sides)b.box('stone',l.rock,.85*f,.171,-.117,.317,1.45,.799)
  b.arch(0,.91,-.127,.706,.274,.795,l.rock,1.94,11)
  b.box('lime',0xe9dcc2,0,1.82,-.23,1.703,1.609,.561)
  moulding(b,'oak',honey,[[-1.1,1.79,-.1],[1.1,1.79,-.1]],[0,0,1],[[-.46,-.08],[.4,-.08],[.42,-.05],[.42,-.01],[.47,.03],[.49,.05],[.49,.08],[-.46,.08]])
  for(const f of sides)moulding(b,'oak',oak,[[f*.86,1.32,.27],[f*.86,1.5,.31],[f*.86,1.71,.36]],[0,0,1],[[-.06,-.07],[.03,-.07],[.05,-.05],[.05,.05],[.03,.07],[-.06,.07]],{up:[1,0,0]})
  b.put('embers',0,.181,.03,0,[1.12,1.1,1.15])
  b.fire(0,.24,.02,1.05,.82,{n:6,depth:.3,halo:2.4})
 }else{
  if(!taken.has(l.port.id))banner(b,0,2.969,.126,.918,.701,l.dye,l.port.id)
  // Firedogs, and a pot hung from the crane over the flames.
  for(const f of sides){
   lathe(b,'brass',brass,f*.42,.18,.3,[[.055,0],[.06,.015],[.03,.05],[.024,.12],[.04,.17],[.024,.22],[.02,.3],[.045,.34],[.05,.38],[.03,.42],[.0001,.44]],12)
   b.tube('brass',wrought,[[f*.42,.28,.3],[f*.42,.3,.1],[f*.42,.3,-.2]],.018,6)
   for(const k of sides)b.tube('brass',wrought,[[f*.42,.2,.3],[f*.42+k*.08,.21,.32],[f*.42+k*.12,.181,.34]],.012,5)
  }
  b.tube('brass',wrought,[[-.6,.2,-.12],[-.6,1.2,-.12]],.02,7)
  b.tube('brass',wrought,[[-.6,1.18,-.12],[-.3,1.19,-.04],[.04,1.18,.03]],.016,7)
  b.tube('brass',wrought,[[-.6,.86,-.12],[-.4,1.04,-.07],[-.2,1.18,-.01]],.011,6)
  if(has('cauldron')){const k=.42/Math.max(...[0,2].map(i=>size('cauldron')[i]));b.put('cauldron',.02,1.02-high('cauldron')*k,.03,.4,k)}
  b.tube('brass',worn,[[.02,1.17,.03],[.02,1.1,.03],[.02,.98,.03]],.008,5)
  b.put('candlestick',-.86,1.872,.12,.3,1.1);b.put('candlestick',.86,1.872,.12,2,1.1);b.put('plates',.5,1.872,.05,.4,.8);b.put('jug',-.5,1.872,.05,2,.8)
 }
}
