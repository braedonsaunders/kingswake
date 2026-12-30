// A town keeps the rubbing, the route and the reply. Somebody else
// can take up the next leg if the first captain goes home.
export const passages=[
 {at:'boat',title:'Under the seat',action:'Take a rubbing of the brass plate',hint:'Look under the stern seat of the little boat.'},
 {at:'quay',title:'Passenger No. 7',action:'Match the rubbing to the ferry book',hint:'Try the old ferry book at the head of the pier.'},
 {at:'school',title:'One letter each way',action:'Pin the rubbing beside the school bell',hint:'Find the little school west of the lake. The ferryman is in the first form.'},
 {at:'hives',title:'The last lesson',action:'Unwrap the packet under the bench',hint:'Anselme’s cousin keeps the Ottawa post under the bench at the Tuned Hives.'},
 {at:'boat',title:'A letter from Ottawa',action:'Fit the brass plate the other way up',hint:'Take the letter back to the boat. Bring the rubbing.'},
 {at:'fire',title:'The fare',action:'Read Claire’s letter by the fire',hint:'Bring the letter to the town fire.'}
]
export const ends=[
 {action:'Give lessons in the boat',text:'They put a slate across the thwarts. The oldest pupil is the first one down to the water.'},
 {action:'Keep the crossing free',text:'The plate is up. No fare, either way. By supper a small dog has made six crossings.'}
]
export const letter='I paid the steamer to leave her at your landing. I had supposed they would tie her up. Put her to work. If the pupil is grown, let him sit in the bow.'
export const lesson=[
 'Somebody has written the name of the town. It goes right over the edge of the slate.',
 'A letter went out on the morning boat. For once the person who wrote it knew every word.',
 'They got as far as Q tonight. Somebody had brought a piece of string for the tail.'
]
export const ferry=[
 'The first passenger brought the oars back, and a pie.',
 'Somebody has put a cushion in the bow. The dog went straight to it.',
 'They have taken down the timetable. The boat goes when somebody waves.'
]
export const chapter=r=>r&&passages[r.step]
export const destination=r=>r?.[chapter(r)?.at]
export const nearReeds=(r,q)=>{const t=destination(r);return !!(t&&q&&(t!==r.quay||!q.swim)&&Math.hypot(t.x-q.x,t.z-q.z)<(t.reach||4.5))}
