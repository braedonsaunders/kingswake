// Run against Vite. One sheet for each body, both sides of every swatch,
// plus a comparison across the cast in the same three contrasting dyes.
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const {URL='http://127.0.0.1:4181',OUT='output/tailor',ONLY='',DETAIL=''}=process.env
await mkdir(OUT,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage()
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,900))})
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body/>'}))
 await page.goto(URL+'/blank')
 await page.exposeFunction('sheet',async(name,data)=>writeFile(OUT+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64')))
 await page.evaluate(async({ONLY,DETAIL})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person,dressed}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js'),{default:cast}=await import('/src/cast.js'),{chest}=await import('/src/wardrobe.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r)
  const s=new T.Scene();s.background=new T.Color(0x505758);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2))
  const k=new T.DirectionalLight(0xfff0d8,3.8);k.position.set(2,2.4,-5);s.add(k)
  const all=ONLY?ONLY.split(','):Object.keys(cast),near=DETAIL==="two",w=near?220:DETAIL?540:272,h=near?256:DETAIL?600:540
  const canvas=(x,y)=>{const c=document.createElement('canvas');c.width=x*w*2;c.height=y*(h+34);const ctx=c.getContext('2d');ctx.font='20px sans-serif';ctx.fillStyle='#dfd6bf';return ctx}
  const cross=canvas(Math.min(5,all.length),Math.ceil(all.length/5))
  const photo=async(ctx,name)=>window.sheet(name,ctx.canvas.toDataURL('image/jpeg',.96))
  // A crop from a 900px high view at 72 degrees, two metres from a child.
  const c=near?new T.PerspectiveCamera(72,w/h,.01,10):new T.OrthographicCamera(-w/h,w/h,1,-1,.01,10)
  r.setSize(w,h);const head=near||DETAIL==='head'||DETAIL==='faces'||DETAIL==='nape'
  c.zoom=near?900/h:head?3.76:DETAIL?1.86:.92;c.updateProjectionMatrix()
  for(const [n,as] of all.entries()){
   const o=makePerson('settler',as),p=person(as)
   for(let i=0;(!p.ready||p.cuts.image.width<2)&&i<500;i++)await new Promise(r=>setTimeout(r,25))
   if(!p.ready||p.cuts.image.width<2)throw Error(as+' did not load')
   s.add(o.group)
   for(let i=0;i<6;i++)o.update(i*.1,0,0,false,{id:0},i*.1)
   for(const f of [1,-1])o.group.getObjectByName('arm'+f).rotation.set(.04,0,f*.29)
   const y=head?as==='lad'||as==='cub'||as==='lass'?1.805:1.68:DETAIL?1.365:1.022
   const scale=near?.7:1
   o.group.scale.setScalar(scale);c.position.set(0,y*scale,near?-2:-4);c.lookAt(0,y*scale,0)
   function draw(ctx,i,label,look){
    const x=i%(ctx.canvas.width/(2*w))*2*w,y=Math.floor(i/(ctx.canvas.width/(2*w)))*(h+34)
    dressed(o.group,as,look);ctx.fillText(label,x+12,y+24)
    for(let j=0;j<2;j++){
     o.group.rotation.y=DETAIL==='nape'?Math.PI+j*.94:j?(head?.82:Math.PI):0;r.render(s,c)
     if(!r.info.render.triangles)throw Error('Empty render for '+as)
     ctx.drawImage(r.domElement,x+j*w,y+34)
    }
   }
   draw(cross,n,as,(DETAIL==='faces'||near)&&as==='lad'?0x5a4632:{top:0x366995,bottom:0x65355d,second:0x9a7036,hair:DETAIL==='head'||!head?0xb9955a:0x38231b,skin:2})
   if(!DETAIL){
    const ctx=canvas(5,5),wool=chest.wool
    draw(ctx,0,'Original',null)
    for(let i=0;i<wool.length;i++)draw(ctx,i+1,as+'  '+(i+1),{top:wool[i],bottom:wool[(i+9)%wool.length],second:wool[(i+14)%wool.length],hair:chest.covered.has(as)?wool[(i+3)%wool.length]:chest.hair[i%chest.hair.length],skin:i%6})
    await photo(ctx,as)
   }
   s.remove(o.group)
  }
  await photo(cross,DETAIL||'all')
 },{ONLY,DETAIL})
}finally{await browser.close()}
