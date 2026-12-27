// The Long Shoot at La Flèche. The marks stand out in the lake on cribs of
// logs and stone, and everything about them is worked out from the clock, so
// that an arrow lands in the same knot of wood for everybody watching.
import {gravity,arrowSpeed,arc} from './combat.js'
import {windAt} from './navy.js'
import {weatherAt} from './skies.js'
const {sin,cos,hypot,abs,min,max,PI,floor,sqrt,log}=Math
const tau=PI*2
export const butts={x:-18793,z:1792,y:0}
export const stand={x:0,z:-11,w:29,d:8,y:1.3}
export const eyes=1.67,quick=48,sheaf=11
const O=butts
// Rings a hand apart, in the colours everybody uses, for no reason anybody knows.
const rings=(r,list)=>(x,y)=>{const d=hypot(x,y);for(let i=0;i<list.length;i++)if(d<=r*(i+1)/list.length)return list[i];return 0}
const row={z:-47,x0:7,x1:25,y:1.62,gap:1.75,speed:1.9,rest:1.4}
export const den=[row.x0,row.x1]
const span=row.x1-row.x0+2*row.gap+1.6
// Out of one log and into the other, then back, the smallest always last.
export function file(t){
 const leg=span/row.speed+row.rest,k=((t%(2*leg))+2*leg)%(2*leg),back=k>=leg,u=min(span,(back?k-leg:k)*row.speed)
 return [0,1,2].map(i=>{const along=u-.8-i*row.gap,x=back?row.x1-along:row.x0+along,step=abs(sin(along*3.1));return {x,y:row.y+.045*step+[.42,.36,.25][i],z:row.z,face:back?-1:1,out:along>.1&&along<row.x1-row.x0-.1,size:[1,.86,.6][i],roll:.05*sin(along*3.1)*(back?-1:1)}})
}
// An iron ring on one chain. The wind keeps it turning, so it opens and shuts.
export const hoop={x:3,y:3.02,z:-68,r:.55,turn:t=>t*tau/7.4+.6*sin(t*.31)}
export const marks=[
 {id:'lady',name:'The Old Lady',n:2,x:-9,y:2.35,z:-41,r:.62,say:'She does not move. Enjoy it.',at(){return {x:this.x,y:this.y,z:this.z,roll:0}},score:rings(.62,[10,8,6,4,2])},
 {id:'pike',name:'The Pike',n:2,x:-.5,y:2.5,z:-50,rope:3.6,say:'The eye is ten. The rest of him is supper.',
  at(t){const a=.47*sin(t*tau/4.4);return {x:this.x+this.rope*sin(a),y:this.y+this.rope*(1-cos(a)),z:this.z,roll:a}},
  // The eye is painted twice the size of life. It is still not very big.
  score(x,y){const e=hypot(x-.62,y-.07);return e<.13?10:e<.24?8:fish(x,y)?5:0}},
 {id:'file',name:'Three in a Row',n:2,x:16,y:2.1,z:row.z,say:'Single file, always. The last one is worth the most, and knows it.',many:true},
 {id:'cork',name:'The Cork',n:2,x:-23,y:.5,z:-57,r:.36,say:'It goes up. It goes down. It has never once waited.',
  at(t){return {x:this.x+.6*sin(t*.37),y:this.y+.2*sin(t*1.32)+.07*sin(t*3.1+1),z:this.z,roll:.16*sin(t*1.07)}},score:rings(.36,[10,8,6])},
 {id:'bell',name:'The Ring and the Bell',n:2,x:3,y:2.5,z:-71,r:.46,say:'Through the one, onto the other. The bell on its own is three. Anybody can hit a bell.',at(){return {x:this.x,y:this.y,z:this.z,roll:0}},score(x,y){return hypot(x,y)<=this.r?3:0}},
 {id:'wand',name:'The Wand',n:1,x:7,y:2.6,z:-85,r:.95,wand:.055,say:'One arrow. One willow stick. The straw behind it is only there to be polite.',at(){return {x:this.x,y:this.y,z:this.z,roll:0}},
  score(x,y){return hypot(x,y)>this.r?0:abs(x)<=this.wand&&y<.8?20:abs(x)<.2?8:4}}
]
export const markById=new Map(marks.map(m=>[m.id,m]))
export const far=m=>Math.round(hypot(m.x,m.z+13))
export const most=marks.reduce((a,m)=>a+m.n*(m.id==='wand'?20:10),0)
// A pike, seen from the side, near enough for an arrow. Its nose is at +x.
export const outline=[[.98,.0],[.86,.075],[.62,.15],[.3,.185],[-.1,.19],[-.36,.17],[-.42,.33],[-.6,.31],[-.63,.12],[-.76,.09],[-1.02,.29],[-.93,.0],[-1.02,-.28],[-.76,-.08],[-.62,-.11],[-.58,-.27],[-.42,-.27],[-.38,-.16],[-.1,-.185],[.3,-.18],[.62,-.12],[.86,-.05]]
export function within(p,x,y){let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [ax,ay]=p[i],[bx,by]=p[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)k=!k}return k}
const fish=(x,y)=>within(outline,x,y)
// Head low, tail high. Metres, for the biggest of the three.
export const skunk=[[.56,-.1],[.5,.02],[.36,.1],[.22,.12],[.02,.2],[-.24,.21],[-.34,.3],[-.46,.52],[-.66,.62],[-.82,.5],[-.8,.3],[-.66,.18],[-.52,.02],[-.46,-.12],[-.42,-.36],[-.3,-.36],[-.26,-.14],[.1,-.14],[.14,-.36],[.26,-.36],[.3,-.12],[.42,-.18]]

