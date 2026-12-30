// Does a freshly built server answer, hand out the game and open a lake?
//   node deploy/smoke.mjs http://127.0.0.1:8080
// Where somebody new is asked for a word, KINGSWAKE_PASSWORD is the word, and
// this makes sure that nobody gets on without it.
const url=process.argv[2].replace(/\/$/,''),want=process.argv[3],fail=t=>{console.error('✖ '+t);process.exit(1)}
for(let i=0;;i++){const r=await fetch(url+'/health').catch(()=>null);if(r?.ok&&(!want||r.headers.get('x-kingswake')===want))break;if(i>60)fail('no answer');await new Promise(r=>setTimeout(r,500))}
const word=process.env.KINGSWAKE_PASSWORD,page=await fetch(url+'/').then(r=>r.text()),script=page.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
if(!script)fail('no page')
const shell=page.replace(/<template id="lake-page">[\s\S]*?<\/template>/,'')
if(!page.includes('Kingswake needs WebGPU')||!page.includes('requestAdapter')||shell===page)fail('missing WebGPU check')
if(/<(?:script|img|link)\b[^>]*(?:src|href)="(?!data:)/i.test(shell))fail('downloads before checking WebGPU')
// The page starts with a few lines that fetch the title, and the title fetches the game itself.
const next=async(path,name)=>(await fetch(url+path).then(r=>r.text())).match(new RegExp(name+'-[\\w-]+\\.js'))?.[0]
const title=await next(script,'front');if(!title)fail('the page does not start the title')
const main=await next('/assets/'+title,'main');if(!main)fail('the title does not start the game')
const art=page.match(/href="(\/v\/[^"]+\.webp)"/)?.[1];if(!art)fail('no painting')
for(const [path,least] of [[script,1e3],['/assets/'+title,1e3],['/assets/'+main,1e5],[art,1e4],['/sw.js',500],['/lake/land.bin',1e4]]){const r=await fetch(url+path);if(!r.ok||(await r.arrayBuffer()).byteLength<least)fail(path+' '+r.status)}
for(const path of ['/../server/index.js','/%2e%2e/package.json','/server/index.js'])if((await fetch(url+path)).ok)fail('hands out '+path)
// Nobody gets on the lake unless they are somebody.
if(await new Promise(r=>{const c=new WebSocket(url.replace(/^http/,'ws')+'/lake');c.onopen=()=>{c.close();r(true)};c.onerror=()=>r(false)}))fail('the lake lets anybody on')
const asks=(await fetch(url+'/me').then(r=>r.json())).word===true
if(word&&!asks)fail('nobody is asked for the word')
if(!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url)){console.log('✔ '+url+' serves the game'+(asks?', and asks somebody new for a word':''));process.exit(0)}
const sign=word=>fetch(url+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Smoke',password:Math.random().toString(36)+'smoke',word})})
if(asks&&(await sign()).status!==403)fail('somebody new gets in without the word')
if(asks&&!word){console.log('✔ '+url+' serves the game, and asks somebody new for a word');process.exit(0)}
const door=await sign(word);if(!door.ok)fail('somebody new cannot get in: '+await door.text())
const c=new WebSocket(url.replace(/^http/,'ws')+'/lake',{headers:{Cookie:door.headers.get('set-cookie').split(';')[0]}});let states=0
const late=setTimeout(()=>fail('no lake'),20000)
c.onopen=()=>c.send(JSON.stringify({type:'join',v:5}))
c.onerror=()=>fail('no socket')
c.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='error')fail(m.text);if(m.type==='state'&&++states>8){clearTimeout(late);c.close();console.log('✔ '+url+' serves the game, and a lake opens');process.exit(0)}}
