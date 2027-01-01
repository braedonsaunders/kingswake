import {hulls} from './navy.js'

// On a common hull, the hired captain brings the watch. Named officers
// keep their own speaking parts regardless of where they are posted.
export function crewPeople(ship){
 const origin=hulls[ship?.hull]?.people
 return !origin||origin==='human'?ship?.officers?.captain?.people||origin:origin
}
