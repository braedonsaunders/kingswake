// Captains keep their names and their crews. A second watch inherits
// the post and the weapon, with a new name on the warrant.
export const heavy={
 hammer:{kind:'mauler',as:'brute',weapon:'maul',scale:1.28,width:1.19,hp:196,title:'Warhammer',answer:'Dodge the overhead blow. Strike while the maul is down.'},
 axe:{kind:'vanguard',as:'brute',weapon:'boardingaxe',scale:1.15,width:1.14,hp:184,title:'Battle axe',answer:'Get behind the shield or break the guard with a heavy blow.'},
 marksman:{kind:'musketeer',as:'raider',scale:1.1,width:1.03,hp:168,title:'Flintlock musket',answer:'Move across the line of fire. Close in during the reload.'},
 blade:{kind:'captain',as:'raider',weapon:'steel',scale:1.18,width:1.07,hp:180,title:'Refitted cutlass',answer:'Step away from the second cut. Counter after the lunge.'}
}
const positions={
 gate:'hammer',keep:'blade',mine:'hammer',mill:'blade',post:'axe',crag:'marksman',quarry:'marksman',
 boulder:'axe',driftwood:'blade',trestle:'hammer',flint:'marksman',wolfden:'axe',
 mouth:'axe',depot:'hammer',wreck:'marksman'
}
export function armCaptain(e,role){
 const h=heavy[role]
 Object.assign(e,{danger:role,size:h.scale,width:h.width,helm:true,plate:16,kind:h.kind,hp:h.hp,full:h.hp})
 if(role==='marksman')e.gun='musket'
}
export const captainRole=c=>positions[c.kind]
// The warrant and the body use the main weapon, even if the captain
// drew a knife or fired a sidearm just before falling.
export function signature(kind,role){
 return heavy[role]?.weapon||({mauler:'maul',musketeer:'musket',archer:'bow',corsair:'pistol',captain:'steel',vanguard:'steel'})[heavy[role]?.kind||kind]||'sword'
}
export const captainWeapon=c=>signature(c.members[0],captainRole(c))
// A hit on the rivets spends force on the fastening. A flank or a
// headshot bypasses the breastplate even while it is intact.
export function damageAgainst(e,n,front,head,now,kind,gun){
 if(!e.danger)return n
 if(head){
  if(e.helm){e.helm=false;return 0}
  return Math.max(Math.ceil(e.full*.55),Math.ceil(n*1.25))
 }
 if(front<.12)return Math.ceil(n*1.25)
 const open=e.open>now,hard=kind==='break'||kind==='heavy'||kind==='smash'
 if(e.plate>0){
  e.plate=Math.max(0,e.plate-(hard||gun==='rifle'?3:open||gun?2:1))
  if(!e.plate)e.open=now+.85
  if(!open||gun)return 0
 }
 if(open)return Math.ceil(n*.42)
 if(e.danger==='axe'&&!e.wind)return Math.ceil(n*.18)
 return Math.ceil(n*(gun?.55:.27))
}

export const nightWatch=[
 {id:'waylayer-rook',name:'Silas Nash',role:'axe',x:23247.8,z:-13959.8,dx:8,dz:.4},
 {id:'waylayer-tarn',name:'Ruth Gall',role:'marksman',x:12262.5,z:5464,dx:-12,dz:0}
]
