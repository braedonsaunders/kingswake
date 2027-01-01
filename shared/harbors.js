import {powderPort} from './settle/powder.js'
import {passages} from './passages.js'
// Where the harbour towns of the lake stand: the landing, and the water in front of it.
export const ports=[
 {"id":"west","name":"Still Water","kind":"haven","people":["human"],"x":-34568.47,"z":4643.01,"yaw":0.365,"landX":-34540.19,"landZ":4749.31},
 {"id":"oak","name":"Sylhaven","kind":"wood","people":["elf"],"x":-28074.77,"z":2910.45,"yaw":-4.13,"landX":-28046.32,"landZ":2804.19},
 {"id":"veil","name":"Reed-Hold","kind":"marsh","people":["vesk"],"x":-28601.55,"z":560.54,"yaw":1.29308,"landX":-28626.34,"landZ":666.14},
 {"id":"thorn","name":"Tusk Water","kind":"fort","people":["orc"],"x":-28188.07,"z":3466.72,"yaw":2.86508,"landX":-28218.1,"landZ":3360.9},
 {"id":"cairn","name":"Hammer Point","kind":"market","people":["dwarf"],"x":-30440.18,"z":3912.22,"yaw":-3.015,"landX":-30440,"landZ":3802.22},
 {"id":"elm","name":"Narrow Port","kind":"fort","people":["human","dwarf","elf","orc","vesk","gral","krell"],"x":-13493.32,"z":728.38,"yaw":0.355,"landX":-13438.67,"landZ":823.84},
 {"id":"lamp","name":"Stone Keel","kind":"glass","people":["dwarf"],"x":-20469,"z":-8147.78,"yaw":-1.0625,"landX":-20469,"landZ":-8037.78},
 {"id":"saint","name":"Sturgeon’s Gate","kind":"abbey","people":["human","elf","dwarf","orc","vesk","gral","krell"],"x":-6643.36,"z":-12530.65,"yaw":-1.31,"landX":-6537.08,"landZ":-12502.29},
 {"id":"salt","name":"Crown Shore","kind":"market","people":["human"],"x":-2111.97,"z":-8985.29,"yaw":2.07515,"landX":-2207.7,"landZ":-9038.13},
 {"id":"kiln","name":"Ash Isle","kind":"forge","people":["orc"],"x":555.58,"z":1744.69,"yaw":-1.4575,"landX":610.23,"landZ":1840.15},
 {"id":"rook","name":"Pine-Reach","kind":"fort","people":["human"],"x":7461.48,"z":4380.95,"yaw":-0.365,"landX":7433.2,"landZ":4487.25},
 {"id":"white","name":"Drowned Reach","kind":"abbey","people":["gral"],"x":25005.28,"z":-3242.41,"yaw":-1.67874,"landX":25112.88,"landZ":-3254.07},
 {"id":"crown","name":"High-Anchor","kind":"capital","people":["dwarf","human","elf","orc","vesk","gral","krell"],"x":33102.95,"z":-8389.78,"yaw":-2.90438,"landX":33128.8,"landZ":-8496.7},
 {"id":"bell","name":"Lothalen","kind":"glass","people":["elf"],"x":-30694.24,"z":2678.51,"yaw":1.81,"landX":-30800.52,"landZ":2706.87},
 {"id":"pine","name":"Valnairia","kind":"wood","people":["elf"],"x":28745.42,"z":12663.3,"yaw":1.415,"landX":28667.29,"landZ":12740.72},
 {"id":"tarn","name":"Silt-Fang","kind":"marsh","people":["vesk"],"x":16831.96,"z":4076.14,"yaw":0.74592,"landX":16757.31,"landZ":4156.93},
 {"id":"drift","name":"Lungehold","kind":"fort","people":["orc","human","elf","dwarf"],"x":-34159.73,"z":-2993.54,"yaw":-3.4325,"landX":-34104.92,"landZ":-3088.92},
 {"id":"ash","name":"Ashen Spit","kind":"forge","people":["human"],"x":5324,"z":2610.87,"yaw":-0.375,"landX":5324,"landZ":2720.87},
 powderPort
]

export const shores=Object.fromEntries(ports.map(p=>[p.id,p]))
export const ids=Object.keys(shores)
export const isPort=id=>typeof id==='string'&&Object.hasOwn(shores,id)
export const distanceKm=(a,b)=>a===b?0:passages[a]?.[b]??passages[b]?.[a]??directKm(a,b)
const directKm=(a,b)=>Math.hypot(shores[a].x-shores[b].x,shores[a].z-shores[b].z)/1000
