// A berth belongs to a particular hull, even when the owner changes ships.
// Empty berths cost nothing and leave the ship's old figures untouched.
export const berths={
 captain:'Captain',gunner:'Gunner',quartermaster:'Quartermaster',
 boarding:'Boarding master',bosun:'Bosun',mage:'Healer'
}
export const roles=Object.keys(berths)
export const signals=['Follow','Attack','Defend','Hold','Board','Retreat']
export const companyLimit=4
export function muster(ship){
 const crew=ship.officers??={}
 for(const role of roles)crew[role]??=null
 return crew
}
export const officer=(name,people,origin)=>({name,people,origin,xp:0,level:1})
export const rank=(ship,role)=>ship?.officers?.[role]?.level||0
export const nextRank=level=>5*level*(level+1)
export function learn(ship,role,n){
 const o=ship.officers?.[role]
 if(!o||o.level>=10||!(n>0))return
 o.xp=Math.min(nextRank(9),o.xp+n)
 while(o.level<10&&o.xp>=nextRank(o.level))o.level++
}
