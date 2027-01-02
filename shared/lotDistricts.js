// Common defaults for the bake and for visitors arriving before the sheets.
const towns=[
 ['crown','High-Anchor',33800,-9150,1400,4000,'human'],
 ['lamp','Stone Keel',-20469,-8148,380,1300,'dwarf'],
 ['saint','Sturgeon’s Gate',-6643,-12531,400,1100,'human'],
 ['elm','Narrow Port',-13493,728,350,900,'human'],
 ['cairn','Hammer Point',-30440,3912,250,650,'dwarf'],
 ['bell','Lothalen',-30694,2679,300,650,'elf'],
 ['oak','Sylhaven',-28075,2910,250,500,'elf'],
 ['thorn','Tusk Water',-28188,3467,220,500,'orc'],
 ['salt','Crown Shore',-2112,-8985,460,1400,'human'],
 ['pine','Valnairia',28745,12663,350,1100,'elf']
]
export function districtAt(x,z){
 for(const [city,name,u,v,inner,outer,people] of towns){
  const d=(x-u)**2+(z-v)**2
  if(d<=outer*outer)return {city,name,tier:d<inner*inner?3:2,paved:true,people}
 }
 return null
}
export const leaveOpen=()=>false
export const dressLot=lot=>lot
