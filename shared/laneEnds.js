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
// Safe offset from the centre line for each kind of traffic.
export const widths={
 'cairn>oak':{packet:15,trader:15},
 'oak>veil':{packet:15,barge:17,trader:15},
 'veil>thorn':{packet:15,trader:15},
 'thorn>bell':{packet:15,barge:12},
 'bell>drift':{packet:15,trader:15},
 'thorn>drift':{packet:10,barge:12,trader:10},
 'drift>west':{packet:15,trader:15},
 'west>bell':{packet:15,barge:17,trader:15},
 'west>cairn':{packet:15,trader:15},
 'bell>cairn':{packet:15,barge:12},
 'bell>oak':{packet:15,trader:10},
 'cairn>thorn':{packet:15,barge:12},
 'oak>thorn':{packet:15},
 'thorn>elm':{packet:15,barge:12,trader:15},
 'elm>lamp':{packet:10,trader:10},
 'lamp>thorn':{packet:10,barge:12,trader:10},
 'lamp>saint':{packet:15,trader:15},
 'saint>salt':{packet:15,barge:22,trader:20},
 'salt>ash':{packet:15,trader:30},
 'elm>kiln':{packet:15,barge:22,trader:25},
 'salt>kiln':{packet:15,trader:20},
 'ash>kiln':{packet:15,barge:17,trader:20},
 'kiln>tarn':{packet:15,trader:30},
 'tarn>pine':{packet:15,barge:22,trader:20},
 'crown>pine':{packet:15,trader:10},
 'crown>white':{packet:15,barge:12,trader:15},
 'white>ash':{packet:15,trader:30},
 'ash>rook':{packet:15,barge:17,trader:15},
 'rook>white':{packet:15,trader:30},
 'white>tarn':{packet:15,barge:42,trader:30},
 'elm>powder':{packet:15,trader:15},
 'powder>thorn':{packet:10,barge:12,trader:10}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-3199968,-2300992,2699656,1800408,-3800400])
