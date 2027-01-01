// OUT=/path/to/study.png node tests/deep.mjs
import {chromium} from 'playwright'
import {createServer} from 'vite'
const app=await createServer({server:{port:4286,host:'127.0.0.1',strictPort:true},logLevel:'error'})
let browser
try{
 await app.listen()
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))})
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
 await page.goto('http://127.0.0.1:4286/blank')
 await page.evaluate(async()=>{
  const {T,r,photo}=await (await import('/tests/studio.mjs')).studio()
  const {dressBeasts,makeBeast,beast}=await import('/src/beasts.js')
  dressBeasts(r)
  for(const [i,k] of ['ironjaw','sturgeon'].entries()){
   const s=new T.Scene();s.background=new T.Color(0x254453)
   const sun=new T.DirectionalLight(0xffe6b8,3.6)
   sun.position.set(-2,5,-3)
   const rim=new T.DirectionalLight(0x91ffff,3)
   rim.position.set(1,1,3)
   s.add(sun,rim,new T.HemisphereLight(0xbbeeff,0x7ca7a6,1.78))
   const body=makeBeast(k),l=i?4:12
   await new Promise((ok,no)=>{if(beast(k).ready)ok();else beast(k).waiting.push(ok);setTimeout(()=>no(Error(k)),20000)})
   s.add(body.group)
   const c=new T.PerspectiveCamera(26,1440/450,.01,100)
   for(let t=0;t<40;t++)body.update(t/30,1/30,4,{swing:i?0:.58})
   c.position.set(l*.63,l*.15,-l*.57);c.lookAt(0,0,-l*.105)
   photo(s,c,0,450*(1-i),1440,450)
  }
 })
 await page.screenshot({path:process.env.OUT})
}finally{await browser?.close();await app.close()}
