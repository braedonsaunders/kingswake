import {lathe} from './timbers.js'
import {Mason,sides,iron,brass,oak,honey} from './portsMason.js'
import {glowball} from './beacons.js'
import {dispose} from './boatwright.js'

const {PI,cos,sin,min,max}=Math
const cream=0xffedc9,red=0xc12217,tar=0x382822,blue=0x35737a
const ease=t=>{const k=max(0,min(1,t));return k*k*(3-2*k)}

function float(b,w,d){
 for(const f of sides){
  const x=(w/2-.3)*f
  b.tube('oak',tar,[[x,.02,-d/2-.1],[x,.02,d/2+.1]],.22,12)
  b.box('oak',oak,x,.17,0,.22,.13,d)
  for(const z of sides)b.cord([[x-.16,.31,z*(d/2-.18)],[x-.26,-.06,z*(d/2-.18)],[x+.26,-.06,z*(d/2-.18)],[x+.16,.31,z*(d/2-.18)]],.046)
 }
 const n=Math.ceil(d/.25),p=d/n
 for(let j=0;j<n;j++){
  const z=(j+.5)*p-d/2
  b.box('oak',j%3?oak:honey,0,.29,z,w+.065*cos(74*j),.11,p-.01)
  for(const f of sides)b.round('plain',iron,f*(w/2-.3),.397,z,.024,.008)
 }
}
function lamp(b,x,y,z){
 b.round('brass',brass,x,y,z,.15,.067,.125)
 b.round('fire',0xffba58,x,y+.067,z,.108,.27,.09)
 b.round('plain',iron,x,y+.34,z,.17,.115,.064)
 for(const f of sides)b.box('plain',iron,x+f*.1,y+.05,z,.019,.31,.04)
 const glow=glowball(0xffb650,2.45)
 glow.material.uniforms.power.value=.77
 glow.position.set(x,y+.211,z)
 return glow
}
function breakfast(b,palette){
 const kettle=(pot,colour)=>{
  lathe(pot,'plain',colour,0,0,0,[[0,-.19],[.29,-.19],[.36,-.11],[.37,.21],[.34,.36],[.25,.46],[.195,.47],[.19,.51]],20)
  for(const y of [.13,.19])pot.round('plain',cream,0,y,0,.375,.035,.375,20,false)
  pot.round('plain',iron,0,.485,0,.204,.027)
  // The neck bends twice before it flares into a rolled lip.
  const neck=[]
  for(let i=0;i<=16;i++){
   const t=i/16,u=1-t
   neck.push([.28*u*u*u+1.69*u*u*t+1.35*u*t*t+.7*t*t*t,.12+.42*t,0])
  }
  pot.tube('plain',colour,neck,u=>.13-.072*sin(u*1.8),18)
  pot.tube('plain',iron,[[.678,.527,0],[.697,.538,0],[.712,.546,0]],u=>.063+.009*sin(PI*u),18)
  pot.tube('plain',tar,[[0,.33,-.32],[0,.7,-.33],[0,.84,-.21],[0,.84,.21],[0,.7,.33],[0,.33,.32]],.026)
  pot.tube('oak',oak,[[0,.84,-.17],[0,.84,.17]],.048)
 }
 const cap=(pot,y)=>{
  lathe(pot,'plain',cream,0,y,0,[[.22,0],[.22,.028],[.13,.079],[0,.083]],16)
  pot.round('plain',iron,0,y+.075,0,.05,.07,.067)
 }
 kettle(b,red)
 const top=new Mason(),other=new Mason(),hat=new Mason(),rope=new Mason()
 cap(top,0)
 kettle(other,blue);cap(other,.51)
 lathe(hat,'canvas',cream,0,0,0,[[.27,-.18],[.23,.22],[.33,.31],[.35,.42],[.27,.52],[0,.53]],18)
 hat.round('canvas',red,0,.13,0,.261,.07)
 other.cord([[0,.84,-.17],[.12,.22,-.65],[.18,.04,-1.12],[.21,.02,-1.95]],.026)
 hat.cord([[0,.17,-.21],[-.16,.05,-.54],[-.43,.03,-1.5]],.026)
 rope.cord([[0,0,0],[0,-.38,-5],[0,-.55,-11],[0,-.4,-16],[0,0,-20]],.031)
 const lid=top.finish(palette),tea=other.finish(palette),toque=hat.finish(palette),line=rope.finish(palette)
 line.position.set(0,.84,-.2)
 const post=line.position.clone()
 function afloat(part,x,z,wave){
  const root=line.parent
  root.localToWorld(post.set(x,0,z))
  part.position.set(x,(wave?.(post.x,post.z)??post.y)-post.y,z)
 }
 return {parts:[lid,tea,toque,line],move(age,t,g,at,wave){
  const tug=age>0?sin(12*age)*Math.exp(-age*2):0
  lid.position.y=.51+.036*max(0,sin(t*19))**4+.14*max(0,tug)
  lid.rotation.z=.1*sin(19*t)+.34*tug
  tea.visible=age>.15;toque.visible=age>.94
  if(tea.visible){
   afloat(tea,-.21,1.87,wave)
   tea.position.y-=1.16*(1-ease((age-.15)/.61))
   tea.rotation.z=.21*sin(t*2.4)+tug
  }
  if(toque.visible){
   afloat(toque,.22,3.31,wave)
   toque.position.y-=.93*(1-ease((age-.94)/.64))
   toque.rotation.z=.055*sin(t*2)
  }
  // Follow the rendered post through the waves and local traffic avoidance.
  const raft=g.traffic?.live.get(at.raft)?.rig?.root
  if(raft){
   post.set(2.4,1.16,13).applyMatrix4(raft.matrixWorld)
   line.parent.worldToLocal(post)
  }else post.set(0,1.16,-at.tow)
  post.sub(line.position)
  line.rotation.set(Math.atan2(post.y,Math.hypot(post.x,post.z)),Math.atan2(-post.x,-post.z),0,'YXZ')
  line.scale.z=post.length()/20
 }}
}

