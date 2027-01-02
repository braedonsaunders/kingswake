import {pool,piers,ironBank,steps,towerX} from '../stillPool.js'

function keeper(id,name,sex,age,people,craft,looks,a,[x,z,task],b,hello,again,about,trouble){
 return {id,name,sex,age,people,craft,looks,day:[[5,[...a,0],craft],[12,[x,z,0],task],[17,[...b,0],'watches the water']],lines:{hello:[hello],again:[again],about:[about],trouble:[trouble]}}
}
export default [{
 id:pool,name:'The Still Pool',size:'camp',household:{size:'curio',why:'The washhouse takes in the sick.'},
 kind:'Washhouse',...ironBank,yaw:0,r:86,detail:240,view:3600,tall:85,fixed:true,
 uncharted:true,noBeacon:true,on:'island',
 text:'Iron Island · Land in the north inlet below the brass rings. There is a whole roof in the water.',
 ruin:true,enclosed:true,decks:[{x:0,z:0,w:24,d:18,y:0},steps,{x:-12.5,z:steps.z,w:1.04,d:steps.w,y:0}],
 open:[{x:towerX,z:0,r:12},{x:0,z:0,r:20},{x:-49,z:-28,r:21},{x:-28,z:-10,r:13}],
 rails:[...piers,{x:towerX,z:0,r:8.4,y:-4,top:85},{x:0,z:0,w:23.95,d:17.95,y:-5,top:0},
  ...[-9,9].map(z=>({x:0,z,w:24,d:.52,top:6})),
  {x:12,z:0,w:.5,d:18,top:6},{x:-12,z:-7.7,w:.5,d:2.6,top:6},{x:-12,z:2.6,w:.5,d:12.8,top:6},
  {x:0,z:0,r:2.6,y:-2,top:.68}],
 buildings:[],props:[],beasts:[],paths:[[-49,-41,-49,-13,1.6],[-49,-13,-24,steps.z,1.6],[-24,steps.z,-9,steps.z,2],[-9,-6,9,-6,2]],
 people:[
  keeper('nim','Nim Rill','f',68,'human','keeper of the wash','one plait undone, wooden pegs between her teeth',[-6,-4],[-3.5,0,'folds towels'],[-8,3],
   'Would you take the end of this? No, my hair. That’ll do. You can let it fall now.',
   'I’ve put your things on the line. You can tell which. They’re the only ones the wind gets a say in.',
   'I liked it so much here I ran away three times. They always came and found me. Once I got as far as the boat.',
   'Out by the water. I’ll count heads.'),
  keeper('vara','Vara Pell','f',384,'elf','teacher','her hair pinned with a little ivory spoon',[4,3],[3.6,.6,'checks the water'],[6,-3],
   'The little one is in charge now. I beg your pardon. That will mean very little to you. Nim.',
   'I put a blanket on her chair and in the time it took to fetch another she could touch the floor.',
   'I used to know every bird that came here for a drink. Then for a time I knew only the sound of a child drawing breath.',
   'Oh, my dear. Where does it hurt?'),
  keeper('ulla','Ulla Slate','f',112,'dwarf','maker of joints','brass filings in the turn of each cuff',[-5,3],[-7.5,-1,'files a joint'],[-4,-5],
   'Show me how you pick up a cup. Aye. Eight years on that hinge and I’m still one knuckle out.',
   'You’ve been oiling it. There goes my afternoon.',
   'A good thumb costs as much as a boat. I’ve made nine for her. She can’t bear to have them out of the drawer.',
   'Mind the left. It cost more.'),
  keeper('hess','Hess Rush','m',54,'vesk','collector','a white glove on the hand he offers',[10,1],[10,6.9,'counts the rings'],[8,5],
   'Take the dry towel, please. The name on it is the name of the man who owes you one.',
   'I have had the pleasure of mentioning you. You may see some haste upon the road.',
   'They offered to settle in little parcels. I asked which finger we might expect first. I have their full attention now.',
   'I would be grateful if you lived.'),
  keeper('tern','Tern Glass','m',29,'krell','roofer','a fold of chart sewn into the breast of his shirt',[8,-5],[0,-6,'checks the rafters'],[-9,-1],
   'Race you to the ridge. No, wait, I’ve been told. Welcome. Now!',
   'Hold that up. Higher. I can read it if I can see sky under it.',
   'We used to take a roof each. Meet in the middle. First one there got to kiss the other. I... we never did work that one out.',
   'Down! I’ll go. I’m lighter.')
 ],finds:[{id:'peg',x:11,z:8,y:1.3,label:'Lift the second ring',text:'Two open rings on a peg. One scorched through. On the other the narrow burr left by the mould would have cut the first hand to wear it.'}],jobs:[]
}]
