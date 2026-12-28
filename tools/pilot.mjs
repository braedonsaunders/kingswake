// Play the game from a command line, one short order at a time. Every pilot has
// its own server, its own empty save and its own browser. Nothing is shared.
//   node tools/pilot.mjs start ann            a new game (GAME=<release folder> plays a built one)
//   WITH=ann node tools/pilot.mjs start bob   a second player at ann's game
//   node tools/pilot.mjs ann "hold W 1500" "look 40 0" "press E" shot
//   node tools/pilot.mjs stop ann
import {spawn} from 'node:child_process'
import {createServer,request} from 'node:http'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync,existsSync,rmSync,mkdtempSync,openSync,renameSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=resolve(process.env.PILOTS||homedir()+'/.scratch/tmp/kingswake/testers'),repo=resolve(fileURLToPath(import.meta.url),'../..')
const [cmd,name,...rest]=process.argv.slice(2)
const wait=ms=>new Promise(f=>setTimeout(f,ms))
const card=n=>join(root,n,'pilot.json')
const usage=`Orders (put several in one call, each in quotes):
 start NAME              open the game at its front page       stop NAME   close it
 NAME shot [label]       a picture; prints its path. Look at it!
 NAME strip [n] [ms]     n pictures (default 6), ms apart (default 250), side by side: to judge movement
 NAME state              where you are, what the screen says, health, prompt, errors
 NAME hold W 1500        hold keys for ms. Several at once: "hold W+Shift 2000", "hold W+Space 800"
 NAME press E            tap a key: letters, digits, Escape, Enter, Tab, Space, F4, ArrowUp ...
 NAME look 45 -10        turn 45 degrees right and 10 down (first person and at the helm)
 NAME click 640 360      click a spot of the 1280x720 screen;  NAME click "Set sail"   click words
 NAME attack [ms]        left mouse button where you look (ms to hold);  NAME aim [ms]  the right one
 NAME drag x1 y1 x2 y2   drag with the left button;  NAME scroll 400 [x y]  the wheel
 NAME type "Ann"         type words;  NAME wait 2000
 NAME fps                three seconds of frame times`
