// Draws the far forest from the near one: sixteen single trees and eight groves,
// taken with a long lens from the finished models.
//  node tools/forest/bake.mjs <work dir> [dev server]
// then  PART=portraits build.py … packs the result.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import {crownLean} from '../../src/crowns.js'
const work=process.argv[2],url=process.argv[3]||'http://127.0.0.1:4181/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:{width:640,height:480}})
page.on('pageerror',e=>console.log(e.message))
page.on('console',m=>console.log(m.text()))
await page.route('**/bake.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
await page.goto(url+'bake.html')
const data=await page.evaluate(async lean=>{
 const T=await import('/@id/three')
 const {treeModels}=await import('/src/woodlandTrees.js')
 const {plate,loadPlants}=await import('/src/foliage.js')
 const {loadSurfaces,whenLoaded}=await import('/src/surfaces.js')
 const renderer=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:false})
 renderer.outputColorSpace=T.SRGBColorSpace
 loadSurfaces(renderer)
 await Promise.all([loadPlants(renderer),new Promise(r=>whenLoaded('pine',r))])
 const clock={time:{value:0},contact:{value:new T.Vector3()},grassRange:{value:new T.Vector3()},heading:{value:new T.Vector2(1,0)},survey:{value:new T.Vector3()}}
 const {levels}=treeModels(plate('sprays'),clock,(name,geometry,material)=>({geometry,material}),40)
 const shade=(map,cut,tint)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:map},depth:{value:1}},
  vertexShader:`attribute vec3 color;varying vec2 v;varying vec3 n,c;varying float r,h;
   void main(){v=uv;n=normal;c=color;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);vec3 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
   r=length(p.xz-o.xz);h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D map;uniform float depth;varying vec2 v;varying vec3 n,c;varying float r,h;
   void main(){vec4 t=texture2D(map,v${cut?'':'*vec2(1.,1.)'});${cut?'if(t.a<.42)discard;':''}
   float lit=(.62+.42*normalize(n).y)*mix(.5,1.12,smoothstep(.2,3.4,r));
   gl_FragColor=vec4(t.rgb*c*lit*depth${tint},1.);
   #include <colorspace_fragment>
   }`})
 const leaves=shade(plate('sprays'),true,'')
 const wood=new Map()
 // Fell the lean, which the game puts back along each tree's own axis.
 const forms=levels[0].map(([bole,crown],form)=>[bole,crown].map((part,i)=>{
  const g=part.geometry.clone(),p=g.attributes.position
  for(let k=0;k<p.count;k++)p.setX(k,p.getX(k)-lean[form]*p.getY(k)/15)
  if(!i&&!wood.has(part.material))wood.set(part.material,shade(part.material.map,false,''))
  return {g,m:i?leaves:wood.get(part.material)}
 }))
 function shoot(w,h,left,right,bottom,top,trees){
  renderer.setSize(w,h,false);renderer.setClearColor(0,0)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(left,right,top,bottom,.1,200)
  cam.position.set(0,0,100)
  for(const {form,x=0,y=0,z=0,s=1,a=0,mirror=1,depth=1} of trees)for(const {g,m} of forms[form]){
   const own=m.clone();own.uniforms.map.value=m.uniforms.map.value;own.uniforms.depth.value=depth
   const mesh=new T.InstancedMesh(g,own,1);mesh.setMatrixAt(0,new T.Matrix4());mesh.frustumCulled=false
   mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.scale.set(s*mirror,s,s);scene.add(mesh)
  }
  renderer.render(scene,cam)
  return renderer.domElement.toDataURL('image/png')
 }
 const out={}
 for(let form=0;form<16;form++)out['tree'+form]=shoot(1536,3072,-6.3,6.3,-.58,16.52,[{form}])
 let k=77;const rnd=()=>((k=Math.imul(k^k>>>15,2246822507)+1831565813|0)>>>0)/4294967296
 const mixes=[[0,4,0,4,7,3,1],[1,9,5,9,1,7,0],[2,6,2,2,5,10,1],[3,7,3,7,11,3,0],[8,8,0,8,10,12,8],[11,3,11,15,13,6,11],[12,12,0,4,12,0,1],[10,2,6,0,9,10,7]],small=[[7,3,7],[9,1,7],[6,2,7],[7,3,11],[8,8,1],[11,11,7],[7,0,12],[6,9,7]]
 mixes.forEach((mix,i)=>{
  const trees=[]
  // Low firs and saplings in front close the view between the trunks.
  for(let row=0;row<6;row++){
   const n=row<3?15:20,low=row>2
   for(let j=0;j<n;j++){
    const x=(j+.1+.8*rnd())/n*66-33,edge=1-.3*Math.abs(x/33)**3
    const form=low?[...small[i],mix[Math.floor(rnd()*mix.length)]][Math.floor(rnd()*4)]:mix[Math.floor(rnd()*mix.length)]
    trees.push({form,x,y:[-.8,-2.2,-3.6,-3.4,-4.2,-5.2][row]-rnd()*.8,z:row*7,a:rnd()*6.3,s:(low?.34+.24*rnd()-(row-3)*.05:.7+.42*rnd())*edge*(i===4||i===5?.84:1),depth:.6+.09*row})
   }
  }
  out['grove'+i]=shoot(3072,1536,-36,36,-8.4,21.6,trees)
 })
 return out
},crownLean)
for(const [name,url] of Object.entries(data))writeFileSync(`${work}/${name}.png`,Buffer.from(url.split(',')[1],'base64'))
await browser.close()
