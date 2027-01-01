import test from 'node:test'
import assert from 'node:assert/strict'
import {firstSpace,placementError} from '../shared/workshop.js'
import {headroom} from '../shared/deckJump.js'
import {sailPlan} from '../src/navyLoft.js'
import {bombard} from '../src/shipArms.js'
import library from '../src/library.js'
import {hulls,gunAt,muzzle,portX} from '../shared/navy.js'
import {quarterStores,form,hullPlan,wayOut,lowerDeck,gunMount,bowsprit,shrouds,partners} from '../shared/hullDeck.js'
import {plottingRoom,chartTable,cabinOf,paceCabin,cabinBase,safeAboard,refitCabin} from '../shared/cabins.js'

const {abs,min,max,hypot,round}=Math
const {min:low,max:high}=bombard().boundingBox
// Sweep a person's shoulders through the model. Check the actual stocks,
// lashings and stays independently of the smaller radius used for steering.
function obstacles(hull){
 const h=hulls[hull],f=form(hull),list=[]
 const block=(name,x,z,w,d=w)=>list.push({name,x,z,w,d})
 const line=(name,a,b,r)=>{
  const n=Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/.05)
  for(let i=0;i<=n;i++){
   const [x,y,z]=a.map((u,j)=>u+(b[j]-u)*i/n)
   if(y<f.sheer(z/f.half)+2.05+r)block(name,x,z,r+.025)
  }
 }
 for(const m of h.masts){
  const [,height]=m
  block('mast',0,m[0]*h.L,(.05+height*.0074)*partners(hull))
  for(const [a,b] of shrouds(hull,m))line('stay',a,b,.025)
 }
 for(const side of [-1,1])for(let i=0;i<h.guns;i++){
  const z=gunAt(h,i)
  for(const key of ['saker','basilisk','drake']){
   const {x,sx,sz,rope}=gunMount(hull,side,i,key)
   const inner=abs(x)-high.z*sz,outer=abs(x)-low.z*sz
   block(key,side*(inner+outer)/2,z,(outer-inner)/2,high.x*sx)
   for(let j=1;j<rope.length;j++)line('breeching',rope[j-1],rope[j],.033)
  }
 }
 for(const s of f.stairs)block('stair',s.x,f.half*f.quarter-f.run*.5,s.w+.055,f.run*.5)
 return list
}
test('The bowsprit clears the whole turn of each deck weapon, even in recoil',()=>{
 for(const hull of [...Object.keys(hulls),'twodeck','dreadnought']){
  const h=hulls[hull]
  if(h.plant)continue
  const {heel,r}=bowsprit(h),z=muzzle(h,'deck')[2]+.85
  for(const name of ['mortar','ballista']){
   const {low,high}=library.props[name]
   const extent=low.map((v,i)=>max(abs(v),abs(high[i])))
   assert.ok(z-heel[2]>hypot(...extent)+.44+r,hull+' '+name)
  }
 }
})
test('Every gangway leads to a clear flight and a full-height cabin door',()=>{
 const faults=[]
 for(const hull of Object.keys(hulls)){
  if(hulls[hull].oared)continue
  const c=cabinOf(hull),{f}=c,d=hullPlan(hull),z=wayOut(hull),gear=obstacles(hull)
  const hit=(x,z)=>gear.find(a=>hypot(max(0,abs(a.x-x)-a.w),max(0,abs(a.z-z)-a.d))<.45)
  // Include the coamings and the house as well as everything above.
  const free=(x,z)=>abs(x)<f.width(z/f.half)-.61&&z<c.z-.44&&z>-f.half*.8&&!hit(x,z)&&d.free(x,z,f.sheer(z/f.half)+.05)
  const destinations=[[c.x,c.z-.55,'door'],...f.stairs.map(s=>[s.x,c.z-f.run-.57,'stair'])]
  const a=lowerDeck(hull)
  if(a)destinations.push([a.x,a.top-a.dir*.55,'hatch'])
  for(const side of [-1,1]){
   const start=side*(f.width(z/f.half)-.65),seen=new Set(),queue=[[start,z]]
   for(let i=0;i<queue.length;i++){
    const [x,v]=queue[i],key=round((x-start)*10)+','+round((v-z)*10)
    if(seen.has(key)||!free(x,v))continue
    seen.add(key)
    queue.push([x+.1,v],[x-.1,v],[x,v-.1],[x,v+.1])
   }
   for(const [x,v,name] of destinations)if(!queue.some(([u,w])=>hypot(u-x,w-v)<.12&&free(u,w)))faults.push([hull,side,name,hit(x,v)?.name,hit(start,z)?.name])
  }
  assert.ok(c.w*2>=1&&c.top-c.sill>=2,hull)
  const q={x:c.x,z:c.z-1.1,y:c.sill}
  paceCabin(hull,q,0,1.1+c.run+.02,true,{hull})
  assert.ok(abs(q.y-c.floor)<.02&&q.z>=c.z+c.run,hull+' cabin')
  for(const s of f.stairs){
   const q={x:s.x,z:c.z-f.run-.57,y:f.sheer((c.z-f.run-.57)/f.half)}
   d.pacing(q,0,f.run+.91)
   assert.ok(s.w>=.52&&abs(q.y-f.floorY)<.07,hull+' wheel')
  }
 }
 assert.deepEqual(faults,[])
})

