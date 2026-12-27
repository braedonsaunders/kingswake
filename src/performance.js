// Inter-frame time includes Chrome scheduling and GPU pressure. Draw time
// is CPU submission only. Track both to reveal the kind of hitch seen.
export function frameMeter(){
 let panel,shown=false,world='',time=0,from=0,since=0,intervals=[],draw=[]
 function toggle(){
  if(!panel){
   panel=document.createElement('output')
   panel.id='frame-meter'
   panel.setAttribute('aria-live','off')
   document.body.append(panel)
  }
  shown=!shown
  panel.hidden=!shown
  panel.textContent='Measuring frames…'
  world=''
 }
 function sample(g,view,ms,start){
  const name=(g.walker?'Coast ':g.helm?'Lake ':'Hearth ')+g.mode
  if(name!==world||document.hidden||ms-time>500){
   time=from=since=ms
   world=name;intervals=[];draw=[]
   return
  }
  intervals.push(ms-time)
  time=ms
  draw.push(performance.now()-start)
  if(ms-since<550)return
  since=ms
  const frames=intervals.length
  const p95=a=>[...a].sort((a,b)=>a-b)[Math.max(0,Math.ceil(frames*.95)-1)]
  const scale=g.walker||g.helm?g.renderScale:view.stats?.().scale
  const {triangles,calls}=view.renderer.info.render
  const w=Math.round(view.canvas.width*(scale||1)),h=Math.round(view.canvas.height*(scale||1))
  panel.textContent=`${Math.round(1000*frames/(ms-from))} fps   ${p95(intervals).toFixed(1)} ms p95    CPU ${p95(draw).toFixed(1)} ms p95\n${w} × ${h}   ${calls} draws    ${Math.round(triangles/1000)}k triangles`
  if(ms-from>2400){
   intervals=[];draw=[]
   from=ms
  }
 }
 return {toggle,sample,get active(){return shown}}
}
