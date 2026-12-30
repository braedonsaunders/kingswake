import {field} from '../shared/grove.js'

// Multipliers for the photographed sprays, in treeNames order. The blue in
// the needles is easily lost in the yellow light coming through a bough.
export const summer=[
 [1.04,.92,1.46],[1.13,.99,1.26],[1.07,.94,1.28],[.82,.83,1.48],
 [1.01,.91,1.38],[1.18,.97,1.19],[1.12,.93,1.23],[.88,.85,1.39],
 [.99,.91,1.29],[1.09,.97,1.33],[1.09,.92,1.21],[.94,.88,1.27],
 [1.05,.92,1.32],[1.36,.87,1.08],[1.06,.95,1.26],[1.03,.94,1.22]
]
// One slow change across a slope. The quicker one belongs to the individual
// stem and travels with its angle, even on the small islands in the skyline.
export function treeTone(n){
 const shade=field(n.x*.011+9,n.z*.013)
 return n.stand==='burn'&&n.form===13?.22+.1*shade:.78+.36*shade
}
export const treeDye=/* glsl */`
 const vec3 summer[16]=vec3[16](${summer.map(c=>'vec3('+c.join(',')+')').join(',')});
 vec3 treeDye(float form,float angle){
  return summer[int(form)]*(1.+vec3(.21,.12,-.1)*sin(angle*4.));
 }
 // Two slots in the photographs were taken in autumn.
 float greenForm(float form){return form==5.||form==6.?form-4.:form;}
`
