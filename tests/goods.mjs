// A contact sheet of the prop library. OUT=<png> [ONLY=a,b] node tests/goods.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',only=process.env.ONLY?.split(',')
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:+(process.env.H||1200)}})
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async([only,lod])=>{window.LOD=lod
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three'))
  const {loadProps,piece,stock,size}=await import('/src/props.js')
  const lib=(await import('/src/library.js')).default
  const names=only||Object.keys(lib.props)
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement)
  r.toneMapping=T.ACESFilmicToneMapping
  await loadProps(r)
  const s=new T.Scene();s.background=new T.Color(0x77726a)
  s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(3,5,6);s.add(k)
  const cols=Math.ceil(Math.sqrt(names.length*innerWidth/innerHeight)),rows=Math.ceil(names.length/cols),list=[]
  names.forEach((n,i)=>{
   const z=size(n),f=.8/Math.max(...z),x=i%cols,y=-Math.floor(i/cols)
   list.push(piece(n,x-(lib.props[n].low[0]+lib.props[n].high[0])/2*f,y-.38-lib.props[n].low[1]*f,0,.55,f))
   const d=document.createElement('div');d.textContent=n;d.style.cssText=`position:absolute;color:#fff;font:12px sans-serif;left:${(x+.04)/cols*100}%;top:${(-y+.02)/rows*100}%`;document.body.append(d)
  })
  s.add(stock(list))
  const c=new T.OrthographicCamera(-.5,cols-.5,.5,-rows+.5,-20,40);c.position.set(0,0,10);c.rotation.x=-.0
  c.isOrthographicCamera=true
  // Pick the finest level as if it stood right here.
  s.traverse(m=>{if(m.isGoods){m.onBeforeRender=function(){const id=this.lods,st=this._multiDrawStarts,ct=this._multiDrawCounts,ix=this._indirectTexture.image.data;for(let i=0;i<id.length;i++){const [a,b]=id[i][+(window.LOD||0)];st[i]=a*4;ct[i]=b;ix[i]=i}this._indirectTexture.needsUpdate=true;this._multiDrawCount=id.length}}})
  r.render(s,c);r.render(s,c)
},[only,process.env.LOD||0])
 await page.waitForTimeout(400)
 await page.screenshot({path:process.env.OUT||'goods.png'})
}finally{await browser.close()}
