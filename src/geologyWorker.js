import {geologyFields} from './geologyFields.js'
const result=geologyFields()
self.postMessage(result,result.map(data=>data.buffer))
self.close()
