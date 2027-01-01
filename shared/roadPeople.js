import {seats,ahead} from './transport.js'
import {travellers} from './wayfarers.js'

const seatsOf={horse:[0,1.74,.17],buggy:[.21,1.375,.29],carriage:[.3,2.01,-.72]}
export const roadKey=(id,i=0)=>'road.'+id+(i?'.'+i:'')

export function roadCompany(j){
 const {role,kind}=j,who=travellers.get(role),young=role==='children'
 const list=[]
 function add(as,[x,y,z]){
  const i=list.length
  list.push({x,y,z,as,key:roadKey(j.id,i),role,seed:j.seed+i,kid:young,size:young?.78:1,name:i?undefined:who?.name})
 }
 if(kind==='walk'){
  const count=young||['minstrels','gang','orcs'].includes(role)?3:role==='quilt'||role==='masons'?2:1
  for(let i=0;i<count;i++)add(young?i%2?'lad':'lass':i%2?'docker':who.sex==='f'?'goodwife':who.age>60?'elder':'deckhand',[i%2?-.55:0,0,i*1.25])
 }else{
  add(role==='patrol'?'guard':who?.sex==='f'?'goodwife':'docker',seatsOf[kind]||[0,.95,0])
  if(role==='pair'||role==='patrol')add(role==='pair'?'docker':'guard',[-.62,1.74,3.97])
  if(role==='wedding'||role==='funeral')for(const seat of seats.carriage.slice(1))add('docker',seat)
 }
 return list
}

export function riderAt(v,o){
 return {...o,...ahead(v,-o.z,o.x),y:v.y+(v.kind==='walk'?0:o.y-.83),angle:-v.yaw,foot:v.kind==='walk',mobile:true}
}
