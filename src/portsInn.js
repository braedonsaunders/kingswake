import {sides,soot,oak,honey,iron,brass,lime,granite} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {rug} from './prints.js'
import {banner} from './portsStreet.js'
import {fielded} from './portsTrades.js'
import {wrought,worn} from './portsIronwork.js'
import {moulding,lathe,scale} from './timbers.js'
import {rushes,rafters,trestle} from './peoples/fittings.js'
import {lookOf,facing,wallSections,ground,hanging,between} from './portsInnLooks.js'
import {has,high,size} from './props.js'
import {keepsakes,taken,kept,clear} from './portsInnKeepsakes.js'

const {cos,sin,PI,floor,max,min,abs,round}=Math,walnut=0x5b3a26

// Four walls, a floor and a beamed ceiling behind an open door. The room on the
// other side of the gate is built the same way.
export function shell(b,l,{w,d,door,ceiling,endWall,room},look,stage){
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
 if(room?.vault)vault(b,X,Z,ceiling,l)
 else rafters(b,w,d,ceiling,look.style)
 const n=max(3,floor(w/2.21))
 for(let j=0;!room?.vault&&j<=n;j++){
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
 const basket=room?.barrels.length&&(room.pit||look.style.id==='gral')?room.barrels[0]*(X-1.068):null
 if(basket!=null)brazier(b.at(basket,0,1.91))
 function lit(c,x,z){
  if(basket==null)return c
  const h=room.hearth,dx=max(0,abs(x-h.x)-(room.pit?room.table.w*.41:.5))
  const glow=(room.pit?.73:1.67)/(1+dx*dx+(z-h.z)**2)+1.52/(1+(x-basket)**2+(z-1.91)**2)
  return min(255,(c>>16)+115*glow)<<16|min(255,(c>>8&255)+41*glow)<<8|c&255
 }
 if(!ground(b,look,w,d,lit))for(const [i,[x,k]]of lay.entries()){
  const cut=(i*.618%1-.5)*inside*.7,walked=1.05-.3*min(1,abs(x)/2.6)
  for(const [from,to]of basket!=null?[[-inside/2,-1.42],[-1.42,cut*.4],[cut*.4,1.45],[1.45,inside/2]]:[[-inside/2,cut],[cut,inside/2]])b.face('oak',lit(look.boards[i%3?0:1],x,(from+to)/2),[x-k/2+.003,.012,to],[x+k/2-.003,.012,to],[x+k/2-.003,.012,from+.004],[x-k/2+.003,.012,from+.004],walked*(.9+.12*sin(i*5+from)))
 }
 b.box('plain',0x17100c,0,.0,0,w-.7,.006,inside)
 const chalk=look.chalk
 const panelling=(m,wide,z,skip=()=>false,windows=false)=>{
  const open=windows&&endWall!=null
  if(facing(m,look,wide,z,ceiling,l,{windows,open}))return
  wallSections(wide,.86,ceiling-.09,open,(x,y,w,h)=>m.panel('lime',chalk,x,y,z-.022,w,h))
  m.panel('oak',look.wain,0,0,z,wide,.88)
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
    side.panel('lit',0x83613e,x,1.03,.03,1.09,1.4)
   }else{
    side.panel('clearPane',0xa69c81,x,1.03,.03,1.09,1.4)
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
   // A pair of plank shutters swung back against the deep reveal.
   for(const k of sides){
    const shutter=side.at(x+k*.59,1.025,.088,k*1.04)
    for(let j=0;j<3;j++)shutter.box('oak',j%2?look.beam:look.shelf,-k*(j+.5)*.155,0,0,.149,1.41,.056)
    for(const y of [.21,1.09])shutter.box('oak',wrought,-k*.23,y,0,.47,.072,.083)
    side.box('oak',look.beam,x+k*.45,1.03,.04,.204,1.41,.07)
   }
  }
 }
}
const cap=[[-.03,-.045],[.045,-.045],[.06,-.03],[.06,-.005],[.085,.012],[.085,.04],[-.03,.04]],foot=[[-.02,-.08],[.035,-.08],[.035,.05],[.015,.08],[-.02,.08]]
// The bar and benches follow the same plan as the collision surfaces in
// streets.js. This room is the ground floor of the inn facing the quay.
export function taproom(b,p,l,stage){
 const ceiling=p.room.ceiling
 const {w,d,room}=p,X=w/2,Z=d/2
 const {door,table,hearth,screen,endWall}=room,look=lookOf(l)
 // Build shelves, counter, rail and contents in the frame of the serving
 // wall. The sign over the door and the furnishings stay in the room.
 const a=room.bar.a,bar=a?{x:0,z:-.89,w:room.bar.w}:room.bar
 const counter=a?b.at(room.bar.x+.89*sin(a),0,room.bar.z+.89*cos(a),a):b
 shell(b,l,{w,d,door,ceiling,endWall,room},look,stage)
 if(!stage)return
 const near=stage===2
 if(!near){
  // The long oak counter and service shelves.
  counter.box('oak',walnut,bar.x,.02,bar.z,bar.w,1,.64)
  const front=counter.at(bar.x,0,bar.z+.322),bays=max(3,round(bar.w/.8)),bay=bar.w/bays
  for(let i=0;i<bays;i++)fielded(front,look.bar,(i+.5)*bay-bar.w/2-bay*.4,(i+.5)*bay-bar.w/2+bay*.4,.2,.86,.004,.07)
  for(let i=0;i<=bays;i++){
   const x=i*bay-bar.w/2
   moulding(front,'oak',look.cap,[[x,.08,.01],[x,.95,.01]],[0,0,1],[[-.02,-.055],[.03,-.055],[.05,-.035],[.05,.035],[.03,.055],[-.02,.055]],{up:[1,0,0]})
   lathe(front,'oak',look.style.rim,x,.88,.045,[[.03,0],[.05,.03],[.035,.06],[.06,.11],[.06,.14]],8)
  }
  moulding(front,'oak',look.cap,[[-bar.w/2,.09,0],[bar.w/2,.09,0]],[0,0,1],foot)
  for(const f of sides){const end=counter.at(bar.x+f*bar.w/2,0,bar.z,f*PI/2);fielded(end,look.bar,-.26,.26,.2,.86,.004,.07);moulding(end,'oak',look.cap,[[-.34,.09,0],[.34,.09,0]],[0,0,1],foot)}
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
  const {id,wood,rim,cloth}=look.style
  // The sign hangs in a carved frame.
  for(const [at,to]of[[[-.9,1.13],[.9,1.13]],[[.9,2.67],[-.9,2.67]],[[.9,1.13],[.9,2.67]],[[-.9,2.67],[-.9,1.13]]])
   moulding(b,'oak',rim,[[...at,-2.6],[...to,-2.6]],[0,0,1],[[-.03,-.06],[.02,-.075],[.06,-.05],[.045,-.01],[.03,.03],[-.03,.04]].map(([o,u])=>[o,-u]),{up:[to[1]-at[1],at[0]-to[0],0]})
  b.box('oak',wood,0,1.14,-2.656,1.8,1.52,.116)
  b.face('painting',0xffffff,[-.878,1.15,-2.586],[.878,1.15,-2.586],[.878,2.65,-2.586],[-.878,2.65,-2.586],1.15,[0,0,1,0,1,1,0,1])
  // Opposite the painting, on the wider cheek beside the entrance.
  const wall=b.at((room.bar.x<0?1:-1)*(X+door/2)*.5,ceiling-.47,Z-.59,PI)
  if(id==='gral'){
   // A seine hung by its head rope, still carrying its floats.
   for(let i=0;i<12;i++){
    const x=(i-5.5)*.19,y=-1.41+.44*x*x
    wall.tube('oak',rim,[[x,0,0],[x*.63,y,.127],[x*.77,y-.27,.081]],.015,4)
    if(i%3===1)wall.put('buoy',x,-.33,0,i,.83,0x48b395)
   }
   for(let j=0;j<11;j++){
    const t=j*.1
    wall.tube('oak',wood,Array.from({length:9},(_,i)=>{
     const x=(i-4)*.26
     return [x*(1-.37*t),(-1.41+.44*x*x)*t,.127*t]
    }),.014,4)
   }
  }else if(id==='elf'||id==='vesk'){
   for(const f of sides){
    for(let i=0;i<5;i++){
     const u=.21*i
     wall.tube('oak',i%2?rim:cloth,[[0,-1.82,.02],[f*(.36+u),-1.02,.09],[f*(.39+u),-.63,.07],[f*u*.31,.04,0]],.054,6)
    }
    if(id==='elf')for(let j=0;j<5;j++)wall.put('herbs',f*(.23+.21*j),-.72+.24*sin(j),.16,j,.87)
   }
   if(id==='vesk')for(let j=0;j<8;j++)wall.box('oak',j%2?wood:rim,0,-.34-j*.151,.09,1.7-.18*cos(j),.066,.046)
  }else{
   banner(wall,0,0,.024,1.34,1.54,l.dye,l.port.id)
   for(const f of sides){
    if(id==='orc'||id==='krell')wall.tube('oak',rim,[[f*.81,0,0],[f*1.01,-.8,.08],[f*.73,-1.44,.22],[f*.39,-1.89,.26]],t=>.148*(1-.95*t),8)
    if(id==='dwarf')for(let j=0;j<4;j++)wall.box('stone',wood,f*(.93+.09*j),-1.85+j*.49,0,.34+j*.14,.47,.33)
   }
  }
 }
 const rng=streetRandom(p.seed)
 bench(b.at(table.x,0,table.z),table.w,near,look,rng,room.pit)
 if(!room.pit)grate(b.at(hearth.x,0,hearth.z,hearth.a),near,l)
 if(room.settle)settle(b,room.settle,l,near)
 if(screen)partition(b.at(screen.x,0,screen.z),screen.d,ceiling,look,near)
 if(!near)return
 keepsakes(b,p,l)
 // A hearth hall has embers where the centre carpet would be.
 if(room.pit){
  rug(b,'kilim',table.x,.016,1.34,.87,table.w-.55,PI/2)
  counter.put('candelabra',bar.x+bar.w*.434,1.131,bar.z,0,.84)
  counter.effect('wick',bar.x+bar.w*.434,1.46,bar.z,.032,.082)
  counter.effect('halo',bar.x+bar.w*.434,1.5,bar.z,1.35)
 }else rug(b,['rug','kilim','faded'][p.seed%3],0,.016,.32,1.72,3.3)
 rushes(b,0,.019,Z-.73,door,.68,p.seed)
 hanging(b.at(.04,0,.17),look,ceiling,w*.5)
 for(const y of [1.08,1.61,2.168]){
  const n=floor((bar.w-.5)/.24)
  for(let i=0;i<n;i++){
   if(rng()<.21)continue
   crock(counter,bar.x+(i-(n-1)*.5)*.24,y,-2.514,rng)
  }
 }
 for(let i=0;i<5;i++)if(!clear[l.port.id]?.(i))cup(counter,bar.x+(i-2)*.31,1.131,bar.z+.145,i)
 counter.put('keg',bar.x-bar.w*.42,1.131,bar.z-.02,PI/2,.5)
 // A smoking rail over the counter with the week's meat and herbs on hooks.
 const rail=ceiling-.42,at=bar.z-.32
 for(const f of sides)counter.tube('brass',wrought,[[bar.x+f*bar.w*.4,ceiling-.08,at],[bar.x+f*bar.w*.4,rail,at]],.009,6)
 counter.tube('brass',wrought,[[bar.x-bar.w*.44,rail,at],[bar.x+bar.w*.44,rail,at]],.014,8)
 for(const [i,[name,s]]of[['ham',.85],['garlic',.9],['ham',.7],['herbs',.9],['garlic',.8],['herbs',.8]].entries())hung(counter,name,bar.x+(i/5-.5)*bar.w*.74,rail,at,.1+.05*(i%3),i*1.3,s)
 // The rail also carries two small lights.
 for(const f of sides){counter.cord([[bar.x+f*bar.w*.222,rail,at],[bar.x+f*bar.w*.222,rail-.12,at+.02]],.005,iron);counter.lamp(bar.x+f*bar.w*.222,rail-.12,at+.02,.62,{a:f,glow:1.75})}
 // Things the keeper has hung between the shutters.
 for(const f of sides){
  if(f===endWall)continue
  const side=b.at(f*(X-.35),0,0,-f*PI/2),z=.03
  if(kept[l.port.id]!==f)between(side,look,f,l,z,p.seed)
 }
 crock(counter,bar.x+bar.w*.3,1.131,bar.z-.146,rng)
 if(!clear[l.port.id])crock(counter,bar.x-bar.w*.3,1.131,bar.z-.069,rng)
 counter.box('oak',walnut,bar.x,.17,bar.z+.45,bar.w,.124,.16)
 if(room.barrels.length){
  for(const f of room.barrels){
   if(room.pit||look.style.id==='gral'&&f===-1)continue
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
function crock(b,x,y,z,rng){
 const k=['jug','jar','pewter','mug','bottle','ewer','flask'][floor(rng()*7)]
 b.put(k,x,y,z,rng()*6,min(.88,.25/size(k)[0],.38/high(k)))
}
function bench(b,w,near,l,rng,pit){
 if(pit)firePit(b,w,near,l.style)
 if(!near){
  // A trestle board, a cloth down the middle and a form either side.
  if(!pit)for(let i=0;i<3;i++)moulding(b,'oak',i===1?0xb8854f:honey,[[-w/2,.835,(i-1)*.332],[0,.831,(i-1)*.332],[w/2,.835,(i-1)*.332]],[0,0,1],[[-.163,-.045],[.163,-.045],[.166,-.03],[.166,.03],[.156,.043],[-.156,.043],[-.166,.03],[-.166,-.03]])
  if(!pit)for(let k=0;k<2;k++)b.box('canvas',k?walnut:l.style.cloth,0,.876-k*.003,0,w*.985,.005,k?.47:.43)
  for(const f of sides){
   const x=f*(w/2-.24);b.seat(0,.5,f*.93,f>0?Math.PI:0,w,'table')
   if(!pit)trestle(b,x,1,.795,l.style)
   moulding(b,'oak',honey,[[-w/2,.465,f*.904],[w/2,.465,f*.904]],[0,0,1],[[-.155,-.03],[.155,-.03],[.162,-.02],[.162,.02],[.15,.032],[-.15,.032],[-.162,.02],[-.162,-.02]])
   for(const k of sides)b.box('oak',oak,k*(w/2-.22),.01,.904*f,.14,.44,.26)
  }
  if(!pit)moulding(b,'oak',oak,[[-w/2+.24,.12,0],[w/2-.24,.12,0]],[0,0,1],[[-.04,-.03],[.04,-.03],[.04,.03],[-.04,.03]])
  return
 }
 if(pit)return
 const n=max(2,floor(w/.94))
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  const y=.884
  b.put(['stew','platter','pie','chicken'][i%4],x,y,.2,i,i%4===2?.85:1)
  if(i%4===1){b.put('batard',x-.02,y+.03,.2,.6,.72);b.put('cheese',x+.3,y,.29,2,.55)}
  if(i%4===0)b.put('spoon',x+.19,y,.23,.2,.8)
  cup(b,x+.267,y,-.17,i);cup(b,x-.33,y,-.29,i+1)
  if(i%2===0)crock(b,x-.12,y,-.22,rng)
  else{b.put('candle',x-.1,y,-.05,i,1.1);b.put('loaf',x-.3,y,.05,i,.7)}
 }
}
function grate(b,near,l){
 const id=l.style?.id
 if(!near){
  b.box('stone',granite,0,0,-.097,2,.181,.871)
  b.panel('plain',soot,0,.171,-.288,1.501,1.45)
  for(const f of sides)b.box('stone',l.rock,.85*f,.171,-.117,.317,1.45,.799)
  b.arch(0,.91,-.127,.706,.274,.795,l.rock,1.94,11)
  const steel=id==='dwarf'
  b.box(steel?'stone':'lime',steel?0x554f46:id==='vesk'?0xa35f39:0x97775b,0,1.82,-.23,1.703,1.609,.561)
  if(steel)for(const f of sides){
   b.box('oak',wrought,f*.82,.12,.31,.23,1.59,.124)
   for(let j=0;j<6;j++)b.box('oak',honey,f*.82,.28+j*.24,.38,.08,.076,.033)
   b.beam('oak',wrought,[f*.82,1.22,.28],[0,1.63,.28],.17)
  }
  if(id==='vesk'){
   const m=b.at(-.76,0,.21)
   m.facets('oak',0x8e5336,0,.05,0,.21,.18,.35,13)
   m.facets('oak',0x44675f,0,.23,0,.307,.012,.306,13)
  }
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

// The pot hangs between the two forms. Everyone can reach a trencher
// without putting an arm through the fire.
function firePit(b,w,near,s){
 const r=w*.5-.24,n=round(w/.91)
 if(near){
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*.81,f=i%2?1:-1
   cup(b,x,.77,f*.49,i)
   b.put(i%3?'stew':'loaf',x,.77,-f*.49,i,.67)
   // The two narrow ledges take the supper dishes in a hearth hall.
   const food=['chicken','cheese','pie'][i%3],dish=i%2?'platter':'plates'
   const plate=.256/max(...size(dish)),portion=.196/max(...size(food))
   b.put(dish,x+.25,.77,f*.49,0,plate)
   b.put(food,x+.25,.77+plate*high(dish),f*.49,i,portion)
   b.put('spoon',x-.23,.774,-f*.49,PI/2,.7)
  }
  return
 }
 b.box('stone',soot,0,0,0,w,.1,.76)
 for(const f of sides){
  b.box('oak',s.rim,0,.681,f*.514,w,.088,.294)
  for(const k of sides)b.box('oak',s.wood,k*r,0,f*.489,.14,.7,.16)
  for(let i=0;i<n*2;i++)b.facets('stone',i%2?granite:0xb19871,(i+.5-n)*r/n,.02,f*.32,.26,.24+.05*sin(i*4),.124,5)
  b.beam('oak',walnut,[f*r,.04,0],[f*(r-.18),1.82,0],.141)
  b.beam('oak',s.rim,[f*(r-.46),1.33,0],[f*r,1.82,0],.093)
  b.put('cauldron',f*r*.47,.73,0,f,.93)
  b.cord([[f*r*.47,1.65,0],[f*r*.47,.98,0]],.023)
 }
 b.box('oak',oak,0,1.56,0,w-.25,.131,.14)
 for(const f of sides)for(let i=0;i<4;i++)b.cord([[f*(r-.17),1.54+i*.027,-.091],[f*(r-.05),1.54+i*.027,-.085],[f*(r-.05),1.54+i*.027,.091]],.017)
 for(let i=0;i<n;i++){
  const x=(2*i+1-n)*r/n
  b.put('embers',x,.11,0,i*PI,[1.14,.81,.87])
  b.fire(x,.15,0,.8,.73+.22*sin(i*4),{n:4,depth:.23,halo:1.67})
 }
}
function brazier(b){
 b.round('stone',granite,0,.01,0,.42,.52,.29,8)
 b.round('brass',wrought,0,.53,0,.26,.32,.41,10)
 b.put('embers',0,.84,0,1,.72)
 for(let i=0;i<10;i++){
  const a=i*PI/5,x=cos(a),z=sin(a)
  b.beam('brass',iron,[.26*x,.54,.26*z],[.44*x,1.13,.44*z],.042)
 }
 b.fire(0,.88,0,.67,.91,{n:7,halo:2.84})
}
// A shallow barrel vault runs the length of the mountain inn. Ribs
// spring from the side walls, with votive recesses beside the entry.
function vault(b,X,Z,h,l){
 function point(x,i){
  const a=(i-6)*PI/12
  return [x,2.44+(h-2.54)*cos(a),(Z-.33)*sin(a)]
 }
 for(let i=0;i<12;i++){
  b.face('stone',0x837771,point(-X,i),point(X,i),point(X,i+1),point(-X,i+1),.83)
  for(const x of [-X+.61,-1.52,1.52,X-.61])b.beam('stone',i===6?0xba9772:l.rock,point(x,i),point(x,i+1),.234,.24)
 }
 for(const k of sides){
  const a=b.at(k*(X/2+.55),0,Z-.38,PI)
  a.panel('plain',soot,0,1.13,.085,1.04,.65)
  for(let i=0;i<9;i++){
   const p=j=>[.512*cos(PI*j/9),1.77+.512*sin(PI*j/9),.089]
   a.face('plain',soot,[0,1.76,.089],p(i),p(i+1))
  }
  a.arch(0,1.77,.18,.51,.17,.31,l.rock)
  for(const j of sides)a.box('stone',l.rock,.59*j,1.08,.18,.17,.69,.31)
  a.box('stone',granite,0,1.06,.179,1.56,.15,.42)
  a.put('ewer',0,1.21,.21,1,.85)
  a.lamp(.28,1.74,.22,.59,{glow:1.5})
 }
}
