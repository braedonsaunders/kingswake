import {pad} from './pad.js'

// The same mark is used by the Lake Book and the helm. It is separate from
// temporary quest clues and from the pilot's instructions to change course.
export const sameMark=(a,b)=>!!a&&!!b&&(a.track&&a.track===b.track&&a.id===b.id&&a.town===b.town||Math.hypot(a.x-b.x,a.z-b.z)<1)
export function mark(g,q){
 const {x,z,name,track,id,town}=q||{}
 g.report('waypoint',q?{op:'set',x,z,name,track,id,town}:{op:'clear'})
 g.sound?.play('mark',.85)
 if(pad.on)pad.rumble(.05,.24,55)
}
export function chartControls(canvas,tools,click){
 canvas.chartPress=()=>click(canvas.clientWidth/2,canvas.clientHeight/2)
 canvas.chartPan=dt=>{
  const {L,R}=pad
  const zoom=pad.value(7)-pad.value(6)-R.y+R.x
  if(!tools.map.scale||L.d<.06&&Math.abs(zoom)<.06)return false
  const rate=Math.min(canvas.clientWidth,canvas.clientHeight)*dt*(.18+.72*L.d)
  if(L.d>.05)tools.pan(-L.x*rate,-L.y*rate)
  if(Math.abs(zoom)>.05)tools.zoom(canvas.clientWidth/2,canvas.clientHeight/2,Math.exp(zoom*dt*1.85))
  return true
 }
}
export function chartAim(c,canvas,w,h,here){
 const focus=pad.on&&!canvas.buttons
 const x=w/2,y=h/2
 c.save()
 if(focus){
  c.lineCap='round'
  for(const [colour,line] of [['#06171c',5],['#fff1ba',2]]){
   c.strokeStyle=colour;c.lineWidth=line;c.beginPath()
   for(const d of [-1,1]){
    c.moveTo(x+d*6,y);c.lineTo(x+d*17,y)
    c.moveTo(x,y+d*6);c.lineTo(x,y+d*17)
   }
   c.stroke()
  }
 }
 const text=pad.on?(focus?(here?'A  Clear waypoint':'A  Set waypoint')+'    ·    LS  Pan    ·    RS / LT RT  Zoom    ·    D-pad  Buttons':'D-pad  Buttons    ·    A  Choose    ·    LS  Back to map'):'Click to set a waypoint or click it again to clear'
 c.font='600 16px "Barlow Condensed"'
 const width=Math.min(w-8,c.measureText(text).width+32)
 c.fillStyle='#06171df2';c.fillRect(x-width/2,h-36,width,30)
 c.fillStyle='#ffdf9f';c.textAlign='center';c.fillText(text,x,h-16,width-14)
 c.restore()
}

const degrees=(p,m)=>Math.atan2(m.x-p.x,p.z-m.z)
const relative=(p,m)=>{const d=degrees(p,m)-p.yaw;return Math.atan2(Math.sin(d),Math.cos(d))}
const label=(q,p)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);return p.name+' · '+(d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km')}
function onScreen(q,m,camera,height,v){
 const point=v.set(m.x,Math.max(height,0)+3,m.z).project(camera)
 const yaw=relative(q,m)
 const inView=point.z<1&&point.z>0&&Math.abs(point.x)<.84
 return {x:inView?(1+point.x)*.5:yaw<0?.1:.9,y:inView?Math.max(.2,Math.min(.68,(1-point.y)*.5)):.38,text:(inView||yaw>=0?'':'◀  ')+label(q,m)+(inView||yaw<0?'':'  ▶'),yaw}
}
export function footMark(g,camera,chart,v){
 const p=g.p.waypoint,q=g.walker
 let el=document.getElementById('waypoint')
 if(!p){if(el)el.hidden=true;return ''}
 if(!el){
  el=document.createElement('div');el.id='waypoint'
  el.style.cssText='position:absolute;transform:translate(-50%,-125%);font:600 17px var(--small);letter-spacing:.02em;color:#ffe0a3;background:#07191ee0;border-bottom:2px solid #f9cb7c;padding:4px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:24vw;pointer-events:none'
  document.getElementById('hud').append(el)
 }
 const {text,x,y,yaw}=onScreen(q,p,camera,chart.height(p.x,p.z),v)
 el.hidden=false;el.textContent='◆  '+text
 el.style.left=Math.min(innerWidth-el.offsetWidth/2-12,Math.max(el.offsetWidth/2+12,x*innerWidth))+'px'
 el.style.top=y*100+'%'
 return '<b style="color:#ffca78;left:'+Math.max(5,Math.min(95,50+yaw*180/Math.PI*.79))+'%">◆</b>'
}
let cleared
export function flightMark(g,q,camera,floor,v,c,w,h){
 const m=g.p.waypoint
 if(!m){cleared=null;return}
 if(Math.hypot(m.x-q.x,m.z-q.z)<14){
  if(cleared!==m){cleared=m;mark(g,null)}
  return
 }
 const {text,x,y,yaw}=onScreen(q,m,camera,floor(m.x,m.z),v)
 c.save();c.font='600 18px "Barlow Condensed"';c.fillStyle='#ffe0a3'
 c.fillText('◆',w*(.5+Math.max(-.25,Math.min(.25,yaw*.24))),45)
 const size=c.measureText(text).width+44,at=Math.max(size/2+5,Math.min(w-size/2-5,w*x))
 c.fillStyle='#06171ee6';c.fillRect(at-size/2,y*h-22,size,32)
 c.fillStyle='#ffe0a3';c.fillText('◆  '+text,at,y*h)
 c.restore()
}
