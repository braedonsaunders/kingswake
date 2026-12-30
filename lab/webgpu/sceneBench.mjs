// Run with the browser queue. 'still' checks both pictures without the walk.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'

const still=process.argv.includes('still')
let server,browser,timer
async function run(){
 mkdirSync('output',{recursive:true})
 server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'})
 await server.listen()
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-webgpu','--ignore-gpu-blocklist']})
 for(const [width,height] of still?[[1440,900]]:[[1440,900],[3840,2160]])for(const mode of ['whole','clusters']){
  const page=await browser.newPage({viewport:{width,height}})
  const name='output/scene-'+mode+'-'+width+(still?'-still':'')
  let bad=false
  page.on('pageerror',e=>{bad=true;console.error(e.stack)})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){
   if(m.type()==='error')bad=true
   console.log(m.text().slice(0,1200))
  }})
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/lab/webgpu/scene.html?mode='+mode+(still?'':'&run'))
  await page.waitForFunction(()=>window.lab?.ready,null,{timeout:125000})
  const lab=await page.evaluate(()=>window.lab)
  console.log(name,lab)
  if(bad||lab.error||lab.faults?.length)throw Error(lab.error||'Browser errors')
  writeFileSync(name+'.json',JSON.stringify(lab,null,1))
  await page.screenshot({path:name+'.jpg',quality:92})
  await page.close()
 }
}
try{
 await Promise.race([run(),new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Benchmark timeout')),300000))])
}finally{
 clearTimeout(timer)
 try{await browser?.close()}finally{await server?.close()}
}
