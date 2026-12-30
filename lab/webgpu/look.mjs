// Opens a page of the lab in a browser of its own, waits for window.lab.ready,
// prints window.lab and takes a picture.   node lab/webgpu/look.mjs [page] [picture.jpg] [WxH]
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
const [page='index.html',out='output/lab.jpg',size='960x600']=process.argv.slice(2),[width,height]=size.split('x').map(Number)
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'});await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-webgpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width,height}});let bad=0
 p.on('console',m=>{if(m.type()==='error'){bad++;console.log('error:',m.text().slice(0,1200))}});p.on('pageerror',e=>{bad++;console.log(e.stack.slice(0,1200))})
 await p.goto(`http://127.0.0.1:${server.httpServer.address().port}/lab/webgpu/${page}`)
 await p.waitForFunction(()=>window.lab?.ready,null,{timeout:90000,polling:100})
 const lab=await p.evaluate(()=>window.lab);console.log(JSON.stringify(lab,null,1))
 mkdirSync(dirname(resolve(out)),{recursive:true});await p.screenshot({path:out,quality:92});console.log(resolve(out))
 if(bad||lab.error||lab.faults?.length)process.exitCode=1
}finally{await browser.close();await server.close()}
