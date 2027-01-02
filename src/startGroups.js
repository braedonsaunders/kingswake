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
