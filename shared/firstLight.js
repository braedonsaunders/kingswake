// The first quarter of an hour. Somebody sells you a boat for a button, and asks
// one thing for it: light a fire on a shore with nobody on it, and see who comes.
// p.first.s: 0 not spoken to him yet, 1 owns the boat, 2 the fire is lit, 3 done.
import {outpostError} from './lakeside.js'
// Lighting a fire on one's own settles the errand, not the sale.
export const waiting=p=>p?.first?.s===0||!!p?.first?.owed
export const unsold=p=>!p?.mate&&waiting(p)
export const osricLine='Daybreak belongs to Osric Grey. Talk to him on the West Reach pier.'
export const shore={x:-19704,z:-751,name:'A shore with nobody on it'}
export const gift={wood:10,food:4},thanks=12
export const lotTalk={name:'Osric Grey, beach auctioneer',nodes:{
 first:{leave:'Keep walking',text:'“Lot forty-one. One boat, and ten lengths of timber. Left on my beach by somebody who went to look for the king. No bids. I have been standing here since breakfast.”',choices:[
  {say:'What is wrong with the boat?',to:'wrong'},{say:'I will give you a button for it.',to:'button'}]},
 wrong:{leave:'Think about it',text:'“Nothing at all. That is what worries people.”',choices:[{say:'I will give you a button for it.',to:'button'}]},
 button:{leave:'Think about it',text:'“A button! I am bid one button. Going once.” He looks up and down the pier. “Going twice. Sold, to the one with the wet boots.”',choices:[{say:'What do I do with a boat?',to:'errand'}]},
 errand:{leave:'Think about it',text:'“The last owner had a notion. There is a shore across Keith’s Bay with good black earth, and nobody on it. Go there, light a fire, and see who comes. That was the notion. Never went. Bought a second hat instead.”',choices:[
  {say:'Who would come?',to:'who'},{say:'I will light it.',to:'go',lot:1}]},
 who:{leave:'Think about it',text:'“I have no idea. That is what the fire is for. Half the lake is sitting in other people’s kitchens, waiting to see some smoke.”',choices:[{say:'I will light it.',to:'go',lot:1}]},
 go:{text:'“Then she is yours, and so is the timber. She lies off the end of this pier. If she pulls to the left, so do I. You will like her.”',choices:[{say:'Goodbye, Osric.',leave:1}]}
}}
export const hail='You. With the wet boots. Over here!'
export const done='Somebody saw the smoke. Whoever had that boat before you never found out that they would.'
export const firstFor=p=>!!p.first&&p.first.s<3
// Whether a fire can be lit here, and the nearest place it can from out on the
// water. One that can be rowed to in a straight line is better than a near one.
export const free=(chart,land,x,z)=>!outpostError(land,chart,{kind:'camp',x,z,r:0})
export function emptyShore(chart,land,q){
 let second=null
 for(let r=30;r<2600;r+=r<700?28:60)for(let i=0,n=r<700?32:48;i<n;i++){
  const a=i*2*Math.PI/n,u=Math.sin(a),v=-Math.cos(a),x=q.x+u*r,z=q.z+v*r,h=chart.height(x,z);if(h<.55||h>5)continue
  // The water comes to within a few steps of it, on this side.
  if(chart.height(x-u*24,z-v*24)>-.5)continue
  let open=true;for(let d=12;d<r-24&&open;d+=14)open=chart.height(q.x+u*d,q.z+v*d)<-.5
  if(!open&&second||!free(chart,land,x,z))continue
  if(open)return {x,z,y:h};second??={x,z,y:h}
 }
 return second
}
