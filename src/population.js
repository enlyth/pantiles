import {venueHours,concertHours} from './townHours.js'
import {soloPlaying} from './bandScore.js'

// The six routes cover Bath Square, the colonnade, Lower Walk, the two
// sides of the bandstand and Market Street. Stagger arrivals and departures.
const walks=[[6.5,21.5],[8.75,18.25],[7.5,19.75],[10,22.75],[11,20.75],[9.5,17.5]]
export function onWalk(i,hour,weekday){
  if(hour==null)return true
  const [start,end]=walks[i]
  const late=(weekday===5||weekday===6)&&i===3
  return hour>=start+(weekday===0?.75:0)&&hour<end+(late?1:0)
}

// Keep people sharing a table together. Each slot is a pair's first rig.
// Front tables stay busy longer than the back booths and counter seats.
export function occupied(slot,hour,weekday){
  if(hour==null)return true
  const [breakfast,tea]=venueHours('cafe',weekday)
  const [lunch,supper]=venueHours('restaurant',weekday)
  const [open,last]=venueHours('pub',weekday)
  const weekend=weekday===0||weekday===6
  const dinner=hour>=18&&hour<supper
  const meals=(hour>=12&&hour<15)||dinner
  switch(slot){
    case 'coffee0':return hour>=breakfast&&hour<tea
    case 'odey0':return hour>=breakfast+.25&&hour<tea-.25
    case 'terrace0':return hour>=breakfast+.5&&hour<16.25
    case 'terrace2':return hour>=(weekend?9.5:10.5)&&hour<16.75
    case 'terrace4':return hour>=12.25&&hour<20
    case 'charlotte0':return meals
    case 'charlotte2':return dinner||weekend&&hour>=12.5&&hour<15
    case 'eden0':return hour>=17.5&&hour<supper
    case 'bank0':return hour>=lunch&&hour<supper
    case 'bank2':return hour>=lunch+.25&&hour<15.5
    case 'vault0':return hour>=17.75&&hour<supper
    case 'fish0':return meals
    case 'fish2':return hour>=18.75&&hour<supper-.5
    case 'oyster0':return hour>=lunch&&hour<14.5||hour>=17.75&&hour<supper
    case 'grey0':return hour>=18&&hour<last
    case 'grey2':return hour>=19.25&&hour<last-.25
    case 'wine0':return hour>=12.5&&hour<last-.5
    case 'wine2':return hour>=18.5&&hour<last-.75
    case 'cellar0':return hour>=17&&hour<last
    case 'sussex0':return hour>=12&&hour<15.25||hour>=18&&hour<last-.5
    case 'pub0':return hour>=open&&hour<last
    case 'regular0':return hour>=16.5&&hour<last-.25
    case 'duke0':return hour>=open+.25&&hour<last-.75
    case 'duke2':return hour>=12.5&&hour<15||hour>=17&&hour<last
    case 'ale0':return hour>=(weekend?13:17.5)&&hour<last-.25
    case 'ragged0':return hour>=open&&hour<last-.25
    case 'taps0':return hour>=17.25&&hour<last
    case 'taproom0':return hour>=12.75&&hour<last
    case 'taproom2':return hour>=(weekend?14:18)&&hour<last-.5
    default:return hour>=open&&hour<last
  }
}

// Sound and animation share one timetable. The sax request can still
// summon the quartet for two bars outside the normal performance.
let live=false,concert=true
const tables=new Map()
export function performanceOn(prefs){return !prefs?.alone&&(concert||soloPlaying())}
export function crowd(room,prefs){
  if(prefs.alone)return 0
  if(!live)return 1
  return Math.sqrt((tables.get(room)??0)/3)
}
export function countGuests(hour,weekday,pairs){
  live=hour!=null
  concert=concertHours(hour)
  tables.clear()
  for(const pair of pairs){
    pair.present=occupied(pair.slot,hour,weekday)
    if(!pair.present)continue
    const key=pair.venue
    tables.set(key,(tables.get(key)??0)+1)
  }
}
