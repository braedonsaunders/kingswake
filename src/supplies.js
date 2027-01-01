import {Mason,sides,brass,tau} from './portsMason.js'
import {band,lathe,norm} from './timbers.js'
import {worn} from './portsIronwork.js'
import {yard} from './shipwright.js'
import {bolt} from './portsMarket.js'
import {umbel} from './herbs.js'

// What goes in the pack besides tools: oil, wedges, bandages and stew. Drawn
// about a metre across and scaled to suit whoever is looking.
const {sin,cos,PI,sqrt,floor,max}=Math
const linen=0xeadfc4,copper=0xb4582c

const make={
 oil(b){
  // A copper oil flask in a netting of cord, corked and sealed with wax.
  lathe(b,'brass',copper,0,-.5,0,[[.0001,.02],[.2,.0],[.3,.03],[.37,.13],[.385,.27],[.35,.42],[.24,.54],[.13,.6],[.095,.66],[.09,.76],[.115,.78],[.115,.81],[.085,.82]],36)
  for(const [y,r]of[[-.44,.335],[-.05,.33],[.1,.118]])lathe(b,'brass',brass,0,y,0,[[r,0],[r+.012,.01],[r+.012,.024],[r,.034]],32)
  lathe(b,'oak',0xb98a5c,0,.3,0,[[.075,0],[.082,.09],[.07,.12],[.0001,.125]],16);lathe(b,'plain',0x7c1712,0,.33,0,[[.088,-.02],[.09,.03],[.084,.095],[.05,.112],[.0001,.115]],16)
  const at=(a,y)=>{const t=(y+.5),r=t<.27?.3+.095*sin(t/.27*PI/2):.392-.27*((t-.27)/.36)**1.7;return [r*cos(a),y,r*sin(a)]}
  for(const f of sides)for(let i=0;i<9;i++)b.cord(Array.from({length:15},(_,k)=>at(i/9*tau+f*k/14*1.25,-.44+k/14*.53)),.0095,0xc9a565)
  b.cord(Array.from({length:19},(_,i)=>{const a=PI*(i/18);return [.3*cos(a),.1+.34*sin(a)+.05*sin(a*3),.04*sin(a*2)]}),.017,0xc9a565)
 },
 wedge(b){
  // Three hand-forged wedges, heads mushroomed by the maul, tied together.
  for(const [x,z,a,rise]of[[-.17,.02,.12,0],[.17,-.02,-.1,.04],[0,.21,.02,-.03]]){
   const m=b.at(x,rise,z,a),rows=[[-.6,.006,.1],[-.2,.06,.115],[.25,.115,.13],[.36,.12,.135],[.42,.155,.17],[.47,.15,.165],[.49,.1,.12]]
   for(let k=1;k<rows.length;k++){const [y0,d0,w0]=rows[k-1],[y1,d1,w1]=rows[k],lit=k>3?1:.8+.2*k/4,c=k>3?0x8d9297:k===1?0x9aa1a6:0x4a4b4e
    for(const f of sides){m.face('brass',c,...(f>0?[[-w0,y0,d0],[w0,y0,d0],[w1,y1,d1],[-w1,y1,d1]]:[[w0,y0,-d0],[-w0,y0,-d0],[-w1,y1,-d1],[w1,y1,-d1]]),lit);m.face('brass',c,...(f>0?[[w0,y0,d0],[w0,y0,-d0],[w1,y1,-d1],[w1,y1,d1]]:[[-w0,y0,-d0],[-w0,y0,d0],[-w1,y1,d1],[-w1,y1,-d1]]),lit*.85)}}
   const [y,d,g]=rows.at(-1);m.face('brass',0xa9aeb2,[-g,y,d],[g,y,d],[g,y,-d],[-g,y,-d])
  }
  for(let i=0;i<6;i++)b.cord(Array.from({length:33},(_,k)=>{const a=k/32*tau;return [.335*cos(a)*(1-.12*sin(a)),.02+i*.032+.012*sin(a+i),.07+.27*sin(a)]}),.0175,0xcfa968)
  b.cord([[.08,.1,.34],[.16,.06,.39],[.2,-.08,.38],[.17,-.22,.36]],.016,0xcfa968);b.cord([[.08,.1,.34],[.03,.02,.4],[.05,-.14,.39]],.016,0xcfa968)
 },
 dressing(b){
  // A rolled bandage, its loose end hanging, bound with a strip of red wool.
  const turns=9,n=turns*28,r=t=>.1+.36*t
  band(b,'canvas',n,(j,e)=>{const t=j/n,a=t*turns*tau;return [[r(t)*cos(a),(e?.5:-.5)+.006*sin(j*.7),r(t)*sin(a)],[cos(a),0,sin(a)],a*.4,e*1.1,linen,.94+.06*sin(j*.3)]})
  for(const f of sides){band(b,'canvas',n,(j,e)=>{const t=j/n,a=t*turns*tau,q=Math.max(.02,r(t)-(e?0:.043));return [[q*cos(a),f*(.5-(e?0:.018)),q*sin(a)],[0,f,0],q*cos(a),q*sin(a),linen,e?1:.45]})}
  band(b,'canvas',14,(i,e)=>{const t=i/14;return [[.462+.02*sin(t*4)-.12*t*t,(e?.5:-.5)+.05*t*(e?-1:1),-.0-t*.5],norm([1,.1,-.15]),t*.5,e*1.1,linen,.96]});band(b,'canvas',14,(i,e)=>{const t=i/14;return [[.458+.02*sin(t*4)-.12*t*t,(e?.5:-.5)+.05*t*(e?-1:1),-.0-t*.5],norm([-1,.1,.15]),t*.5,e*1.1,linen,.7]})
  for(const k of[0,1])band(b,'canvas',40,(i,e)=>{const a=i/40*tau;return [[(.474+k*.006)*cos(a),(e?.12:-.12)+.016*sin(a*2+k),(.474+k*.006)*sin(a)],[cos(a),0,sin(a)],a*.45,e*.24,0x9b2f22]})
  const m=b.at(.0,0,.49);for(const f of sides){m.tube('canvas',0x9b2f22,[[0,0,0],[f*.12,.08,.05],[f*.2,.02,.06],[f*.12,-.05,.04],[0,0,.02]],.026,8);m.tube('canvas',0x9b2f22,[[0,0,.02],[f*.1,-.12,.05],[f*.13,-.25,.02]],.024,8)}
  lathe(m.at(0,0,.0,0),'canvas',0xb23a2b,0,-.05,.03,[[.0001,0],[.05,.02],[.055,.05],[.045,.085],[.0001,.1]],12)
 },
 stew(b){
  // A turned bowl of hunter's stew with a horn spoon standing in it.
  lathe(b,'oak',0xa9764a,0,-.42,0,[[.0001,.03],[.2,.03],[.23,.0],[.27,.0],[.28,.05],[.42,.11],[.56,.24],[.62,.4],[.63,.5],[.605,.525],[.575,.5],[.555,.4]],44)
  for(const y of[.38,.41])lathe(b,'oak',0x5b3a26,0,-.42,0,[[.617+(y-.38)*.3,y],[.624+(y-.38)*.3,y+.006],[.618+(y-.38)*.3,y+.012]],44)
  for(let k=0;k<8;k++)band(b,'spring',44,(i,e)=>{const a=i/44*tau,r=(k+e)/8*.572;return [[r*cos(a),-.0+.006*sin(r*30+a*3),r*sin(a)],[.05*sin(a*5),1,.05*cos(r*20)],0,0,0x8a4a1c,.85+.15*sin(r*17+a*2)]})
  const bits=[[0xb5652a,.056],[0x55291a,.074],[0xb79f68,.066],[0x5d6f33,.03],[0x633019,.08],[0xa85a24,.044],[0x6d3a20,.062]]
  for(let i=0;i<46;i++){const a=i*2.39996,r=.079*sqrt(i)*(1+.06*sin(i*5.1)),[c,s]=bits[(i*5+(i>>2))%7],d=.016+.014*sin(i*3.7),m=b.at(r*cos(a),-.014,r*sin(a),a*3);lathe(m,'plain',c,0,0,0,[[s*.96,-.02],[s,d*.4],[s*.93,d],[s*.7,d+.013],[s*.35,d+.02],[.0001,d+.021]],11+i%4)}
  for(let i=0;i<16;i++){const a=i*1.7,r=.1+.4*((i*7%10)/10);for(const f of[0,1,2]){const q=a+f*2.1;b.at(r*cos(a),.045,r*sin(a),q).face('plain',0x4f7a30,[-.012,0,0],[.012,0,0],[.016,.012,.045],[-.016,.012,.045])}}
  b.tube('lime',0xd9c08a,[[.2,.03,.1],[.34,.26,.02],[.52,.5,-.09],[.62,.62,-.15]],t=>.022+.008*(1-t),9);lathe(b,'brass',worn,.6,.585,-.14,[[.026,0],[.03,.014],[.026,.03]],10)
  b.effect('smoke',0,.1,0,.2,0)
 },
 // ---- Goods, as they lie in a pack or a chest ---------------------------------
 wood(b){
  // Seven short logs, sawn clean and tied for the shoulder.
  const at=[[-.26,-.22],[0,-.24],[.26,-.22],[-.14,.0],[.13,.01],[0,.23],[-.38,-.02]]
  at.slice(0,6).forEach(([y,z],i)=>{
   const r=.128+.012*sin(i*5),x0=-.56+.03*sin(i*3),x1=.56+.04*cos(i*4),bark=[0x6b4a33,0x5d4030,0x7a5638][i%3]
   b.tube('oak',bark,[[x0,z,y],[-.2,z+.006,y],[.2,z-.004,y],[x1,z,y]],t=>r*(1+.03*sin(t*9+i)),13)
   for(const [x,f] of [[x0,-1],[x1,1]]){const m=b.at(x,z,y);for(let k=0;k<5;k++)band(m,'plain',22,(q,e)=>{const a=q/22*tau,R=(k+e)/5*r*.985;return [[f*(.004+.002*k%2),R*sin(a),R*cos(a)],[f,0,0],0,0,k%2?0xc89a62:0xd9b27c,.92+.08*sin(k*3)]})}
  })
  for(const x of[-.3,.31])for(const k of[0,1])b.cord(Array.from({length:37},(_,i)=>{const a=i/36*tau;return [x+k*.028,-.06+.36*sin(a)*(1-.12*Math.max(0,sin(a))),.415*cos(a)*(1-.32*Math.max(0,sin(a)))]}),.0165,0xcfa968)
 },
 stone(b){
  // Squared for building, one still rough.
  const block=(x,y,z,w,h,d,a,c)=>{const m=b.at(x,y,z,a),j=(i,k)=>.018*sin(i*12.9+k*7.7+x*9);const v=[];for(const f of[-1,1])for(const g of[-1,1])for(const e of[-1,1])v.push([f*w/2+j(f+2,g),g*h/2+j(g+3,e),e*d/2+j(e+4,f)])
   const q=(i,l,o,p,s)=>m.face('plain',c,v[i],v[l],v[o],v[p],s);q(1,5,7,3,.94);q(4,0,2,6,.7);q(5,4,6,7,.84);q(0,1,3,2,.78);q(3,7,6,2,1.08);q(0,4,5,1,.5)}
  block(-.27,-.3,.06,.52,.34,.5,.1,0x6f7473);block(.3,-.31,-.02,.5,.32,.54,-.14,0x7f7c73);block(.02,.03,.02,.54,.31,.46,.32,0x8a8a81);block(.05,.31,.0,.33,.24,.31,-.4,0x6b6f70)
 },
 ore(b){
  // Bog-red lumps with bright iron where they broke.
  const lump=(x,y,z,s,seed,c)=>{
   const m=b.at(x,y,z,seed),n=7,ring=(y,r,o)=>Array.from({length:n},(_,i)=>{const a=(i+o)/n*tau,q=r*(1+.17*sin(i*2.7+seed*5));return [s*q*cos(a),s*(y+.07*sin(i*4.1+seed)),s*q*sin(a)]})
   const rows=[ring(-.62,.45,0),ring(-.18,.9,.5),ring(.34,.78,0),ring(.68,.3,.5)]
   for(let k=1;k<4;k++)for(let i=0;i<n;i++){const j=(i+1)%n,shiny=(i*3+k+seed*2|0)%6===0;m.face(shiny?'brass':'plain',shiny?0x8d9196:[c,0x3f221a,0x5e3424][(i+k)%3],rows[k-1][j],rows[k-1][i],rows[k][i],rows[k][j],.72+.11*k+.08*sin(i*3))}
   for(let i=0;i<n;i++){const j=(i+1)%n;m.face('plain',0x5a3426,rows[3][j],rows[3][i],[0,s*.74,0],[0,s*.74,0],1.08)}
  }
  lump(-.27,-.18,.05,.37,1.2,0x4e2a20);lump(.29,-.22,-.02,.34,2.9,0x46251c);lump(.04,-.24,.3,.27,4.4,0x56301f);lump(.02,.2,-.02,.31,6.1,0x4a281e)
 },
 trailbread(b){b.put('loaf',0,-.32,0,.4,2.8)},
 food(b){
  // A day's walk: bread, cheese, a ham and two apples.
  b.put('board',0,-.4,0,0,1.6);b.put('loaf',-.2,-.35,.05,.4,2.1);b.put('cheese',.27,-.35,.12,2.2,1.9);b.put('ham',.12,-.33,-.24,.5,1.5);b.put('apple',-.02,-.35,.36,0,1.9);b.put('apple',.17,-.35,.4,2,1.8)
 },
 grain(b){b.put('grain',-.16,-.5,0,.4,1.15);b.put('sack',.3,-.5,-.12,2.2,1)},
 fish(b){for(const [i,k] of ['trout','perch','trout'].entries())b.put(k,(i-1)*.24,-.03+.03*i,0,-PI/2+(i-1)*.16,k==='perch'?2.2:1.65,null,PI/2-.12)},
 sugar(b){
  // Moulded cakes in a birch bark box, as they have always been made here.
  for(const f of sides){b.face('plain',0xb9a27c,[-.52,-.42,f*.34],[.52,-.42,f*.34],[.58,-.06,f*.39],[-.58,-.06,f*.39],f>0?1:.8);b.face('plain',0xb08d66,[.52,-.42,f*.33],[-.52,-.42,f*.33],[-.57,-.06,f*.38],[.57,-.06,f*.38],.6)}
  for(const f of sides){b.face('plain',0xa88f69,[f*.52,-.42,f*.34],[f*.52,-.42,-f*.34],[f*.58,-.06,-f*.39],[f*.58,-.06,f*.39],.9);b.face('plain',0xa9875f,[f*.51,-.42,-f*.34],[f*.51,-.42,f*.34],[f*.57,-.06,f*.39],[f*.57,-.06,-f*.39],.55)}
  b.cord([[-.58,-.06,.39],[.58,-.06,.39],[.58,-.06,-.39],[-.58,-.06,-.39],[-.58,-.06,.39]],.022,0x7c4b2c)
  for(let i=0;i<9;i++){const x=(i%3-1)*.34,z=(floor(i/3)-1)*.22;lathe(b,'plain',[0x7a4420,0x8b5226,0x6c3b1b][i%3],x,-.14+.02*sin(i*4),z,[[.0001,-.02],[.15,-.02],[.158,.06],[.13,.12],[.12,.15],[.06,.168],[.0001,.17]],18)}
  for(let i=0;i<2;i++)lathe(b,'plain',0x925a2b,(i-.5)*.36,.05,.03,[[.0001,-.02],[.15,-.02],[.158,.06],[.13,.12],[.12,.15],[.06,.168],[.0001,.17]],18)
 },
 cloth(b){bolt(b,0,-.24,-.17,.155,1.12,0x2f4f6b,.02);bolt(b,0,-.24,.17,.155,1.12,0x8a2f2a,-.03);bolt(b,0,.03,0,.155,1.12,0xc7a052,.04)},
 furs(b){b.put('pelt',0,-.3,0,.2,1.05);b.put('pelt',.03,-.2,.03,.5,.92)},
 ammo(b){
  for(const x of [-.32,0,.32])for(const z of [-.16,.16]){
   lathe(b,'brass',brass,x,-.44,z,[[.001,0],[.15,0],[.15,.06],[.13,.06],[.13,.58],[.105,.62],[.001,.62]],16)
   lathe(b,'brass',0x985434,x,.18,z,[[.105,0],[.105,.08],[.08,.17],[.001,.24]],16)
  }
 },
 gunparts(b){
  for(const z of [-.14,.07,.28]){
   b.tube('brass',0x545860,[[-.55,-.13,z],[.55,-.13,z]],.092,16)
   for(const x of [-.46,.3])b.tube('brass',brass,[[x,-.13,z],[x+.081,-.13,z]],.1,16)
  }
  b.put('hammer',0,.03,0,1.16,1.27,null,PI/2)
 },
 // ---- What a workshop makes for itself ------------------------------------------
 peg(b){
  // A bundle of turned oak pins, tied in the middle, with the points one way.
  const spots=[[0,0],...Array.from({length:6},(_,i)=>[.15*cos(i/6*tau),.15*sin(i/6*tau)])]
  spots.forEach(([x,z],i)=>lathe(b,'oak',[0xc79356,0xb98247,0xd6a566][i%3],x,-.5+.03*sin(i*4),z,[[.0001,0],[.026,.01],[.062,.12],[.066,.8],[.08,.82],[.082,.94],[.06,.985],[.0001,.99]],14))
  for(const k of [0,1,2])b.cord(Array.from({length:37},(_,i)=>{const a=i/36*tau;return [.235*cos(a),-.03+k*.034+.006*sin(a*2),.235*sin(a)]}),.018,0xcfa968)
  b.cord([[.05,.0,.24],[.14,.05,.29],[.18,-.06,.3],[.13,-.17,.28]],.016,0xcfa968)
 },
 bar(b){
  // Three billets as they came out of the mould, wider below than above.
  const billet=(x,y,z,a,c)=>{const m=b.at(x,y,z,a),v=[];for(const f of [-1,1])for(const g of [-1,1])for(const e of [-1,1])v.push([f*(g<0?.5:.44),g*.1,e*(g<0?.17:.115)])
   const q=(i,l,o,p,s)=>m.face('brass',c,v[i],v[l],v[o],v[p],s);q(1,5,7,3,1);q(4,0,2,6,.8);q(5,4,6,7,.9);q(0,1,3,2,.86);q(3,7,6,2,1.12);q(0,4,5,1,.5)
   for(const e of sides)m.face('brass',0x5b636b,[-.3,.102,e*.03+.012],[.3,.102,e*.03+.012],[.3,.102,e*.03-.012],[-.3,.102,e*.03-.012])}
  billet(0,-.24,-.19,.05,0x84a6cf);billet(.02,-.24,.19,-.04,0x7b9bc4);billet(0,-.03,0,.16,0x93b6e0)
 },
 leather(b){
  // Two tanned hides rolled up, and one lying open under them.
  bolt(b,0,-.2,-.16,.165,1.05,0x7a4a28,.03);bolt(b,.02,-.2,.18,.15,1.0,0x9a6236,-.05)
  band(b,'canvas',26,(i,e)=>{const t=i/26,a=t*tau,r=e?.62+.07*sin(a*3)+.05*sin(a*5+1):.0;return [[r*cos(a),-.375+.012*sin(a*4),r*.74*sin(a)],[0,1,0],r*cos(a),r*sin(a),0x8a5530,e?1:.9]})
  for(const [z,x] of [[-.16,-.22],[-.16,.22],[.18,-.2],[.18,.22]])b.cord(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [x,-.2+.178*sin(a),z+.178*cos(a)]}),.014,0x3a2414)
 },
 spirit(b){
  // A stoppered bottle of extract, the green of cut herbs.
  lathe(b,'brass',0x3f7d5b,0,-.5,0,[[.0001,.03],[.2,.02],[.26,.0],[.285,.05],[.29,.4],[.25,.52],[.12,.61],[.095,.68],[.095,.8],[.12,.82],[.12,.86],[.09,.87]],36)
  lathe(b,'oak',0xb98a5c,0,.34,0,[[.082,0],[.088,.1],[.072,.15],[.0001,.155]],16)
  band(b,'canvas',22,(i,e)=>{const a=(i/22-.5)*2.3;return [[.296*sin(a),e?-.08:-.34,.296*cos(a)],[sin(a),0,cos(a)],i/22,e,0xeadfc4]})
  for(let i=0;i<5;i++){const y=-.29+i*.032,w=.5-.06*(i%2);for(let k=0;k<8;k++){const a=(k/8-.5)*w*2,c=((k+1)/8-.5)*w*2;b.face('plain',0x4a3a26,[.299*sin(a),y,.299*cos(a)],[.299*sin(c),y,.299*cos(c)],[.299*sin(c),y+.009,.299*cos(c)],[.299*sin(a),y+.009,.299*cos(a)])}}
  b.cord(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [.11*cos(a),.125,.11*sin(a)]}),.014,0x8a2f2a)
 },
 ink(b){
  // A square-shouldered well with a goose quill in it.
  lathe(b,'brass',0x23303c,0,-.5,0,[[.0001,.02],[.3,.0],[.34,.05],[.34,.26],[.29,.35],[.15,.39],[.135,.46],[.17,.48],[.17,.52],[.12,.53],[.11,.44]],8)
  lathe(b,'plain',0x0d1016,0,-.06,0,[[.118,0],[.0001,.004]],16)
  b.tube('lime',0xf0e6cf,[[.0,-.12,.0],[.1,.12,-.01],[.22,.34,-.03],[.33,.5,-.05]],t=>.02-.012*t,8)
  for(const f of sides)band(b,'canvas',16,(i,e)=>{const t=i/16,x=.07+.27*t,y=.06+.46*t,w=e?f*(.1*sin(Math.min(1,t*1.25)*PI*.86)+.012):0;return [[x-w*.86,y+w*.5,-.02-.03*t],[0,0,1],t,e,0xf6efde,.9+.1*sin(i*2.3)]})
 },
 tools(b){b.put('saw',-.02,-.03,-.06,0,1.5,null,PI/2);b.put('hatchet',-.22,.02,.05,.5,1.4,null,PI/2);b.put('hammer',.24,.05,.08,-.5,1.35,null,PI/2)}
}
// ---- Herbs, and what is made of them ----------------------------------------------
// A stoppered bottle: its glass, what the label says in lines, and the wax over it.
function flask(b,glass,{wax=0x8a2f2a,label=0xeadfc4,wide=1,mark}={}){
 lathe(b,'brass',glass,0,-.5,0,[[.0001,.03],[.2,.02],[.26,.0],[.285,.05],[.29,.4],[.25,.52],[.12,.61],[.095,.68],[.095,.8],[.12,.82],[.12,.86],[.09,.87]].map(([r,y])=>[r*(y<.6?wide:1),y]),36)
 lathe(b,'plain',wax,0,.33,0,[[.125,-.03],[.128,.02],[.1,.1],[.075,.13],[.0001,.135]],18)
 const R=.297*wide
 if(label)band(b,'canvas',22,(i,e)=>{const a=(i/22-.5)*2.1;return [[R*sin(a),e?-.1:-.36,R*cos(a)],[sin(a),0,cos(a)],i/22,e,label]})
 mark?.(b,R+.004)
}
// A handful of stems tied with cord, leaning apart at the top.
function bunch(b,n,stem,head,{r=.018,low=-.5,high=.2,open=.3}={}){
 for(let i=0;i<n;i++){const a=i*2.39996,d=sqrt((i+.5)/n),x=sin(a)*d,z=cos(a)*d,h=high-.1*d*d+.05*sin(i*3);b.tube('plain',stem,[[x*.11,low+.04*sin(i*5),z*.11],[x*.07,-.2,z*.07],[x*open,h,z*open]],()=>r,6);head(x*open,h,z*open,i)}
 for(const k of[0,1,2])b.cord(Array.from({length:21},(_,i)=>{const a=i/20*tau;return [.115*cos(a),-.22+k*.03,.115*sin(a)]}),.016,0xcfa968)
}
const leaves=(b,x,y,z,n,l,w,c,rise=.5)=>{for(let i=0;i<n;i++){const a=i/n*tau+x*9,m=b.at(x,y,z,a);for(const f of sides)m.face('plain',c,[0,0,0],[f*w,l*rise*.5,l*.5],[0,l*rise,l],[0,l*rise*.46,l*.5],f>0?1:.8),m.face('plain',c,[0,l*rise*.46,l*.5],[0,l*rise,l],[f*w,l*rise*.5,l*.5],[0,0,0],f>0?.7:.6)}}
const ball=(b,m,c,x,y,z,r,n=12)=>lathe(b,m,c,x,y,z,Array.from({length:8},(_,j)=>[max(.0001,r*sin(j*PI/7)),-r*cos(j*PI/7)]),n)
// ---- What has to be found ------------------------------------------------------------
// A garnet as it comes out of the rock: twenty-four faces, all the same.
function garnet(b,x,y,z,r,turn,c=0x8c1226){
 const m=b.at(x,y,z,turn),tip=.5*sin(turn*3),C=cos(tip),S=sin(tip)
 for(let i=0;i<3;i++)for(let g=0;g<8;g++){
  const f=[g&1?1:-1,g&2?1:-1,g&4?1:-1],at=p=>{const v=[0,0,0];p.forEach((q,k)=>v[(i+k)%3]=q*r*f[(i+k)%3]);return [v[0],v[1]*C-v[2]*S,v[1]*S+v[2]*C]},q=[at([1,0,0]),at([.667,.667,0]),at([.5,.5,.5]),at([.667,0,.667])]
  m.face('brass',c,...(f[0]*f[1]*f[2]>0?q:[q[0],q[3],q[2],q[1]]),.7+.42*((i*3+g*5)%7)/6)
 }
}
// A broken lump of rock, a face at a time. shade: what colour each one is.
function lump(b,x,y,z,s,seed,shade,squat=1,mat='plain'){
 const m=b.at(x,y,z,seed),n=8,ring=(h,r,o)=>Array.from({length:n},(_,i)=>{const a=(i+o)/n*tau,q=r*(1+.13*sin(i*2.7+seed*5));return [s*q*cos(a),s*squat*(h+.06*sin(i*4.1+seed)),s*q*sin(a)]})
 const rows=[ring(-.62,.55,0),ring(-.2,.95,.5),ring(.32,.84,0),ring(.66,.42,.5)]
 for(let k=1;k<4;k++)for(let i=0;i<n;i++){const j=(i+1)%n,[c,t]=[].concat(shade(i+k*n,k));m.face(t||mat,c,rows[k-1][j],rows[k-1][i],rows[k][i],rows[k][j],.7+.12*k+.07*sin(i*3+seed))}
 for(let i=0;i<n;i++)m.face(mat,[].concat(shade(i,4))[0],rows[3][(i+1)%n],rows[3][i],[0,s*squat*.74,0],[0,s*squat*.74,0],1.1)
}
// A hide thrown down in a heap: folded in three, the hair outward and the edge pale.
function pelt(b,c,edge,{long=0,claws=false}={}){
 const n=34
 for(let k=0;k<3;k++){
  const y=-.4+k*.19,w=.6-.05*k,d=.44-.03*k,rim=(a,o)=>{const p=3.4,q=1/((Math.abs(cos(a))**p+Math.abs(sin(a))**p)**(1/p));return [w*o*q*cos(a)*(1+.03*sin(a*5+k)),d*o*q*sin(a)*(1+.05*sin(a*3+k*2))]}
  for(const [o0,y0,o1,y1,col,s] of [[.94,0,1,.05,edge,.8],[1,.05,1,.11,c[k%c.length],.8],[1,.11,.93,.175,c[k%c.length],.95],[.0001,.21,.93,.175,c[(k+1)%c.length],1.05]])band(b,'plain',n,(i,e)=>{const a=i/n*tau,[X,Z]=rim(a,e?o1:o0);return [[X,y+(e?y1:y0)+.012*sin(a*4+k*2),Z],o0<.5?[0,1,0]:norm([cos(a),(e?y1:y0)*4-.2,sin(a)]),0,0,col,s*(.94+.09*sin(i*2.3+k))]})
 }
 // Hair, a lock at a time, lying one way.
 for(let i=0;i<210;i++){const a=i*2.39996,r=sqrt((i+.5)/210),x=.5*r*cos(a),z=.36*r*sin(a),l=.09+long*(.6+.4*sin(i*7)),y=.185+.015*sin(x*9),t=.5*sin(i*3.1);b.face('plain',c[i%c.length],[x-.017,y,z],[x+.017,y,z],[x+.01+t*.06,y+.035+long*.3,z+l],[x-.01+t*.06,y+.035+long*.3,z+l],.8+.35*((i*5%9)/9));b.face('plain',c[(i+1)%c.length],[x-.01+t*.06,y+.034+long*.3,z+l],[x+.01+t*.06,y+.034+long*.3,z+l],[x+.017,y-.002,z],[x-.017,y-.002,z],.55)}
 if(claws)for(const f of sides){lathe(b,'plain',c[0],f*.36,-.3,.46,[[.0001,-.1],[.1,-.07],[.125,.0],[.1,.07],[.0001,.09]],14);for(let i=0;i<5;i++)b.tube('plain',0xe8dcc0,[[f*.36+(i-2)*.042,-.3,.56],[f*.36+(i-2)*.05,-.31,.64],[f*.36+(i-2)*.052,-.37,.69]],t=>.017*(1-t*.85),6)}
 for(const x of[-.3,.3])b.cord(Array.from({length:33},(_,i)=>{const a=i/32*tau;return [x,-.115+.33*sin(a),.44*cos(a)]}),.016,0xcfa968)
}
Object.assign(make,{
 maple(b){
  // Three billets split out of the heart, close-grained and nearly white.
  const billet=(x,y,z,a,r,c)=>{const m=b.at(x,y,z,a),n=10,arc=Array.from({length:n+1},(_,i)=>{const q=PI*.18+i/n*PI*.64;return [r*cos(q)*1.15,r*sin(q)]}),L=.58
   for(let i=0;i<n;i++){const [u,v]=arc[i],[s,t]=arc[i+1];m.face('bark',0x8d8478,[-L,v,u],[L,v,u],[L,t,s],[-L,t,s],.9+.12*sin(i*2))}
   for(const [u,v,f] of [[...arc[0],1],[...arc[n],-1]])m.face('oak',c,...(f>0?[[-L,0,0],[L,0,0],[L,v,u],[-L,v,u]]:[[L,0,0],[-L,0,0],[-L,v,u],[L,v,u]]),1.05)
   for(const f of sides)for(let i=0;i<n;i++){const p=[f*L,0,0],q=[f*L,arc[i][1],arc[i][0]],w=[f*L,arc[i+1][1],arc[i+1][0]];m.face('oak',c,...(f>0?[p,w,q,q]:[p,q,w,w]),1.12)}
   // The rings, on the ends.
   for(const f of sides)for(let k=2;k<6;k++)m.tube('oak',0xb98a55,arc.map(([u,v])=>[f*(L+.003),v*k/6,u*k/6]),()=>.006,4)}
  billet(0,-.45,-.24,.04,.36,0xf3dcae);billet(.02,-.45,.27,-.05,.35,0xecd09c);billet(-.02,-.1,.02,.03,.36,0xf7e4bd)
  for(const x of[-.32,.3])b.cord(Array.from({length:37},(_,i)=>{const a=i/36*tau;return [x,-.13+.42*sin(a)*(1-.18*max(0,-sin(a))),.6*cos(a)*(1-.42*max(0,sin(a)))]}),.0175,0xcfa968)
 },
 mouldstone(b){
  // The dark channels between the ribs are the impressions for the pour.
  const m=b.at(0,0,0,-.46)
  m.box('plain',0x66947e,0,-.26,0,1.12,.32,.8)
  for(const f of sides)m.box('plain',0x85ab90,f*.51,.06,0,.1,.14,.8)
  for(let i=0;i<4;i++)m.box('plain',0x94bfa5,0,.06,(i-1.5)*.24,.92,.14,.08)
  for(let i=0;i<3;i++)m.box('plain',0x305747,0,.06,(i-1)*.24,.92,.015,.16)
  for(let j=0;j<4;j++)m.tube('plain',0xc0dac4,Array.from({length:11},(_,i)=>[(j-1.7)*.26+i*.017,-.231+i*.026+.012*sin(i*1.2+j),.401]),t=>.003+.009*sin(t*PI),4)
 },
 wheelstone(b){
  // Leave a hole for the spindle. Fresh garnets still stand proud of the rim.
  lathe(b,'plain',0x774049,0,0,0,[[.102,.12],[.102,-.12],[.46,-.12],[.52,-.07],[.52,.07],[.46,.12],[.102,.12]],32)
  for(let i=0;i<21;i++){
   const a=i*2.4,r=.16+.28*((i*7)%19)/19
   garnet(b,r*cos(a),.12,r*sin(a),.05+.03*sin(i*3.1),a,i%3?0xb72d44:0xe3564d)
  }
 },
 concentrate(b){
  // Washed grains in a battered iron pan.
  lathe(b,'brass',0x353337,0,0,0,[[.001,-.21],[.31,-.21],[.53,.07],[.55,.12],[.5,.12],[.29,-.16],[.001,-.16]],24)
  lump(b,0,-.028,0,.47,.2,i=>i%3?0x453c2b:0x746743,.43)
  for(let i=0;i<17;i++){
   const a=i*2.4,r=.39*sqrt(i/17)
   garnet(b,r*cos(a),.17-r*.37,r*sin(a),.084+.022*sin(i*5),a,i%3?0xd3af56:0x807448)
  }
 },
 garnet(b){
  lump(b,-.1,-.12,-.08,.5,1.4,(i,k)=>[0x8b8a86,0x77767a,0x9b9790,0x6b6a6d][(i*3+k)%4],.86)
  for(const [x,y,z,r,a,c] of [[-.3,.1,.27,.17,.4,0x8c1226],[-.02,.2,.25,.21,1.7,0x9d1a2f],[.2,.02,.27,.14,2.6,0x7a0f20],[-.16,-.14,.38,.15,.9,0xa3203a],[.08,-.2,.38,.12,2.1,0x8c1226],[-.1,.28,-.02,.13,.3,0x7a0f20],[.3,.16,.02,.12,1.1,0x9d1a2f]])garnet(b,x,y,z,r,a,c)
  garnet(b,.42,-.36,.3,.26,.7,0xa81e35);garnet(b,.18,-.41,.5,.17,2.2,0x8c1226);garnet(b,-.45,-.41,.42,.17,1.2,0x951528)
 },
 soapstone(b){
  // Two blocks sawn square, and soft enough to have a bowl cut into the top one.
  const V=[0x9db8a2,0x8dab95,0xaac4ad]
  const block=(x,y,z,w,h,d,a,c)=>{const m=b.at(x,y,z,a),g=.035,P=(f,e,s,i)=>[f*(w/2-(i===0?0:g)),e*(h/2-(i===1?0:g)),s*(d/2-(i===2?0:g))]
   const quad=(i,p,s,col=c)=>m.face('plain',col,...p,s)
   for(const f of sides){quad(0,f>0?[P(1,-1,1,0),P(1,-1,-1,0),P(1,1,-1,0),P(1,1,1,0)]:[P(-1,-1,-1,0),P(-1,-1,1,0),P(-1,1,1,0),P(-1,1,-1,0)],.85);quad(2,f>0?[P(-1,-1,1,2),P(1,-1,1,2),P(1,1,1,2),P(-1,1,1,2)]:[P(1,-1,-1,2),P(-1,-1,-1,2),P(-1,1,-1,2),P(1,1,-1,2)],.97)}
   quad(1,[P(-1,1,1,1),P(1,1,1,1),P(1,1,-1,1),P(-1,1,-1,1)],1.12)
   // Bevels round the top, and up the corners.
   for(const f of sides){quad(3,f>0?[P(-1,1,1,2),P(1,1,1,2),P(1,1,1,1),P(-1,1,1,1)]:[P(1,1,-1,2),P(-1,1,-1,2),P(-1,1,-1,1),P(1,1,-1,1)],1.2);quad(3,f>0?[P(1,1,1,0),P(1,1,-1,0),P(1,1,-1,1),P(1,1,1,1)]:[P(-1,1,-1,0),P(-1,1,1,0),P(-1,1,1,1),P(-1,1,-1,1)],1.15);for(const e of sides){const t=[P(f,1,e,2),P(f,1,e,0),P(f,1,e,1)];quad(3,f*e>0?[...t,t[2]]:[t[1],t[0],t[2],t[2]],1.16);quad(3,f*e>0?[P(f,-1,e,2),P(f,-1,e,0),P(f,1,e,0),P(f,1,e,2)]:[P(f,-1,e,0),P(f,-1,e,2),P(f,1,e,2),P(f,1,e,0)],1.08)}}
   // Pale veins across the front.
   for(let k=0;k<4;k++){const u=(k*.37+x+.2)%1,l=.16+.12*((k*3)%4)/3;m.tube('plain',0xe4eee0,Array.from({length:8},(_,i)=>{const t=i/7;return [((u+(t-.3)*l*3)%1-.5)*0+(u-.5)*(w-.3)+(t-.5)*l*w,(k/3-.5)*h*.62+.07*h*sin(t*4+k*2)+(t-.5)*.09,d/2+.001]}),t=>.002+.011*sin(t*PI)*(.6+.4*sin(t*11+k)),4)}}
  block(-.05,-.3,0,1.05,.36,.66,.05,V[0]);block(.03,.04,-.02,.74,.32,.52,-.12,V[2])
  lathe(b,'plain',V[1],.03,.2,-.02,[[.21,.004],[.225,.012],[.2,.0],[.16,-.05],[.08,-.09],[.0001,-.1]],30)
 },
 goldOre(b){
  // Three pieces of milky quartz with native gold in the fractures.
  const quartz=(i,k)=>(i+2*k)%8===1?[0xffc845,'brass']:[0xffefd3,0xcba98c,0xe3cebd,0xbe9271][(i*3+k)%4]
  lump(b,-.26,-.2,0,.38,.43,quartz)
  lump(b,.32,-.23,.04,.3,2.9,quartz)
  lump(b,0,.18,-.08,.44,1.2,quartz,1.2)
  for(const [x,y,z,r] of [[-.34,-.06,.24,.15],[.22,-.26,.26,.13],[.16,.34,.18,.095],[-.06,.11,.24,.087],[.04,.45,-.16,.1]]){
   lump(b,x,y,z,r,x*7,(_,j)=>j>2?0xffdd64:0xdb8511,1,'brass')
  }
  b.tube('brass',0xf4af14,[[-.44,-.05,.16],[-.22,-.07,.335],[-.12,.06,.26],[.06,.12,.31],[.04,.25,.29],[.16,.34,.17],[.04,.435,-.17]],t=>.033+.017*sin(35*t),6)
 },
 silverOre(b){
  // Flattened silver leaves run along the planes of the dark host rock.
  const slate=(i,k)=>[0x445772,0x293447,0x63728c,0x2e425b,0x7488a4][(i+3*k)%5]
  for(const [x,y,z,r,a] of [[-.18,-.26,-.05,.49,.8],[.29,-.15,.09,.33,2.3],[-.17,.07,-.08,.42,1.35],[-.1,.29,-.13,.31,4.5]]){
   const m=b.at(x,y,z,a)
   lump(m,0,0,0,r,0,slate,.81)
   lump(m,0,r*.25,0,r,0,(i,k)=>(i+k)%3?0xc4dbee:0xf7ffff,.16,'brass')
  }
  for(let i=0;i<9;i++)lump(b,.28*cos(i*1.7),-.41+.075*sin(i),.31+.12*sin(i*3),.09,i,()=>0xe3efff,.3,'brass')
 },
 nickel(b){
  const rust=(i,k)=>(i*5+k)%7<2?[0xd9b060,'brass']:[0x8a4a26,0x6d3a20,0x9c5a2e,0x5a4038][(i*3+k)%4]
  lump(b,-.24,-.18,-.02,.4,1.1,rust);lump(b,.3,-.24,.05,.33,3.3,rust);lump(b,.02,.17,-.04,.31,5.2,rust);lump(b,.05,-.36,.42,.2,2.4,rust)
  for(let i=0;i<22;i++){const a=i*2.39996,x=-.24+.33*cos(a)*(.5+.5*sin(i)),z=.3+.06*cos(i*3),y=-.2+.24*sin(a),s=.028+.014*(i%3),m=b.at(x,y,z,a);for(const f of sides){m.face('brass',0xf0cf7a,...(f>0?[[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]]:[[s,-s,-s],[-s,-s,-s],[-s,s,-s],[s,s,-s]]),1.1);m.face('brass',0xd9b060,...(f>0?[[s,-s,s],[s,-s,-s],[s,s,-s],[s,s,s]]:[[-s,-s,-s],[-s,-s,s],[-s,s,s],[-s,s,-s]]),.9)}m.face('brass',0xf7dd96,[-s,s,s],[s,s,s],[s,s,-s],[-s,s,-s],1.2)}
 },
 nsteel(b){
  // Two bright bars and a third across them, with the maker's mark.
  const bar=(x,y,z,a,c)=>{const m=b.at(x,y,z,a),v=[];for(const f of[-1,1])for(const g of[-1,1])for(const e of[-1,1])v.push([f*(g<0?.54:.49),g*.095,e*(g<0?.165:.125)])
   const q=(i,l,o,p,s)=>m.face('brass',c,v[i],v[l],v[o],v[p],s);q(1,5,7,3,1);q(4,0,2,6,.8);q(5,4,6,7,.92);q(0,1,3,2,.88);q(3,7,6,2,1.16);q(0,4,5,1,.5)
   m.tube('brass',0x4b5a70,Array.from({length:17},(_,i)=>{const t=i/16*tau;return [.07*cos(t),.097,.07*sin(t)]}),()=>.007,4);for(const f of sides)m.tube('brass',0x4b5a70,[[f*.03,.097,-.05],[-f*.03,.097,.05]],()=>.006,4)}
  bar(0,-.28,-.2,.04,0xb4cdf0);bar(.02,-.28,.2,-.05,0xa6c1e6);bar(0,-.08,0,1.3,0xc4dcfb)
 },
 moosehide(b){pelt(b,[0x5a4030,0x4a3427,0x6d5140],0xd8c09a)},
 bearskin(b){pelt(b,[0x1d1a1b,0x2a2423,0x151314],0x6b4a34,{long:.09,claws:true})},
 yarrow(b){bunch(b,9,0x6f8449,(x,y,z,i)=>{umbel(b,[x,y,z],.15,34,{size:.034,dome:.22,rays:5});leaves(b,x*.75,y*.2-.02,z*.75,5,.17,.022,0x6d8a4a)})},
 hemlock(b){bunch(b,4,0x6b4358,(x,y,z,i)=>{for(let j=0;j<7;j++){const a=j*2.39996,d=j?.16*sqrt(j/7):0,X=x+d*sin(a),Z=z+d*cos(a),Y=y+.12-d*.3;b.tube('plain',0x7d8a58,[[x,y,z],[X,Y,Z]],()=>.009,4);umbel(b,[X,Y,Z],.062,12,{dome:.6,size:.026,heart:0xe6ecd2})}},{r:.034,high:.16,open:.36});for(let i=0;i<4;i++)lathe(b,'plain',0xd8c79a,.07*cos(i*1.6),-.56,.07*sin(i*1.6),[[.0001,0],[.05,.05],[.055,.12],[.03,.18]],10)},
 juniper(b){
  b.tube('bark',0x7a5a40,[[-.5,-.24,0],[-.15,-.06,.04],[.2,.08,0],[.5,.26,-.05]],t=>.032-.016*t,8)
  for(let i=0;i<34;i++){const t=i/33,x=-.42+.92*t,y=-.2+.45*t,a=i*2.39996,l=.2+.05*sin(i),m=b.at(x,y,.02,a),s=sin(i*1.3);for(let j=0;j<4;j++)m.tube('plain',[0x3f6b52,0x55826a,0x355c48][(i+j)%3],[[0,0,0],[.02*j-.03,.1*(s+.6)+.04*j,l*(.6+.1*j)]],q=>.011-.007*q,4)}
  for(let i=0;i<19;i++){const t=(i+.5)/19,a=i*2.1;ball(b,'plain',i%8===5?0x8aa86a:[0x33456f,0x4d6296,0x2a3a60][i%3],-.36+.8*t+.05*sin(a),-.16+.4*t+.12*cos(a)+.03,.14*sin(a+1)+.06,.058+.008*(i%3))}
 },
 willow(b){
  // Bark peeled off in strips, curled as it dried, pale on the inside.
  for(let i=0;i<9;i++){const a=i*2.39996,d=i?.15*sqrt(i/9)*1.5:0,m=b.at(d*cos(a),0,d*sin(a),a),R=.052+.012*(i%3),h=.46-.05*(i%4)
   for(const f of sides)band(m,'plain',12,(k,e)=>{const u=(k/12-.5)*4.4;return [[R*sin(u)*(f<0?.86:1),e?h:-h-.02*sin(i),R*cos(u)*(f<0?.86:1)],[f*sin(u),0,f*cos(u)],0,0,f>0?[0x8a6b2e,0x9c7a38,0x74602f][i%3]:0xe2bd84,e?1:.85]})}
  for(const y of[-.16,.13])for(const k of[0,1])b.cord(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [.285*cos(a),y+k*.032,.285*sin(a)]}),.017,0xcfa968)
 },
 gum(b){
  // Lumps of hard amber on a curl of birch bark.
  band(b,'plain',20,(i,e)=>{const u=(i/20-.5)*2.5;return [[e?.52:-.52,-.36+.34*(1-cos(u)),.46*sin(u)],[0,cos(u),-sin(u)],0,0,0xd9b98c,.86+.14*sin(i*2)]});band(b,'plain',20,(i,e)=>{const u=(i/20-.5)*2.5;return [[e?-.52:.52,-.385+.34*(1-cos(u)),.475*sin(u)],[0,-cos(u),sin(u)],0,0,0xe9e2d4,.9]})
  for(let i=0;i<13;i++){const a=i*2.39996,d=.29*sqrt(i/13),r=.105-.03*((i*3%5)/5),x=d*1.3*cos(a),z=d*.8*sin(a),m=b.at(x,-.27+r*.7+(i<4?.1:0),z,a*3);for(const [c,k,o] of [[0xb5651d,1,0],[0xe09a3c,.72,.32]])lathe(m,'brass',c,o*r*.4,o*r*.5,o*r*.3,[[.0001,-r*.8*k],[r*.75*k,-r*.6*k],[r*k,0],[r*.8*k,r*.55*k],[r*.3*k,r*.8*k],[.0001,r*.82*k]],7)}
 },
 poultice(b){
  // Bruised yarrow folded into a soft pad of linen, with a strip to tie it on.
  const pad=(y,w,d,h,c)=>{const n=40,rim=(a,o,Y)=>{const p=4,k=1/((Math.abs(cos(a))**p+Math.abs(sin(a))**p)**(1/p));return [w*o*k*cos(a),Y+.012*sin(a*5+y*20),d*o*k*sin(a)]}
   for(const [o0,y0,o1,y1,s]of[[.93,0,1,.35,.75],[1,.35,1,.65,.95],[1,.65,.93,1,1.05],[.93,1,.0001,1.06,1]])band(b,'plain',n,(i,e)=>{const a=i/n*tau;return [rim(a,e?o1:o0,y+h*(e?y1:y0)),e&&o1<.5?[0,1,0]:norm([cos(a),(e?y1:y0)-.4,sin(a)]),0,0,c,s]})}
  pad(-.36,.56,.42,.11,0xd9ccab);pad(-.25,.53,.4,.1,linen);pad(-.15,.5,.37,.1,0xe4d8ba)
  for(let i=0;i<46;i++){const a=i*2.39996,d=.31*sqrt(i/46);leaves(b,d*1.25*cos(a),-.04,d*.85*sin(a),3,.12,.032,[0x4c7a35,0x69944a,0x3d6330][i%3],.4)}
  umbel(b,[.1,.05,.06],.13,26,{size:.032});umbel(b,[-.17,.04,-.07],.1,18,{size:.03})
  band(b,'canvas',30,(i,e)=>{const a=i/30*tau;return [[-.3+(e?.09:-.09),-.17+.25*sin(a),.45*cos(a)],[0,sin(a),cos(a)],a*.4,e*.3,0x9b2f22]})
 },
 salve(b){
  // A turned box of maple with its lid leaning on it, and the salve amber inside.
  lathe(b,'oak',0xc9965a,0,-.42,0,[[.0001,.0],[.4,.0],[.44,.03],[.44,.3],[.42,.34],[.37,.34],[.36,.26]],44);lathe(b,'oak',0x7c4b2c,0,-.42,0,[[.441,.12],[.452,.14],[.441,.16]],44)
  lathe(b,'brass',0xc9812b,0,-.42,0,[[.36,.27],[.2,.3],[.06,.28],[.0001,.27]],40);ball(b,'brass',0xe0a04a,.12,-.13,.08,.06)
  const m=b.at(.18,.02,-.44);band(m,'oak',40,(i,e)=>{const a=i/40*tau,r=e?.45:.0;return [[r*cos(a),r*sin(a)*.95+.08,-.02+r*sin(a)*-.3],[0,.3,1],r*cos(a),r*sin(a),0xc9965a,e?.9:1.05]});for(const f of sides)band(m,'oak',40,(i,e)=>{const a=i/40*tau;return [[.45*cos(a),.45*sin(a)*.95+.08+(e?.03:0),-.02-.135*sin(a)+(e?-.09:0)],[cos(a)*f,sin(a)*f,0],a,e*.1,0xa8733e,.9]})
 },
 willowtea(b){
  // A tin mug of it, still steaming, with a strip of the bark in.
  lathe(b,'brass',0x9aa1a3,0,-.42,0,[[.0001,.02],[.3,.0],[.33,.03],[.36,.62],[.385,.65],[.36,.665],[.335,.62],[.32,.5]],40)
  for(const y of[.1,.52])lathe(b,'brass',0x71797c,0,-.42,0,[[.338+y*.045,y],[.352+y*.045,y+.012],[.34+y*.045,y+.026]],40)
  lathe(b,'spring',0x8a4f1c,0,-.42,0,[[.34,.54],[.0001,.545]],36);b.tube('brass',0x868d8f,[[.35,.1,0],[.53,.07,0],[.55,-.1,0],[.47,-.24,0],[.34,-.25,0]],()=>.032,8)
  for(let i=0;i<3;i++)band(b.at(-.08+.1*i,.16,.06*i-.05,i*1.4),'plain',8,(k,e)=>{const u=(k/8-.5)*3.6,R=.045;return [[R*sin(u),e?.3-.04*i:-.05,R*cos(u)],[sin(u),0,cos(u)],0,0,0x9c7a38,e?1:.8]})
  b.effect('smoke',0,.28,0,.2,0)
 },
 grease(b){
  // A stone crock with a cloth tied over it, and a lump on a leaf beside it.
  lathe(b,'lime',0xc9b28c,0,-.5,0,[[.0001,.0],[.3,.0],[.36,.06],[.4,.28],[.37,.5],[.3,.6],[.3,.66],[.34,.69]],40);lathe(b,'lime',0x6d4c33,0,-.5,0,[[.38,.4],[.374,.47],[.345,.545],[.305,.595]],40)
  band(b,'canvas',48,(i,e)=>{const a=i/48*tau;return [[(e?.36:.41+.035*sin(a*9))*cos(a),e?.21:.05+.03*sin(a*9+1),(e?.36:.41+.035*sin(a*9))*sin(a)],[cos(a),.2,sin(a)],a*.5,e*.3,0xb7a98a,e?1:.86+.1*sin(a*9)]});band(b,'canvas',48,(i,e)=>{const a=i/48*tau;return [[(e?.0001:.36)*cos(a),e?.235:.21,(e?.0001:.36)*sin(a)],[0,1,0],cos(a)*.4*(1-e),sin(a)*.4*(1-e),0xb7a98a]})
  for(const k of[0,1])b.cord(Array.from({length:33},(_,i)=>{const a=i/32*tau;return [.372*cos(a),.135+k*.026,.372*sin(a)]}),.017,0x7c4b2c)
 },
 charcoal(b){
  flask(b,0x23262b,{wax:0x3a3a3c,wide:1.05,mark:(b,R)=>{for(let i=0;i<14;i++){const a=i*2.39996,d=.1*sqrt(i/14),u=d*sin(a)/R,m=[R*sin(u),-.23+d*cos(a),R*cos(u)];ball(b,'plain',0x1b1c1f,...m,.022,6)}}})
  for(const [x,z,a,s]of[[.42,.18,.4,1],[-.42,.2,1.6,.85],[.3,.4,2.7,.7]]){const m=b.at(x,-.42,z,a);m.tube('bark',0x26272a,[[-.14*s,0,0],[0,.02,.01],[.15*s,.01,0]],t=>.075*s*(1+.1*sin(t*9)),7)}
 },
 tonic(b){
  flask(b,0x22735b,{wax:0xa63b21,wide:.84,mark:(m,r)=>{
   for(const [w,h] of [[.17,.053],[.053,.21]])m.box('plain',0x8e301d,0,-.23-h/2,r,w,h,.01)
  }})
 },
 laudanum(b){
  flask(b,0x763516,{wax:0x392023,label:0xf5cf8c,wide:.71,mark:(m,r)=>{
   for(const y of [-.32,-.14])m.box('brass',0x4d2120,0,y,r,.21,.02,.01)
   m.box('plain',0x491114,-.04,-.285,r,.03,.125,.01)
   m.box('plain',0x491114,0,-.29,r,.1,.03,.01)
  }})
 },
 cordial(b){
  flask(b,0x4a4f94,{wax:0x27315f,mark:(b,R)=>{for(let i=0;i<5;i++){const u=(i-2)*.16;ball(b,'plain',0x3b4d84,R*sin(u),-.25+.04*cos(i*2),R*cos(u),.035,8)}for(const f of sides)b.tube('plain',0x4c7a4e,[[0,-.3,R],[R*sin(f*.25),-.18,R*cos(.25)],[R*sin(f*.4),-.16,R*cos(.4)]],()=>.009,5)}})
  b.cord(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [.115*cos(a),.2,.115*sin(a)]}),.016,0xcfa968);for(let i=0;i<9;i++){const a=.2+i*.17;b.tube('plain',i%2?0x3f6b52:0x55826a,[[.11,.2,.03],[.11+.24*cos(a),.12+.2*sin(a)-.1,.1]],t=>.012-.008*t,4)}ball(b,'plain',0x46598c,.2,.16,.1,.05)
 },
 nightdrops(b){
  flask(b,0x1f3a63,{wax:0xc0a24a,wide:.8,label:0x14213f,mark:(b,R)=>{for(const [x,y,s]of[[0,-.22,.075],[-.12,-.15,.03],[.12,-.31,.03]]){for(let j=0;j<4;j++){const a=j/4*tau,p=(q,r)=>{const u=(x+r*sin(q))/R;return [(R+.002)*sin(u),y+r*cos(q),(R+.002)*cos(u)]};b.face('brass',0xf0cf6a,p(a,s),p(a-.785,s*.3),p(0,0),p(a+.785,s*.3))}}}})
 },
 surgeon(b){
  // A roll of leather laid open: linen, a bottle, and the bright things nobody likes to look at.
  for(let k=0;k<2;k++)b.face('canvas',k?0x5b3420:0x7a4a28,...(k?[[-.62,-.31,-.42],[.62,-.31,-.42],[.62,-.31,.42],[-.62,-.31,.42]]:[[-.62,-.3,.42],[.62,-.3,.42],[.62,-.3,-.42],[-.62,-.3,-.42]]),1)
  b.tube('canvas',0x6a3d22,[[-.66,-.24,-.42],[-.66,-.24,.42]],()=>.075,14);band(b,'canvas',2,(i,e)=>[[-.56+i*.56,-.285,e?-.03:.09],[0,1,0],i,e,0x9a6236])
  for(let i=0;i<6;i++){const x=-.48+i*.135,l=.3+.05*(i%3);b.tube('brass',0xc4cbd0,[[x,-.265,-.34+.05*(i%2)],[x,-.255,-.34+l]],t=>.019-(i%2?.014*t:.004*t),7);b.tube('oak',i%2?0x2d2019:0xb98247,[[x,-.258,-.34+l],[x,-.255,.05+l*.8]],()=>.026,8)}
  for(const f of sides)b.tube('brass',0xaab2b8,[[.42+f*.02,-.25,-.33],[.42+f*.05,-.25,-.02],[.42-f*.06,-.25,.2]],()=>.014,6),lathe(b.at(.42-f*.08,-.25,.26),'brass',0xaab2b8,0,0,0,[[.04,-.012],[.062,0],[.04,.012]],16)
  const q=b.at(.16,-.02,.26);lathe(q,'canvas',linen,0,-.26,0,[[.0001,0],[.12,0],[.125,.2],[.0001,.2]],26);band(q,'canvas',18,(i,e)=>{const a=i/18*tau;return [[.127*cos(a),e?-.13:-.19,.127*sin(a)],[cos(a),0,sin(a)],a,e,0x9b2f22]})
  const v=b.at(-.2,.0,.3);lathe(v,'brass',0x7a4a1c,0,-.29,0,[[.0001,0],[.085,0],[.09,.18],[.04,.25],[.04,.31]],20);lathe(v,'oak',0xb98a5c,0,.02,0,[[.036,0],[.036,.06],[.0001,.062]],12)
 }
})
export const drawn=k=>Object.hasOwn(make,k)
export function provision(kind){
 const b=new Mason()
 make[kind]?.(b)
 const root=b.finish(yard())
 return root
}
