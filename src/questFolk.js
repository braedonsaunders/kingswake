import * as T from 'three'
import {makeFolk} from './folk.js'
import {quests,readQuest,unlocked,emptyJournal} from '../shared/quests.js'
import {townAt} from '../shared/lakeside.js'
import {byRoad} from '../shared/marches.js'
import {district} from '../shared/streets.js'
import {stock,piece} from './props.js'
import {glowball} from './beacons.js'
const {hypot,atan2,abs,PI}=Math
// Those of the mysteries who are not anybody's shopkeeper. Each turns up where
// their page is read, while it is the page to read, and is gone afterwards.
// by: the hearth, the bar, the open floor of the inn, or the end of the pier.
const fen={name:'Fen',as:'lad',size:.7,look:0x5a4632}
const people={
 'toll/start':{...fen,by:'floor'},'toll/slate':{...fen,by:'pier'},'toll/answer':{...fen,by:'hearth'},
 'veil/nest':{name:'The cook',as:'goodwife',dye:0x8a4a32,by:'hearth',holds:[[-1,'spoon',0,-.08,-.02,0,-1.2]]},
 'cairn/bad':{name:'The man in the long coat',as:'lord',dye:0x2c3036,by:'bar',holds:[[1,'scrolls',0,-.1,-.04,0,0,0,.4]]},
 'saint/dig':{name:'The bread woman',as:'maid',dye:0x7a5a3a,by:'hearth',holds:[[1,'loaf',0,-.12,-.05]]},
 'beacon/last':{name:'The glassblower',as:'crone',dye:0x44606a,by:'hearth',holds:[[1,'bowl',0,-.11,-.06,0,-.2]]}
}
// And the pages with nobody to read them: something is lying there to be picked
// up and turned over. [piece, x, y, z, turn, size, dye, pitch, roll]
const table=[['sidetable',0,0,0,.2,.72]],cask=[['barrel',0,0,0,.4,.85]]
const things={
 'bowls/sink':{by:'bar',top:.7,set:[...table,['bowl',.02,.54,.03,.4,1.05],['candle',-.17,.54,-.1,0,1.1],['spoon',.2,.55,.12,.8,1]]},
 'crown/bake':{by:'hearth',top:.8,set:[['sack',-.1,0,-.05,.5,.8],['grain',.42,0,.12,1.3,.7],['loaf',-.08,.66,0,.3,1],['scrolls',.4,.46,.1,1,.7]]},
 'star/copy':{by:'floor',top:.75,set:[...table,['board',0,.54,.02,.3,1.05],['scrolls',-.1,.57,-.06,1.1,.6],['trowel',.16,.55,.14,.7,.8]]},
 'veil/flight':{by:'pier',top:.95,set:[['fishbasket',0,0,0,.4,.95],['bucket',.55,0,-.3,0,1],['trout',.02,.2,.02,.5,.85]]},
 'lamp/lens':{by:'pier',top:1.15,set:[...cask,['lantern',0,.74,0,.3,1,0x6fd08a],['coil',.75,0,-.25,0,.8]]},
 'tarn/bait':{by:'pier',top:1.2,set:[...cask,['loon',0,.74,0,1.1,.62],['netheap',-.9,0,-.4,.4,.7]]},
 'soundings/reply':{by:'pier',top:.8,set:[['coil',0,0,0,.3,1],['bell',.05,.3,.02,.2,1.15]]},
 'toll/camp':{by:'road',top:.6,set:[['stone1',0,0,0,.3,2.2],['mace',.02,.32,-.2,.5,1,0x2a2624,1.35],['coil',.45,0,.3,0,.5]]},
 'elm/wood':{by:'road',top:.85,set:[['stump',0,0,0,.4,.55],['pelt',.05,.26,0,.7,.55,0x7ea2e2],['trowel',-.42,.02,.4,1,1]]},
 'rook/spur':{by:'road',top:.75,set:[['backpack',0,0,0,.4,1],['scrolls',.45,.01,.15,.8,.9],['helmet',-.45,0,.2,-.4,1]]},
 'ash/forge':{by:'road',top:1,set:[['anvil',0,0,0,.4,.9],['embers',.75,0,.35,.3,.7],['hammer',.05,.72,.02,.4,1,null,0,1.5]]}
}
const keyOf=(story,page)=>{for(const k in story.pages)if(story.pages[k]===page)return k}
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
export function makeQuestFolk(scene,chart,g){
 let now={},looked=-9
 const base=new T.Group();base.name='Quest folk';scene.add(base)
 function spot(town,by){
  if(by==='pier'){const s=town.local(town.spawn.x,town.spawn.z),p=town.world(s.x+1.5,s.z-1.4),q=town.world(s.x+1.5,s.z+4);return {...p,y:town.spawn.y,a:atan2(q.x-p.x,q.z-p.z)}}
  const inn=town.lots.find(l=>l.room);if(!inn)return null
  const {hearth,bar,table}=inn.room,door={x:inn.x,z:inn.z+inn.d/2},want={hearth:[hearth.x+1.2,hearth.z+1.3],bar:[bar.x-.6,bar.z+1.2],floor:[bar.x+.4,1.2]}[by]
  const l=floorNear(town,inn,inn.x+want[0],inn.z+want[1],[{...door,r:1.5},{x:inn.x+table.x,z:inn.z+table.z,r:1.2}]);if(!l)return null
  const p=town.world(l.x,l.z),q=town.world(inn.x+.3,inn.z+.6);return {...p,y:inn.y,a:atan2(q.x-p.x,q.z-p.z)}
 }
 // By the fire of the camp on the road, on the side one comes up to it from.
 function wayside(town){
  const c=byRoad.get('road-'+town.port.id),a=atan2(town.port.x-c.x,town.port.z-c.z)
  for(const r of [2.1,2.8,3.6])for(const t of [0,.5,-.5,1,-1]){const x=c.x+r*Math.sin(a+t),z=c.z+r*Math.cos(a+t);if(!chart.solid?.(x,chart.height(x,z)+.5,z))return {x,z,y:chart.height(x,z),a:a+t}}
  return null
 }
 function stand(key,town){
  const o=people[key]||things[key],at=o.by==='road'?wayside(town):spot(town,o.by);if(!at)return null
  const root=new T.Group();root.position.set(at.x,at.y,at.z);base.add(root)
  if(o.set){
   const goods=stock(o.set.map(p=>piece(...p)));root.rotation.y=at.a;root.add(goods)
   const spark=glowball(0xffe2a0,.5);spark.position.y=o.top;root.add(spark)
   return {key,at,root,thing:true,port:town.port.id,folk:{update({t}){spark.material.uniforms.power.value=.05+.42*Math.max(0,Math.sin(t*1.7))**10},dispose(){goods.release();spark.geometry.dispose();spark.material.dispose()}}}
  }
  const folk=makeFolk({root,site:{id:'quest',yaw:0},toWorld:(x,z)=>({x:at.x+x,z:at.z+z})},[{...o,id:key,x:0,z:0,y:0,a:at.a,dye:o.dye??o.look,turns:true,far:70}])
  return {key,at,root,folk,name:o.name,actor:folk.all[0],port:town.port.id}
 }
 function look(){
  const w=g.walker,port=w&&chart.nearest(w.x,w.z),c=port&&byRoad.get('road-'+port.id),inTown=w&&townAt(chart,w.x,w.z)
  const town=inTown||c&&hypot(c.x-w.x,c.z-w.z)<220&&district(chart.source||chart,port)||null,book=g.p?.quests||emptyJournal(),want={}
  if(town)for(const id of new Set([...Object.keys(people),...Object.keys(things)].map(k=>k.split('/')[0]))){
   const e=readQuest(id,book);if(!e.page||!e.record&&!unlocked(e.story,book,g.p,g.w))continue
   const key=id+'/'+keyOf(e.story,e.page);if((people[key]||things[key])&&e.page.at.startsWith(town.port.id+'.')&&(inTown||things[key]?.by==='road'))want[key]=1
  }
  for(const k in now)if(!want[k]&&g.mode!=='dialog'){now[k]?.folk.dispose();now[k]?.root.removeFromParent();delete now[k]}
  for(const k in want)if(!(k in now))now[k]=stand(k,town)
 }
 return {
  update(dt,camera,night){
   if(g.clock-looked>.6){looked=g.clock;look()}
   for(const k in now)now[k]?.folk.update({t:g.clock,g,camera,night})
  },
  // Who reads this page out, if it is anybody.
  of(e){return e?.page&&now[e.id+'/'+keyOf(e.story,e.page)]||null},
  // A page with somebody to it is read by going up to them.
  near(e,r=2.6){const f=this.of(e),q=g.walker;return !f||!!q&&hypot(f.at.x-q.x,f.at.z-q.z)<r&&abs(f.at.y-q.y)<2},
  // Looking straight at them: they come before the card players and the boat.
  faced(e){const f=this.of(e),q=g.walker;if(!f||!q||!this.near(e))return false;const dx=f.at.x-q.x,dz=f.at.z-q.z,d=hypot(dx,dz);return d<.8||(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))/d>.7},
  get all(){return Object.values(now).filter(Boolean)}
 }
}
