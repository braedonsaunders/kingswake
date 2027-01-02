import {huntTrophy} from './huntTrophies.js'
import {furniture} from '../shared/workshop.js'
import {greatFish,mountKey} from '../shared/greatFish.js'
import {mountedFish} from './anglingArt.js'
import {sides,oak,honey,brass,gilt,granite,lime,tau} from './portsMason.js'
import {band,lathe,moulding,norm,slab} from './timbers.js'
import {wrought,worn} from './portsIronwork.js'
import {fielded} from './portsTrades.js'
import {plant} from './portsGreens.js'
import {rug,on} from './prints.js'
import {fittings,trestle} from './peoples/fittings.js'
import {has,size} from './props.js'
import {bough} from './foliage.js'

// The furniture a player makes for their own rooms. Each piece is drawn about
// its own middle with its front towards +z, inside the footprint its recipe
// gives it. Carcases are joinery; whatever stands on them is from the library.
const {sin,cos,PI,abs,min,max,round,sqrt}=Math
const walnut=0x5b3a26,dark=0x46301f,pale=0xb98a58,ash=0xa87a4c,copper=0xb4582c,linen=0xe9dcc0
const chamfer=k=>[[-k,-k*.7],[-k*.7,-k],[k*.7,-k],[k,-k*.7],[k,k*.7],[k*.7,k],[-k*.7,k],[-k,k*.7]]
const post=(b,x,y,z,h,k,c=oak)=>moulding(b,'oak',c,[[x,y,z],[x,y+h,z]],[1,0,0],chamfer(k),{up:[0,0,1]})
const rail=(b,p,q,k,h=k,c=oak)=>moulding(b,'oak',c,[p,q],[0,0,1],[[-k,-h],[k,-h],[k*1.1,-h*.7],[k*1.1,h*.7],[k,h],[-k,h],[-k*1.1,h*.7],[-k*1.1,-h*.7]],{up:Math.abs(q[1]-p[1])>.2?[1,0,0]:[0,1,0]})
// Boards laid edge to edge, a hair apart, the outer edge rubbed round.
function top(b,y,w,d,t=.05,c=pale,n=max(3,round(d/.2))){
 for(let i=0;i<n;i++){
  const z=(i+.5)/n*d-d/2,k=d/n/2-.0015
  moulding(b,'oak',i%3===1?b.style?.rim||ash:c,[[-w/2,y,z],[0,y+.001*sin(i*3),z],[w/2,y,z]],[0,0,1],[[-k,-t],[k,-t],[k,-t*.18],[k-.006,0],[-k+.006,0],[-k,-t*.18]])
 }
}
const turned=(b,x,y,z,h,r,c=oak)=>lathe(b,'oak',c,x,y,z,[[r*.8,0],[r*1.1,h*.02],[r*1.1,h*.06],[r*.7,h*.09],[r*.85,h*.14],[r*1.15,h*.3],[r*.95,h*.46],[r*.62,h*.6],[r*.7,h*.66],[r*1.05,h*.7],[r*.7,h*.735],[r*1.15,h*.78],[r*1.15,h]],14)
function frame(b,w,d,h,{leg=.045,low=.16,c=oak}={}){
 const x=w/2-leg-.03,z=d/2-leg-.03
 c=b.style?.wood||c
 for(const f of sides)for(const g of sides)b.box('oak',b.style?.rim||honey,f*x,h-.13,g*(z+leg),.034,.035,.024)
 for(const f of sides)for(const g of sides)post(b,f*x,0,g*z,h-.05,leg,c)
 for(const g of sides){rail(b,[-x,h-.12,g*z],[x,h-.12,g*z],leg*.62,.062,c);rail(b,[-x,low,g*z],[x,low,g*z],leg*.6,.034,c)}
 for(const f of sides){rail(b,[f*x,h-.12,-z],[f*x,h-.12,z],leg*.62,.062,c);rail(b,[f*x,low+.07,-z],[f*x,low+.07,z],leg*.6,.034,c)}
}
const goods=(b,...list)=>{for(const [n,x,y,z,a=0,s=1,tint=null,p=0,r=0]of list)if(has(n))b.put(n,x,y,z,a,s,tint,p,r)}
const flame=(b,x,y,z,w=.045,h=.09)=>{b.effect('wick',x,y,z,w,h)}
function candle(b,x,y,z,h,r=.02){
 lathe(b,'lime',0xf3e4bd,x,y,z,[[r,0],[r*.98,h*.8],[r*.86,h*.95],[r*.5,h],[.0001,h*.97]],12)
 for(let i=0;i<3;i++){const a=i*2.3+h*9;b.tube('lime',0xf0dfb4,[[x+r*cos(a),y+h*.94,z+r*sin(a)],[x+r*1.08*cos(a),y+h*(.7-.12*i),z+r*1.08*sin(a)]],t=>.004+.002*t,5)}
 b.tube('plain',0x1a1210,[[x,y+h*.96,z],[x+.002,y+h+.012,z]],.0022,4);flame(b,x,y+h+.006,z)
}
// Loose cloth over a box: soft at the edges, folded where it falls.
function cushion(b,x,y,z,w,h,d,c,{sag=.02,n=10,seed=1,tuft=0}={}){
 const at=(u,v,s)=>{
  const e=(1-abs(u)**5)*(1-abs(v)**5),puff=h/2*e**.45,dip=tuft?.012*cos(u*PI*tuft)*cos(v*PI*tuft):0
  return [x+u*w/2*(1-.02*(1-abs(v))),y+h/2+s*(puff-dip)-(s>0?sag*e*(.6+.4*sin(u*3+seed)):0),z+v*d/2]
 }
 for(const s of sides)for(let k=0;k<n;k++)band(b,'canvas',n,(i,e)=>{
  const u=i/n*2-1,v=(k+e)/n*2-1,p=at(u,v,s),q=at(min(1,u+.05),v,s),r=at(u,min(1,v+.05),s)
  const N=norm([-(q[1]-p[1])*s/(w*.025+1e-6)*s,s,-(r[1]-p[1])*s/(d*.025+1e-6)*s])
  return [p,abs(u)>.96||abs(v)>.96?norm([u*.8,s*.4,v*.8]):N,u*w*.3,v*d*.3,c,.8+.2*s]
 })
 b.cord(Array.from({length:41},(_,i)=>{const a=i/40*tau,k=.5/max(abs(cos(a)),abs(sin(a)));return [x+cos(a)*k*w*.985,y+h/2,z+sin(a)*k*d*.985]}),.0055,0xd8b46a,5)
}
function blanket(b,x,y,z,w,d,drop,c,trim,ruck=.012){
 const n=16,across=w+2*drop
 for(let k=0;k<n;k++)band(b,'canvas',24,(i,e)=>{
  const s=i/24*across-across/2,v=(k+e)/n,over=max(0,abs(s)-w/2),f=Math.sign(s),wave=ruck*sin(v*17+s*4)+ruck*.6*sin(v*41-s*9)
  const hang=over?.02*sin(v*23+f)*min(1,over*6):0,stripe=v>.05&&v<.09||v>.12&&v<.14||v>.86&&v<.95
  return [[x+(over?f*(w/2+.012+hang):s),y+(over?-over:0)+wave*(over?.2:1)+.012,z-d/2+v*d],over?[f,.15,0]:norm([-.3*cos(v*17+s*4)*ruck*20,1,-.5*cos(v*17+s*4)*ruck*20]),s*.3,v*d*.3,stripe?trim:c,(over?.72:1)*(.92+.08*sin(v*17+s*4))]
 })
}
function jugs(b,x,y,z,list){list.forEach(([dx,dz,s,t],i)=>goods(b,['jug',x+dx,y,z+dz,i*1.3,s,t]))}

