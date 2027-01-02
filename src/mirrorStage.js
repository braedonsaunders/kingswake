import * as T from 'three/webgpu'
import {studioLight,hang} from './easel.js'
import {sunShadow,lightData} from './light.js'
import {skin} from './surfaces.js'
import {piece,stock} from './props.js'
import {watchFrom} from './figures.js'
import {fittingRoom} from './cloth.js'
import {asset} from './asset.js'
// The room behind the photographer's: a floor, a painted lake to stand in front
// of, and a trunk of clothes. Nothing of the world outside is drawn while
// somebody is in it, so it keeps up with whoever is trying things on.
const REACH=1.7,{min,max,exp,tan,PI,sqrt}=Math,RAD=PI/180,FOV=24
export function makeStage(){
 const fitting=fittingRoom()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(FOV,1,.1,30),stand=new T.Group(),sun=new T.Vector3(2.3,3.5,-4.2).normalize(),middle=new T.Vector3(0,.9,0)
 scene.background=new T.Color(0x0b0f10);scene.add(stand)
 const key=new T.DirectionalLight(0xffeed6,3.4),fill=new T.DirectionalLight(0xbfd2ea,.75),rim=new T.DirectionalLight(0xa9c8f2,2.2)
 key.castShadow=true;key.shadow.bias=-.0005;fill.position.set(-4,1.6,-3.4);rim.position.set(-2.6,3.4,4.6);scene.add(key,key.target,fill,rim,new T.HemisphereLight(0xdfe6ee,0x8f6f4e,1.02))
 const floor=new T.Mesh(new T.PlaneGeometry(9,9).rotateX(-PI/2),skin(new T.MeshStandardMaterial({name:'Stage floor',color:0x4a3626,roughness:.86}),'planks',{unit:1.7,tone:[.2,.135,.085],own:.2}));floor.receiveShadow=true;scene.add(floor)
 {const uv=floor.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5.3,uv.getY(i)*5.3)}
 // Canvas on a roller, with a curve at the foot of it.
 const cloth=new T.PlaneGeometry(6.4,3.6,24,24),p=cloth.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+1.8,foot=max(0,.5-y);p.setXYZ(i,-x,y<.5?y+foot*foot*.4:y,2.5-foot*foot*2.1-.02*Math.sin(x*3.1+y*.6))}
 cloth.computeVertexNormals()
 const canvas=new T.MeshStandardMaterial({name:'Painted canvas',color:0x6f6a60,roughness:1,side:T.DoubleSide}),lake=new T.Mesh(cloth,canvas);scene.add(lake)
 new T.TextureLoader().load(asset('/art/kingswake.webp'),t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;canvas.map=t;canvas.color.setHex(0x6f695e);canvas.needsUpdate=true})
 const goods=stock([piece('chest',1.28,0,.95,-2.75,1),piece('stool',-1.3,0,.75,.4,1),piece('lantern',-1.3,.44,.75,.3,.8),piece('sack',1.75,0,1.35,.5,.8)]);goods.traverse(o=>{o.castShadow=true});scene.add(goods)
 let film,cast,look={y:.95,h:2.15,x:0},w=0,h=0
 function size(r){
  const b=r.getDrawingBufferSize(new T.Vector2()),k=min(1,sqrt(2600000/(b.x*b.y))),W=Math.round(b.x*k),H=Math.round(b.y*k);if(film&&W===w&&H===h)return
  w=W;h=H;film?.dispose();film=new T.RenderTarget(W,H,{type:T.HalfFloatType,samples:4})
 }
 return {stand,scene,camera,
  // y: what is in the middle of the picture, h: how many metres of it there are; side and low: how much a page covers.
  aim(to,dt,{side=0,low=0}={}){
   const k=dt?1-exp(-dt*6):1;look.y+=(to.y-look.y)*k;look.h+=(to.h-look.h)*k
   const d=look.h/2/tan(FOV/2*RAD);camera.aspect=innerWidth/innerHeight;camera.position.set(0,look.y+look.h*.04,-d);camera.lookAt(0,look.y,0);camera.near=max(.05,d-2.5);camera.far=d+9
   const W=innerWidth,H=innerHeight;camera.setViewOffset(W,H,side*W/2,low*H/2,W,H);camera.updateProjectionMatrix();camera.updateMatrixWorld();watchFrom(camera)
  },
  draw(r){
   size(r)
   const body=stand.children[0]?.children[0]
   if(body?.material?.kw?.key==='figure')body.material=fitting(body.material)
   cast??=sunShadow(r,key,{span:REACH,reach:5,depth:14})
   const late=r.late,clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha();if(late)late.on=true
   try{studioLight(()=>{
    cast.follow(middle,sun);lightData[50]=.012/(REACH*2);r.shadowMap.needsUpdate=true
    r.setRenderTarget(film);r.setClearColor(0,1);r.clear();r.render(scene,camera);hang(r,film.texture,{exposure:.74,dim:.62})
   })}finally{if(late)late.on=false;r.setClearColor(clear,alpha);r.setRenderTarget(null)}
  },
  dispose(){film?.dispose();film=null;w=0;stand.clear()}
 }
}
