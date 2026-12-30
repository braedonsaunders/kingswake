import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {holdStage} from '../src/hold.js'
import {daylight,lightData} from '../src/webgpu/lightField.js'

test('zero rock cover keeps the daylight dome and both colours of the hand light unchanged',()=>{
 const u={keyLight:new T.DirectionalLight(),fillLight:new T.HemisphereLight(0xabcdee,0x765544,1.3)}
 const eye=new T.PerspectiveCamera(),own={camera:new T.PerspectiveCamera(),scene:new T.Scene()},stage=holdStage()
 for(const [k,value] of Object.entries({day:.9,gold:.12,submerged:0,lightDir:new T.Vector3(0,.5,0),
  radiance:new T.Color(.4,.5,.6),zenith:new T.Color(.2,.3,.4),horizon:new T.Color(.8,.7,.6),air:new T.Color(.33,.25,.24)}))u[k]={value}
 const albedo=0x876b43,base=new T.Color(albedo)
 const row=(n,r,g,b)=>assert.deepEqual([...lightData.slice(n*4,n*4+3)],[r,g,b].map(Math.fround))
 u.underground=0
 daylight(u,.01,3,{albedo,sky:.7,sun:.85})
 row(1,.4*.85,.5*.85,.6*.85)
 row(2,.2*.7,.3*.7,.4*.7)
 row(3,.8*.7,.7*.7,.6*.7)
 row(4,.4*base.r*.875,.5*base.g*.875,.6*base.b*.875)
 row(5,.33,.25,.24)
 const fill=stage(own,eye,u).scene.children.find(o=>o.isHemisphereLight)
 assert.equal(fill.intensity,1.3*1.5+.1)
 assert.deepEqual(fill.color,u.fillLight.color)
 assert.deepEqual(fill.groundColor,u.fillLight.groundColor)
 u.underground=1;u.beltLight=true;u.fillLight.intensity=0
 daylight(u,.01,4,{albedo})
 for(let i=1;i<=5;i++)row(i,0,0,0)
 stage(own,eye,u)
 assert.ok(fill.color.r>fill.color.b&&fill.groundColor.r>fill.groundColor.b)
})
