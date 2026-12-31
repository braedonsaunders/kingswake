import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three/webgpu'
import {strokes,digTarget,fillTarget,plans} from '../shared/rules.js'
import {digCheck} from '../shared/digging.js'
import {realmLand} from '../shared/lakeside.js'
import {shapes,kit,smoothHeight,levelWork} from '../src/earthBrush.js'
import {earthArt} from '../src/earthArt.js'
import {earthGuide} from '../src/earthGuide.js'

test('the spade and kit between them still reach every old stroke',()=>{
 const tools=[...shapes,...kit]
 assert.equal(new Set(tools.map(([id])=>earthArt(id))).size,tools.length)
 for(const [id,,i] of shapes){
  const b=strokes[i]
  assert.ok(!b.water&&!b.fit&&!b.blast,id)
 }
 for(const [id,,i,cost] of kit){
  if(id==='lamp')assert.deepEqual(cost,plans.lamp.cost)
  else assert.ok(strokes[i].water||strokes[i].fit||strokes[i].blast,id)
  assert.ok(Object.values(cost).every(n=>n>0))
 }
 for(const i of strokes.keys())assert.ok(tools.some(t=>t[2]===i),strokes[i].name)
})

test('smooth follows the local path and limits the pull of a deep hole',()=>{
 const shore={ray:()=>({x:0,y:3,z:0}),floor:x=>x>1?-120:3}
 const g={shore,walker:{yaw:0,pitch:-.4},stroke:3}
 assert.equal(smoothHeight(g),2.93)
 shore.floor=x=>3+x*.2
 assert.equal(smoothHeight(g),3)
})

// The only browser dependency here is the number painted on the rod.
function preview(t,p,digAt,stroke,lane=false){
 const scene=new Scene(),text=[]
 const ctx={fillRect(){},strokeRect(){},fillText(s){text.push(s)}}
 const doc=globalThis.document
 let show
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  show=earthGuide(scene,t)
 }finally{if(doc)globalThis.document=doc;else delete globalThis.document}
 const game={mode:'play',p:{...p,tool:'shovel'},digAt,stroke}
 show(game)
 const root=scene.children[0],sheet=root.children.find(m=>m.isMesh)
 assert.ok(root.visible)
 show(game,true)
 // A flat sheet hides under a panel. A whole ramp stays in sight.
 assert.equal(root.visible,lane)
 return {...sheet.geometry.attributes,n:sheet.geometry.drawRange.count,text}
}

test('one level sheet shows the cut bank and the filled hole at the finished height',()=>{
 const atlas=realmLand({height:(x,z)=>z>0?2:x<0?2.6:-4,water:()=>false})
 const q={x:0,y:2,z:2.6,yaw:0,pitch:-.36}
 const d=digCheck({atlas,v:{builds:[]},q,tool:'shovel',stroke:3,width:300,level:2})
 assert.equal(levelWork(d),'Fills 6.0 m in one stroke')
 const {position:p,color:c,n,text}=preview(atlas,q,d.hit,3)
 assert.deepEqual(text,['2.00 m'])
 let cut=0,fill=0
 for(let i=0;i<n;i++){
  assert.equal(p.getY(i),2)
  if(p.getZ(i)>=0)continue
  if(p.getX(i)<0){assert.ok(c.getX(i)>c.getY(i));cut++}
  else{assert.ok(c.getX(i)<c.getY(i));fill++}
 }
 assert.ok(cut&&fill)
})

test('the curved preview reaches the bottom of a cut and the crown of a fill',()=>{
 const t=realmLand({height:()=>3,water:()=>false})
 const q={x:0,y:3,z:0,yaw:0,pitch:-.6}
 for(const h of [digTarget(t,q,'shovel',2),fillTarget(t,q,1)]){
  const {position:p,n}=preview(t,q,h,h.fill?1:2)
  assert.ok(n>0)
  assert.ok(Math.abs(p.getY(0)-(h.y+(h.fill?h.r:-h.r)))<.001)
  for(let i=0;i<n;i++)assert.ok(Math.abs(Math.hypot(p.getX(i)-h.x,p.getY(i)-h.y,p.getZ(i)-h.z)-h.r)<.001)
 }
})

test('a ramp is drawn from the boots to its far end with its rise beside it, and only outlined when it is done',()=>{
 const t=realmLand({height:()=>5,water:()=>false}),q={x:0,y:5,z:0,yaw:0,pitch:-.2}
 for(const stroke of [5,6]){
  const ask=()=>digCheck({atlas:t,v:{builds:[]},q,tool:'shovel',stroke,width:200,level:7})
  const d=ask(),{position:p,n,text}=preview(t,q,d.hit,stroke,true)
  assert.deepEqual(text,['+2.0 m'])
  let top=-9,far=0
  for(let i=0;i<n;i++){top=Math.max(top,p.getY(i));far=Math.max(far,-p.getZ(i))}
  assert.ok(Math.abs(top-7)<.05&&Math.abs(far-d.lane.far)<.05,[top,far].join())
  assert.equal(preview(t,q,{...d.hit,lane:{...d.lane,done:true}},stroke,true).n,0)
 }
})
