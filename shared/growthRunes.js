// Spellcraft and enchanting: carving, setting and shaping.
const gift=(id,name,text)=>({id,name,text})
export const perks={
 spellcraft:[
  gift('runeChisel','Sparing chisel','Carving a rune takes one measure less of ink, never less than one.'),
  gift('runeSalvage','Lift the mark','Cutting over a rune brings the old one back to your pouch.'),
  [gift('runeAnswer','Answering signs','When a mark on your weapon takes hold you get 3 Will back.'),
   gift('runeRested','Rested signs','Catching hem and turned shaft are ready again a quarter sooner.')],
  gift('shapeEase','Practised shapes','Shaped and woven spells cost a tenth less Will.'),
  gift('runeWeave','Weaving','Two spells you know can be woven into one at a rune table.'),
  [gift('runeDeep','Deep cut','On a counter, the marks on your weapon work one strength higher.'),
   gift('runeDouble','Double knot','Your ward knot softens the first two blows, not only the first.')],
  gift('runeTwin','Twin cut','Carving a rune of the first strength gives you two from one bill.'),
  gift('runeLiving','Living marks','Burning, frost and outlines left by your marks last half as long again.')
 ]
}
