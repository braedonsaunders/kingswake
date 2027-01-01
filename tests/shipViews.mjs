// HULLS=swift,trader node tests/shipViews.mjs
import {voyage,wait} from './harness.mjs'
import {hulls,vessel} from '../shared/navy.js'
import {writeFileSync} from 'node:fs'
process.env.VITE_DIAG='1'
const list=process.env.HULLS?.split(',')||Object.keys(hulls)
const ship=k=>({...vessel(1,{id:'west',x:-17000,z:1500},k),name:hulls[k].name,powder:true,active:true,anchor:false,sail:3,canvas:1,trim:60,speed:6,grace:1e9,ambush:1e9,total:9000})
const v=await voyage('ships',({w,p})=>{
 w.time=675;p.travel=null;p.shipless=false;p.atYard=false
 Object.assign(p.ship,ship(list[0]))
},{width:1280,height:768,preload:'./tests/fightFixture.mjs',before:async page=>{
 // An unarmed sailor on a floating stage beside the hull sets the scale.
 await page.route('**/src/shipCompany.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('if(rail)angleRod',`
    if(window.profile==='helm')g.visible=false
    if(!g.userData.helmPlace)g.userData.helmPlace=g.position.clone()
    if(window.profile==='beam'){
     const x=k.B*.64+.9,z=k.L*.54+1.25
     g.position.set(x,.8,z)
     if(!root.userData.stage){
      const stage=new T.Mesh(new T.BoxGeometry(1.8,.48,2.1),new T.MeshStandardMaterial({color:0x7f5839}))
      stage.position.set(x,.56,z);root.add(stage);root.userData.stage=stage
     }
     root.userData.stage.visible=true
    }else{
     if(root.userData.stage)root.userData.stage.visible=false
     g.position.copy(g.userData.helmPlace)
    }
    if(window.profile==='beam'){}
    else if(rail)angleRod`)})
 })
 await page.route('**/src/navy.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('if(active&&g.scope.aloft',`
   if(window.profile){
    const root=marks.get(s.id).model.root
    const broad=window.profile==='beam',deck=window.profile==='helm',far=window.profile==='lake'
    const high=h.airship?31:top
    const distance=far?500:Math.max(h.L*1.34+(h.oared?2.7:1.5),high*1.74)
    const a=broad?Math.PI/2:far?1.25:2.32
    const eye=deck?lookout(h,s.hull):[distance*Math.sin(a),far?3:broad?high*.47:high*.74+2,distance*Math.cos(a)]
    camera.position.set(...eye).applyAxisAngle(new T.Vector3(0,1,0),-s.yaw).add(root.position)
    camera.lookAt(root.position.x,root.position.y+(deck?h.H+.55:high*.46),root.position.z)
    camera.fov=deck?74:far?38:44
    window.viewReady=root.visible&&s.hull
   }
   if(active&&g.scope.aloft`)})
 })
}})
const {page}=v
try{
 await v.until(s=>s.mode==='nav')
 await page.addStyleTag({content:'body > *:not(canvas):not(:has(canvas)),#navy{display:none!important}'})
 const sheet=page
 for(const k of list){
  await v.ask('({p,arg})=>{Object.assign(p.ship,arg)}',ship(k))
  await page.evaluate(()=>window.profile='beam')
  await page.waitForFunction(k=>window.viewReady===k,k,{timeout:12000})
  await wait(1100)
  const pics=[]
  for(const view of ['beam','sail','lake','helm']){
   await page.evaluate(view=>window.profile=view,view);await wait(390)
   const pic=await page.screenshot({type:'jpeg',quality:91})
   pics.push(pic.toString('base64'))
  }
  const jpg=await sheet.evaluate(async pics=>{
   const c=document.createElement('canvas');c.width=2560;c.height=1536
   for(const [i,src] of pics.entries()){
    const img=new Image();img.src='data:image/jpeg;base64,'+src;await img.decode()
    c.getContext('2d').drawImage(img,i%2*1280,Math.floor(i/2)*768)
   }
   return c.toDataURL('image/jpeg',.93).split(',')[1]
  },pics)
  writeFileSync(v.out+'/'+k+'.jpg',Buffer.from(jpg,'base64'));console.log(k)
 }
 if(list.includes('crown')){
  await v.ask('({p,w,arg})=>{w.time=1540;Object.assign(p.ship,arg)}',ship('crown'))
  await page.evaluate(()=>window.profile='beam')
  await page.waitForFunction(()=>window.viewReady==='crown')
  await wait(2200);await v.snap('gallery')
  await page.evaluate(()=>window.profile='lake')
  await wait(850);await v.snap('lanterns')
 }
 if(v.errors.length)throw Error(v.errors[0])
}finally{await v.close()}
