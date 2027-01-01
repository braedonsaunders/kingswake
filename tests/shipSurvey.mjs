// Run the same script in the reference checkout and the current checkout.
// Count resident geometry once the rooms have opened, including repeated props.
import {resident} from './shipCount.mjs'
import {voyage,wait} from './harness.mjs'
import {hulls,vessel} from '../shared/navy.js'
import {lowerDeck} from '../shared/hullDeck.js'
import * as cabins from '../shared/cabins.js'
import {writeFileSync} from 'node:fs'
process.env.VITE_DIAG='1'
const ids=process.env.HULLS?.split(',')||[...Object.keys(hulls),...(cabins.workCabin?['tea','winch']:[])]
const drafts={tea:.65,winch:.7}
const ship=id=>({...vessel(1,{id:'west',x:-17000,z:1500},drafts[id]?'tug':id),oldDraft:drafts[id]||0,active:true,grace:1e8,ambush:1e8,total:9000,anchor:false,canvas:1,sail:3,speed:7,trim:60,powder:true,cabinOpen:true,lock:false})
const v=await voyage('survey',({w,p})=>{
 if(p.first)p.first.s=3
 w.time=675;p.travel=null;p.shipless=false;p.atYard=false
 Object.assign(p.ship,ship(ids[0]))
},{width:960,height:576,preload:'./tests/fightFixture.mjs',before:async page=>{
 if(cabins.workCabin)await page.route('**/src/shipwright.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('m.quaternion.setFromUnitVectors(axis.set(e,0,0),dir)',`
   m.quaternion.setFromUnitVectors(axis.set(e,0,0),dir)
   if(s.id===1){
    const v=new T.Vector3(-e*reach,0,0).applyQuaternion(m.quaternion).add(m.position)
    const stats=(window.grips??={})
    const a=(stats[s.hull]??={hands:{},error:0})
    if(root)(a.live??={})[i+'/'+e]=true
    a.hands[i+'/'+e]=true;a.error=Math.max(a.error,v.distanceTo(palm))
   }`)})
 })
 await page.route('**/src/navy.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('if(active&&g.scope.aloft',`
   if(window.survey){
    const root=marks.get(s.id).model.root
    const [from,target,fov]=window.survey
    camera.position.copy(root.localToWorld(new T.Vector3(...from)))
    camera.lookAt(root.localToWorld(new T.Vector3(...target)))
    camera.fov=fov
    window.visiting=s.hull
    window.subject=root
   }
   if(active&&g.scope.aloft`)})
 })
}})
const {page}=v,stats={}
try{
 await v.until(s=>s.mode==='nav')
 await page.addStyleTag({content:'body *:not(canvas):not(:has(canvas)),#navy{display:none!important}'})
 for(const id of ids){
  const boat=ship(id),h=hulls[boat.hull],a=lowerDeck(boat.hull),c=h.oared?null:cabins.workCabin?cabins.workCabin(boat):cabins.cabinOf(id)
  const high=h.airship?28:Math.max(h.H+3,...h.masts.map(m=>m[1])),d=Math.max(h.L*1.15,high*1.56,h.airship?52:0)
  const views={beam:[[d,high*.61,d*.26],[0,high*.45,0],45]}
  if(c){
   const eye=c.floor+Math.min(1.57,c.ceiling-c.floor-.25)
   views.cabin=[[c.x,eye,c.z+c.run+.22],[-c.x*.39,c.floor+.91,c.end-.28],84]
  }else views.deck=[[h.B*.26,h.H+1.37,h.L*.21],[0,h.H+.31,-h.L*.19],78]
  if(h.sweeps)views.sweeps=[[2.95,1.18,3.42],[2.51,.88,.21],74]
  if(a)views.hold=[[0,a.y+1.49,a.dir===1?a.aft-.58:a.fore+.58],[0,a.y+.93,(a.aft+a.fore)*.5],86]
  if(h.house){
   const z=h.L*h.house.at
   views.boiler=[[h.B*h.house.w*.64,h.H+1.52,z+h.L*h.house.d-.36],[0,h.H+1,z-.38*h.L*h.house.d],81]
  }
  await v.ask('({p,arg})=>{Object.assign(p.ship,arg)}',ship(id))
  for(const [key,view] of Object.entries(views)){
   await page.evaluate(view=>window.survey=view,view)
   await page.waitForFunction(k=>window.visiting===k,boat.hull,{timeout:15000})
   await wait(key==='beam'?1250:key==='sweeps'||key==='deck'?2100:670)
   if(key==='cabin')await page.waitForFunction(()=>{
    let pending=false
    window.subject.traverse(o=>{if(o.material?.name==='Prints'&&o.material.map?.isDataTexture)pending=true})
    return !pending
   })
   if(!process.env.COUNT_ONLY)await v.snap(id+'-'+key)
  }
  if(cabins.workCabin&&(h.sweeps||h.oared)){
   await page.waitForFunction(([id,n])=>Object.keys(window.grips?.[id]?.hands||{}).length===n,
    [id,h.sweeps?18:h.hands===2?2:4],{timeout:12000})
   const grips=await page.evaluate(id=>window.grips?.[id],id)
   if(!(grips.error<.001))throw Error('Loose oar on '+id)
   console.log('Oars',id,Object.keys(grips.hands).length,'live',Object.keys(grips.live||{}).length,grips.error)
  }
  const count=await resident(page)
  stats[id]={name:h.name,keepsake:c&&cabins.keepsake(boat)?.text,partitions:a?.rooms.length,fittings:c?.fitted.map(f=>f.kind),views:Object.keys(views),trophy:c?.glass?.trophy,places:a?.places.map(p=>p.place),...count}
  writeFileSync(v.out+'/hulls.json',JSON.stringify(stats,null,1));console.log(id,count.triangles)
 }
 if(v.errors.length)throw Error(v.errors[0])
}finally{await v.close()}