// How hard the air leans on an arrow. Metres a second, every second.
export function push(t){const w=windAt(t),s=weatherAt(t,O.x,O.z).storm||0,k=.085*(w.speed-3)*(1+1.1*s);return [k*sin(w.yaw),-k*cos(w.yaw)]}
export const along=(pos,v,a,t)=>{const p=arc(pos,v,t);p.x+=.5*a[0]*t*t;p.z+=.5*a[1]*t*t;return p}
// Everything one arrow does, from the string to wherever it stops. Positions
// are the plan's own. The lake is flat enough at this distance.
export function fly(pos,v,at,a=push(at),ground){
 const dt=1/90,end=3.4;let p=pos,through=false
 for(let t=dt;t<end;t+=dt){
  const q=along(pos,v,a,t),cross=z=>p.z>z&&q.z<=z?(p.z-z)/(p.z-q.z):-1
  const u=cross(hoop.z)
  if(u>=0){
   const x=p.x+(q.x-p.x)*u-hoop.x,y=p.y+(q.y-p.y)*u-hoop.y,wide=max(.03,hoop.r*abs(cos(hoop.turn(at+t)))),d=hypot(x/wide,y/hoop.r)*hoop.r
   if(abs(d-hoop.r)<.03)return {t:t-dt+dt*u,x:hoop.x+x,y:hoop.y+y,z:hoop.z,hit:'iron',mark:'bell',score:0}
   through=d<hoop.r
  }
  for(const m of marks){
   const k=cross(m.z);if(k<0)continue
   const when=t-dt+dt*k,x=p.x+(q.x-p.x)*k,y=p.y+(q.y-p.y)*k
   if(m.many){
    const list=file(at+when)
    for(const [i,s] of list.entries()){if(!s.out)continue;const c=cos(s.roll),n=sin(s.roll),dx=(x-s.x)*s.face,dy=y-s.y,X=(dx*c+dy*n)/s.size,Y=(-dx*n+dy*c)/s.size;if(within(skunk,X,Y))return {t:when,x,y,z:m.z,hit:'wood',mark:m.id,part:i,at:[X*s.size,Y*s.size],score:[5,7,10][i]}}
    continue
   }
   const s=m.at(at+when),c=cos(s.roll),n=sin(s.roll),dx=x-s.x,dy=y-s.y,X=dx*c+dy*n,Y=-dx*n+dy*c
   let score=m.score(X,Y);if(!score)continue
   if(m.id==='bell'&&through)score=10
   return {t:when,x,y,z:m.z,hit:m.id==='bell'?'bell':m.id==='pike'||m.id==='cork'?'wood':'straw',mark:m.id,at:[X,Y],score,through:m.id==='bell'&&through||undefined,split:m.id==='wand'&&score===20||undefined}
  }
  if(q.y<=0){const k=p.y/(p.y-q.y);return {t:t-dt+dt*k,x:p.x+(q.x-p.x)*k,y:0,z:p.z+(q.z-p.z)*k,hit:'water',score:0}}
  if(ground&&q.y<ground(q.x,q.z))return {t,x:q.x,y:q.y,z:q.z,hit:'earth',score:0}
  p=q
 }
 return {t:end,x:p.x,y:p.y,z:p.z,hit:'lost',score:0}
}
// Where to point, for somebody who has done this before.
export function lead(pos,m,at,a,{speed=arrowSpeed,part=2,off=[0,0]}={}){
 let T=hypot(m.x-pos.x,m.z-pos.z)/speed,v
 for(let i=0;i<9;i++){
  const s=m.many?file(at+T)[part]:m.at(at+T)
  const x=s.x+off[0]-pos.x-.5*a[0]*T*T,y=s.y+off[1]-pos.y+.5*gravity*T*T,z=m.z-pos.z-.5*a[1]*T*T
  v={x:x/T,y:y/T,z:z/T};T*=hypot(v.x,v.y,v.z)/speed
 }
 return {v,t:T}
}
// Three people who will be here whether you are or not.
export const rivals=[
 {id:'osgood',name:'Osgood',x:4,z:-12.6,steady:.0072,read:.55,fletch:0xc8963a},
 {id:'pim',name:'Pim',x:6.8,z:-12.6,steady:.0044,read:.22,fletch:0x58a06a},
 {id:'peverell',name:'Peverell',x:9.6,z:-12.6,steady:.0021,read:.06,fletch:0xe9e4d6}
]
const bell=r=>sqrt(-2*log(1-r()*.9999))
// The small one is out in the open, and will be for as long as an arrow takes.
export const shown=at=>[.8,1,1.2].every(e=>file(at+e)[2].out)
// The ring is worth trying.
export const clear=at=>abs(cos(hoop.turn(at+1.42)))>.72
// One honest attempt. The hand shakes, and the wind has been misjudged.
export function attempt(r,m,at,rng){
 const pos={x:r.x,y:stand.y+1.55,z:r.z-.5},d=hypot(m.x-pos.x,m.z-pos.z),a=push(at),wrong=1+(rng()*2-1)*r.read,k=bell(rng)*r.steady*d,t=rng()*tau
 // Nobody looses at an empty log.
 const seen=!m.many||shown(at)
 const {v}=lead(pos,m,at,a.map(n=>n*wrong),{part:seen?2:0,off:[(m.id==='pike'?.62:0)+k*sin(t),(m.id==='pike'?.07:0)+k*cos(t)]})
 return {pos,v,a,...fly(pos,v,at,a)}
}
export const rank=list=>[...list].sort((p,q)=>q.total-p.total||(p.npc?1:0)-(q.npc?1:0))
export const limit=m=>m.n===1?20:27

