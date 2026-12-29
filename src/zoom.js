// How much larger the page is drawn than it was laid out. See boot.js.
export const frame='kingswake-view'
export const inside=typeof window!=='undefined'&&window.name===frame&&window.parent!==window
export const zoom=()=>inside&&parent.kwZoom||1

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
