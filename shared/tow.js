// Positions measured from the Salt Stair's centre. The old landing ends on
// dry rock. On open water take the turns on the two rocks at the waterline.
// On a hard sheet the crews can take the tackle fourteen metres further out.
const a=4.19,c=Math.cos(a),s=Math.sin(a)
export function offStair(u,v){return [25393+c*u+s*v,-4134-s*u+c*v]}
export const outwards=Math.PI-a
const finish=(say,end,after)=>({say,end,after})
const choice=(q,label,text,...options)=>({do:'choose',x:q.x,z:q.z,bank:q.bank,r:q.r,post:q.post,yaw:q.yaw,label,text,options})
const field=(work,x,z,floor,yaw,label,winter,text,log,extra)=>({
 do:'find',work,x,z,floor,yaw,label,winter,text,log,r:1.2,...extra
})
const decoy=field('decoy',16780.99,4115.18,1.29,.51592,'Fish the painted duck out of the reeds at the last pier','Hook the duck out of the saw cut at the last pier',
 'Something clacks in the belly. A scrap of wet paper rolled round a nail. Can you send us two that don’t have paint on? A bit further down, in very small writing, Please. On the back, a bill for postage from Cross Wake in West Bay.',
 'A letter from inside the well. They want two plain ducks.')
export const duck={id:'tarn.duck',personal:true,requires:['kiln.bricks'],kind:'mystery',giver:'tarn.local',title:'Two Without',
 offer:'“I have mislaid a duck. Yes, a wooden one. The other sort come back.” Lissk puts her chin on your shoulder to see better. “That’s her. Red neck.”',
 ask:'Do you always give them a string?',steps:[
 {do:'ask',who:'tarn.local',text:'“Slow troll past Old Iron-Jaw, or wait till she catches on the reeds at the end of the long pier. Pull her in by the leg. Her head comes off.” Lissk sets down her brush. “I lent her to a lady who has no post.”',
 won:{beast:'ironjaw',text:'“No Iron-Jaw. You’ve made it quite safe for the post. How do I know? I’ve had the same duck back three times. Red neck. Last pier.”'},log:'Lissk sends letters into the well in wooden ducks.'},
 decoy,choice(decoy,'Send the post','“Had a lovely blue mixed.” Lissk looks into her pot. “Tell you what. I’ll paint your toes.”',
 finish('Two plain ones. Keep the flock.','two','She picks out the two that sit lowest in the water. “Good strong legs. Find Maren’s sounding line under the Strongbox. She’ll know how deep they’ll have to go.”'),
 finish('Send the whole flock.','flock','By morning there isn’t a decoy in the marsh. On your way out you meet two live ducks waiting patiently at the back of the line. Maren has sent word from the Strongbox.'))],
 reward:{gold:16,fish:4},after:'The post is on its way.',onward:'box.lead'}

const hatch=field('hatch',18207.6,-6898,-2.52,-Math.PI/2,'Dive to the east hatch of the Strongbox','Lift the hatch line through the ice east of the Strongbox',
 'Three knocks on the other side. You turn the catch. A hand comes out for the lead before it comes out for you. It takes all three of you to get the last sounding man through. He won’t leave his boots.',
 'Maren’s sounding crew are clear. Lay out the leads at the stern.',
 {wet:true,bank:[18210,-6898],won:{flag:'tongs',text:'The turnkey’s key from the Sedge-Barge turns sweetly. A hand comes out for the lead before it comes out for you. The last sounding man makes you go back for his boots.'}})
const depths=field('leads',18201.5,-6886,2.06,Math.PI,'Board the Strongbox. Set the leads by the stern rail.','Follow the leads to the stern on the ice',
 'The same three notches on each lead. All cut at night. One hand less water under the iron ship. Then two. Then three. All the launches were up. No lighters alongside. What was making her heavier?',
 'Each night the iron ship drew another hand with nothing coming aboard.',{post:'gaol',bank:[18201,-6875]})
export const sounding={id:'box.lead',personal:true,requires:['kiln.bricks'],kind:'rescue',giver:'maren',title:'The Weight of Nothing',
 offer:'“Two men missing from my sounding boat. Three if you count the one who went looking. The Sedge-Barge brought them to the Strongbox. The key’s on the turnkey. There’s a catch underneath, if you’re a better swimmer than I am.”',
 ask:'Where do they keep them?',steps:[hatch,depths,
 choice(depths,'Mark the depth','“They said she was taking in water. So I tasted what they pumped out.” Maren spits over the side. “Nothing. Dry as meal.”',
 finish('Put the marks on the chart.','chart','She draws three little shadows under the keel. “Ask the Gral at Drowned Reach. They were underneath.”'),
 finish('Cut the marks in the lead.','lead','Maren puts the lead in your hand. “You tell me when it gets too heavy.” The line goes off the page towards Drowned Reach.'))],
 reward:{gold:24,tools:2},after:'Three hands deeper in three nights.'}

export const launch=field('filed',...offStair(-10,-5),3.79,.523,'Look under the broken launch. Turn the link.','Brush the frost off the broken launch. Turn the link.',
 'The Gral bit off the bow. The stern eyes are worn bright by lifting hooks. You work the last link round. A bright flat on the inside, fine teeth all one way. Someone filed this open, then put it back on. Under the thwart, three pictures of the iron ship. Each night with the boats up she sits another hand deeper.',
 'Fresh file marks inside the chains. The launch came down with six people already loose.')
