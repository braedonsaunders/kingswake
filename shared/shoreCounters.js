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
Jules Picard|Au pouce près. / True to the inch.|Neuf heures, je ferme. / I close at nine.|Encore une carte ? / Room for one more chart?|La garde te cherche. / The watch wants you.|Tout juste. / Exact change.|À toi. / Yours to the last inch.|Je prends. / I'll take it.|Marché conclu. / Fair reckoning.|Il en manque. / Count again. You're short.|Baisse ça ! / Point that down!|Tout est là ! / Every shaving!|Lâche ça ! / Drop it or I fire!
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
Dar. All paid up.|Good choice. Now I've got to replace it.|Square to the last shaving.|Paid in full. Mind the finish.
Yours. Take both ends.|There. Put your mark on it.|You took the best of the lot, curse you.
Worth the money. I'll buy.|All right. Mine at that figure.|I'll take it. Come help me shift things.
A fair trade, bren.|I'll buy. Good work on that.|That's mine. Here's the balance.|Paid. Now start me a new column.
Reckon again. You're short.|There's a gap between that and the price.|Count the other pocket too.
Steady! Mind my hands!|Point that down and we'll talk!|Easy! This bench is thin!
Every last coin, I swear!|That's the lot, count it!|There! Till and takings!
Drop that or I fire!|One more inch and I'll shoot!|Down with it! My aim's good!`)
inn('lamp',`You were there. Draw me a plan on the back of this bill.|That's the last scrap worth telling. Even weighing generous.|Nothing doing. I've had time to level every table in the house.|Keep your money. Best bed and supper against what you've done for us. We're still short.|Whole house in order. Even my knees.|Any other business while the book's open?`)
inn('drift',`À ton tour. Your turn. Start from the first wrong turn and count slow.|That empties the barrel. Have to let it fill up again.|Quiet. I can count the bubbles in my beer.|Garde ça. Keep it. After your help, the best room and supper's a small start.|All well here. I checked twice.|One more question? I've got one ear free.`)

