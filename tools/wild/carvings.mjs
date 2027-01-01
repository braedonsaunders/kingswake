// Inventory miniatures. Paint at four times the size of the slot.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 const art=await page.evaluate(()=>{
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=canvas.height=704
  const out={},tau=Math.PI*2
  let seed=51
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const curve=(d,color,width=1,fill=false)=>{
   const p=new Path2D(d)
   if(fill){c.fillStyle=color;c.fill(p)}
   else{c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  }
  const oval=(x,y,w,h,color)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
  }
  const gradient=(x,y,u,v,colors)=>{
   const g=c.createLinearGradient(x,y,u,v)
   colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
   return g
  }
  const amber=(x,y,r)=>{
   const g=c.createRadialGradient(x+r*.28,y+r*.48,0,x,y,r)
   for(const [i,k] of ['#ffef82','#ef8c16','#a73a07','#54230a','#faac20'].entries())g.addColorStop(i/4,k)
   oval(x,y,r,r*.86,g)
   oval(x-r*.28,y-r*.4,r*.23,r*.106,'#ffe99b')
   oval(x-r*.13,y-r*.49,r*.07,r*.044,'#fff')
  }
  for(const k of ['resin','bark','heartwood','thornward','ribs']){
   c.clearRect(0,0,704,704)
   c.save();c.scale(4,4)
   c.lineCap='round'
   if(k==='resin'){
    for(const [x,y,r] of [[69,61,29],[112,80,37],[47,97,32],[90,114,29],[132,119,15],[52,133,10]])amber(x,y,r)
   }else if(k==='thornward'){
    for(let i=0;i<20;i++){
     c.save();c.translate(88,87);c.rotate(i*tau/20)
     curve('M -5 39 Q -13 62 -23 74 Q -8 67 5 39Z',gradient(0,43,0,75,['#482414','#96704a','#ffe9b1']),1,true)
     c.restore()
    }
    for(let i=0;i<5;i++){
     c.beginPath();c.arc(88,87,43-i*4,0,tau)
     c.strokeStyle=i%2?'#533417':'#be8c42';c.lineWidth=6;c.stroke()
    }
    for(let i=0;i<48;i++){
     c.save();c.translate(88,87);c.rotate(i*tau/48)
     curve('M 9 26 Q 3 37 0 46',i%3?'#c89c54':'#715432',2)
     c.restore()
    }
    amber(88,87,26)
   }else if(k==='ribs'){
    for(let i=0;i<3;i++){
     c.save();c.translate(21*i-18,20-i*11)
     const d='M35 32 Q25 114 116 138 L126 124 Q51 92 52 29Z'
     curve(d,gradient(30,30,95,136,['#785229','#d9a864','#8d572c','#ac7332','#543319']),1,true)
     curve(d,'#40230d',2)
     for(let j=0;j<7;j++)curve('M'+(36+2*j)+' 33 Q'+(26+j*4)+' 110 '+(116+j)+' '+(136-j),j%2?'#4d270c70':'#ffe0a17a',1)
     for(const [x,y] of [[43,41],[48,70],[75,103],[107,124]])oval(x,y,2.6,2.3,'#311d0b')
     c.restore()
    }
   }else{
    c.translate(88,88);c.rotate(-.44)
    for(let i=0;i<3;i++){
     const y=i*28-19,x=-61+i%2*14,wood=k==='heartwood'
     c.save();c.translate(x,y)
     curve('M0 -19 L104 -19 Q139 -15 108 19 H0Z',gradient(0,-19,0,19,wood?['#9b6134','#d39355','#87411b','#452416']:['#a87d50','#68402d','#784d30','#2a2018']),1,true)
     for(let j=0;j<63;j++){
      const a=rnd()*95,b=rnd()*34-17
      curve('M'+a+' '+b+' q9 -3 20 0',j%2?'#ffda9f60':'#2e170ba6',wood?.7:1.8)
     }
     for(let j=0;j<8;j++)oval(0,0,15-j*1.84,19-j*2.39,j%2?'#87421c':wood?'#e7a656':'#cc9860')
     c.restore()
    }
    if(k==='heartwood'){
     curve('M -2 -35 q4 -19 22 -28','#668230',5)
     for(const [x,y,a] of [[2,-46,-2.4],[10,-51,-.06],[14,-60,-.7]]){
      c.save();c.translate(x,y);c.rotate(a)
      curve('M0 0 Q18 -18 33 -3 Q13 13 0 0Z',gradient(0,-10,0,7,['#dae98a','#759336','#274316']),1,true)
      curve('M0 0 L29 -4','#d8e989',1);c.restore()
     }
    }
   }
   c.restore()
   const small=document.createElement('canvas')
   small.width=small.height=176
   const ctx=small.getContext('2d')
   ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,176,176)
   const frame=ctx.getImageData(0,0,176,176),data=frame.data
   for(let i=0;i<data.length;i+=4){
    const v=.83+rnd()*.34
    for(let j=0;j<3;j++)data[i+j]*=v
   }
   ctx.putImageData(frame,0,0)
   out[k]=small.toDataURL('image/webp',.94).split(',')[1]
  }
  return out
 })
 for(const [k,bytes] of Object.entries(art))writeFileSync('public/art/gear/'+k+'.webp',Buffer.from(bytes,'base64'))
}finally{await browser.close()}
