import {venueHours} from './townHours.js'

// Share the activity windows with the people in each venue. Premises
// light up before the first arrival and dim gradually after last orders.
// Leave a little security lighting so the rooms remain walkable at night.
const circuits=new Map()
let hour=null,weekday,updateRooms
function power(type){
  if(hour===null)return 1
  if(type==='vacant')return .02
  if(type==='hotel')return 1
  const [opens,closes]=venueHours(type,weekday)
  // A Friday or Saturday midnight close continues into the next day.
  const afterMidnight=hour<1&&venueHours(type,(weekday+6)%7)[1]===24
  const margin=afterMidnight?-hour:Math.min(hour-opens,closes-hour)
  const floor=type==='shop'?.055:.085
  const t=Math.max(0,Math.min(1,1+margin*2))
  return floor+(1-floor)*t*t*(3-2*t)
}
export function shopLight(type){
  if(!circuits.has(type))circuits.set(type,{value:power(type)})
  return circuits.get(type)
}

// The fourth component of the atlas slot is unused by the coordinates.
// Change only this tiny table, keeping the baked volume textures intact.
export function linkRoomLights(table,types){
  const lights=types.map(shopLight)
  updateRooms=()=>{
    const data=table.image.data
    let changed=false
    lights.forEach(({value},index)=>{
      const k=(index+1)*32+11
      if(data[k]===Math.fround(value))return
      data[k]=value
      changed=true
    })
    if(changed)table.needsUpdate=true
  }
  updateRooms()
}

export function setShopHours(localHour,day){
  hour=localHour
  weekday=day
  for(const [type,light] of circuits)light.value=power(type)
  updateRooms?.()
}
