import {sides,soot,honey,oak,iron,granite} from '../portsMason.js'
import {flag} from '../portsStreet.js'
import {low} from '../../shared/fronts.js'
import {oar} from '../boatwright.js'
import {hang} from '../cordage.js'
import {roof,heart,weathered,logs,candle} from './humanTimber.js'

const {PI,sin}=Math

// The floats hang from the head rope. Each knot below belongs to two
// diagonals, and the slack runs out where the net is pegged at the ends.
function net(b){
 for(const f of sides){
  b.beam('oak',heart,[f*1.33,0,0],[f*1.47,2.26,0],.106)
  b.beam('oak',weathered,[f*1.22,0,.64],[f*1.42,1.73,0],.089)
 }
 const knot=(x,y)=>[x*.14,2.09-y*.137-(1-x*x*.01)*(.48-y*.03),.096*sin(y*.43)+.047*sin(x*.76)]
 b.cord(Array.from({length:21},(_,i)=>knot(i-10,0)),.019)
 for(let i=-10;i<=10;i+=2)b.facets('oak',honey,...knot(i,0),.054,.09,.045,6)
 for(const f of sides)for(let i=-20;i<=10;i+=2){
  const line=[]
  for(let j=0;j<=11;j++)if(i+j>=-10&&i+j<=10)line.push(knot(f*(i+j),j))
  if(line.length>1)b.cord(line,.007,0x9b8163,3)
 }
 b.put('netheap',.41,0,.21,.2,.72)
}

const skiff=paint=>({L:4.5,B:1.4,D:.22,F:.42,rise:.26,stern:.62,strakes:5,paint,trim:0xb99160,bench:[[-.35,.3],[.1,.3],[.62,.32]]})
export function boathouses(b,p,l,s,U,bed,crib,hull,post,lantern){
 for(const [i,u] of p.at.entries()){
  const x=U(u),m=b.at(x,low,-.75),h=2.89+[0,.43,.2,.29,.03][i],front=m.at(0,0,3.7)
  crib(b.at(x,0,-.75),5,7.4,low,bed(u,-.75)-1.4,s)
  roof(m.at(0,h,0),5,7.4,i%2?3.04:2.47,i%2?0x8b7651:l.tile,i+231,s,{thatch:!!(i%2),lean:i===4?.36:0})
  if(!s)m.box('oak',heart,0,0,0,5,h,7.4,.5)
  if(s===1){
   for(let k=0;k<4;k++){
    const len=k%2?7.4:5,a=m.at(0,0,0,k*PI/2).at(0,0,k%2?2.5:3.7)
    logs(a,len,h,124*i+k,k?0:3.12,i%2,k)
   }
   const stain=[0x926d4e,0x72523a,0x9a805e,0x824333,0x675343][i]
   front.panel('plain',0x140e0a,0,.01,.019,3.2,2.71)
   front.box('oak',heart,0,2.61,.14,3.83,.27,.33)
   for(const f of sides){
    front.box('oak',heart,f*1.68,.02,.12,.24,2.64,.29)
    const a=front.at(1.55*f,.02,.17,i===2?f*1.96:0)
    for(let j=0;j<7;j++)a.box('oak',j%2?weathered:stain,-f*(j+.5)*.22,0,0,.213,2.56,.09)
    for(const y of [.29,2.17]){
     a.box('oak',heart,-f*.77,y,0,1.54,.155,.141)
     a.box('plain',iron,-f*.39,y+.04,0,.78,.08,.155)
    }
    a.beam('oak',heart,[-f*.08,.41,0],[-f*1.43,2.19,0],.13,.144)
    if(i===0||i===2)oar(front,[-f*1.24,h+.19,.22],[f*1.24,h+1.21,.27],{flat:[0,0,1],r:.036,wide:.11})
    if(i===2)m.box('oak',heart,f*.42,.01,4.9,.12,.16,3.4)
   }
   if(i===2)hull(m,0,.4,4.2,PI,skiff(0x794432))
   front.box('oak',heart,1.99,2.66,.31,.11,.14,.6)
   candle(front,1.99,2.67,.47,3.6)
  }
  if(s===2){
   front.put(i%2?'trap':'fishbasket',2,0,.53,i,.92)
   front.put(i%2?'coil':'bucket',-1.99,0,.47,1+i,.88)
   if(i===1)net(front.at(-.32,0,.56,.07))
   if(i===4){
    for(const f of sides)front.box('oak',heart,f*1.71,2.47,.39,.13,.12,.85)
    front.cord(hang([-1.71,2.56,.74],[1.71,2.56,.74],.17,10),.022)
    for(let j=-4;j<=4;j++){
     const x=j*.342,y=2.56-.17*(1-j*j/25)
     front.cord([[x,y,.74],[x,y-.12,.74]],.009)
     front.put(j%3?'herring':'trout',x,y-(j%3?.26:.36),.74,sin(j)*.64,1,null,0,-PI/2)
    }
   }
  }
 }
 const y=low,e=p.end
 if(!s)flag(b,U(e+2.6),y,4.9,6.4,2.5,l.dye)
 if(s===1){
  hull(b,U(p.at[0]),y+.62,5.75,PI/2+.05,skiff(0x63503b),true)
  hull(b,U(p.at[3]+.4),y+.62,5.7,PI/2-.06,skiff(0x775038),true)
  for(const u of [p.at[0]-1.1,p.at[0]+1.1,p.at[3]-.8,p.at[3]+1.6])b.box('oak',heart,U(u),y,5.7,.12,.14,1.3)
  for(const u of [p.at[1]+3,p.at[3]+3]){
   lantern(b,U(u+.85),y,16.9,1,l)
   b.put('buoy',U(u-.86),y+.6,16.8,1,.8)
  }
  for(let i=0;i<4;i++)post(b,U(p.at[i]+3),6.42,.62,.11,y)
  b.put('bench',U(e),y,7.9,PI,1.25)
  b.seat(U(e),y+.5,7.75,0,1.3,'bench')
  b.put('gull',U(e+2.6),y+6.6,4.9,1,1)
 }
 if(s===2){
  b.put('fishbasket',U(e-1.4),y,7.4,.6,1)
  b.put('coil',U(e+1.9),y,2.6,0,.8)
  b.put('stool',U(e+1.5),y,7,0,1)
 }
}

