// The price that was actually paid includes piles, fitted panels and upgrades.
export const buildingReturn=b=>Object.fromEntries(Object.entries(b.paid||{}).filter(([,n])=>n>0).map(([k,n])=>[k,b.done?Math.ceil(n*.7):n]))

// A held button authorises exactly one target and revision. Moving on to
// another panel, finishing a blueprint or changing view requires a new press.
export function removePress(){
 let active=null,since=0
 return (item,down,time)=>{
  if(!down){active=null;return 0}
  const id=item&&[item.id,item.rev,item.slot,item.done,item.first].join('/')
  if(active===null){active=id||false;since=time}
  if(!active||active!==id){active=false;return 0}
  const progress=item.done?Math.max(0,(time-since)/.72):1
  if(progress<1)return progress
  active=false
  return 1
 }
}
