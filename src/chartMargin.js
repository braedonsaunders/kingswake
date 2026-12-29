// The last four 20 m cells of the source raster are padding. The
// hydrography runs off its west and south edges. A straight segment
// there closes the survey polygon, it is not a bank.
export const surveyEnds={west:-51120,south:22960}
export function margin(c,width,height,sx,sz,scale){
 const {west,south}=surveyEnds
 const fade=Math.max(26,Math.min(210,scale*1080))
 function wash(edge,span,cross){
  const end=Math.min(span,edge+fade)
  if(end<=0)return
  const g=c.createLinearGradient(edge,0,edge+fade,0)
  g.addColorStop(0,'#172a2a')
  g.addColorStop(.16,'#172a2aed')
  g.addColorStop(.55,'#172a2a6e')
  g.addColorStop(1,'#172a2a00')
  c.fillStyle=g;c.fillRect(0,0,end,cross)
  if(edge<0||width<560)return
  // Engraved hatching distinguishes unsurveyed paper from open water.
  c.save();c.beginPath();c.rect(0,0,edge,cross);c.clip()
  c.strokeStyle='#bdd5a812';c.lineWidth=1;c.beginPath()
  for(let i=0;i<edge+cross;i+=11){
   c.moveTo(edge-i,0);c.lineTo(edge-i+cross,cross)
  }
  c.stroke();c.restore()
 }
 c.save()
 wash(sx(west),width,height)
 c.translate(0,height);c.rotate(-Math.PI/2)
 wash(height-sz(south),height,width)
 c.restore()
 c.save()
 const y=sz(south)+fade*.45
 if(width>600&&y>72&&y<height-104&&scale>.04){
  c.font='italic 17px Lora, Georgia, serif'
  c.textAlign='right';c.fillStyle='#bfcab5b0'
  c.fillText('Beyond the survey',width-36,y)
 }
 c.restore()
}
