// A keeper has an individual opening and return, then a choice of
// readings for each transaction and each stage of a robbery.
export const counters={},lodgings={}
function market(keepers,terms){
 const rows=terms.trim().split('\n').map(t=>t.split('|'))
 if(rows.length!==9)throw Error('Expected nine counter states')
 for(const [i,line] of keepers.trim().split('\n').entries()){
  const [name,...text]=line.split('|')
  counters[name]=text.length===12?text:[...text,...rows.map((r,j)=>r[(i+j)%r.length])]
  if(counters[name].length!==12)throw Error(name)
 }
}
function inn(id,lines){
 const keys=['dry-1','dry-2','dry-3','bar-guest','bar-calm','bar-more']
 lodgings[id]=Object.fromEntries(lines.split('|').map((s,i)=>[keys[i],'“'+s+'”']))
}

market(`
Jules Picard|Au pouce près. / True to the inch.|Neuf heures, je ferme. / I close at nine.|Encore une carte ? / Room for one more chart?|La garde te cherche. / The watch wants you.|Tout juste. / Exact change.|À toi. / Yours to the last inch.|Je prends. / I'll take it.|Marché conclu. / Fair reckoning.|Il en manque. / Count again. You're short.|Baisse ça ! / Point that down!|Tout est là ! / Every penny!|Lâche ça ! / Drop it or I fire!
Hugh Dale|Hold a corner. Pull as hard as you like.|One last cut before nine.|I've kept your measure. More or less.
Louis Bray|Best goods in the third bin. That'll save you two bends.|Counting down to nine.|Still looking for the fourth bin?
Edwin Locke|Take the glass. See if you can find the join.|Nine o'clock sharp. I set the clock.|Back with a sharper eye?
Alice Birch|Three shelves. Cheap at the bottom. Kneel here.|Nine. Enough time to argue once.|I'd know that appraising squint anywhere.
May Rowan|Feel the balance on the new lot.|Nine and the shutters come down.|Bren! Did it last like I said?
Fred Leigh|Find a fault and we'll discuss price.|Nine soon. Last chance to complain.|Ah, a regular trial of my patience!
Bran Foil|Mind the velvet. Cost me more than the case.|Locking the case at nine.|You again! Want a better lens?
Alma Pike|A bad rope's dear at any price. Try a pull.|I'll splice till nine.|How's the wear at your end?
Ada Clay|Sight along the top. Steady both elbows.|Last orders before nine.|Have you corrected for the kick?
Elsie Booth|There's a bit of tull in my prices. Try me.|Door sticks at nine. I see to it.|Come to pare me down again?
Penny Hill|Smell that. Six weeks in the pit for that finish.|One last skin before nine.|Back? Brought your own measure?
Vera Sound|My charts allow a margin for notes. You'll need it.|Closing at nine by my reckoning.|How far out was I?
Guy Ross|Give the handle a shake. No play in that.|Nine sharp. My wife's got the key.|You knew enough to come back.
Cora Ash|Ask me about the bore. Nobody ever does.|Till nine. No test shots inside.|Bren! Got those sights set yet?
George Reed|Weight first. Then ask what it cost me in eyesight.|The scales come in at nine.|Here, your favourite eyeglass.
Amos Hill|Two hands wide at the narrowest. Check for yourself.|Rolls go away at nine.|I've still got the chalk from last time.`,`
Watch came counting noses. Yours in particular.|There's a price on you. Mind the watch.|Two warrants would be less trouble than that face of yours.
Dar. All paid up.|Good choice. Now I've got to replace it.|Square to the penny.|Paid in full. Mind the finish.
Yours. Take both ends.|There. Put your mark on it.|You took the best of the lot, curse you.
Worth the money. I'll buy.|All right. Mine at that figure.|I'll take it. Come help me shift things.
A fair trade, bren.|I'll buy. Good work on that.|That's mine. Here's the balance.|Paid. Now start me a new column.
Reckon again. You're short.|There's a gap between that and the price.|Count the other pocket too.
Steady! Mind my hands!|Point that down and we'll talk!|Easy! This bench is thin!
Every last coin, I swear!|That's the lot, count it!|There! Till and takings!
Drop that or I fire!|One more inch and I'll shoot!|Down with it! My aim's good!`)
inn('lamp',`You were there. Draw me a plan on the back of this bill.|That's the last scrap worth telling. Even weighing generous.|Nothing doing. I've had time to level every table in the house.|Keep your money. Best bed and supper against what you've done for us. We're still short.|Whole house in order. Even my knees.|Any other business while the book's open?`)
inn('drift',`À ton tour. Your turn. Start from the first wrong turn and count slow.|That empties the barrel. Have to let it fill up again.|Quiet. I can count the bubbles in my beer.|Garde ça. Keep it. After your help, the best room and supper's a small start.|All well here. I checked twice.|One more question? I've got one ear free.`)
