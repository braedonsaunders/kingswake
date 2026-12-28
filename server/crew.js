// Who there is on this lake. A character belongs to the lake and is kept with it,
// under the name of whoever it is.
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
// Somebody we know, as the lake knows them. Whoever has not been here is new.
export function enlist(people,{key,name}){
 if(own(people,key))return {name:people[key].name,fresh:false}
 if(Object.keys(people).length>=200)throw Error('This server is full. No more characters can be made.')
 return {name,fresh:true}
}
