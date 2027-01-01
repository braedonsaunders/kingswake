// High-Anchor. Local marks on the existing foot map. The five watches
// cover the gate, the two shores, the traders and the upper approach.
// Each leg is one errand. Face out over the water at the ends of a beat.
export const watches=[
 [[-1,19,0],[1,1,0],[2,-20,0],[-2,-4,Math.PI]],
 [[-13,3,Math.PI],[-28,3,Math.PI],[-53,5,Math.PI],[-33,3,0]],
 [[18,3,Math.PI],[32,3,Math.PI],[54,5,Math.PI],[52,32,1.86],[53,5,0],[34,3,0]],
 [[-3,-28,0],[-2.25,-46,1.57],[-1,-62,0],[2,-48,-1.57],[3,-31,Math.PI]],
 // Turn on the landing before going across the apron. The diagonal
 // from the steps cuts through the petitioners and their table.
 [[2,-70,Math.PI],[2,-91,Math.PI],[-6,-94.5,Math.PI],[-28.5,-94.5,Math.PI],[-6,-94.5,0],[2,-91,0],[2,-73,Math.PI]]
]

// The route nearest the water is for wheels. Only hand loads go up
// the steps. Each trip starts and ends at the same door or landing.
// [trade, cargo, collection X/Z, delivery X/Z]
export const deliveries=[
 ['docker','sack',-16,3,-9,-34],['deckhand','pail',2,8,11,-49],
 ['sailor','crate',-2,17,-11,-43],['docker','sack',15,3,10,-56],
 ['smith','log',-2,26,-6,-53],['deckhand','crate',1,12,11,-38],
 ['sailor','sack',-16,3,-5,-89],['docker','barrow',-27,4,-8,4],
 ['sailor','barrow',29,4,9,4],['smith','log',49,4,19,4],
 ['deckhand','pail',-37,-24,-30,-56],['docker','sack',37,-37,30,-60],
 ['sailor','crate',-50,4,-26,4],['deckhand','sack',20,4,57,5],
 // The light that walks the quay while the nets and carts are put away.
 ['sailor',null,-28,4,28,4]
]

// Early and late work by the two inns, then the tally at the slipway.
// [trade, job, tool, X/Z, facing, first hour, last hour]
export const shifts=[
 ['goodwife','sweep','broom',-30.8,-30.75,-.31,-35,825],
 ['maid','chat','handbasket',-29.95,-44.7,2.99,390,1160],
 ['elder','hear',null,-30.15,-43.4,-.15,405,1170],
 ['merchant','tally','books',37.5,-36.78,-1.93,115,1080],
 ['deckhand','hear',null,38.72,-36.32,1.21,290,1030],
 ['maid','sweep','broom',30.8,-50.25,.17,776,1440],
 ['clerk','tally','books',71.74,-1.73,-2.22,60,1420],
 ['clerk','tally','books',-10.1,-48.4,-Math.PI/2,12,1470,'weigh'],
 ['docker','mend',null,-10.16,-39,-Math.PI/2,40,1280,'weigh'],
 ['deckhand','mend',null,10.27,-41,Math.PI/2,20,1485,'sail'],
 ['sailor','heave',null,-9.99,-16.59,Math.PI/2,-10,1290,'winch'],
 ['smith','hammer','hammer',9.79,-11.53,-Math.PI/2,170,1350,'chain'],
 ['sailor','ahoy',null,50.85,33.84,2.08,20,1335],
 ['rover','read','books',-30.32,-91.59,-1.93,123,1290],
 ['deckhand','chat',null,-29.06,-91.13,1.22,375,935]
]
