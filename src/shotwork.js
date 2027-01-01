import * as T from 'three'

// What is in the air. Every kind of shot is its own thing and moves its own way:
// a ball is small, black and quick; chain is two halves whirling round each
// other; grape is a fistful of walnuts spreading as it goes; hot shot glows and
// leaves a black road; the windlass throws a bolt and the mortar a pot on fire.
// The server keeps one shot for each gun. Whatever is drawn round it is made up
// here out of the shot's own number, so that everybody sees the same.
const {sin,cos,max,min,hypot,floor,PI}=Math,tau=PI*2
const hash=(n,k)=>{const v=sin(n*12.9898+k*78.233)*43758.5453;return v-floor(v)}
const pellets=15,halves=1.15
const cap={iron:640,coal:48,link:220,bolt:24,pot:16,wake:520}

function boltShape(){
 const parts=[],part=(g,c)=>{g=g.index?g.toNonIndexed():g;const m=g.attributes.position.count,q=new Float32Array(m*3);for(let i=0;i<m;i++)q.set(c,i*3);parts.push([g,q])}
 // Along -z, the way it flies. Ash, an iron head, and three vanes of goose.
 part(new T.CylinderGeometry(.021,.021,1.05,7).rotateX(-PI/2),[.42,.27,.14])
 part(new T.ConeGeometry(.052,.2,4).rotateX(-PI/2).translate(0,0,-.62),[.12,.12,.13])
 for(let i=0;i<3;i++)part(new T.PlaneGeometry(.13,.3).rotateX(PI/2).translate(.075,0,.39).rotateZ(i*tau/3),[.74,.7,.6])
 return join(parts)
}
function potShape(){
 const parts=[],part=(g,c)=>{g=g.index?g.toNonIndexed():g;const m=g.attributes.position.count,q=new Float32Array(m*3);for(let i=0;i<m;i++)q.set(c,i*3);parts.push([g,q])}
 part(new T.LatheGeometry([[0,-.2],[.13,-.19],[.2,-.06],[.19,.07],[.1,.16],[.085,.21],[.11,.23]].map(([x,y])=>new T.Vector2(x,y)),16),[.36,.19,.11])
 for(const y of [-.07,.06])part(new T.TorusGeometry(.2,.012,5,20).rotateX(PI/2).translate(0,y,0),[.5,.42,.28])
 return join(parts)
}
function join(parts){
 const g=new T.BufferGeometry(),all=k=>{const a=parts.map(([q,c])=>k==='color'?c:q.attributes[k].array),o=new Float32Array(a.reduce((s,q)=>s+q.length,0));let i=0;for(const q of a){o.set(q,i);i+=q.length}return o}
 for(const k of ['position','normal','color'])g.setAttribute(k,new T.BufferAttribute(all(k),3))
 return g
}
// Air drawn out behind a shot: bright where it is, gone where it was.
function wakeShape(){
 const g=new T.CylinderGeometry(1,.12,1,6,1,true).rotateX(PI/2).translate(0,0,.5),p=g.attributes.position,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){const k=(1-p.getZ(i))**2;c.fill(k,i*3,i*3+3)}
 g.setAttribute('color',new T.BufferAttribute(c,3));return g
}

