// Photographs every face square on, once in colour and once as a map of depth,
// for faces.py to find the eyes and the mouth in. OUT=dir node tools/people/faces.mjs
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:4181',out=process.env.OUT||'/tmp/face';mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:900,height:900}});page.on('pageerror',e=>console.log(e.message))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await page.goto(url+'/blank')
 const got=await page.evaluate(async()=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person}=await import('/src/figures.js'),cast=(await import('/src/cast.js')).default
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(900,900);dressFigures(r)
  const H=.18,Y=1.71,c=new T.OrthographicCamera(-H,H,H,-H,.1,40);c.position.set(0,Y,-12);c.lookAt(0,Y,0)
  const deep=new T.ShaderMaterial({vertexShader:'varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float z;void main(){float k=clamp((z+.3)/.6,0.,1.)*255.;gl_FragColor=vec4(floor(k)/255.,fract(k),0.,1.);}'})
  const all={}
  for(const k of Object.keys(cast)){
   if(cast[k].young)continue
   const p=person(k);await new Promise(y=>p.ready?y():p.waiting.push(y))
   const s=new T.Scene();s.background=new T.Color(0x808080);
   const m=new T.Mesh(p.levels[0],new T.MeshBasicMaterial({map:p.material.map}));m.frustumCulled=false;s.add(m)
   r.setSize(900,900);r.render(s,c);await new Promise(y=>setTimeout(y,120));r.render(s,c);const colour=r.domElement.toDataURL('image/png')
   m.material=deep;s.background=null;r.render(s,c);all[k]=[colour,r.domElement.toDataURL('image/png')]
  }
  return all
 })
 for(const [k,[a,b]] of Object.entries(got)){writeFileSync(`${out}/${k}.png`,Buffer.from(a.split(',')[1],'base64'));writeFileSync(`${out}/${k}.z.png`,Buffer.from(b.split(',')[1],'base64'))}
 console.log(Object.keys(got).join(' '))
}finally{await browser.close()}
