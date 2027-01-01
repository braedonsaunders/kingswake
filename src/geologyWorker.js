import {receive} from './workerInbox.js'
import {geologyFields} from './geologyFields.js'
import {wearRock} from './rockShape.js'

const result=geologyFields()
self.postMessage(result,result.map(data=>data.buffer))
receive(({data})=>{
 const rows=Array.from({length:6},(_,i)=>wearRock(data.slice(),112+i,i%3===2))
 self.postMessage(rows,rows.flat().map(a=>a.buffer))
 self.close()
})
