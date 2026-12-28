// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
 'west>oak':{trader:[0,70]},
 'oak>veil':{barge:[200,20]},
 'west>elm':{trader:[60,0]},
 'cairn>lamp':{trader:[0,40]},
 'lamp>saint':{barge:[10,0],trader:[20,0]},
 'saint>salt':{packet:[0,40],call:[0,40],trader:[0,70]},
 'salt>drift':{barge:[30,0],trader:[30,0]},
 'kiln>tarn':{packet:[40,0],call:[40,0],trader:[50,10]},
 'tarn>pine':{packet:[40,0],call:[40,0],barge:[90,30],trader:[90,30]},
 'pine>bell':{trader:[30,40]},
 'crown>white':{trader:[20,40]},
 'ash>rook':{trader:[0,30]},
 'rook>white':{trader:[0,10]},
 'salt>ash':{trader:[0,40]},
 'ash>kiln':{packet:[40,0],call:[40,0],barge:[60,0],trader:[60,0]},
 'white>tarn':{trader:[0,10]},
 'elm>lamp':{barge:[90,40],trader:[90,40]},
 'drift>ash':{trader:[0,40]},
 'crown>pine':{barge:[0,60],trader:[0,50]},
 'west>drift':{trader:[50,20]}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set([-2399968,-3199968,2699656,4300300,2701032,2801032,-699900])
