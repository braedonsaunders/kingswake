// The local +z axis points at the road or landing. Measurements here
// drive the scenery, the firing lines and the patrols.
export const sizes=['Camp','Hideout','Stronghold']
export const outlawPlaces=[]
const names=['Kit Glover','Hester Bale','Seth Crow','Bea Scriven','Abel Flint','Nell Pike','Miles Tasker','Beth March','Walt Kerr','Jem Vane','Will Crimp','May Lowe','Isaac Penn','Tom Leek','Hugh Fenn','Molly Locke','Nate Dow','Elsie Bray','Gus Hart','Bess Cray','Alfred King','Mara Stubbs','Albin Carr']
export const leader=(c,round=0)=>names[(c.seed+round*7)%names.length]
export function takings(c,round=0){
 const i=c.seed+round,n=c.size+1
 const goods={...c.reward,powder:n+1+i%3,shot:3*n+i%4}
 goods[['gunparts','dressing','oil','smokepot'][i%4]]=n
 const rare=i%4===2||c.size===2
 return {goods,marks:9+4*c.rank+5*c.size+i%5,weapon:rare?['knife','maul','boardingaxe','steel','spear'][i%5]:null}
}
export function campSite(row,at,ports){
 const [kind,size,name,story,prize,trade,party,objects,posts]=row
 const [x,z,facing,radius]=at,d=p=>Math.hypot(p.x-x,p.z-z)
 const port=ports.reduce((a,b)=>d(a)<d(b)?a:b)
 const rank=Math.min(3,Math.floor(d(ports[0])/14500)+size)
 const seed=[...kind].reduce((s,k)=>s*31%10007+k.charCodeAt(0),7)
 const members=party.split(' '),bell=[-4.2,2.4],reserve=Math.min(size+1,members.length-2)
 return {id:'den-'+kind,kind,size,name,story,prize,port,rank,seed,members,bell,reserve,objects,posts,
  x,z,facing,radius,effect:'Recovered goods sell at the harbour',reward:{[trade]:3+rank+size}}
}
export function blockedBy(c,u,v,y,shot,state){
 for(const [kind,x,z,w,d,h] of c.objects){
  if(kind==='powder'&&state?.blown||!w)continue
  const pad=shot?0:.28
  if(Math.abs(x-u)<w/2+pad&&Math.abs(z-v)<d/2+pad&&y<h+(shot?0:.08))return kind
 }
}
// Only the roster changes on the next occupation. No building pops
// through a tree or through a traveller who was there yesterday.
export function duty(c,index,round){
 const at=c.posts[(index+round)%c.posts.length]
 return {x:at[0],z:at[1],toX:at[2]??at[0],toZ:at[3]??at[1],task:at[4]}
}
