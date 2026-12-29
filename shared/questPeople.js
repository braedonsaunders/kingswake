const {hypot,atan2,abs,PI}=Math
const fen={name:'Fen',as:'lad',size:.7,look:0x5a4632}
export const people={
 'toll/start':{...fen,by:'floor',pose:'slate',slate:['my voice','for the bell','~again']},'toll/slate':{...fen,by:'pier',pose:'slate',slate:['| |','| | |']},'toll/answer':{...fen,by:'hearth'},
 'veil/nest':{name:'The cook',as:'goodwife',dye:0x8a4a32,by:'hearth',holds:[[-1,'spoon',0,-.08,-.02,0,-1.2]]},
 'cairn/bad':{name:'The man in the long coat',as:'lord',dye:0x2c3036,by:'bar',holds:[[1,'scrolls',0,-.1,-.04,0,0,0,.4]]},
 'saint/dig':{name:'The bread woman',as:'maid',dye:0x7a5a3a,by:'hearth',holds:[[1,'loaf',0,-.12,-.05]]},
 'beacon/last':{name:'The glassblower',as:'crone',dye:0x44606a,by:'hearth',holds:[[1,'bowl',0,-.11,-.06,0,-.2]]}
}
export const keyOf=(story,page)=>{for(const k in story.pages)if(story.pages[k]===page)return k}
// The nearest bit of floor to a wish that has room for a pair of elbows.
function floorNear(town,inn,x,z,shy){
 const free=(x,z)=>{const p=town.world(x,z);return !town.blocked(p.x,p.z)}
 let best=null,cost=1e9
 for(let a=-inn.w/2+.5;a<inn.w/2-.4;a+=.2)for(let b=-inn.d/2+.5;b<inn.d/2-.6;b+=.2){
  const X=inn.x+a,Z=inn.z+b;let ok=true
  for(let i=0;i<8&&ok;i++)ok=free(X+.34*Math.cos(i*PI/4),Z+.34*Math.sin(i*PI/4))
  if(!ok||shy.some(q=>hypot(q.x-X,q.z-Z)<q.r))continue
  const d=hypot(X-x,Z-z);if(d<cost){cost=d;best={x:X,z:Z}}
 }
 return best
}
export function spot(town,by){
  if(by==='pier'){const s=town.local(town.spawn.x,town.spawn.z),p=town.world(s.x+1.5,s.z-1.4),q=town.world(s.x+1.5,s.z+4);return {...p,y:town.spawn.y,a:atan2(q.x-p.x,q.z-p.z)}}
  const inn=town.lots.find(l=>l.room);if(!inn)return null
  const {fireSeats,bar,table}=inn.room,door={x:inn.x,z:inn.z+inn.d/2}
  const want={hearth:fireSeats[0],bar:[bar.x+1.2*Math.sin(bar.a)-.6*Math.cos(bar.a),bar.z+1.2*Math.cos(bar.a)],floor:[bar.x*.5,1.2]}[by]
  const l=floorNear(town,inn,inn.x+want[0],inn.z+want[1],[{...door,r:1.5},{x:inn.x+table.x,z:inn.z+table.z,r:1.2}]);if(!l)return null
  const p=town.world(l.x,l.z),q=town.world(inn.x+.3,inn.z+.6);return {...p,y:inn.y,a:atan2(q.x-p.x,q.z-p.z)}
 }
 // By the fire of the camp on the road, on the side one comes up to it from.
