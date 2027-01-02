// The clock everything on the lake is drawn by.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {makeLine} from '../src/line.js'

const real=performance.now.bind(performance)
function run(news,secs=20,fps=60){
 let ms=1e6;performance.now=()=>ms
 try{
  const line=makeLine(),mail=news.map(([at,time])=>[at*1000+1e6,time]).sort((a,b)=>a[1]-b[1]),out=[]
  // One connection hands everything over in the order it was sent.
  for(let i=1;i<mail.length;i++)mail[i][0]=Math.max(mail[i][0],mail[i-1][0])
  for(let f=0;f<secs*fps;f++){
   const frame=1e6+f*1000/fps
   while(mail.length&&mail[0][0]<=frame){ms=mail[0][0];line.hear(mail.shift()[1])}
   ms=frame;const t=line.now(frame/1000);if(f>fps)out.push(t)
  }
  return out
 }finally{performance.now=real}
}
const pace=(out,fps=60)=>out.slice(1).map((t,i)=>(t-out[i])*fps)
const every=f=>Array.from({length:200},(_,i)=>f(i)).flat(1)

test('even news keeps an even clock',()=>{
 const p=pace(run(every(i=>[[i*.1+.03,500+i*.1]])))
 assert.ok(Math.min(...p)>.9&&Math.max(...p)<1.1,Math.min(...p)+' '+Math.max(...p))
})
test('an answer between two turns does not stop or rewind the lake',()=>{
 const p=pace(run(every(i=>i%3?[[i*.1+.03,500+i*.1]]:[[i*.1+.03,500+i*.1],[i*.1+.07,500+i*.1]])))
 assert.ok(Math.min(...p)>.85&&Math.max(...p)<1.15,Math.min(...p)+' '+Math.max(...p))
})
test('late and bunched news never runs the clock backwards',()=>{
 const p=pace(run(every(i=>[[i*.1+.03+(i%17<5?(5-i%17)*.1:0)+(i*7919%13)*.006,500+i*.1]])))
 assert.ok(Math.min(...p)>=.2&&Math.max(...p)<=1.5,Math.min(...p)+' '+Math.max(...p))
})
test('after losing the line the first fresh tick catches up with the other crew',()=>{
 const news=every(i=>[[i*.1,500+i*.1]])
 const captain=run(news),mate=run(news.filter(([at])=>at<2||at>=6.5))
 assert.ok(Math.min(...pace(mate))>=0)
 for(let i=0;i<mate.length;i++)if(captain[i]>=506.5)assert.ok(Math.abs(mate[i]-captain[i])<.1)
})
test('a lake that really stands still comes to rest',()=>{
 const p=pace(run([...every(i=>i<60?[[i*.1,500+i*.1]]:[[i*.1,506]])]))
 assert.ok(p.every(v=>v>=0));assert.ok(Math.max(...p.slice(-120))<.02)
})
test('nobody adds the delay to a clock that already holds it',()=>{
 for(const f of readdirSync('src').filter(f=>f.endsWith('.js')))
  assert.doesNotMatch(readFileSync('src/'+f,'utf8'),/w\??\.time[^,;\n]{0,12}\+ *\(?g\.line\??\.lag/,f)
})
test('a cold frame cannot carry a displayed guard half a second beyond the lake',()=>{
 let ms=1000000;performance.now=()=>ms
 try{
  const line=makeLine()
  line.hear(600);line.echo(ms-30)
  const before=line.now()
  ms+=1000;line.hear(600.4)
  for(let i=0;i<24;i++){
   const t=line.now()
   assert.ok(t>=before&&t<=line.confirmed+.116,t+' vs '+line.confirmed)
   ms+=100;line.hear(600.5+i/10)
  }
 }finally{performance.now=real}
})
test('the first attack after leaving a paused menu is shown on lake time',()=>{
 let ms=1000000;performance.now=()=>ms
 try{
  const line=makeLine()
  line.hear(610);line.echo(ms-22)
  for(let i=0;i<150;i++){
   if(i%12===0)line.hear(610)
   line.now(ms/1000,true);ms+=1000/60
  }
  for(let i=1;i<=30;i++){
   ms+=100;line.hear(610+i/10)
   assert.ok(Math.abs(line.now()-line.confirmed)<.116)
  }
 }finally{performance.now=real}
})
