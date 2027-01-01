// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
 'cairn>oak':{packet:[100,0],call:[-1,0],trader:[100,0]},
 'oak>veil':{call:[0,10]},
 'veil>thorn':{call:[10,0]},
 'west>bell':{barge:[0,20]},
 'west>cairn':{packet:[0,90],call:[0,-1],trader:[0,90]},
 'bell>cairn':{packet:[0,90],call:[0,-1],barge:[10,90]},
 'cairn>thorn':{packet:[100,40],call:[-1,40],barge:[100,40]},
 'elm>lamp':{call:[10,0]},
 'lamp>thorn':{barge:[40,0]},
 'saint>salt':{packet:[0,40],trader:[0,40]},
 'salt>ash':{trader:[0,40]},
 'elm>kiln':{barge:[40,0],trader:[40,0]},
 'salt>kiln':{call:[10,0],trader:[10,0]},
 'ash>kiln':{trader:[0,10]},
 'kiln>tarn':{packet:[50,0],call:[50,0],trader:[60,10]},
 'tarn>pine':{barge:[40,20],trader:[40,20]},
 'white>ash':{trader:[0,30]},
 'ash>rook':{packet:[40,0],call:[40,0],trader:[40,0]},
 'rook>white':{trader:[30,0]},
 'white>tarn':{trader:[0,10]}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-3199968,-2300992,2699656,1800408,-3800400])
