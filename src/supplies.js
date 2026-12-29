import {Mason,sides,brass,tau} from './portsMason.js'
import {band,lathe,norm} from './timbers.js'
import {worn} from './portsIronwork.js'
import {yard} from './shipwright.js'
import {bolt} from './portsMarket.js'

// What goes in the pack besides tools: oil, wedges, bandages and stew. Drawn
// about a metre across and scaled to suit whoever is looking.
const {sin,cos,PI,sqrt,floor}=Math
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
  const bits=[[0xd9862f,.075],[0x7a3d22,.09],[0xe3cf94,.085],[0x6b8b3a,.05],[0x8a4426,.1],[0xd97b26,.06]]
  for(let i=0;i<34;i++){const a=i*2.39996,r=.095*sqrt(i),[c,s]=bits[(i*5+(i>>2))%6];const m=b.at(r*cos(a),-.02,r*sin(a),a*3);lathe(m,'plain',c,0,0,0,[[s*.9,-.01],[s,.02],[s*.86,.045],[s*.4,.06],[.0001,.058]],6+i%3)}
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
 powder(b){
  lathe(b,'oak',0x834722,0,-.49,0,[[.001,0],[.34,0],[.41,.45],[.34,.88],[.001,.88]],24)
  for(const y of [-.4,-.21,.1,.29])lathe(b,'brass',0x514738,0,y,0,[[.35,0],[.41,0],[.41,.064],[.35,.064]],24)
  lathe(b,'oak',0xe1c387,.13,.38,0,[[.066,0],[.073,.08],[.001,.08]],12)
 },
 shot(b){
  for(let i=0;i<3;i++)for(let x=0;x<3-i;x++)for(let z=0;z<3-i;z++)
   lathe(b,'brass',0x636568,(x-1+i*.5)*.34,-.25+i*.25,(z-1+i*.5)*.34,Array.from({length:13},(_,j)=>[.001+.174*sin(j*PI/12),-.174*cos(j*PI/12)]),18)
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
export const drawn=k=>Object.hasOwn(make,k)
export function provision(kind){
 const b=new Mason()
 make[kind]?.(b)
 const root=b.finish(yard())
 return root
}
