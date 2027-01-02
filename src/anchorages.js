import {newGround} from './newGround.js'
import * as T from 'three'
import {dispose} from './boatwright.js'
import {mortice} from './islandFort.js'
import {coves} from '../shared/anchorages.js'
import {range} from '../shared/navy.js'
import {makeCamp} from './camps.js'
import {Mason} from './portsMason.js'
import {pennant} from './clanWars.js'
import {yard} from './shipwright.js'
import {burning,blaze} from './flames.js'

// Two lights on a fish pole distinguish a watch from a cabin or a harbour.
export function signals(scene,chart,g){
 const came=newGround((chart.source||chart).country,140,600)
 const posts=new Map(),lens={t:chart}
 const light=new T.PointLight(0xff963f,0,13)
 scene.add(light)
 return (dt,camera)=>{
  lens.w=g.w.province;lens.clock=g.clock;lens.p=camera.position
  light.intensity=0
  const under=came()
  if(under)for(const [c,post] of posts)if(under(c.x-64,c.z-64,128)){
   if(c.fort){
    // The fort has level gun floors and sloping log walks, both relative to the lamp.
    post.camp?.dispose();dispose(post.root);posts.delete(c)
   }else post.root.position.y=chart.height(c.x,c.z)
  }
  for(const c of coves){
   const d=range(c,camera.position)
   let post=posts.get(c)
   if(d>1500){
    if(post){
     post.root.visible=false
     if(post.camp){post.camp.dispose?.();post.camp=null}
    }
    continue
   }
   if(!post){
    const root=new T.Group(),b=new Mason(),timber=0x71432b,h=8+c.rank*1.5
    root.position.set(c.x,chart.height(c.x,c.z),c.z);root.rotation.y=c.facing
    const x=c.rank%2?-4:4
    b.tube('bark',timber,[[x,-2,-1],[x,2,-1],[x,h+.7,-1]],t=>.15-.09*t,9)
    b.beam('oak',timber,[x-1.85,h,-1],[x+1.85,h,-1],.13)
    const lamps=[]
    for(const f of [-1,1]){
     b.beam('oak',timber,[x+f*1.2,-1,-1],[x,2.6,-1],.14)
     b.cord([[x,h+.6,-1],[x+1.75*f,h,-1],[x+1.75*f,h-.55,-1]],.024,0xbba27c)
     const a=x+1.75*f
     for(const y of [h-.55,h-1.04])b.box('plain',0x403329,a,y,-1,.42,.08,.42)
     for(const i of [-1,1])for(const j of [-1,1])b.box('plain',0x473322,a+i*.16,h-.8,-1+j*.16,.03,.5,.03)
     lamps.push(...blaze(a,h-1,-1,.26,.4,{n:2,sparks:false,halo:6}))
    }
    for(let j=0;j<10;j++)b.tube('canvas',0xb69c70,[[x-.14,.82+j*.048,-1],[x,.82+j*.048,-.84],[x+.14,.82+j*.048,-1],[x,.82+j*.048,-1.16],[x-.14,.82+j*.048,-1]],.03,5)
    const lit=burning(lamps),smoke=burning([['smoke',0,1,1,2.5,1],['smoke',0,4,1,3.5,1]])
    root.add(b.finish(yard()),lit,smoke);scene.add(root)
    posts.set(c,post={root,lit,smoke,x,h})
   }
   const state=lens.w.encounters?.[c.id],colours=g.w.fleet.havens?.[c.id]?.colours
   if(colours!==post.colours){
    post.colours=colours
    if(post.flag)post.flag.visible=false
    if(colours){
     const flags=post.flags??={}
     post.flag=flags[colours]??=pennant(colours)
     post.flag.visible=true;post.flag.position.set(post.x,post.h-.93,-1)
     post.flag.scale.set(.7,1,1);post.root.add(post.flag)
    }
   }
   if(c.fort){post.update??=mortice(post.root,chart);post.update(g.w.fleet.havens?.[c.id],state)}
   post.root.visible=!state?.retired
   post.lit.visible=!state?.cleared&&g.day<.7
   post.smoke.visible=!state?.cleared
   if(d<380)post.camp??=makeCamp(scene,lens,c)
   else if(d>620&&post.camp){post.camp.dispose?.();post.camp=null}
   post.camp?.(dt,camera)
   if(d<80&&post.root.visible&&!state?.cleared){
    light.position.copy(post.root.position);light.position.y+=1.7
    light.intensity=16+Math.sin(g.clock*12)
   }
  }
 }
}
