// Photographs everything that can be built, one at a time on good ground in the
// game itself, for the cards of the survey. Writes PNGs to shots/plans; then
//   python3 tools/catalogue.py   makes the small ones in public/art/plans.
// Arguments: the level to photograph (0, 1 or 2) and which kinds, if not all.
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('../tests/harness.mjs')
const {works,moorage,canImprove}=await import('../shared/works.js'),{homes}=await import('../shared/homes.js'),{pieces}=await import('../shared/carpentry.js')
const {plans}=await import('../shared/rules.js'),{footing}=await import('../shared/foundation.js'),{nearbyGrove}=await import('../shared/grove.js')
const {mkdirSync}=await import('node:fs')
const {emptyGoods}=await import('../server/goods.js')
const level=+(process.argv[2]||0),only=process.argv[3]?.split(',')
const tall={slipway:2.1,dockCrane:5,coveredBridge:4,balcony:1,sawpit:2.5,smokeShed:3.8,rootCellar:2.7,shoreGun:2,mine:4.8,smelter:4.4,henHouse:2.3,byre:3.4,pigsty:2.8,sheepfold:2.8,smallChest:.84,largeChest:1.02,camp:2.4,store:2.9,woodyard:2.6,masonry:2.9,fishery:2.6,garden:1.5,wharf:3.4,harbour:6,kitchen:3.3,well:2.7,lamp:3.1,table:1,market:3}
const kinds=[...Object.keys(works),'cottage','smithy','watchtower','beacon','wall','keep',...Object.keys(pieces)].filter(k=>only?only.includes(k):!level||canImprove(k))
mkdirSync('shots/plans',{recursive:true})
const spots=[]
const v=await voyage('catalogue',({world,w,p,ashore})=>{
 const A=world.atlas,cx=-20900,cz=-900,all=[]
 for(let x=cx-1100;x<cx+1100;x+=20)for(let z=cz-1100;z<cz+1100;z+=20){
  const h=A.height(x,z);if(h<1.2||h>30)continue
  let lo=h,hi=h;for(let i=0;i<8;i++)for(const r of [5,9]){const a=i*Math.PI/4,q=A.height(x+r*Math.sin(a),z+r*Math.cos(a));lo=Math.min(lo,q);hi=Math.max(hi,q)}
  if(hi-lo>.75||Math.hypot(x+20600,z+900)<170)continue
  const n=nearbyGrove(A.source,x,z,16).filter(o=>Math.hypot(o.x-x,o.z-z)<16);if(n.filter(o=>o.type==='tree').length>2)continue
  all.push({x,z,s:(hi-lo)*2+n.length*.5-Math.min(8,nearbyGrove(A.source,x,z-28,14).length)*.15})
 }
 all.sort((a,b)=>a.s-b.s);const free=[];for(const o of all)if(!free.some(f=>Math.hypot(f.x-o.x,f.z-o.z)<46))free.push(o)
 let id=5000
 for(const kind of kinds){
  let at=free.shift(),r=0
  if(kind==='wharf'||kind==='harbour'){at=null;for(let x=cx-1500;x<cx+1500&&!at;x+=9)for(let z=cz-900;z<cz+2200&&!at;z+=9){const h=A.height(x,z);if(h<.1||h>1.2)continue;const m=moorage({kind,x,z,r:0},A);if(!m.error&&m.jetty<14)at={x,z}}}
  const b={id:id++,kind,x:at.x,z:at.z,r,owner:1,done:true,level:level&&canImprove(kind)?level:undefined,paid:{},count:9,total:9},site=footing(b,A,plans[kind]);Object.assign(b,site,{error:''})
  if(works[kind]?.capacity)b.goods=emptyGoods()
  if(['henHouse','byre','pigsty','sheepfold'].includes(kind))b.herd={n:4}
  if(kind==='garden')b.crop={at:2400*2-900,of:1000}
  w.province.builds.push(b);spots.push(b)
  // A fire some way behind, so that a garden grows and a cabin has its door.
  if(['garden','cabin'].includes(kind)){w.province.holds??=[];w.province.hearths??={};w.province.holds.push({id:b.id+500,name:'Catalogue',x:b.x,z:b.z-40,grade:3,owner:1,born:0});w.province.hearths[b.id+500]={folk:[],worn:{}}}
  // Nothing in front of the lens.
  for(const n of nearbyGrove(A.source,b.x,b.z,28))if(Math.hypot(n.x-b.x,n.z-b.z)<6.5||n.z>b.z-1&&Math.hypot(n.x-b.x,n.z-b.z)<(tall[kind]?19:27))w.province.felled[n.id]=1e9
 }
 p.tool='hands';p.stowed='axe';w.time=2400*2+800;ashore(spots[0].x+14,spots[0].z+18)
},{width:720,height:496,quality:'high'})
const {page}=v
try{
await wait(4000);await page.evaluate(()=>{window.kw.places.say=()=>{};document.head.insertAdjacentHTML('beforeend','<style>body>:not(#game):not(script){opacity:0!important}</style>')})
for(const b of spots){
 const out=b.kind==='harbour'?3+b.jetty/2:0
 const {w,d}=plans[b.kind],top=homes[b.kind]?.top||tall[b.kind]||2.2,R=Math.max(w,d*.9,top*1.15)*({garden:.98,table:1,keep:1.5,trophy:1.7,wharf:1.6,harbour:2.05,rail:1.5}[b.kind]||(top>8?1.12:pieces[b.kind]?1.75:1.36))+(works[b.kind]?.capacity ? .44 : 1.9),a=.52,up={byre:5,pigsty:5,henHouse:5,sheepfold:5,garden:3,trophy:1.6,table:.6,deck:.8,wharf:2,harbour:3.4}[b.kind]||0
 await page.evaluate(([x,z,tx,tz,h,th])=>{const g=window.kw,G=g.shore;document.body.classList.add('asleep');g.night.pose=c=>{const y0=Math.max(0,G.height(tx,tz));c.position.set(x,Math.max(0,G.height(x,z),y0)+h,z);c.near=.1;c.fov=42;c.lookAt(tx,y0+th,tz);return true}},[b.x+Math.sin(a)*R,b.z+out+Math.cos(a)*R,b.x,b.z+out,(works[b.kind]?.capacity ? .86 : 1.7)+up+top*.42,top*(top>8?.5:.42)])
 await wait(b===spots[0]?2500:1700)
 await page.screenshot({path:`shots/plans/${b.kind}${level||''}.png`})
}
console.log(spots.length,'errors',v.errors.length,v.errors[0]||'')
}finally{await v.close()}
process.exit(0)
