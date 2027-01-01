// Plays the first quarter of a minute of a new player and writes down which
// files that takes: src/ahead.json, fetched while they choose a name.
//  URL=http://localhost:4197/ node tools/ahead.mjs      a throwaway server, please: it makes an account
import {chromium} from 'playwright'
import {mkdtempSync,rmSync,writeFileSync,existsSync} from 'node:fs'
const root=new URL('..',import.meta.url).pathname,dir=mkdtempSync('/tmp/ahead-'),url=process.env.URL
if(!url)throw Error('URL of a throwaway server')
const b=await chromium.launchPersistentContext(dir,{channel:'chrome',headless:true,viewport:{width:1280,height:720},args:['--mute-audio']}),p=b.pages()[0],all=new Map()
p.on('requestfinished',async r=>{const u=decodeURIComponent(new URL(r.url()).pathname).replace(/^\/v\/[^/]+/,"");if(!all.has(u)){all.set(u,0);all.set(u,(await r.sizes().catch(()=>({}))).responseBodySize||0)}})
try{
 await p.goto(url);await p.locator('input[type=password]:visible').first().waitFor()
 await p.locator('input:visible').first().fill('Ahead'+Date.now()%10000);await p.locator('input[type=password]:visible').first().fill('red canoe');await p.keyboard.press('Enter')
 await p.waitForFunction(()=>!document.getElementById('loading').hidden);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:60000});await p.waitForTimeout(12000)
}finally{await b.close();rmSync(dir,{recursive:true})}
// The biggest first, and small things as they were asked for.
// A random greeting belongs to the nearby speaker's prefetch queue.
const list=[...all].filter(([u])=>u.length>1&&existsSync(root+'public'+u)&&!/^\/(art\/kingswake|seal|sound\/voice\/)/.test(u)),big=list.filter(([,n])=>n>1e6).sort((a,b)=>b[1]-a[1])
writeFileSync(root+'src/ahead.json',JSON.stringify([...big,...list.filter(e=>!big.includes(e))].map(([u])=>u),null,1)+'\n')
console.log(list.length+' files, '+(list.reduce((a,[,n])=>a+n,0)/1e6).toFixed(1)+' MB ahead')