function privy(b,palette){
 float(b,2.62,2.92)
 for(const f of sides){
  for(let i=0;i<8;i++)b.box('oak',i%3?blue:0x225258,f*.76,.4,(i-4)*.216,.09,2.3,.207)
  for(const z of [-.89,.68])b.box('oak',cream,f*.76,.4,z,.143,2.36,.14)
  b.beam('oak',tar,[0,3.32,.98],[f*1.03,2.63,.98],.155,.17)
  for(let i=0;i<10;i++){
   const z=-1.09+.213*i
   b.beam('oak',i%3?0x553528:oak,[0,3.38,z],[f*1.03,2.69,z],.092,.211)
  }
  b.face('oak',blue,[-.8,2.66,f*.79-.095],[.8,2.66,f*.79-.095],[0,3.29,f*.79-.095])
 }
 b.box('oak',oak,0,3.34,-.06,.16,.14,2.35)
 b.box('oak',tar,0,.41,-.895,1.48,2.31,.115)
 b.box('oak',cream,0,2.57,.706,1.49,.12,.14)
 b.box('oak',tar,0,.4,.57,1.48,2.21,.1)
 for(let i=-3;i<=3;i++)b.box('oak',i%2?0x387677:0x296168,i*.19,.48,.713,.182,2.04,.085)
 for(const y of [.59,2.21]){
  b.box('oak',oak,0,y,.78,1.32,.124,.074)
  b.box('plain',iron,-.47,y+.025,.833,.46,.074,.036)
  for(const x of [-.63,-.51,-.31])b.box('brass',brass,x,y+.052,.855,.022,.023,.018)
 }
 // A carved crescent over the latch.
 for(let j=0;j<16;j++){
  const point=(k,r)=>[.064-r*cos((k-8)*.272),1.9+r*sin((k-8)*.272),.765]
  const r=k=>.249-.136*sin(PI*k/16)
  b.face('plain',cream,point(j,.25),point(j,r(j)),point(j+1,r(j+1)),point(j+1,.25))
 }
 for(const x of [.28,.51,.705])b.box('plain',iron,x,1.31,.8,.068,.16,.103)
 const bolt=new Mason()
 bolt.box('brass',brass,.37,1.357,.86,.55,.066,.067)
 bolt.box('plain',iron,.166,1.366,.927,.052,.18,.065)
 const latch=bolt.finish(palette)
 b.box('oak',tar,-.855,1.65,.79,.42,.087,.49)
 b.round('plain',tar,-.865,1.74,.915,.099,.408,.075)
 const light=new Mason(),halo=lamp(light,-.865,1.74,.915),lit=light.finish(palette)
 lit.add(halo)
 return {parts:[lit,latch],halos:[halo],move(age){
  latch.position.x=.16*ease((age-.37)*9)
  lit.visible=age<.85
 }}
}

