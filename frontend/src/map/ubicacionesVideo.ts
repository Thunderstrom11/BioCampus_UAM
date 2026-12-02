// Referencias visuales provisionales. El censo original y las altas visuales se distinguen.
type ReferenciaVideo={observacion:string;zona:string;tiempo:string;fotograma:number;latitud:number;longitud:number;porteObservado?:string;altaVisual?:boolean;alturaEstimada?:boolean}
const referencias:Record<number,ReferenciaVideo>={
  "201": {
    "observacion": "E-01",
    "zona": "Lateral exterior del edificio E",
    "tiempo": "00:04.892",
    "fotograma": 147,
    "latitud": 12.109084,
    "longitud": -86.257171
  },
  "325": {
    "observacion": "E-02",
    "zona": "Lateral exterior del edificio E",
    "tiempo": "01:00.506",
    "fotograma": 1816,
    "latitud": 12.108822,
    "longitud": -86.257157
  },
  "16": {
    "observacion": "M-01",
    "zona": "Franja del patio entre M y 0724",
    "tiempo": "05:04.770",
    "fotograma": 9072,
    "latitud": 12.10844,
    "longitud": -86.257213
  },
  "17": {
    "observacion": "M-02",
    "zona": "Franja del patio entre M y 0724",
    "tiempo": "05:07.168",
    "fotograma": 9144,
    "latitud": 12.108438,
    "longitud": -86.257084
  },
  "18": {
    "observacion": "M-03",
    "zona": "Franja del patio entre M y 0724",
    "tiempo": "05:09.503",
    "fotograma": 9214,
    "latitud": 12.108436,
    "longitud": -86.256882
  },
  "475": {
    "observacion": "M-04",
    "zona": "Franja del patio entre M y 0724",
    "tiempo": "05:10.903",
    "fotograma": 9256,
    "latitud": 12.10844,
    "longitud": -86.256772
  },
  "309": {
    "observacion": "P-01",
    "zona": "Plaza y extremo occidental del M",
    "tiempo": "02:48.215",
    "fotograma": 5030,
    "latitud": 12.108343,
    "longitud": -86.257415
  },
  "445": {
    "observacion": "P-02",
    "zona": "Plaza y extremo occidental del M",
    "tiempo": "03:20.302",
    "fotograma": 5992,
    "latitud": 12.108438,
    "longitud": -86.257424
  },
  "501": {
    "observacion": "P-03",
    "zona": "Plaza y extremo occidental del M",
    "tiempo": "03:50.321",
    "fotograma": 6893,
    "latitud": 12.108578,
    "longitud": -86.257424
  },
  "94": {
    "observacion": "J-01",
    "zona": "Jardín del paso occidental y zona de servicios",
    "tiempo": "06:02.033",
    "fotograma": 10772,
    "latitud": 12.108126,
    "longitud": -86.257727
  },
  "95": {
    "observacion": "J-02",
    "zona": "Jardín del paso occidental y zona de servicios",
    "tiempo": "06:03.699",
    "fotograma": 10822,
    "latitud": 12.108117,
    "longitud": -86.257626
  },
  "159": {
    "observacion": "J-03",
    "zona": "Jardín del paso occidental y zona de servicios",
    "tiempo": "06:07.036",
    "fotograma": 10922,
    "latitud": 12.108126,
    "longitud": -86.257525
  },
  "245": {
    "observacion": "J-04",
    "zona": "Jardín del paso occidental y zona de servicios",
    "tiempo": "06:08.469",
    "fotograma": 10965,
    "latitud": 12.10809,
    "longitud": -86.257442
  },
  "202": {
    "observacion": "N-01",
    "zona": "Franja de árboles junto al estacionamiento del recorrido",
    "tiempo": "07:32.440",
    "fotograma": 13485,
    "latitud": 12.108569,
    "longitud": -86.257727
  },
  "248": {
    "observacion": "N-02",
    "zona": "Franja de árboles junto al estacionamiento del recorrido",
    "tiempo": "08:12.273",
    "fotograma": 14681,
    "latitud": 12.108623,
    "longitud": -86.25758
  },
  "506": {
    "observacion": "N-03",
    "zona": "Franja de árboles junto al estacionamiento del recorrido",
    "tiempo": "08:16.866",
    "fotograma": 14819,
    "latitud": 12.108578,
    "longitud": -86.257479
  },
  "488": {
    "observacion": "E-03",
    "zona": "Lateral exterior E",
    "tiempo": "00:04.892",
    "fotograma": 147,
    "latitud": 12.109184,
    "longitud": -86.257167,
    "porteObservado": "Frondosa"
  },
  "251": {
    "observacion": "E-04",
    "zona": "Lateral exterior E",
    "tiempo": "00:06.024",
    "fotograma": 181,
    "latitud": 12.108994,
    "longitud": -86.257167,
    "porteObservado": "Frondosa"
  },
  "160": {
    "observacion": "E-05",
    "zona": "Lateral exterior E",
    "tiempo": "00:28.329",
    "fotograma": 850,
    "latitud": 12.108919,
    "longitud": -86.257203,
    "porteObservado": "Frondosa"
  },
  "456": {
    "observacion": "E-06",
    "zona": "Lateral exterior E",
    "tiempo": "01:19.572",
    "fotograma": 2388,
    "latitud": 12.108714,
    "longitud": -86.257157,
    "porteObservado": "Frondosa"
  },
  "96": {
    "observacion": "M-05",
    "zona": "Patio entre M y 0724",
    "tiempo": "02:20.524",
    "fotograma": 4199,
    "latitud": 12.10843,
    "longitud": -86.257292,
    "porteObservado": "Columnar"
  },
  "97": {
    "observacion": "M-06",
    "zona": "Patio entre M y 0724",
    "tiempo": "02:22.022",
    "fotograma": 4244,
    "latitud": 12.108434,
    "longitud": -86.257004,
    "porteObservado": "Columnar"
  },
  "98": {
    "observacion": "M-07",
    "zona": "Patio entre M y 0724",
    "tiempo": "02:26.489",
    "fotograma": 4378,
    "latitud": 12.108418,
    "longitud": -86.256747,
    "porteObservado": "Columnar"
  },
  "457": {
    "observacion": "J-05",
    "zona": "Jardín occidental y servicios",
    "tiempo": "05:51.112",
    "fotograma": 10444,
    "latitud": 12.108171,
    "longitud": -86.257451,
    "porteObservado": "Frondosa"
  },
  "161": {
    "observacion": "J-06",
    "zona": "Jardín occidental y servicios",
    "tiempo": "05:54.008",
    "fotograma": 10531,
    "latitud": 12.108045,
    "longitud": -86.257727,
    "porteObservado": "Frondosa"
  },
  "99": {
    "observacion": "J-07",
    "zona": "Jardín occidental y servicios",
    "tiempo": "05:55.905",
    "fotograma": 10588,
    "latitud": 12.108045,
    "longitud": -86.257626,
    "porteObservado": "Frondosa"
  },
  "100": {
    "observacion": "J-08",
    "zona": "Jardín occidental y servicios",
    "tiempo": "06:09.971",
    "fotograma": 11010,
    "latitud": 12.108045,
    "longitud": -86.257525,
    "porteObservado": "Frondosa"
  },
  "366": {
    "observacion": "J-09",
    "zona": "Jardín occidental y servicios",
    "tiempo": "06:29.130",
    "fotograma": 11585,
    "latitud": 12.108,
    "longitud": -86.257461,
    "porteObservado": "Frutal"
  },
  "320": {
    "observacion": "J-10",
    "zona": "Jardín occidental y servicios",
    "tiempo": "06:29.130",
    "fotograma": 11585,
    "latitud": 12.107991,
    "longitud": -86.257506,
    "porteObservado": "Frutal"
  },
  "321": {
    "observacion": "J-11",
    "zona": "Jardín occidental y servicios",
    "tiempo": "06:29.130",
    "fotograma": 11585,
    "latitud": 12.107991,
    "longitud": -86.25758,
    "porteObservado": "Frutal"
  },
  "252": {
    "observacion": "N-04",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:31.441",
    "fotograma": 13455,
    "latitud": 12.108693,
    "longitud": -86.257795,
    "porteObservado": "Frondosa"
  },
  "318": {
    "observacion": "N-05",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:41.136",
    "fotograma": 13746,
    "latitud": 12.108812,
    "longitud": -86.257793,
    "porteObservado": "Frondosa"
  },
  "458": {
    "observacion": "N-06",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:41.136",
    "fotograma": 13746,
    "latitud": 12.108945,
    "longitud": -86.257791,
    "porteObservado": "Frondosa"
  },
  "459": {
    "observacion": "N-07",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:42.836",
    "fotograma": 13797,
    "latitud": 12.109075,
    "longitud": -86.257791,
    "porteObservado": "Frondosa"
  },
  "319": {
    "observacion": "N-08",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:57.079",
    "fotograma": 14225,
    "latitud": 12.108732,
    "longitud": -86.257582,
    "porteObservado": "Frondosa"
  },
  "350": {
    "observacion": "N-09",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:57.079",
    "fotograma": 14225,
    "latitud": 12.108885,
    "longitud": -86.25758,
    "porteObservado": "Frondosa"
  },
  "460": {
    "observacion": "N-10",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "08:08.507",
    "fotograma": 14568,
    "latitud": 12.109051,
    "longitud": -86.257577,
    "porteObservado": "Frondosa"
  },
  "351": {
    "observacion": "N-11",
    "zona": "Franja del estacionamiento y jardín norte",
    "tiempo": "07:28.576",
    "fotograma": 13369,
    "latitud": 12.109175,
    "longitud": -86.257452,
    "porteObservado": "Frondosa"
  },
  "533": {
    "observacion": "PA-01",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.10865,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "534": {
    "observacion": "PA-02",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.108732,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "535": {
    "observacion": "PA-03",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:51.856",
    "fotograma": 1556,
    "latitud": 12.108813,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "536": {
    "observacion": "PA-04",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.108894,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "537": {
    "observacion": "PA-05",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.108976,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "538": {
    "observacion": "PA-06",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.109057,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "539": {
    "observacion": "PA-07",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.109139,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "540": {
    "observacion": "PA-08",
    "zona": "Palmeras del lateral E",
    "tiempo": "00:55.973",
    "fotograma": 1680,
    "latitud": 12.10922,
    "longitud": -86.257213,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "541": {
    "observacion": "PA-09",
    "zona": "Palmeras del patio interior",
    "tiempo": "02:20.524",
    "fotograma": 4199,
    "latitud": 12.10843,
    "longitud": -86.257329,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "542": {
    "observacion": "PA-10",
    "zona": "Palmeras del patio interior",
    "tiempo": "02:22.022",
    "fotograma": 4244,
    "latitud": 12.108424,
    "longitud": -86.256698,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "543": {
    "observacion": "PA-11",
    "zona": "Palmeras del laboratorio",
    "tiempo": "07:45.434",
    "fotograma": 13875,
    "latitud": 12.10837,
    "longitud": -86.257672,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  },
  "544": {
    "observacion": "PA-12",
    "zona": "Palmeras del laboratorio",
    "tiempo": "07:50.413",
    "fotograma": 14025,
    "latitud": 12.108479,
    "longitud": -86.257672,
    "porteObservado": "Palmera",
    "altaVisual": true,
    "alturaEstimada": true
  }
}
export function referenciaVideo(id:number){return referencias[id]}
export function ubicacionDesdeVideo(a:{id:number;latitud?:number;longitud?:number}){
 const r=referencias[a.id]
 if(!r||a.latitud==null||a.longitud==null)return undefined
 return Math.hypot((a.latitud-r.latitud)*110623,(a.longitud-r.longitud)*108855)<=.8?r:undefined
}