test('All original lower decks and the Sovereign still take a watch',()=>{
 for(const hull of ['swift','trader','scow','schooner','tug','barge','brig','heron','frigate','liner','gunscow','longbarge','sovereign','crown','packet']){
  const a=lowerDeck(hull)
  assert.ok(a?.places.length>=2,hull)
  assert.ok(a.places.some(p=>p.place==='landing'),hull)
 }
 assert.deepEqual(lowerDeck('sovereign').places.map(p=>p.place),['landing','hammock','mess','galley'])
 assert.equal(lowerDeck('liner').rooms.length,2)
})

test('A lower companion can be walked down, turned on and climbed back up',()=>{
 for(const hull of Object.keys(hulls)){
  const a=lowerDeck(hull)
  if(!a)continue
  assert.ok(a.beam-a.y>=1.9,hull)
  for(const [l,r,u,v] of hullPlan(hull).solid[0]){
   if(u===a.z-a.run&&v===a.z&&l===a.x-.56)continue
   assert.ok(l>=a.x+.605||r<=a.x-.605||u>=a.z+.06||v<=a.z-a.run-.06,hull+' hatch obstructed')
  }
  const z=a.top-a.dir*.55,q={x:a.x,y:a.lip,z}
  assert.ok(hullPlan(hull).free(q.x,q.z,q.y),hull)
  paceCabin(hull,q,0,a.dir*(a.run+1.13))
  assert.equal(q.y,a.y,hull)
  assert.ok(q.y+headroom(hull,q)+1.78<=a.beam+.001,hull)
  paceCabin(hull,q,0,-a.dir*(a.run+1.13))
  assert.ok(Math.abs(q.z-z)<.01&&q.level===0,hull)
 }
})

test('The after signal mast leaves a full stride above Northern Star’s hatch',()=>{
 const a=lowerDeck('liner'),d=hullPlan('liner')
 for(let v=.36;v<=1.74;v+=.06)for(const u of [-.23,0,.23])assert.ok(d.free(a.x+u,a.top-a.dir*v,a.lip))
})

test('A shoulder against either jamb guides a forward stride onto the lower stair',()=>{
 for(const hull of Object.keys(hulls)){
  const a=lowerDeck(hull)
  if(!a)continue
  for(const e of [-1,1])for(const dt of [1/20,1/60,1/144]){
   const x=a.x+e*.44,z=a.top-a.dir*.55
   const q={x,y:a.lip,z},step=3.45*dt
   const walk=dir=>{
    for(let i=0;i*step<a.run+1.16;i++)paceCabin(hull,q,0,step*dir,false,{hull})
   }
   walk(a.dir)
   assert.equal(q.y,a.y,hull+' down')
   if(Math.abs(x)<a.lane)q.x=x
   walk(-a.dir)
   assert.equal(q.level,0,hull+' up')
   const past={x,y:a.lip,z}
   paceCabin(hull,past,-.88*e,0,false,{hull})
   assert.ok(Math.abs(past.y-a.lip)<.1,hull+' across')
  }
 }
})

test('A captain can add a weapons bench and keep an old locker when its wall moves',()=>{
 const ship={hull:'frigate',furniture:[]},b=cabinBase(ship)
 const bench={...firstSpace(b,'bench',[]),id:1,rev:4},locker={kind:'chest',id:9,rev:6,x:3.1,z:b.z+1,r:0,goods:{ore:3}}
 ship.furniture.push(bench,locker)
 const moved=refitCabin(ship),base=cabinBase(moved)
 assert.equal(moved.furniture[0],bench)
 assert.equal(moved.furniture.length,2)
 assert.notEqual(moved.furniture[1].x,locker.x)
 assert.deepEqual(moved.furniture[1].goods,locker.goods)
 for(const f of moved.furniture)assert.equal(placementError(base,f),'')
 assert.equal(refitCabin(moved),moved)
 const blocked={x:0,z:.37,y:hulls.frigate.H}
 const q=safeAboard(ship,blocked)
 assert.notEqual(q,blocked)
 assert.ok(hullPlan(ship.hull).free(q.x,q.z,q.y))
})

