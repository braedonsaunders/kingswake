// Captains keep their names and their crews. A second watch inherits
// the post and the weapon, with a new name on the warrant.
export const heavy={
 hammer:{kind:'mauler',as:'brute',weapon:'maul',scale:1.23,hp:174,title:'Maul',answer:'Dodge the overhead blow. Strike while the maul is down.'},
 axe:{kind:'vanguard',as:'captain',weapon:'boardingaxe',scale:1.16,hp:158,title:'Shield axe',answer:'Get behind the shield or break the guard with a heavy blow.'},
 marksman:{kind:'musketeer',as:'guard',scale:1.1,hp:112,title:'Sharpshooter',answer:'Move across the line of fire. Close in during the reload.'},
 blade:{kind:'captain',as:'lord',weapon:'claymore',scale:1.18,hp:160,title:'Long sword',answer:'Step away from the second cut. Counter after the lunge.'}
}
const positions={gate:'hammer',keep:'blade',mine:'hammer',mill:'blade',post:'axe',crag:'marksman',quarry:'marksman'}
export function armCaptain(e,role){
 const h=heavy[role]
 Object.assign(e,{danger:role,size:h.scale,kind:h.kind,hp:h.hp,full:h.hp})
 if(role==='marksman')e.gun='musket'
}
export const captainRole=c=>positions[c.kind]
export function damageAgainst(e,n,front,head,now){
 if(!e.danger)return n
 if(head)return Math.max(Math.ceil(n*1.55),112)
 if(e.open>now||front<.05)return Math.ceil(n*1.65)
 if(e.danger==='axe'&&front>.44&&!e.wind)return Math.ceil(n*.31)
 return n
}

export const nightWatch=[
 {id:'waylayer-rook',name:'Silas Nash',role:'axe',x:23247.8,z:-13959.8,dx:8,dz:.4},
 {id:'waylayer-tarn',name:'Ruth Gall',role:'marksman',x:12262.5,z:5464,dx:-12,dz:0}
]
