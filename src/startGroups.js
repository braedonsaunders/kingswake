// Keep related starts together, including new cards using the older group names.
const sections=['The beginning','Story','Orders','Spells','Beasts','Boss ships','Winter','Towns and trade','Animals','The watch']
const names={'Great beasts':'Beasts','Winter on the lake':'Winter','Treasure maps':'Story',
 'Clan quarrels':'The watch',Fleet:'Towns and trade',Builder:'Towns and trade','Top of the ladder':'Spells'}
export function startGroups(cards){
 const groups=new Map(sections.map(name=>[name,[]]))
 for(const card of cards){
  const title=Object.hasOwn(names,card.group)?names[card.group]:card.group
  const group=groups.get(title)||groups.get('Towns and trade')
  group.push(card)
 }
 return [...groups].filter(([,list])=>list.length)
}

// These describe play at a destination. The Games page itself is a menu,
// where the very same keys stand for different buttons (e.g. J closes it).
export function padStart(line){
 return line
  .replace('Press B, then click','Press D-pad down, then RT')
  .replace('Press O on the Ironclad','Hold Y and choose Workshop on the Ironclad')
  .replace('Press K to fish here','Hold Y and choose Fish at the ice hole')
  .replace('Press K','Hold Y, choose Fish')
  .replace('Backslash calls the dog','Hold Y and choose Call dog')
  .replace('Minus calls it back','Hold Y and choose Call horse')
  .replace('E at the plank','X at the plank')
  .replace('press E at the wheel','tap X at the wheel')
  .replace('Raise sail with W','Push LS forward to raise sail')
  .replace('Press W to','Push LS forward to')
  .replace('Hold Backslash, point the mouse','Hold the right stick down, point the left stick')
  .replace('Press Space to anchor','Tap A to anchor')
  .replace('Press U to land','Hold Y and choose Land')
  .replace('Press U to lift off','Hold Y and choose Lift')
  .replace('Press E to leave the wheel','Hold Y and choose Leave helm')
  .replace('Press G for the Town book','Hold Y and choose Town book')
  .replace('Press E to ride','Tap X to ride')
  .replace('or B to build','or D-pad down to build')
  .replace('Use Z for smoke','Hold Y and choose Stern for smoke')
  .replace('Press Esc','Press Menu')
  .replace('Press Tab for Orders','Hold Y, choose Orders')
  .replace('Press 3 for grape shot. Hold right mouse to aim at the crew.','Hold LT to aim. Use D-pad right to pick Grape. Fire with RT.')
  .replace('Press F to pay','Tap X to pay')
  .replace('Press F to hail','Tap X to hail')
  .replace('Press F at anchor','At anchor, tap X')
  .replace('Press J for the Lake Book','Use D-pad left for the Lake Book')
  .replace('Both press J','Both use D-pad left')
  .replace('Dive with X','Keep B held to dive')
  .replace('Hold V until you crouch','Hold B until you crouch')
  .replace('Press /','Hold RB').replace('press /','hold RB')
  .replace(' with / or hold RB',' by holding RB')
  .replace('Hold R to choose','Hold LB to choose')
  .replace('Hold R or LB','Hold LB')
  .replace('Scroll or tap RB','Tap RB')
  .replace('Choose your focus, release','Tap X for focus, tilt LS, release LB')
}
// What a new visitor sees first: the real beginnings, then one good taste of each kind.
const tastes=['bonfire','powder','brig','six-stars','millwright','ship-warden','ice','further','stalls','airship']
export function frontPage(cards){
 const byId=new Map(cards.map(c=>[c.id,c])),first=['spring','july','january'].map(id=>byId.get(id)).filter(Boolean)
 const picks=tastes.map(id=>byId.get(id)).filter(Boolean)
 return {first,picks,rest:cards.length-first.length-picks.length}
}
