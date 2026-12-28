// Does a freshly built server answer, hand out the game and open a lake?
//   node deploy/smoke.mjs http://127.0.0.1:8080
// With a password in front of it, KINGSWAKE_PASSWORD lets this in too. Without
// one it makes sure that nothing gets past.
const url=process.argv[2].replace(/\/$/,''),want=process.argv[3],fail=t=>{console.error('✖ '+t);process.exit(1)}
for(let i=0;;i++){const r=await fetch(url+'/health').catch(()=>null);if(r?.ok&&(!want||r.headers.get('x-kingswake')===want))break;if(i>60)fail('no answer');await new Promise(r=>setTimeout(r,500))}
const word=process.env.KINGSWAKE_PASSWORD,front=await fetch(url+'/');let Cookie=''
if(front.status===401){
 for(const p of ['/lake/land.bin','/index.html','/art/cards/back.webp'])if((await fetch(url+p)).status!==401)fail(p+' is not behind the password')
 const shut=await new Promise(r=>{const c=new WebSocket(url.replace(/^http/,'ws')+'/lake');c.onopen=()=>{c.close();r(false)};c.onerror=()=>r(true)});if(!shut)fail('the lake is not behind the password')
 if(!word){console.log('✔ '+url+' answers, and is behind its password');process.exit(0)}
 const r=await fetch(url+'/enter',{method:'POST',body:new URLSearchParams({password:word,quiet:'1'})});if(r.status!==204)fail('the password does not open it')
 Cookie=r.headers.get('set-cookie').split(';')[0]
}else if(word)fail('no password in front of it')
const headers=Cookie?{Cookie}:{},page=await fetch(url+'/',{headers}).then(r=>r.text()),script=page.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
if(!script)fail('no page')
for(const [path,least] of [[script,1e5],['/sw.js',500],['/lake/land.bin',1e4]]){const r=await fetch(url+path,{headers});if(!r.ok||(await r.arrayBuffer()).byteLength<least)fail(path+' '+r.status)}
for(const path of ['/../server/index.js','/%2e%2e/package.json','/server/index.js'])if((await fetch(url+path,{headers})).ok)fail('hands out '+path)
if(!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url)){console.log('✔ '+url+' serves the game');process.exit(0)}
const c=new WebSocket(url.replace(/^http/,'ws')+'/lake',{headers});let code='',states=0
const late=setTimeout(()=>fail('no lake'),20000)
c.onopen=()=>c.send(JSON.stringify({type:'join',name:'Smoke',fresh:true,v:4}))
c.onerror=()=>fail('no socket')
c.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='error')fail(m.text);if(m.type==='welcome')code='the lake';if(m.type==='state'&&++states>8){clearTimeout(late);c.close();console.log('✔ '+url+' serves the game, and a lake opens');process.exit(0)}}
