// Does a freshly built server answer, hand out the game and open a lake?
//   node deploy/smoke.mjs http://127.0.0.1:8080
const url=process.argv[2].replace(/\/$/,''),want=process.argv[3],fail=t=>{console.error('✖ '+t);process.exit(1)}
for(let i=0;;i++){const r=await fetch(url+'/health').catch(()=>null);if(r?.ok&&(!want||r.headers.get('x-kingswake')===want))break;if(i>60)fail('no answer');await new Promise(r=>setTimeout(r,500))}
const page=await fetch(url+'/').then(r=>r.text()),script=page.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
if(!script)fail('no page')
for(const [path,least] of [[script,1e5],['/lake/land.bin',1e4]]){const r=await fetch(url+path);if(!r.ok||(await r.arrayBuffer()).byteLength<least)fail(path+' '+r.status)}
for(const path of ['/../server/index.js','/%2e%2e/package.json','/server/index.js'])if((await fetch(url+path)).ok)fail('hands out '+path)
const c=new WebSocket(url.replace(/^http/,'ws')+'/lake');let code='',states=0
const late=setTimeout(()=>fail('no lake'),20000)
c.onopen=()=>c.send(JSON.stringify({type:'join',token:'5'.repeat(32),name:'Smoke'}))
c.onerror=()=>fail('no socket')
c.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='error')fail(m.text);if(m.type==='welcome')code=m.code;if(m.type==='state'&&++states>8){clearTimeout(late);c.close();console.log('✔ '+url+' serves the game, and a lake opens');process.exit(0)}}
