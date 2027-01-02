import {brass,gilt,iron,sides,tau} from './portsMason.js'
import {lathe} from './timbers.js'

const {sin,cos,PI}=Math
const oak=0x75472a,ivory=0xffe8bc,horn=0x9e6b44,black=0x342828,red=0xa42d24,green=0x469080
const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function link(b,x,y,z,u,h,c=brass,r=.013,turn=0){
 b.tube('brass',c,path(16,t=>[x+u*cos(t*tau),y+h*sin(t*tau),z+turn*cos(t*tau)]),r,7)
}
function stud(b,x,y,z,r=.018,c=gilt){
 b.round('brass',c,x,y-r*.76,z,r*.55,.76*r,r,8)
 b.round('brass',c,x,y,z,r,.76*r,r*.44,8)
}
// A rubbed bevel round the edge, brass pins and a recessed field. The
// feet fold away when the back is pulled up to the wall by its cleat.
function tablet(b,wall,c){
 if(wall){
  for(const y of [1.18,1.52])b.box('oak',oak,0,y,-(wall+.11)/2,.52,.065,wall-.1)
 }else{
  for(const side of sides){
   const x=side*.26
   lathe(b,'oak',oak,x,.05,-.11,[[.046,0],[.06,.06],[.039,.09],[.022,.23],[.034,.8],[.054,.84],[.035,.89],[.04,1.27]],9)
   b.box('oak',black,x,0,0,.106,.058,.36)
   b.box('brass',brass,x,.024,.162,.11,.025,.025)
  }
  b.tube('oak',oak,[[-.26,.27,-.11],[.26,.27,-.11]],.028,8)
 }
 const m=b.at(0,1.38,0)
 const oval=(t,f,z)=>[.462*f*cos(t*tau),.354*f*sin(t*tau),z]
 const edge=path(36,t=>oval(t,1,-.14)),lip=path(36,t=>oval(t,.96,-.083)),field=path(36,t=>oval(t,.87,-.079))
 for(let i=0;i<36;i++){
  const j=i+1
  m.face('oak',oak,edge[i],edge[j],lip[j],lip[i])
  m.face('oak',oak,lip[i],lip[j],field[j],field[i])
  m.face('oak',black,edge[j],edge[i],[0,0,-.14])
  m.face('plain',c,field[i],field[j],[0,0,-.079])
 }
 m.tube('brass',brass,field,.008,5)
 for(let j=0;j<8;j++)stud(m,...oval((j+.5)/8,.922,-.079),.012)
 for(const x of [-.22,0,.22])stud(m,x,0,-.044,.042,brass)
 return m
}

