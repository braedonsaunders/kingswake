// The grain, iron, rope, glass and cloth come from the same palette as
// the quay. Each moving piece has its pivot at the point it swings about.
import {iron,brass} from './portsMason.js'
import {lathe} from './timbers.js'
const {sin,cos,PI}=Math
const flax=0xd9be87,blue=0x264e69,coal=0x312d28,red=0xa03526,leaf=0x597332,ash=0x92633d
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const round=(x,y,z,r)=>path(36,t=>[x+r*cos(2*PI*t),y,z+r*sin(2*PI*t)])
const hoop=(x,y,z,r)=>path(30,t=>[x+r*cos(2*PI*t),y+r*sin(2*PI*t),z])
function foot(b,r){
 lathe(b,'brass',brass,0,0,0,[[0,.007],[r,.007],[r,.023],[.76*r,.032],[.64*r,.062],[.36*r,.074],[.35*r,.1],[0,.1]],24)
 b.tube('plain',coal,round(0,.026,0,r*.92),.004)
 b.tube('hemp',flax,[[0,.09,0],[.004,.125,0]],.009)
}
function fire(part,x,y,z){
 return part(b=>{
  lathe(b,'plain',0xffaa38,0,0,0,[[0,0],[.021,.018],[.019,.049],[0,.116]],13)
  lathe(b,'plain',0xffefad,0,0,.008,[[.008,0],[.016,.019],[.013,.034],[0,.082]],12)
 },x,y,z)
}
function lens({part,spot,cold}){
 const frame=part(b=>{
  b.tube('brass',brass,hoop(0,0,0,.209),.016,10)
  b.tube('plain',coal,hoop(0,0,0,.188),.005)
  for(let i=-9;i<10;i++){
   const x=i*.019,h=Math.sqrt(.183**2-x*x)
   b.tube('glass',i%2?0x81ad9e:0x96c4b7,path(18,t=>[x+.004*sin(5*t+i)+.011*sin(t*PI),h*(2*t-1),.004*cos(i+t*5)]),.0105,7)
  }
  for(const j of [-1,1]){
   b.tube('brass',brass,[[j*.20,0,0],[j*.36,0,0]],.018)
   for(let i=-2;i<=2;i++)b.tube('oak',ash,[[j*.31,i*.018-.011,0],[j*.31,i*.018+.005,0]],.028)
  }
 },0,.26,-.115)
 part(b=>{
  for(const x of [-.257,.257]){
   footAt(b,x,-.115)
   b.tube('brass',brass,[[x,.04,-.115],[x,.26,-.115]],.016)
  }
  foot(b,.077)
  b.tube('canvas',red,[[-.07,.018,.044],[-.116,.01,.109],[-.159,.01,.117]],.004)
 })
 const flame=fire(part,0,.118,0)
 frame.rotation.x=-1.19
 spot(-.31,.26,-.115,cold?'Wipe the glass':'Raise the glass')
 spot(.31,.26,-.115,'Sight across the folds')
 return {hint:['Lift by the left grip','Turn the brass wheel on the right'],result:'Even the flame points east.',move:(n,k)=>{
  frame.rotation.x=-1.19*(1-k(0))+.21*k(1)
  flame.rotation.z=-1.13*k(1)
 }}
}
function footAt(b,x,z){
 lathe(b,'oak',0x71442a,x,0,z,[[.079,0],[.076,.028],[.05,.039],[0,.039]],14)
 b.tube('brass',brass,round(x,.025,z,.073),.005)
}
function wick({part,spot,cold}){
 const lamps=[-.188,.188].map((x,i)=>{
  part(b=>{
   foot(b,.126)
   b.tube('plain',iron,[[0,.038,-.082],[0,.26,-.113]],.009)
   for(const s of [-1,1]){
    b.tube('plain',iron,[[s*.089,.036,0],[s*.099,.244,0],[s*.08,.29,0]],.008)
    b.tube('brass',brass,round(0,.066,0,.066),.004)
   }
   b.tube('glass',0x8bb9b2,path(20,t=>[.088*cos(t*PI),.143,-.088*sin(t*PI)]),.009)
   b.tube('plain',0x342722,[[.003,.11,0],[.008,.133,0]],.006)
  },x)
  const cap=part(b=>{
   lathe(b,'plain',i?0x49443a:0x45594c,0,0,0,[[.114,0],[.115,.012],[.052,.051],[.045,.095],[.053,.098],[.052,.11],[0,.11]],18)
   for(const y of [.009,.062,.104])b.tube('brass',brass,round(0,y,0,y<.02?.115:.05),.004)
   b.tube('brass',brass,hoop(0,.13,0,.033),.007)
  },x,.26)
  return {cap,light:fire(part,x,.127,0)}
 })
 spot(-.188,.348,0,cold?'Ease off the iced cap':'Lift the black cap')
 spot(-.188,.118,0,'Touch the white wick')
 return {hint:['Lift the quarry lamp by the ring','Touch the cold wick. Watch the other one.'],result:'One light. Two wicks.',sound:'metal',move:(n,k)=>{
  const a=-1.85*k(0)
  lamps[0].cap.rotation.x=a
  lamps[0].cap.position.set(-.188,.99-.113*sin(a),.113*(cos(a)-1))
  for(const [i,m] of lamps.entries())m.light.scale.setScalar(.001+Math.abs(i-k(1)))
 }}
}
function cap({part,spot,cold,plump}){
 part(b=>{
  for(let i=-9;i<=9;i++){
   const z=.028*i
   b.tube(cold?'plain':'glass',cold?0xc0d3d8:0x355b63,path(20,t=>[(t-.5)*.82,.029+.006*cos(21*t+i),z+.003*sin(12*t+i)]),.016)
  }
  b.tube('oak',0x493022,[[-.136,.02,-.16],[-.076,.132,-.056],[-.038,.177,.018]],.035)
  b.tube('oak',ash,[[-.095,.1,-.092],[-.176,.206,-.127]],.014)
  for(let j=0;j<5;j++)b.tube('hemp',flax,round(-.325,.057+.009*j,.134,.074),.006)
 })
 const hat=part(b=>{
  plump(b,red,0,.032,0,.108,.084,.103)
  for(let j=0;j<6;j++)b.tube('canvas',j%2?0x65231c:red,round(0,.009*j,0,.104),.006)
  plump(b,flax,.048,.122,0,.027,.026,.028)
  b.tube('canvas',red,[[0,.097,0],[.048,.122,0]],.018)
 })
 const line=part(b=>b.cord([[-.36,0,0],[.01,.017,0],[.24,0,0]],.005,flax))
 spot(-.325,.083,.134,'Pay out the line')
 spot(.236,.12,.13,'Tug on the cap')
 return {hint:[cold?'Uncoil the stiff line':'Pay out the coil','Tug on the red cap'],echo:true,result:'Two tugs back. From under the planks.',sound:'rope',move:(n,k)=>{
  hat.position.set(-.25+.5*k(0)+.028*sin(k(1)*4*PI),.805+.013*sin(k(1)*4*PI),.134)
  line.position.set(0,.807,.134);line.scale.x=.16+.84*k(0);line.position.x=-.3*(1-k(0))
 }}
}
function pin({part,spot,cold}){
 part(b=>{
  for(const z of [-.12,.12]){
   b.tube('oak',ash,[[-.407,.085,z],[.407,.085,z]],.083,16)
   for(const x of [-.31,.31])for(let i=-2;i<=2;i++)b.cord(path(30,t=>[x+.011*i,.09+.091*cos(2*t*PI),z+.091*sin(2*t*PI)]),.007,flax)
  }
  b.box('plain',iron,0,.155,0,.25,.031,.402)
  for(const z of [-.15,.15])b.round('brass',brass,0,.182,z,.04,.025,.036,12)
 })
 const bar=part(b=>{
  b.tube('plain',iron,[[-.28,0,0],[.28,0,0]],.024)
  b.tube('brass',brass,hoop(.292,0,0,.05),.011)
 },0,.224)
 const shoe=part(b=>{
  b.box('oak',ash,0,0,0,.13,.06,.17)
  for(let i=-2;i<=2;i++)b.box('plain',coal,0,.06,i*.031,.126,.011,.008)
 },-.26,.25)
 spot(.292,.22,0,cold?'Clear the socket':'Draw the stop across')
 spot(-.26,.29,0,'Set your heel')
 return {hint:['Pull the ring till it catches','Press down on the wooden shoe'],sound:'metal',result:'Holding. Now say it.',move:(n,k)=>{
  bar.position.x=.082*k(0);shoe.position.y=.98-.062*k(1)
 }}
}
function turf({part,spot,cold,plump}){
 part(b=>{
  b.box('oak',0x412d21,0,0,0,.78,.042,.46)
  for(let i=0;i<90;i++){
   const x=.35*sin(i*11),z=.19*cos(7*i)
   b.tube('plain',0x94743f,[[x,.044,z],[x+.036,.053,z+.03*sin(i)]],.005,4)
  }
  for(const x of [-.218,0,.218]){
   plump(b,0xe2cda0,x,.096,0,.103,.074,.092,'plain')
   plump(b,0x934e56,x,.125,0,.088,.051,.083,'plain')
   b.tube('plain',flax,[[x,.098,.067],[x+.028,.072,.14],[x-.01,.068,.19]],.009)
   for(let i=-2;i<=2;i++)b.tube('plain',leaf,[[x,.17,0],[x+.016*i,.185,-.04],[x+.033*i,.193,-.065]],.01,5)
  }
 })
 const sod=[-1,1].map(s=>{
  const q=part(b=>{
   b.box('plain',0x482f1e,0,0,0,.388,.04,.46)
   for(let i=0;i<55;i++){
    const x=.164*cos(17*i),z=.195*sin(33*i)
    b.tube('plain',i%3?0x85572e:0xb9884c,path(6,t=>[x+.013*sin(t*9+i),-.002-.009*t,z+.054*(t-.5)]),.003,4)
   }
   for(let i=0;i<12;i++)for(let j=0;j<17;j++){
    const x=(i-5.5)*.032,z=(j-8)*.026,a=i*7+j*3
    b.tube('plain',cold?0xd1dbd4:i%3?0x677439:0x827137,[[x,.037,z],[x+.009*sin(a),.06+.012*cos(a),z+.01]],.019,5)
   }
   b.cord([[-.07,.05,.224],[0,.09,.258],[.07,.05,.224]],.009,flax)
  },s*.195,.198)
  spot(s*.195,.257,.226,s<0?'Feel under the left edge':'Peel back the second turf')
  return q
 })
 return {hint:[cold?'Brush the snow off the left loop':'Lift by the left loop','Dry grass underneath. Try the other.'],result:'Turnips.',sound:'thump',move:(n,k)=>{
  for(const [i,o] of sod.entries()){
   const a=-1.69*k(i)
   o.rotation.x=a;o.position.z=-.23+.23*cos(a);o.position.y=.928-.23*sin(a)
  }
 }}
}

