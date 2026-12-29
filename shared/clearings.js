// UTM offsets and tent headings in radians. See tools/marches.mjs.
export const clearings={
 "west": [-22081,-585,-0.4698],
 "oak": [-26756,867,-1.1541],
 "veil": [-28776,698,1.7805],
 "thorn": [-28262,3206,0.2762],
 "cairn": [-19238,-2956,-3.093],
 "elm": [-15056,1477,-1.6785],
 "lamp": [-16200,-7903,1.5389],
 "saint": [-8170,-12336,1.7241],
 "salt": [-2298,-9156,0.6537],
 "kiln": [5121,2856,-2.8987],
 "rook": [11995,-12806,0.5477],
 "white": [25251,-3226,-1.7713],
 "crown": [33167,-8653,-0.2397],
 "bell": [41337,1203,-0.354],
 "pine": [28308,9343,2.8629],
 "tarn": [16675,4246,2.3956],
 "drift": [-5935,1859,2.9577],
 "ash": [6708,-7922,1.2016]
}

// Extra clearings include the distance to the edge of the trees.
export const dens={}
Object.assign(clearings,dens)
