import {survey} from '../shared/seaSurvey.js'
import {rows,posts} from '../shared/roadLines.js'
import {ways} from '../shared/steamWays.js'
import {reaches,relief} from '../shared/mattawaData.js'
import folk from '../shared/folkBook.js'

// The server and development build still use the editable modules.
// Long runs of coordinates share a signed integer table. Keep the short
// paths with fractional coordinates in the directory, at full precision.
export function chartTables({settleSlim,landRows}){
 const numbers=[]
 function run(values){
  const start=numbers.length
  for(const v of values){
   if((v|0)!==v)throw Error('Chart coordinate outside signed 32-bit range')
   numbers.push(v)
  }
  return [start,values.length]
 }
 const roads=rows.map(([a,b,width,path,y,...rest])=>y?[a,b,width,run(path),run(y),...rest]:[a,b,width,path])
 const steam=Object.fromEntries(Object.entries(ways).map(([key,legs])=>[key,legs.map(([way,path])=>[way,run(path)])]))
 const sea=Buffer.from(survey,'base64')
 const directory=Buffer.from(JSON.stringify({soundings:sea.length,settleSlim,landRows,folk,roads,steam,posts,reaches}))
 const header=Buffer.alloc(8)
 header.writeUInt32LE(numbers.length,0)
 header.writeUInt32LE(directory.length,4)
 const table=Buffer.alloc(4*numbers.length)
 numbers.forEach((v,i)=>table.writeInt32LE(v,4*i))
 return Buffer.concat([header,table,directory,sea,Buffer.from(relief,'base64')])
}
