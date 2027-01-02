// Run tools/yardPictures.mjs --check. Cycle through the real fittings in
// four commissions per hull and inspect both rails from just above the deck.
import {vessel,hulls,fittings,special,specs,volley,offset} from '../shared/navy.js'
import {trainedGun} from '../shared/hullDeck.js'
import {railShelf} from '../src/shipArms.js'
import {lines} from '../src/shipLines.js'

export async function inspectFittings({canvas,scene,paint,model,T}){
 const ids=Object.keys(hulls)
 let ports=0
 const save=(key,c)=>window.savePicture(key,c.toDataURL('image/webp',.93).split(',')[1])
 function sheet(cols,rows,w,h){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=w*cols;c.height=h*rows
  g.fillStyle='#15232c';g.fillRect(0,0,c.width,c.height)
  return {c,async take(id,label,eye,at,fov=46){
   const camera=new T.PerspectiveCamera(fov,w/h,.025,190)
   camera.position.set(...eye);camera.lookAt(...at)
   await new Promise((ok,no)=>paint(camera,w*2,h*2,image=>image?ok():no(Error(label))))
   const x=id%cols*w,y=Math.floor(id/cols)*h
   g.drawImage(canvas,x,y,w,h)
   g.fillStyle='#101923e8';g.fillRect(x,y+h-23,w,23)
   g.font='15px sans-serif';g.fillStyle='#ffe4b4';g.fillText(label,x+9,y+h-6)
  }}
 }
 const hands=sheet(4,5,340,210),loads=sheet(4,4,340,210),batteries=sheet(2,3,620,360)
 const rams=sheet(4,5,340,210)
 let row=0
 for(const [index,id] of ids.entries()){
  for(let j=0;j<4;j++){
   const ship=vessel(1,{x:0,z:0},id)
   Object.assign(ship,{powder:true,active:true,anchor:false,sail:0,canvas:0,relics:{swivel:'queen',lantern:'night',bow:j?'night':'ox'}})
   for(const [slot,table] of Object.entries(fittings)){
    const keys=Object.keys(table)
    ship.fit[slot]=keys[j%keys.length]
   }
   const k=lines(ship),h=specs(ship),lights=[]
   const m=model(ship,true,{move(...v){lights.push(v)}}),root=m.root
   scene.add(root)
   const update=day=>m.update(ship,10,.1,null,null,false,day,10)
   update(0)
   const fail=why=>{throw Error(id+' '+j+' '+why)}
   if(!root.userData.wick||!lights.some(q=>q[3]===2.65))fail('no lantern light')
   lights.length=0;update(1)
   if(lights.some(q=>q[3]===2.65))fail('daylight')
   if(!k.oared){
    for(const ammo of special){
     const tray=root.getObjectByName('Shot · '+ammo)
     if(!tray?.visible)fail(ammo)
     const n=ship.mag[ammo]
     ship.mag[ammo]=0;update(1);if(tray.visible)fail('empty '+ammo)
     ship.mag[ammo]=n;update(1);if(!tray.visible)fail('refill '+ammo)
    }
   }
   root.position.set(0,0,0);root.rotation.set(0,0,0)
   for(const bank of ['left','right','deck']){
    const target=bank==='deck'?offset(ship,33,-100):offset(ship,bank==='left'?-99:99,-31)
    for(const {i,to} of volley(ship,bank,target,h).guns){
     const p=trainedGun(ship,h,bank,i,to)
     const q=m.kick(bank,i,p.yaw)
     if(!q||!(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.001))fail(bank+' '+i)
     ports++
    }
   }
   if(!k.oared){
    ship.ammo='grape'
    const data=specs(ship)
    for(const side of [-1,1]){
     const target=offset(ship,side*49,-86)
     const [{i,to}]=volley(ship,'deck',target,data).guns
     if(i!==(side<0?2:3))fail('wrong swivel')
     const p=trainedGun(ship,data,'deck',i,to),q=m.kick('deck',i,p.yaw)
     if(q.distanceTo(new T.Vector3(p.x,p.y,p.z))>.001)fail('swivel')
     ports++
    }
   }
   const title=k.name+' · '
   if(ship.fit.frame==='beak'){
    const z=-k.half,d=k.oared?2.2:(id==='frigate'||k.breaker?5.5:3.5)*Math.sqrt(k.L/14)
    await rams.take(index,k.name,[d,k.twins?4:.74,z-d*.7],[0,.45,z-d*.28],43)
   }
   if(j===index%4){
    const {x,y,z}=railShelf(k,-1)
    await hands.take(index,title+fittings.hold[ship.fit.hold].name,[x+1.27,y+1.21,z+.52],[x,y+.16,z])
    if(!k.oared){
     const at=railShelf(k,1)
     await loads.take(index-4,k.name,[at.x-1.1,at.y+1.02,at.z+.45],[at.x,at.y+.11,at.z])
    }
   }
   if(id==='brig'&&j<3||id==='gunscow'&&j===2||id==='packet'&&j===1||id==='tug'&&j===1){
    const {x,y,z}=trainedGun(ship,h,'deck',0,null,0)
    await batteries.take(row++,title+h.gun.name,[x+2.29,y+2.63,z+2.39],[x,y-.54,z+.35],51)
   }
   m.dispose()
  }
  console.log('Checked '+id+' · '+ports+' releases')
 }
 await save('bows',rams.c);await save('stores',hands.c);await save('lockers',loads.c);await save('engines',batteries.c)
}