// Seven short marks with a roof over them. Cut across the grain.
function haft({part,spot,cold}){
 part(b=>{
  b.tube('oak',0xb98551,[[-.399,.081,0],[.337,.081,0]],.068,24)
  for(const s of [-1,1])b.tube('plain',iron,[[.313,.081,0],[.388,.081,.081*s],[.41,.081,.095*s]],.021)
  b.tube('oak',ash,[[.409,.081,-.11],[.409,.081,.11]],.03)
  for(let i=0;i<6;i++)b.tube('brass',brass,[[-.383+i*.012,.081,0],[-.377+i*.012,.081,0]],.071,20)
  for(const z of [-.076,.076])b.box('oak',0x70432a,0,0,z,.605,.057,.042)
 })
 const cuts=Array.from({length:7},(_,i)=>part(b=>{
  b.tube('plain',coal,[[0,.135,.041],[.004,.15,.01],[0,.15,-.015]],.006)
  b.tube('oak',flax,[[.006,.135,.041],[.01,.15,.01],[.006,.15,-.015]],.002)
 },.047*(i-3)))
 const roof=part(b=>b.tube('plain',coal,[[-.184,.149,-.012],[0,.121,-.054],[.184,.149,-.012]],.006))
 const point=part(b=>{
  b.beam('plain',iron,[0,0,0],[.06,.012,.082],.019)
  b.tube('oak',0x73472e,[[.056,.012,.078],[.141,.024,.183]],.032,12)
  b.tube('brass',brass,[[.056,.012,.078],[.067,.012,.092]],.033)
 })
 spot(-.14,.16,.01,cold?'Warm the wood and cut':'Cut seven marks')
 spot(.153,.149,-.027,'Give them a roof')
 return {hint:['Start the first cut by the brass','Join them under one roof'],result:'Seven home.',sound:'pick',move:(n,k)=>{
  for(const [i,c] of cuts.entries())c.visible=k(0)*7>i
  roof.visible=k(1)>.46
  point.position.set(-.14+.29*(k(0)-k(1)),.885+.017*sin(7*PI*k(0)),.021-.013*sin(14*PI*k(0))-.055*k(1))
 }}
}
function brake({part,spot,cold}){
 part(b=>{
  for(const z of [-.108,.108]){
   b.box('oak',ash,0,0,z,.825,.081,.113)
   b.box('plain',iron,0,.081,z,.777,.019,.065)
  }
  for(const x of [-.21,.21]){
   b.box('oak',0x643723,x,.101,0,.132,.065,.455)
   b.round('brass',brass,x,.166,0,.052,.016,.052,16)
   for(const s of [-1,1])b.round('plain',iron,x,.166,.154*s,.018,.013,.015,7)
  }
 })
 const pins=[-.21,.21].map(x=>{
  spot(x,.248,0,cold?'Free the sledge pin':'Pull the axle pin')
  return part(b=>{
   b.round('plain',iron,0,0,0,.021,.169,.021,12)
   b.tube('plain',iron,hoop(0,.203,0,.057),.013)
   b.tube('canvas',red,[[.053,.205,0],[.077,.199,.026],[.106,.16,.06]],.014)
  },x,.055)
 })
 return {hint:[cold?'Pull the first sledge pin':'Start at the left axle','One more on the right'],result:'They can carry the salt if they like.',sound:'metal',move:(n,k)=>{
  for(const [i,o] of pins.entries()){
   o.position.y=.785+.178*k(i);o.rotation.z=(i?1:-1)*1.18*k(i)
  }
 }}
}
function bean(b,plump,open){
 lathe(b,'plain',0x97573c,0,0,0,[[.172,0],[.196,.026],[.212,.08],[.208,.089],[.19,.089],[.173,.048],[0,.048]],32)
 b.tube('plain',flax,round(0,.081,0,.211),.004)
 b.round('plain',0x452d20,0,.047,0,.176,.013,.179,28)
 for(let i=open?8:0;i<91;i++){
  const a=2*PI*i/91
  for(let j=-1;j<=1;j++){
   const r=.139+.013*j+.005*sin(i*4)
   b.round('plain',j===0?0xfff6db:0xdedad0,r*sin(a),.059,r*cos(a),.009,.014-.004*j*j,.01,5)
  }
 }
 for(const s of [-1,1])plump(b,0xcba258,.014*s,.079,0,.019,.023,.033,'plain')
 const h=open?.242:.069
 b.tube('plain',0x8ca442,path(14,t=>[.027*sin(t*5),.083+t*h,.024*t]),.007)
 for(const s of [-1,1])for(let i=0;i<15;i++){
  const v=t=>[-.025+s*t*(open?.121:.066),.082+h+.044*sin(t*PI)-t*.03,.024]
  const edge=(i,side)=>{const q=v(i/15);q[2]+=side*.032*sin(PI*i/15);q[1]-=.012*sin(PI*i/15);return q}
  for(const side of [-1,1]){
   const corners=[v(i/15),edge(i,side),edge(i+1,side),v((i+1)/15)]
   b.face('plain',side>0?leaf:0x728d35,...corners)
   b.face('plain',leaf,...corners.reverse())
  }
 }
}
function salt({part,spot,cold,plump}){
 const slip=part(b=>{
  b.box('canvas',flax,0,0,0,.266,.012,.4)
  for(let i=0;i<10;i++){
   const x=.016*cos(8*i)
   b.tube('plain',coal,path(34,t=>[(t-.5)*(.168+x),.013,-.16+.023*i+.004*sin(t*43+i)]),.0025,4)
  }
  b.round('plain',red,0,.012,.129,.046,.013,.046,20)
  b.tube('plain',flax,round(0,.026,.129,.031),.003)
  b.round('plain',flax,0,.026,.129,.006,.003,.006)
 },-.21)
 const pot=part(b=>bean(b,plump,false),.04,.012)
 spot(-.279,.021,.129,cold?'Thaw the seal':'Pull the slip')
 spot(.161,.088,.127,'Feel the salt')
 return {hint:['Pull the seal out from under the pan','Feel for a gap along the rim'],result:'A full circle. Nothing gets in.',sound:'page',move:(n,k)=>{
  slip.position.x=-.21-.081*k(0);pot.position.x=.04+.136*k(0);pot.rotation.y=k(1)*1.68
 }}
}
function hail({part,spot,cold},rear=false){
 const x=rear?.157:-.157
 part(b=>{
  footAt(b,x,0)
  lathe(b,'plain',0x355146,x,0,0,[[.104,.03],[.139,.064],[.135,.101],[.142,.32],[.142,.33],[.073,.386],[.08,.43],[0,.43]],24)
  for(const y of [.08,.316])b.tube('brass',brass,round(x,y,0,.144),.01)
  b.tube('brass',brass,hoop(x,.206,.118,.114),.014)
  b.tube('brass',brass,hoop(x,.45,0,.05),.009)
  for(const i of [-1,1])b.tube('plain',iron,[[x+i*.139,.08,0],[x+i*.139,.316,0]],.009)
  b.tube('oak',ash,[[-x,.015,0],[-x,.396,0]],.012)
  footAt(b,-x,0)
 })
 const flag=part(b=>{
  for(let i=0;i<15;i++){
   const f=(i,j)=>[i*.0106*(rear?1:-1),j*.104-.017*sin(i*.15),.021*sin(i*.49)]
   const a=[f(i,0),f(i+1,0),f(i+1,1),f(i,1)]
   for(const s of [a,[...a].reverse()])b.face('canvas',i<5||i>8?rear?red:blue:flax,...s)
  }
 },-x,.036)
 const flash=part(b=>{
  lathe(b,'plain',0xffdd83,0,0,0,[[0,0],[.104,.018],[.109,.178],[0,.197]],20)
  for(let i=-3;i<4;i++)b.tube('plain',0xfff5b1,[[i*.022,.033,.09],[i*.022,.164,.09]],.009)
 },x,.103,.051)
 const lid=part(b=>{
  for(let i=-4;i<=4;i++){
   const w=Math.sqrt(.114**2-(i*.024)**2)
   b.box('plain',i%2?0x503422:0x774b33,0,i*.024,-.006,2*w,.023,.017)
  }
  b.tube('brass',brass,hoop(0,.012,.018,.038),.007)
 },x,.196,.169)
 spot(-x,.094,0,rear?'Hoist the stern signal':'Hoist the lead signal')
 spot(x,.204,.174,cold?'Crack the rime and hail':'Open the shutter')
 return {hint:['Raise the little flag','Flash the shutter towards the '+(rear?'stern':'bow')],echo:true,result:rear?'The Iron-Ledger. Your own colours.':'Three more than the roll.',sound:'bell-ship',move:(n,k)=>{
  flag.position.y=.766+.263*k(0)
  lid.position.y=.926+.217*k(1)
  flash.visible=k(1)>.22
 }}
}
function sill({part,spot,cold}){
 part(b=>{
  b.box('canvas',flax,0,0,0,.864,.012,.562)
  for(const r of [.171,.215,.24])b.tube('plain',0x694232,round(0,.013,0,r),.0027)
  for(let i=0;i<24;i++){
   const a=i*PI/12
   b.tube('plain',coal,[[.171*cos(a),.014,.171*sin(a)],[.215*cos(a),.014,.215*sin(a)]],.0025)
  }
  // A yard, seen from above. A ship on the ways gives the well its size.
  for(let i=-3;i<=3;i++)b.box('oak',ash,i*.032,.016,.012,.013,.008,.136)
  for(const s of [-1,1]){
   b.tube('oak',0x57382a,path(22,t=>[.254*(t-.5),.043,.051*s*sin(PI*t)]),.008)
   b.tube('plain',coal,[[.126*s,.03,0],[.13*s,.056,0]],.01)
  }
  for(let i=-4;i<=4;i++)b.tube('oak',0x653821,[[.021*i,.037,-.035],[.021*i,.037,.035]],.005)
  b.tube('brass',brass,[[-.025,.034,0],[-.025,.166,0]],.005)
  b.tube('hemp',flax,[[-.126,.047,0],[-.025,.165,0],[.126,.047,0]],.002)
 })
 const bricks=[-1,0,1].map((s,i)=>{
  const o=part(b=>{
   const p=(j,r,y)=>[r*sin(.64*(j/10-.5)),y,r*cos(.64*(j/10-.5))-.216]
   const rim=[[.17,0],[.258,0],[.258,.054],[.25,.063],[.178,.063],[.17,.054],[.17,0]]
   for(let k=0;k<6;k++)for(let j=0;j<10;j++){
    const a=rim[k],c=rim[k+1]
    b.face('plain',[0x963e27,0xb75130,0x8e3623][i],p(j,...a),p(j+1,...a),p(j+1,...c),p(j,...c))
   }
   for(const j of [0,10]){
    const ends=[[.17,0],[.258,0],[.258,.055],[.17,.055]].map(a=>p(j,...a))
    b.face('plain',0x762d18,...(j?ends:ends.reverse()))
   }
   b.tube('plain',0x71331e,round(0,.064,0,.021),.003)
   b.round('plain',0x71331e,0,.064,0,.004,.003,.004)
   for(let j=0;j<19;j++)b.round('plain',j%3?0x863a22:0xe99b66,.062*sin(16*j),.063,.026*cos(47*j),.002,.001,.002,4)
  },s*.326,.016,s?.02:.216)
  if(s)spot(s*.326,.077,.02,cold?'Thaw the joint':'Fit the '+(s<0?'left':'right')+' brick')
  return o
 })
 return {hint:['Short edge to the well. Start on the left.','Bring the right end round'],result:'The whole yard fits inside.',sound:'thump',move:(n,k)=>{
  for(const s of [-1,1]){
   const a=.649*s,f=k(s<0?0:1)
   bricks[s+1].rotation.y=a*f
   bricks[s+1].position.set(.326*s*(1-f)+.216*sin(a)*f,.746+.052*sin(PI*f),.02*(1-f)+.216*cos(a)*f)
  }
 }}
}

