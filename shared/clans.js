// Who shares with whom. A person belongs to one clan at most. What its people
// put up, drive or lock away is open to all of them, wherever it stands and
// whether or not the one who made it is on the lake.
export const most=24
// p.kin holds the ids of everybody else in the clan. The server keeps it.
export const ours=(id,p)=>!!p&&(id===p.id||!!p.kin?.includes(id))
export const clanOf=(w,p)=>w?.clans?.find(c=>c.with.includes(p.id))
export const asksFor=(w,p)=>w?.clans?.filter(c=>c.asked.some(o=>o.id===p.id))||[]
export const nameOf=(w,id)=>w?.roll?.[id]||''