// The pegs and line go down with the colours. uv.y lets the cuffs
// catch the same wind as the washing at the harbours.
function laundry(b,palette){
 float(b,4.56,2.29)
 const line=new Mason()
 for(const f of sides){
  b.round('oak',honey,f*2.02,.38,0,.079,3.48,.056)
  b.beam('oak',oak,[f*2.02,1.86,0],[f*2.02,.42,f*.94],.09)
  b.round('plain',cream,f*2.02,3.61,0,.064,.15)
 }
 line.cord([[-2.02,0,0],[0,-.08,0],[2.02,0,0]],.022)
 // A seam needs the same points and the same wind weight on both
 // sides. Even a small difference opens a strip of sky at the cuff.
 const cloth=(x,half,top,bottom,band,colour,hem,tilt=0)=>{
  const point=(u,h)=>{
   const X=x+half*u+tilt*(h-top)/(bottom-top)
   return [X,-h,.054*sin(13*X+h)*(.38+h*.42)]
  }
  const row=(u,v,h,k,dye)=>{
   const a=point(u,h),c=point(v,h),d=point(v,k),e=point(u,k)
   const H=h*.59,K=k*.59
   line.face('washing',dye,e,d,c,a,1,[u,K,v,K,v,H,u,H])
   line.face('washing',dye,a,c,d,e,.9,[u,H,v,H,v,K,u,K])
  }
  const n=Math.round(half*20)
  for(let i=-n;i<n;i++){
   row(i/n,(i+1)/n,top,band,colour)
   row(i/n,(i+1)/n,band,bottom,hem)
  }
 }
 for(const f of sides){
  for(const x of [.46,.17,1.19,1.61])line.box('oak',honey,f*x,-.16,.014,.053,.23,.067)
  cloth(f*.3,.25,.59,1.97,1.82,red,cream,.118*f)
  cloth(f*1.4,.295,.042,1.083,1,cream,blue)
 }
 cloth(0,.6,.065,.59,.158,cream,red)
 for(const f of sides)line.box('plain',cream,f*.405,-.31,.062,.069,.069,.033)
 b.round('oak',honey,-1.23,.4,.51,.34,.47,.435)
 for(const y of [.46,.77])b.round('plain',iron,-1.23,y,.51,.37+(y-.46)*.2,.042)
 b.round('plain',cream,-1.23,.87,.51,.39,.034)
 const clothes=line.finish(palette)
 return {parts:[clothes],move(age,t){
  clothes.position.y=3.58-.94*(ease(age/.84)-ease((age-1.65)/1.43))
  clothes.rotation.x=.21+.15*sin(t*3)
 }}
}