test('A chart table gives way to the owner’s own workshop',()=>{
 const ship={hull:'frigate'},b=cabinBase(ship),c=cabinOf(ship.hull)
 const t=chartTable(c,b.furniture)
 assert.ok(t)
 const f={kind:'bench',id:17,rev:3,x:1.24,z:t.z,r:0}
 assert.equal(placementError(b,f),'')
 ship.furniture=[...b.furniture,f]
 assert.equal(chartTable(c,cabinBase(ship).furniture),undefined)
 assert.equal(refitCabin(ship),ship)
})

test('An owner can take up the state room platform for a workshop',()=>{
 const hull='crown',s={hull},c=cabinOf(hull)
 const q={x:c.x,z:c.z-.69,y:c.sill}
 paceCabin(hull,q,0,c.end-2.31-q.z,true,s)
 assert.ok(abs(q.y-c.floor-.18)<.001)
 paceCabin(hull,q,0,c.z-.65-q.z,true,s)
 assert.ok(q.z<c.z-.5)
 const b=cabinBase(s)
 s.furniture=[{...firstSpace(b,'bench',[]),id:63,rev:2}]
 assert.equal(placementError(b,s.furniture[0]),'')
 paceCabin(hull,q,0,c.end-2.31-q.z,true,s)
 assert.equal(q.y,c.floor)
 assert.equal(refitCabin(s),s)
})

test('The saloon steps lead up to the piano and down to the door again',()=>{
 const hull='liner',s={hull},c=cabinOf(hull)
 const q={x:c.x,z:c.z-.65,y:c.sill}
 paceCabin(hull,q,0,c.run+1.98,true,s)
 paceCabin(hull,q,-.84-q.x,0,true,s)
 for(const [back,rise] of [[2.65,.15],[1.31,.295],[3.75,0]]){
  paceCabin(hull,q,0,c.end-back-q.z,true,s)
  assert.ok(abs(q.y-c.floor-rise)<.001)
 }
})

test('The fleet flagship has stern windows too, although she is never sold',()=>{
 for(const hull of Object.getOwnPropertyNames(hulls))if(!hulls[hull].oared)assert.ok(cabinOf(hull).glass?.panes>=2,hull)
})

test('The new fittings leave the same nine hulls available as weapons workshops',()=>{
 for(const hull of ['scow','trader','barge','longbarge','brig','crown','frigate','liner','packet']){
  for(const kind of ['bench','gunsmith']){
   const b=cabinBase({hull}),f={...firstSpace(b,kind,[]),id:148,rev:3}
   assert.equal(placementError(b,f),'',hull)
   const saved={hull,furniture:[...b.furniture,f]}
   assert.equal(refitCabin(saved),saved)
  }
 }
})

test('Only the fleet three-decker adds a third tier of firing positions',()=>{
 assert.ok(!Object.keys(hulls).includes('dreadnought'))
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const h=hulls[hull]
  if(h.twins){
   for(const e of [-1,1]){
    const z=e*.255*h.L
    assert.deepEqual(muzzle(h,'deck',e>0?1:0),[e*(portX(h,z)+.27),h.H+6.56,z])
   }
  }else assert.deepEqual(muzzle(h,'deck'),[0,h.H+1.45,-h.L*.395-.85])
  for(const bank of ['left','right']){
   const e=bank==='left'?-1:1
   for(let i=0;i<h.guns+(h.lower||0);i++){
    const z=gunAt(h,i),x=e*(h.lower?portX(h,z):h.B*.48)+.65*e
    const y=hull==='dreadnought'&&i>=24?h.H-3.28:h.H+(i>=h.guns?-1.64:.68)
    assert.deepEqual(muzzle(h,bank,i),[x,y,z],hull)
   }
  }
 }
 const h=hulls.dreadnought
 assert.equal(h.guns+h.lower,36)
 assert.equal(new Set([0,12,24].map(i=>muzzle(h,'left',i)[1])).size,3)
 assert.ok(hullPlan('dreadnought').way(1))
})

test('The after deck keeps a way from each stair to the wheel, stores and colours',()=>{
 for(const [hull,gear] of Object.entries(quarterStores)){
  const d=hullPlan(hull),f=form(hull)
  for(const [kind,x,z,w,l] of gear){
   assert.ok(z-l>=.6*d.half&&z+l<=d.half&&abs(x)+w<f.width((z+l)/d.half)-.24,hull+' '+kind)
   assert.ok(!d.free(x,z,d.floorY),hull+' '+kind+' is solid')
  }
  for(const s of f.stairs)assert.ok(d.free(s.x,d.half*.6+.41,d.floorY),hull+' stair')
  for(const q of [d.chest,d.colours,{x:0,z:d.L*.38+.91}])assert.ok(d.spots.some(p=>p.l===1&&hypot(q.x-p.x,q.z-p.z)<.45),hull+' after deck')
 }
})

