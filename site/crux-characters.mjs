// Persistent slot identity, shared by the workshop and the roster.
export const cruxCharacters=Object.freeze([
 ['Safran','Top hat','#ffc253'],
 ['Cobalt','Cap','#88c1ff'],
 ['Mauve','Glasses','#c6a9ff'],
 ['Pêche','Headband','#ff9daa'],
 ['Sable','Helmet','#f8eaca'],
 ['Menthe','Satchel','#62e6d2']
].map(([name,accessory,color],index)=>Object.freeze({id:index+1,name,accessory,color,atlas:'v5-a'+index})));
export const cruxFrame=(actorIndex,frame)=>cruxCharacters[actorIndex].atlas+'-'+frame;
