// Art review of the live renderer from fixed viewpoints, with GPU timings.
// PORT=4181 KINGSWAKE_DATA="$(mktemp -d)" npm run dev      in one terminal
// OUT=output/review SHOTS=west,sail node tests/review.mjs  in another
// URL picks the server, QUALITY the preset, SIZE=1600x900@1 the window, TIME=1
// measures finished frames. COMPARE=url takes turns with a second server.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {World} from '../server/world.js'
import {plans} from '../shared/rules.js'

const out=process.env.OUT||'output/review'
mkdirSync(out,{recursive:true})
const quality=process.env.QUALITY||'balanced'
const [,W,H,R]=(process.env.SIZE||'1600x900@1').match(/(\d+)x(\d+)@?([\d.]+)?/)
const urls=[process.env.URL||'http://127.0.0.1:4181/',process.env.COMPARE].filter(Boolean)
const world=new World(),{w}=world,p=world.add('wayfarer','Sable')
Object.assign(w.stock,{wood:320,stone:240,ore:48,gold:300})
for(const [kind,x,z,r=0,trestle=false,rise=0]of [
 ['cottage',7,4,0,true],['smithy',-13,28],['watchtower',-19,27],['cottage',13,28],['beacon',-11,17,1,true],['canopy',9,17,0,true],
 ['arch',9,15,0,true],['deck',9,13,0,true],['rail',7,13,1,true],['window',11,13,1,true],['deck',9,10,0,true],['keep',0,46,2]
]){
 const count=w.builds.length
 world.action(p,{type:'plan',kind,x,z,r,trestle,rise})
 const b=w.builds.length>count&&w.builds.at(-1)
 while(b&&!b.done)world.work(b)
}
w.guild='glass';w.lit=true;w.secured=true
// Harbour views use the local frame of a port: x along the quay, z to the lake.
const shots={
 west:{port:'west',x:-1.2,z:31,yaw:0,pitch:.03,clock:420,tool:'hands'},
 street:{port:'west',x:.8,z:-2,yaw:.1,pitch:.05,clock:420,tool:'axe'},
 court:{port:'west',x:3,z:-27,yaw:-.25,pitch:.06,clock:420,tool:'hands'},
 folk:{port:'west',npc:0,clock:420,tool:'hands'},
 fiddler:{port:'drift',npc:2,clock:420,tool:'hands'},
 drummer:{port:'thorn',npc:2,clock:420,tool:'hands'},
 nun:{port:'saint',npc:0,clock:420,tool:'hands'},
 cairnfolk:{port:'cairn',npc:1,clock:420,tool:'hands'},
 innl:{port:'west',inn:true,yaw:-1,clock:420,tool:'hands'},
 innr:{port:'cairn',inn:true,yaw:.9,clock:420,tool:'hands'},
 innb:{port:'elm',inn:true,yaw:3.3,clock:420,tool:'hands'},
 inn:{port:'west',inn:true,clock:420,tool:'hands'},
 look:{port:'west',x:0,z:20,yaw:2.6,pitch:-.04,clock:640,tool:'hands'},
 crown:{port:'crown',x:0,z:40,yaw:0,pitch:.1,clock:420,tool:'hands'},
 saint:{port:'saint',x:1,z:33,yaw:0,pitch:.07,clock:1405,tool:'hands'},
 night:{port:'west',x:-1.2,z:24,yaw:0,pitch:.03,clock:1790,tool:'lantern'},
 wilds:{port:'west',seek:[90,2.5,40],yaw:-.7,pitch:.02,clock:420,tool:'axe'},
 beach:{port:'west',seek:[80,.25,.9],yaw:0,pitch:-.12,clock:420,tool:'hands'},
 camp:{camp:0,clock:420,tool:'sword'},
 divechest:{raw:[-21167.8,374.7],dive:1,clock:420,tool:'hands'},
 diveshell:{raw:[-26899.8,939.7],dive:1,clock:420,tool:'hands'},
 divechapel:{raw:[-7937.4,-12349.4],dive:1,off:3.4,eye:1.6,look:1.1,clock:420,tool:'hands'},
 diveopen:{raw:[-21167.8,374.7],dive:1,clock:420,tool:'hands',open:'west'},
 campa:{camp:0,clock:420,tool:'hands',off:[3.2,3.6],pitch:-.16},
 campb:{camp:1,clock:900,tool:'hands',off:[-3.4,3.4],pitch:-.16},
 campc:{camp:2,clock:1500,tool:'hands',off:[3.4,-3.4],pitch:-.16},
 rookc:{home:1,x:22.6,z:-39.6,yaw:2.3,pitch:-.12,clock:420,tool:'hands'},
 cinderc:{home:1,x:-22.4,z:49.6,yaw:-1.6,pitch:-.16,clock:900,tool:'hands'},
 sail:{sail:[-8000,-4000],yaw:.4,turn:.43,tilt:.2,clock:420},
 // SITE="name=nightglass:x,y,z>x,y,z@clock;..." looks from one local point to another.
 ...Object.fromEntries((process.env.SITE||'').split(';').filter(Boolean).map(line=>{
  const [name,rest]=line.split('='),[id,view]=rest.split(':'),[pts,clock]=view.split('@'),[from,to]=pts.split('>').map(p=>p.split(',').map(Number))
  return [name,{site:id,from,to,clock:+clock||420,tool:'hands',open:(process.env.OPEN||'').split(',').filter(Boolean),frames:process.env.FRAMES||70}]
 })),
 // LAND="name=x,z,yaw,pitch,up@clock;..." stands anywhere on the chart, up metres over ground or water.
 ...Object.fromEntries((process.env.LAND||'').split(';').filter(Boolean).map(line=>{
  const [name,rest]=line.split('='),[at,clock]=rest.split('@'),[x,z,yaw=0,pitch=-.04,up=0]=at.split(',').map(Number)
  return [name,{land:[x,z,up],yaw,pitch,clock:+clock||420,tool:'hands',frames:process.env.FRAMES||70}]
 })),
 // SEA="name=x,z,yaw,turn,tilt,zoom@clock;..." looks from a ship.
 ...Object.fromEntries((process.env.SEA||'').split(';').filter(Boolean).map(line=>{
  const [name,rest]=line.split('='),[at,clock]=rest.split('@'),[x,z,yaw,turn=0,tilt=.1,zoom]=at.split(',').map(Number)
  return [name,{sail:[x,z],yaw,turn,tilt,...(zoom?{zoom}:{}),clock:+clock||420,frames:process.env.FRAMES||70}]
 })),
 deck:{sail:[-8000,-4000],yaw:2.2,turn:.2,tilt:.1,zoom:.5,clock:1405},
 storm:{sail:[-8000,-4000],yaw:1.2,turn:-.5,tilt:.12,clock:900},
 dusk:{sail:[-8000,-4000],yaw:-1.6,turn:.3,tilt:.1,clock:1405},
 // Things adrift, at ten metres off the starboard bow.
 ...Object.fromEntries(['bottle','crate','stray','lantern'].map(k=>['drift_'+k,{sail:[-8000,-4000],yaw:.4,eye:[6.6,2.6,-4],mark:[12,.5,-10],drift:k,clock:k==='lantern'?1790:420}])),
 mascot:{sail:[-8000,-4000],yaw:.4,eye:[.7,3.4,-4.6],mark:[-.6,2.3,-6],clock:420},
 mascotb:{sail:[-8000,-4000],yaw:.4,eye:[-3.4,3.8,-7.6],mark:[-.5,2.3,-5.6],clock:420},
 // Close views of the ship: eye and mark are metres in her own frame.
 beam:{sail:[-8000,-4000],yaw:.4,eye:[15,5.4,-3],mark:[0,2.6,.5],clock:420},
 stern:{sail:[-8000,-4000],yaw:2.4,eye:[-5.5,4.6,14.5],mark:[0,2.2,3],clock:420},
 bows:{sail:[-8000,-4000],yaw:.9,eye:[6.5,3.4,-14],mark:[0,2,-3],clock:420},
 planks:{sail:[-8000,-4000],yaw:.4,eye:[.9,4.6,6.2],mark:[-.2,1.7,-4],clock:420},
 aloft:{sail:[-8000,-4000],yaw:.4,eye:[2.2,3.2,3.5],mark:[-.6,7.5,-2],clock:420},
 wheel:{sail:[-8000,-4000],yaw:.4,eye:[0,4.95,6.74],mark:[0,3.6,0],helm:1,clock:420},
 hurt:{sail:[-8000,-4000],yaw:.9,eye:[6.5,3.4,-14],mark:[0,3,-1],clock:420,hurt:1},
 lamps:{sail:[-8000,-4000],yaw:2.4,eye:[-5.5,4.6,14.5],mark:[0,2.6,3],clock:1790},
 yawl:{port:'west',boat:'yawl',from:[5.4,2,-5.2],look:2.4,clock:420,tool:'hands'},
 yawlin:{port:'west',boat:'yawl',from:[2.6,1.9,4.9],look:.1,clock:420,tool:'hands'},
 ferry:{port:'west',boat:'ferry',from:[2.6,1.5,-2.8],look:.2,clock:420,tool:'hands'},
 ferryin:{port:'west',boat:'ferry',from:[1.1,1.5,1.9],look:.1,clock:420,tool:'hands'},
 slip:{sail:[-8000,-4000],yaw:.4,eye:[13,7,22],mark:[4,1.6,2],clock:420,slip:1},
 slipwalk:{sail:[-8000,-4000],yaw:.4,eye:[5.6,2.75,14],mark:[4.6,1.7,2],clock:420,slip:1},
 slipnight:{sail:[-8000,-4000],yaw:.4,eye:[5.2,3,17],mark:[4.4,2,2],clock:1800,slip:1},
 tender:{sail:[-8000,-4000],yaw:.9,eye:[8,3.2,-8.5],mark:[13,1.4,-1],clock:420,tender:1},
 tenderin:{sail:[-8000,-4000],yaw:.9,eye:[15.6,2.8,8],mark:[12.8,1,1.5],clock:420,tender:1},
 battle:{sail:[-8000,-4000],yaw:.9,eye:[-13,7,11],mark:[9,2,-3],clock:420,battle:1},
 battlenear:{sail:[-8000,-4000],yaw:.9,eye:[-1.2,4.6,5.5],mark:[12,1.5,-4],clock:640,battle:1},
 battledusk:{sail:[-8000,-4000],yaw:.9,eye:[-9,5,15],mark:[9,2,-3],clock:1405,battle:1},
 battlenight:{sail:[-8000,-4000],yaw:.9,eye:[-13,6,11],mark:[9,2,-3],clock:1800,battle:1},
 splash:{sail:[-8000,-4000],yaw:.9,eye:[3.4,3.4,-3],mark:[14,1.2,-6],clock:420,battle:1},
 wreck:{sail:[-8000,-4000],yaw:.9,eye:[-10.5,2.6,-5],mark:[-15,.1,-7.4],clock:420,battle:1},
 desk_west:{port:'west',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_oak:{port:'oak',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_veil:{port:'veil',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_thorn:{port:'thorn',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_cairn:{port:'cairn',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_elm:{port:'elm',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_lamp:{port:'lamp',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_saint:{port:'saint',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_salt:{port:'salt',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_kiln:{port:'kiln',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_rook:{port:'rook',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_white:{port:'white',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_crown:{port:'crown',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_bell:{port:'bell',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_pine:{port:'pine',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_tarn:{port:'tarn',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_drift:{port:'drift',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 desk_ash:{port:'ash',lot:'charter',around:Math.PI+.25,back:3.5,pitch:-.06,clock:420,tool:'hands'},
 mon_west:{port:'west',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_west:{port:'west',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_oak:{port:'oak',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_oak:{port:'oak',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_veil:{port:'veil',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_veil:{port:'veil',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_thorn:{port:'thorn',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_thorn:{port:'thorn',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_cairn:{port:'cairn',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_cairn:{port:'cairn',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_elm:{port:'elm',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_elm:{port:'elm',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_lamp:{port:'lamp',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_lamp:{port:'lamp',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_saint:{port:'saint',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_saint:{port:'saint',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_salt:{port:'salt',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_salt:{port:'salt',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_kiln:{port:'kiln',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_kiln:{port:'kiln',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_rook:{port:'rook',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_rook:{port:'rook',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_white:{port:'white',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_white:{port:'white',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_crown:{port:'crown',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_crown:{port:'crown',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_bell:{port:'bell',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_bell:{port:'bell',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_pine:{port:'pine',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_pine:{port:'pine',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_tarn:{port:'tarn',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_tarn:{port:'tarn',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_drift:{port:'drift',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_drift:{port:'drift',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 mon_ash:{port:'ash',lot:'monument',around:.12,back:30,pitch:.2,clock:420,tool:'hands'},
 gate_ash:{port:'ash',lot:'gate',around:.1,back:13,pitch:.22,clock:420,tool:'hands'},
 oven:{port:'kiln',lot:'monument',around:.6,back:19,pitch:.12,clock:420,tool:'hands'},
 clock:{port:'west',x:-3,z:-34,yaw:0,pitch:.3,clock:420,tool:'hands'},
 door:{port:'west',house:'hall',nth:2,back:3.4,clock:420,tool:'hands'},
 shop:{port:'west',house:'shop',nth:0,back:6,pitch:.12,clock:420,tool:'hands'},
 shopb:{port:'crown',house:'shop',nth:1,back:6,around:.5,pitch:.12,clock:420,tool:'hands'},
 store:{port:'west',house:'warehouse',nth:0,back:5,pitch:.05,clock:420,tool:'hands'},
 doorb:{port:'pine',house:'hall',nth:0,back:4,around:.5,pitch:.1,clock:420,tool:'hands'},
 doorn:{port:'west',house:'hall',nth:2,back:3.4,clock:1900,tool:'hands'},
 well:{port:'west',lot:'well',back:3.6,clock:420,tool:'hands'},
 lamp:{port:'west',lot:'lamp',back:3.2,clock:420,tool:'hands'},
 beacon:{port:'west',lot:'fire',back:3.2,clock:420,tool:'hands'},
 crane:{port:'west',lot:'crane',around:2.6,back:11,pitch:.2,clock:420,tool:'hands'},
 stall0:{port:'west',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall1:{port:'west',lot:'stall',nth:1,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall2:{port:'crown',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall3:{port:'crown',lot:'stall',nth:2,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall4:{port:'white',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall5:{port:'rook',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall6:{port:'elm',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 stall7:{port:'kiln',lot:'stall',nth:0,around:.25,back:2.7,pitch:-.1,clock:420,tool:'hands'},
 cart:{port:'crown',lot:'cart',back:3.6,clock:420,tool:'hands'},
 rack:{port:'west',lot:'rack',around:0,back:4,clock:420,tool:'hands'},
 cargo:{port:'crown',lot:'cargo',back:3.2,clock:420,tool:'hands'},
 nets:{port:'west',lot:'nets',back:3.2,clock:420,tool:'hands'},
 row:{home:1,x:4,z:11,yaw:-1.3,pitch:-.22,clock:210,boat:1,pace:.6,tool:'hands'},
 rowing:{home:1,x:8,z:12.5,yaw:-2.2,pitch:-.05,clock:210,boat:1,tool:'hands'},
 skiff:{home:1,x:2.6,z:13.6,yaw:-.7,pitch:-.5,clock:210,tool:'hands'},
 dock:{home:1,x:-2.2,z:16.4,yaw:.12,pitch:-.28,clock:210,tool:'hands'},
 dockend:{home:1,x:-4.6,z:11.6,yaw:2.3,pitch:-.12,boat:1,clock:210,tool:'hands'},
 docknight:{home:1,x:-1.6,z:15.6,yaw:.1,pitch:-.12,clock:1800,tool:'hands'},
 start:{home:1,x:0,z:34,yaw:0,pitch:-.08,clock:28,tool:'axe'},
 grove:{home:1,x:-6,z:31,yaw:-.9,pitch:-.05,clock:120,tool:'hands'},
 pier:{home:1,x:4,z:17,yaw:2.03,pitch:.03,clock:210,tool:'hands'},
 hearth:{home:1,x:13,z:29.42,yaw:0,pitch:-.16,clock:86,inside:1,tool:'hands'},
 forge:{home:1,x:-12.8,z:30,yaw:0,pitch:-.08,clock:201,inside:1,tool:'hands'},
 city:{home:1,x:0,z:-15,yaw:0,pitch:.23,clock:34,boat:1,tool:'hands'},
 sunset:{home:1,x:1,z:34,yaw:2.85,pitch:.04,clock:1405,tool:'sword'},
 forgeb:{home:1,x:-14.2,z:27.2,yaw:.9,pitch:-.2,clock:201,inside:1,tool:'hands'},
 hearthb:{home:1,x:12.2,z:29.2,yaw:1.2,pitch:-.35,clock:86,inside:1,tool:'hands'},
 rooma:{home:1,x:12.6,z:31.6,yaw:.6,pitch:-.24,clock:300,inside:1,tool:'hands',furnish:1},
 roomb:{home:1,x:15.2,z:29.2,yaw:3.6,pitch:-.24,clock:1750,inside:1,tool:'hands',furnish:1},
 relic:{home:1,x:21.87,z:41.4,yaw:2.65,pitch:-.3,clock:210,tool:'hands'},
 relicopen:{home:1,x:22.1,z:41.9,yaw:2.65,pitch:-.1,clock:210,found:1,tool:'hands'},
 standard:{home:1,x:-3,z:12,yaw:-.12,pitch:.52,clock:210,boat:1,tool:'hands'},
 gulls:{home:1,x:0,z:16,yaw:.1,pitch:.62,clock:210,boat:1,tool:'hands'},
 h_cottage:{home:1,x:18.5,z:34,yaw:-.75,pitch:.02,clock:210,tool:'hands'},
 h_smithy:{home:1,x:-8,z:33.5,yaw:-.75,pitch:.02,clock:210,tool:'hands'},
 h_tower:{home:1,x:-19,z:36,yaw:.0,pitch:.18,clock:210,tool:'hands'},
 h_keep:{home:1,x:9,z:36,yaw:2.4,pitch:.12,clock:210,tool:'hands'},
 h_night:{home:1,x:-6,z:33,yaw:-.4,pitch:.14,clock:1800,tool:'lantern'},
 h_fort:{home:1,x:-11,z:35,yaw:-.95,pitch:.12,clock:900,tool:'hands'},
 h_beacon:{home:1,x:-5,z:22,yaw:-.9,pitch:.1,clock:210,tool:'hands'},
 h_canopy:{home:1,x:13.5,z:21,yaw:-.8,pitch:-.02,clock:210,tool:'hands'},
 h_village:{home:1,x:3,z:38,yaw:-.45,pitch:-.02,clock:210,tool:'hands'},
 cave:{home:1,x:-.2,z:-18,yaw:0,pitch:.24,clock:1800,boat:1,tool:'lantern'},
}
const wanted=(process.env.SHOTS||Object.keys(shots).join(',')).split(',')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit']})
async function open(url,kind){
 const page=await browser.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+(R||1)})
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,1200)))
 page.on('console',m=>{
  const t=m.text()
  if(/program not valid|too many errors/.test(t))return
  if(/Shader Error/.test(t)){const n=/Material Name: (.*)/.exec(t)?.[1]||'?';if(broken.has(n))return;broken.add(n)}
  if(['error','warning'].includes(m.type()))console.log(t.slice(0,1600))
 })
 await page.route(/\/src\/main\.js/,r=>r.fulfill({contentType:'text/javascript',body:"import '/src/style.css'"}))
 await page.goto(url)
 await page.evaluate(async({w,p,quality,kind,hull,fit})=>{
  document.querySelector('#front').hidden=true
  const at=path=>import(path)
  const {viewport}=await at('/src/viewport.js')
  const {warmStone}=await at('/src/wildStone.js')
  await warmStone()
  const g=window.g={w,p,players:[p],options:{fov:72,quality},mode:'play',clock:0,pace:0,steps:0,swings:{},swing:0,homeEdits:[],earth:[],sound:{emit(){},bark(){},warm(){},play(){},near(){}},scope:{k:0,lens:(dt,f)=>f,turn:()=>1,aloft(){},draw(){}}}
  if(kind==='home'){
   const [{createView},{Terrain},{resources}]=await Promise.all([at('/src/view.js'),at('/shared/terrain.js'),at('/shared/rules.js')])
   g.t=new Terrain();g.nodes=resources(g.t)
   const view=await createView(g,()=>{})
   const {drawFurniture}=await at('/src/workshopArt.js');g.workshop={draw:drawFurniture(g)}
   window.gl=view.canvas.getContext('webgl2')
   window.stats=()=>view.stats()
   window.pose=s=>{
    const b=w.builds.find(b=>Math.abs(b.x-s.x)<2.5&&Math.abs(b.z-s.z)<2.5)
    if(s.furnish&&b)b.furniture=[['supper',.1,.35,0],['seat',.2,-.5,2],['stool',-.9,.6,1],['bed',-1.55,-1.3,0],['desk',-1.3,1.95,2],['cabinet',.4,-2.0,0],['candles',-.75,-2,0],['carpet',.1,.3,0],['banner',1.4,1.9,2],['bloom',-2,.6,0]].map(([kind,x,z,r],i)=>({id:900+i,kind,x:b.x+x,z:b.z+z,r}))
    g.clean=s.tool==='hands';g.pace=s.pace||0;w.found=s.found?{forge:1}:{}
    Object.assign(p,{x:s.x,y:s.inside&&b?b.y:s.boat?0:g.t.height(s.x,s.z),z:s.z,yaw:s.yaw,pitch:s.pitch,boat:!!s.boat,tool:s.tool})
   }
   window.paint=dt=>view.render(dt)
   return
  }
  const dives=await at('/shared/dives.js'),sites=await at('/shared/sites.js')
  const [{province},{loadAtlas},{realmLand},{district},navy,{model},{marches},yards,{battleEffects}]=await Promise.all([
   at('/src/province.js'),at('/src/atlas.js'),at('/shared/lakeside.js'),at('/shared/streets.js'),at('/shared/navy.js'),at('/src/shipwright.js'),at('/shared/marches.js'),at('/src/boatwright.js'),at('/src/navyEffects.js')])
  const view=viewport(g),chart=realmLand(await loadAtlas(),[])
  const env=await province(view.renderer,chart,g)
  view.mount()
  g.hold=view.hold
  window.gl=view.renderer.getContext();window.view=view
  window.stats=()=>({...view.renderer.info.render,scale:g.renderScale})
  let shot,boat,s
  window.pose=q=>{
   shot=q
   if(q.sail){
    g.walker=null;g.mode='nav'
    if(!s){s=Object.assign(navy.vessel(1,chart.ports[0],hull||'swift'),{active:true,anchor:false,sail:3,canvas:1,name:'Kingswake'});Object.assign(s.fit,JSON.parse(fit||'{}'));navy.supply(s)}
    Object.assign(s,{x:q.sail[0],z:q.sail[1],yaw:q.yaw,speed:8})
    p.ship=s
    if(!boat){const t=performance.now();s.mascot='wilson';boat=model(s);console.warn('built in '+Math.round(performance.now()-t)+' ms');env.scene.add(boat.root)}
    if(q.hurt){s.hp*=.3;s.rig=40}
    boat.root.visible=true
    return
   }
   if(boat)boat.root.visible=false
   g.mode='play'
   let x,y,z,yaw
   g.swimmer=null;w.salvage=q.open?{[q.open]:1}:{}
   if(q.site){
    const o=sites.siteById.get(q.site),a=sites.toWorld(o,q.from[0],q.from[2]),c=sites.toWorld(o,q.to[0],q.to[2])
    x=a.x;z=a.z;y=o.y+q.from[1]-1.67;yaw=Math.atan2(c.x-x,z-c.z);q.pitch=Math.atan2(q.to[1]-q.from[1],Math.hypot(c.x-x,c.z-z))
    w.province.sites={found:{},state:{},open:Object.fromEntries((q.open||[]).map(k=>[k,'x']))}
   }else if(q.land){
    x=q.land[0];z=q.land[1];yaw=q.yaw;const pool=chart.still(x,z);y=Math.max(chart.water(x,z)?0:-9,pool??-9,chart.height(x,z))+q.land[2]
   }else if(q.raw){
    const site=dives.portFinds.find(f=>Math.abs(f.x-q.raw[0])<1),back=q.off||2.2,a=site.yaw+(q.turn??.35),bed=chart.height(site.x,site.z)
    x=site.x+Math.sin(a)*back;z=site.z+Math.cos(a)*back;yaw=Math.atan2(site.x-x,z-site.z);y=bed
    const eye=bed+(q.eye??1.25)
    g.swimmer={active:true,submerged:true,eye,roll:0}
    q.pitch=Math.atan2(bed+(q.look??.35)-eye,back)
    window.eyeY=eye
   }else if(q.camp!=null){
    const c=marches[q.camp]
    x=c.x+(q.off?.[0]??6);z=c.z+(q.off?.[1]??7);yaw=Math.atan2(c.x-x,z-c.z);y=chart.height(x,z)
   }else{
    const port=chart.ports.find(a=>a.id===q.port),d=district(chart.source||chart,port)
    let {x:u,z:v}=q
    if(q.npc!=null){
     const n=d.npc[q.npc]
     x=n.x+Math.sin(n.yaw)*1.9;z=n.z-Math.cos(n.yaw)*1.9;yaw=n.yaw+Math.PI;y=n.y
     }else{
     if(q.boat){const i=d.boats.find(b=>b.rig===(q.boat==='yawl'));u=i.x+q.from[0]*i.side;v=i.z+q.from[2];y=q.from[1]-1.63;q.yaw=Math.atan2(i.x-u,v-i.z);q.pitch=Math.atan2((q.look??.5)-q.from[1],Math.hypot(q.from[0],q.from[2]))}
     if(q.lot){const list=d.lots.filter(i=>i.type===q.lot),i=list[(q.nth||0)%Math.max(1,list.length)];if(!i)throw Error('no '+q.lot+' at '+q.port+': '+[...new Set(d.lots.map(l=>l.type))]);{const a=q.around??.5;u=i.x+Math.sin(a+(i.a||0))*q.back;v=i.z+Math.cos(a+(i.a||0))*q.back;q.yaw=Math.atan2(i.x-u,v-i.z);y=i.y;q.pitch??=-.12}}
     if(q.house){const list=d.lots.filter(i=>i.use===q.house&&!i.room),i=list[(q.nth||0)%Math.max(1,list.length)];if(!i)throw Error('no '+q.house+': '+[...new Set(d.lots.map(l=>l.use))]);const a=(q.around??.25)+(i.a||0),r=i.d/2;const fx=i.x+Math.sin(i.a||0)*r,fz=i.z+Math.cos(i.a||0)*r;u=fx+Math.sin(a)*q.back;v=fz+Math.cos(a)*q.back;q.yaw=Math.atan2(fx-u,v-fz);y=i.y;q.pitch??=-.05}
     if(q.inn){const i=d.lots.find(l=>l.room);u=i.x;v=i.z+1.7;y=i.y}
     const o=d.world(u,v);x=o.x;z=o.z
     yaw=d.yaw+(q.yaw||0)
     if(q.seek){
      // Walk outward in a spiral to the first ground between two heights.
      const [r0,low,high]=q.seek,c=d.world(0,0)
      for(let i=0;i<4000;i++){
       const r=r0+i*.06,a=i*2.39996
       x=c.x+r*Math.cos(a);z=c.z+r*Math.sin(a)
       const h=chart.height(x,z)
       if(h>low&&h<high)break
      }
      if(high<2){
       // Face along the shore, a little toward the water.
       const e=2,gx=chart.height(x+e,z)-chart.height(x-e,z),gz=chart.height(x,z+e)-chart.height(x,z-e)
       yaw=Math.atan2(-gx,gz)+.9
      }
      y=chart.height(x,z)
     }
     y??=d.ground(x,z)
    }
   }
   p.tool=q.tool
   g.walker={x,y,z,yaw,pitch:q.pitch||0,steps:0,lift:0}
  }
  window.paint=dt=>{
   g.clean=shot.tool==='hands'
   if(shot.slip){if(!window.berth){window.berth=yards.slip(navy.specs(s));env.scene.add(berth)}berth.position.set(s.x,0,s.z);berth.rotation.y=-s.yaw;s.speed=0;s.yard=true}else if(window.berth){berth.removeFromParent();window.berth=null;s.yard=false}
   if(shot.tender)for(const i of [0,1]){const a=(window.tenders??=[])[i]??=(()=>{const m=yards.tender(i);env.scene.add(m.root);return m})();const c=Math.cos(s.yaw),n=Math.sin(s.yaw),u=13+i*7,v=i*9;a.place({x:s.x+c*u-n*v,z:s.z+n*u+c*v,yaw:s.yaw},g.clock,env.sea.wave,30,1,g.day)}
   if(shot.drift){const c=Math.cos(s.yaw),n=Math.sin(s.yaw),k=navy.specs(s).L/14,a=12*k,b=-10*k;s.speed=0;(g.w.province??={}).drift=[{id:shot.drift,k:shot.drift,x:s.x+c*a-n*b,z:s.z+n*a+c*b,a:.7,t:1e9}]}else if(g.w.province)g.w.province.drift=[]
   if(shot.battle){
    const at=(a,b)=>{const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return {x:s.x+c*a-n*b,z:s.z+n*a+c*b}}
    if(!window.foe){
     const e=window.foe=Object.assign(navy.vessel(-4,chart.ports[0],'trader'),{active:true,anchor:false,sail:3,canvas:1,name:'Grey Widow',speed:6,hp:120,rig:58});Object.assign(e.fit,{paint:'crow',crest:'star'});navy.supply(e)
     e.model=model(e);env.scene.add(e.model.root);e.hp=130
     g.w.fleet={events:[],shots:[],mines:[{...at(-12,-14)},{...at(-15,-9)}],wrecks:[{...at(-15,-7),id:-9,until:1e9}]}
     window.fx=battleEffects(env.scene,g,new Map([[s.id,{model:boat}],[e.id,{model:e.model}]]));window.tick=0;window.count=0
    }
    const e=foe;s.speed=5;Object.assign(e,{...at(24,-4),yaw:s.yaw+.12});e.fire=3;e.speed=5
    e.model.update(e,g.clock,dt,env.sea.wave,null,false,g.day,g.w.time)
    if((tick-=dt)<0){
     tick=1.1;const ev=g.w.fleet.events,put=o=>ev.push({n:++count,...o}),i=count%3-1,p=at(2.6,i*3),q=at(24+Math.random()*2,-4+i*3)
     put({kind:'gun',id:s.id,bank:'right',i:0,yaw:s.yaw+Math.PI/2,y:2.1,...p});put({kind:'gun',id:e.id,bank:'left',i:1,yaw:s.yaw-Math.PI/2,y:3,...at(20,-6+i*4)})
     put({kind:'hit',id:e.id,damage:14,...q});put({kind:'splash',id:e.id,...at(9+Math.random()*4,-10+i*7)});if(count%16<4)put({kind:'burst',id:0,...at(30,-16)})
     g.w.fleet.shots=[0,1].map(j=>({...at(8+j*5,-3-j*4),yaw:s.yaw+Math.PI/2,y:2.4,v:90,life:.4,age:.1,arc:.6,kind:j?'hot':'round',id:s.id}))
     while(ev.length>40)ev.shift()
    }
    const shown=fx.update(dt,env.camera,s,g.clock,[s,e]);window.shown=shown
   }
   if(!shot.sail){env.onFoot(dt,g.walker,true);view.drawHands?.(dt);return}
   s.x+=Math.sin(s.yaw)*s.speed*dt;s.z-=Math.cos(s.yaw)*s.speed*dt
   boat.update(s,g.clock,dt,env.sea.wave,0,!!shot.helm,g.day,g.w.time)
   const h=navy.specs(s),top=h.masts[0][1],r=top*1.65*(shot.zoom||1),y=s.yaw+shot.turn,t=shot.tilt
   env.camera.fov=62;env.camera.updateProjectionMatrix()
   env.camera.position.set(s.x-Math.sin(y)*r*Math.cos(t),top*.34+r*Math.sin(t),s.z+Math.cos(y)*r*Math.cos(t))
   env.camera.rotation.set(-t*.7,-y,0,'YXZ')
   if(shot.eye){const size=shot.helm?1:h.L/14,v=q=>boat.root.localToWorld(env.camera.position.clone().fromArray(q).multiplyScalar(size)),m=v(shot.mark),e=v(shot.eye);env.camera.position.copy(e);env.camera.lookAt(m)}
   env.render(dt,{...s,vessel:s,wind:navy.windAt(g.w.time).yaw,length:h.L,beam:h.B})
  }
 },{w,p,quality,kind,hull:process.env.HULL,fit:process.env.FIT})
 return page
}
// Finished frames: wait for the card after each one, and keep the middle.
const broken=new Set()
const measure=page=>page.evaluate(async()=>{
 const times=[],cpu=[],px=new Uint8Array(4)
 for(let i=0;i<46;i++){
  await new Promise(r=>requestAnimationFrame(r))
  const t=performance.now()
  g.clock+=.016;g.w.time+=.016;paint(.016)
  cpu.push(performance.now()-t)
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  times.push(performance.now()-t)
 }
 const at=(a,f)=>+a.sort((a,b)=>a-b)[Math.floor(a.length*f)].toFixed(1)
 const {calls,triangles,scale}=stats()
 return {ms:at(times,.25),p50:at(times,.5),cpu:at(cpu,.5),calls,tris:Math.round(triangles/1000)+'k',scale}
})
try{
 for(const kind of ['lake','home']){
  const list=wanted.filter(k=>!!shots[k]?.home===(kind==='home'))
  if(!list.length)continue
  const pages=[]
  for(const url of urls)pages.push(await open(url,kind))
  for(const name of list){
   for(const [i,page]of pages.entries()){
    await page.bringToFront()
    const label=name+(i?'-old':'')
    await page.evaluate(async q=>{
     g.clock=q.clock;g.w.time=q.clock
     pose(q)
     for(let i=0;i<+(q.frames||40);i++){
      await new Promise(r=>requestAnimationFrame(r))
      g.clock+=.03;g.w.time+=.03;paint(.03)
     }
    },shots[name])
    await page.screenshot({path:out+'/'+label+'.jpg',quality:92})
   }
   if(process.env.UNITS)console.log(await pages[0].evaluate(()=>{const kinds={[gl.SAMPLER_2D]:'2D',[gl.SAMPLER_CUBE]:'cube',[gl.SAMPLER_3D]:'3D',[gl.SAMPLER_2D_SHADOW]:'shadow',[gl.SAMPLER_2D_ARRAY]:'array'};return window.view.renderer.info.programs.map(p=>{const l=[];for(let i=0,n=gl.getProgramParameter(p.program,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(p.program,i);if(kinds[u.type])l.push(u.name+(u.size>1?'x'+u.size:''))}return [l.reduce((a,b)=>a+(+b.split(']x')[1]||1),0),p.name,l.join(' ')]}).filter(a=>a[0]>12).sort((a,b)=>b[0]-a[0]).slice(0,14).map(a=>a.join(' | ')).join('\n')}))
  if(process.env.TIME){
    const rows=pages.map(()=>[])
    for(let k=0;k<3;k++)for(const [i,page]of pages.entries()){await page.bringToFront();rows[i].push(await measure(page))}
    for(const [i,r]of rows.entries())console.log((name+(i?' old':'')).padEnd(14),JSON.stringify(r.sort((a,b)=>a.ms-b.ms)[0]))
   }else console.log(name)
  }
  for(const page of pages)await page.close()
 }
}finally{await browser.close()}
if(broken.size){console.log('BROKEN SHADERS: '+[...broken].join(', '));process.exitCode=1}
