// The plaque in the middle of every square, and what somebody wrote under it.
// `again` is for whoever is still standing there.
export const squares={
 west:{verb:'Read the plaque',lines:['The Founder’s Button. Paid for the first boat ever sold in Still Water. Raised by public subscription.','On the back, in small letters: Subscription, one button.']},
 oak:{verb:'Read the plaque',lines:['The Sylhaven Acorn. Solid bronze. Planted in the first spring of the town.','Underneath, a different hand has kept a careful record. It says: Nothing yet.']},
 veil:{verb:'Read the plaque',lines:['The Reeds of Reed-Hold. They do not grow, they do not bend, and they have never once needed cutting.','Scratched below, with a nail: Easiest day’s work in the whole marsh.']},
 thorn:{verb:'Read the plaque',lines:['This gun was last fired at a heron. The heron was unhurt, and stayed for supper.','Scratched below, in orc: We ate the supper. We did not eat the heron. Write that down.']},
 cairn:{verb:'Read the plaque',lines:['The Honest Scales. One pike, and its weight in gold. Come back when they agree.','Every dwarf in Hammer Point has checked them. Every dwarf says it is the pike.']},
 elm:{verb:'Read the plaque',lines:['From the top of this mast, the watch first set eyes on the town of Narrow Port.','It was directly underneath.']},
 lamp:{verb:'Read the plaque',lines:['One lamp for every boat that found its way in through the fog. There is a new one most autumns.','There is always one more hook than there are lamps. It is yours, when you want it.']},
 saint:{verb:'Read the plaque',lines:['On this spot, Orra the ferrywoman struck the ground with an oar, and water came out.','It was a lake. But she was the first to write it down.']},
 salt:{verb:'Read the plaque',lines:['This dial is exactly right at noon, and has never been sorry about the rest.','In a fog, it says whatever you like.']},
 kiln:{verb:'Read the plaque',lines:['One pot from every potter in Ash Isle. The first one each of them made that did not break.','The gap is being kept for Gerrold. He is very close.']},
 rook:{verb:'Read the plaque',lines:['The Rook. It may go as far as it likes, in a straight line.','It has not, so far, seen the need.']},
 white:{verb:'Read the plaque',lines:['The first stair of Drowned Reach. Eleven steps, going up. The Gral came out of the lake on it.','Below the waterline somebody has carved a twelfth, going down. It is worn much deeper than the rest.']},
 crown:{verb:'Read the plaque',lines:['The Founder of High-Anchor. By public subscription. The rest of him is being cleaned.','The date for the rest of him has been painted over four times.']},
 bell:{verb:'Read the plaque',lines:['The Great Bell of Lothalen. It was rung once, on a Sunday. Some of the windows have still not settled.','Knock on it if you must. Gently. No. Gentler than that.'],sound:[null,'bell-town']},
 pine:{verb:'Count the rings',lines:['White pine. Four hundred and six rings. It fell by itself. Nobody in Valnairia would have dared.','The brass pins are birthdays. Some of those elves still come by to look at theirs.']},
 tarn:{verb:'Read the plaque',lines:['Old Bartholomew. Winner of the Silt-Fang Regatta, seven years running.','He was never in a hurry. He simply did not stop for lunch.']},
 powder:{verb:'Read the plaque',lines:['The last nail pulled from New Row after the fire. Cast here in bronze, twenty times its size.','A note tied to it says, <i>We have found another.</i>']},
 drift:{verb:'Read the plaque',lines:['Nobody built this. It came in on a west wind, one morning in April, standing up.','Four peoples live in Lungehold, and each of them has left it a present. None of them will say why.']},
 ash:{verb:'Have a go at the sword',lines:['It moves! No. That was you.','The plaque says: Whoever draws this sword from this anvil has broken it, and will be asked to pay for it.'],sound:['metal','metal']}
}
export const squareOf=id=>squares[id]
