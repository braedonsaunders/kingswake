// A stage handle outlives the individual tree, stone or leaf in each
// slot. Only the live prefix is uploaded when a patch is rearranged.
export function grove(stage,quality){
 const batches=new Set()
 let visible=true
 function pool(){
  const rows=[]
  function group(name,geometry,material,capacity,shadows=false,levels){
   stage.warm(geometry,material,{kind:'moves',levels})
   const matrices=new Float32Array(capacity*16),colours=new Float32Array(capacity*3)
   const leaves=levels&&new Float32Array(capacity*3)
   const room=material.userData.prune&&new Float32Array(capacity*4)
   let count=0,handle
   function put(matrix,r=1,g=r,b=r,prune){
    if(count===capacity)return
    const i=count++
    matrix.toArray(matrices,i*16)
    colours[i*3]=r;colours[i*3+1]=g;colours[i*3+2]=b
    if(room){
     if(prune)room.set(prune,i*4)
     else room.fill(0,i*4,i*4+4)
    }
    if(leaves)leaves.fill(0,i*3,i*3+3)
    return i
   }
   // A bare tree still has a trunk. Its crown collapses both in the
   // picture and in the sun's camera when it gets no leaf colour.
   put.crown=(_,r,g,b)=>{
    if(!count)return
    const i=(count-1)*3
    leaves[i]=r;leaves[i+1]=g;leaves[i+2]=b
   }
   put.bark=(i,tone)=>{
    if(colours[i*3]===tone)return
    colours.fill(tone,i*3,i*3+3)
    handle.colour(colours.subarray(i*3,i*3+3),i)
   }
   function show(){handle?.count(visible?count:0)}
   const row={
    begin(){count=0},
    end(){
     if(!handle){
      if(!count)return
      handle=stage.crowd(geometry,material,matrices,{name,kind:'moves',shadow:shadows&&quality!=='low',levels,
       colours,leaves,branchRoom:room,margin:room?1.1:0})
     }else if(count){
      handle.move(matrices.subarray(0,count*16))
      handle.colour(colours.subarray(0,count*3))
      if(room)handle.trim(room.subarray(0,count*4))
      if(leaves)handle.colour(leaves.subarray(0,count*3),0,true)
     }
     show()
    },
    show,remove(){handle?.remove()}
   }
   rows.push(row)
   batches.add(row)
   return put
  }
  return {group,begin(){for(const row of rows)row.begin()},end(){for(const row of rows)row.end()}}
 }
 return {pool,show(on){
  if(on===visible)return
  visible=on
  for(const row of batches)row.show()
 },dispose(){
  for(const row of batches)row.remove()
  batches.clear()
 }}
}
