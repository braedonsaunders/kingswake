// How much larger the page is drawn than it was laid out. See boot.js.
export const frame='kingswake-view'
export const inside=typeof window!=='undefined'&&window.name===frame&&window.parent!==window
export const zoom=()=>inside&&parent.kwZoom||1

// Size is personal, even on a shared machine. Store it separately from
// graphics options so a later quality save cannot undo a change of account.
export const textSizes=[[85,'Small'],[100,'Normal'],[112,'Large'],[125,'Extra large']]
const key=name=>'kwTextSize:'+name.trim().toLowerCase()
export function textSize(name='',storage=localStorage){
 try{
  const size=Number(storage.getItem(key(name)))
  return textSizes.some(([n])=>n===size)?size:100
 }catch{return 100}
}
export function saveTextSize(name,size,storage=localStorage){
 if(!textSizes.some(([n])=>n===size))return
 storage.setItem(key(name),String(size))
 fitAccount(name)
}
export function fitAccount(name){
 if(inside)parent.kwFit(name)
}

// The browser sizes an iframe in whole CSS pixels. Where possible choose a
// whole frame with the screen's exact aspect ratio. Otherwise round outwards
// so a resize between standard sizes never uncovers a strip along the edge.
export function frameFit(w,h,percent=100){
 const k=Math.min(4,Math.max(.7,Math.max(1,Math.min(w/1440,h/810))*(percent/100)))
 if(w&&h){
  let a=w,b=h
  while(b)[a,b]=[b,a%b]
  const n=Math.round(a/k),scale=a/n
  if(scale>=.7&&scale<=4&&Math.abs(scale-k)<k*.01)
   return {width:w/a*n,height:h/a*n,k:scale}
 }
 return {width:Math.ceil(w/k),height:Math.ceil(h/k),k}
}
