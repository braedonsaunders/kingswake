import {stands,veins,outcrops,bend} from '../shared/resources.js'

export const resources={
 nickel:['Nickel ore','#f1a561','Look for rusty rock with brass-coloured specks. Smelt the ore into nickel steel.'],
 garnet:['Garnet','#ff7485','Look for dark red crystals in grey rock. Use them to sharpen and improve weapons.'],
 soapstone:['Soapstone','#97e6c4','Look for pale green rock with white streaks. Use it for casting billets and shot.'],
 ore:['Iron and stone','#c6d1ea','Break the exposed rocks with a pick for iron and stone. Ordinary rocks elsewhere give the same materials.'],
 maple:['Hard maple','#ebce71','Fell a sugar maple and split the trunk for hard maple. Leave trees standing to tap them for sugar.'],
 gum:['Spruce gum','#97ca76','Split the trunks of black spruce and balsam fir to collect gum.'],
 wood:['Pine timber','#61c9c4','Look for stands of red and white pine. Split the logs for timber.']
}
export const survey=[...veins,...outcrops,...stands].map(v=>{
 const [kind,tint,notes]=resources[v.k]
 const text=v.length?notes+' Brighter rocks near the centre give twice as much. Minerals return after three lake days.':notes
 return {...v,tint,text,key:'u.'+v.id,name:v.name+' · '+kind,siteName:v.name,kindName:v.length?v.length+' m seam':v.k==='ore'?'Outcrop':'Forest'}
})

// The band is a guide to the strike. Exact rocks still have to be found on foot.
export function trace(c,v,x,y,scale){
 const r=v.length?scale*v.width:scale*62
 if(r<4)return
 c.save()
 c.translate(x,y)
 c.beginPath()
 if(v.length){
  c.rotate(Math.atan2(v.dz,v.dx))
  for(const sign of [1,-1])for(let j=-20;j<=20;j++){
   const t=j*sign*v.length/40
   const side=sign*r*.5*Math.sqrt(1-j*j/400)
   c.lineTo(t*scale,bend(t)*scale+side)
  }
  c.closePath()
 }else c.arc(0,0,r,0,2*Math.PI)
 c.fillStyle=v.tint+'50';c.fill()
 c.strokeStyle=v.tint;c.lineWidth=2;c.setLineDash([5,3]);c.stroke()
 c.restore()
}