function regatta(b,palette){
 const parts=[],halos=[]
 // Let the lamps pick out the wood grain and the race colours at night.
 // All three barrels share the same tint, without lighting the rest of the lake.
 const lit={...palette},tints=[]
 for(const [key,r,g,blue] of [['oak',5,3.4,2],['flag',5,3,1.6],['brass',2,1.5,.8],['plain',3,2.3,1.4]]){
  const m=lit[key]=palette[key].clone()
  m.defines={...palette[key].defines}
  m.kw=palette[key].kw
  const c=palette[key].color
  tints.push({m,c,r,g,blue})
 }
 for(let j=-1;j<=1;j++){
  const tub=new Mason(),paint=[blue,0x4b7a32,red][j+1]
  lathe(tub,'oak',honey,0,0,0,[[0,-.53],[.44,-.53],[.53,.1],[.48,.63],[.44,.71],[0,.71]],22)
  for(const h of [.18,.54])tub.round('plain',iron,0,h,0,h>.4?.504:.538,.068)
  tub.round('oak',paint,0,.27,0,.536,.25,.515)
  tub.round('oak',tar,0,.71,0,.046,1.65)
  if(!j)tub.box('oak',oak,0,1.49,.123,.072,.048,.34)
  for(let k=0;k<5;k++){
   const at=(u,f)=>[u*.164,2.11+.31*f-.043*u,.065*sin(u)]
   tub.face('flag',paint,at(k,0),at(k+1,0),at(k+1,1),at(k,1),1,[k/5,0,(k+1)/5,0,(k+1)/5,1,k/5,1])
  }
  // Each racer carries her number in white bars.
  for(let k=0;k<j+2;k++)tub.box('plain',cream,.09*(k-(j+1)/2),.3,.532,.051,.165,.019)
  const halo=lamp(tub,0,2.36,0),boat=tub.finish(lit)
  halo.material.uniforms.power.value=.48
  boat.add(halo);halos.push(halo);parts.push(boat)
 }
 // One line and two tow knots between the runners up.
 b.cord([[-2.14,.56,0],[-1,.31,-.26],[0,.2,-.28],[1,.31,-.26],[2.14,.56,0]],.053)
 for(const f of sides){
  b.round('oak',honey,f*2.27,.63,0,.074,.3)
  for(const h of [.73,.815])b.round('plain',tar,f*2.27,h,0,.115,.056)
  b.cord([[f*2.27,.79,0],[f*2.16,.57,0],[f*1.63,.48,-.14]],.041)
 }
 const bell=new Mason()
 lathe(bell,'brass',brass,0,0,0,[[.23,0],[.222,.045],[.154,.12],[.13,.31],[.07,.37],[0,.37]])
 bell.round('plain',iron,0,-.04,0,.051,.12)
 const cup=bell.finish(lit)
 cup.position.set(0,1.12,.24)
 parts[1].add(cup)
 return {parts,halos,dispose(){
  for(const {m} of tints)m.dispose()
 },move(age,t,g){
  const n=ease(1-(g.day??1))
  for(const {m,c,r,g,blue} of tints)m.color.setRGB(c.r*(1+r*n),c.g*(1+g*n),c.b*(1+blue*n))
  for(let j=-1;j<=1;j++){
   const part=parts[j+1]
   part.position.set(j*2.7,.053*sin(2*t+2*j),j?0:-.91-3.18*ease(age/2.8))
   part.rotation.z=.087*sin(2.9*t+1.2*j)
  }
  cup.rotation.x=age>0?.84*sin(age*16)*Math.exp(-age*1.5):0
 }}
}

function scarecrow(b,palette){
 float(b,2.17,1.74)
 b.round('oak',oak,0,.4,0,.083,2.47)
 b.box('oak',honey,0,2.06,0,3.64,.114,.13)
 lathe(b,'canvas',0x8a382a,0,0,0,[[.49,1.1],[.33,1.38],[.426,1.95],[.39,2.2],[.17,2.31]])
 for(const h of [1.37,1.6,1.83,2.06])b.round('canvas',tar,0,h,0,h<1.5?.351:.432,.041)
 b.round('plain',honey,0,1.37,0,.365,.098)
 for(const f of sides){
  b.tube('canvas',0x983f29,[[.29*f,2.06,0],[.85*f,2.064,0],[1.13*f,2.06,0]],.169)
  b.tube('canvas',cream,[[1.096*f,2.06,0],[1.161*f,2.06,0]],.182)
  for(let j=0;j<14;j++)b.beam('oak',j%2?honey:cream,[f,2.06+.127*cos(j),.119*sin(j)],[f*(1.24+.16*cos(33*j)),2.06+.19*cos(j),.18*sin(j)],.019)
  b.beam('oak',tar,[0,.84,0],[.68*f,.402,0],.098)
 }
 lathe(b,'canvas',0xe4bf81,0,0,0,[[.14,2.19],[.282,2.37],[.31,2.66],[.22,2.82],[.12,2.9]])
 for(const f of sides)for(const dir of sides)b.beam('plain',tar,[.118*f-.051,2.58-.043*dir,.297],[.118*f+.051,2.58+.043*dir,.297],.021)
 b.tube('plain',tar,[[-.116,2.38,.268],[0,2.43,.305],[.116,2.38,.268]],.019)
 b.round('canvas',honey,0,2.747,0,.544,.068)
 b.round('canvas',honey,0,2.79,0,.3,.213,.229)
 b.round('canvas',tar,0,2.799,0,.317,.077,.283)
 // The gull's wings fold against its sides between hops.
 const gull=new Mason()
 lathe(gull,'plain',cream,0,0,0,[[.031,.085],[.139,.143],[.164,.217],[.113,.288],[.04,.336]])
 lathe(gull,'plain',cream,.11,0,0,[[.063,.222],[.097,.335],[.085,.416],[.039,.457],[0,.462]])
 gull.beam('plain',brass,[.18,.362,0],[.299,.343,0],.036)
 const wings=[]
 for(const f of sides){
  gull.box('plain',tar,.14,.375,f*.082,.023,.023,.018)
  gull.box('plain',brass,0,0,f*.072,.031,.113,.03)
  gull.box('plain',brass,.024,0,f*.072,.102,.014,.058)
  const wing=new Mason()
  wing.beam('plain',0x899aab,[.054,0,0],[-.227,-.041,.036*f],.115,.051)
  wing.beam('plain',tar,[-.193,-.042,.036*f],[-.344,-.064,0],.073,.042)
  const part=wing.finish(palette)
  part.position.set(0,.222,f*.114)
  wings.push(part)
 }
 const bird=gull.finish(palette)
 bird.add(...wings)
 return {parts:[bird],move(age,t){
  const flight=ease(age/1.55),hop=sin(PI*flight)
  bird.position.set((flight*2-1)*1.55,2.12+hop*2,hop*.44)
  bird.rotation.y=.19*sin(t*2.34)+PI*ease((age-1.5)/.57)
  bird.rotation.z=hop*.16*cos(age*5)
  for(let j=0;j<2;j++)wings[j].rotation.y=sides[j]*hop*(1.5+.58*sin(20*age))
 }}
}

