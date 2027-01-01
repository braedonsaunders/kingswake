// What people are called, by people. A given name for a man or a woman and the
// name that comes after it. Those of the north shore who still speak French
// keep their own.
const both=(words,last)=>{const list=words.split(' ');return {m:list,f:list,last:last.split(' ')}}
export const names={
 human:{m:'Bram Corin Davy Edmund Garrick Hob Jory Kester Lowen Merrick Ned Osmund Perrin Rafe Simon Tobin Wat Wilmot'.split(' '),
  f:'Alys Bettany Cecily Dilly Edda Gwen Hild Isolde Joan Kerra Lettice Maud Nessa Petra Rosamund Sib Tamsin Winifred'.split(' '),
  last:'Barley Cooper Dunnock Eeler Fenn Garth Heron Kettle Larch Mallow Netter Oakes Plover Reed Salter Tarrow Weir Yarrow'.split(' ')},
 // Elves are named for whatever was in flower, and take their time over the rest.
 elf:{m:'Alder Aspen Birk Cedar Corrin Elder Hale Hollin Larkin Lorn Oren Rush Sorrel Tarn Teasel Thorne Yewan Wilding'.split(' '),
  f:'Bryony Celandine Clover Elowen Fern Hazel Ilse Junia Laurel Maris Myrtle Neve Saffron Senna Tansy Vesper Willow Yarra'.split(' '),
  last:'Ashlane Avenel Corrow Dellane Evermay Farrowen Ilvane Lanthe Merrow Orrin Pellowe Quillan Sael Silvane Tarrant Umberlee Varrow Wenlow'.split(' ')},
 dwarf:{m:'Bardo Borin Brock Dagn Durrick Eskil Garn Gorrin Haldor Ivar Korb Magn Norrin Odd Rurik Sten Torvin Ulf'.split(' '),
  f:'Astrid Berra Dagna Disa Embla Frida Gerda Gudrun Helga Ingrid Kari Magda Nanna Ragna Signe Sunna Tora Yrsa'.split(' '),
  last:'Anvil Basalt Bellows Chisel Cinder Copper Deepwell Flint Gritstone Hobnail Ironside Lodestone Mattock Pickett Quartz Slagg Tongs Underhill'.split(' ')},
 // An orc earns the second name, usually by accident.
 orc:both('Agra Bruk Dorga Dura Ghor Grask Hurga Karg Krusha Lurz Mogra Narg Orsha Rukka Shurg Tharga Ulgan Varka',
  'Blackkettle Brokenoar Coldhands Fishbreaker Fourfingers Halfear Icewalker Longtusk Mudlark Nineteeth Oathkeeper Quickfoot Redhand Saltback Sharktooth Stormdrum Threebears Widejaw'),
 vesk:both('Assek Eshka Hissa Issel Kessra Lissk Nessik Ossa Rissek Sesska Shael Sithra Skeesh Ssarn Tessik Ussha Vessra Zissa',
  'of~the~Reeds Blackwater Coldblood Fogwalker Longmarsh Mudborn Nightwade Oldshell Quietfoot Rushcutter Sedgemother Shellback Slowriver Softstep Stillpool Undertow Waterlily Wetstone'),
 gral:both('Brul Dhuum Glaum Gorl Grull Hroom Krull Lurm Moruk Ogroo Oorl Rhumm Skruul Thoom Ugrul Uruul Wurlm Yroom',
  'Anchorjaw Barnacle Belowdeep Coldkeel Deepsounder Drownedbell Grindice Hookmouth Icebelly Keelbiter Lampless Longdark Netripper Rimeback Sinker Slackwater Undershelf Wreckhome'),
 krell:both('Aerie Aquila Chirrik Karrak Keeya Kirrin Kreel Krissa Peregri Rikka Scree Skarra Skree Skyrri Talonne Tirrik Whirra Yrrik',
  'Cliffborn Cloudcut Downdraft Farsight Galewing Highperch Hoverhawk Longglide Nightstoop Quillfeather Redtail Ridgeborn Shrillcall Skyfall Slipwind Stormcrest Thermal Windhook'),
 french:{m:'Alphonse Antoine Armand Clovis Edmond Félix Gédéon Hector Jules Léon Lucien Octave Philibert Rémi Théo Ubald Wilfrid Zéphirin'.split(' '),
  f:'Adèle Albina Aurore Blanche Célina Delphine Élise Éva Henriette Jeanne Léonie Lucie Marie Odile Rose Thérèse Yvonne Zélie'.split(' '),
  last:'Beaulieu Caron Dagenais Dubois Fortin Gagnon Girard Labelle Larocque Lavoie Leduc Martel Mercier Ouellet Pilon Poirier Proulx Sabourin'.split(' ')}
}
for(const k in names)names[k].last=names[k].last.map(n=>n.replaceAll('~',' '))
