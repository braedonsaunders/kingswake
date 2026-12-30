import {sitesNear,toLocal} from '../shared/sites.js'
import {Vector3} from 'three'
import {boardsUp} from './backwoods.js'
import {seats,machines,wrap} from '../shared/transport.js'
// The eye behind a vehicle: on a spring, so that it is left behind a little when
// she pulls away and comes up close when she brakes, looks where she is going
// and not only where she points, and opens up with speed. V or the right stick
// changes to the driver's own seat and back.
const {sin,cos,abs,min,max,exp,atan2,hypot}=Math
const far={plane:12,horse:4.9,car:6.2,buggy:7,carriage:7.6},eyeAt={plane:[2.7,-1.44,0],horse:[2.42,.1,0],car:[1.93,-.12,-.24],buggy:[2.1,-.16,.21],carriage:[2.74,.84,.3]}
// How far along the way from the rider to the eye the first signboard stands.
const from=new Vector3(),to=new Vector3()
export function pastBoards(boards,ax,ay,az,x,y,z,pad=.45){
 let reach=1
 for(const o of boards){
  const e=o.matrixWorld.elements;if(abs(e[12]-ax)>14||abs(e[14]-az)>14)continue
  o.worldToLocal(from.set(ax,ay,az));o.worldToLocal(to.set(x,y,z));const [w,h]=o.userData.board
  // Close beside the board is as bad as behind it.
  const side=from.z<0?-1:1,p=from.z*side-pad,q=to.z*side-pad;if(p<=0||q>=0)continue
  const t=p/(p-q);if(abs(from.x+(to.x-from.x)*t)<w+pad&&abs(from.y+(to.y-from.y)*t)<h+pad)reach=min(reach,t)
 }
 return max(.22,reach)
}
export function rideCamera(g){
 let look=0,tilt=0,touched=-9,yaw=0,back=0,vback=0,high=0,vhigh=0,wide=0,shake=0,clear=0,close=1,fresh=true
 const self={inside:false,aim:0,
  start(v){look=tilt=0;yaw=self.aim=v.yaw;back=vback=high=vhigh=wide=clear=0;fresh=true},
  swap(){self.inside=!self.inside;look=tilt=0;fresh=true},
  turn(x,y){look=wrap(look+x);tilt=max(-.6,min(.5,tilt+y));self.aim=wrap(yaw+look);touched=g.clock},
  pose(cam,chart,s,m,dt){
   const plane=s.kind==='plane',a=m.at,speed=abs(s.u),k=min(1,speed/(machines[s.kind].speed||40))
   // Left alone for a moment, it comes round behind again.
   if(!s.passenger&&g.clock-touched>1.1&&speed>1.5){look*=exp(-dt*2.2);tilt*=exp(-dt*2.2)}
   const going=speed>4&&s.u>0&&!s.air?max(-.5,min(.5,atan2(s.w||0,speed)))*.6:0
   if(fresh)yaw=a.yaw
   yaw+=wrap(a.yaw+going-yaw)*(1-exp(-dt*(plane?3.4:s.kind==='horse'?5.5:6.2)))
   self.aim=wrap((self.inside?a.yaw:yaw)+look)
   shake=max(shake*exp(-dt*9),min(1,(s.knock||0)/9),plane?0:(s.bump||0)*.12)
   wide+=((k*(plane?9:s.kind==='car'?13:8))-wide)*(1-exp(-dt*2.6))
   if(self.inside){
    const [up,fore,side]=eyeAt[s.kind],c=cos(a.yaw),n=sin(a.yaw),p=a.pitch,L=fore*cos(p)-up*sin(p)*.8,F=side+up*sin(a.roll)
    cam.position.set(a.x+n*L+c*F,a.y+a.lift+up*cos(a.roll)+fore*sin(p),a.z-c*L+n*F)
    if(s.passenger){
     const [x,y,z]=seats[s.kind][s.passenger-1]
     m.root.localToWorld(cam.position.set(x,y+.71,z-.1))
    }
    cam.rotation.set(tilt+p*.7-(plane?.03:.07),-(a.yaw+look),a.roll*.55,'YXZ');fresh=false
   }else{
    // Weight: the harder she pulls, the farther she gets away.
    const pull=max(-9,min(9,(s.u-(self.u??s.u))/max(dt,.004)));self.u=s.u
    const want=max(-1.1,min(1.5,pull*.1))+k*(plane?2.2:1.3),step=h=>{vback+=((want-back)*26-vback*8.5)*h;back+=vback*h}
    for(let t=dt;t>0;t-=.016)step(min(.016,t))
    const rise=max(-.5,min(.5,-(s.vy||0)*(plane?.05:.06)));vhigh+=((rise-high)*30-vhigh*9)*dt;high+=vhigh*dt
    const R=far[s.kind]+back,y0=machines[s.kind].seat+(plane?1.1:.62),yawLook=yaw+look,n=sin(yawLook),c=cos(yawLook)
    const up=plane?3.1:1.35,X=a.x-n*R*cos(tilt),Z=a.z+c*R*cos(tilt);let Y=a.y+y0+up+high-sin(tilt)*R
    let need=0;for(let i=1;i<=6;i++)need=max(need,(a.y+y0+(chart.height(a.x-n*R*i/6,a.z+c*R*i/6)+.45-a.y-y0)*6/i)-Y)
    clear+=(max(0,need)-clear)*(need>clear?1-exp(-dt*14):1-exp(-dt*2.5));Y+=clear
    // Keep the chase camera in the yard when pulling away from a doorway.
    let reach=1
    if(!plane)for(const site of sitesNear(a.x,a.z)){
     if(!site.way||!site.rooms||hypot(a.x-site.x,a.z-site.z)>site.r+R)continue
     const p=toLocal(site,a.x,a.z),q=toLocal(site,X,Z)
     for(const room of site.rooms){
      if(Y>site.y+room.y1)continue
      const front=room.z+room.d/2+.85
      if(p.z<=front||q.z>=front)continue
      const t=(p.z-front)/(p.z-q.z)
      if(abs(p.x+(q.x-p.x)*t-room.x)<room.w/2+.85)reach=min(reach,t)
     }
    }
    // Nor behind a sign. In at once, and out again gently.
    const past=pastBoards(boardsUp,a.x,a.y+y0,a.z,X,Y,Z);close=past<close?past:close+(past-close)*(1-exp(-dt*2.2));reach=min(reach,close)
    if(close<.98)Y=a.y+y0+(Y-a.y-y0)*close
    cam.position.set(a.x+(X-a.x)*reach,Y,a.z+(Z-a.z)*reach)
    const ahead=1.6+k*3.4,A=yaw*1
    cam.lookAt(a.x+sin(A)*ahead*cos(look),a.y+y0-.15+(plane?(s.vy||0)*.06:0),a.z-cos(A)*ahead*cos(look))
    // She leans, and so do you, a little.
    cam.rotateZ((plane?a.roll*.3:a.roll*.18)*cos(look));fresh=false
   }
   if(shake>.004){const t=g.clock*47;cam.position.y+=.09*shake*sin(t);cam.position.x+=.05*shake*sin(t*1.31+1)}
   cam.fov+=wide;cam.updateProjectionMatrix()
  }}
 return self
}