market(`
Jeanne Bois|Touche ici. / Feel how soft it has become.|À neuf heures, je ferme. / I close at nine.|Je te reconnais. / I know that careful touch.|La garde te cherche. / The watch is asking for you.|Voilà. / It should last many seasons.|À toi. / Yours to wear smooth.|J'achète. / I'll buy that.|Entendu. / A fair exchange.|Il en manque. / A little more, please.|Doucement ! / Lower that!|C'est tout ! / Every crown!|Lâche ça ! / Drop it or I shoot!
Luce Roy|Approche. / Come smell the season.|Je ferme à neuf heures. / Nine, then I go home.|Te revoilà. / Ava, back so soon.|On te cherche. / The watch wants you.|Merci. / Paid, with my thanks.|Pour toi. / This is yours.|Je prends. / Let me buy it.|Ça me plaît. / I'm glad of the trade.|Encore un peu. / You're a little short.|Baisse ça ! / Point that away!|Tout est là ! / Take it all!|Par terre ! / Put it down or I'll fire!
Irène Pilon|Respire. / Take a slow breath.|Jusqu'à neuf heures. / I stay until nine.|Ça va mieux ? / Feeling better today?|Attention. / The watch has your name.|Voilà. / Paid in full.|Avec soin. / Take good care of it.|Je le prends. / I'll take that.|D'accord. / The bargain stands.|Pas assez. / You need a little more.|Du calme ! / Lower the weapon!|Tiens ! / That's all I have!|Lâche ça ! / I'll shoot if you don't!
Émile Proulx|Regarde le fil. / Follow the grain.|À neuf heures, je ferme. / The door shuts at nine.|Je me souviens. / I remember your grip.|La garde est là. / They're after you.|Tout payé. / All settled.|C'est à toi. / Yours now, with my blessing.|Ça me va. / I'll buy it.|Marché conclu. / A trade well made.|Il en manque. / You're short of the price.|Baisse ça ! / Weapon down!|C'est tout ! / There's nothing left!|Lâche ça ! / Drop it before I fire!
Kit Hawthorn|Let the chart uncurl in its own time.|I put the coast away at nine.|Which shore this time?
Yew Thimble|Warm it in your palm first.|At nine I cover the hides.|I know your hand, even gloved.
Leth Moss|Come see what light does inside a stone.|Nine soon. Take one last look.|You have the same light in your eyes.
Leah Pike|Ava. Everything here was chosen slowly.|My key turns at nine.|I kept wondering what you chose in the end.
Hugo Watt|I have quite forgotten which shelf. Let us look together.|Just until nine, sai.|Now I remember where it was!
Ezra Green|You're welcome to take your time here.|A few moments left before nine.|Ava again. Still considering?
Flora Lee|I set the loveliest things where the sun finds them.|I close at nine. The light goes first.|I was hoping you would visit again.
Gus Doyle|A hinge, well made, will see a house through many families.|The bolts go across at nine.|Still swinging freely?
Walter Fox|I can tell a good barrel by the note it gives.|I lock up at nine. Look while you can.|I remember how you held it.
Finn Nash|Here. Feel where the old tree bent.|I'll be here till nine.|Come try the balance again.
Agnes Snow|Take time over the fit against your shoulder.|I put these under lock at nine.|Have you found your range yet?
Jane Hartley|The oldest stock has acquired a few admirers.|Last look before nine.|There is a little of the old lot left.
Leo Bird|Lay it over your arm. Let it fall naturally.|We have until nine to choose.|The same shade again?
Mabel Sharp|I have a blue I waited years to find.|Nine soon. The colours are going already.|You remember the blue?
Bert Ray|Close your eyes and tell me which is silk.|I fold the last piece at nine.|Ah, the discerning fingers.
Alfred Day|Take a moment. I like watching a choice being made.|I shall be leaving at nine.|You knew just where to come.
Olive Mills|Ava. I can tell you where each thing began.|Until nine, if you please.|You left before I could tell you the rest.
Mina Stone|Rest it lightly in the hollow of your shoulder.|At nine these go back in the case.|That shoulder has come down a little.
Alan Reed|There are several lifetimes on these shelves.|Just a little time before nine.|I know that thoughtful pause.
Ellen Parks|Hold it up. The weave is best seen against the sky.|At nine I put my needles by.|Ava. I recall your colours.`,`
The watch came asking. I hope it ends gently.|You are wanted. Go carefully.|I told the watch only what I knew.
Paid. I hope you keep it a long time.|A lovely choice. It's yours.|All settled, with my thanks.|Yours, sai. Look after it.
There. May it serve you faithfully.|I shall remember who took that one home.|You chose well. Take it.
I can find a home for that. I'll buy.|I remember these. Yes, I'll take it.|Let me buy it before I change my mind.
Agreed. Here's your share of the bargain.|A little piece of your journey stays with me.|Thank you. I shall keep it well.|There. Paid with pleasure.
We are a few crowns apart yet.|I'm afraid that falls short.|A little more to meet the price, please.
Please turn that away!|Wait, give me time to open the till!|Lower it. I understand.
That's my last crown!|Here, all I've taken!|It's all there. Spare me.
Put it down or I must fire!|I will shoot. Lower it now!|Drop the weapon before I fire!`)
inn('bell',`You have been there. Describe the sound for me, if you will.|That is the last story I can tell without breaking a confidence.|I have heard little lately beyond the bells.|We remember what you did. Let us give you supper and the best room in the house.|A quiet house, everyone well. I cherish such evenings.|Is there more you would like to hear?`)
inn('cairn',`Tell me how it looks now. I knew it when the roads were young.|That's as far as my memory will carry us tonight.|No fresh tales. Perhaps tomorrow's arrivals will bring one.|You were good to us. Please take the best room and have supper at my expense.|All well here. I can hear my guests turning pages upstairs.|Shall we go on a little longer?`)
inn('pine',`You saw it yourself. Let me listen to you for a change.|The rest belongs to those who lived it, I think.|Very little has reached us. The wind has done most of the talking.|For all your help, sai, the best bed and supper are yours with my thanks.|The house is at peace. Even the boards are quiet.|What else is on your mind?`)
inn('oak',`You know that place now. Tell me what has grown there.|There, that's the last leaf on that branch.|No news of consequence. A good time to sleep.|You helped us when it mattered. You must let me offer you the best room and supper.|All is well under this roof, down to the smallest guest.|Anything else before I tend the fire?`)

market(`
Martha Weeks|Put your wrist here. Be still.|I stay until nine. There is time to sit.|Your heart is slower today.
Tom Nail|Hold both ends. Feel where the rope gives.|At nine I take the lines in.|I remember the pull of your hands.
Beth Rush|I have cloth that makes no sound.|I fold the last length at nine.|You liked the soft one.
Mary Page|You can hold anything here.|At nine I must go down.|I knew you on the step.
Fred West|There is warmth inside the loaf still.|The oven rests at nine.|You followed the smell back.
Stella Jay|Come close. I speak low.|We have until nine.|You heard me last time.
John Boyd|Let the weight rest in your hand.|I leave when nine sounds.|You have come back to feel it again.
Owen Dean|There is a place for your cheek here.|At nine I close the case.|I remember which shoulder.
Uruk Deep|I know what a boat needs below the water.|At nine I go into the dun.|You have brought the sound of your boat.
Will Marsh|This will press hard against you when it fires.|I lock the door at nine.|I remember your hands on the wood.`,`
The watch has spoken your name.|I heard them ask for you. Be careful.|The guard wants you. Go in peace.
I have the price. Take it gently.|That is yours now.|Paid. I am glad it goes to you.|It rests with you now.
Take it. It will last.|You have chosen well. It is yours.|There. I let it go.
I will take it into my keeping.|Yes. I will pay you for that.|I want that one. I will buy.
I have it. Here are your crowns.|I accept. The weight is right.|We have traded well.|It is mine now. Thank you.
There is less here than I need.|I need a few more crowns.|The price is more than you have.
Please lower it. I feel the point.|Wait. I will open my hands.|Put it down. I hear you.
All of it. Please go.|My hands are empty now.|There is no more. Take this.
Drop it. I will fire.|I will shoot if you hold that up.|Lower it now or I shoot.`)
inn('white',`You have been there. Speak slowly. I want to hear it as it was.|I have no more of the story. We can sit a little.|No new voices have brought me news.|We remember what you did. The best bed is yours. Sit and eat with us. Keep your crowns.|All the breathing in this house is easy tonight.|Is there another thing you need to ask?`)

