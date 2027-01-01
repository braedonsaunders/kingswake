// Read the directory, coordinates, soundings and relief written by tools/chartTables.mjs.
// One immutable response replaces thousands of literals in the parser.
export async function readTables(url){
 const response=await fetch(url)
 if(!response.ok)throw Error('The chart tables failed to load')
 const buffer=await response.arrayBuffer()
 const [count,length]=new Uint32Array(buffer,0,2),offset=8+4*count
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,offset,length)))
 const run=([start,size])=>new Int32Array(buffer,8+4*start,size)
 for(const row of data.roads)if(row[4]){
  row[3]=run(row[3])
  row[4]=run(row[4])
 }
 for(const legs of Object.values(data.galley))for(const leg of legs)leg[1]=run(leg[1])
 data.survey=new Uint8Array(buffer,offset+length,data.soundings)
 data.relief=new Uint8Array(buffer,offset+length+data.soundings)
 return data
}
