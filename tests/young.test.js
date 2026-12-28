import {test} from 'node:test'
import assert from 'node:assert/strict'
import {kin,reshape,youngFace} from '../src/young.js'
import faces from '../src/faces.js'

for(const [kind,k] of Object.entries(kin))test(kind+' has its own proportions and the painted features track its mesh',()=>{
 const f=faces[k.of],child=youngFace(f,k),a=f.eyes[0],b=child.eyes[0]
 assert.ok(b.w/k.head>a.w*1.2)
 assert.ok((b.at[1]-1.565)/k.head<a.at[1]-1.57)
 assert.ok((b.at[1]-child.mouth[1])/k.head<(a.at[1]-f.mouth[1])*.7)
 assert.ok(child.mouth[1]>child.chin[1])
 assert.ok((child.mouth[1]-child.chin[1])/k.head<(f.mouth[1]-f.chin[1])*.75)
 const points=g=>[...g.eyes.map(e=>e.at),g.mouth,g.chin,g.jaw],p=points(f).flat(),w=points(f).flatMap(()=>[255,0,0,0])
 reshape(k,f,1,p,w.map(v=>v?1:0),w,()=>5)
 assert.deepEqual(p,points(child).flat())
})
