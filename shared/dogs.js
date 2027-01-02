import {crowns} from './purse.js'

// One dog to a town. Nobody remembers getting them. They keep no hours and hold
// no office, and in every one of these places they are the best known citizen.
export const dogs={
 west:{name:'Biscuit',coat:'#b07a3c',white:'#f2e6d0',chest:.9,socks:.55,face:.8,tip:1,size:1,collar:'#9a2f26',
  first:'Biscuit has decided about you. It took no time at all.',tale:'He belongs to nobody, and considers that a promotion.'},
 oak:{name:'Splinter',coat:'#6a4327',chest:.3,socks:.15,face:.2,tip:.4,size:.86,collar:'#3f6b4a',
  first:'Splinter leans on your leg with his whole weight, which is not much.',tale:'He carries one stick at a time. It is always the wrong one.'},
 veil:{name:'Drizzle',coat:'#7d8488',points:'#4b5257',saddle:1,chest:1,socks:.8,face:1,tip:1,ears:'up',size:1.04,collar:'#2d5876',
  first:'You feel a wet nose in your hand before you see who it belongs to.',tale:'In a fog, people follow her home. She does not always go home.'},
 thorn:{name:'Sergeant',coat:'#8a5228',points:'#171413',saddle:1,chest:.1,socks:0,face:0,tip:0,ears:'up',size:1.12,collar:'#26282c',
  first:'Sergeant inspects your boots, and finds them acceptable.',tale:'He has been on guard since he was a puppy. Nobody has told him that he may stop.'},
 cairn:{name:'Tuppence',coat:'#efe6d6',white:'#f6f0e4',patch:0,points:'#7a4a28',saddle:.75,chest:1,socks:1,face:1,tip:1,size:.62,collar:'#80592a',
  first:'Tuppence puts one paw on your foot, so that you cannot leave.',tale:'They weigh her every spring, on the big scale, in front of everybody. She adores it.'},
 elm:{name:'Lookout',coat:'#c9a46a',chest:.5,socks:.3,face:.3,tip:.6,ears:'up',size:.95,collar:'#4d6b3a',
  first:'Lookout saw you coming from the top of the tower. He has been wagging ever since.',tale:'He barks at sails. He has never once been wrong about a sail.'},
 lamp:{name:'Wick',coat:'#17161a',white:'#fff6df',chest:.15,socks:0,face:0,tip:1,size:.92,collar:'#c98a2c',
  first:'All you can see is the white end of a tail, going from side to side.',tale:'Black all over but for the tip of his tail. At night it looks as if somebody has left one lit.'},
 saint:{name:'Vesper',coat:'#5d5a57',points:'#8c8884',saddle:.6,chest:.7,socks:.4,face:1,tip:.6,size:1.02,collar:'#5a3a5e',
  first:'Vesper is very old, and gets up anyway.',tale:'She goes to every service and sleeps through all of them. People find it restful.'},
 salt:{name:'Brine',coat:'#e9e2d4',points:'#cfc2a8',saddle:.5,chest:.3,socks:.2,face:.3,tip:.4,size:1.06,collar:'#2f6b7a',
  first:'Brine licks your hand. He licks it again. He is thinking about it.',tale:'He was brown when he came here. Nobody will say how it happened.'},
 kiln:{name:'Cinder',coat:'#8e3f22',points:'#5b2414',saddle:.7,chest:.5,socks:.2,face:.5,tip:.8,size:.98,collar:'#d9c08a',
  first:'Cinder is as warm as a loaf. She has been asleep against the kiln.',tale:'There is a clay one by the big doors as well. Visitors have been known to pet that one, and to go home happy.'},
 rook:{name:'Chancellor',coat:'#151416',white:'#efe9df',chest:1,socks:.7,face:1,tip:1,patch:.12,size:1.34,collar:'#7a1f2b',
  first:'Chancellor sits down. Several people step round him, and one of them bows.',tale:'He once slept across the door of the treasury for nine days. They called it prudent, and put it in the minutes.'},
 white:{name:'Landing',coat:'#d8c19a',chest:.7,socks:.5,face:.6,tip:.9,size:.9,collar:'#7d8f9c',
  first:'Landing has come down four hundred steps to say hello. He would like you to know that.',tale:'He lives halfway up. Everybody in Drowned Reach has stopped to pet him and pretended that it was not to get their breath.'},
 crown:{name:'Pie',coat:'#f0e8da',white:'#2a2320',patch:.42,chest:0,socks:0,face:0,tip:0,size:.94,collar:'#b5532c',
  first:'Pie looks at your pockets, and then at you, and then at your pockets.',tale:'Named for what he stole. It was cooling. He was only a puppy, and it was a very large pie.'},
 bell:{name:'Clapper',coat:'#3a2a20',points:'#17120f',saddle:.8,chest:.9,socks:.6,face:.9,tip:1,size:1.08,collar:'#c79a45',
  first:'Clapper barks, once. It carries for miles.',tale:'When the fog bell was cracked, he did it for eleven nights. They gave him a tag with a ship on it.'},
 pine:{name:'Burdock',coat:'#4d4a34',points:'#2c2a20',saddle:.8,chest:.3,socks:.2,face:.3,tip:.3,size:1.0,collar:'#3f6b4a',
  first:'Burdock is about one third dog. The rest came off the trail.',tale:'They brush him every Sunday, and plant whatever comes out.'},
 tarn:{name:'Gravy',coat:'#3b2417',chest:.2,socks:.1,face:.1,tip:.2,size:1.1,collar:'#8c9a5b',
  first:'Gravy shakes himself. Now you match.',tale:'He has been in the water today. He has been in the water every day.'},
 drift:{name:'Flotsam',coat:'#8a8f93',white:'#f1ece2',patch:.3,points:'#34373b',saddle:.7,chest:1,socks:.7,face:1,tip:1,size:.96,collar:'#d06a3a',
  first:'Flotsam brings you something wet. You are not told what it is.',tale:'She came in on a hatch cover, one spring, sitting up very straight. So did most people here, she seems to feel.'},
 powder:{name:'Hobnail',coat:'#522e20',points:'#b47741',white:'#eee7d5',chest:.7,socks:1,face:.4,tip:1,ears:'up',size:1.13,collar:'#397675',
  first:'Hobnail noses your boots. He leans against your shin until you lift a foot for him.',tale:'The only Hobnail allowed past the red line. He wears four white socks to prove it.'},
 ash:{name:'Dune',coat:'#cdb083',points:'#a88455',saddle:.5,chest:.5,socks:.3,face:.4,tip:.7,ears:'up',size:.88,collar:'#6b4a8a',
  first:'Dune stops digging for long enough to be petted, and then goes back to it.',tale:'He is looking for something out on the spit. He has been at it for six years, and he is very close.'}
}
export const dogOf=id=>dogs[id]&&{id,seed:[...id].reduce((s,c)=>s*31+c.charCodeAt(0)|0,7)%97/9.7,...dogs[id]}
export const allDogs=Object.keys(dogs)
// What a dog gives somebody it has met on three different days.
export const gifts={stick:'It is a very good stick.',crown:'It is '+crowns(1)+', and it is extremely wet.',bun:'It is a bun. Somebody will be looking for it.',button:'It is a gold button. Somebody at the market gives you '+crowns(3)+' for it, and asks no questions.'}
