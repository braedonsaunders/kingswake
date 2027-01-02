// The places in a room where somebody would really stand or sit, laid out with
// the furniture: src/settle/buildings.js puts a stool under every seat here that
// is not marked as part of something already. The lake seats people by the same
// list, so that nobody ever sits on air. The door is at +z, and a is the way
// one faces there: 0 looks out of the door.
const {PI,min,max,floor}=Math
// Standing up in any of these puts one's head through the roof.
const low=new Set(['tent','cellar','henhouse','privy'])
export const cramped=(b,sp)=>low.has(b.type)||sp.h+sp.ridge*.4<2.15&&!sp.openFront&&!sp.tower
const made=new Map()
// The lower bunk and the sitter share this edge. Leave a narrow return
// behind the right bank where a stair opens at either end of the room.
export const bunkEdge=(sp,f)=>f*(sp.w/2-.42-.98)-(sp.stairs&&f>0?.93:0)
export function placesIn(b,sp){
 const type=b.soup?'soup':b.type,key=(b.custom||'')+'|'+type+'|'+sp.w+'|'+sp.d+'|'+sp.h+(sp.stairs?'|stairs':'')
 let got=made.get(key);if(!got){
  // The Long Tooth mess has its own benches and stove on the west wall.
  if(b.custom==='casimir-cook-shanty')got=lay('sawcamp',sp)
  else if(b.custom==='scollard-mail-smithy')got=lay('mailforge',sp)
  else got=lay(type,sp)
  // Free-standing stools are placed by stillThings in hand-built workshops.
  if(b.custom&&b.custom!=='casimir-cook-shanty')for(const seat of got.seats)seat.own=false
  made.set(key,got)
 }
 return got
}
function lay(type,sp){
 const {w,d}=sp,X=w/2-.42,Z=d/2-.42,seats=[],stands=[],L=-PI/2,R=PI/2
 const seat=(x,z,a,o={})=>seats.push({x,z,a,seat:true,...o}),stand=(x,z,a,o={})=>stands.push({x,z,a,...o})
 // Round the end of a counter, to the back of it.
 const behind=(x,front,back)=>({via:[[x,front],[x,back]],keeper:true})
 switch(type){
  case 'store':{
   const end=min(w*.62,4.4)/2+.55,z=-Z*.28
   stand(0,z-.76,0,behind(end,z+.85,z-.76))
   stand(-.85,z+.92,PI);stand(.8,z+.95,PI);stand(-X+1.3,Z*.5,L);stand(-end+.34,z+1.2,PI-.5)
   seat(X-1.5,Z*.4-.35,R-.25);seat(X-1.45,Z*.4+.5,R+.35);break
  }
  case 'inn':{
   const bx=-X*.35,bw=w*.23
   stand(bx+.3,-Z+.47,0,behind(bx+bw+.21,-Z+2.11,-Z+.47))
   for(const f of [1,-1])for(const g of [-.38,.38])seat(f*(X-.35),Z*.15+g,-f*R,{own:true,table:true})
   for(const f of [1,-1])for(const g of [.34,-.34])seat(f*(X-1.62),Z*.15+g,f*R,{table:true})
   stand(bx-.9,-Z+2.11,PI);stand(bx+.75,-Z+2.11,PI);stand(X*.5,-Z+1.62,PI,{for:'warm'});stand(X*.5-1,-Z+1.9,PI-.4);stand(-1.05,Z*.62,.5);break
  }
  case 'icehouse':
   seat(X-.45,.39,L);seat(-X+.45,.39,R,{own:true})
   stand(0,-Z+(d>=7?min(d*.38,3.6)+.75:1.47),PI);stand(.23,Z*.48,0);break
  case 'hull':
   for(const f of [-1,1])for(const z of [-2,0,2])seat(f*(X-.58),z,-f*R,{own:true})
   stand(0,-Z+1.5,PI);stand(0,Z*.5,0);break
  case 'soup':
   for(const f of [-1,1])for(let i=0;i<(f<0?4:3);i++)
    seat(f*(X-.69),-Z+1.42+i*2.12,-f*R,{own:true})
   stand(0,-Z+1.37,PI,{for:'stir',via:[[1.35,.4],[1.35,-2.52]]});stand(-.9,Z*.45,0);stand(.9,Z*.45,0);break
  case 'chapel':{
   const rows=max(3,floor((d-3.2)/1.15)),pw=max(1.2,X-.7)
   stand(0,-Z+1.5,0,{y:.24,keeper:true})
   for(let r=0;r<rows;r++)for(const g of [.2,-.27])for(const f of r%2?[1,-1]:[-1,1]){
    const z=-Z+2.57+r*1.12,x=f*(X*.52+g*pw);seat(x,z-.02,PI,{own:true,via:[[0,z-.46],[x,z-.46]]})
   }
   for(const f of [-1,1])stand(f*.72,-Z+1.41,PI,{y:.24,via:[[0,-Z+2.08],[0,-Z+1.55]]});stand(0,Z*.72,PI);break
  }
  case 'school':{
   const rows=max(2,floor((d-3.4)/1.25))
   // Turn down the outside aisle and pass behind the teacher's desk.
   const aisle=[[-X+.68,Z-1.28],[-X+.48,Z-1.88],[-X+.28,-Z+1.08]]
   stand(0,-Z+.5,0,{via:aisle,keeper:true})
   for(let r=0;r<rows;r++)for(const g of [-.34,.34])for(const f of [-1,1]){
    const z=-Z+2.96+r*1.2,x=f*X*.52+g;seat(x,z,PI,{own:true,via:[[0,z+.33],[x,z+.33]]})
   }
   stand(1.5,-Z+1.5,PI+.4,{via:[...aisle,[-.8,-Z+.48],[.8,-Z+.28]]});stand(0,Z*.75,PI);break
  }
  case 'mailforge':
   // The hammer falls on the anvil. The centre at the back is the bellows.
   stand(-1.05,-.50,0,{keeper:true,via:[[-.12,1.45],[-.12,-.50]]})
   stand(1.54,.28,PI);stand(-2.95,1.32,R);stand(2.62,1.22,L);break
  case 'smithy':
   stand(.3,-Z+2.0,PI,{keeper:true});stand(-X+2.66,-Z+.59,L,{for:'warm',via:[[-.9,0]]});stand(X-1.49,-.74,R);stand(X*.3,Z*.6,PI)
   seat(X-1.1,Z*.62,L-.3);seat(-X+1.2,Z*.66,R+.3);break
  case 'barn':case 'stable':
   stand(X-2.4,-Z+1.9,R+.5);stand(-X+2.4,-Z+1.9,L-.5,{via:[[0,-Z+1.9]]});stand(X-2.35,.55,R);stand(-X+2.35,.55,L);stand(0,-Z+1.1,PI)
   seat(X-1.35,Z*.62,L-.2);seat(X*.2,-Z+.9,.2);break
  case 'boathouse':case 'netshed':
   stand(-X+1.2,0,L,{keeper:true});stand(-X+1.2,-min(1,d*.2),L);stand(X-1.35,-.55,R);stand(0,Z*.35,PI)
   seat(X-1.4,.55,R);seat(-X+1.35,Z*.45,.4);break
  case 'mill':
   stand(1.45,-Z+1.4,L,{keeper:true,via:[[1.45,Z-.8]]});stand(-1.45,-Z+1.4,R,{via:[[-2,Z-1.48]]});stand(X-1.35,.1,R);stand(0,Z*.45,PI)
   seat(-X+1.5,Z*.55,R-.4);seat(X-1.4,Z*.62,L);break
  case 'bunkhouse':{
   const n=max(2,floor((d-1.6)/2.05))
   for(let i=0;i<n;i++)for(const g of [.35,-.45])for(const f of [1,-1])seat(bunkEdge(sp,f),-Z+1.1+i*2+g,-f*R,{own:true})
   stand(0,-Z+1.95,PI,{for:'warm'});stand(-1.3,-Z+1.4,R);stand(sp.stairs?.61:1.3,Z*.1,L);stand(-.9,Z*.55,.4);stand(sp.stairs?.58:1.2,Z*.6,-.4);break
  }
  case 'sawcamp':
   stand(-1.12,-.55,L,{keeper:true})
   for(const x of [.12,1.05,1.98])for(const f of [1,-1])seat(x,-.2+f*.82,f===1?PI:0,{own:true,table:true,via:[[-1.38,1.52],[-1.38,-.2+f*.82]]})
   stand(-1.45,-1.7,0);stand(-2.42,1.1,R);stand(2.65,1.55,L);break
  case 'cookhouse':
   stand(0,-Z+1.55,PI,{keeper:true,via:[[1.95,1.25],[1.95,-Z+1.55]]})
   for(const g of [-.34,.34])for(const f of [1,-1])seat(f*.8,.3+g,-f*R,{own:true,table:true})
   stand(-1.95,-Z+1.6,PI+.4,{via:[[-1.95,1.25]]});stand(X-.8,Z*.6,L);stand(-X+.9,Z*.5,R);break
  case 'sugarshack':
   stand(1.25,-Z+1.6,L,{keeper:true,via:[[1.25,Z-.8]]});stand(-1.25,-Z+1.6,R,{via:[[-1.25,Z-.8]]});stand(-1.2,Z*.55,PI);seat(-X+1.1,Z*.72,R+.5);seat(X-.9,Z*.7,L);break
  case 'depot':case 'station':{
   const end=min(w*.5,3.4)/2+.5
   stand(0,-Z+.35,0,behind(end,-Z+1.93,-Z+.35))
   for(const g of [-.36,.36])for(const f of [1,-1])seat(f*(X-.55),Z*.2+g,-f*R,{own:true})
   stand(-.6,-Z+1.97,PI);stand(.65,-Z+1.97,PI);stand(-1.6,Z*.55,.3);stand(1.7,Z*.6,-.3);break
  }
  case 'bigtent':
   stand(0,-Z*.35,0,{keeper:true});stand(0,.55,PI);stand(-1.05,-.5,R);stand(1.05,.1,L);stand(0,Z*.7,0)
   seat(-1.7,-Z*.23,R-.4);seat(1.35,-Z*.5,L+.4);seat(-1.3,.9,R);seat(1.3,1.1,L);break
  case 'leanto':
   seat(-.95,Z*.42,.15);seat(.95,Z*.42,-.15);seat(0,Z*.35,0)
   stand(-X+.65,Z*.98,.2);stand(X-.65,Z*.98,-.2);stand(.35,Z*1.05,0);break
  case 'bandstand':
   seat(-.9,-.6,.2);seat(.9,-.6,-.2);stand(0,.35,0,{keeper:true});stand(-1.35,.6,.4);stand(1.35,.6,-.4);stand(0,-1.4,0);break
  default:{
   const roomy=X>2
   seat(X-.34,Z*.2,L,{table:true})
   if(roomy)seat(X-1.42,Z*.2,R,{table:true})
   seat(-X+.68,Z*.35,R,{own:true})
   if(roomy&&Z>1.8)seat(X-1.55,-Z+1.15,R+.6)
   stand(roomy?X-.65:.12,roomy?-Z+1.6:-Z+.45,roomy?PI:R,{for:'stir',via:roomy?[[.6,-Z+1.28]]:[]});stand(roomy?-.35:-.1,-Z*.35,.3);stand(-X+1.7+(roomy?.32:0),-Z+1.1-(roomy?.32:0),L,{via:[[0,-Z+1.6]]});stand(roomy?-.9:-.4,Z*.72,.4);stand(roomy?.45:0,Z*.3,PI)
  }
 }
 return {seats,stands}
}
// Benches at a table, a log bench, and the ring of stones round a fire. Where
// nothing is built in, whoever sits brings a stool: see seatsOutdoors.
export const seatsAt={
 table:[[-.42,.78,PI],[.42,-.78,0],[.42,.78,PI],[-.42,-.78,0]],
 bench:[[-.42,0,0],[.42,0,0]]
}
