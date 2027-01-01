// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
 'oak>veil':{call:[0,10]},
 'veil>thorn':{call:[10,0]},
 'west>bell':{barge:[0,20]},
 'elm>lamp':{call:[10,10]},
 'lamp>thorn':{call:[20,0]},
 'saint>salt':{barge:[0,30],trader:[0,30]},
 'salt>ash':{trader:[0,40]},
 'elm>kiln':{barge:[20,0],trader:[40,0]},
 'salt>kiln':{call:[10,0],trader:[10,0]},
 'ash>kiln':{trader:[0,10]},
 'kiln>tarn':{trader:[20,10]},
 'tarn>pine':{call:[10,0],barge:[10,20],trader:[10,20]},
 'white>ash':{trader:[0,30]},
 'rook>white':{trader:[30,0]},
 'white>tarn':{trader:[0,10]}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-3199968,-2300992,2699656,1800408,-3800400])