function feather(b,x,y,a,length,w,dark,light,band){
 const u=cos(a),v=sin(a)
 const p=(t,d)=>[x+v*t*length+u*d+.031*t*t,y+u*t*length-v*d,.033+.04*t-.027*t*t-.18*Math.abs(d)]
 for(const e of sides){
  let last=p(0,0)
  for(let j=1;j<=18;j++){
   const t=j/18,q=(j-1)/18
   const r=w*sin(t*PI)**.58*(j%7===0?.85:1),next=p(t,e*r)
   const shade=band&&j>12&&j<17?black:j>16?ivory:j%4===0?dark:light
   if(e>0)b.face('plain',shade,p(q,0),last,next,p(t,0))
   else b.face('plain',shade,last,p(q,0),p(t,0),next)
   if(j%3===0)b.tube('oak',dark,[p(q-.04,0),next],.002,4)
   last=next
  }
 }
 b.tube('oak',ivory,path(7,t=>p(t,0)),t=>.009-.006*t,6)
}
function bell(b,x,y,z,k){
 const profile=[[.12,0],[.145,0],[.144,.025],[.126,.05],[.099,.117],[.09,.2],[.07,.23],[.03,.242],[0,.243]]
 lathe(b,'brass',green,x,y,z,profile.map(([r,h])=>[r*k,h*k]),20)
 for(const [w,h] of [[.139,.03],[.091,.18],[.089,.2]])b.round('brass',brass,x,y+h*k,z,w*k,.009*k,w*k,18)
 b.tube('brass',iron,[[x,y,z],[x,y-.04*k,z]],.013*k)
 stud(b,x,y-.049*k,z,.035*k)
 link(b,x,y+.27*k,z,.034*k,.041*k,green,.011*k)
}
function fang(b,x,y,w,h,lean,c=ivory,z=.04){
 const p=t=>[x+lean*t*t,y-h*t,z+.044*sin(PI*t)]
 b.tube('plain',c,path(10,p),t=>w*(1-t**1.58)+.002,9)
 b.tube('oak',horn,[p(0),p(.12),p(.24)],t=>w*(1.12-.16*t),9)
 b.tube('brass',brass,[p(.18),p(.23)],w*1.1,10)
}
function antler(b,e){
 const p=t=>[e*(.036+.375*sin(1.68*t)),.028+.314*t*t,.045+.032*sin(6*t)]
 b.tube('oak',ivory,path(13,p),t=>.042-.039*t,9)
 for(const f of [.19,.46,.65]){
  const [x,y,z]=p(f)
  b.tube('oak',ivory,[[x,y,z],[x+.026*e,y+.085,z+.034],[x-.02*e,y+.174,z+.05],[x-.059*e,y+.196,z+.023]],t=>.026*(1-t)+.002)
 }
 for(let j=0;j<4;j++){
  const [x,y,z]=p(.028*j)
  stud(b,x,y,z+.032,.015,horn)
 }
}
function mitten(b){
 b.tube('plain',red,[[-.048,-.16,.05],[-.04,-.092,.06],[-.01,.014,.056],[.014,.089,.045],[.022,.121,.045]],t=>.084-.065*t**7,12)
 b.tube('plain',red,[[.027,-.05,.057],[.083,-.013,.082],[.11,.032,.067],[.111,.049,.067]],t=>.038-.027*t**3,9)
 for(let i=0;i<5;i++)b.tube('plain',i===2?red:ivory,[[-.048,-.164+.012*i,.05],[-.047,-.15+.012*i,.05]],.091,12)
}
const work={
 borrowedstep(b){
  const q=t=>[t*.73-.365,.25-.151*sin(t*PI),.012]
  b.cord(path(18,q),.021,black)
  for(let i=-2;i<=2;i++){
   const [x,y,z]=q(.5+i*.185)
   link(b,x,y,z,.031,.043)
   fang(b,x,y-.02,.053,.375-.04*Math.abs(i),.103,0x8d7962)
   b.tube('plain',black,[[x-.025,y-.07,.09],[x-.01,y-.15,.116],[x+.058,y-.245+.025*Math.abs(i),.104]],t=>.011*(1-t)+.001,5)
  }
 },
 drykeel(b){
  const p=[[-.11,.198,.02],[-.11,-.095,.033],[-.09,-.181,.058],[-.031,-.225,.06],[.07,-.221,.06],[.162,-.163,.067],[.195,-.048,.054],[.174,.036,.057]]
  b.tube('brass',0x93836c,p,t=>.033*(1-t**6)+.002,10)
  b.tube('brass',iron,[[.184,-.018,.06],[.127,-.052,.06]],t=>.02*(1-t)+.001)
  link(b,-.11,.248,.02,.054,.058,iron,.022)
  for(let j=0;j<9;j++)b.cord([[-.16,.018*j,.04],[-.11,.015*j,.078],[-.062,.016*j,.037]],.013,red)
  for(let i=0;i<11;i++)b.cord([[-.108,.03,.066],[-.164,.009*i,.079],[-.32+.03*cos(i),-.116+.014*i,.038]],.006,i%5?red:0xe37146)
 },
 holdnote(b){
  for(let j=-5;j<=5;j++)feather(b,.012*j,-.233,.167*j,.56-.004*j*j,.066,0x70361f,j%2?0xb85d3b:0xbe8250,true)
  link(b,0,-.207,.072,.067,.035)
 },
 hatchwing(b){
  for(const e of sides)for(const low of [0,1]){
   const p=(u,f)=>[e*(.026+u*(low?.275:.398)),u*(low?-.228:.243)+f*.119*sin(PI*u)**.64,.042+.063*sin(PI*u)]
   for(const side of sides)b.tube('brass',0xa6d7d8,path(12,t=>p(t,side)),t=>.011-.006*t,6)
   for(let i=1;i<10;i++){
    const t=i/10
    b.tube('brass',0x80beb9,[p(t,-1),p(t+.04,0),p(t,1)],.004,4)
   }
   b.tube('brass',gilt,path(9,t=>p(t,0)),.006,5)
  }
  b.tube('brass',brass,[[0,-.268,.07],[0,.02,.08],[0,.144,.06]],t=>.01+.027*sin(t*PI),9)
  for(let j=-1;j<=1;j++)b.tube('brass',gilt,[[0,-.13,.07],[.037*j,-.288,.04],[.079*j,-.413,.05]],t=>.005-.003*t,5)
 },
 lifeline(b){
  const h=x=>x*x*2-.078
  b.cord(path(24,t=>[(t-.5)*.75,h((t-.5)*.75),.03]),.017,ivory)
  for(const x of [-.27,-.09,.09,.27]){
   const c=b.at(x,h(x),.035)
   lathe(c,'oak',0xd48b41,0,0,0,[[0,-.104],[.051,-.104],[.067,-.08],[.071,.067],[.046,.104],[0,.104]],12)
   for(const y of [-.067,.054])c.round('plain',red,0,y,0,.073,.021,.072,12)
   link(c,0,-.12,0,.026,.033,brass,.009)
  }
 },
 raftwood(b){
  lathe(b,'oak',0xbf854a,0,-.306,.059,[[0,0],[.067,0],[.057,.054],[.043,.14],[.047,.34],[.061,.47],[.048,.6],[0,.61]],10)
  b.tube('oak',oak,[[-.32,.179,.057],[-.278,.179,.057],[.25,.179,.057],[.318,.179,.057]],t=>.103+.018*sin(PI*t),10)
  for(const x of [-.26,.23])b.tube('brass',brass,[[x,.179,.057],[x+.034,.179,.057]],.121,12)
  for(let j=0;j<3;j++){
   const y=-.21+.092*j,x=j%2?.009:-.009
   stud(b,x,y,.106,.017,black)
   for(let i=-1;i<=1;i++)stud(b,x+i*.017,y+.028,.103,.008,black)
  }
 },
 windcall(b){
  for(const e of sides)feather(b,-.222*e,-.29,.69*e,.8,.092,0x4a3929,e===1?0xb48562:0xeee0ae,false)
  link(b,0,-.016,.077,.077,.061)
 },
 emberroar(b){
  for(const e of sides){
   const p=t=>[(.56*t-.28)*e,t*.65-.32,.041+.035*e]
   b.tube('oak',0x432c21,path(5,p),t=>.069*(1-t**7)+.002,8)
   b.tube('brass',iron,[p(.16),p(.247)],.081,10)
   b.tube('brass',0xcf6836,[p(.192),p(.216)],.085,10)
   b.tube('plain',0xfc8144,[.46,.58,.61,.75,.9].map((t,i)=>{const q=p(t);q[2]+=.062;q[0]+=.012*sin(i*4);return q}),.007,5)
  }
 },
 rootsnare(b){
  const p=(a,k)=>[.418*cos(a)*k,.335*sin(a)*k,.031-.024*k]
  for(let j=0;j<10;j++){
   const a=tau*j/10
   b.cord([p(a,0),p(a,1)],.005,ivory,4)
   for(let k=1;k<=4;k++)b.cord([p(a,k*.23),p(a+.314,k*.18),p(a+.628,k*.23)],.003,ivory,4)
  }
  mitten(b)
 },
 veilsight(b){
  for(const e of sides)antler(b,e)
  b.cord([[0,.078,.071],[.024,-.072,.046]],.017,horn)
  bell(b,.024,-.275,.046,.68)
 },
 mistmire(b){
  for(let i=-3;i<=3;i++){
   const x=i*.08
   b.tube('oak',0xa39e45,[[x,-.243,.002],[x*1.14,.129,.013],[x*1.37,.28+.074*sin(i),.02]],t=>.013-.011*t)
   if(i%2)b.tube('oak',horn,[[x*1.27,.16,.017],[x*1.34,.273,.019]],.022,7)
  }
  for(let j=-1;j<2;j++)for(let i=-1;i<=1;i++){
   const x=i*.169+.033*j,y=.017+j*.121,z=.09-j*.026
   const shell=[[x,y-.117,z],[x+.104,y,z-.024],[x+.061,y+.064,z-.04],[x-.06,y+.07,z-.036],[x-.11,y,z-.018]]
   for(let k=0;k<5;k++)b.face('plain',k%2?0x759453:0x42583b,shell[k],shell[(k+1)%5],[x,y,z+.044])
   b.tube('brass',0xaba763,shell.slice(0,3),.006,5)
  }
 },
 deepcurrent(b){
  for(let j=0;j<3;j++)link(b,0,.31-j*.081,.025,j%2?.032:.054,.066,green,.018,j%2?.046:0)
  bell(b,0,-.227,.023,1.12)
  for(let i=0;i<5;i++)stud(b,(i-2)*.045,-.134,.137-.009*(i-2)**2,.012)
 },
 bloodcurrent(b){
  for(const e of sides){
   const p=t=>[t*.76-.38,e*(.111+.143*sin(PI*t)),.026]
   b.tube('plain',0xa69677,path(11,p),t=>.028+.022*sin(t*PI),9)
   for(let i=-3;i<=3;i++){
    const [x,y]=p(.5+.132*i+.018*e)
    fang(b,x,y,.042,e*(.21-.034*Math.abs(i)),.033*e,ivory,.056)
   }
  }
 },
 tidegrip(b){
  // The beak itself, hooked over, with two coils of sucker hide below it.
  const upper=t=>[-.2+t*.34,.17*sin(PI*t*.8)-.02,.05+.02*sin(PI*t)]
  b.tube('oak',black,path(12,upper),t=>.085*(1-t**1.4)+.004,10)
  b.tube('oak',black,path(10,t=>[-.17+t*.22,-.06-.07*sin(PI*t*.7),.045]),t=>.05*(1-t)+.003,9)
  for(const e of sides){
   const coil=t=>[e*(.24-.17*t*cos(t*5)),-.13+.1*t*sin(t*5),.03]
   b.tube('plain',0x5b2f3a,path(20,coil),t=>.034*(1-t)+.004,8)
   for(let i=1;i<9;i++){const [x,y]=coil(i/10);stud(b,x,y,.056,.012*(1-i/12),ivory)}
  }
  stud(b,-.2,.04,.1,.022,brass)
 },
 winterblood(b){
  for(let j=-3;j<=3;j++){
   const x=j*.102,h=.22-.057*Math.abs(j)
   const p=[x-.052,-.11,.04],q=[x+.052,-.11,.04],tip=[x*1.12,h,.02],peak=[x,-.087,.116]
   b.face('brass',0xa6cdd9,p,peak,tip)
   b.face('brass',0x5a91ad,peak,q,tip)
   stud(b,...tip,.018,ivory)
  }
  b.tube('brass',brass,[[-.393,-.142,.056],[0,-.169,.084],[.393,-.142,.056]],.046,10)
  for(let j=-3;j<=3;j++)stud(b,j*.11,-.167+.003*j*j,.123,.025,0x78bbd7)
 },
 stoneskin(b){
  for(let i=-3;i<=3;i++){
   const a=.31*i
   const loop=path(20,t=>{
    const u=.086*cos(t*tau),v=(i%2?.023:.052)*sin(t*tau)
    return [.365*sin(a)+u*cos(a)-v*sin(a),.049+.365*(1-cos(a))+u*sin(a)+v*cos(a),.038+(i%2?.055:0)*sin(t*tau)]
   })
   b.tube('brass',i%2?0x786c65:0x968175,loop,.022,7)
   if(Math.abs(i)===3)stud(b,...loop[i<0?10:0],.032,brass)
  }
  const m=b.at(0,-.107,-.013)
  m.round('stone',0xbb9581,0,-.137,0,.107,.171,.158,6)
  m.round('stone',0x947e71,0,.034,0,.158,.083,.07,6)
  m.round('brass',iron,0,-.091,0,.161,.09,.168,14)
  for(let i=-2;i<3;i++)stud(m,i*.061,-.051,.178-.015*i*i,.021,brass)
 },
 beastward(b){
  for(const e of sides){
   const web=[[.014,-.178,.051],[.13,-.084,.089],[.169,.028,.094],[.189,.169,.079],[.281,.192,.059],[.372,.038,.034],[.29,-.12,.038],[.187,-.16,.024]]
   for(let j=0;j<web.length;j++){
    const point=k=>{const [x,y,z]=web[k%web.length];return [e*x,y,z]}
    b.face('oak',0xb77a47,point(e<0?j:j+1),point(e<0?j+1:j),[.224*e,0,.124])
    if(j>1&&j<7){
     const [x,y,z]=point(j)
     const turn=[0,0,-.07,-.034,.079,.087,.114][j]
     const limb=path(8,t=>[x+.024*e*(x*e<.22?1:-1)*(1-t)+turn*e*t*t,y-.042+t*(.19+.04*cos(j)),z+.018+.019*sin(t*PI)])
     b.tube('oak',0xd0a977,limb,t=>.048*(1-t**1.2)+.002,8)
     b.tube('oak',ivory,limb.slice(4),t=>.03*(1-t)+.002,8)
    }
   }
  }
 },
 packscent(b){
  const p=t=>[t*.77-.385,.199-.18*sin(PI*t),.008]
  b.tube('plain',red,path(16,p),.038,9)
  for(let i=-4;i<=4;i++){
   const [x,y]=p(.5+i*.105)
   fang(b,x,y,.028,.251-.029*Math.abs(i),-.019*i)
   stud(b,x,y,.082,.018)
  }
 }
}

export function huntTrophy(b,gift,wall){
 const c=['deepcurrent','lifeline','winterblood','veilsight','tidegrip'].includes(gift)?0x172c37:
  ['holdnote','drykeel','stoneskin','beastward','windcall'].includes(gift)?0x18352e:0x351c21
 work[gift](tablet(wall?b.at(0,0,.171-wall):b,wall?.171:0,c))
}
