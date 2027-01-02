import {banks} from './banking.js'
import {defaultVoice} from './voiceBase.js'
import {trades,tradeIntro} from './trades.js'
// In order along the row: arms, provisions, medicines and clothes.
const roll={
 lake:[['Rekka Wren',37,'w','quiet'],['Mok Halyard',44,'m','dry'],['Vera Sound',42,'w','brisk'],
  ['Dot Crust',51,'w','kind'],['Yew Thimble',47,'w','particular'],['Issa Sedge',34,'w','wary'],
  ['Hurk Strap',42,'m','cheerful'],['Bran Foil',51,'m','dry'],['Finch Rook',37,'m','brisk'],
  ['Uruk Deep',44,'m','quiet'],['Leth Moss',52,'w','cheerful'],['Sses Pike',35,'w','dry'],['Tob Crackle',59,'m','kind'],
  ['Orra Gasket',43,'w','brisk'],['Tess Reedlip',38,'w','quiet'],['Rafe Crimp',65,'m','cheerful']],
 deux:[['Alice Leduc',39,'w','dry'],['Gilles Bisson',51,'m','kind'],['Rose Carrier',37,'w','quiet'],['Guy Martel',36,'m','brisk'],['Luc Brisson',52,'m','dry']],
 vieux:[['Émile Proulx',54,'m','kind'],['Luce Roy',41,'w','quiet'],['Irène Pilon',58,'w','brisk'],['Jules Picard',43,'m','particular'],['Jeanne Bois',38,'w','kind']],
 glasshouse:[['Kit Hawthorn',42,'m','particular'],['Ivy Sedge',34,'w','kind'],['Fred West',44,'m','dry'],['Violet Bell',37,'w','brisk'],['Alma Pike',51,'w','wary']],
 bellows:[['Edwin Locke',54,'m','dry'],['Penny Hill',31,'w','brisk'],['Martha Weeks',46,'w','kind'],['George Reed',35,'m','quiet'],['Tom Nail',34,'m','cheerful']],
 west:[['Ira Vale',24,'m','dry'],['Nell Crow',40,'w','kind'],['Edith Bell',56,'w','brisk'],['Jules Roy',28,'m','wary']],
 oak:[['Finn Nash',31,'m','cheerful'],['Leah Pike',47,'w','particular'],['Alan Reed',63,'m','quiet'],['Mabel Sharp',35,'w','dry'],['Gus Doyle',48,'m','particular']],
 veil:[['Rose Webb',38,'w','kind'],['Isaac Drew',54,'m','brisk'],['Maud Kerr',26,'w','wary'],['Tom Hume',42,'m','cheerful']],
 thorn:[['Arthur Moss',45,'m','particular'],['Ruth Hare',61,'w','quiet'],['Peter Cole',33,'m','dry'],['Ida Lake',49,'w','kind']],
 cairn:[['Cora Ash',52,'w','brisk'],['Fred Leigh',24,'m','wary'],['Elsie Booth',40,'w','cheerful'],['Hugh Dale',56,'m','particular']],
 elm:[['Will Marsh',59,'m','quiet'],['Alice Birch',31,'w','dry'],['Eli Ford',47,'m','kind'],['Nora Pine',63,'w','brisk']],
 lamp:[['Ada Clay',66,'w','wary'],['Louis Bray',38,'m','cheerful'],['May Rowan',54,'w','particular'],['Amos Hill',26,'m','quiet']],
 saint:[['Ben Law',29,'m','dry'],['Mary Page',45,'w','kind'],['Guy Ross',61,'m','brisk'],['Lucy Doyle',33,'w','wary']],
 salt:[['Joan May',36,'w','cheerful'],['Simon West',52,'m','particular'],['Annie North',24,'w','quiet'],['Harry Sands',40,'m','dry']],
 kiln:[['Albert Finch',43,'m','kind'],['Dora Wood',59,'w','brisk'],['Leon Hart',31,'m','wary'],['Faye Frost',47,'w','cheerful']],
 rook:[['Sarah York',50,'w','particular'],['Victor Grey',66,'m','quiet'],['Lena Cook',38,'w','dry'],['Jack Dyke',54,'m','kind']],
 white:[['Owen Dean',57,'m','brisk'],['Stella Jay',29,'w','wary'],['John Boyd',45,'m','cheerful'],['Beth Rush',61,'w','particular']],
 crown:[['Mina Stone',64,'w','quiet'],['Paul Shaw',36,'m','dry'],['Grace Beck',52,'w','kind'],['Edwin Price',24,'m','brisk'],['Helen Fry',52,'w','cheerful']],
 bell:[['Walter Fox',27,'m','wary'],['Flora Lee',43,'w','cheerful'],['Hugo Watt',59,'m','particular'],['Ellen Parks',31,'w','quiet']],
 pine:[['Agnes Snow',34,'w','dry'],['Ezra Green',50,'m','kind'],['Olive Mills',66,'w','brisk'],['Bert Ray',38,'m','wary']],
 tarn:[['Robert Brown',41,'m','cheerful'],['Pearl Howe',57,'w','particular'],['Noel Long',29,'m','quiet'],['Emma Lamb',45,'w','dry']],
 drift:[['Kate Field',48,'w','kind'],['Alfred Day',64,'m','brisk'],['Jane Hartley',36,'w','wary'],['Leo Bird',52,'m','cheerful']],
 powder:[['Hett Pin',47,'w','dry'],['Kit Wattle',54,'m','cheerful'],['Una Softstep',60,'w','brisk'],['Derry Welt',40,'m','particular'],['Tove Awl',29,'w','wary']],
 ash:[['Oscar Gates',55,'m','particular'],['Vera King',27,'w','quiet'],['George Banks',43,'m','dry'],['Ruby Crane',59,'w','kind']],
}
const voices={
 dry:['Morning. I’ve counted the lot twice.','Evening. I was just counting up.','You again. I nearly dusted your place.','They were asking after you. Loudly.','There. Try to make it last.','Yours for the taking. It is paid for.','I can find a use for it.','We shall call that a bargain.','Count again. More slowly.','Put that down. The till sticks.','That is every last copper.','The gun under here works too.'],
 kind:['Come in, there’s room by the lamp.','Good evening. Rest your feet a minute.','Well, there you are. How was the crossing?','Mind yourself. The watch came twice.','There you go, all wrapped up.','I hope it serves you well.','Let me help you with that.','Here, take the money before I forget.','Oh dear. You’re a little short.','Please, there are people in here.','Take it, just leave us be.','Put it away before I have to fire.'],
 brisk:['Morning. What will it be?','Last orders before I turn the key.','The usual, or something new?','The watch is out. Make it quick.','Paid in full. Next?','All yours. Mind the step.','Sold. Money on the left.','I’ll take it. What else?','Short of the price.','Easy with that trigger.','There. Take it and go.','Drop it. Both barrels are loaded.'],
 wary:['Morning. Keep the door in sight.','Late for a crossing, isn’t it?','I knew that footfall on the boards.','I don’t hide people from the watch.','Check the wrapping before you go.','Paid. Keep it somewhere safe.','Where did you come by that?','Good enough. Here you are.','There isn’t enough there.','No sudden moves. I heard you.','That’s all there is. Look for yourself.','Back away. I’ve got a gun too.'],
 cheerful:['Good day to you! Come see what came in.','Good evening! You caught me just in time.','There’s a face I like to see!','What trouble have you got into now?','A fine choice!','There you are. Enjoy it!','Oh, I know just who wants that.','Gladly! And there’s your money.','Come back with a few more crowns.','Oh, for pity’s sake, lower that thing!','Here, have the lot.','Look down here. Two barrels to your one.'],
 particular:['Good day. Clean hands, if you please.','Good evening. The books close at nine.','I kept your last receipt.','Your name is on a notice by the gate.','That makes us square.','There. A good knot makes all the difference.','Just a moment while I enter it.','Exactly as described. Thank you.','That falls short of the marked price.','Let me get the key. Slowly.','All of it, down to the last crown.','Take your finger off that trigger. I have mine on two.'],
 quiet:['Morning. Have a look.','Evening. Still open.','Welcome back, friend.','Watch at the gate. Be careful.','It’s yours.','Thank you kindly.','I’ll have that.','Here’s your share.','A little more, please.','Easy now.','Take it. Go.','My turn to aim.']
}
const welcome=[
 ['I cut the stocks myself.','I test every barrel out on the ice.','Leave your loads outside and we’ll talk.','The long guns are my own work.'],
 ['Bread comes in on the first boat.','Put your pack down and tell me what you need.','I’ll buy what you brought back from the bush.','There’s a fresh pot on the stove.'],
 ['Tell me where it hurts.','Leave the corks in till you need them.','I keep the poison on a shelf of its own.','You’ll find the bitter ones work quickest.'],
 ['Let me see the set of your shoulders.','If it pinches, try another.','We’ll get you warm before you leave.','The glass shows every stitch.'],
 ['You’ll need a borer for that rock.','Mind the shavings on the floor.']
]
const rive=[
 'Bonjour, je vous écoute. / What can I get you?',
 'Bonsoir, on ferme à neuf heures. / We close at nine.',
 'Ça fait plaisir de vous revoir. / Good to see you again.',
 'La garde vous cherche. / The watch is looking for you.',
 'Voilà, tout est là. / There you are.',
 'C’est à vous. / It’s yours.',
 'Je vous prends ça. / I’ll take it.',
 'On fait affaire. / It’s a deal.',
 'Il vous manque quelques pièces. / You’re a few coins short.',
 'Baissez ça, voyons donc ! / Put that down!',
 'C’est tout ce que j’ai ! / That’s all I have!',
 'Lâchez ça ou je tire ! / Drop it or I shoot!'
]
// Suggest a cast member for the release owner. The recording key still
// belongs to this keeper, even when two people use the same words.
function performance(temper,sex){
 for(const [town,people] of Object.entries(roll)){
  if(['deux','vieux','glasshouse','bellows','lake'].includes(town))continue
  const actor=people.find(p=>p[2]===sex&&p[3]===temper)
  if(actor)return actor[0]
 }
}
export function clerk(id,i,n){
 if(i>=5&&trades[id]?.[i-5]?.[1]==='bank'){
  const {clerk:name,temper,sex,people,hello,replies}=banks[id]
  return {name,temper,sex,as:sex==='w'?'goodwife':'clerk',voice:name,actor:performance(temper,sex),lines:[...hello,...replies],dye:0x274a43,people}
 }
 if(i>=5&&trades[id]){
  const [,kind,town,role]=trades[id][i-5],borrow=clerk(town,role,n)
  const {name,temper,sex}=borrow
  if(town==='deux'||town==='vieux')return {...borrow,voice:name,actor:defaultVoice({name,sex,place:id})}
  return {...borrow,voice:name,actor:performance(temper,sex),lines:['I’m '+name+'. '+tradeIntro(kind),...voices[temper]]}
 }
 const [name,age,sex,temper]=roll[id][i]
 if(id==='lake')i=1
 const as=age>=60?sex==='w'?'crone':'elder':sex==='w'?['deckhand','goodwife','maid','goodwife','goodwife'][i]:['smith','merchant','clerk','lord','smith'][i]
 const lines=id==='deux'||id==='vieux'?['Bienvenue chez '+name+'. / Welcome to my shop.',...rive]:['I’m '+name+'. '+welcome[i][n%welcome[i].length],...voices[temper]]
 return {name,age,sex,temper,as,lines,dye:[0x2d5865,0x6e3031,0x4c5941,0x73523c,0x374063,0x83512c,0x483650][(n+i)%7]}
}

// Household traders use the common recorded replies, without the named
// introduction of the keeper on the quay.
export function householdClerk(person,role,kind){
 const n=person.seed>>>8,types=Object.keys(voices),temper=types[n%types.length]
 const line=role<5?welcome[role][n%welcome[role].length]:tradeIntro(kind)
 return {...person,temper,lines:[line,...voices[temper]]}
}
