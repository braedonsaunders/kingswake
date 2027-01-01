// Cut over the belted tunic and breeches from the people workshop.
// Separate yoke, vest and skirt so the waist can turn on horseback.
import {finish,welt,thread,soot} from './armourSmith.js'
import {leather,bronze,strap,sides,arc,scales,black,both,toe,trunk,cape} from './armourCuts.js'
const {sin,cos,PI}=Math
const shade=finish(0x342921,.02,.89),wool=finish(0x575047,0,.95)
const fur=t=>[2,3,4,7,10].includes(t)
function pile(b,p,y,x,z,at,scale=1){
 const pale=p.pattern===7,tuft=pale?thread:p.pattern===10?wool:p.cloth
 const n=Math.ceil((b.far?11:39)*scale)
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,h=sin(51*i),w=cos(73*i)
  const pt=(d,u,r)=>[(x+d*scale)*sin(a)+h*u*.4*scale,y+(u+2*w)*scale,at-(z+d*scale)*cos(a),r*scale]
  b.wire(i%5?tuft:pale?wool:shade,[pt(-2,3,2),pt(.8,0,b.far?4:2.2),pt(2,-4.7+h*2,.08)],1,4)
 }
}
export function hood(b,p){
 const t=p.pattern
 if(!fur(t)&&t<11)return
 b.shell(p.cloth,[[-19,15,18],[-8,13,15],[4,12.8,15],[10,10,12],[14,5,7],[14,.4,.5]],{lo:.94,hi:2*PI-.94,warp:(a,y)=>[0,.49*sin(a*7+y*.17)]})
 b.shell(p.cloth,[[6,12.5,16],[11,10.5,13],[14,6,8],[15,.2,.2]])
 for(const s of sides){
  b.wire(p.edge,[[s*12,-16,-10],[s*10,2,-11],[s*8,8,-13],[0,10,-14]],.76)
  if(t===10)b.wire(wool,[[s*8,9,-4,4.5],[s*11,16,-2,2.3],[s*12,21,-1,.15]])
 }
}
export function jerkin(b,p,f){
 const {pattern:t,cloth,edge}=p
 trunk(b,f)
 const quilt=[1,5,6,13].includes(t),cut=quilt?16:9
 const warp=(a,y)=>[.6*sin(a*7),.45*cos(cut*a+y*.063)+.21*sin(a*9-y*.92),.86+.14*cos(cut*a+y*.063)]
 b.shell(cloth,[[102,18.6,16,-2],[109,18.3,15.5,-2],[117,19,16.3,-2],[127,20.1,16,-3],[136,21,16.8,-3],[144,20,15,-3],[150,15,12,-3],[153,10,9,-3]],{warp})
 for(const s of sides){
  b.wire(leather,[[s*2,106,-17.4],[s*2.3,125,-19.6],[s*2.6,138,-20],[s*8,149,-14]],1.12)
  if(!b.far)b.wire(welt,[[s*12,105,-14],[s*11,123,-17],[s*13,138,-16.7],[s*16,145,-13]],.33)
  if(!b.far)for(let i=0;i<7;i++){
   const y=113+i*3.6,z=-18.7-1.86*sin((y-109)*.066)
   b.line(thread,[s*2.4,y,z],[-s*2.4,y+3.5,z-.4],.23,4)
   b.ball(bronze,s*2.52,y,z,.54)
  }
 }
 if(quilt&&!b.far)for(let i=-6;i<=6;i++){
  const a=i*.196
  b.wire(shade,arc(7,u=>[20.9*sin(a),107+36*u,-2-17*cos(a)+1.6*cos(PI*u)]),.145,4)
 }
 b.shell(p.pattern===11?p.cloth:leather,[[142,24,18,-3],[146,24,18,-3],[151,20,15,-3],[155,11,10,-3]],{warp:a=>[-4*cos(a)**4,0]})
 // A rolled neck closes the gap between the shirt and the yoke.
 b.shell(leather,[[149,15,14,-3],[152,13.5,12.4,-3],[154,11,10.5,-3]],{warp:a=>[-1.2*cos(a)**4,0]})
 b.oval(welt,154,11,10.5,-3,.47,-PI,PI,a=>-1.2*cos(a)**4)
 b.oval(edge,142,24,18,-3,.44,-PI,PI,a=>-4*cos(a)**4)
 b.disc(bronze,9,146,-20,2.45);b.disc(black,9,146,-20.42,1.43)
 if(!b.far&&!fur(t)){
  // Saddle stitch just above the turned edge. End each length at
  // the side seam so neither shoulder stretches the thread behind it.
  for(const s of sides)for(let i=0;i<19;i++){
   const at=a=>[s*24.1*sin(a),143.23-4*cos(a)**4,-3-18.12*cos(a)]
   b.line(t>=11?edge:welt,at(i*.081),at(i*.081+.053),.17,4)
  }
  b.ball(edge,9,146,-20.75,.67,.67,.4,8)
 }
 if(fur(t))pile(b,p,148,22,17,-3)
 trunk(b,f,'hips')
 b.shell(cloth,[[81,25,22,-1],[89,23.6,20,-1],[96,21,17,-1],[108,18.7,16.8,-2]],{warp})
 b.oval(leather,81,25,22,-1,.92)
 b.oval(welt,83,24.9,21.8,-1,.34)
 b.wire(leather,[[14,106,-16],[5,118,-19],[-4,133,-20.9],[-15,149,-15.5]],2.03)
 b.wire(welt,[[14,106,-18],[5,118,-21],[-4,133,-23],[-15,149,-17.5]],.27)
 for(let j=0;j<3;j++)b.disc(bronze,-10+j,141-j*1.5,-21.4,.55)
 strap(b,106,20.1,17.9,-2,6.7,bronze,leather)
 for(const s of sides){
  const x=s*14,z=-17.4
  b.ball(leather,x,99,z,6.3,7,4.75,12)
  b.ball(welt,x,101,z-.8,6.4,3.9,4.55,12)
  b.line(shade,[x,104,z-5.1],[x,96,z-5.1],.96)
  b.disc(bronze,x,99,z-6,.73)
 }
}
// Cut the same puttees on the forearm and the shin. Their turns cross
// diagonally, so the lower edge of each turn casts a shadow on the next.
function winding(b,m,y,r,n){
 if(b.far){
  b.shell(m,[[y-2,r,r+.65],[y+n*3.4,r+n*.28,r+n*.28+.65]],{n:8})
  return
 }
 for(let i=0;i<n;i++){
  const d=r+i*.28,h=y+i*3.4,slip=a=>1.46*sin(a+i*.71)
  b.band(m,h,d,d+.65,0,4.6,{warp:a=>[slip(a),0]})
  b.wire(shade,arc(16,u=>{const a=2*PI*u;return [d*sin(a),h-2.1+slip(a),-(d+.65)*cos(a)]}),.23,4)
 }
}
const wrap=t=>[1,5,6,9].includes(t)
export function bracer(b,p){
 const {pattern:t,cloth,edge}=p
 b.shell(t>=11?cloth:leather,[[3,5.4],[10,6.8],[18,7.5],[21,7.1]],{warp:a=>[t===12?3*cos(a):0,0]})
 if(wrap(t))winding(b,cloth,6,6.25,5)
 else if(fur(t)){
  b.band(cloth,14,7.86,7.86,0,9)
  pile(b,p,18,8,8,0,.57)
 }else if(t===13){
  for(let j=0;j<3;j++)b.band(j===1?edge:p.steel,7+j*5,6.8+j*.63,7+j*.63,0,4.6,{n:8})
 }else for(const s of sides)b.wire(edge,[[0,4,-6],[4*s,12,-5.9],[0,20,-7.3]],.41)
 if(!wrap(t)&&!fur(t)&&t!==13){
  // Bring the riveted bands of the leather gauntlets round the sleeve.
  for(const [y,r] of [[6.5,6.37],[16.8,7.54]]){
   b.band(black,y,r,r,0,1.57)
   b.studs(bronze,y,r,r,0,.46,12)
  }
  for(const s of sides)for(const y of [9.6,13.2])b.ball(soot,s*(y<11?6.7:7.18),y,0,.35,.69,.69)
 }
 for(const y of [4,19])b.band(t<5?welt:edge,y,y===4?6:7.7,y===4?6:7.7,0,1.3)
}
export function folds(b,p,f){
 const {pattern:t,cloth}=p
 both(b,f,'leg',s=>{
  const col=fur(t)||t===5||t===6?cloth:t>=12?black:wool
  b.shell(col,[[44,7.5,8.2],[49,8.3,9],[54,9,9.4],[55,8,9],[60,9.8,10],[68,10.3,11],[81,10.9,12],[90,11,12]],{warp:(a,y)=>[1.42*cos(a+s*y*.14),.48*sin(6*a+y*.17),.82+.16*cos(y*2.1+a)]})
  if(!b.far)b.line(t>=11?cloth:leather,[s*8.7,50,0],[s*11.3,84,0],.57)
  if(fur(t)){
   pile(b,p,62,9.9,10.3,0,.77)
   b.band(leather,64,10.25,11,0,2)
  }else if(wrap(t))winding(b,cloth,49,8.6,3)
  else if(t===13||t===8){
   b.band(leather,55,9.5,10.1,0,7)
   b.disc(p.steel,0,55,-10.1,4.65,.99,8)
  }else if(t>=11){
   b.shell(leather,[[44,9,10],[52,9,10],[59,10,11]],{warp:(a,y)=>[y===59?4*cos(a):0,0]})
   b.oval(p.edge,59,10,11,0,.52,-PI,PI,a=>4*cos(a))
  }
 })
}
export function boots(b,p,f){
 const {pattern:t,cloth,edge}=p,tall=t>=11&&t!==13
 both(b,f,'boot',s=>{
  const col=tall?black:leather
  b.shell(col,[[7,5.7,6],[11,6.5,7],[13,6,6],[22,6.9,8],[34,7.7,8.5],[39,8.4,9.4],[47,8.5,9]])
  if(fur(t)){
   b.band(cloth,32,8.8,9.4,0,23)
   for(const h of [26,37])b.band(shade,h,9,9.6,0,2.8)
   pile(b,p,42,8.9,9.65,0,.78)
   pile(b,p,21,8.9,9.65,0,.62)
  }else if(wrap(t))winding(b,cloth,19,7.56,8)
  else if(t===13){
   b.shell(cloth,[[12,8,8],[37,10,11],[46,9,10]],{n:10})
   for(let i=0;i<4;i++){
    b.band(leather,17+8*i,9+i*.6,9.75+i*.6,0,4.2)
    b.disc(edge,s*4,17+8*i,-9-i*.6,1.39,.6,6)
   }
  }else{
   b.band(tall?cloth:shade,41,9,10,0,8)
   b.oval(tall?edge:welt,45,9,10,0,.48)
   for(const k of sides)b.wire(tall?edge:welt,[[0,14,-7.4],[k*4,26,-7.1],[k*4.6,36,-7.7],[0,42,-10]],.37)
  }
  b.band(black,14,6.8,7.7,0,2.6)
  b.disc(bronze,s*3,15,-7,1.06)
  toe(b,s,col,tall?edge:black,11)
 })
}
export function plate(b,p,f){
 const {steel,edge,pattern:t,hollow}=p
 trunk(b,f)
 const chunky=t===10||t===13,n=chunky?10:b.far?14:38
 const ridge=a=>chunky?1.2*cos(8*a):1.8*cos(a)**12
 b.shell(steel,[[109,19,16,-2],[114,19,16,-2],[122,20,17,-3],[134,22,18,-3],[142,21,16,-3],[148,16,13,-3],[152,10,10,-3]],{n,warp:a=>[0,ridge(a)]})
 if([1,2,6,7,9].includes(t))for(let i=0;i<4;i++)scales(b,steel,edge,115+i*7,21.2,19.6,-3,8,t===9?16:10,-1.58,1.58)
 else for(const s of sides){
  b.wire(edge,[[0,113,-20.6],[s*5,125,-22],[s*14,137,-18.1],[s*16,145,-14.6]],.57)
  b.wire(hollow,[[0,125,-23],[s*10,138,-21],[s*13,145,-18]],.66)
  if(t===12)b.wire(hollow,[[0,116,-22],[s*4,118,-21],[s*10,124,-19.7],[s*13,134,-19],[s*11,138,-21]],.43)
  if(t===13)b.wire(edge,[[0,119,-22],[s*13,134,-20],[s*13,123,-18],[s*4,113,-21]],.81)
  if(t===15)b.wire(hollow,[[0,119,-22.4],[s*4,127,-23.4],[0,132,-24]],.57)
  if(t>=11)for(let i=0;i<3;i++)b.line(edge,[0,134+i*3,-23.4],[s*5,138+i*3,-22.7],.26)
 }
 for(const y of [111,115])b.oval(edge,y,19.8,17.4,-2,.56)
 b.shell(steel,[[145,16,15,-3],[150,14,13,-3],[155,11,11,-3]])
 b.oval(edge,155,11,11,-3,.75)
 b.oval(edge,149,14.2,13.6,-3,.5)
 for(const s of sides){
  b.wire(leather,[[s*16,148,-14],[s*11,144,-17],[s*9,140,-21]],1.49)
  b.disc(edge,s*9,140,-22.7,1.21)
  b.disc(hollow,s*9,140,-23.1,.75)
 }
 trunk(b,f,'hips')
 for(let i=0;i<3;i++){
  const w=25-i*1.6
  b.shell(steel,[[87+i*5,w,21-i,-1],[96+i*5,w-1.2,20-i,-1]],{n,warp:a=>[-3*cos(a)**6,0]})
  b.oval(edge,87+i*5,w,21-i,-1,.58,-PI,PI,a=>-3*cos(a)**6)
 }
 strap(b,106,22.2,20.1,-2,5,edge)
 for(const s of sides){
  b.line(leather,[s*13,107,-18],[s*15,88,-18],1.3)
  for(let j=0;j<3;j++)b.disc(edge,s*(14.7-j*.65),90+j*6,-19.4,.64)
 }
 both(b,f,'arm',s=>{
  const size=t<3?8:chunky?13:t===15?12:10
  b.shell(steel,[[136,size+1,12],[142,size+1,12],[149,size*.83,10],[153,size*.48,6],[154,.1,.1]],{n:b.far?8:16,warp:a=>[-2*s*sin(a),0]})
  b.oval(edge,136,size+1,12,0,.6,-PI,PI,a=>-2*s*sin(a))
  b.studs(hollow,140,size+1.1,12.2,0,.62,10)
  if(t===12||t===15||t===7){
   for(let j=0;j<3;j++)b.wire(j===1?edge:steel,[[s*4,143+j*2,-7,2.5],[s*(size+1),148+j*2,-5,1.7],[s*(size+5-j),150+j*3,-2,.13]])
  }
  if(t===10||t===2)b.wire(steel,[[s*6,148,0,3.5],[s*11,154,0,2],[s*13,160,0,.2]])
 })
}
export function mantle(b,f,t,p){
 cape(b,f,p.cloth,p.edge,90+t*.94,33+t*.53,t%3*2,t===6||t===7?4:0,p.lining)
 trunk(b,f)
 b.shell(p.cloth,[[146,24,19,-2],[151,20,16,-2],[156,12,11,-2]],{warp:a=>[-5*cos(a)**4,0]})
 b.oval(p.edge,146,24,19,-2,.55,-PI,PI,a=>-5*cos(a)**4)
 b.disc(soot,0,145,-22,3);b.disc(p.edge,0,145,-22.41,2)
 if(fur(t))pile(b,p,151,21,16,-2)
}
