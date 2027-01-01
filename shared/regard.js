export function band(n){
 return n< -60?'Hunted':n< -20?'Distrusted':n<20?'Unknown':n<60?'Welcome':'Kin'
}
