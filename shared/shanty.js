// Lake time runs in seconds. Everybody sees the same departure, even
// when they reconnect partway through it.
export const raidSeconds=54
export const mornings=['shanty.line','shanty.canoe','shanty.watch']
export const atShanty=p=>mornings.some(id=>p.jobs?.open?.[id])
export const fishingMark={x:-36402,z:7955}

// The fishers' winter lane follows the same soundings as the guide.
export const cutWay=[
 [-36509.34,8011.9],[-36402,7955],[-36352,7904],[-36256,7904],
 [-35560,7916],[-35492,7832],[-35516,7392],[-35576,7304],
 [-35864,6664],[-36300,6200],[-36384,6132],[-36432,6084],
 [-36504,5964],[-36512,5788],[-36596,5700],[-36668,5664],
 [-36676,5576],[-36768,5520],[-36744,5288],[-36512,5104],
 [-35940,4916],[-35876,4850],[-35860,4868],[-35824,4866],
 [-35764,4853],[-35700,4853],[-35676,4866],[-35544,4861],
 [-35525,4869],[-35510,4878.7],[-35499,4884.65],[-35483,4892.35],
 [-35475,4896],[-35454,4908],
 [-35406,4918]
]

export const atHome=w=>w?.shanty?.phase==='before'||w?.shanty?.phase==='raid'&&w.time-w.shanty.at<28