test('The officers’ tables give way to a workshop and a saved sailor steps clear of them',()=>{
 for(const hull of ['dreadnought','twodeck']){
  const ship={hull},c=cabinOf(hull),b=cabinBase(ship),t=chartTable(c,b.furniture)
  const at={x:t.x,y:c.floor,z:t.z},q=safeAboard(ship,at)
  assert.ok(abs(q.x-t.x)>=t.w/2+.16,hull)
  assert.equal(safeAboard(ship,q),q,hull)
  const bench={kind:'bench',x:-1.5,z:b.z+.61,r:0,id:4,rev:7}
  assert.equal(placementError(b,bench),'',hull)
  ship.furniture=[bench]
  assert.equal(chartTable(c,ship.furniture),undefined,hull)
  assert.equal(refitCabin(ship),ship,hull)
  assert.equal(safeAboard(ship,at),at,hull)
 }
})

test('Moose carries spare spars clear of the crew, both landings and the passage to the stove',()=>{
 const ship={hull:'longbarge'},a=lowerDeck(ship.hull),{x,z,half}=a.spars
 for(const p of a.places)assert.ok(a.clear(p.x,p.z),p.place)
 for(const u of [-.45,0,.45])for(let v=a.fore;v<=a.aft;v+=.1)assert.ok(a.clear(u,v))
 for(const e of [-1,1]){
  for(const v of [z-half,z,z+half])assert.equal(a.clear(e*x,v),false)
  const q=safeAboard(ship,{x:e*x,y:a.y,z})
  assert.ok(a.clear(q.x,q.z)&&abs(e*x-q.x)<.74)
  assert.equal(safeAboard(ship,q),q)
 }
})

test('The plotting room leaves the prize chest accessible and gives way to owner fittings',()=>{
 const s={hull:'dreadnought'},c=cabinOf(s.hull)
 for(const {x,z} of plottingRoom){
  const p={x,y:c.floor,z}
  const clear=safeAboard(s,p)
  assert.notEqual(clear,p)
  assert.equal(safeAboard(s,clear),clear)
  assert.equal(safeAboard({...s,furniture:[{kind:'carpet',x:0,z:c.centre,r:0}]},p),p)
 }
 const deck={x:c.x,z:c.z-.5,y:c.sill}
 paceCabin(s.hull,deck,0,c.box.z-.45-deck.z,true,s)
 paceCabin(s.hull,deck,c.box.x-.4-deck.x,0,true,s)
 assert.ok(hypot(deck.x-c.box.x,deck.z-c.box.z)<.7)
})

test('Both runners of a bombard stay on the deck and the bore clears the hull',()=>{
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const h=hulls[hull],f=form(hull)
  for(const bank of [-1,1])for(let i=0;i<h.guns;i++)for(const key of ['drake','saker','basilisk']){
   const {x,z,sx,sz,rope}=gunMount(hull,bank,i,key)
   const at=hull+' '+key+' '+bank+' '+i
   // Measure the sole of the actual casting, including the forward
   // corners on the curve of the bow.
   const p=bombard().attributes.position
   for(let j=0;j<p.count;j++)if(p.getY(j)<.035){
    assert.ok(abs(x)-p.getZ(j)*sz<=f.width((z+p.getX(j)*sx)/f.half)-.1,at)
   }
   assert.ok(abs(x)-low.z*sz>f.width(z/f.half)+.1,at)
   assert.ok(abs(x)-high.z*sz>abs(rope[3][0]),at)
  }
 }
})

test('The channels clear the gunport lids when the ship runs out her guns',()=>{
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const h=hulls[hull],f=form(hull)
  if(h.steam)continue
  for(const mast of h.masts){
   const port=shrouds(hull,mast).filter(([p])=>p[0]<0)
   const a=port[0][0],b=port.at(-1)[0],bottom=min(a[1],b[1])-.09
   for(let i=0;i<h.guns;i++){
    const z=gunAt(h,i),reach=.22+(h.lower?.53:.28)
    if(z<a[2]-reach||z>b[2]+reach)continue
    const lid=f.sheer(z/f.half)+(h.lower?1.07:.89)+.07+.24
    assert.ok(bottom>lid+.05,hull+' port '+i)
   }
  }
 }
})

test('The feet of the wing sails clear the helm on every tack',()=>{
 for(const hull of ['heron','mackinaw','sovereign']){
  const h=hulls[hull]
  for(const rig of ['lateen','square','plain'])for(const i of h.masts.keys()){
   const q=sailPlan({hull,fit:{rig}},h,i)
   if(!q.width)continue
   assert.equal(q.cut,'wing')
   assert.ok(q.head-q.fall>=form(hull).floorY+2.3,hull)
  }
 }
})
