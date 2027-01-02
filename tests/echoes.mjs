// Human memories, in a real browser: walk up to a stone and touch it, then look
// at every scene there is.
// OUT=… ONLY=jackladder,northern-belle HOUR=300 AT=9,22 node tests/echoes.mjs
// WALK=id plays one from the first glimpse to the end, with keys.
import {voyage,wait} from './harness.mjs'
import {awake,echoById} from '../shared/echoes.js'
process.env.VITE_DIAG='1'
const {sin,cos}=Math,walk=process.env.WALK,only=(process.env.ONLY||'').split(',').filter(Boolean),[from,to]=(process.env.PART||'0/1').split('/').map(Number)
// The lake keeps the vision clock private. Expose it only on the test page.
const before=page=>page.route('**/src/echoes.js*',async r=>{
 const response=await r.fetch(),src=await response.text()
 const body=src.replace('return {update,at,verb,use,begin,',`return {
  shows,state:()=>({playing:playing?.e.id,s:playing?.q.s,dream}),
  async stage(id){
   stage??=await import('./echoStage.js')
   const q=show(echoById.get(id))
   if(!q?.v)throw Error('Cannot stage '+id)
   begin({id,first:false})
   return q.cost
  },
  seek(t){
   const q=playing.q
   q.s=t;q.k=dream=1;playing.since=g.clock-t
  },
  stop(){if(playing)finish(true);for(const q of shows.values())clear(q)},
  update,at,verb,use,begin,`)
 await r.fulfill({response,body})
})
// Dry land first: a camera that starts out swimming keeps to the water.
const list=awake.filter((e,i)=>only.length?only.includes(e.id):i%to===from).sort((a,b)=>(a.stand==='water')-(b.stand==='water')),first=echoById.get(walk)||list[0],times=(process.env.AT||'12').split(',').map(Number)
const v=await voyage('echoes',({world,w,p,ashore})=>{
 w.time=+(process.env.HOUR||300);const e=first,s=sin(e.yaw),c=cos(e.yaw)
 if(e.stand==='water'&&walk){const d=150,deep=a=>{let m=-99;for(let r=20;r<=d+60;r+=10)m=Math.max(m,world.atlas.height(e.sx+r*sin(a),e.sz+r*cos(a)));return m},a=[...Array(16)].map((_,i)=>e.yaw+i*Math.PI/8).sort((a,b)=>deep(a)-deep(b))[0];p.travel=null;p.atYard=false;Object.assign(p.ship,{active:true,anchor:false,sail:2,canvas:.7,x:e.sx+sin(a)*d-cos(a)*14,z:e.sz+cos(a)*d+sin(a)*14,yaw:-a,speed:6,grace:1e9,ambush:1e9,total:0})}
 else if(e.stand==='water')ashore(e.sx,e.sz,2.2);else{const x=e.sx+s*(walk?16:2.6),z=e.sz+c*(walk?16:2.6);ashore(x,z,world.atlas.height(x,z),-e.yaw)}
},{before,source:true,width:1440,height:810,quality:process.env.QUALITY||'balanced',dpr:+(process.env.DPR||1),options:{god:true}})
const {page,snap,errors}=v,state=()=>page.evaluate(()=>window.kw.echoes?.state())
// TIME=1 with WALK: frame time before the vision, in it and after it.
const pace=async what=>{if(process.env.TIME)console.log('frame',what,await page.evaluate(async()=>{const a=[];let l=performance.now();for(let i=0;i<90;i++){await new Promise(requestAnimationFrame);const n=performance.now();a.push(n-l);l=n}a.sort((x,y)=>x-y);return a[45].toFixed(1)+' ms, slowest '+a[88].toFixed(1)}))}
try{
 if(walk){
  await wait(4500);await snap(walk+'-0-far');const sea=first.stand==='water';if(!sea)await page.keyboard.down('KeyW');for(let i=0;i<(sea?260:40)&&!/E/.test(await page.evaluate(()=>/Touch|Listen/.test((document.getElementById('prompt').textContent+document.getElementById('navy')?.textContent))?'E':''));i++)await wait(100)
  await page.keyboard.up('KeyW');await wait(500);await snap(walk+'-1-stone');console.log(await page.evaluate(()=>[...document.querySelectorAll('#prompt,#navy .interact,.nav-prompt')].map(q=>q.textContent).join('|')),JSON.stringify(await state()))
  await pace('before');await page.keyboard.press(sea?'KeyF':'KeyE')
  await page.waitForFunction(id=>window.kw.echoes?.state().playing===id,walk,{timeout:15000})
  for(const t of [2.6,6.5,11,18,26,34,42]){const s=(await state())?.s??0;await wait(Math.max(50,(t-s)*1000));if([11,18].includes(t))await pace(t);await snap(walk+'-2-'+String(t).padStart(4,'0'));console.log(t,JSON.stringify(await state()))}
  for(let i=0;i<40&&(await state()).playing;i++)await wait(500);await wait(2200);await snap(walk+'-3-after');console.log(JSON.stringify(await state()),await page.evaluate(()=>[window.kw.p.echoes,window.kw.p.gold].join(' ')))
 }else{
  await wait(3500);await page.keyboard.press('F4');await wait(900);await page.addStyleTag({content:'#soar,#hud,.hud,#top,#landfall,#echo,#navy,#toolbar{visibility:hidden!important}'})
  for(const e of list){
   const h=e.stand==='water'?4:2.6,back=e.stand==='water'?2:1.4,x=e.sx+sin(e.yaw)*back,z=e.sz+cos(e.yaw)*back
   await page.evaluate(([x,y,z,yaw,pitch,h])=>{const k=window.kw;Object.assign(k.walker,{x,y:Math.max(y-1.67,k.shore.height(x,z)+h-1.67),z,yaw,pitch})},[x,(e.stand==='water'?0:e.sy)+h,z,-e.yaw,+(process.env.PITCH||.03),h])
   await wait(1900)
   const cost=await page.evaluate(id=>kw.echoes.stage(id),e.id)
   await page.waitForFunction(id=>window.kw.echoes.state().playing===id,e.id,{timeout:15000})
   for(const t of times){await page.evaluate(t=>window.kw.echoes.seek(t),t);await wait(1300);await snap(e.id+(times.length>1?'-'+t:''))}
   const r=await page.evaluate(()=>[KWR.info.render.drawCalls,KWR.info.render.triangles]);console.log(e.id,'built in',Math.round(cost||-1),'ms',r.join(' '))
   await page.evaluate(()=>window.kw.echoes.stop())
  }
 }
}finally{console.log('errors',errors.length,errors.slice(0,4));await v.close()}