// Four private steam huts back onto the spring wall. The stone cheeks
// follow the bath steps down until they disappear under the water.
export function baths(b,p,l,s,U,lantern){
 const y=p.Y,m=b.at(U(12),y,-2.6)
 if(!s){
  m.box('granite',l.rock,0,0,0,23,3.9,1.39)
  m.box('stone',granite,0,3.87,0,23.31,.22,1.68)
  for(const u of [2.1,21.9]){
   const x=U(u)
   b.box('stone',granite,x,-5,12,.81,5+(y+.45)/2,9.2,.81,null,null,y+1.49)
   b.box('stone',l.rock,x,(y+.45)/2,12,.94,.16,9.2,.82,null,null,y+1.49)
  }
  for(const u of [1.2,22.8]){
   b.box('granite',l.rock,U(u),y,6.2,1.74,1.09,2.06)
   b.box('stone',granite,U(u),y+1.07,6.2,1.87,.16,2.17)
   b.put('lion',U(u),y+1.21,6.2,0,2.12)
  }
 }
 for(const [i,u] of [4.2,9.4,14.6,19.8].entries()){
  const a=b.at(U(u),y,.3)
  roof(a.at(0,2.54,0),2.45,2.47,1.69,l.tile,324+i,s,{stack:true,smoke:i%2})
  if(!s)a.box('oak',heart,0,0,0,2.45,2.54,2.47)
  if(s===1){
   for(let k=0;k<4;k++)logs(a.at(0,0,0,k*PI/2).at(0,0,1.23),2.45,2.54,i+k,k?0:1.09,true,k)
   a.panel('plain',soot,0,0,1.28,1.14,2.24)
   for(const f of sides){
    a.box('oak',weathered,f*.59,0,1.36,.16,2.19,.24)
    a.box('canvas',i%2?0x9c835b:0xc2ab81,f*.34,0,1.39,.37,2.12,.08)
   }
   a.box('oak',oak,0,2.09,1.37,1.54,.23,.26)
  }
 }
 if(s===1){
  for(let i=-3;i<=3;i++){
   m.arch(i*3.14,2.28,.75,.89,.21,.26,granite,0,9)
   for(const f of sides)m.box('stone',granite,i*3.14+f,0,.75,.21,2.3,.26)
   if(i%2===0){
    m.box('stone',granite,i*3.14,.43,.87,1.97,.43,.67)
    m.box('spring',0x8fb8b4,i*3.14,.854,.9,1.77,.02,.51)
    m.put('lion',i*3.14,1.69,.81,0,1.4)
    m.round('spring',0xffffff,i*3.14,.85,1.02,.033,.86,.024,8,false)
   }
  }
  for(const u of [6.8,17.2])lantern(b,U(u),y,6.9,1,l)
  for(const u of [11.2,12.9])b.box('oak',heart,U(u),y,1.2,.09,2.09,.09)
  b.cord(hang([U(11.2),y+2,1.2],[U(12.9),y+2,1.2],.06,6),.01)
  for(const [k,c] of [0xe3d4b8,0xb18a6a,0x8c9681].entries())b.box('canvas',c,U(11.5+k*.5),y+1.05,1.2,.4,.93,.02)
 }
 if(s===2){
  b.put('bucket',U(6.4),y,1.4,0,1)
  b.put('stool',U(11.9),y,1.8,0,1)
  b.put('tub',U(17.2),y,1.2,0,1.4)
  b.put('jug',U(11.9),y+.42,1.8,0,1.2)
  b.put('gull',U(2.1),y+.6,9.6,2,1)
 }
}

// Lanterns over the tables. The ends carry the colours, leaving the
// middle clear so the hall can be seen from the pier.
export function feasting(b,l,p){
 for(const at of p.square.pennants){
  const z=at-p.z,n=24,w=13.4
  const point=j=>[w*(j*2/n-1),9.83-2.83*sin(PI*j/n),z]
  for(const f of sides){
   b.round('oak',weathered,f*w,0,z,.16,10.42,.11,8)
   b.beam('oak',heart,[f*w,7.9,z],[f*(w-1.5),9.31,z],.14)
   b.box('plain',iron,f*w,9.71,z,.33,.19,.33)
  }
  b.cord(Array.from({length:n+1},(_,j)=>point(j)),.041)
  for(let j=1;j<n;j++){
   if(j%2){
    const [x,y]=point(j)
    b.box('plain',iron,x,y-.27,z,.02,.29,.02)
    candle(b,x,y-.24,z,0)
   }else if(j<8||j>16){
    const [x,y]=point(j)
    b.face('flag',j%4?l.dye:l.trim,point(j-.46),[x,y-1.51,z+.08],point(j+.46),null,1,[0,0,.5,1,1,0])
   }
  }
 }
}
