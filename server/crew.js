// Who there is on this lake. A character belongs to the lake and is kept with it.
// Whoever gets in may take up any of them, from whatever computer they are at.
export const cleanName=s=>(typeof s==='string'?s:'').normalize('NFKC').replace(/[^\p{L}\d _-]/gu,'').replace(/\s+/g,' ').replace(/^[\s_-]+/,'').slice(0,20).replace(/[\s_-]+$/,'')
export const keyOf=name=>name.toLowerCase()
const own=(people,name)=>Object.hasOwn(people,keyOf(name))
export function freeName(people,name='Wayfarer'){
 if(!own(people,name))return name
 for(let i=2;;i++){const q=name.slice(0,16)+' '+i;if(!own(people,q))return q}
}
// Everybody under their own name, whatever they were filed under before.
export function byName(people){
 const all={};for(const p of Object.values(people)){const name=freeName(all,cleanName(p.name)||'Wayfarer');p.name=name;all[keyOf(name)]=p}
 return all
}
export const roll=world=>Object.values(world.people).map(p=>({name:p.name,on:world.active.has(p.id),at:p.left?.at||0})).sort((a,b)=>b.on-a.on||b.at-a.at)
// Who somebody is who says this, or why they cannot be.
export function enlist(people,said,fresh){
 const name=cleanName(said)
 if(!fresh){if(!name||!own(people,name))throw Error('There is nobody of that name on this lake yet.');return people[keyOf(name)].name}
 if(name&&own(people,name))throw Error('There is already somebody called '+people[keyOf(name)].name+' on this lake. Choose them from the list, or take another name.')
 if(Object.keys(people).length>=200)throw Error('This lake has all the people it can hold.')
 return name||freeName(people)
}
