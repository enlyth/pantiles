// Local activity windows for the simulation, not advertised opening times.
// Hours are decimal London time. Sunday is 0, Friday and Saturday run late.
export const concertHours=hour=>hour==null||hour>=11&&hour<21
export function venueHours(type,weekday){
  const late=weekday===5||weekday===6?1:0
  switch(type){
    case 'shop':return weekday===0?[10,16]:[9,18]
    case 'cafe':return weekday===0?[9,17]:[8,17]
    case 'pub':return [11.5,23+late]
    case 'restaurant':return [11.5,22.5+late]
    case 'hotel':return [0,24]
  }
}
