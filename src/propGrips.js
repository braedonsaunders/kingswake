import * as T from 'three'
import {violin} from './errands.js'
const {PI}=Math
// How a thing is held: by what (a hand or the chest), at which point of it, and
// which way it then lies. A figure faces -z, and an arm that hangs down is -y.
const R=0
export const L=1
const CHEST=2
export const HEAD=3
const palms=[[0,-.085,0],[0,-.085,0],[0,0,0],[0,0,0]]
// Boarding weapons run along -Z, unlike the farm tools. Their wedge
// is above the haft on the rack and below it on the downward cut.
export const weaponRoll={boardingaxe:PI}
// A fist with the thumb up. Reach from the palm, height of the
// handle and turn around the vessel. The opposite hand mirrors that turn.
export const upright={jug:[.1,.15,PI],pitcher:[.095,.15,PI],mug:[.07,.065,PI],tankard:[.1,.085,PI],goblet:[.026,.08,0],beaker:[.026,.08,0],hammer:[.022,.07,PI/2],ledger:[.112,.13,PI/2],slate:[.148,.02,0]}
export const grips={
 // A fiddler on the road takes the neck, with the varnish clear of the coat.
 carriedFiddle:{of:'fiddle',hold:[0,.245,0],turn:[0,PI/2,0],hung:1},
 skillet:{of:'pan',hold:[0,.02,-.17],turn:[0,PI,0],hung:1},
 plane:{on:L,hold:[-.072,.12,0],turn:[0,PI/2,0],hung:1},
 ladle:{on:L,of:'spoon',hold:[0,.01,-.11],turn:[-.94,PI,0],s:1.6,hung:1},
 bowl:{hold:[0,.067,.117],hung:1},
 accordion:{on:CHEST,at:[0,.088,-.31]},
 netting:{on:CHEST,at:[0,.11,-.34]},
 pipe:{},
 pitcher:{of:'tankard',hold:[0,.08,0],at:[0,0,-.06],turn:[-1.4,-PI/2,0]},
 mallet:{on:L,hold:[0,.08,0],turn:[-1.2,0,0],also:'caulker'},
 caulker:{on:R,hold:[0,.1,0],turn:[-PI/2,0,0]},
 // The cutting edge, saw tip and strings all lie on the +Z side of
 // these scans. Turn the face without reversing the length of the haft.
 axe:{hold:[0,.4,-.06],turn:[-2.3,PI,0],s:1.15},
 pick:{hold:[0,.45,0],turn:[-2.3,PI/2,0]},
 hammer:{hold:[0,.07,0],turn:[-1.75,-PI/2,0],s:1.1},
 spade:{hold:[0,.745,0],turn:[-.95,0,0],s:1.12},
 broom:{hold:[0,1.27,0],turn:[-1.12,0,0]},
 saw:{hold:[0,.086,-.251],turn:[-PI/2,PI,0]},
 pan:{hold:[0,.02,-.17],turn:[-PI/2,PI,0]},
 pitchfork:{hold:[0,.83,0],turn:[-.54,0,0]},
 hoe:{hold:[0,1.06,0],turn:[-1.12,0,0]},
 scythe:{hold:[.04,.96,-.073],turn:[-1.1,0,0]},
 rod:{hold:[0,.22,0],turn:[-2.1,0,0]},
 bucket:{hold:[0,.53,0],s:.82,hung:1},
 // The arch is 13 mm behind the lamp centre. Run its crown across
 // the curled fingers, with the near and far legs outside the fist.
 lantern:{hold:[.003,.526,-.013],turn:[0,PI/2,0],s:.9,hung:1},
 handbasket:{hold:[0,.41,0],turn:[0,PI/2,0],hung:1},
 seed:{of:'handbasket',on:L,hold:[0,.41,0],hung:1},
 lamppole:{on:L,hold:[0,1.06,0],hung:1,also:'polelamp'},
 polelamp:{on:L,of:'lantern',at:[0,1.27,0],s:.36,hung:1},
 tankard:{hold:[0,.08,0],at:[0,0,-.06],turn:[-1.4,-PI/2,0]},
 books:{of:'ledger',hold:[0,.072,.104],turn:[-2.77,PI/2,0]},
 trout:{hold:[-.24,0,0],turn:[0,0,-PI/2],s:1.2},
 crate:{on:CHEST,hold:[0,.23,0],at:[0,.02,-.4],turn:[0,PI/2,0],s:.6},
 basket:{on:CHEST,hold:[0,.06,0],at:[0,-.02,-.38],s:1.35},
 fishbasket:{on:CHEST,hold:[0,.1,0],at:[0,-.02,-.4],s:.72},
 hay:{on:CHEST,hold:[0,.28,0],at:[0,.06,-.42],s:.72},
 grain:{on:CHEST,hold:[0,.33,0],at:[0,.06,-.33],s:.72},
 bolts:{on:CHEST,hold:[0,.14,0],at:[0,.02,-.36]},
 stone1:{on:CHEST,hold:[0,.07,0],at:[0,0,-.36],turn:[0,PI/2,0],s:1.35},
 sack:{of:'swag',on:CHEST,at:[.215,.29,.03],turn:[.06,-.06,-.1],s:.86},
 log:{on:CHEST,hold:[0,0,.1],at:[.21,.44,0]},
 plank:{on:CHEST,hold:[0,0,.1],at:[.2,.41,0]},
 fiddle:{on:CHEST,frame:violin,also:'fiddlebow'},
 fiddlebow:{on:R},
 lute:{on:CHEST,hold:[0,.19,.124],at:[.09,.014,-.292],turn:[0,PI,-1.05],s:.95},
 // Level the two shafts of the scanned barrow. The tyre rests at y=0,
 // the grips are centred at (+/- .315, .893, -.29) in the walk cycle.
 wheelbarrow:{ground:1,at:[.069,.135,-.88],turn:[2.88315,-.60976,3.00795]},
 barrel:{ground:1,at:[0,0,-.75]}
}
const euler=new T.Euler(),quat=new T.Quaternion(),spot=new T.Vector3(),grow=new T.Vector3()
const lay=new T.Matrix4(),shift=new T.Matrix4()
export function grasped(name){
 const g=grips[name];if(g.fit)return lay.copy(g.fit)
 if(g.frame)return lay.makeBasis(g.frame.x,g.frame.y,g.frame.z).setPosition(g.frame.o)
 const [x,y,z]=g.ground||g.hung?[0,0,0]:palms[g.on||0],[u,v,w]=g.at||[0,0,0]
 return lay.compose(spot.set(x+u,y+v,z+w),quat.setFromEuler(euler.set(...(g.turn||[0,0,0]),'XYZ')),grow.setScalar(g.s||1)).multiply(shift.makeTranslation(...(g.hold||[0,0,0]).map(v=>-v)))
}
