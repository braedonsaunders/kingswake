import {byId} from '../shared/wayfarers.js'
import {tidyLook} from '../shared/looks.js'
import {piece,stock} from './props.js'
const cloth=[0x784532,0x394755,0x516040,0x67445d,0xbc9864,0x903b32,0x33635b,0xe0cfaf]
export function driver(m,v){
 if(m.local)return m.local
 const {id,seed}=byId.get(v.id),n=seed%8,woman=n%3===0
 const face=(woman?['w04','w11','w08']:['m23','m16','m15'])[seed%3]
 const look=tidyLook({face,sex:woman?'w':'m',body:{age:(seed%48)/60,weight:(n-4)*.12},hat:{name:v.kind==='car'?'topper':['felt','tuque','peaked','straw'][n%4],tint:cloth[(n+2)%8]},wear:[woman?'blouse':n%2?'gansey':'shirt','trousers','boots',n%2?'coat':'bodice'],top:cloth[n],bottom:cloth[(n+1)%8],second:cloth[(n+4)%8]})
 m.local={id,look}
 if(v.kind==='buggy'){
  const load=[piece('crate',0,.84,.95,.04,.72),piece('sack',.2,1.33,.98,-.14,.58)]
  m.load=stock(load);m.root.add(m.load)
 }
 return m.local
}
