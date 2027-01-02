// The neck of the wooded spit in West Bay. The long inlet to the north
// opens west. Its south bank keeps the slip in the lee of the rock.
export const powderName='Cross Wake'
export const powderPort={
 id:'powder',name:powderName,kind:'market',people:['human','orc','elf','dwarf','vesk','krell'],
 // Only the packet and galley use the outer section, clear of the mill apron.
 pierTip:76,shipBerth:54,
 landX:-21798,landZ:-312.512,x:-21863.6915,z:-400.7425,yaw:-1.46
}

// All coordinates are on the same town grid as the market. Use the
// harbour's decks and house lots for the floors, doors and street index.
export function powderWharves({deck,house,lot,level,path,court,quay}){
 const lamp=(x,z)=>lot('lamp',x,z,level(x,z),.25,.25)
 const row=(x,z,n)=>house(x,z,court,10.8,10.1,0,n,'house',{dwelling:true})
 // New Row was rebuilt a half bay farther from the oak stores. There
 // is room to carry a bucket under the washing and turn into either yard.
 row(34,-32,2)
 row(34,-49,3)
 row(-21,-35,3)
 row(-21,-51,2)
 house(-34,-31,court,8.5,9,0,2)
 house(-34,-48,court,9,11,0,3)
 for(const [x,z,span] of [[24.5,-34,8.8],[-13.5,-47,5.2],[-28,-32,4.1],[25.3,-50,7.4]]){
  lot('yardFitting',x,z,court,span,1,0,{work:'line',span},false)
 }
 for(const x of [-13.7,26]){
  path('settler',[x,-25],[x,-42],[x,-56.5])
  lamp(x+1.14,-40)
  lamp(x+1.14,-55)
 }
 // Climb the foundry rock by a dogleg, ending on the court.
 // The last steps run across the slope, behind the coopers' houses.
 deck('boards',-65,58,14,6.5,quay)
 deck('stairs',-85,18,6.5,-6,quay,5.65)
 deck('stairs',-66,20,6.5,-6,quay,3.65)
 deck('boards',-46,20,6.5,0,quay)
 deck('stairs',-46,20,0,-6,quay,3.15)
 deck('quay',-85,18,-6,-18,5.65)
 house(-85,-12,5.65,15.5,10,0,3,'hall',{foundry:true})
 house(-48,0,quay,14,9,0,2,'hall')
 deck('stairs',-66,20,-6,-23,3.65,court)
 // The main steps end at x -34. The lower foundry stair starts a
 // metre further down the quay, leaving two treads at the join.
 deck('stairs',-35,2,-5,-6,quay,3.15)
 deck('stairs',-45,22,-6,-23,3.15,court)
 deck('court',-56,32,-23,-41,court)
 for(const [x,z,y,w,n] of [[-68,-12,4.32,9,2],[-59,-19,6.08,9,2],[-50,-31,court,10,3],[-65,-34,court,10,2]]){
  house(x,z,y,w,7,0,n,'house',{base:quay})
 }
 lot('cargo',-58,2,level(-58,2),2.8,1.42)
 lot('crane',-74,8.6,quay,3.5,3.6,0,{side:-1})
 for(const [x,z] of [[-38,2.8],[-55,4.9],[-71,12.9],[-91,12.9],[-61,-25]])lamp(x,z)
 path('smith',[-38,7.9],[-57,7.9],[-65,7.9])
 // The red walk goes over the little ledge and on to two separated
 // runner mills. Both open towards land across a single wet apron.
 deck('boards',40,8,6,2,quay)
 deck('boards',42,4,52,6,1.75,quay)
 deck('boards',50,28,72,52,1.75)
 for(const x of [42,57]){
  house(x,65,1.75,10,10,Math.PI,1,'mill')
  lot('cargo',x+4,54,1.75,2.8,1.42)
 }
 for(const [x,z] of [[43.6,3],[40.4,14],[43.6,29],[40.4,43],[37,53],[51,59],[63,70]])lamp(x,z)
 path('settler',[37,4],[42,4],[42,57.8],[56,57.8])
}
