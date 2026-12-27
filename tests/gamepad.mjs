// An Xbox controller that is not there, and the thumbs to work it.
export const B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,View:8,Menu:9,L3:10,R3:11,Up:12,Down:13,Left:14,Right:15}
export const fakePad=()=>{
 const button=()=>({pressed:false,touched:false,value:0})
 const pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)',index:0,connected:false,mapping:'standard',timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:17},button),
  vibrationActuator:{type:'dual-rumble',effects:['dual-rumble'],playEffect(kind,o){window.__felt.push([Math.round(o.strongMagnitude*100),Math.round(o.weakMagnitude*100),o.duration]);return Promise.resolve('complete')}}}
 window.__felt=[];window.__pad=pad
 // The browser hides a controller until one of its buttons has been pressed.
 navigator.getGamepads=()=>[pad.connected?{...pad,buttons:pad.buttons.map(b=>({...b})),axes:[...pad.axes]}:null,null,null,null]
}
export function thumbs(page,snap){
 const wait=ms=>new Promise(done=>setTimeout(done,ms))
 const down=(k,v=1)=>page.evaluate(([i,v])=>{const p=window.__pad;p.connected=true;p.timestamp++;p.buttons[i]={pressed:v>.1,touched:true,value:v}},[B[k],v])
 const press=async(k,ms=90)=>{await down(k);await wait(ms);await down(k,0);await wait(130)}
 const stick=(k,x,y)=>page.evaluate(([i,x,y])=>{const p=window.__pad;p.timestamp++;p.axes[i]=x;p.axes[i+1]=y},[k==='L'?0:2,x,y])
 const push=async(k,x,y,ms)=>{await stick(k,x,y);await wait(ms);await stick(k,0,0);await wait(80)}
 const at=()=>page.evaluate(()=>{const e=document.querySelector('.pad-at');return e&&(e.dataset.do||e.dataset.nav||e.dataset.c||e.id||e.textContent.trim().slice(0,40))})
 // Walk the highlight to a thing, the way a thumb would: look where it is, push that way.
 async function reach(name,most=40){
  const seen=[],path=[]
  for(let i=0;i<most;i++){
   const q=await page.evaluate(name=>{
    const label=e=>e.dataset.do||e.dataset.nav||e.dataset.c||e.id||e.textContent.trim().slice(0,40),a=document.querySelector('.pad-at'),b=[...document.querySelectorAll('button,input,select,[data-c],[data-card]')].find(e=>label(e)===name&&e.getBoundingClientRect().width>2)
    if(!a||!b)return {a:a&&label(a),b:!!b};const r=a.getBoundingClientRect(),t=b.getBoundingClientRect(),mid=r=>[r.x+r.width/2,r.y+r.height/2],[ax,ay]=mid(r),[bx,by]=mid(t)
    return {a:label(a),b:true,done:a===b,dx:bx-ax,dy:by-ay,flat:!(t.bottom<r.top+3||t.top>r.bottom-3)}
   },name)
   if(q.done)return true
   const h=q.dx>0?'Right':'Left',v=q.dy>0?'Down':'Up',ways=q.flat?[h,v]:[v,h],go=ways[seen.filter(k=>k===q.a).length%2]
   path.push(q.a+' '+go);seen.push(q.a);if(seen.length>4)seen.shift()
   await press(go,80)
  }
  throw Error('Never reached '+name+' from '+await at()+'  ·  '+path.join(', '))
 }
 const lean=async(name)=>{
  // Open the wheel and lean at the thing with this name.
  await down('Y');await wait(330)
  const n=await page.evaluate(()=>document.querySelectorAll('#pad-wheel .it').length)
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n;await stick('L',Math.sin(a),-Math.cos(a));await wait(90);if(await page.evaluate(()=>document.querySelector('#pad-wheel b').textContent)===name){await snap('wheel-'+name.toLowerCase().replace(/\W/g,''));await down('Y',0);await wait(200);await stick('L',0,0);return true}}
  await down('Y',0);await stick('L',0,0);throw Error('No '+name+' on the wheel')
 }
 return {wait,down,press,stick,push,at,reach,lean}
}