market(`
Grace Beck|I sell necessities. You decide how necessary.|I close at nine. A short bargain, please.|We know one another's terms.
Issa Sedge|Give me the truth about the pain first.|Until nine. A wound takes precedence.|I remember what ails you.
Sses Pike|Taste one. The second has a price.|I sell until nine. The flies stay longer.|You remember the taste.
Pearl Howe|The best stock stays under cover. Ask.|Nine draws near. Name a price.|I expect a sharper offer this time.
Rose Webb|Try the weight. I keep the powder here.|At nine I lock this case.|I know how steady that hand is.
Maud Kerr|What you need is near. Tell me how near.|Nine soon. Save the long story.|Our last trade pleases me still.
Tom Hume|How much of you needs covering?|The last cut comes at nine.|The same width, a little longer?
Violet Bell|What does your boat lack? I keep a list.|I wind the last coil at nine.|I leave a space for you in my book.
Emma Lamb|The silk is soft. My price is firm.|Until nine. Touch only what you like.|The silk remembers those fingers.
Robert Brown|We discuss the price with the barrel down.|The bolt slides home at nine.|Back to settle on a bore?
Isaac Drew|Give me your list in order of need.|Nine is my limit. What is yours?|I know where your interest lies.
Rekka Wren|Run a finger along the shaft. Stop before the point.|At nine I gather up the sharp ends.|I know the length of your draw.
Noel Long|I offer shelter while we trade.|I keep the door open until nine.|You find the way without a guide now.`,`
The watch asks after you. I sell no answers yet.|You carry a warrant in your wake.|You are wanted. Kindly keep this brief.
Sava. Paid in full.|A pleasure to have your crowns. Yours now.|The price is met. Enjoy it.|There. Yours by agreement.
I release it to you.|Your choice is sound. Take it.|Our bargain stands. Yours now.
I take it at that price.|Yes. It stays with me.|I accept. Lay it here.
I buy. My thanks for your discretion.|My crowns for your goods. Agreed.|I find those terms pleasant. Done.|Here is your price. We are clear.
A little short. I can wait.|Your offer lacks a few crowns.|I require the rest before we agree.
A little space, please. I need to reach the till.|Lower it. I hear your terms.|Please keep the point away.
You have every crown. Leave me my life.|All of it. I swear.|Here. Even the last small coin.
Drop it. I shoot very well.|I fire unless you lower it now.|I advise you to drop it before I shoot.`)
inn('veil',`You know the way now. Trade me your account of the crossing.|That is all I can say at no cost to my guests.|No news rises to the surface today.|You serve us well. Sava. Our best bed and supper for you, at my expense.|A quiet house. The guests sleep safe.|What else do you wish to ask in private?`)
inn('elm',`À toi. Your story for mine. You know the place.|C'est tout. The rest is held in trust.|Quiet water. No news worth the risk of a whisper.|Garde tes pièces. You do us a service. The best room and supper are yours, free.|All is well. Even the last guest sleeps.|Autre chose ? Another question before we settle?`)
inn('tarn',`I offer a seat for your account of it. You know the ground.|The last knot comes loose. That is all I know.|Our nets come up empty of news.|I owe you for your help. Take the best room. Supper comes with it. No crowns, please.|Peace under this roof. I see to it.|Any other small matter between us?`)

market(`
Rose Carrier|Vite, montre-moi. / Quick, which bit hurts most?|Je ferme à neuf heures. / Nine. Still time to help.|Encore toi ! / Back on your feet!|La garde te cherche. / Watch! They know your face.|C'est payé. / All paid up, go easy.|Tiens. / Tek! Yours now.|Je prends ! / I'll take it first!|D'accord. / Done. Quick trade!|Pas assez. / Short! Try the other pocket.|Baisse ça ! / Down! Watch the point!|C'est tout ! / All of it, see?|Lâche ça ! / Drop it! I'll shoot!
Edwin Price|Top shelf! I'll get it. What colour?|Nine soon. Quick, choose a length.|Bet I still know your reach.
Nora Pine|Tek! Catch this end. See how the colour changes?|One last cut before nine. Hurry!|You came back for the bright one, didn't you?`,`
Watch is looking! They know which way you went.|You're wanted. Word came down fast.
Kir! Sold to you!|You got it! Just beat the rush.
Tek! It's yours.|Yours now. Show me how it looks!
I'll take it! Here, quick!|I want that one. I'll buy.
Deal! Beat my last offer too.|Bought! Now where do I put it?
Short! Count again from the top.|Wait, you're missing a few crowns.
Hey! Get that down!|Easy! Mind the point!
That's every crown! Check!|All yours! Leave me alone!
Drop it quick or I fire!|I can shoot faster! Put it down!`)