export const warmPatterns={lens,wick,cap,pin,turf,haft,brake,salt,hail,reply:ctx=>hail(ctx,true),sill}
export const warmVerbs={salt:'Lift the slip.',sill:'Fit the bricks.'}

// The supper marks stay in the reader's world. A friend who sent the seven
// home may see a different supper when the two of them come back together.
export function supper(b,kind,plump){
 if(kind==='hidden')return rack(b)
 const pots=kind==='gap'||kind==='whole'
 const w=pots?.62:1.67,d=pots?.56:.84
 for(const s of [-1,1])for(const e of [-1,1])b.box('oak',0x664231,s*(w/2-.065),-.23,e*(d/2-.066),.071,.91,.071)
 for(let i=-1;i<=1;i++)b.box('oak',ash,0,.68,d*i/3,w,.059,d/3-.007)
 if(pots){
  bean(b.at(0,.739,0,0),plump,kind==='gap')
  return
 }
 if(kind==='home'){
  for(let j=0;j<7;j++){
   const x=(j%4-1.5+(j>3?.5:0))*.414,z=j>3?-.19:.19
   const tint=[0x406974,0x987247,0x895343][j%3]
   lathe(b,'plain',tint,x,.74,z,[[.101,0],[.15,.054],[.159,.069],[.144,.069],[.11,.023],[0,.023]],26)
   b.tube('plain',flax,round(x,.811,z,.152),.003)
   const e=j>3?-1:1
   b.tube('oak',flax,[[x+.166,.748,z-.13*e],[x+.185,.748,z+.112*e]],.008,7)
   plump(b,flax,x+.168,.751,z-.117*e,.023,.009,.041,'oak')
  }
  return
 }
}
// A sloping rail catches each haft behind the iron. The seven edges
// have just been filed clean. Carry the facets round to the back.
function rack(b){
 for(const s of [-1,1]){
  const x=.874*s
  b.box('oak',0x603b22,x,-.165,.183,.084,1.27,.083)
  b.box('oak',ash,x,-.04,.152,.133,.102,.648)
  b.beam('oak',ash,[x,.088,-.157],[x,.846,.18],.057)
 }
 for(const y of [.23,.891]){
  b.box('oak',ash,0,y,.195,1.81,.107,.075)
  for(const x of [-.87,.87])b.tube('plain',iron,[[x,y+.052,.22],[x,y+.052,.255]],.02,7)
 }
 for(let j=-3;j<=3;j++){
  const x=j*.228,h=1.43+.045*cos(21*j),c=j%2?ash:0xc49962
  b.tube('oak',c,[[x,.18,.337],[x,h,.185]],.025,10)
  b.tube('oak',c,[[x-.083,h,.185],[x+.083,h,.185]],.024,10)
  b.tube('plain',iron,[[x,.16,.346],[x,.44,.304]],.032,10)
  for(const y of [.324,.418])b.tube('brass',brass,[[x,y,.331-(y-.324)*.15],[x,y+.012,.328-(y-.324)*.15]],.034)
  for(const dx of [-.051,.051])b.tube('oak',0x58371e,[[x+dx,.951,.2],[x+dx,.978,.336]],.012)
  if(!j)for(let i=0;i<7;i++)b.tube('plain',coal,[[x-.015,1.22+.017*i,.238],[x+.015,1.223+.017*i,.238]],.004)
  const point=(i,r)=>{
   const u=i/6,y=.047+.076*u*u
   return [x+u*(.092+.009*r),y+(.297-y)*r,.45-.121*r+.021*u*u]
  }
  for(let i=-6;i<6;i++)for(const [start,end,col] of [[0,.089,0xb9c0bf],[.089,1,j%2?0x505250:0x474947]]){
   const side=[point(i,start),point(i+1,start),point(i+1,end),point(i,end)]
   b.face('plain',col,...side)
   b.face('plain',col,...side.reverse())
  }
 }
}
