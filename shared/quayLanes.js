// A yard is a solid workbench or shelter in district coordinates. Register
// its footprint before the market survey so carts and people go round it.
// Loads are assigned to existing hands whose trips stayed on the quay.
// Each run gives cargo, start and lateral offset in metres. Paired
// hands work a 48-second circuit so the two loads pass at a wide part
// of the climb. Leave the original shifts alone on already busy streets.
export const quayLanes={
 ash:{yard:[28.4,-28.8,3.2,2.4],loads:[['sack',18,0]]},
 west:{yard:[-22.7,-28.4,2.4,1.5],loads:[['timber',18,0]]},
 tarn:{yard:[25.39,-28.43,1.26,2.79],loads:[['fish',18,0],['basket',38,0],['rushes',21,0],['pail',53,0]]},
 kiln:{yard:[-25.25,-27.4,2.64,1.74],loads:[]},
 rook:{loads:[['crate',18,-0.36],['sack',39,0],['pail',54,0]]},
 thorn:{loads:[['log',18,0.36],['sack',31,0],['basket',64,-0.36]]},
 lamp:{yard:[27.65,-30.9,2.26,1.85],loads:[]},
 veil:{yard:[-22.86,-29.26,1.86,2.34],loads:[]},
 white:{yard:[-31.62,-30.2,2.78,1.74],loads:[['fish',18,-0.36],['pail',54,0.36],['crate',62,0],['sack',50,-0.36]]},
 cairn:{yard:[-26.26,-30.6,2.48,1.7],loads:[['crate',18,0],['sack',31,0],['pail',21,0]]},
}
