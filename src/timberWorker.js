import {timberFields} from './timberFields.js'
const fields=timberFields()
self.postMessage(fields,fields.map(a=>a.buffer))
self.close()
