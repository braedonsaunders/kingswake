import * as T from 'three/webgpu'
import {skin} from './surfaces.js'
import {flock} from './gulls.js'
import {floatingPose} from '../shared/floatingDeck.js'
import {postDecks} from '../shared/seaDecks.js'
import {errand} from './errands.js'
import {given} from './throng.js'
import {outfit} from './wardrobe.js'
import {seeded} from '../shared/rules.js'
import {burning} from './flames.js'
import {rug,picture} from './prints.js'
import {makePerson} from './people.js'
import {Mason,sides,iron,brass,oak,honey} from './portsMason.js'
import {yard} from './shipwright.js'
import {dispose} from './boatwright.js'
import {drop} from '../shared/seaTalk.js'
import {nearPost} from '../shared/rovers.js'

const tar=0x312426,green=0x126065,gold=0xfec66b,red=0x992e26
const {abs,sin,cos,PI}=Math
// A narrow band of bubbles breaks up towards the lake. Share one small
// mask across all the landings, including the two sides of a hull.
let bubbles
function froth(){
 if(bubbles)return bubbles
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=96
 const c=canvas.getContext('2d')
 c.fillStyle='#dfefea';c.strokeStyle='#ebffff'
 for(let i=1;i<=940;i++){
  const x=128+126*sin(i*72.1),v=abs(sin(i*13.6)),y=14+v*v*(52+23*cos(.065*x))
  c.beginPath();c.arc(x,y,.64+2.3*abs(cos(i*.81)),0,2*PI)
  c.globalAlpha=(1-v*.87)*.67
  if(i%3)c.fill()
  else c.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return bubbles=new T.MeshBasicMaterial({name:'Waterline',map,transparent:true,depthWrite:false,side:T.DoubleSide})
}
// The wet strake runs through the troughs. Break up the line of scum
// with short streaks and trailing weed, leaving gaps between the flecks.
function wash(b,x,z,n){
 for(let i=0;i<n;i++){
  const q=i*37.47+z,a=x+.047*sin(q),v=z+i*.19
  if(sin(q*1.5)>.22){
   const h=.08+.15*abs(cos(q*.7))
   b.beam('plain',i%2?0x536633:0x3a4a2e,[a,.17,v],[a+.045,-h,v+.14*cos(q)],.047)
  }
  if(i%5)continue
  const r=.27+.18*abs(cos(q)),h=.031+.022*sin(q)
  b.face('foam',0xffffff,[a-.05,h,v],[a-.05,h,v+.98],[a+r,0,v+.98],[a+r,0,v],1,[0,1,1,1,1,0,0,0])
 }
}
// Weathered tops are separate from the tar below. Keep the grain running
// along each board, even where the hull narrows under the bow rail.
let dry,wet
function timber(){
 if(!dry){
  dry=skin(new T.MeshStandardMaterial({name:'Worn deck',vertexColors:true}),'timber',{unit:[2,2],tone:[.54,.49,.44],own:.32,bump:.48})
  wet=skin(new T.MeshStandardMaterial({name:'Wet deck',vertexColors:true}),'timber',{unit:[2,2],tone:[.32,.31,.3],own:.44,bump:.69,rough:.72})
 }
 return {worn:dry,wetwood:wet}
}
const boards=[0x8f8173,0x756861,0x8f7969,0x857666,0x967f6b,0x908179]
function planking(b,i,a,c,width,rise,broken){
 const z=i*21/16,end=z+21/16
 for(let j=-18;j<18;j++){
  const x=j*.32,l=x+.007,r=x+.313,mid=x+.16
  const seed=i*177+j*13.71,n=sin(seed),edge=abs(mid)
  const left=t=>Math.max(-width(t),Math.min(width(t),l))
  const right=t=>Math.max(-width(t),Math.min(width(t),r))
  if(edge>Math.max(width(a),width(c))+.16)continue
  const hole=broken&&(i>=2&&i<=3&&mid>.96||i>=-6&&i<=-4&&mid<-.64||edge>3.3&&abs(i)>5&&n>.15)
  if(hole){
   if(i!==2&&i!==-4||cos(seed*3)<-.75)continue
   // Splits run with the grain. Some boards snapped almost flush
   // with the rib, others still hang down into the hold.
   const dir=i===2?1:-1,t=dir>0?a:c,y=rise(t)-.039
   const length=.19+1.11*(.5+.5*sin(seed*4.87)),slope=.46*cos(seed*3.11)-.12
   const cuts=[l,l+.084+.051*n,r-.068+.037*cos(seed),r]
   for(let k=0;k<3;k++){
    const u=(cuts[k]+cuts[k+1])*.5,d=length*(.81+.37*cos(seed+k*8.03))
    const h=y+d*(slope+.074*sin(seed*7+k))
    b.beam(n<0?'wetwood':'worn',boards[abs(j)%6],[u,y,21*t],[u,h,21*t+dir*d],cuts[k+1]-cuts[k]-.004,.1)
    if(k===1&&n>0)b.beam('oak',honey,[u,h,21*t+dir*d],[u,h+.06*n,21*t+dir*(d+.22*n)],.031,.034)
   }
   continue
  }
  const seam=(i+j*5)%4===0,offset=seam?.018:0
  const up=.012+.003*sin(j*7),h=rise(a)+up,H=rise(c)+up
  const A=[left(a),h,z+offset],B=[left(c),H,end],C=[right(c),H,end],D=[right(a),h,z+offset]
  const u=.15*j,v=i*.6+sin(j),t=broken&&n>.04||edge>3.6&&n>.4?'wetwood':'worn'
  const col=boards[(j*7+132+Math.floor((i+j)/4))%boards.length]
  b.face(t,col,A,B,C,D,1,[u,v,u+.6,v,u+.6,v+.145,u,v+.145])
  if(broken||seam)b.face('oak',tar,D,A,[A[0],h-.11,z],[D[0],h-.11,z])
  if(!broken)b.face('plain',0x2f2927,[left(a)-.009,h-.009,z],[left(c)-.009,H-.009,end],[right(c)+.009,H-.009,end],[right(a)+.009,h-.009,z])
  if(abs(mid)>Math.min(width(a),width(c))-.23)continue
  if(seam&&abs(i)<9)for(const f of sides)b.round('plain',iron,mid+f*.08,h,z+.065,.017,.003,.017,5)
  if(n>.53&&abs(i)<9){
   const cut=(X,Z)=>[mid+X,h+.003+(H-h)*Z/1.3125,z+Z]
   b.face('plain',n>.8?0x655849:0xa89988,cut(-.087,.09),cut(-.078,.6+n*.36),cut(-.055,.42))
  }
 }
}
function weathered(b,x,y,z,w,d){
 const n=Math.ceil(w/.31),l=w/n
 b.box('plain',tar,x,y-.06,z,w,.045,d)
 for(let i=0;i<n;i++){
  const u=x-w/2+l*(i+.5),split=sin(i*29)*d*.33
  for(const f of sides){
   const length=d/2-f*split-.02,U=sin(i*2.89),V=cos(i*12.55),end=U+length*.42
   b.box('worn',boards[(i+(f>0?3:0))%6],u,y-.053,z+split/2+f*d/4,l-.014,.053,length,.82,[U,V,U,V+.14,end,V+.14,end,V])
  }
  if(!(i%2))b.round('plain',iron,u,y,z+split+.064,.014,.003,.014,6)
 }
}
// A ship that never puts to sea. Build the hull, rail and coach roof as a
// handful of batches. Everything is measured up from the waterline.
function hulk(b,paint,broken=false){
 const width=t=>5.8*(1-(t<0?.98:.35)*abs(t)**3),rise=t=>1.8+1.25*t**4
 const plank=(t,f,j)=>[f*width(t)*(.68+.32*Math.sin(j*.157)),rise(t)*j/10-(1-j/10)*2,t*21]
 for(let i=-16;i<16;i++){
  const a=i/16,c=(i+1)/16
  for(const f of sides){
   for(let j=0;j<10;j++){
    const A=plank(a,f,j),B=plank(c,f,j),C=plank(c,f,j+1),D=plank(a,f,j+1)
    b.face('hull',j<5?tar:j===8?gold:j===9?paint:j%2?0x683a26:0x75462a,...(f===1?[B,A,D,C]:[A,B,C,D]))
    if(j===7||j===9)b.beam('oak',tar,D,C,.17)
   }
   const u=plank(a,f,10),v=plank(c,f,10),up=([x,y,z])=>[x,y+.92,z]
   if(abs(i+.5)>2&&(!broken||cos(i*2.76+f)<.28)){
    b.beam('oak',paint,u,up(u),.145)
    b.beam('oak',honey,up(u),up(v),.16)
   }
  }
  planking(b,i,a,c,width,rise,broken)
 }
 for(const f of sides)for(let i=-18;i<18;i+=2){
  const w=b.at(f*(width((i+1)/21)*.94+.02),0,i+1,f>0?0:PI)
  wash(w,0,-1,11)
 }
 for(const f of sides)b.box('oak',paint,0,-1,f*20.93,f>0?7.5:.45,4,.24)
}
function festoon(b,x,y,a,z,h,c){
 const n=18
 let last
 for(let i=0;i<=n;i++){
  const u=i/n,p=[x,y+(h-y)*u-1.7*sin(u*PI),a+(z-a)*u]
  if(last){
   b.beam('plain',tar,last,p,.048)
   const q=[x,(p[1]+last[1])*.5-.9,(p[2]+last[2])*.5]
   b.face('canvas',i%3===0?red:i%3===1?gold:c,last,p,q)
   b.face('canvas',i%3===0?red:i%3===1?gold:c,p,last,q)
  }
  last=p
 }
}
function board(b,name){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=176
 const c=canvas.getContext('2d')
 c.fillStyle='#172c30';c.fillRect(0,0,1024,176)
 c.strokeStyle='#da9e55';c.lineWidth=5;c.strokeRect(9,9,1006,158)
 c.fillStyle='#ffe8ac';c.textAlign='center';c.textBaseline='middle';c.font='bold 100px Cinzel, Georgia, serif'
 c.fillText(name.toUpperCase(),512,97,935)
 for(const f of sides){
  const a=b.at(f*4.13,5.56,0,f*PI/2)
  a.box('oak',tar,0,-.07,0,9.6,1.72,.25)
  a.face('letters',0xffffff,[-4.7,0,.13],[4.7,0,.13],[4.7,1.59,.13],[-4.7,1.59,.13],1,[0,0,1,0,1,1,0,1])
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x55361e})
}
// Leave daylight through the lower lights. Each casement has a sill on
// both sides and iron pins through the corners of the frame.
function casement(w,x,y,z,width,height){
 w.box('glass',0xc0b899,x,y,z,width,height,.027)
 for(const f of sides){
  w.box('oak',oak,x+f*width/2,y-.05,z,.09,height+.14,.17)
  w.box('oak',honey,x,y+(f>0?height:-.08),z,width+.21,.09,.29)
  for(const h of [.06,height-.08])w.box('brass',iron,x+f*width/2,y+h,z,.054,.056,.19)
 }
 w.box('oak',honey,x,y+height*.48,z,width,.044,.082)
 for(const f of sides)w.box('oak',oak,x+f*width/6,y,z,.042,height,.09)
}
// The cork line hangs slack between its two pegs.
function net(b){
 const knot=(i,j)=>[i*.18,3.26-j*.127-(.25+j*.037)*(1-i*i/100),.064*sin(i*.82+j*.4)]
 for(let i=-10;i<=10;i++){
  if(!(i%2)){
   const [x,y,z]=knot(i,0)
   b.round('oak',honey,x,y-.053,z,.048,.11,.051,6)
   if(i<10)b.tube('plain',tar,[knot(i,0),knot(i+2,0)],.02,4)
  }
  for(let j=0;j<5;j++)if(!((i+j)%2))for(const f of sides){
   if(abs(i+f)<=10)b.tube('plain',0x947453,[knot(i,j),knot(i+f,j+1)],.009,4)
  }
 }
}
function cards(b){
 b.box('oak',tar,0,.653,0,1.85,.1,1.02)
 b.box('canvas',0x145042,0,.753,0,1.74,.018,.93)
 for(const f of sides){
  b.box('worn',oak,0,.393,.85*f,1.92,.082,.39)
  for(const k of sides){
   b.box('oak',tar,.72*k,0,.85*f,.13,.4,.29)
   b.box('oak',oak,.77*k,0,.39*f,.125,.66,.13)
   const hand=b.at(k*.41+.032*f,.772,.29*f,.21*f*k-.13*f)
   for(let i=-1;i<2;i++){
    const card=hand.at(.067*i,.004*(i+1),.016*i*i*f,.28*i*f)
    card.box('plain',0xf7e6c2,0,0,0,.099,.003,.146)
    for(const j of sides)card.at(.017*j,.003,.034*j,PI/4).box('plain',k*f===i?red:tar,0,0,0,.024,.002,.024)
   }
   for(let j=0;j<3;j++)hand.round('brass',0xcd9347,.055*j-.08,.001,-.15*f,.027,.012*(2+j+k),.027,10)
  }
  b.put('tankard',.73*f,.773,-.14*f,f)
 }
 b.put('candlestick',.12,.773,.03,0,.84)
 b.box('plain',0xd4bb9c,-.13,.773,0,.1,.064,.155)
 b.box('plain',0x8f2015,-.13,.837,0,.093,.004,.148)
}
function taproom(b){
 const r=b.at(0,1.8,0)
 weathered(r,0,.084,0,7.55,18.9)
 rug(r,'kilim',0,.09,-.85,2.54,9.7)
 cards(r.at(2.38,.084,-3.4))
 weathered(r,-2.79,.22,-3.48,1.38,2.52)
 for(const f of sides){
  net(r.at(f*3.33,0,-3.89,PI/2))
  r.put('barrel',f*3.08,.086,4.62,.12*f,.89)
  r.put('bottle',f*3.08,.862,4.62)
 }
 // A tally cut on the old mast for every unpaid round.
 const mast=r.at(1.47,0,-2.14,-.62)
 mast.round('oak',oak,0,.08,0,.228,3.36,.228,16)
 for(const y of [.14,.34,2.06,3.1])mast.round('plain',iron,0,y,0,.24,.078,.24,16)
 for(let i=0;i<6;i++){
  const y=.84+.152*i
  for(let j=-2;j<2;j++)mast.at(0,y,0,.2*j).beam('plain',0xbf8e56,[0,0,.228],[.013,.104,.228],.011)
  mast.beam('plain',honey,[-.091,.024,.219],[.065,.081,.233],.014)
 }
 // Spilled ale follows the seams in the floor.
 for(let i=0;i<15;i++){
  const x=2.19+.23*sin(i*2),z=1.86+.28*cos(i*7),d=.04+.32/(1+i*.28),y=.087+i*.00023
  r.face('worn',0x604b42,[x-.043,y,z-d],[x-.07,y,z+d],[x+.047,y,z+d*.67],[x+.035,y,z-d*.6])
 }
 r.box('oak',0x884727,0,3.51,0,7.68,.2,19)
 for(const z of [-8,-5.6,-2.6,0,2.6,5.4,8]){
  r.box('oak',tar,0,3.22,z,7.68,.3,.23)
  for(const f of sides){
   r.beam('oak',oak,[f*3.66,2.4,z],[f*2.84,3.26,z],.18)
   if(z)r.lamp(f*2,3.21,z,.98,{glow:2.3})
  }
 }
 for(const f of sides){
  r.box('oak',oak,0,0,f*9.5,7.67,5.47,.22)
  r.box('oak',0x713622,f*2.43,0,5.4,2.77,3.46,.2)
  r.box('oak',tar,f*1.07,0,5.4,.19,2.67,.31)
  picture(r.at(0,0,5.25,PI),f<0?'pilot':'hanging',f*2.39,1.66,0,1.38,1.94)
  const t=r.at(f*2.39,.05,2.85)
  t.put('roundtable',0,0,0,0,.78)
  for(const k of sides){
   t.put('stool',0,0,k*.87)
   if(f>0&&k<0)t.put('bottle',.29,.85,-.15,.32,.86,null,0,PI/2)
   else{
    t.put('bowl',0,.79,k*.32)
    t.put('tankard',k*.26,.79,k*.27,k)
   }
  }
  t.put('loaf',.18,.79,0,1,.7)
  t.put('candlestick',-.28,.79,0,.6,.82)
  const a=r.at(f*2.63,.08,7.76)
  for(let i=-1;i<=1;i++)a.put(i?'crate':'barrel',0,0,i*.85,i*.1,.93)
  a.put('sack',.04,.432,.86,0,.76)
 }
 r.box('oak',tar,0,2.6,5.4,2.23,.92,.27)
 // A chart table behind the partition. No two captains agree on the course.
 const back=r.at(0,0,9.34,PI)
 picture(back,'chart',0,1.92,0,3.5,2.1)
 r.box('oak',oak,0,.03,8.57,3.08,.91,.82)
 r.box('deck',honey,0,.94,8.57,3.25,.12,1)
 for(const [k,x] of [['compass',-.6],['gold',.94],['lantern',-1.19]])r.put(k,x,1.06,8.56,x*.35)
 r.put('ledger',.41,1.09,8.56,.25,1,null,0,PI/2)
 r.effect('halo',-1.19,1.34,8.56,2.1)
 r.put('brazier',-2.86,.09,-5.73,0,1.04)
 r.fire(-2.86,1.06,-5.73,.49,.56,{halo:2.48})
 r.round('plain',iron,-2.86,1.75,-5.73,.6,.54,.18)
 r.round('plain',iron,-2.86,2.27,-5.73,.18,1.4)
 const bar=r.at(0,0,-7)
 bar.box('oak',oak,0,.04,0,6.52,1,.72)
 bar.box('deck',honey,0,1.04,0,6.78,.15,.99)
 for(let i=-7;i<=7;i++){
  bar.box('oak',i%2?green:0x184649,i*.43,.09,.37,.4,.91,.06)
  bar.put(i%3?'tankard':'bowl',i*.39,1.19,.13+.12*cos(i*9),i)
 }
 for(const y of [.16,.9])bar.box('oak',honey,0,y,.43,6.54,.09,.08)
 for(let i=0;i<3;i++){
  const h=.68+i*.72
  bar.box('oak',honey,0,h,-2.12,6.95,.12,.45)
  for(let j=-9;j<=9;j++)bar.put(['pitcher','bottle','jar','bottle','mug'][(j+10+i)%5],j*.345,h+.12,-2.1,j,.85+.2*sin(i*4+j))
 }
 bar.put('stockpot',2.52,1.19,-.16,0,.72)
 bar.put('keg',-2.52,1.19,-.12,0,.67)
}
function tavern(b){
 hulk(b,green)
 taproom(b)
 for(const f of sides){
  const w=b.at(f*3.82,1.8,0,f*PI/2)
  w.box('oak',tar,0,3.36,0,20,.26,1.1)
  w.box('oak',green,0,3.57,0,19,1.86,.2)
  for(let i=-4;i<=4;i++){
   const x=i*2.1
   w.box('oak',tar,x-1.05,0,.04,.17,5.4,.26)
   w.box('oak',green,x,2.38,0,2.1,1.02,.22)
   if(!i)continue
   w.box('oak',green,x,0,0,2.1,.88,.2)
   for(const k of sides)w.box('oak',green,x+k*.91,.88,0,.3,1.5,.2)
   casement(w,x,.88,0,1.5,1.5)
   if(abs(i)>2)casement(w,x,3.94,.14,1.5,1.07)
   if(abs(i)%2)w.lamp(x-.94,2.87,.31,1.4)
  }
  for(let i=0;i<7;i++){
   const u=i/7
   b.beam('slate',i%2?0x43525a:0x3a464f,[f*4.52*u,9.35-u*2.13,-10],[f*4.52*u,9.35-u*2.13,10],.81,.42)
  }
  for(const z of [-12,12]){
   if(f>0)b.round('oak',tar,0,1.7,z,.31,z<0?17:13,.15)
   b.beam('oak',honey,[0,z<0?16:13,z],[f*4,z<0?16:13,z],.19)
   b.beam('plain',tar,[0,z<0?17:14,z],[f*4.6,2.42,z+f*3],.058)
   b.put('barrel',f*2.65,1.98,z,0,1.4)
   b.put('coil',f*3.24,2.13,z+1.44)
  }
  festoon(b,4*f,16,-12,12,13,green)
  for(const z of [-4,4]){
   b.round('oak',tar,f*5.84,-.15,z,.34,2.4)
   for(const y of [.65,1.22,1.93])b.round('brass',iron,f*5.84,y,z,.36,.12)
  }
 }
 b.round('brass',iron,1.6,8,5,.53,4.4)
 for(const y of [9,11.9,12.4])b.round('brass',brass,1.6,y,5,.58,.16)
 b.beam('oak',red,[-3,17.7,-12],[3,17.7,-12],.17)
 b.round('oak',red,0,18,-12,.55,1.9,.78)
 for(const y of [18.05,19.66])b.round('brass',gold,0,y,-12,.79,.19)
}
function fort(b){
 // The stone foot follows the shoal. The upper works are timber.
 b.facets('rock',0x756f6a,0,-6.8,0,16,8.6,12,11)
 b.facets('stone',0xac9982,0,1.7,0,12,7.5,11.2,12)
 for(let i=0;i<12;i++){
  const w=b.at(0,0,0,(i+.5)*PI/6)
  w.box('stone',0xb0a594,0,9.15,10.15,5.67,1.05,1.3)
  w.box('oak',tar,0,5,11.05,2.4,2.3,.26)
  w.box('oak',honey,0,4.87,11.19,2.72,.25,.49)
  w.tube('plain',iron,[[0,6,11],[0,6.3,13.36]],.46,12)
  w.tube('brass',brass,[[0,6.26,13.03],[0,6.29,13.25]],.52,12)
  for(const x of [-1.9,1.9])w.box('stone',0xb0a594,x,10.16,10.15,1.66,1.17,1.3)
  if(i%2)w.lamp(0,9.06,10.96,2)
 }
 b.facets('oak',red,0,9,0,5,6.5,4.9,8)
 for(let i=0;i<8;i++){
  const w=b.at(0,0,0,(i+.5)*PI/4)
  casement(w,0,12.6,4.63,2.4,1.5)
  for(const x of [-1.37,0,1.37])w.box('oak',tar,x,12.15,4.64,.13,2.4,.1)
 }
 b.facets('slate',0x394156,0,15.44,0,6.3,5.6,.48,8)
 b.round('oak',tar,0,20,0,.24,9,.13)
 b.box('canvas',red,3,25,0,6,3,.08)
 b.box('canvas',gold,3,26.3,0,6,.35,.12)
}
function market(b){
 hulk(b,0x462151)
 for(const f of sides){
  for(const z of [-13,13])b.round('oak',tar,f*2.8,1.8,z,.2,11,.12)
  festoon(b,f*2.8,12.6,-13,13,12.6,green)
  for(let i=-2;i<=2;i++){
   if(!i)continue
   const w=b.at(2*f,1.8,i*4.34,PI*f/2),paint=i<0?red:0x573069
   w.box('oak',oak,0,0,1,4,1,1.4)
   w.box('deck',honey,0,.98,1,4.2,.15,1.63)
   for(const x of [-2,2]){
    w.round('oak',oak,x,0,1.9,.1,3.42)
    w.lamp(x,3.15,2,1.2)
   }
   for(let k=-4;k<=4;k++){
    const x=k*.49,c=k%2?paint:0xffedc4
    w.beam('canvas',c,[x,4.46,-2],[x,3.39,2.46],.49,.14)
    w.box('canvas',c,x,2.98,2.46,.49,.46,.12)
   }
   if(i*f<0)net(w.at(0,.18,2.24))
   // Give the seller a step above the cargo. Keep the tall goods
   // at the ends where they don't hide the hands taking payment.
   w.box('worn',oak,0,0,2.08,2.68,.19,.55)
   const end=i*f>0?1:-1
   w.put(i<0?'barrel':'sack',-1.57*end,1.13,1.24,.35,.87)
   w.put(i<0?'bolts':'fishbasket',1.35*end,1.13,1.28,-.27,1.04)
   w.put(abs(i)===1?'scale':'handbasket',.87*end,1.13,.88,.07,.88)
   w.put('ledger',-1.31*end,1.159,.64,.15,1,null,0,PI/2)
   if(i>0)for(let j=0;j<4;j++)w.put('trout',1.52*end,1.175,.37+j*.17,.13*cos(j),.92,null,PI/2)
   else for(let j=0;j<3;j++)w.put('bottle',1.51*end+.14*sin(j*4),1.13,.48+.17*j,j,.88)
   for(let j=-2;j<=2;j++){
    const u=j*.42-.24*end,v=.42+.1*sin(j*11+f)
    if(i<0){
     for(const k of sides)w.round('plain',iron,u+k*.087,1.13,v,.048,.076,.04,7)
     w.beam('brass',iron,[u-.087,1.17,v],[u+.087,1.17,v],.027)
    }else for(let k=0;k<3;k++)w.round('plain',iron,u+k*.082,1.13,v,.046,.076,.04,7)
    w.round('brass',0xbf8756,u+.055*cos(j),1.13,1.14+.07*sin(j),.033,.06+.016*j,.033,9)
   }
  }
 }
}
function jail(b,open){
 hulk(b,0x344e69)
 b.box('oak',tar,0,6.39,0,7.86,.31,23)
 for(const f of sides){
  const w=b.at(f*3.65,1.8,0,PI*f/2)
  b.box('oak',tar,0,1.74,f*6.35,4.72,4.9,10.2)
  b.box('oak',oak,0,1.8,f*1.23,7.51,4.62,.18)
  b.lamp(f*2.85,4.7,0,1.45)
  for(let i=-4;i<=4;i++){
   if(!i)continue
   const x=i*2.54
   w.box('oak',0x4f3326,x,.01,-1.23,2.55,4.62,.15)
   w.box('oak',tar,x-1.22,.01,-.57,.18,4.62,1.54)
   w.box('oak',tar,x,3.28,-.57,2.54,1.34,1.54)
   w.put('sack',x+.68,.13,-.7,i,.7)
   if(i%2)w.lamp(x,3,-.96,.88)
   if(!open){
    for(let j=-4;j<=4;j++)w.round('plain',0x392f29,x+j*.23,0,.21,.043,3.42)
    for(const y of [.06,1.46,3.23]){
     w.box('plain',iron,x,y,.21,2.35,.096,.13)
     for(let k=-4;k<=4;k+=2)w.box('brass',0x747070,x+k*.23,y+.023,.29,.049,.05,.034)
    }
    for(const y of [.41,2.78]){
     w.round('plain',iron,x-1.08,y,.26,.081,.28)
     w.box('plain',iron,x-.94,y+.09,.25,.35,.096,.095)
    }
    w.box('plain',0x393431,x+.92,1.25,.32,.22,.29,.15)
    w.box('plain',0x14100d,x+.92,1.33,.401,.026,.07,.017)
    w.tube('brass',0x9e8061,[[x+.92,1.41,.393],[x+.92,1.41,.413]],.047,10)
    w.tube('plain',0x18100e,[[x+.92,1.41,.412],[x+.92,1.41,.418]],.022,10)
   }
  }
  for(const z of [-10,10]){
   if(f>0){
    b.box('oak',0x37405b,0,6.64,z,4.6,3.55,4)
    b.box('slate',tar,0,10.18,z,5,.4,4.6)
   }
   casement(b.at(2.34*f,8.38,z,PI*f/2),0,0,0,2.2,1.12)
  }
 }
 const rack=b.at(0,2.09,13.6)
 rack.box('oak',oak,0,0,0,.21,2.1,.21)
 rack.box('oak',honey,0,1.84,0,1.65,.21,.18)
 rack.lamp(-.53,1.86,0,1.08)
 rack.tube('brass',brass,Array.from({length:17},(_,k)=>[.47+.14*cos(k*PI/8),1.69+.14*sin(k*PI/8),-.12]),.02,7)
 for(let i=-1;i<=1;i++){
  const x=.47+i*.091,y=1.23+i*.047
  rack.tube('brass',iron,Array.from({length:13},(_,j)=>[x,1.58+.052*cos(j*PI/6),-.14+.052*sin(j*PI/6)]),.012,7)
  rack.round('brass',iron,x,y,-.14,.017,1.54-y)
  for(const h of [.026,.066])rack.box('brass',iron,x+.021,y+h,-.14,.065,.021,.031)
 }
 b.round('oak',tar,0,6.5,0,.22,14,.12)
 b.box('canvas',open?0xffffff:0x244a85,2.5,17,0,5,3,.08)
}
function gate(b,open){
 for(const f of sides){
  const w=b.at(0,0,15*f)
  // A cross-laid crib full of stone, above it an open gun platform.
  for(let j=0;j<5;j++){
   const y=-.84+j*.54
   for(const k of sides){
    w.beam('hull',j<3?tar:oak,[3.86*k,y,-4.9],[3.86*k,y,4.9],.38,.28)
    w.beam('hull',j<3?tar:honey,[-4.36,y+.23,4.38*k],[4.36,y+.23,4.38*k],.29,.36)
   }
  }
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const h=sin(i*31+j*8.4),t=cos(j*2-i*.78)
   w.facets('rock',h<0?0x817f80:0xad9987,i*.81+.13*h,-.9,j*.95,.78,2.65+.24*t,.47+.12*h,6)
  }
  for(const k of sides){
   const logs=w.at(4.08*k,0,0,k>0?0:PI)
   wash(logs,.09,-4.26,46)
   for(let j=-4;j<=4;j++){
    logs.facets('rock',j%2?0x88796f:0xa5a095,-.32,-.15,j*.93,.46,1.56+.17*cos(j*8),.44,7)
    if(!(j%2)){
     logs.round('hull',tar,.21,-1.27,j*1.06,.21,3.24)
     for(const h of [.66,1.43])logs.round('plain',iron,.21,h,j*1.06,.23,.13)
    }
   }
  }
  w.box('worn',oak,0,1.8,0,f>0?4.93:8.75,.2,9.42)
  // Both end links bear on an iron pin through the two cheeks.
  for(const k of sides){
   w.box('hull',tar,k*.62,1.85,-4.36*f,.46,2.13,.68)
   w.beam('oak',oak,[k*.62,2,-3*f],[k*.62,3.55,-4.29*f],.38)
   for(const y of [2.1,3.73])w.box('plain',iron,k*.62,y,-4.36*f,.52,.16,.74)
  }
  w.tube('plain',iron,[[-1.07,3.25,-4.36*f],[1.07,3.25,-4.36*f]],.16,12)
  for(const k of sides){
   for(const z of [-3.05,3.05]){
    w.box('oak',tar,k*2.08,2,z,.41,8.04,.41)
    w.box('oak',red,k*2.08,7.81,z,.56,1.8,.56)
    for(const y of [2.1,5.7,8.24,9.55])w.box('plain',iron,k*2.08,y,z,.62,.22,.6)
    w.beam('oak',oak,[-k*2.06,2.2,z],[k*2.06,6.48,z],.24)
   }
   w.beam('oak',oak,[k*2.05,2,-3],[k*2.05,7,3],.3)
   w.beam('oak',oak,[k*2.05,7,-3],[k*2.05,2,3],.3)
   w.box('oak',red,k*2.13,6.41,0,.35,.59,6.73)
   w.box('canvas',open?green:red,k*2.34,7.3,0,.083,2.02,3.14)
   w.box('canvas',gold,k*2.39,7.6,0,.06,.12,3.09)
   w.put('navalgun',k*1.11,6.9,2.8*f,f===1?0:PI,1.14)
   w.lamp(k*2.69,6.45,2.85,1.57)
  }
  w.box('deck',honey,0,6.57,0,6.65,.31,7.75)
  w.box('oak',tar,0,9.8,0,6.65,.43,7.74)
  for(const k of sides)for(const z of [-3.05,3.05]){
   w.box('oak',oak,k*2.59,10.2,z,.33,5.02,.33)
   w.beam('oak',honey,[k*2.59,13.5,z],[k*1.14,15.2,z],.24)
  }
  w.facets('slate',0x3a4149,0,15,0,5.98,3.02,.28,4)
  w.put('brazier',0,10.21,0,0,3.05)
  if(!open)w.fire(0,13.04,0,1.85,2.43,{n:11,sparks:true,smoke:.46,halo:9})
  else w.box('canvas',green,0,12.1,0,4.9,1.76,.08)
 }
 if(!open)for(let i=-12;i<=12;i++){
  const z=i*.867,y=1.25+.0184*z*z
  b.tube('brass',iron,Array.from({length:13},(_,k)=>[i%2?.34*cos(k*PI/6):0,y+(i%2?0:.34*cos(k*PI/6)),z+.69*sin(k*PI/6)]),.135,7)
 }
}
function wreck(b,open){
 hulk(b,red,true)
 b.beam('oak',tar,[0,2,-9],[3,13,-12],.49)
 b.beam('oak',honey,[-6,8,-10],[9,10,-11],.32)
 b.beam('oak',tar,[0,2,7],[-7,5,14],.45)
 for(const f of sides)for(let i=-5;i<=5;i++){
  if(!i)continue
  const x=f*(3.6+.13*i+.32*sin(i*3+f))
  b.beam('oak',oak,[x,1.65,i*2],[x*1.28,3.82+sin(i*3.6+f),i*2+.6],.23)
 }
 for(const i of [-1,1,2,3])b.put(i%2?'barrel':'crate',-2.57+.46*cos(i*3.5),1.84,i*1.71,i*.72,1.23,null,0,i===2?.43:0)
 for(const f of sides){
  for(let i=0;i<12;i++){
   const x=f*(1.63+i*.29),z=f*(3.7+cos(i*2.21)*.59)
   if(i%3)b.beam('worn',i%2?tar:oak,[x,1.57,z],[x+.78*cos(i),1.96+.86*abs(sin(i*4)),z+f*(1.3+i*.17)],.19,.12)
   for(let j=0;j<4;j++){
    const a=x+.17*cos(j*4),v=z+.05*j
    const strand=[[a,1.84,v],[a+.13*cos(j),1.64,v+.13],[a+sin(i+j)*.21,1.31,v+.22],[a+.31*sin(j),.96,v+.32]]
    b.tube('plain',j%2?0x374831:0x465323,strand,.023,4)
   }
  }
  b.beam('hull',tar,[f*1.19,1.36,f*3.26],[f*4.91,1.56,f*3.26],.32)
  b.put('coil',f*2.3,1.85,f*2,.6)
 }
 if(!open){
  b.put('case',1.2,1.95,-1,.17,2.6)
  for(let i=0;i<19;i++){
   const x=1.2+sin(i*6.48)*.23,z=-1+.28*cos(i*1.84)
   b.round('brass',i%2?0xb48c50:0x927048,x,2.861+i*.001,z,.041,.012,.04,9)
  }
 }
}
function gangplanks(b,deck){
 const {edge,berth}=deck
 for(const f of sides){
  const y=deck.floor(edge*f,0)
  for(let i=-3;i<=3;i++){
   b.box('worn',boards[(i+4)%6],f*(edge+1.64),y-.135,i*.245,4.06,.15,.229)
   for(const k of sides)b.round('plain',iron,f*(edge+1.64)+1.58*k,y+.016,i*.245,.024,.006,.024,7)
  }
  for(const k of sides){
   const z=k*.88
   for(let i=0;i<=3;i++){
    const x=f*(edge+i*1.12)
    b.round('oak',tar,x,y-.6,z,.081,1.61)
    for(const h of [.53,.91])b.round('oak',honey,x,y+h,z,.092,.07)
    if(i===3)b.lamp(x,y+1.51,z,1,{glow:2})
   }
   for(const h of [.58,.95])b.beam('oak',honey,[f*edge,y+h,z],[f*berth,y+h,z],.057)
   b.beam('oak',tar,[f*edge,y-.22,z],[f*berth,y-.22,z],.24)
  }
  if(deck.id==='keep'||deck.id==='boom'){
   const fort=deck.id==='keep',x=fort?14:3.75
   b.box('hull',tar,f*x,1.65,0,fort?4.1:2.59,.3,fort?12:9)
   weathered(b,f*x,2,0,fort?4.1:2.59,fort?12:9)
   for(const z of [-3,-1,1,3])b.round('hull',tar,f*(edge-.4),-1.5,z,.33,3.18)
   wash(b.at(f*edge,0,0,f>0?0:PI),0,-4,43)
   if(fort){
    b.put('keg',x*f,2,-5.3)
    b.put('case',(x-.93)*f,2,-5.22,.12,1.7)
    b.put('navalgun',x*f,2,4.6,PI*f/2,.92)
   }else b.put('capstan',x*f,2,-3.95,0,.69)
   for(const k of sides){
    b.round('hull',tar,f*edge,-1.6,4*k,.27,4.5)
    b.put('coil',f*(edge-.4),2,3*k)
   }
  }
 }
}
// Resolve the slope along the sightline and across it. A walker keeps
// most of the horizon level even when the deck is rolling hard.
export function leanAtPost(camera,q,time){
 const p=floatingPose(postDecks.get(q.floatPost),time),a=q.yaw-p.yaw
 camera.rotation.x+=(p.pitch*cos(a)+p.roll*sin(a))*.3
 camera.rotation.z+=(p.roll*cos(a)-p.pitch*sin(a))*.3
}
function hanging(view){
 const list=view.pendants=[]
 view.history=Array.from({length:4},()=>({...view.deck}))
 for(const f of sides){
  const b=new Mason()
  b.round('plain',iron,0,-.57,0,.019,.59)
  b.lamp(0,-.48,0,1.1,{glow:2.45})
  const lamp=finish(b)
  lamp.position.set(1.39*f,5.05,-5.6)
  view.root.add(lamp);list.push(lamp)
  const rail=new Mason()
  for(const k of sides){
   rail.round('plain',iron,k*.35,-.65,0,.016,.67)
   rail.put('tankard',k*.35,-.82,0,.05,1.05)
  }
  rail.beam('oak',honey,[-.47,-.64,0],[.47,-.64,0],.046)
  const rack=finish(rail)
  rack.position.set(2.31*f,5.01,-8)
  view.root.add(rack);list.push(rack)
 }
}
function swing(view,time){
 let i=0
 for(const o of view.pendants){
  const k=1.3+i*.12,lag=.36+i*.05
  // The lower the hook, the later it follows the change of roll.
  const then=floatingPose(view.history[i++],time-lag)
  o.rotation.x=-then.pitch*k
  o.rotation.z=-then.roll*k
 }
}
function wheeling(view,time){
 if(!view.birds){
  view.clock={value:time}
  view.birds=flock(5,view.clock)
  view.birds.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,8,0),36)
  view.root.add(view.birds.mesh)
 }
 view.clock.value=time
 for(let i=0;i<5;i++){
  const a=time*(.31+i*.039)+i*2.9,r=8+i*2.4
  view.birds.place(i,r*cos(a),6+1.47*i+1.18*sin(2*a),r*sin(a),-a+PI,.09*cos(2*a),-.32)
 }
 view.birds.done()
}
const spot=new T.Vector3()
// One voice at a time. Favour the person being looked at, and keep
// the talk in its own room. A second visit earns a different greeting.
const visits=new WeakMap()
function listen(view,q,time){
 const {sound,post}=view
 if(!sound)return
 if(q.floatPost!=='tap'){view.round=null;return}
 let regulars=visits.get(sound)
 if(!view.round){
  view.round=new Map()
  if(!regulars)visits.set(sound,regulars=new Set())
 }
 if(view.nextWord>time)return
 view.nextWord=time+.3
 const u=q.x-post.x,v=q.z-post.z,out=abs(u)>3.8
 let best=3.8,who
 for(const o of view.folk){
  if(out===o.inside||!out&&(v>5.4)!==(o.z>5.4))continue
  const dx=o.x-u,dz=o.z-v,d=Math.hypot(dx,dz),face=dx*sin(q.yaw)-dz*cos(q.yaw)
  const last=view.round.get(o.seat)
  if(d>3.5||face<-.15||last?.next>time)continue
  const score=d-.65*face
  if(score<best){best=score;who=o}
 }
 if(!who)return
 const seat=who.seat,part=drop[seat],last=view.round.get(seat)
 const key=!last?regulars.has(seat)?'familiar':'hello':last.key==='passing'?'tip':last.key==='tip'?'rude':'passing'
 regulars.add(seat)
 view.round.set(seat,{key,next:time+(key==='rude'?90:16)})
 const at={x:post.x+who.x,y:q.y+1.5,z:post.z+who.z}
 sound.words?.(part.lines[key].text,{at,voice:part.who,by:part.by,rank:1})
 view.nextWord=time+7
}
function watch(view,eye,time){
 const {post,root,open,deck}=view,p=floatingPose(deck,time)
 if(view.print&&!view.print.visible)view.print.visible=view.print.material.map.image.width>1
 root.position.set(p.x,p.y,p.z)
 root.rotation.set(p.pitch,-p.yaw,p.roll,'YXZ')
 if(post.id==='bones'){
  const close=abs(eye.x-post.x)<330&&abs(eye.z-post.z)<330
  if(view.birds)view.birds.mesh.visible=close
  if(close)wheeling(view,time)
 }
 if(post.id==='tap'&&abs(eye.x-post.x)<45&&abs(eye.z-post.z)<45){
  if(!view.pendants)hanging(view)
  swing(view,time)
 }
 if(time===view.at||open&&['bones','gaol'].includes(post.id))return
 const d=(post.x-eye.x)**2+(post.z-eye.z)**2,near=d<185**2
 if(!near&&!view.folk)return
 if(!view.folk){
  const folk=view.folk=[]
  function add(as,x,y,z,face,job,prop,inside=false,seat){
   // Share the town's crowd and animation atlas. Only the sleeping
   // docker needs a pose of his own, folded over the table.
   if(view.throng&&job!=='sleep'&&(post.id==='tap'||post.id==='float')){
    const rnd=seeded(713+folk.length*17)
    rnd()
    const who=view.throng.add({as,look:outfit(as,rnd),thing:prop||null,hat:inside?null:undefined})
    folk.push({who,x,y,z,face,job,inside,seat,phase:folk.length*1.42})
    return
   }
   const o=makePerson('settler',as,true)
   if(seat)Object.assign(o,{x,y,z,seat})
   o.group.position.set(x,y,z)
   o.group.rotation.y=face
   o.actor={id:folk.length+1,tool:'hands'}
   o.act=errand(o.group);o.job=job;o.inside=inside
   if(prop)given(o.group,prop)
   if(prop==='fiddle')given(o.group,'fiddlebow')
   folk.push(o);root.add(o.group)
  }
  if(post.id==='tap'){
   add('cook',0,1.91,-7.94,PI,'wave',null,true,'cook')
   add('sailor',-1.24,1.91,-7.94,PI,'sup','tankard',true,'mug')
   add('merchant',1.79,1.91,-8.03,2.89,'tally',null,true,'slate')
   add('deckhand',1.21,1.9,-6.07,-.14,'chat',null,true,'runner')
   add('sailor',2.32,1.9,-5.81,.62,'sup','tankard',true,'salt')
   add('raider',-.76,1.93,8.94,0,'lean',null,true,'smuggler')
   add('merchant',1.34,1.93,7.4,1.25,'sup','tankard',true,'broker')
   add('deckhand',-2.83,2.02,-4.11,-1.92,'lute','lute',true,'lute')
   add('sailor',-2.81,2.02,-2.83,-1.5,'fiddle','fiddle',true,'fiddle')
   add('maid',-1.58,1.9,-4.48,1.94,'clap',null,true,'clap')
   add('docker',-1.63,1.9,-2.25,1.03,'dance',null,true,'dance')
   for(const f of sides)for(const k of sides){
    add((f>0?['merchant','sailor']:['captain','docker'])[k>0?1:0],2.38+.41*k,1.884,-3.4+f*.85,f>0?0:PI,'dine',null,true,f>0?k>0?'flush':'stake':k>0?'knave':'deal')
    add((f>0?['docker','sailor']:['merchant','goodwife'])[k>0?1:0],f*2.39,1.86,2.85+k*.87,k>0?0:PI,f>0&&k<0?'sleep':'dine',null,true,f>0?k>0?'soup':'sleep':k>0?'widow':'stew')
   }
  }
  for(const f of sides){
   if(post.id==='tap')add('docker',f*4.64,1.82,-2.24,-f*PI/2,'sup','tankard',false,f>0?'starboard':'port')
   if(post.id==='float'){
    for(const i of [-2,-1,1,2]){
     const z=i*4.34,y=deck.floor(0,z),j=i*f+(i*f<0?2:1)
     add(['sailor','docker','merchant','goodwife'][j],f*1.59,y,z+(abs(i)===1?-.69*i:.89*sin(i*8+f)),-f*1.52,['lean','browse','hear','chat'][j])
     add(['merchant','maid','sailor','cook'][j],f*4.08,1.99,z+.27*cos(i*4+f),f*1.51,['wave','tally','lift','chat'][j])
    }
    add('deckhand',f*1.64,1.82,5.62,-1.86*f,'bring','sack')
    add('docker',f*1.51,1.82,-5.57,-1.3*f,'sup','tankard')
   }
   if(post.id==='gaol')for(const i of [-3,-1,1,3])add(i>0?'sailor':'docker',f*3.03,1.81,i*2.54+.27,-f*PI/2,i>0?'lean':'wave')
   if(post.id==='bones')add('raider',-.88,deck.floor(-.88,f*2.68),f*2.68,PI/2,'lean')
   if(post.id==='boom'){
    add('raider',f*3.7,2,2.7,-f*PI/2,'wave')
    add('sailor',f*2.55,6.88,-30,-f*PI/2,'sup','tankard')
   }
   if(post.id==='keep')add('deckhand',f*13.05,2,-2.9,-f*PI/2,'sup','tankard')
  }
 }
 if(post.id==='tap')listen(view,eye,time)
 if(view.at>time-(d<625?.04:.12)&&time>view.at&&near===view.near)return
 view.at=time;view.near=near
 for(const o of view.folk){
  const visible=near&&(!o.inside||d<45**2)
  if(o.who){
   if(!visible)o.who.hide()
   else{
    spot.set(o.x,o.y,o.z).applyQuaternion(root.quaternion).add(root.position)
    o.who.put(spot.x,spot.y,spot.z,o.face-p.yaw,o.job,time+o.phase)
   }
   continue
  }
  o.group.visible=visible
  if(o.group.visible){
   const t=time+o.actor.id*1.42
   o.update(t,0,0,false,o.actor,time)
   if(o.job==='sleep'){
    o.act.do('dine',1,0,o.actor)
    o.bones.chest.rotation.x=-1.02+.028*sin(t*1.47)
    o.bones.head.rotation.set(-.37,.8,.14)
   }else o.act.do(o.job,1,t,o.actor)
  }
 }
}
function finish(b,sign){
 const root=b.finish({...yard(),...timber(),letters:sign,foam:froth()})
 for(const m of root.children)if(m.material===bubbles)m.castShadow=false
 const lights=Object.entries(b.fx).flatMap(([key,list])=>list.map(a=>[key,...a]))
 if(lights.length)root.add(burning(lights))
 return root
}
const build={tap:tavern,keep:fort,gaol:jail,float:market,bones:wreck,boom:gate}
// A ship strikes her colours with three rockets. When the last flag
// falls, nine volleys answer her around the lake. Work from the lake
// clock so a slow frame never delays the next burst for just one crew.
const salutes=new WeakMap()
function salute(scene,eye,list,time){
 let show=salutes.get(scene)
 if(!list||!eye){
  if(show){
   const {sparks}=show
   scene.remove(sparks);sparks.geometry.dispose();sparks.material.dispose();sparks.dispose()
   salutes.delete(scene)
  }
  return
 }
 if(!show){
  const material=new T.MeshBasicMaterial({toneMapped:false,fog:false,transparent:true,depthWrite:false})
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),material,2400)
  sparks.frustumCulled=false;sparks.count=0;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  sparks.setColorAt(0,new T.Color())
  sparks.instanceColor.setUsage(T.DynamicDrawUsage)
  show={sparks,matrix:new T.Matrix4(),tint:new T.Color()}
  scene.add(sparks);salutes.set(scene,show)
 }
 const {sparks,matrix,tint}=show
 let n=0
 function spark(x,y,z,r,c){
  if(n>=2400||r<.02)return
  sparks.setMatrixAt(n,matrix.makeScale(r,r,r).setPosition(x,y,z))
  sparks.setColorAt(n++,tint.setHex(c).multiplyScalar(2.6))
 }
 function rocket(x,z,t,colour,seed,size){
  if(t<0||t>3.55)return
  const drift=5*sin(seed),u=t-1.16
  if(u<.2)for(let j=0;j<18;j++){
   const a=t-.015*j
   if(a>=0&&a<=1.16)spark(x+drift*a*size,5+size*a*(22-6*a),z,size*(.55-.028*j),j<3?0xfff2ab:0xff9234)
  }
  if(u<0)return
  x+=drift*1.16*size
  for(let k=0;k<38;k++){
   const a=k*2.4+seed,v=1-2*(k+.5)/38,d=Math.sqrt(1-v*v)
   const speed=7+3*sin(k*17+seed),life=1.8+.49*sin(k*8+seed)
   for(let j=0;j<4;j++){
    const b=u-.058*j
    if(b<0||b>life)continue
    const reach=size*speed*b*(1-.15*b),r=size*(.54-.092*j)*(1-(b/life)**3)
    const y=5+17.45*size+v*reach-size*2.6*b*b
    if(y>1)spark(x+d*cos(a)*reach,y,z+d*sin(a)*reach,r,k%4&&j<3?colour:0xffda78)
   }
  }
 }
 for(const q of list){
  const t=time-q.at
  if(t<0||time>q.until)continue
  if(t<6&&Math.hypot(q.x-eye.x,q.z-eye.z)<1200)
   for(let i=0;i<3;i++)rocket(q.x+12*(i-1),q.z,t-i*.77,i===1?0xffbc42:q.colour,i*4.3,1.12)
  if(!q.shores)continue
  for(const at of q.shores){
   if(Math.hypot(at.x-eye.x,at.z-eye.z)>850)continue
   for(let i=0;i<9;i++){
    const elapsed=t-2.6-i*2.35
    if(elapsed<0||elapsed>4.3)continue
    for(let j=0;j<6;j++){
     const a=i*.73+j*PI/3
     rocket(at.x+225*sin(a),at.z+225*cos(a),elapsed-j*.117,q.colours[i],a,2.6+.46*sin(i+j))
    }
   }
  }
 }
 sparks.count=n;sparks.visible=n>0
 if(n){sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true}
}
const shown=new WeakMap()
export function seaView(scene,eye,fleet,time,throng,sound){
 if(fleet?.salutes||salutes.has(scene))salute(scene,eye,fleet?.salutes,time)
 const old=shown.get(scene),post=eye&&nearPost(eye,2300)
 if(!post&&!old)return
 const open=!!post&&fleet?.posts?.[post.id]>time
 if(old){
  if(old.post===post&&old.open===open)return watch(old,eye,time)
  if(old.sign){old.sign.map.dispose();old.sign.dispose()}
  old.birds?.dispose()
  for(const o of old.folk||[])o.who?.leave()
  if(old.works)dispose(old.works)
  dispose(old.root);shown.delete(scene)
 }
 if(!post)return
 const deck=postDecks.get(post.id),b=new Mason(),pier=new Mason()
 gangplanks(pier,deck)
 build[post.id](b,open)
 const sign=post.id==='tap'&&board(b,post.name),hull=finish(b,sign),root=finish(pier)
 // Fixed stone and cribwork. Only their timber landings heave.
 const works=post.id==='keep'||post.id==='boom'?hull:null
 if(works){
  works.position.set(post.x,0,post.z);scene.add(works)
 }else{
  if(post.id==='bones'){hull.position.y=-.84;hull.rotation.z=-.124;hull.rotation.x=-.047}
  root.add(hull)
 }
 // The atlas can still be on the way in. Leave the floor bare until
 // the rug has a pattern instead of rendering the single loading texel.
 const print=sign&&hull.children.find(o=>o.material===yard().print)
 if(print)print.visible=false
 const view={post,deck,open,root,sign,works,print,throng,sound}
 scene.add(root);shown.set(scene,view)
 watch(view,eye,time)
}
