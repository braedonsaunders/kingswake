// node tools/wild/gallery.mjs [kind ...] on a private copy of the lake.
// Hold the game still and turn the animal in the same light beside a dock hand.
import {writeFileSync} from 'node:fs'
import {voyage} from '../../tests/harness.mjs'
import {yearStartFor} from '../../shared/season.js'
const names={redthroat:'Red-Throat Alpha',irontusk:'Iron-Tusk',vesksnapper:'Vesk snapping turtle',barrowhound:'Barrow-hound',warbear:'Orc war-bear'}
const kinds=process.argv.slice(2)
if(!kinds.length)kinds.push(...Object.keys(names))
for(const kind of kinds)if(!Object.hasOwn(names,kind))throw Error('Unknown beast '+kind)
const views=['side','front','run']
if(process.env.POSES)views.push('look','walk','threat','strike','hit','fall')
const x=-22005,z=-890,time=580
let y
const v=await voyage('beasts',({world,p,w,ashore})=>{
 y=world.atlas.height(x,z)
 p.first={s:9}
 Object.assign(w,{time,yearStart:yearStartFor(time,9,5)})
 ashore(x,z+5)
},{width:1600,height:960,quality:'high',options:{resolution:'full'},init:()=>{
 const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>raf(t=>{if(!window.still||f.name!=='frame')f(t)})
}})
async function pictures(){
 const {page}=v
 await page.addStyleTag({content:'body *{visibility:hidden!important}canvas.view{visibility:visible!important}'})
 await page.evaluate(async({x,y,z,time})=>{
  window.still=true
  const {makePerson}=await import('/src/people.js')
  const {makeBeast,beast}=await import('/src/beasts.js')
  const g=window.kw,r=window.KWR,hand=makePerson('settler','docker')
  r.domElement.classList.add('view')
  g.scenery.add(hand.group)
  g.clean=true
  g.workshop.update=()=>true
  Object.assign(g.w,{time,stamp:time})
  let animal
  window.pose=async(kind,view)=>{
   if(animal){g.scenery.remove(animal.group);animal.dispose()}
   animal=makeBeast(kind)
   g.scenery.add(animal.group)
   const {high,low}=await import('/src/wildCast.js').then(m=>m.default[kind])
   const speed=animal.way[view]||0,front=view==='front',length=high[2]-low[2]
   const height=kind==='warbear'&&view==='threat'?2.48:Math.max(1.85,high[1]),width=Math.max(height*2.19,length*(front?.78:1)+1.52)
   const distance=width*1.12,eye=height*.67,offset=width*.096
   hand.group.position.set(x-width*.354,y+.035,z-.38)
   hand.group.rotation.y=-2.32
   animal.group.position.set(x+offset,y,z)
   animal.group.rotation.y=(front?-2.61:speed?-1.88:-Math.PI/2)*(kind==='warbear'?-1:1)
   g.night.pose=c=>{
    c.position.set(x,y+eye,z+distance)
    c.rotation.set(-Math.atan((eye-height*.48)/distance),0,0,'YXZ')
    c.fov=30
    return true
   }
   const move=kind==='warbear'?'swipe':kind==='irontusk'?'charge':kind==='vesksnapper'?'bite':'leap'
   const want={look:{look:.85},front:{look:-.18},threat:{alert:1,rear:kind==='warbear'?.55:0},strike:{move,run:.8,swing:1},hit:{flinch:1,part:'head'},fall:{fall:1}}[view]
   let ready=0
   for(let i=0;i<550;i++){
    const frame=Math.min(i,60)
    g.clock=20+frame/60
    if(i<=60||!animal.mesh.visible){
     hand.update(g.clock)
     animal.update(g.clock,i<=60?1/60:0,speed,want,distance)
    }
    window.advanceTime(0)
    const stream=window.__kwStream?.()
    ready=!beast(kind).ready||stream?.queued||stream?.inFlight||window.__kwUploads?.().queued?0:ready+1
    if(i>60&&ready>24){
     await r.backend.device.queue.onSubmittedWorkDone()
     for(let j=0;j<24;j++)window.advanceTime(0)
     await r.backend.device.queue.onSubmittedWorkDone()
     let faces=0
     animal.group.traverseVisible(o=>{if(o.isMesh)faces+=o.geometry.index.count/3})
     return faces
    }
    await new Promise(done=>setTimeout(done,5))
   }
   throw Error('Unfinished view of '+kind)
  }
 },{x,y,z,time})
 await page.evaluate(kind=>window.pose(kind,'side'),kinds[0])
 for(const kind of kinds)for(const view of views){
  const triangles=await page.evaluate(args=>window.pose(...args),[kind,view])
  await page.screenshot({path:v.out+'/'+kind+'-'+view+'.png'})
  console.log(kind,view,triangles)
 }
 const rows=kinds.map(kind=>`<section><h2>${names[kind]}</h2><div>${views.map(view=>{
  const file=kind+'-'+view+'.png'
  return `<a href="${file}"><img loading="lazy" src="${file}" alt="${names[kind]}"><span>${view}</span></a>`
 }).join('')}</div></section>`)
 writeFileSync(v.out+'/index.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
 <title>Kingswake · Great beasts</title><style>
 body{margin:4vw;background:#171814;color:#e8dfc8;font:16px Georgia}
 h1,h2{font-weight:normal}h1{font-size:clamp(32px,4vw,72px)}h2{margin:2em 0 .7em}
 div{display:grid;grid-template-columns:repeat(3,1fr);gap:1em}
 a{color:#c5ac77;text-decoration:none;text-transform:uppercase;font:12px system-ui;letter-spacing:.14em}
 img{display:block;width:100%;margin-bottom:.6em}a:hover{color:white}
 @media(max-width:720px){div{grid-template-columns:1fr}}
 </style><h1>Great beasts of Lake Nipissing</h1>${rows.join('')}`)
 if(v.errors.length)throw Error(v.errors.join('\n'))
}
try{
 await Promise.race([pictures(),new Promise((_,fail)=>setTimeout(()=>fail(Error('Gallery timed out')),208000).unref())])
}finally{await v.close()}
