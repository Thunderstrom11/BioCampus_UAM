// Las coordenadas coinciden con modelado/base_cartografica.json. X apunta al este y Z al sur en el visor.
export const puntoPlano=(lat:number,lon:number)=>({x:(lon+86.26)*850/.0056,y:(12.1111-lat)*850/.0056})
export const posicionLocal=(lat:number,lon:number)=>({x:(lon-(-86.26+.0056*398/850))*108855,z:((12.1111-.0056*461/850)-lat)*110623})
export const coordenadasLocales=(x:number,z:number)=>({latitud:Number(((12.1111-.0056*461/850)-z/110623).toFixed(6)),longitud:Number(((-86.26+.0056*398/850)+x/108855).toFixed(6))})
function lugar(px:number,py:number,radio:number,alfa:number,beta:number,y:number){
  return {lat:12.1111-py*.0056/850,lon:-86.26+px*.0056/850,radio,alfa,beta,y}
}
export const referencias={
  general:lugar(396,465,490,.99,.85,2), arboretum:lugar(348,645,153,1.12,.95,2.5),
  copernico:lugar(447,563,100,.94,1.12,7), deportes:lugar(247,482,231,2.16,.90,2),
  edificioM:lugar(451,407,108,-3.02,1.12,5.7),
  acceso:lugar(513,239,99,.92,1.08,2)
}
export const tipoPorte=(n:string)=>{
 if(n==='Pino')return 'Pino';if(['Genízaro','Guanacaste negro','Guanacaste blanco','Ceiba','Ceibón'].includes(n))return 'Aparasolada'
 if(['Mango','Aguacate','Guayaba','Laurel de la India'].includes(n))return 'Frutal'
 if(['Roble','Macuelizo'].includes(n))return 'FlorRosada';if(n==='Cañafístola')return 'FlorDorada'
 if(['Eucalipto','Laurel','Cedro real'].includes(n))return 'Columnar'
 if(['Guarumo','Marango','Leucaena','Chilca'].includes(n))return 'Pionera';return 'Frondosa'
}
