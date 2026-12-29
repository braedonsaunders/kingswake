// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
 'west>oak':{packet:[40,0],call:[40,0],trader:[50,60]},
 'oak>veil':{barge:[210,10]},
 'veil>thorn':{trader:[0,20]},
 'west>thorn':{packet:[40,0],call:[40,0],barge:[40,20],trader:[40,20]},
 'cairn>west':{barge:[40,0],trader:[40,0]},
 'saint>salt':{packet:[0,40],trader:[0,40]},
 'kiln>tarn':{packet:[40,0],trader:[40,10]},
 'tarn>pine':{barge:[50,0],trader:[40,0]},
 'rook>white':{trader:[0,10]},
 'salt>ash':{trader:[0,40]},
 'ash>kiln':{barge:[60,30],trader:[60,40]},
 'white>tarn':{trader:[0,10]},
 'west>drift':{call:[10,0]}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-3199968,-901360])
