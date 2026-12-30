// Handing over the wheel never hands over somebody else's job.
export const duties={
 trim:['Trim sails','Adjust the sheets for an extra 8% at the right angle.'],
 left:['Port guns','Reload your left broadside 25% faster.'],
 right:['Starboard guns','Reload your right broadside 25% faster.'],
 bail:['Bail water','Pump out water from recent hits and put fires out faster.'],
 mend:['Repair','Finish repairs in half the time. Use a kit to start.'],
 watch:['Lookout','Sound ahead and on both bows. Mark the deepest way for the helm.'],
 deck:['Bow gun','Aim the forward gun and reload 25% faster.']
}
export const dutyOf=(s,id)=>Object.keys(s.stations||{}).find(k=>s.stations[k]===id)
