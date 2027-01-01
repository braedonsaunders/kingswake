import {lakeDay,calendar} from './season.js'
import {shores} from './harbors.js'
import {valuables} from './goods.js'

// The figures are percentages of the original bar, including principal.
// Mill coupons are independent of the final sale of the working share.
export const ventures={
 mill:{name:'Wasi Shingle Mill',risk:'Low',days:21,weekly:3,chance:90,full:100,short:80,
  offer:'Buy a working share of the saw and take a cut of the shingles every week.',
  rich:'Three weeks and not a tooth off the saw.',wet:'A log took the saw off its bed. The crew bought the share back at a discount.'},
 yard:{name:(shores.powder?.name||'Powder Quay')+' shipyard',risk:'Medium',days:2,chance:75,full:130,short:60,
  offer:'Buy the oak for a customs cutter and take your share when she slides off the ways.',
  rich:'She went down the ways so sweetly the inspector kept his tea.',wet:'The inspector found rot under the paint. The yard sold the iron.'},
 voyage:{name:'The Dry Stocking',risk:'High',days:1,chance:55,full:210,short:0,
  offer:'Back a fast boat carrying flour across the lake before the price falls.',
  rich:'First flour to the quay. The baker bought the lot before we tied up.',wet:'The boat came back full of paste. The crew got home dry.'}
}
export function terms(v,k){
 const unit=valuables[k].silver/100,weekly=(v.weekly||0)*unit,dividends=weekly*Math.floor(v.days/7)
 return {stake:unit*100,weekly,rich:v.full*unit+dividends,wet:v.short*unit+dividends}
}
export const dueDate=(w,seconds)=>{
 const d=calendar({...w,time:w.time+seconds})
 return d.name+' '+d.day
}
export function statement(v,row){
 const t=terms(v,row.k),left=Math.max(0,v.days*lakeDay-row.age)
 const coupons=t.weekly*Math.floor(row.age/(lakeDay*7))
 const total=left?coupons:row.success?t.rich:t.wet
 return {left,due:total-t.weekly*row.weeks,next:t.weekly?Math.min(left,7*lakeDay-row.age%(7*lakeDay)):left,total}
}
