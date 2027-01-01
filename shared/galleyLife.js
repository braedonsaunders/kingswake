import {ships,shipOf} from './galleys.js'
import {Y0,Y1,Y2,bridge} from './galleyDeck.js'
import {shores} from './harbors.js'
import {hourOf} from './attend.js'
// Who lives and works aboard the Thripp galleys, what they say, and what the
// purser would rather they did not.
const {floor,sin}=Math
export const DAY=2400,today=t=>floor(t/DAY)
export const words=['nought','one','two','three','four','five','six','seven','eight','nine']
const roll=(a,b,n)=>{let h=Math.imul(a*131+b*7919+17,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)%n}
// The three numbers of the strongbox. He changes them every night, and he
// cannot help thinking of them all the next day.
export const numbers=(id,time)=>{const n=shipOf.get(id).n,d=today(time);return [0,1,2].map(i=>1+roll(n*3+i,d,9))}
export const inBox=(id,time)=>60+roll(shipOf.get(id).n+400,today(time),9)*5
// He sits over his books for a while and then has a walk round the deck.
const round=132,sits=78
export function purser(id,time){
 const t=((time+shipOf.get(id).n*37)%round+round)%round
 if(t<sits)return {in:true,x:-1.92,z:-7.65,a:-Math.PI/2,left:sits-t}
 // Out by his door, forward along the rail, a good look at the lake, and home.
 const u=t-sits,path=[[-1.0,-8.75],[2.4,-8.4],[3.9,-8.35],[3.75,-11.6],[2.3,-15.3]],back=round-sits
 let D=0;const at=[0];for(let i=1;i<path.length;i++)at.push(D+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
 const go=D/1.15,stand=back-2*go,s=u<go?u*1.15:u<go+stand?D:Math.max(0,D-(u-go-stand)*1.15),home=u>=go+stand
 let i=1;while(i<at.length-1&&at[i]<s)i++
 const f=(s-at[i-1])/(at[i]-at[i-1]),a=path[i-1],b=path[i],x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,k=home?-1:1
 return {in:false,x,z,a:u>=go&&!home?.5:Math.atan2(-(b[0]-a[0])*k,-(b[1]-a[1])*k),walks:!(u>=go&&!home),left:back-u,near:x<3&&z>-9.6}
}
const masters=['Pettibone','Harkness','Ballantyne','Quillfeather','Mossop','Abernethy','Fitzwarren','Crabbe','Winstanley','Dunmore','Oakshott','Perrault','Lachance','Hobday','Merriweather','Penhallow','Bickerstaff','Popplewell','Thistlewood','Hammond']
export const masterOf=id=>'Master '+masters[ships.findIndex(s=>s.id===id)]
const pursers=['Mr Gudgeon','Mr Pomfret','Miss Marchbanks','Mr Larkspur','Miss Corduroy']
export const purserOf=id=>pursers[ships.findIndex(s=>s.id===id)%5]
export const lady=id=>/^Miss/.test(purserOf(id))
// What the masters tell the passengers.
export const yarns=[
 'The first of us was built down on the South River in a field. They waited for the spring flood to float her. The water came up in the night and she took the fence with her.',
 'You see how pale the water goes by the shoals? She is a very big lake with very little in her. Fifteen feet, most places. It takes a wind ten minutes to stand her on end.',
 'The first pair they bought were plough oxen. Fine big fellows. Every time they got to the length of a furrow they stopped and waited to turn round.',
 'Once we took a whole wedding over the Narrows. The fiddler got off at the wrong pier. We went round again. Still married, last I heard.',
 'This was the road across the country, before there was a road. Up the Mattawa, over the carry at La Vase, across here and down the French River to the big lakes. Seven men to a canoe, and they sang so as not to stop paddling.',
 'We slow down off the Goose Islands. Nobody gives the order. The John Fraser was lost there with most of her people, and the ones who went out to look for them went in a sailboat with no wind. So we slow down.'
]
// One line each, including the honorary aunt aboard the charter.
export const aunts={
 augusta:'I lent that boy eleven hundred crowns. He gave me a ship with my name on it and a chair. I have had the use of the chair.',
 philomena:'I am the second eldest. The eldest is on the other boat. We arranged it that way.',
 theodora:'I do not eat aboard. I bring a sandwich. I have seen the kitchen, dear, and I own it.',
 octavia:'Eight of us could sing. I was not one of the eight. That is why they put the organ in.',
 millicent:'People say she is the prettiest of the nineteen. They say it to me, and they mean the ship.',
 wilhelmina:'I asked for a small boat. Something I could row. You see how he listens.',
 hortensia:'I have been round this lake two hundred times and I have never once got off. I might have liked it.',
 leopoldine:'If you see a boy being sick over the side, that will be a grandnephew. We do not mention it.',
 euphemia:'I hold the shares in the horn. Nothing else, just the horn. It is a very good horn.',
 georgiana:'When I was a girl we crossed this in a canoe with a cow. The cow was better company than some I have had since.',
 araminta:'I knit. I knitted that master’s hat, and it is on that master’s head, so that is one of them raised properly.',
 cordelia:'He painted the letters too small. I told him so. You can hardly read them from the other shore.',
 drusilla:'My sister’s ship was late on Tuesday. I am not saying anything. I am only telling everybody.',
 ottilie:'I came to see if the treadwheel was safe. That was eleven years ago. I am still not certain.',
 thomasina:'I won a hand of cards off your purser once. He gave me the tea service. It was my tea service.',
 henrietta:'You have a kind face. So had Barnaby. Keep your hand on your money, dear, whatever they tell you.',
 seraphina:'I am told I snore. I am told it by the first mate, two decks up, with the band playing.',
 clementine:'All this gold paint. My mother would have said, who are they expecting? And do you know, it was me.',
 winifred:'We built her on the slip here and lent her to the Line. They said I had to be an aunt to ride for free. So I gave the boy a shilling on his birthday.',
 perpetua:'They named the last one for me. There were to be twenty, and then he ran out of aunts.'
}
export const auntOf=id=>'Aunt '+shipOf.get(id).name
// What everybody has noticed about the purser, without wondering why.
export const clue=(who,id,time)=>clueOf(who,numbers(id,time))
function clueOf(who,n){
 const w=i=>words[n[i]],up=t=>t[0].toUpperCase()+t.slice(1)
 return {
  fiddler:`“The purser? Comes up while the ink is drying and asks for a tune. Always ‘${up(w(0))} Loon${n[0]>1?'s':''} on a Log’. Says it helps with getting started. I say, getting started on what?”`,
  aunt:`“${up(w(1))} lump${n[1]>1?'s':''} of sugar. I have counted. ${up(w(1))}, in the middle of the afternoon, and says the number out loud. You learn a great deal about a purser from sugar.”`,
  gambler:`“The purser? Always puts that last crown on the ${w(2)}. Every time. It has not come up yet. I hope it never does, I have grown used to the income.”`
 }[who]
}
// What they say aboard whatever ship it is. Where she lies and when she sails goes underneath.
export const aboard={
 master:{
  first:'“Welcome aboard. She draws five feet, she eats two bales of hay a day, and she answers to nobody before breakfast. Neither do I.”',
  where:'“There, off the bow. You will hear the horn before you see the pier.”',
  round:'“Round and round. Nineteen ships on five rounds, and every town on the lake has a boat by supper.”',
  thripp:'“Owns the Line. Never been aboard. He had an idea, no money, and nineteen aunts, and the aunts had the money. So he named a ship for each of them. He wanted twenty ships. There is a story that he is still looking for an aunt.”',
  taken:'“She is yours, for the moment. Kindly do not touch the bell rope. What would you like done with her?”',
  money:'“In the office on the main deck, by the plank. The purser has the numbers. The purser always has the numbers.”',
  hold:'“Stopped she stays. There are people aboard with a connection to make. I will say only that.”',
  go:'“Thank you. Full ahead. I shall put this down as weather.”',
  no:'“I have held her three times. The drover has opinions and so have I. She sails.”',
  aunts:'“They ride for life. Ours is down in the saloon now. She will tell you she never comes down to the saloon.”'},
 purser:{
  first:'“Tickets, luggage, lost gloves. What can I do for you?”',
  cabin:'“There is one with a door that shuts. Where to?”',
  sugar:'There is a pause. “The usual number,” says the purser, and puts a sheet of blotting paper over something on the desk.',
  job:'“I sit an hour and I walk a little. Out by that door, up to the bow, a good look at the lake, and back. The lake has not done anything yet, but one of us ought to be watching it.”'},
 steward:{
  first:'“Sit anywhere, the chairs are screwed down. There is whitefish, there is pie, and there is a bun that has been round the lake eleven times. I would have the whitefish.”',
  bun:'“Nobody. It is a member of the crew.”'},
 fiddler:{first:'“Requests are welcome. We know four. Two of them are the same one, but slower.”'},
 gambler:{first:'“Sit, sit. I am not playing anybody. I am only keeping the cards warm.”'},
 aunt:{really:'“Everybody’s aunt is really somebody’s aunt, dear.”'},
 player:{chat:'“I hold the notes down while my partner runs about on top of them.”'},
 drover:{
  first:'“Mind your fingers there. The brindled one will take an apple right out of your hand. So will the other, but he’ll take the hand as well.”',
  walk:'“Watch their feet. One turn up here gives us six down at the water. At the pier I knock the pin out and they can stand easy.”',
  rest:'“Two hours to a turn. The other pair are down below, asleep on the cargo. The sacks of barley are getting lighter every trip.”'},
 hand:{plank:'“Mind the plank. It is wider than it looks, and it knows it.”',rail:'“If you mean to be sick, the other rail. The wind is on this one.”'}
}
// Every way that the three who know a number can put it.
export function clueLines(){
 const out=[]
 for(let k=1;k<=9;k++)for(const who of ['fiddler','aunt','gambler'])out.push([who+'-'+k,who,clueOf(who,[k,k,k])])
 return out
}
export const thinks=['“What box?”','“That is the Line’s money, and the Line’s money is on its way to the bank. It has been on its way to the bank for six years.”','“I change the numbers every night. I would sooner forget my own name. I have a system.”']
export const small=[
 '“Is that Iron Island? It looks heavier than I expected.”','“They say you can see the bottom. I would rather not be told.”','“I got on at the wrong pier. It is the nicest mistake I have made this year.”',
 '“My cousin was married on this boat. Twice.”','“Mind the third stair. It minds you.”','“I am not seasick. I am admiring the rail.”',
 '“We passed a man in a canoe. He was going faster, but he was not having soup.”','“I come for the pie. The lake is extra.”','“If the horn goes three times it means dinner. If it goes four, nobody knows.”',
 '“There were pelicans this morning. I counted nine, and then one of them counted me.”','“She throws a lovely wash. You can watch it all the way to the shore.”','“You get a better class of fog up here on the top deck.”',
 '“The master waved at me. I think it was at me.”','“I have paid as far as the next town. After that I am scenery.”','“The red ox is called Pepper. I asked after the other and the drover said, “That’s Pepper too.””','“I wrote to my sister that it was like a palace. I left out the goat.”'
]
export const purses=[
 '“Take it. It is mostly buttons.”','“That was for a hat. I hope you look dreadful in it.”','“I have been robbed on better boats than this.”','“There. And I want you to know I am going to tell everybody.”',
 '“Would you sign something? My brother will never believe me.”','“Oh! Oh, how exciting. Is it always this quick?”','“Two crowns and a mint. You may leave the mint.”','“You have your mother’s manners, whoever she was.”',
 '“I keep the rest in my shoe. I should not have said that.”','“Honestly, on a Tuesday.”','“Not the ring. The ring is brass. Everything is brass.”','“I was going to give it to charity. I suppose I have.”'
]
// What is called out across the deck while it lasts.
export const panic={
 steel:['“Is that a real one?”','“Waiter? There is a person with a sword.”','“I thought that was for the cheese.”'],
 run:['“Run! No, the other way!”','“Mind my hat! Mind my hat!”','“To the back! Everybody to the back!”','“They did not mention this in the brochure!”'],
 duck:['“I am a chair. I am a chair.”','“Is it over? Do not tell me.”','“Will somebody hold my pie?”'],
 hands:['“My hands are up! This is as far as they go!”','“We are cooperating! Everybody cooperate!”','“I have nothing! I have a mint!”'],
 brave:['“Shame on you! And in front of the whitefish!”','“I shall write to the newspaper! I know how to spell you!”','“My nephew is a constable! He is not very tall, but he is a constable!”'],
 calm:['“Well. I shall have that pie now.”','“Nobody at home will believe a word of this.”']
}
export const dry='“You have had it. I have nothing left but opinions.”'
// The night’s supper, at the long table. It costs a crown less than an inn.
export const supper=2,horns=20
export const cries={hove:name=>`The ${name} has stilled her paddles`,off:'All ashore that is going ashore!',town:id=>shores[id].name+'! '+shores[id].name+', next landing!'}
// Places to be. The first few of each are always taken; the rest fill up by day.
const out=[];const add=(x,z,l,a,clip,kind='any')=>out.push({x,z,l,a,clip,kind})
for(const f of [-1,1]){
 for(let i=0;i<8;i++){const z=3.1+(i+.5)*.8;if((i*7+f)%5)add(f*1.85+f*.6,z+.03*sin(i*5),1,f>0?Math.PI/2:-Math.PI/2,'dine','table');if((i*7-f)%5&&i%3)add(f*1.85-f*.62,z,1,f>0?-Math.PI/2:Math.PI/2,'dine','table')}
 for(const z of [-6.6,-2.8,4.6,8.2])for(const e of [-.28,.28])add(f*3.52,z+e,1,-f*Math.PI/2,'sit','bench')
 for(const z of [-9.6,-4.6,2.9,6.4,10.6,14.4])add(f*4.32,z,1,-f*Math.PI/2+.2*f*sin(z),'lean','rail')
 add(f*4.18,-8.6,2,-f*Math.PI/2,'gaze','rail');add(f*4.18,10.4,2,-f*Math.PI/2,'gaze','rail');add(f*3.6,11.6,2,-f*Math.PI/2,'gaze','rail');add(f*2.2,-18.0,0,.3*f,'gaze','rail');add(f*3.2,20.2,0,Math.PI-f*.5,'gaze','rail')
}
add(-.7,-11.0,1,.5,'idle','talk');add(.35,-10.9,1,-1.1,'idle','talk')
export const places=out
export const dancers=[[-1.0,13.9],[.7,14.0],[-2.5,13.2],[-.3,15.6]]
export const band=[{x:1.75,z:15.6,a:2.7,as:'fiddler',clip:'fiddle'},{x:2.95,z:15.9,a:2.9,as:'bard',clip:'lute'}]
export const crew={
 master:{x:0,z:bridge.z-.34,l:2,a:0,as:'sailor'},steward:{x:-2.78,z:-2.5,l:1,a:-Math.PI/2,as:'innkeep'},
 aunt:{x:2.62,z:-3.1,l:1,a:Math.PI/2,as:'noble',clip:'sit'},gambler:{x:-2.5,z:-7.75,l:1,a:-Math.PI/2+.3,as:'merchant',clip:'dine'},fiddler:{x:1.75,z:15.6,l:1,a:2.7,as:'fiddler',clip:'fiddle'}
}
// They have both packed for two. A ticket holder can finish the errand
// on another crossing of the same ship, even if supper has come and gone.
const sandwiches=[
 {role:'aunt',label:'Take a sandwich to the fiddler',hint:'A lady has a parcel in the saloon, up the forward stairs.',text:'She has cut it into fiddler’s fingers. Take it aft, past the dining tables.'},
 {role:'fiddler',label:'Give him the sandwich',hint:'The fiddler is aft, beyond the dining tables.',text:'Without missing a beat he hands you a parcel from under his hat. For the lady in the saloon.'},
 {role:'aunt',label:'Give her the fiddler’s parcel',hint:'Take the parcel back to the lady in the saloon.',text:'Another sandwich. She has cut his into fingers. He has cut hers into little hearts. She gives you one.'}
]
export const sandwich=(p,id)=>p.line?.paid===id?sandwiches[p.line.lunch?.[id]||0]:null
export const floorY=[Y0,Y1,Y2]
// Who has a ticket today, and in which of the places. A good half are here for
// the day; the others change at every town. s: where she lies or is bound for.
const lot=(a,b,c)=>{let h=Math.imul(a*73856093^b*19349663^c*83492791,2654435761)>>>0;h^=h>>>15;return (h>>>0)/4294967296}
const spell=t=>{let n=7;for(const c of t||'')n=(n*31+c.charCodeAt(0))%9973;return n}
const sorts=['goodwife','merchant','elder','maid','clerk','crone','sailor','lord','abbess','goodwife','rover','maid','smith']
const full=h=>h>1430||h<330?.16:h<480?.5:h>1230?.72:.8
const dancing=(hour,loud)=>hour>1040&&hour<1540&&!loud
export function roster(id,s,time,{loud=false,most=1e3}={}){
 const n=shipOf.get(id).n,hour=hourOf(time),day=today(time),to=spell(s.port||s.to),want=full(hour),out=[]
 for(let i=0;i<places.length+dancers.length&&out.length<most;i++){
  const d=i-places.length,key=i%5<3?day:to+day*7,luck=lot(n+3,i,key);if(d>=0?!dancing(hour,loud):luck>want)continue
  const as=d>=0?(d%2?'sailor':'maid'):sorts[floor(lot(n+9,i,key)*sorts.length)]
  out.push({i,key,as,luck,seed:floor(luck*9e4)+i,nerve:lot(n+5,i,key+31),place:d<0?places[i]:null,dance:d>=0?d:null})
 }
 return out
}