export function shotwork(parent){
 const iron=new T.MeshStandardMaterial({name:'Round shot',color:0x33302e,roughness:.42,metalness:.72})
 const coal=new T.MeshBasicMaterial({name:'Hot shot',color:new T.Color(5.2,1.15,.16),fog:false})
 const painted=new T.MeshStandardMaterial({name:'Bolts and pots',vertexColors:true,roughness:.8,side:T.DoubleSide})
 const air=new T.MeshBasicMaterial({name:'Path of a shot',vertexColors:true,color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 const ball=new T.SphereGeometry(1,18,12)
 const make=(g,m,n)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(q);return q}
 const sets={iron:make(ball,iron,cap.iron),coal:make(ball,coal,cap.coal),link:make(new T.TorusGeometry(1,.3,6,12),iron,cap.link),bolt:make(boltShape(),painted,cap.bolt),pot:make(potShape(),painted,cap.pot),wake:make(wakeShape(),air,cap.wake)}
 sets.iron.userData.approach=sets.wake.userData.approach=true
 sets.wake.setColorAt(0,new T.Color());sets.wake.instanceColor.setUsage(T.DynamicDrawUsage);sets.wake.renderOrder=7
 const count={},m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),turn=new T.Quaternion(),flight=new T.Quaternion(),ahead=new T.Vector3(),away=new T.Vector3(0,0,-1),o=new T.Vector3(),axis=new T.Vector3(),hue=new T.Color()
 const put=(k,x,y,z,quat,a,b=a,c=a)=>{if(count[k]>=cap[k])return;sets[k].setMatrixAt(count[k]++,m.compose(p.set(x,y,z),quat,s.set(a,b,c)))}
 // A thread of air no wider than the shot, and only as bright as the hour.
 const wake=(x,y,z,r,long,k,day)=>{if(count.wake>=cap.wake)return;hue.setRGB(k*(.25+.75*day),k*(.25+.73*day),k*(.24+.68*day));sets.wake.setColorAt(count.wake,hue);put('wake',x,y,z,flight,r,r,long)}
 return {
  begin(){for(const k in cap)count[k]=0},
  // b: the shot. (x,y,z) where it is, (vx,vy,vz) its way in m/s, t: 0..1 of the flight.
  draw(b,x,y,z,vx,vy,vz,t,eye,day=1){
   const far=hypot(eye.x-x,eye.y-y,eye.z-z),v=hypot(vx,vy,vz)||1,n=b.n||0,age=max(0,b.age),long=min(v*.05,far*.22,age*v)
   ahead.set(vx/v,vy/v,vz/v);flight.setFromUnitVectors(away,ahead)
   if(b.kind==='chain'){
    // Two half balls on a yard of chain, turning over as they go.
    const reach=max(halves*.5,far*.0042),r=max(.1,far*.0017),a=n*1.7+age*21
    axis.set(cos(n*2.4)*.35,1,sin(n*2.4)*.35).normalize();o.set(sin(a),0,cos(a)).applyQuaternion(turn.setFromUnitVectors(p.set(0,1,0),axis))
    const ox=o.x,oy=o.y,oz=o.z
    for(const e of [-1,1]){put('iron',x+ox*reach*e,y+oy*reach*e,z+oz*reach*e,flight,r);wake(x+ox*reach*e,y+oy*reach*e,z+oz*reach*e,r*.8,long*.45,.16,day)}
    turn.setFromUnitVectors(p.set(1,0,0),o.set(ox,oy,oz));const links=9
    for(let i=0;i<links;i++){const f=(i+.5)/links*2-1;q.setFromAxisAngle(axis.set(ox,oy,oz),i%2*PI/2).multiply(turn);put('link',x+ox*reach*f*.86,y+oy*reach*f*.86,z+oz*reach*f*.86,q,reach/links*1.25,reach/links*.72,reach/links*.8)}
   }else if(b.kind==='grape'){
    // It leaves the barrel in a lump and comes down over a whole deck.
    const wide=.12+min(5.2,age*v*.034),r=max(.036,far*.00105)
    for(let i=0;i<pellets;i++){
     const a=hash(n,i)*tau,d=Math.sqrt(hash(n,i+31))*wide,lag=(hash(n,i+67)-.5)*min(7,age*v*.12)
     o.set(cos(a)*d,sin(a)*d*.62,lag).applyQuaternion(flight)
     if(y+o.y<.02)continue
     put('iron',x+o.x,y+o.y,z+o.z,flight,r);wake(x+o.x,y+o.y,z+o.z,r*.9,min(long*.5,4),.15,day)
    }
   }else if(b.kind==='hot'){
    put('coal',x,y,z,flight,max(.115,far*.0026));wake(x,y,z,max(.13,far*.003),long*1.15,1.6,0)
   }else if(b.kind==='bolt'){
    const k=max(1.15,far*.013);q.setFromAxisAngle(axis.copy(ahead),age*9);put('bolt',x,y,z,q.multiply(flight),k,k,k);wake(x-ahead.x*.5,y-ahead.y*.5,z-ahead.z*.5,.03*k,long*.5,.1,day)
   }else if(b.kind==='pot'){
    q.setFromAxisAngle(axis.set(cos(b.yaw||0),0,sin(b.yaw||0)),-age*6.2);put('pot',x,y,z,q,max(1.1,far*.011))
   }else{
    put('iron',x,y,z,flight,max(.105,far*.0024));wake(x,y,z,max(.085,far*.002),long,.3,day)
   }
  },
  end(warm=false){
   for(const k in cap){const o=sets[k];o.count=count[k];o.visible=count[k]>0||warm&&o.userData.approach===true;if(count[k]){o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,count[k]*16);o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
  },
  dispose(){for(const k in sets){sets[k].geometry.dispose();sets[k].dispose()}for(const o of [iron,coal,painted,air])o.dispose()}
 }
}
