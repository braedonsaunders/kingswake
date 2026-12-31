// One rule for every place: what is solid throws shade, and a place says
// nothing to get it. The sun maps, the open sky above and the crowd all ask
// here. The few things that must not cast say why, once, where they are made.
export function shades(object,material=object.material){
 if(object.userData.noShade)return false
 const m=Array.isArray(material)?material[0]:material
 return !!m&&m.visible!==false&&!m.transparent&&m.depthWrite!==false&&m.colorWrite!==false
}