if(!cmd||cmd==='help'){console.log(usage);process.exit()}
if(cmd==='start'){
 if(!/^[a-z][a-z0-9-]*$/.test(name||''))throw Error('A name in small letters, please')
 const dir=join(root,name);mkdirSync(dir,{recursive:true})
 if(existsSync(card(name))){try{process.kill(JSON.parse(readFileSync(card(name))).pid,0);console.log('Already open');process.exit()}catch{}}
 rmSync(card(name),{force:true})
 const log=openSync(join(dir,'pilot.log'),'a')
 spawn(process.execPath,[fileURLToPath(import.meta.url),'serve',name],{detached:true,stdio:['ignore',log,log],env:process.env}).unref()
 for(let i=0;i<240;i++){await wait(250);if(existsSync(card(name)))break}
 if(!existsSync(card(name))){console.log('It did not open. '+readFileSync(join(dir,'pilot.log'),'utf8').slice(-900));process.exit(1)}
 console.log('Open. Pictures go to '+dir);console.log(usage)
}else if(cmd==='serve')await serve()
else{
 const [who,orders]=cmd==='stop'?[name,['stop']]:[cmd,[name,...rest].filter(x=>x!==undefined)]
 if(!existsSync(card(who))){console.log('No such pilot is open. node tools/pilot.mjs start '+who);process.exit(1)}
 const {port}=JSON.parse(readFileSync(card(who)))
 // "hold W 500" may come as one word or as three.
 const verbs=/^(shot|strip|state|hold|press|look|click|attack|aim|drag|scroll|type|wait|fps|stop)\b/,list=[]
 for(const o of orders)if(verbs.test(o)&&!(list.length&&/^type$/.test(list.at(-1))))list.push(o);else if(list.length)list[list.length-1]+=' '+o;else list.push(o)
 const q=request({port,host:'127.0.0.1',method:'POST',path:'/'},r=>{r.setEncoding('utf8');r.on('data',d=>process.stdout.write(d))})
 q.on('error',e=>{if(orders[0]!=='stop'){console.log('The game is gone: '+e.message);process.exitCode=1}})
 q.end(JSON.stringify(list))
}
async function serve(){
 const {chromium}=await import('playwright'),dir=join(root,name),data=mkdtempSync(join(dir,'saves-')),home=process.env.GAME?resolve(process.env.GAME):repo
 // WITH=ann shares the game that ann has open. Her lake, her server.
 const host=process.env.WITH&&JSON.parse(readFileSync(card(process.env.WITH),'utf8')),game=host?{kill(){}}:spawn(process.execPath,['server/index.js',...process.env.GAME?[]:['--dev']],{cwd:home,env:{...process.env,PORT:'0',KINGSWAKE_DATA:data},stdio:['ignore','pipe','inherit']})
 const port=host?host.game:String((await once(game.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]).match(/listening on (\d+)/)[1]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit']})
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.setDefaultTimeout(8000)
 const {pulse}=await import('../tests/harness.mjs')
 page.on('pageerror',e=>/WebSocket closed/.test(e.message)||errors.push(e.message.slice(0,300)));page.on('console',m=>{if(m.type()==='error'&&!/WebSocket|24678|403|404|vite/.test(m.text()))errors.push(m.text().slice(0,300))});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url().replace(/^[^/]*\/\/[^/]*/,''))})
 await page.addInitScript(pulse)
 await page.addInitScript(q=>{localStorage.kwOptions??=JSON.stringify({quality:q,mute:true})},process.env.QUALITY||'balanced')
 await page.goto('http://127.0.0.1:'+port+'/')
 let last=Date.now(),n=0,closing=false
 const close=async()=>{if(closing)return;closing=true;rmSync(card(name),{force:true});await browser.close().catch(()=>{});game.kill();rmSync(join(dir,'last-save'),{recursive:true,force:true});try{renameSync(data,join(dir,'last-save'))}catch{};setTimeout(()=>process.exit(),300)}
 setInterval(()=>{if(Date.now()-last>15*60000)close()},20000);process.on('SIGTERM',close);process.on('SIGINT',close)
 const names={W:'KeyW',SPACE:'Space',SHIFT:'ShiftLeft',CTRL:'ControlLeft',ALT:'AltLeft',ESC:'Escape',ESCAPE:'Escape',ENTER:'Enter',TAB:'Tab',UP:'ArrowUp',DOWN:'ArrowDown',LEFT:'ArrowLeft',RIGHT:'ArrowRight','`':'Backquote','[':'BracketLeft',']':'BracketRight',',':'Comma','.':'Period','-':'Minus','=':'Equal','/':'Slash'}
 const key=k=>{const u=k.toUpperCase();return names[u]||(/^[A-Z]$/.test(u)?'Key'+u:/^\d$/.test(u)?'Digit'+u:/^F\d+$/.test(u)?u:k)}
 const text=()=>page.evaluate(()=>{
  const seen=[],out=[]
  for(const e of document.body.querySelectorAll('*')){
   const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data.trim()).filter(Boolean).join(' ');if(!own)continue
   const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue
   let o=1;for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'){o=0;break}o*=+s.opacity}
   if(o<.25||/STYLE|SCRIPT/.test(e.tagName))continue
   if(!seen.includes(own)){seen.push(own);out.push(own)}
  }
  return out.join(' | ').slice(0,1700)
 })
 const brief=async()=>{
  const s=await page.evaluate(()=>{try{return JSON.parse(window.render_game_to_text())}catch{return {mode:'front page'}}}),q=s.nav?.ship||s.travel||s.player||{}
  const r=v=>typeof v==='number'?Math.round(v*10)/10:undefined,o={mode:s.mode,x:r(q.x),z:r(q.z),height:r(q.y),facing:q.yaw===undefined?undefined:Math.round((q.yaw*180/Math.PI%360+360)%360)+'°',health:r(s.player?.hp),swimming:s.travel?.swim||undefined,flying:!!s.soar||undefined,town:s.district,hour:s.time===undefined?undefined:Math.round((s.time%2400)/100+6)%24+'h',objective:s.travel?undefined:s.objective,prompt:s.prompt||undefined}
  return JSON.stringify(o)+'\nON SCREEN: '+await text()+(errors.length?'\nERRORS: '+errors.splice(0).join(' ;; '):'')
 }
 async function order(line){
  const [verb,...a]=line.trim().match(/"[^"]*"|\S+/g).map(x=>x.replace(/^"|"$/g,'')),num=(i,d)=>Number.isFinite(+a[i])&&a[i]!==undefined?+a[i]:d
  if(verb==='shot'){const f=join(dir,String(++n).padStart(3,'0')+(a[0]?'-'+a.join('-').replace(/[^\w-]/g,''):'')+'.jpg');await page.screenshot({path:f,type:'jpeg',quality:88});return f}
  if(verb==='strip'){
   const k=Math.min(9,num(0,6)),ms=num(1,250),list=[];for(let i=0;i<k;i++){const t=Date.now();list.push((await page.screenshot({type:'jpeg',quality:80})).toString('base64'));await wait(Math.max(0,ms-Date.now()+t))}
   const url=await page.evaluate(async list=>{const w=640,h=360,c=document.createElement('canvas'),per=3;c.width=w*per;c.height=h*Math.ceil(list.length/per);const x=c.getContext('2d');for(const [i,b] of list.entries()){const m=new Image();m.src='data:image/jpeg;base64,'+b;await m.decode();x.drawImage(m,i%per*w,Math.floor(i/per)*h,w,h)}return c.toDataURL('image/jpeg',.88)},list)
   const f=join(dir,String(++n).padStart(3,'0')+'-strip.jpg');writeFileSync(f,Buffer.from(url.split(',')[1],'base64'));return f
  }
  if(verb==='state')return brief()
  if(verb==='wait'){await wait(Math.min(20000,num(0,1000)));return}
  if(verb==='hold'){const ks=a[0].split('+').map(key);for(const k of ks)await page.keyboard.down(k);await wait(Math.min(20000,num(1,1000)));for(const k of ks.reverse())await page.keyboard.up(k);return}
  if(verb==='press'){for(const k of a){await page.keyboard.down(key(k));await wait(70);await page.keyboard.up(key(k));await wait(120)}return}
  if(verb==='look'){
   const s=await page.evaluate(()=>{try{return JSON.parse(window.render_game_to_text()).sensitivity||100}catch{return 100}}),k=.0021*s/100;let x=num(0,0)*Math.PI/180/k,y=num(1,0)*Math.PI/180/k
   while(Math.abs(x)>.5||Math.abs(y)>.5){const p=Math.max(-90,Math.min(90,x)),q=Math.max(-90,Math.min(90,y));x-=p;y-=q;await page.evaluate(([p,q])=>document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round(p),movementY:Math.round(q),bubbles:true})),[p,q]);await wait(16)}
   return
  }
  if(verb==='click'){
   if(Number.isFinite(+a[0])&&Number.isFinite(+a[1])){await page.mouse.click(+a[0],+a[1]);return}
   const t=a.join(' ');for(const e of [page.getByRole('button',{name:t}).first(),page.getByText(t).first()])if(await e.isVisible().catch(()=>false)){await e.click();return}
   return 'Nothing on the screen says "'+t+'"'
  }
  if(verb==='attack'||verb==='aim'){const button=verb==='aim'?'right':'left';await page.mouse.down({button});await wait(num(0,90));await page.mouse.up({button});return}
  if(verb==='drag'){await page.mouse.move(+a[0],+a[1]);await page.mouse.down();await page.mouse.move(+a[2],+a[3],{steps:14});await page.mouse.up();return}
  if(verb==='scroll'){if(a[1])await page.mouse.move(+a[1],+a[2]);await page.mouse.wheel(0,num(0,300));return}
  if(verb==='type'){await page.keyboard.type(a.join(' '),{delay:30});return}
  if(verb==='fps')return page.evaluate(()=>new Promise(f=>{const t=[];let l=performance.now();const end=l+3000,s=()=>{const n=performance.now();t.push(n-l);l=n;if(n<end)requestAnimationFrame(s);else{t.sort((a,b)=>a-b);f('frames '+t.length+', middle '+t[t.length>>1].toFixed(1)+' ms, slowest in a hundred '+t[Math.floor(t.length*.99)].toFixed(1)+' ms (this computer is shared and busy)')}};requestAnimationFrame(s)}))
  return 'Unknown order: '+verb+'\n'+usage
 }
 const door=createServer((q,r)=>{
  let body='';q.on('data',d=>body+=d);q.on('end',async()=>{
   last=Date.now();const list=JSON.parse(body);if(list[0]==='stop'){r.end('Closed\n');return close()}
   for(const o of list){let s;try{s=await order(o)}catch(e){s=o+' failed: '+e.message.slice(0,300)}if(s)r.write(s+'\n')}
   if(!/^state|^fps/.test(list.at(-1)))r.write(await brief().catch(e=>e.message)+'\n')
   last=Date.now();r.end()
  })
 }).listen(0,'127.0.0.1',()=>writeFileSync(card(name),JSON.stringify({port:door.address().port,pid:process.pid,game:port})))
}
