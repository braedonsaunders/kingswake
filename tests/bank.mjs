// Across a small river on foot and by swimming: the eye must never jump, and never be below the ground.
import {mkdirSync} from 'node:fs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const [X,Z,A,BACK]=(process.env.AT||'-22391.6,4042.6,.8,14').split(',').map(Number),{sin,cos,abs,max}=Math
const v=await voyage('bank',o=>{o.w.time=700;o.p.first={s:9};o.ashore(X-sin(A)*BACK,Z+cos(A)*BACK,undefined,A)},{width:1280,height:720}),{page}=v
try{
 await wait(2500);await page.mouse.click(640,360);await wait(400)
 await page.evaluate(()=>{window.log=[];const f=()=>{const g=window.kw,q=g.walker,c=window.kwCam();if(q)window.log.push([performance.now(),c.y??c.position?.y,q.y,q.swim?1:0,q.wade||0,window.kw.chart?.height?.(q.x,q.z)??null,q.x,q.z,g.swimmer?.submerged?1:0]);requestAnimationFrame(f)};f()})
 await page.keyboard.down('w');const shots=['enter','middle','leave'];let n=0
 for(let i=0;i<60;i++){await wait(350);const s=await page.evaluate(()=>window.log.at(-1));if(n===0&&(s[4]>.4||s[3])||n===1&&s[3]||n===2&&!s[3]&&(await page.evaluate(()=>window.log.some(q=>q[3])))){await v.snap(shots[n++])}
  if(n===3&&!s[4]){await wait(900);break}}
 await page.keyboard.up('w')
 const L=await page.evaluate(()=>window.log);let jump=0,at=0,under=0,rows=[],last=''
 for(let i=1;i<L.length;i++){const d=abs(L[i][1]-L[i-1][1]),dt=L[i][0]-L[i-1][0];if(dt<60&&d>jump){jump=d;at=i}if(L[i][5]!=null&&L[i][1]<L[i][5])under++
  const k=L[i][3]?'swim':L[i][4]>.18?'wade':'dry';if(k!==last){rows.push(k+' eye '+L[i][1].toFixed(2)+' feet '+L[i][2].toFixed(2));last=k}}
 console.log('frames',L.length,'largest eye step',jump.toFixed(3),'m; frames with the eye under the ground',under);console.log(rows.join('\n'))
}finally{await v.close()}
