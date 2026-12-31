// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
 'west>oak':{packet:[40,10],call:[50,20],trader:[50,60]},
 'oak>veil':{packet:[10,30],call:[20,30],barge:[210,30]},
 'veil>thorn':{packet:[30,10],call:[30,20],trader:[30,20]},
 'west>thorn':{packet:[40,10],call:[50,20],barge:[50,20],trader:[50,20]},
 'west>elm':{packet:[30,0],call:[30,10],trader:[40,0]},
 'cairn>west':{packet:[40,30],call:[40,30],barge:[40,40],trader:[40,40]},
 'cairn>lamp':{packet:[30,40],call:[30,40],trader:[40,40]},
 'lamp>saint':{packet:[10,0],call:[10,0],barge:[10,0],trader:[10,0]},
 'saint>salt':{packet:[10,40],call:[0,40],trader:[10,40]},
 'salt>drift':{packet:[30,20],call:[30,20],barge:[40,30],trader:[40,30]},
 'drift>elm':{packet:[0,390],call:[10,390],trader:[10,390]},
 'drift>kiln':{packet:[20,10],call:[20,10],barge:[30,10],trader:[30,10]},
 'kiln>tarn':{packet:[40,10],call:[40,20],trader:[50,10]},
 'tarn>pine':{packet:[40,0],call:[50,20],barge:[50,0],trader:[40,0]},
 'pine>bell':{packet:[0,10],call:[10,10],trader:[10,10]},
 'bell>crown':{packet:[20,0],call:[20,0],barge:[20,0],trader:[20,0]},
 'crown>white':{packet:[10,30],call:[10,30],trader:[10,30]},
 'white>ash':{packet:[10,10],call:[10,10],trader:[10,10]},
 'ash>rook':{packet:[0,30],call:[10,30],trader:[0,40]},
 'rook>white':{packet:[0,10],call:[10,10],trader:[0,20]},
 'salt>ash':{packet:[0,40],call:[10,40],trader:[0,40]},
 'ash>kiln':{packet:[40,40],call:[40,40],barge:[60,40],trader:[60,40]},
 'white>tarn':{packet:[0,20],call:[10,20],trader:[0,20]},
 'elm>lamp':{packet:[40,40],call:[30,40],barge:[40,40],trader:[40,40]},
 'drift>ash':{packet:[30,40],call:[30,40],trader:[30,40]},
 'crown>pine':{call:[0,20]},
 'west>drift':{packet:[30,0],call:[20,10],trader:[30,10]},
 'saint>drift':{packet:[0,10],call:[0,10],barge:[10,10],trader:[10,10]},
 'deux>thorn':{packet:[0,10]}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-3199968,-2200368,-901360,2699656,1800408])