const make={
 table(b){
  // A joiner's bench: a vice at one end, a plan pinned out, tools to hand.
  frame(b,1.42,.72,.8);top(b,.84,1.5,.8,.075,0xb58a5a)
  top(b.at(0,-.58,0),.8,1.22,.52,.03,ash,4)
  b.box('oak',walnut,0,.9,-.372,1.44,.025,.05)
  for(let i=0;i<8;i++){const x=-.6+i*.11;b.tube('oak',i%2?honey:0x8d5a35,[[x,.87,-.34],[x,1.0,-.34]],t=>.013+.004*sin(t*PI),8);b.tube('brass',worn,[[x,.84,-.34],[x,.76-.02*(i%3),-.34]],t=>.006,5)}
  b.at(0,.843,0,.09).face('print',0xffffff,[-.36,0,.24],[.2,.001,.24],[.2,.001,-.22],[-.36,0,-.22],1,[...on('pilot',0,1),...on('pilot',1,1),...on('pilot',1,0),...on('pilot',0,0)])
  goods(b,['plane',-.02,.842,.27,1.9,1],['hammer',.42,.86,.1,.6,1,null,PI/2],['saw',.46,.85,-.16,1.5,.9,null,PI/2],['candlestick',-.62,.84,.18,0,1.1],['scrolls',.55,.27,-.02,.3,.7],['crate',-.36,.245,0,.1,.38],['coil',.12,.25,.05,0,.5])
  flame(b,-.62,1.09,.18)
  // Leg vice with a wooden screw.
  moulding(b,'oak',walnut,[[-.5,.1,.41],[-.5,.85,.43]],[0,0,1],[[-.03,-.075],[.03,-.075],[.045,-.05],[.045,.05],[.03,.075],[-.03,.075]],{up:[1,0,0]})
  b.tube('oak',pale,[[-.5,.62,.36],[-.5,.62,.53]],.03,12);lathe(b.at(-.5,.62,.52,0),'oak',honey,0,-.045,0,[[.0001,0],[.045,.01],[.05,.045],[.045,.08],[.0001,.09]],14)
  b.tube('oak',ash,[[-.66,.6,.525],[-.34,.64,.525]],.012,8)
 },
 kiln(b){
  // A brick furnace, banded, with a throat of fire and bellows at its side.
  const r=[[.46,0],[.47,.04],[.455,.3],[.44,.62],[.4,.86],[.31,1.1],[.21,1.28],[.185,1.38],[.18,1.62]]
  for(let k=1;k<r.length;k++)band(b,'brick',28,(i,e)=>{const a=i/28*tau,[q,y]=r[k-1+e],w=.0;return [[q*sin(a)+w,y,q*cos(a)*.95],norm([sin(a),(r[k-1][0]-r[k][0])/(r[k][1]-r[k-1][1]),cos(a)]),a*.46,y,0xb8705a,.78+.22*min(1,y*2)]})
  lathe(b,'stone',lime,0,1.6,0,[[.2,0],[.235,.03],[.235,.08],[.2,.1],[.15,.1],[.13,.02],[.0001,.0]],20)
  for(const [y,q]of[[.12,.464],[.7,.432],[1.02,.352]])lathe(b,'brass',wrought,0,y,0,[[q,0],[q+.012,.006],[q+.012,.044],[q,.05]],28)
  // The mouth, arched in cut stone, its glow deep inside.
  const m=b.at(0,0,.4)
  m.box('stone',granite,0,.02,.02,.52,.12,.16)
  for(let i=0;i<9;i++){const a=PI*(i/9)+.02,c=PI*((i+1)/9)-.02,p=(t,R,z)=>[R*cos(t),.32+R*sin(t),z];const q=[p(a,.17,.1),p(a,.265,.1),p(c,.265,.1),p(c,.17,.1)];m.face('stone',i%2?lime:granite,...q);m.face('stone',granite,p(a,.265,.1),p(a,.265,-.04),p(c,.265,-.04),p(c,.265,.1),.8);m.face('stone',granite,p(c,.17,.1),p(c,.17,-.12),p(a,.17,-.12),p(a,.17,.1),.5)}
  for(const f of sides)m.box('stone',granite,f*.217,.14,.03,.095,.19,.14)
  m.box('plain',0x0a0605,0,.13,-.1,.36,.37,.02)
  for(let i=0;i<9;i++)lathe(m,'plain',i%2?0x2a1a14:0x3a2018,-.13+.033*i,.13+.012*(i%3),-.02+.02*(i%2),[[.03,0],[.035,.02],[.02,.05],[.0001,.055]],6)
  goods(m,['embers',0,.135,-.02,0,.5])
  m.fire(0,.17,-.01,.22,.26,{n:4,sparks:false,halo:1.5})
  // Crucible tongs and a ladle hung on the band, moulds on the hearth.
  for(const f of[.55,.8]){const x=.47*sin(f*2),z=.45*cos(f*2);b.tube('brass',worn,[[x,.76,z],[x*1.04,.5,z*1.04],[x*1.03,.24,z*1.03]],.008,6)}
  goods(b,['bucket',-.46,0,.32,1,.62])
  const w=b.at(.42,.3,-.1,-1.1)
  for(const f of sides){const n=12;band(w,'oak',n,(i,e)=>{const a=i/n*tau;return [[e*.17*cos(a)*(sin(a)>0?.75:1.25),f*(.05+.045*(1-sin(a))/2),e*.23*sin(a)],[0,f,0],e*cos(a)*.1,sin(a)*.1,f>0?0x8a5a36:walnut]})}
  for(let k=0;k<4;k++)band(w,'canvas',24,(i,e)=>{const a=i/24*tau,u=(k+e)/4,h=.05+.045*(1-sin(a))/2,g=1-.09*(k%2?1-e:e);return [[.17*cos(a)*g*(sin(a)>0?.75:1.25),h*(u*2-1),.23*sin(a)*g],norm([cos(a),0,sin(a)]),a*.1,u*.2,0x6b3f2a,.7+.3*u]})
  w.tube('brass',worn,[[0,-.01,.22],[0,0,.36]],t=>.03-.018*t,10)
 },
 gunsmith(b){
  frame(b,1.52,.72,.8,{leg:.06,c:walnut});top(b,.85,1.6,.8,.085,0x895538)
  for(const f of sides)post(b,f*.72,.84,-.33,.6,.04,walnut)
  for(const y of [1.12,1.39]){
   rail(b,[-.76,y,-.33],[.76,y,-.33],.026,.055,oak)
   for(const x of [-.49,.23])b.tube('brass',worn,[[x,y,-.32],[x,y,-.19],[x,y+.06,-.19]],.013,8)
   b.tube('oak',walnut,[[-.67,y+.034,-.245],[-.3,y+.112,-.245],[.43,y+.112,-.245]],t=>t<.26?.066:.027,12)
   b.tube('brass',0x4d5357,[[-.3,y+.15,-.245],[.68,y+.15,-.245]],.019,12)
   for(const x of [-.22,.32])b.tube('brass',worn,[[x,y+.132,-.245],[x+.025,y+.132,-.245]],.044,10)
  }
  goods(b,['vice',-.53,.86,.18,0,1],['hammer',.02,.89,.25,1.3,.92,null,PI/2],['anvil',.51,.67,.01,.2,.52])
  top(b.at(0,-.6,0),.8,1.3,.5,.03,walnut,4)
 },
 bench(b){
  frame(b,1.52,.72,.8,{leg:.055,c:walnut});top(b,.85,1.6,.8,.085,0x8f6340)
  // The rack behind: swords, an axe, a shield half finished.
  for(const f of sides)post(b,f*.72,.84,-.33,.66,.035,walnut)
  rail(b,[-.76,1.46,-.33],[.76,1.46,-.33],.03,.045,oak);rail(b,[-.72,1.02,-.34],[.72,1.02,-.34],.022,.04,oak)
  for(let i=0;i<6;i++)b.tube('oak',honey,[[-.6+i*.24,1.45,-.3],[-.6+i*.24,1.47,-.23]],.011,7)
  for(let i=0;i<4;i++)b.tube('oak',honey,[[-.5+(i%2)*.75,1.02+(i>>1)*.0+.2*(i>1),-.33],[-.5+(i%2)*.75,1.04+.2*(i>1),-.235]],.011,7)
  for(const x of[-.5,.25])post(b,x,1.02,-.345,.44,.018,oak)
  goods(b,['sword',-.7,1.055,-.26,0,.9,null,0,-PI/2],['sabre',.68,1.255,-.26,0,.92,null,0,PI/2],
   ['anvil',.44,.66,.04,.2,.5],['hammer',.08,.88,.16,1,1.05,null,PI/2],['dagger',-.42,.86,.2,.5,1,null,PI/2],['mace',-.1,.87,.27,1.7,.9,null,PI/2],['vice',-.62,.85,.24,0,.85])
  top(b.at(0,-.6,0),.8,1.3,.5,.03,walnut,4)
  for(let i=0;i<7;i++)b.box('brass',i%2?0x79828a:0x8d979e,-.42+.085*(i%4),.235+.05*(i>>2),(i%3)*.02-.02,.06,.045,.34)
  goods(b,['bucket',.42,.205,.02,0,.68])
  // A treadle stone on its own little trough.
  const g=b.at(.02,.87,-.06);
  for(const f of sides)band(g,'stone',26,(i,e)=>{const a=i/26*tau,r=e?.15:.02;return [[f*.028,.19+r*sin(a),r*cos(a)],[f,0,0],r*cos(a)*.3,r*sin(a)*.3,0xa59b88]})
  band(g,'stone',26,(i,e)=>{const a=i/26*tau;return [[e?.028:-.028,.19+.15*sin(a),.15*cos(a)],[0,sin(a),cos(a)],e*.02,a*.05,0xc0b6a2]})
  for(const f of sides)slab(g,'oak',walnut,[[f*.05-.01,0,.05],[f*.05+.01,0,.05],[f*.05+.01,.22,.02],[f*.05-.01,.22,.02]],.07)
  g.tube('brass',worn,[[-.08,.19,0],[.1,.19,0],[.11,.13,.02],[.17,.13,.02]],.01,7)
 },
 pot(b,f){
  b.box('stone',granite,0,-.01,0,1,.113,.78)
  b.box('stone',0x463428,0,.09,-.27,.87,.62,.16)
  for(const f of sides)b.box('stone',granite,f*.37,.103,0,.21,.61,.72)
  for(const z of [-.27,-.135,0,.135,.27])b.box('brass',wrought,0,.71,z,.96,.065,.066)
  for(const f of sides)b.beam('oak',walnut,[-.27,.131,.11+f*.11],[.29,.18,.11-f*.11],.084)
  goods(b,['embers',0,.113,.128,0,.63])
  b.fire(0,.16,.119,.42,.49,{n:4,sparks:false,halo:2.2})
  // The big copper, half full.
  lathe(b,'brass',copper,-.18,.77,-.02,[[.0001,0],[.17,.01],[.235,.06],[.255,.15],[.24,.24],[.215,.275],[.245,.3],[.25,.312],[.232,.312],[.205,.275]],28)
  lathe(b,'plain',0x9c5a22,-.18,1.02,-.02,[[.225,0],[.0001,.004]],24)
  for(let i=0;i<9;i++){const a=i*2.4,r=.06*sqrt(i);lathe(b,'plain',[0xc87a2c,0x8f3420,0xe0c27a,0x55702a][i%4],-.18+r*cos(a),1.012,-.02+r*sin(a),[[.034,0],[.03,.016],[.0001,.022]],7)}
  for(const f of sides)b.tube('brass',wrought,Array.from({length:9},(_,i)=>{const a=i/8*PI;return [-.18+f*(.245+.055*sin(a)),.99+.0*a,-.02+.06*cos(a)]}),.009,6)
  b.tube('oak',honey,[[-.12,1.0,.03],[.02,1.2,.12],[.08,1.33,.17]],t=>.012-.002*t,7)
  goods(b,['pan',.27,.775,.12,.5,.85],['pot',.29,.775,-.18,.3,.52],['spoon',.02,.78,.28,1,1])
  if(f?.fixed)b.effect('smoke',.18,2.96,-.22,.19,0)
  else b.effect('smoke',-.18,1.1,-.02,.16,0)
 },
 loom(b){
  for(const f of sides){
   post(b,f*.53,0,.0,1.62,.042,oak);rail(b,[f*.53,.05,-.28],[f*.53,.05,.28],.04,.045,walnut)
   b.tube('oak',oak,[[f*.53,.5,0],[f*.53,.09,.24]],.024,8);b.tube('oak',oak,[[f*.53,.5,0],[f*.53,.09,-.24]],.024,8)
   lathe(b,'oak',honey,f*.53,1.62,0,[[.045,0],[.03,.02],[.05,.05],[.035,.085],[.0001,.1]],12)
  }
  for(const [y,r,c]of[[1.48,.045,honey],[.42,.055,honey]]){b.tube('oak',c,[[-.58,y,0],[0,y,0],[.58,y,0]],r,14);for(const f of sides)for(let i=0;i<4;i++){const a=i*PI/2+.4;b.tube('oak',walnut,[[f*.59,y,0],[f*.59,y+.1*sin(a),.1*cos(a)]],.011,6)}}
  // The web grows upward from the breast beam; above it only warp.
  const n=8;for(let k=0;k<n;k++)band(b,'print',12,(i,e)=>{const u=i/12,v=(k+e)/n;return [[(u-.5)*.92,.42+v*.62,.055+.004*sin(u*40)],[0,.1,1],...on('kilim',u,.96-v*.5),0xffffff,.96]})
  band(b,'print',1,(i,e)=>[[(i-.5)*-.92,.42+e*.62,.05],[0,0,-1],...on('kilim',i,.96-e*.5),0xffffff,.6])
  for(let i=0;i<46;i++){const x=(i/45-.5)*.9;b.tube('plain',i%2?0xe9dfc6:0xd6c7a4,[[x,1.04,.052],[x,1.48,.045]],.0022,3)}
  rail(b,[-.56,1.13,.07],[.56,1.13,.07],.016,.035,pale);b.tube('oak',pale,[[-.5,1.28,.06],[.5,1.28,.06]],.012,7)
  for(let i=0;i<5;i++){const x=-.3+i*.15;b.tube('canvas',[0xa33a28,0xd19a3a,0x2f5c6b,0xe7dcc0,0x5d2f45][i],[[x,.2,.12],[x,.27,.12]],t=>.03*sin(PI*(.15+.7*t))+.012,9)}
  top(b.at(0,-.62,.1),.8,1,.26,.025,ash,2)
  b.tube('oak',honey,[[-.09,1.06,.09],[0,1.063,.1],[.09,1.06,.09]],t=>.006+.018*sin(PI*t),8)
 },
 tanner(b){
  // A hide laced into a square of poles, a beam to scrape it on, and the tub it
  // has just come out of.
  const Z=-.3
  for(const f of sides){post(b,f*.68,0,Z,1.66,.036,oak);rail(b,[f*.68,.04,-.38],[f*.68,.04,.1],.034,.04,walnut);b.tube('oak',oak,[[f*.68,.62,Z+.03],[f*.68,.08,.05]],.02,8)}
  for(const y of [.2,1.6])b.tube('oak',honey,[[-.74,y,Z+.045],[0,y+.006,Z+.05],[.74,y,Z+.045]],.03,10)
  const n=36,edge=i=>{const a=i/n*tau,k=1+.07*cos(4*a+.6)+.05*sin(3*a+1)+.03*sin(9*a),leg=.12*max(0,cos(4*(a-PI/4)))**3;return [.5*sin(a)*(k+leg),.9+.55*cos(a)*(k+leg)]}
  const ring=(z,way,c)=>{for(let q=0;q<4;q++)band(b,'canvas',n,(i,e)=>{const [x,y]=edge(way>0?i%n:n-i%n),t=(q+e)/4,X=x*t,Y=.9+(y-.9)*t,back=.5-abs(x*t);return [[X,Y,z+.018*(1-t*t)*way],norm([X*.12*way,(Y-.9)*.1*way,way]),X*1.3,Y*1.3,c,(.86+.14*sin(X*13+Y*7)*(1-t))*(t>.93?.72:1)*(back<.03?.9:1)]})}
  ring(Z+.05,1,0xb98a5a);ring(Z+.044,-1,0x7d5334)
  // Sinew over the poles, from every point of the edge that will bear it.
  for(let i=0;i<n;i+=1.5){const j=round(i)%n,[x,y]=edge(j),dx=x,dy=y-.9,t=min(abs(.655/(dx||.001)),abs((dy>0?.69:.69)/(dy||.001)));b.tube('plain',0xd8c7a0,[[x*.97,.9+dy*.97,Z+.055],[dx*t,.9+dy*t,Z+.06]],.0035,4)}
  // The beam: half a log on two legs, worn pale along the top.
  const from=[-.42,.8,.02],to=[.2,.34,.3],m=t=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t,from[2]+(to[2]-from[2])*t]
  moulding(b,'oak',pale,[from,m(.5),to],[.3,.75,.2],[[-.1,-.02],[-.09,.03],[-.05,.062],[0,.072],[.05,.062],[.09,.03],[.1,-.02],[0,-.035]],{up:[0,0,1]})
  for(const f of sides)b.tube('oak',oak,[[-.36,.74,.04+f*.04],[-.44,0,.03+f*.17]],.021,8)
  b.tube('brass',worn,[[-.27,.735,-.08],[-.2,.75,.1],[-.2,.7,.27]],t=>.004+.009*sin(PI*t),7);for(const q of [[-.28,.735,-.12],[-.205,.695,.31]])b.tube('oak',walnut,[[q[0]-.004,q[1],q[2]-.04],[q[0]+.004,q[1],q[2]+.04]],.013,8)
  goods(b,['tub',.44,0,.13,.4,.86],['bucket',-.62,0,.2,1.2,.6])
  lathe(b,'plain',0x3a2113,.44,.25,.13,[[.205,0],[.0001,.002]],20)
  // Finished sides, rolled, and tied with their own laces.
  for(const [x,y,z,c] of [[-.16,.055,.0,0x7a4b2c],[-.02,.055,.02,0x5e3820],[-.09,.15,.01,0x93623a]]){b.tube('canvas',c,[[x-.02,y,z-.17],[x,y+.002,z],[x+.02,y,z+.17]],.05,12);for(const f of sides)b.tube('plain',0xd8c7a0,[[x+f*.01,y,z+f*.09-.006],[x+f*.01,y,z+f*.09+.006]],.053,12)}
 },
 still(b){
  frame(b,1.24,.62,.8);top(b,.84,1.3,.7,.055,0xa97f52);top(b.at(0,-.6,0),.8,1.06,.46,.03,ash,3)
  // A copper pot over a brazier, its swan neck, and the worm in its tub.
  const x=-.3
  lathe(b,b.style?.hearth||'brick',0xb0705a,x,.84,0,[[.2,0],[.2,.13],[.17,.15]],20);b.fire(x,.9,.17,.09,.08,{n:3,sparks:false})
  b.box('plain',0x0c0705,x,.86,.196,.12,.09,.012)
  lathe(b,'brass',copper,x,.98,0,[[.0001,0],[.16,.01],[.215,.07],[.22,.14],[.18,.22],[.11,.27],[.085,.3],[.13,.34],[.15,.4],[.12,.47],[.06,.52],[.042,.55]],28)
  for(const [y,r]of[[1.13,.221],[1.275,.09]])lathe(b,'brass',brass,x,y,0,[[r,0],[r+.01,.008],[r+.01,.02],[r,.028]],24)
  b.tube('brass',copper,Array.from({length:15},(_,i)=>{const t=i/14;return [x+t*.66,1.52+.1*sin(PI*min(1,t*1.25))-.32*max(0,t-.35)**1.4*2,0]}),t=>.04-.024*t,12)
  goods(b,['keg',.42,.84,-.02,0,.62],['tub',.42,.84,-.02,0,.6])
  for(let i=0;i<4;i++)b.tube('brass',copper,Array.from({length:17},(_,k)=>{const a=k/16*tau;return [.42+.115*cos(a),1.09+.012*i+k*.0007,-.02+.115*sin(a)]}),.009,6)
  jugs(b,0,.84,0,[[.06,.2,.9,0x4a7a5a],[-.02,-.22,1,0xa8642c],[.13,-.2,.8,0x3c5d86],[.6,.24,.75,0xb23c2c],[.16,.24,.6,0xd9b45a]])
  goods(b,['scrolls',.32,.27,0,.1,.75],['jar',-.36,.245,.02,0,.8],['jar',-.12,.245,-.05,2,.62,0xc89a6a],['bowl',-.58,.84,.22,0,.7])
 },
 desk(b){
  // Pedestals of drawers, a sloped writing board, and the day's papers.
  for(const f of sides){const m=b.at(f*.47,0,0);m.box('oak',walnut,0,.06,0,.4,.68,.58);m.box('oak',dark,0,0,0,.36,.06,.52);for(let i=0;i<3;i++){fielded(m,0x8a5a36,-.18,.18,.09+i*.215,.285+i*.215,.292,.035);lathe(m.at(0,.19+i*.215,.318,0),'brass',brass,0,-.012,0,[[.0001,0],[.014,.004],[.016,.012],[.01,.022],[.0001,.024]],10)}for(const s of sides)fielded(b.at(f*.67,0,0,f*PI/2),0x7a4e30,-.26,.26,.1,.7,.002,.05)}
  rail(b,[-.62,.71,-.24],[.62,.71,-.24],.03,.05,walnut);top(b,.8,1.4,.7,.045,0x8a5c38,4)
  // Gallery at the back.
  b.box('oak',walnut,0,.8,-.325,1.38,.16,.03);for(let i=0;i<=6;i++)b.box('oak',walnut,-.67+i*1.34/6,.8,-.25,.02,.15,.15);b.box('oak',oak,0,.95,-.25,1.38,.02,.19)
  const s=b.at(0,.802,.06)
  slab(s,'oak',ash,[[-.27,.03,.2],[.27,.03,.2],[.27,.15,-.13],[-.27,.15,-.13]],.02)
  for(const f of sides)s.face('oak',walnut,...(f>0?[[.27,0,.2],[.27,0,-.13],[.27,.14,-.13],[.27,.02,.2]]:[[-.27,0,-.13],[-.27,0,.2],[-.27,.02,.2],[-.27,.14,-.13]]))
  s.face('print',0xffffff,[-.19,.038,.18],[.17,.038,.18],[.19,.144,-.11],[-.17,.144,-.11],1,[...on('chart',0,1),...on('chart',1,1),...on('chart',1,0),...on('chart',0,0)])
  goods(b,['scrolls',-.38,.972,-.25,0,.72],['scrolls',.05,.972,-.25,0,.6,0xc9a08a],['jug',.44,.8,.1,0,.62,0x27324c],['candlestick',.56,.8,-.05,0,1.05],['goblet',-.52,.8,.12,0,.8])
  flame(b,.56,1.04,-.05)
  // Quill in the ink, and rolls in the pigeon holes.
  for(const f of sides)band(b,'plain',9,(i,e)=>{const t=i/9,w=(e?1:-1)*f*.018*sin(PI*min(1,t*.95+.05))*(t<.25?.1:1);return [[.44+.05*t*t+w,.93+.26*t,.1-.08*t],[0,.2,f],0,0,0xf0e8d8,.75+.25*t]})
  for(let i=0;i<8;i++){const x=-.56+.16*i;if(i%3!==2)b.tube('lime',0xe9dab4,[[x,.825+.02*(i%2),-.31],[x+.01,.83+.02*(i%2),-.15]],.02,9)}
 },
 stool(b){goods(b,['stool',0,0,0,.4,[1.1,1.12,1.1]])},
 seat(b){
  // A ladder-back with a seat of twisted rush.
  for(const f of sides){turned(b,f*.23,0,.21,.47,.024,ash);b.tube('oak',ash,[[f*.22,0,-.2],[f*.22,.45,-.21],[f*.215,.8,-.235],[f*.21,1.05,-.275]],.019,10);lathe(b,'oak',honey,f*.21,1.04,-.275,[[.02,0],[.014,.012],[.024,.03],[.016,.05],[.0001,.058]],10)}
  for(const y of[.62,.77,.92])for(const g of sides)band(b,'oak',10,(i,e)=>{const u=i/10*2-1,z=-.225-.09*max(0,y-.7)-.022*(1-u*u);return [[u*.21,y+(e?.045+.016*(1-u*u):-.03),z+g*.007],[0,0,g],u*.15,e*.05,oak,g>0?1:.7]})
  for(const [y,f]of[[.17,1],[.28,1],[.14,0]]){for(const s of sides)f?b.tube('oak',ash,[[s*.225,y,-.2],[s*.23,y,.21]],.0105,8):b.tube('oak',ash,[[-.22,y+.06*s,s*.2],[.22,y+.06*s,s*.205]],.0105,8)}
  for(let k=0;k<4;k++){const c=b.at(0,.445,0,k*PI/2),w=k%2?.2:.225,d=k%2?.225:.2;for(let i=0;i<9;i++){const u=(i+.5)/9,z=d*u,x=w*u;c.tube('hemp',i%2?0xd9bd7c:0xc8a860,[[-x,.008*sin(u*PI),z],[0,-.012*(1-u),z],[x,.008*sin(u*PI),z]],.0125,6)}}
  for(const g of sides){b.tube('hemp',0xc8a860,[[-.235,.44,g*.21],[.235,.44,g*.21]],.021,8);b.tube('hemp',0xc8a860,[[g*.23,.44,-.21],[g*.23,.44,.21]],.021,8)}
 },
 supper(b){
  // A trestle board laid for a harvest supper.
  for(const f of sides)trestle(b,f*.58,.8,.75,b.style||fittings('human'))
  rail(b,[-.66,.36,0],[.66,.36,0],.028,.05,oak);top(b,.8,1.7,.8,.05,0xb0835a,4)
  for(let k=0;k<12;k++)band(b,'canvas',12,(i,e)=>{const s=(k+e)/12*2.02-1.01,over=max(0,abs(s)-.852),f=Math.sign(s),u=i/12-.5;return [[over?f*(.858+.006*sin(u*22)):s,over?.803-over:.803,-u*.34],over?[f,0,0]:[0,1,0],s*.3,u*.1,abs(u)>.4&&abs(u)<.46?0x9c3527:linen,over?.75:1]})
  goods(b,['loaf',-.12,.805,.03,.5,.95],['board',-.12,.8,.03,0,.7],['cheese',.2,.806,-.06,1,.85],['pitcher',.02,.804,-.24,2,.9],['platter',.42,.803,.12,0,.72],['ham',.42,.82,.12,.6,.62],['plates',-.56,.802,.24,0,.62],['goblet',-.4,.802,.27,0,.8],['goblet',.62,.802,-.23,0,.8],['bowl',.56,.802,-.02,0,.7],['apple',-.33,.803,-.2,0,1],['pear',-.42,.803,-.25,2,1],['apple',-.38,.803,-.13,3,.95],['candlestick',-.6,.802,-.12,0,1],['mug',.7,.802,.2,1,1])
  flame(b,-.6,1.03,-.12)
 },
 settee(b){
  const [w,,d]=has('bench')?size('bench'):[1.17,.89,.5]
  goods(b,['bench',0,0,0,0,[1.58/w,.94,.68/d],0xb98d6a])
  cushion(b,0,.42,.03,1.38,.13,.48,0x2f5b78,{n:14,seed:2})
  for(const f of sides){const m=b.at(f*.47,.545,-.13);const n=10;for(const s of sides)for(let k=0;k<n;k++)band(m,'canvas',n,(i,e)=>{const u=i/n*2-1,v=(k+e)/n*2-1,q=(1-abs(u)**4)*(1-abs(v)**4),p=.085*q**.5;return [[u*.19,.19+v*.19-.02*(1-v*v)*0+.0,s*p+.09*(-v)*.6],norm([u*.5,v*.5,s]),u*.2,v*.2,f>0?0xd8c08a:0xa84a34,s>0?1:.7]})}
 },
 throne(b){
  const [w,h,d]=has('chair')?size('chair'):[.7,2.27,.66]
  goods(b,['chair',0,0,-.06,0,[.88/w,1.78/h,.74/d],0xd8a978])
  cushion(b,0,.44,.03,.62,.13,.52,0x8d1f24,{n:12,seed:1})
  // A panel of crimson on the back, its nails gilt.
  for(let k=0;k<8;k++)band(b,'canvas',8,(i,e)=>{const u=i/8*2-1,v=(k+e)/8;return [[u*.23,.62+v*.62,-.235+.035*(1-u*u)*sin(PI*v)**.5],norm([u*.5,(v-.5)*-.3,1]),u*.2,v*.2,0x8d1f24,.8+.2*(1-u*u)]})
  for(let i=0;i<9;i++)for(const f of sides)lathe(b.at(f*.235,.63+i*.075,-.222,0),'brass',gilt,0,-.01,0,[[.0001,0],[.011,.004],[.011,.012],[.0001,.018]],8)
  for(let i=0;i<7;i++)for(const y of[.62,1.24])lathe(b.at(-.225+i*.075,y,-.222,0),'brass',gilt,0,-.01,0,[[.0001,0],[.011,.004],[.011,.012],[.0001,.018]],8)
  for(const f of sides)lathe(b,'brass',gilt,f*.33,1.73,-.33,[[.03,0],[.045,.02],[.03,.04],[.05,.075],[.04,.11],[.0001,.14]],12)
 },
 cot(b){
  for(const f of sides)for(const g of sides)turned(b,f*.44,0,g*.93,g<0?.82:.56,.034,oak)
  for(const f of sides)rail(b,[f*.44,.3,-.93],[f*.44,.3,.93],.025,.07,oak)
  for(const [z,h]of[[-.93,.66],[.93,.42]]){rail(b,[-.44,h,z],[.44,h,z],.022,.05,oak);rail(b,[-.44,.3,z],[.44,.3,z],.022,.07,oak);if(z<0)for(let i=0;i<5;i++)turned(b,-.3+i*.15,.36,z,.28,.013,ash)}
  cushion(b,0,.29,0,.84,.18,1.82,0xc7ae7c,{n:14,sag:.01})
  blanket(b,0,.475,.22,.86,1.36,.2,0x8c3327,0xe2c98f);cushion(b,0,.44,-.68,.62,.13,.34,linen,{n:10,sag:.03})
  b.tube('canvas',0x6f7d6a,[[-.4,.53,.83],[0,.55,.83],[.4,.53,.83]],t=>.065,10)
 },
 bed(b){
  const [w,h,d]=has('bed')?size('bed'):[1.49,1.53,2.04]
  goods(b,['bed',0,0,0,0,[1.42/w,1.34,2/d]])
  blanket(b,0,.61,.12,1.08,1.35,.06,0x28456b,0xd9b25c,.014);cushion(b,-.27,.6,-.68,.48,.15,.32,linen,{n:10,seed:3});cushion(b,.27,.6,-.68,.48,.15,.32,linen,{n:10,seed:5})
  // A linen tester slung between the four posts, its valance scalloped.
  const X=.67,Z=.96,Y=2.06
  for(const g of sides)b.tube('oak',walnut,[[-X,Y,g*Z],[X,Y,g*Z]],.022,8);for(const f of sides)b.tube('oak',walnut,[[f*X,Y,-Z],[f*X,Y,Z]],.022,8)
  for(let k=0;k<12;k++)for(const s of sides)band(b,'canvas',10,(i,e)=>{const u=i/10*2-1,v=(k+e)/12*2-1,y=Y-.1*(1-u*u)*(1-v*v)-.02*sin(v*9)**2*(1-u*u);return [[u*X,y+s*.003,v*Z],norm([-.25*u,s,-.2*v]),u*.3,v*.4,0xddceb0,s>0?1:.78]})
  for(const [ax,fix]of[[0,Z],[0,-Z],[1,X],[1,-X]]){const L=ax?Z:X,n=28;for(const s of sides)band(b,'canvas',n,(i,e)=>{const u=i/n*2-1,dip=.13+.035*abs(sin(u*PI*4)),q=fix+Math.sign(fix)*(.01+.012*sin(u*30)*(1-e))+s*.002,y=e?Y+.02:Y-dip;return [ax?[q,y,u*L]:[u*L,y,q],ax?[s,0,0]:[0,0,s],u*.4,e*.1,0x28456b,(e?1:.8)*(s*Math.sign(fix)>0?1:.6)]})
   b.cord(Array.from({length:n*2+1},(_,i)=>{const u=i/n-1,y=Y-.13-.035*abs(sin(u*PI*4)),q=fix+Math.sign(fix)*.012;return ax?[q,y,u*L]:[u*L,y,q]}),.006,0xe0b75c,5)}
  for(const f of sides){const x=f*(X-.02);for(let q=0;q<5;q++){const z=-Z+.06+q*.05;b.tube('canvas',0x34557f,[[x,Y-.05,z+q*.02],[x-f*.012,1.35,z],[x,.95,z-.02*q],[x-f*.006,.5,z+q*.012]],t=>.03*(1+.25*sin(q*2))*(1-.42*Math.exp(-(((t-.62)/.1)**2))),8,()=>.62+.38*(q%2))}b.cord(Array.from({length:12},(_,i)=>{const a=i/11*tau;return [x+.05*cos(a),.98,-Z+.12+.12*sin(a)]}),.012,0xe0b75c)}
 },
 bath(b){
  const n=30,A=.82,B=.42,p=(a,k,y)=>[A*k*cos(a),y,B*k*sin(a)]
  for(let i=0;i<n;i++){
   const a=i/n*tau+.004,c=(i+1)/n*tau-.004,col=[0xa8693f,0xb67a4c,0x95593a][i%3]
   const N=k=>norm([cos(k)/A,0,sin(k)/B])
   band(b,'oak',1,(j,e)=>[p(j?c:a,e?1:.94,e?.68:0),N(j?c:a),e*.45,i*.13+j*.12,col,.7+.3*e])
   band(b,'oak',1,(j,e)=>[p(j?c:a,e?.93:.88,e?.68:.06),N(j?c:a).map(v=>-v),e*.45,i*.13+j*.12,col,.45+.4*e])
   band(b,'oak',1,(j,e)=>[p(j?c:a,e?.93:1,.68),[0,1,0],e*.05,i*.13+j*.12,col])
  }
  for(const [y,k]of[[.1,.952],[.34,.972],[.58,.992]])band(b,'brass',40,(i,e)=>{const a=i/40*tau;return [p(a,k+.012,y+e*.045),norm([cos(a)/A,0,sin(a)/B]),0,0,wrought]})
  band(b,'spring',32,(i,e)=>{const a=i/32*tau;return [e?[0,.56,0]:p(a,.915,.56),[0,1,0],0,0,0x3f7f7c,.9]})
  // A towel over the side, a dipper, and sprigs of juniper on the water.
  for(let k=0;k<10;k++)band(b,'canvas',8,(i,e)=>{const s=(k+e)/10*.62-.31,u=i/8-.5,x=.28+u*.34,edge=B*sqrt(1-(x/A)**2),y=s<-.03?.69+(s+.03):s>.03?.69-(s-.03):.695;return [[x,y,s<0?edge*.9-.004-.01*sin(u*20)*(s<-.05):edge*1.0+.016+.012*sin(u*17+k*.2)],s>0?[0,.2,1]:[0,.5,-1],u*.2,s*.4,k===1||k===8?0x3f6d74:linen,.85]})
  goods(b,['jug',-.62,0,.45,1,.95],['bucket',.68,0,-.36,1,.6]);for(let i=0;i<5;i++)plant(b,14,-.3+.14*i,.555,-.08+.1*sin(i*3),.03,.12,i)
  b.effect('smoke',0,.6,0,.18,0)
 },
 chest(b){const [w,h,d]=size('chest');goods(b,['chest',0,0,0,0,[.98/w,1.0,.56/d]])},
 cabinet(b){
  // A painted dresser: doors below, crockery on the shelves above.
  const c=0x47685f,rim=0x5d8175
  b.box('oak',c,0,.06,0,1.06,.74,.44);b.box('oak',dark,0,0,-.01,.98,.07,.38)
  for(const f of sides){fielded(b,rim,f*.265-.235,f*.265+.235,.12,.74,.222,.06);lathe(b.at(f*.06,.44,.25,0),'brass',brass,0,-.012,0,[[.0001,0],[.014,.004],[.016,.014],[.0001,.026]],10);fielded(b.at(f*.53,0,0,f*PI/2),rim,-.18,.18,.12,.74,.002,.05)}
  moulding(b,'oak',pale,[[-.55,.82,.0],[.55,.82,.0]],[0,0,1],[[-.23,-.022],[.235,-.022],[.25,0],[.235,.022],[-.23,.022]])
  for(let i=0;i<7;i++)b.panel('oak',i%2?c:0x3f5d55,-.46+i*.153,.84,-.215,.15,.94)
  for(const f of sides)b.box('oak',c,f*.51,.84,-.1,.045,.94,.26)
  for(const y of[1.14,1.46])moulding(b,'oak',rim,[[-.49,y,-.09],[.49,y,-.09]],[0,0,1],[[-.13,-.015],[.11,-.015],[.12,0],[.11,.015],[-.13,.015]])
  moulding(b,'oak',rim,[[-.54,1.8,-.09],[.54,1.8,-.09]],[0,0,1],[[-.13,-.05],[.13,-.05],[.15,-.02],[.15,0],[.19,.04],[.19,.06],[-.13,.06]])
  const plate=(x,y,z,r,t)=>{const m=b.at(x,y+r*.96,z);for(const [q,s,k]of[[0,.62,0xe9e2cf],[.62,1,t]])band(m,'lime',22,(i,e)=>{const a=i/22*tau,R=(e?s:q)*r,dz=(e?s:q)>.6?.02*((e?s:q)-.6)/.4:0;return [[R*cos(a),R*sin(a),dz-R*sin(a)*.12+.02],norm([-cos(a)*.2*(k===t),-sin(a)*.2*(k===t)+.12,1]),0,0,k]});band(m,'lime',22,(i,e)=>{const a=i/22*tau;return [[r*(e?1:.97)*cos(a),r*sin(a),(e?.02:.012)-r*sin(a)*.12+.02],[cos(a),sin(a),0],0,0,t,.8]})}
  for(let i=0;i<4;i++)plate(-.36+i*.24,1.475,-.17,.115,i%2?0x3a6480:0xa8472f)
  for(let i=0;i<3;i++)plate(-.32+i*.21,1.155,-.17,.1,i%2?0xc99a45:0x3a6480)
  goods(b,['goblet',.32,1.155,-.08,0,.85],['goblet',.42,1.155,-.12,1,.85],['mug',.36,1.155,-.0,2,.9],['pitcher',-.36,.842,-.02,2.4,.95],['jug',-.1,.842,-.06,.6,.8],['vase',.4,.842,-.08,0,.8],['bowl',.14,.842,-.02,0,.85],['mug',-.36,1.475,-.03,1,.9],['mug',.0,1.475,-.03,2,.9],['jar',.33,1.475,-.02,0,.62])
 },
 books(b){
  for(const f of sides)b.box('oak',walnut,f*.601,0,0,.078,1.97,.449)
  for(let j=0;j<=5;j++){
   const y=.09+.378*j
   b.box('oak',oak,0,y-.068,0,1.28,.068,.45)
   if(j<5)goods(b,['scrolls',-.269,y,0,j*.041,.82],['ledger',.228,y,0,.16,.68,null,0,-PI/2])
  }
  goods(b,['candlestick',-.36,1.98,0,0,1],['bust',.3,1.96,0,-.2,.55])
 },
 chart(b){
  for(const f of sides){
   trestle(b,f*.56,.84,.79,b.style||fittings('human'))
   lathe(b,'brass',brass,f*.67,.84,.33,[[.06,0],[.06,.03],[.024,.04],[.031,.09]],12)
  }
  rail(b,[-.64,.3,0],[.64,.3,0],.03,.04,walnut)
  top(b,.84,1.7,.94,.06,honey)
  b.face('print',0xffffff,[-.62,.846,.38],[.62,.846,.38],[.62,.846,-.38],[-.62,.846,-.38],1,[...on('chart',0,1),...on('chart',1,1),...on('chart',1,0),...on('chart',0,0)])
  for(const f of sides)b.tube('canvas',linen,[[f*.61,.878,-.39],[f*.61,.878,.39]],.038,10)
  b.tube('brass',gilt,[[-.45,.853,.28],[.19,.853,-.2]],.013,8)
  goods(b,['ink',.71,.84,-.23],['book',-.72,.84,.08,1.5,.58])
 },
 horn(b){
  for(const f of sides)post(b,f*.31,0,0,.7,.04,walnut)
  top(b,.72,.82,.48,.06,oak)
  b.tube('brass',gilt,[[-.24,.89,0],[.19,.86,0],[.24,.79,0],[-.3,.78,0],[-.32,.96,0],[.05,1,0],[.24,1,0],[.33,1,0]],u=>.021+.134*u**11,16)
  for(const x of [-.21,.16])b.box('brass',brass,x,.84,0,.031,.25,.046)
 },
 rack(b,fitting){

  // Blades stand point-down in a stand of oak, hilts to the hand.
  for(const f of sides){post(b,f*.5,0,-.05,1.6,.04,walnut);rail(b,[f*.5,.045,-.24],[f*.5,.045,.24],.045,.045,walnut);lathe(b,'oak',honey,f*.5,1.6,-.05,[[.045,0],[.03,.02],[.052,.055],[.03,.09],[.0001,.1]],12)}
  rail(b,[-.5,.14,.02],[.5,.14,.02],.09,.035,oak);rail(b,[-.5,1.02,.0],[.5,1.02,.0],.04,.045,oak);rail(b,[-.5,1.5,-.05],[.5,1.5,-.05],.03,.05,oak)
  for(let i=0;i<5;i++)for(const g of sides)b.tube('oak',honey,[[-.4+i*.2+g*.035,1.02,.03],[-.4+i*.2+g*.035,1.03,.115]],.009,6)
  if(fitting?.goods){
   for(const [i,key] of Object.keys(fitting.rack||{}).entries()){
    const n=has(key)?key:/axe/.test(key)?'axe':/maul|hammer/.test(key)?'warhammer':'sword'
    if(has(n))b.put(n,(i-2)*.2,.18,.08,0,Math.min(1,1.4/size(n)[1]))
   }
   return
  }
  goods(b,['sword',-.4,1.5,.075,0,.9,null,PI],['sword',-.2,1.5,.075,0,.9,null,PI],['sabre',0,1.42,.075,0,.9,null,PI],['axe',.2,.17,.075,PI/2,.98],['warhammer',.4,.17,.075,PI/2,.95],['shield',0,1.0,-.12,0,.62,0x3d5d7c])
 },
 lamp(b){
  lathe(b,'brass',wrought,0,0,0,[[.17,0],[.17,.02],[.12,.035],[.05,.06],[.03,.1],[.022,.14]],20);for(let i=0;i<3;i++){const a=i*tau/3;b.tube('brass',wrought,[[.03*cos(a),.12,.03*sin(a)],[.11*cos(a),.08,.11*sin(a)],[.17*cos(a),.012,.17*sin(a)]],.011,7)}
  b.tube('brass',wrought,[[0,.1,0],[0,.8,0],[0,1.28,0],[.02,1.4,0],[.09,1.44,0],[.14,1.39,0]].map(([x,y,z])=>[x-.02,y,z]),.0115,9)
  for(const y of[.32,.7,1.06])lathe(b,'brass',brass,-.02,y,0,[[.012,0],[.024,.012],[.012,.024]],12)
  const style=b.style||fittings('human')
  style.candle(b,.12,1.395,0,3,.82)
 },
 candles(b){
  lathe(b,'brass',wrought,0,0,0,[[.2,0],[.2,.02],[.13,.035],[.05,.07],[.03,.12]],20)
  b.tube('oak',walnut,[[0,.1,0],[0,.8,0]],.021,10);for(const y of[.2,.46,.74])lathe(b,'brass',brass,0,y,0,[[.022,0],[.036,.014],[.036,.026],[.022,.04]],14)
  lathe(b,'brass',brass,0,.8,0,[[.02,0],[.05,.02],[.21,.05],[.225,.075],[.21,.07],[.05,.045],[.0001,.045]],26)
  for(let i=0;i<7;i++){const a=i*tau/6+.27,r=i<6?.155:0;lathe(b,'brass',brass,r*cos(a),.845,r*sin(a),[[.014,0],[.026,.012],[.028,.024],[.02,.02],[.0001,.018]],10);candle(b,r*cos(a),.862,r*sin(a),i<6?.1+.03*((i*5)%4):.26,.0165)}
  b.effect('halo',0,1.05,0,2.6)
 },
 brazen(b){
  const [w,h,d]=has('brazier')?size('brazier'):[.7,1.09,.74]
  goods(b,['brazier',0,0,0,.3,[.66/w,.84/h,.66/d]]);b.fire(0,.68,0,.34,.36,{n:6,halo:4.2})
 },
 pine(b){
  goods(b,['planter',0,0,0,0,1.55]);lathe(b,'plain',0x2a1d14,0,.3,0,[[.19,0],[.0001,.012]],16)
  b.tube('bark',0x8a7362,[[0,.28,0],[.01,.7,0],[0,1.24,0]],t=>.02*(1-.85*t),8)
  // Whorls of fir boughs, longest at the foot.
  let n=0;for(let k=0;k<9;k++){const y=.4+k*.098,l=.3*(1-k/9.6)+.04;for(let i=0;i<7;i++){const a=i*tau/7+k*.62,up=.06+.035*k,from=[0,y,0],to=[cos(a)*l,y-.055+up*.8,sin(a)*l],w=l*.72,s=[-sin(a)*w,.0,cos(a)*w];n++
   let last;for(let j=0;j<=2;j++){const t=j/2,q=[-1,1].map(e=>{const p=[0,1,2].map(m=>from[m]+(to[m]-from[m])*t+s[m]*.5*e);p[1]+=.05*t*(1-t);return b.vertex('bough',0xffffff,p,norm([p[0]*1.6,.55+p[1]-y,p[2]*1.6]),...bough(n%2?3:7,.5+.5*e,t),.6+.5*t)});if(last)b.link('bough',last[0],last[1],q[1],last[0],q[1],q[0]);last=q}}}
 },
 bloom(b){
  goods(b,['jar',0,0,0,0,[1.7,1.35,1.7],0x7d93a8]);lathe(b,'plain',0x231a12,0,.36,0,[[.12,0],[.0001,.01]],14)
  const kinds=[9,3,4,0,2,5,10];for(let i=0;i<16;i++){const a=i*2.4,r=.035*sqrt(i);plant(b,kinds[i%7],r*cos(a),.36,r*sin(a),.62-.022*i+.05*sin(i*3),.3,a,{lean:.05+.35*r,shade:.9,cross:i%2===0})}
 },
 banner(b){
  lathe(b,'oak',walnut,0,0,0,[[.24,0],[.24,.03],[.19,.045],[.17,.08],[.06,.1],[.035,.16]],20)
  b.tube('oak',oak,[[0,.1,0],[0,1.1,0],[0,2.02,0]],.021,10);lathe(b,'brass',gilt,0,2.0,0,[[.022,0],[.045,.02],[.02,.04],[.05,.08],[.045,.11],[.012,.16],[.0001,.2]],14)
  b.tube('oak',honey,[[-.42,1.9,.04],[.42,1.9,.04]],.017,9);for(const f of sides)lathe(b,'brass',gilt,f*.43,1.875,.04,[[.0001,0],[.03,.012],[.034,.026],[.0001,.05]],10)
  const w=.74,h=1.42,n=20,fold=(u,v)=>.022*v*sin(u*13+1)+.012*sin(u*7+v*3)
  for(const s of sides)for(let k=0;k<n;k++)band(b,'canvas',22,(i,e)=>{
   const u=i/22-.5,v=(k+e)/n,end=1.88-h*v-(v>.8?(v-.8)/.2*.16*(1-abs(u)*2)*1:0),edge=abs(u)>.44&&abs(u)<.475||v>.93||v<.03
   const dz=.022*v*13*cos(u*13+1)/w
   return [[u*w,end,.07+fold(u,v)+s*.002],norm([-dz*.5*s,0,s]),u*w*.4,v*h*.4,edge?0xd9a845:0x234a66,(s>0?1:.62)*(.86+.14*sin(u*13+1.6))]
  })
  // The guilds' star, eight points in gold leaf.
  const m=b.at(0,1.27,.0);for(let i=0;i<8;i++){const a=i*PI/4+PI/2,l=i%2?.15:.235,q=.055,A=[l*cos(a),l*sin(a)],B=[q*cos(a+PI/8),q*sin(a+PI/8)],C=[q*cos(a-PI/8),q*sin(a-PI/8)],z=p=>[...p,.079+fold(p[0]/w,.43)];m.face('brass',gilt,z([0,0]),z(C),z(A));m.face('brass',0xc48a2a,z([0,0]),z(A),z(B))}
  const c=b.at(0,1.27,0);for(let k=0;k<1;k++)band(c,'brass',30,(i,e)=>{const a=i/30*tau,r=e?.275:.262,p=[r*cos(a),r*sin(a)];return [[...p,.077+fold(p[0]/w,.43)],[0,0,1],0,0,gilt]})
 },
 globe(b){
  for(let i=0;i<3;i++){const a=i*tau/3+.5;b.tube('oak',walnut,[[.04*cos(a),.5,.04*sin(a)],[.12*cos(a),.3,.12*sin(a)],[.2*cos(a),.12,.2*sin(a)],[.3*cos(a),.02,.3*sin(a)]],t=>.026-.006*t,9);b.tube('oak',walnut,[[.05*cos(a),.5,.05*sin(a)],[.24*cos(a),.66,.24*sin(a)],[.36*cos(a),.92,.36*sin(a)]],.02,8)}
  lathe(b,'oak',honey,0,.42,0,[[.0001,0],[.03,.02],[.055,.06],[.05,.12],[.03,.16],[.0001,.18]],14)
  const m=b.at(0,.98,0),r=.29,tilt=.41;for(let j=0;j<16;j++)band(m,'print',36,(i,e)=>{const a=i/36*tau,t=(j+e)/16*PI,p=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],q=[p[0]*cos(tilt)-p[1]*sin(tilt),p[0]*sin(tilt)+p[1]*cos(tilt),p[2]],u=abs(i/18-1);return [q.map(v=>v*r),q,...on('chart',.04+.92*u,.04+.92*(j+e)/16),0xf2e2c0]})
  // Brass meridian, and a horizon ring engraved with the months.
  for(const f of sides)band(m,'brass',48,(i,e)=>{const a=i/48*tau,R=e?.345:.31;return [[R*cos(a),R*sin(a),f*.009],[0,0,f],0,0,i%4?brass:gilt]});band(m,'brass',48,(i,e)=>{const a=i/48*tau;return [[.345*cos(a),.345*sin(a),(e-.5)*.018],[cos(a),sin(a),0],0,0,brass]})
  for(const f of sides)band(b,'oak',48,(i,e)=>{const a=i/48*tau,R=e?.395:.352;return [[R*cos(a),.955+f*.014,R*sin(a)],[0,f,0],a*.3,e*.04,0xb07a48]});band(b,'oak',48,(i,e)=>{const a=i/48*tau;return [[.395*cos(a),.955+(e-.5)*.028,.395*sin(a)],[cos(a),0,sin(a)],a*.3,e*.03,oak]})
  for(const f of sides)lathe(m.at(-f*sin(tilt)*.3,f*cos(tilt)*.3,0),'brass',gilt,0,-.012,0,[[.0001,0],[.016,.006],[.016,.02],[.0001,.026]],10)
 },
 mat(b){rug(b,'kilim',0,.008,0,.54,.64)},
 runner(b){rug(b,'kilim',0,.004,0,.88,1.94)},
 carpet(b){
  // Woven from the middle outward, so that both halves match.
  const n=20;for(let k=0;k<n;k++)band(b,'print',16,(i,e)=>{const u=i/16,v=(k+e)/n,t=v<.5?v:1-v;return [[(u-.5)*1.96,.012+.004*sin(u*9+v*7)*sin(v*8),(v-.5)*1.96],[0,1,0],...on('rug',u,t*.99),0xb9c4e0]})
  for(const f of sides)for(let i=0;i<44;i++){const x=-.96+i*1.92/43;b.tube('plain',0xe6d7b4,[[x,.013,f*.975],[x+.004*sin(i*3),.006,f*1.03]],.004,3)}
 },
 wheel(b){
  // Brass and walnut ship wheel mounted on a pegged oak plinth (Red Sluice trophy).
  b.box('oak',walnut,0,0,0,.64,.1,.34)
  b.box('oak',oak,0,.1,0,.52,.08,.26)
  for(const f of sides)b.box('oak',walnut,f*.18,.18,0,.07,.68,.12)
  b.tube('brass',brass,[[0,.84,-.1],[0,.84,.12]],.042,12)
  const ring=Array.from({length:33},(_,i)=>{const a=i/32*tau;return [.31*cos(a),.84+.31*sin(a),.08]})
  b.tube('oak',oak,ring,.028,10)
  b.tube('brass',gilt,ring.map(([x,y])=>[x*.93,.84+(y-.84)*.93,.105]),.012,8)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   b.tube('oak',honey,[[.04*cos(a),.84+.04*sin(a),.08],[.44*cos(a),.84+.44*sin(a),.08]],t=>.016+.006*sin(PI*t),8)
   lathe(b.at(.44*cos(a),.84+.44*sin(a),.08),'brass',gilt,0,-.01,0,[[.0001,0],[.015,.01],[.0001,.025]],8)
  }
  lathe(b.at(0,.84,.12),'brass',gilt,0,-.015,0,[[.0001,0],[.055,.015],[.04,.035],[.0001,.045]],14)
 },
 foundry(b){
  // Cast-bronze lumber depot bell hung in a mortised oak yoke (High Skidway trophy).
  b.box('oak',walnut,0,0,0,.58,.1,.52)
  for(const f of sides){
   b.box('oak',oak,f*.23,.1,0,.08,1.18,.1)
   b.beam('oak',walnut,[f*.23,.15,-.18],[f*.23,.55,0],.05,.06)
   b.beam('oak',walnut,[f*.23,.15,.18],[f*.23,.55,0],.05,.06)
  }
  b.box('oak',walnut,0,1.24,0,.58,.1,.12)
  b.tube('brass',wrought,[[-.24,1.14,0],[.24,1.14,0]],.026,10)
  lathe(b,'brass',gilt,0,.64,0,[[.21,0],[.2,.04],[.15,.12],[.12,.26],[.1,.38],[.05,.46],[.0001,.48]],24)
  lathe(b,'brass',wrought,0,.56,0,[[.0001,0],[.032,.03],[.018,.08],[.0001,.1]],10)
  b.cord([[0,.56,0],[0,.34,.04],[.02,.18,.08]],.016,0xdcc08a)
 },
 signalHorn(b){
  // The bronze horn of the wreck on its forked rest.
  lathe(b,'oak',walnut,0,0,0,[[.26,0],[.26,.08],[.13,.13],[.06,.72],[.113,.81]],10)
  for(const f of sides)b.beam('oak',oak,[0,.72,0],[f*.16,1.04,0],.067)
  b.tube('brass',brass,[[0,.84,-.22],[0,.86,-.07],[0,.93,.08],[0,1.11,.16],[0,1.23,.17]],t=>.023+.14*t*t,14)
  b.round('brass',gilt,0,1.21,.17,.168,.04,.177,14)
  b.round('plain',dark,0,1.25,.17,.14,.004,.14,14)
 }
}
for(const [id,f] of Object.entries(greatFish))make[mountKey(id)]=(b,piece)=>{
 const hung=piece?.hung,length=f.cm/100,w=length+.15,h=.26+length*.34,y=hung?1.58:1.06
 for(const side of sides){
  const x=side*w*.32
  if(hung){
   b.box('oak',walnut,x,y-.06,-.2,.052,.12,.21)
   b.box('brass',brass,x,y-.048,-.119,.078,.096,.03)
   continue
  }
  turned(b,x,0,-.075,y,.044,walnut)
  b.box('oak',walnut,x,0,0,.119,.061,.32)
  b.box('brass',brass,x,.014,.15,.124,.034,.022)
 }
 if(!hung)rail(b,[-w*.32,.29,-.075],[w*.32,.29,-.075],.021,.035)
 b.box('oak',walnut,0,y-h/2,-.083,w,h,.06)
 b.box('brass',gilt,0,y-h/2+.018,-.051,w-.035,h-.036,.012)
 b.box('plain',0x123431,0,y-h/2+.026,-.04,w-.052,h-.052,.016)
 for(const side of sides)for(const a of sides){
  const x=side*(w/2-.045)
  b.box('brass',gilt,x,y+a*(h/2-.051),-.028,.014,.014,.016)
 }
 b.box('brass',brass,0,y-h/2+.041,-.023,.194,.041,.022)
 const fish=mountedFish(id)
 fish.scale.setScalar(length)
 fish.position.set(...b.point(0,y,.024+length*.018));fish.rotation.y=b.a
 ;(b.goods.exhibits??=[]).push(fish)
}
export function furnish(b,kind,f,wall=0){
 if(f?.rise){
  const {w,d}=furniture[kind]
  b.box('oak',walnut,0,f.rise/2,0,w-.035,f.rise,d-.035)
  b.box('brass',brass,0,f.rise-.018,0,w-.024,.013,d-.024)
  b=b.at(0,f.rise,0)
 }
 if(furniture[kind]?.gift)return huntTrophy(b,furniture[kind].gift,wall)
 return (make[kind]||make.stool)(b,f)
}