export const pan=field('supper',...offStair(2,1),3.66,a-2*Math.PI,'Turn the pan at Moruk’s fire or share six food with him','Brush the snow off the pan or share six food with Moruk',
 '“I burned the supper,” says Moruk. “I have been telling them I am sorry.” You scrape six crisp little cakes off the bottom of the pan. All six disappear. Moruk puts the pan back. “How long do I have to be sorry before I turn them?”',
 'Six alive. Nine still to find. Ask the carver to light the last step at Drowned Reach.',{r:1.4,reach:1.68})

const slate=field('slate',24248,-3289,-2.59,0,'Dive east of the school bell. Rub the slate.','Haul the school slate up the east line and rub it clean',
 'There are seven columns. First in each, the grown hand that will take the watch if no one answers. Your mother’s family name heads the first. Under it, the children. Every child marked present. The same hand made every mark. A note at the foot. Wake the next watch by name. Wait till they answer before you go.',
 'Seven reliefs. One adult marked all the children present. My mother’s family comes first.',
 {wet:true,bank:[24248,-3289],won:{beast:'drowned',text:'Since the Warden fell the chalk has settled. Seven columns. The relief at the head of the first has your mother’s family name. Every child present in the same grown hand. Under the last mark, a little rule. Wake the next watch by name. Wait till they answer before you go.'}})
export const school={id:'stair.roll',main:1,giver:'sal',title:'Present',kind:'mystery',
 offer:'“Someone’s rubbing the names off the school slate. They’re doing it from the bottom up.”',
 ask:'Whose name am I looking for?',steps:[
 {do:'ask',who:'salt-stair.sal',text:'“They used my good blue sleeve to wipe it. Who’s going to read the names if the names are gone? Go in east of the Drowned Warden. Leave the bell alone unless you want him up.” Sal Hake pulls the thread out with her teeth. “You’ll know the name.”',log:'Sal needs a rubbing of the school slate. Keep east of the bell.'},
 slate],reward:{gold:21,ink:1},after:'Halfway ashore you remember where you’ve seen that hand. It used to put your name inside your mittens. Sal is waiting at the Salt Stair.',next:'stair.tow'}

const forward=offStair(-8,66),stern=offStair(8,66)
const rig=(work,first,label,winter,text,log)=>field(work,...(first?forward:stern),first?.991:.576,outwards,label,winter,text,log,
 {bank:offStair(first?-8:8,80),tow:true,reach:1.05,r:1.45})
export const crossing={id:'stair.tow',main:1,giver:'sal',title:'Who Let Go First',kind:'rescue',
 offer:'“When she brings the chain up you can see the rivets. They’re red first. Then they go white.”',
 ask:'How do we take them out?',steps:[
 {do:'ask',who:'salt-stair.sal',text:'“Crow left a hot chain across the cut. Break her drum on the Black Wake in West Bay, or take the tow wide.” Sal sets six pairs of boots in a row, toes pointing home. “One of you forward at the block. One by the boats. Alone, take a turn and leave it. It’ll hold.”',
 won:{flag:'queen',text:'“You broke the drum on the Black Wake. We can go straight out. Take the line to the outer block. Leave somebody at the boats if you can. If you can’t, take a turn. It’ll hold.”'},log:'One hand at the outer block, one by the boats. The line holds if I go alone.'},
 {do:'ask',who:'salt-stair.sal',memory:{id:'elm.lining',coats:'Sal turns the lining out of her coat. Giles’s little stair is still there.'},text:'“Down the laundry. I can draw it with my eyes shut.” She does. There’s a little window at the foot. “Mind you don’t wake the woman in there. She’s been on her feet since before you were born.”',log:'The way into the iron ship is down the laundry. Nine of ours are still aboard.'},
 rig('dog',true,'Set the outer block on the rock','Drive the dog into sound ice. Set the block.',
 'You lay the rope in the cheek of the block. There is an old red thread in the grease. Jon must have practised this in the dark.',
 'The forward turn will hold. Rig the boarding gear by the boats.'),
 {...rig('aboard',false,'Rig the boarding gear at the boats','Rig the boarding gear on the runners',
 'Sal goes up first. Five follow. The last man reaches back for a hand. It takes Sal a moment to see that he’s offering her his.',
 'All six are aboard. Take up the slack at the outer block.'),memory:{id:'fair.sail',ours:'You turn the red hand on the ladder inboard.',jon:'Jon has made six short ladders. The last man gets to choose.'}},
 rig('turn',true,'Take up the slack at the block','Haul until the tow lifts out of the snow',
 'The rope takes the weight. For a moment you can feel six people breathing. From the boats, quite distinctly, “Clear.”',
 'Sal has called clear. Let the tow go at the boats.'),
 {...rig('chock',false,'Cast off the painter at the boats','Knock out the chock under the runners',
 'Sal calls back across the water. “You can let go now.” You thought you had.',
 'Six are away. Sal has the way into the laundry.'),release:true}

 ],reward:{gold:34,cloth:4},after:'On the way west six people get out of bed, one after the other, to make sure the others are there. At sunrise they give up and put the kettle on.',next:'pine.lock',onward:'mill.file'}

export function brokenDrum(p,w){
 return p.jobs?.drum||p.jobs?.orders?.wakewrights?.prints?.queen||w.fleet?.hunts?.queen?.lost?.[0]
}
