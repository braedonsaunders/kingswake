// Québécois people around the lake: name recognition and reactive shout voices.
const FR_SURNAMES=new Set([
 'Tremblay','Gagné','Gagne','Dufour','Bouchard','Royer','Pelletier','Larocque','Roy','Blais','Duval',
 'Gauthier','Lavoie','Fortin','Gagnon','Bélanger','Belanger','Ouellet','Ouellette','Leduc','Caron',
 'Desjardins','Pilon','Mercier','Dagenais','Aubin','Bernier','Girard','Villeneuve','Martel','Beaulieu',
 'Beaudoin','Desrosiers','Lépine','Lepine','Vachon','Côté','Cote','Thibodeau','Boudreau','Morin',
 'Arsenault','Paquette','Beauchamp','Charest','Poirier','Lefebvre','Sabourin','Proulx','Thibault',
 'Verret','Larose','Brisson','Labelle','Dubeau','Morissette','Tessier','Turcotte','Rochon',
 'Charbonneau','Simard','Charron','Couture','Ducharme','Lachance','Savard','Landry','Gendron',
 'Hamelin','Deschamps','Robitaille','Lajeunesse','St-Pierre','Charette','Marchand','Courtois',
 'Leblanc','Cloutier','Lemieux','Picard','Tanguay','Vézina','Vezina','Lapointe','Lévesque','Levesque',
 'Perron','Bédard','Bedard','Nadeau','Paradis','Piché','Piche','Tanguay','Dubois','Moreau','Fournier',
 'Béliveau','Beliveau','Goulet','Hamel','Lacroix','Plante','Gravel','Lafleur','Pellerin','Hébert',
 'Gervais','Drouin','Guay','Langlois','Bilodeau','Perreault','Allard','Bérubé','Giroux','Gosselin',
 'Trudel','Boulanger','Dion','Dionne','Grenier','Lavigne','Marceau','Ménard','Parent','Poulin',
 'Rousseau','Séguin','Thériault','Turgeon','Lafrance','Demers','Chouinard','Corriveau','Coulombe',
 'Dallaire','Duchesne','Filion','Fontaine','Gaudet','Houle','Lalonde','Lambert','Laporte','Larivière',
 'Larouche','Latour','Laurin','Lauzon','Lebel','Leclerc','Legault','Lemay','Lessard','Michaud',
 'Monette','Noël','Normand','Pageau','Papineau','Payette','Plamondon','Racine','Renaud','Richard',
 'Rioux','Rivard','Robichaud','Robillard','Rondeau','Rouleau','Samson','Saucier','Talbot','Tardif',
 'Trépanier','Trottier','Veilleux','Vigneault','Chabot','Blanchard','Archambault','Barrette','Beaupré',
 'Bélisle','Bisson','Boily','Bois','Bourque','Boutin','Brault','Brochu','Brodeur','Brunet','Cadieux','Campeau',
 'Cantin','Cardinal','Carrier','Castonguay','Champagne','Chaput','Chartier','Chartrand','Chevalier',
 'Choquette','Clément','Comeau','Cormier','Cousineau','Coutu','Cyr','Daigle','Daoust','Delisle',
 'Desbiens','Deslauriers','Desmarais','Després','Doiron','Doré','Doucet','Doyon','Drapeau','Dubé',
 'Dufresne','Dugas','Duguay','Duhamel','Dumas','Dumont','Dupont','Dupré','Dupuis','Duquette','Durand',
 'Durocher','Dussault','Émond','Éthier','Falardeau','Faucher','Ferland','Fiset','Fleury','Forest',
 'Forget','Fortier','Fréchette','Frenette','Garneau','Gaudreau','Gauvin','Gélinas','Giguère','Gingras',
 'Godbout','Godin','Grégoire','Grondin','Groulx','Guérin','Guillemette','Guimond','Héroux','Houde',
 'Huard','Hudon','Huot','Jobin','Jodoin','Joly','Julien','Juneau','Laberge','Labonté','Labrecque',
 'Labrie','Lacasse','Lachapelle','Lacombe','Ladouceur','Laflamme','Lafond','Laforest','Laframboise',
 'Lafrenière','Lagacé','Lajoie','Laliberté','Lamarche','Lamontagne','Lamoureux','Langevin','Lanthier',
 'Lapierre','Laplante','Laroche','Lavallée','Lavergne','Lebeau','Lebrun','Leclair','Légaré','Léger',
 'Lemelin','Lemire','Lemoine','Lepage','Leroux','Lesage','Létourneau','Levasseur','Léveillé','Lizotte',
 'Loiselle','Lortie','Lussier','Maheu','Mailhot','Mailloux','Maisonneuve','Maltais','Marcotte','Marcoux',
 'Marois','Martineau','Massé','Massicotte','Masson','Mathieu','Matte','Melançon','Messier','Métivier',
 'Meunier','Miron','Moisan','Morel','Morency','Morneau','Nadon','Nantel','Naud','Neveu','Ouimet',
 'Pagé','Paquet','Paquin','Paré','Patenaude','Patry','Péloquin','Pépin','Perrier','Petit','Phaneuf',
 'Pichette','Pigeon','Pinard','Pineau','Plourde','Poisson','Poitras','Potvin','Pouliot','Prévost',
 'Primeau','Provencher','Provost','Prudhomme','Quesnel','Quirion','Racicot','Rainville','Rancourt',
 'Ranger','Raymond','Rémillard','Rhéaume','Ricard','Richer','Riel','Riendeau','Riopel','Roberge',
 'Robert','Rochefort','Rochette','Rodrigue','Roussel','Routhier','Roux','Ruel','St-Amour','St-Cyr',
 'St-Denis','St-Gelais','St-Germain','St-Hilaire','St-Jacques','St-Jean','St-Laurent','St-Louis',
 'St-Martin','St-Onge','Sauvé','Savoie','Sénécal','Sévigny','Sicard','Simoneau','Sirois','Soucy',
 'Sylvestre','Taillon','Tellier','Tétreault','Therrien','Thivierge','Touchette','Toupin','Tourangeau',
 'Tourigny','Tousignant','Trahan','Trudeau','Turcot','Turmel','Valiquette','Vallée','Vallières',
 'Valois','Vandal','Vanier','Veillette','Venne','Vermette','Verreault','Verville','Viau','Viens',
 'Vincent','Voyer'
])
const NON_FR=/[äöÄÖšŠčČ]|Mäki|Väinö|Kovač|Koskinen|Korhonen|Virtanen|Laine|Niemi|Harju|Lehto|Salo|Dunlop|Pelton|Henderson|Shaw|Fraser|Mercer|Stone|Dewar|Goss|Bray|Ross|McTavish|Burbidge/
const hash=s=>[...String(s||'')].reduce((n,c)=>(n*31+c.codePointAt(0))%1000003,7)

export function isFrenchName(name){
 if(!name||NON_FR.test(name))return false
 const clean=String(name).replace(/["“”]/g,'').trim()
 if(clean==='Jos Martin')return true
 const parts=clean.split(/\s+/),last=parts[parts.length-1]
 if(FR_SURNAMES.has(last))return true
 return /[éèêëçôîïâùûüàÉÈÊËÇÔÎÏÂ]/.test(clean)
}
export function isPriest(person){
 const text=(person?.name||'')+' '+(typeof person?.role==='string'?person.role:'')
 return /\b(Father|Abbé|Père|priest|curé)\b/i.test(text)
}
export function qcBarkVoice(person){
 if(!person||!isFrenchName(person.name))return null
 if((person.age??30)<13||isPriest(person))return null
 const man=/^m/i.test(person.sex||'m'),h=hash(person.name)
 if(man)return (person.age??35)>=48||/cranky|grumpy|crusty|dry|sarcastic|blunt|stubborn|gruff/i.test(person.temper||'')?'qc-don':h%2?'qc-felix':'qc-don'
 return /sharp|fierce|tart|feisty|sly|blunt/i.test(person.temper||'')?'qc-kasandra':h%2?'qc-maude':'qc-kasandra'
}
