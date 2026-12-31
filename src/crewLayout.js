// People aboard the same ship project to the same point. Fill the nearest
// free space above or below it, leaving the centre of the compass clear.
export function placeNames(items,width,height){
 const placed=[]
 for(const o of items.sort((a,b)=>a.id-b.id)){
  const left=Math.max(4,Math.min(width-o.w-4,o.x-o.w/2))
  const right=left+o.w,centre=right>width*.34&&left<width*.66
  const lo=centre?Math.min(height*.24,88):8,hi=height-14-o.h
  const near=placed.filter(p=>p.left<right+6&&p.right+6>left)
  const want=o.y-o.h
  const choices=[Math.max(lo,Math.min(hi,want))]
  for(const p of near)choices.push(p.top-o.h-5,p.bottom+5)
  const free=y=>y>=lo&&y<=hi&&near.every(p=>y+o.h+5<=p.top||y>=p.bottom+5)
  const top=choices.filter(free).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0]??choices[0]
  Object.assign(o,{left,right,top,bottom:top+o.h})
  placed.push(o)
 }
 return placed
}
