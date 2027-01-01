import * as T from 'three'

// An engraving taken from the long coast ring, leaving off the narrow
// channels that cannot hold their edges at the size of a penny.
const lake=[[-99,-14],[-110,-23],[-109,-9],[-122,0],[-110,1],[-116,13],[-99,7],[-90,-5],[-69,0],[-46,-2],[-65,11],[-50,13],[-69,28],[-41,30],[-33,24],[-28,45],[-19,42],[-19,26],[-7,42],[-11,24],[0,31],[16,19],[27,27],[33,36],[47,44],[97,31],[117,1],[125,6],[117,-10],[133,-9],[125,-16],[100,-12],[87,-21],[93,-43],[80,-39],[51,-12],[23,-14],[5,-20],[-5,-29],[-14,-26],[-19,-40],[-57,-61],[-69,-56],[-43,-42],[-64,-36],[-37,-30],[-51,-26],[-20,-27],[-10,-16],[-5,-20],[6,-9],[-10,-10],[-38,-1],[-73,-12]]
const pike=[[-119,42],[-70,18],[-54,42],[-21,48],[-27,32],[23,31],[61,21],[76,10],[120,4],[124,-6],[74,-5],[116,-13],[75,-19],[32,-29],[13,-50],[2,-31],[-35,-24],[-58,-39],[-66,-16],[-85,-13],[-120,-39],[-108,0]]
const coins=new Map()
export function pennies(key){
 if(coins.has(key))return coins.get(key).clone()
 const group=new T.Group()
 function penny(copper,x,y,n,roll){
  const face=new T.Group(),light=copper?0xffb376:0xe3efff,shade=copper?0x74321e:0x485d70
  function add(g,color,z){
   const o=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:.34,roughness:.42}))
   o.position.z=z;face.add(o)
  }
  add(new T.CylinderGeometry(1,1,.16*n,48).rotateX(Math.PI/2),copper?0xce6933:0xa8bfd5,-.08*n)
  for(let i=0;i<n;i++)add(new T.TorusGeometry(.98,.03,5,48),light,-.16*i)
  add(new T.TorusGeometry(.855,.028,6,48),shade,0)
  add(new T.TorusGeometry(.82,.017,5,48),light,0)
  const points=(copper?pike:lake).map(([u,v])=>new T.Vector2(u*.0059,v*(copper?.006:.008)))
  const stamp=new T.Shape(points)
  add(new T.ExtrudeGeometry(stamp,{depth:.018,bevelEnabled:false}),shade,.002)
  if(copper)add(new T.CircleGeometry(.042,12).translate(.33,.044,0),light,.022)
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10
   add(new T.CircleGeometry(.027,6).translate(.91*Math.cos(a),.91*Math.sin(a),0),shade,.009)
  }
  face.position.set(x,y,0)
  face.rotation.z=roll
  group.add(face)
 }
 const single=key==='silverPenny'||key==='copperPenny'
 if(single)penny(key==='copperPenny',0,0,1,0)
 else{
  penny(false,-.77,.67,6,.22)
  penny(key==='mixedCoin',.85,-.72,3,-.23)
 }
 coins.set(key,group)
 return group.clone()
}