function windsock(b,palette){
 float(b,2.32,2.68)
 for(const f of sides){
  b.box('oak',blue,.18*f,.4,0,.14,.51,.33)
  b.beam('plain',iron,[.36*f,.74,0],[0,.74,0],.085)
 }
 const post=new Mason()
 post.round('oak',honey,0,0,0,.093,3.25,.063)
 for(let j=0;j<8;j++)post.round('plain',j%2?red:cream,0,.94+.241*j,0,.094,.239)
 post.tube('plain',iron,[[0,3.04,0],[.31,3.33,0]],.026)
 post.tube('plain',iron,[[0,3.04,0],[.31,2.69,0]],.026)
 for(let j=0;j<7;j++){
  const point=(i,k)=>{
   const a=k*PI/10,r=.324-i*.029
   return [.31+i*.241,3.01-.007*i*i+r*cos(a),r*sin(a)]
  }
  for(let k=0;k<20;k++)post.face('flag',j%2?cream:red,point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),1,[j/7,0,(j+1)/7,0,(j+1)/7,1,j/7,1])
 }
 post.box('oak',blue,0,.3,-.144,1.79,.55,.083)
 post.cord([[0,.98,0],[.49,.81,.13],[.73,.57,.185],[.76,.34,.21]],.021)
 post.box('oak',red,.76,.255,.21,.24,.096,.082)
 // When the post folds towards the boat the back of its board faces up.
 const letters=[[[0,0],[.23,1],[.5,.48],[.77,1],[1,0]],[[.5,0],[.5,1]],[[0,1],[0,0],[1,1],[1,0]],[[0,0],[0,1],[.64,1],[1,.72],[1,.28],[.64,0],[0,0]],[[0,0],[.5,.5],[1,0],[.5,.5],[.5,1]]]
 letters.forEach((letter,i)=>{
  const pt=([x,y])=>[(i-2)*.327+(x-.5)*.23,.42+.316*y,-.202]
  for(let j=1;j<letter.length;j++)post.beam('plain',cream,pt(letter[j-1]),pt(letter[j]),.042)
 })
 const pole=post.finish(palette)
 pole.position.y=.74
 return {parts:[pole],move(age,t){
  pole.rotation.x=1.37*ease(age/.78)+.026*sin(t*4)
 }}
}

const builders={breakfast,laundry,privy,regatta,scarecrow,windsock}
export function buildOddity(m,palette){
 const b=new Mason(),vis=builders[m.kind](b,palette)
 const root=b.finish(palette)
 root.add(...vis.parts)
 return {root,move:vis.move,dispose(){
  for(const halo of vis.halos||[])halo.material.dispose()
  vis.dispose?.()
  dispose(root)
 }}
}
export function updateOddity(e,at,t,wave,g){
 const {vis,m}=e,{root}=vis
 root.position.set(at.x,wave?.(at.x,at.z)??0,at.z)
 const cook=m.kind==='breakfast'
 root.rotation.set(.052*cos(1.8*t),-at.yaw+(cook?0:.09*sin(t*.67)),.068*sin(t*1.72),'YXZ')
 vis.move(m.state==='acted'?t-m.actAt:-1,t,g,at,wave)
}
