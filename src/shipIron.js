import {skin} from './surfaces.js'

let plate
export function wrought(palette){
 if(!plate){
  plate=skin(palette.brass.clone(),'iron',{unit:1.1,bump:1.35,own:.38,tone:[.82,.8,.78],rough:.84})
  plate.name='Ship · wrought iron'
 }
 palette.iron=plate
}