// What is called across the stand while it is going on. Dibble has the voice
// for it. [words, how they are said]
export const calls={
 Dibble:{
  gather:[['Names on the slate! Toes behind the red line, if you would!','[calling out] ']],
  lady:[['The Old Lady! Two arrows! She does not move. Enjoy it.','[calling out] ']],
  pike:[['The Pike! Two arrows! The eye is ten. The rest of him is supper.','[calling out] ']],
  file:[['Three in a Row! Single file, always. The last one is worth the most, and knows it.','[calling out] ']],
  cork:[['The Cork! It goes up. It goes down. It has never once waited.','[calling out] ']],
  bell:[['The Ring and the Bell! Through the one, and onto the other!','[calling out] ']],
  wand:[['The Wand. One arrow. One willow stick. Nobody cough.','[hushed, solemn] ']],
  pull:[['Arrows, please!','[calling out] '],['And rest!','[calling out] '],['Chalk is dry! Next!','[calling out] ']],
  ten:[['Ten!','[delighted] '],['Oh, that is a ten.','[impressed] '],['Ten. I am pressing very hard with this chalk.','[pleased] ']],
  ring:[['Through the ring! Did you hear that? Through the ring!','[excited] ']],
  split:[['The wand! Somebody has hit the wand!','[shouting, amazed] ']],
  wet:[['In the lake!','[dry, calling out] '],['One to the lake.','[dry] '],['That one is for the fish.','[dry] '],['Wet!','[calling out] ']],
  end:[['And that is the lot! Hands off your bows, I am adding up.','[calling out] ']],
  first:[['Somebody else! I get to write down somebody else!','[overjoyed] ']]
 },
 Osgood:{
  wet:[['There was a gust!','[indignant] '],['Did you feel that? That was wind.','[indignant] '],['It moved!','[outraged] '],['I was aiming at the other one.','[blustering] ']],
  ten:[['Did everybody see that?','[delighted] '],['Thirty-one years! Ha!','[triumphant] ']]
 },
 Pim:{
  wet:[['Sorry! Sorry.','[mortified] '],['Oh. Sorry, lake.','[quietly] ']],
  ten:[['Oh! Was that me?','[astonished] '],['Sorry. Thank you. Sorry.','[shy, pleased] ']]
 }
}
