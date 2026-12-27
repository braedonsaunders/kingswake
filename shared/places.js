import {places,placeAt,placeById} from './gazetteer.js'
export {places,placeAt,placeById}
// Knowing the lake is its own reward, but a pilot who can name the water
// under them earns a little more than that.
export const ranks=[
 {n:5,title:'Newcomer',gold:4,marks:6},
 {n:15,title:'Paddler',gold:8,marks:12},
 {n:30,title:'Local',gold:15,marks:20},
 {n:50,title:'River Pilot',gold:25,marks:35},
 {n:80,title:'Old Hand',gold:40,marks:60},
 {n:110,title:'Lakekeeper',gold:70,marks:90},
 {n:places.length,title:'The Whole Water',gold:150,marks:200}
]
export const rankFor=n=>ranks.filter(r=>r.n<=n).at(-1)
export const nextRank=n=>ranks.find(r=>r.n>n)
