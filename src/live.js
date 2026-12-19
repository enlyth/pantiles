// Survey origin and rotation from scripts/geo.py. Positive X follows the
// promenade NE, positive Z crosses it to the SE. Never use visitor location.
const latitude=51.12603,longitude=.25776
const rad=Math.PI/180
const {sin,cos,atan2,asin,sqrt}=Math
export function horizontal(east,north){
  return [(4*east+5*north)/sqrt(41),(5*east-4*north)/sqrt(41)]
}

// US Naval Observatory, Computing Approximate Solar Coordinates.
// Work in UTC throughout. BST changes local opening hours, never the sun.
export function solarPosition(ms){
  const days=ms/86400000-10957.5
  const anomaly=(357.529+.98560028*days)*rad
  const mean=280.459+.98564736*days
  const lambda=(mean+1.915*sin(anomaly)+.020*sin(2*anomaly))*rad
  const tilt=(23.439-.00000036*days)*rad
  const dec=asin(sin(tilt)*sin(lambda))
  const ra=atan2(cos(tilt)*sin(lambda),cos(lambda))
  const angle=(280.46061837+360.98564736629*days+longitude)*rad-ra
  const lat=latitude*rad
  const east=-cos(dec)*sin(angle)
  const north=sin(dec)*cos(lat)-cos(dec)*cos(angle)*sin(lat)
  const up=sin(dec)*sin(lat)+cos(dec)*cos(angle)*cos(lat)
  const [x,z]=horizontal(east,north)
  return {sun:[x,up,z],altitude:asin(up)/rad,azimuth:(atan2(east,north)/rad+360)%360}
}

const london=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export function townTime(ms){
  const p=Object.fromEntries(london.formatToParts(ms).map(({type,value})=>[type,value]))
  const zone=+p.hour===new Date(ms).getUTCHours()?'GMT':'BST'
  return {hour:+p.hour,minute:+p.minute,
    weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),
    label:p.hour+':'+p.minute+' '+zone}
}

const fields=['temperature_2m','weather_code','cloud_cover','precipitation','wind_speed_10m','wind_direction_10m']
const forecast='https://api.open-meteo.com/v1/forecast?latitude='+latitude+'&longitude='+longitude+
  '&current='+fields.join(',')+'&timeformat=unixtime'
const cacheKey='pantiles-weather-v1'
export const interval=15*60000
export function conditions(raw,now){
  if(!raw||!['time',...fields].every(k=>Number.isFinite(raw[k])))return null
  const {time,weather_code:code,temperature_2m:temperature,cloud_cover,precipitation,
    wind_speed_10m:wind,wind_direction_10m:bearing}=raw
  if(time*1000>now+interval||time*1000<now-4*interval||code<0||code>99||
    cloud_cover<0||cloud_cover>100||precipitation<0||wind<0||wind>360||bearing<0||bearing>360)return null
  const fog=code===45||code===48
  const snow=code>=71&&code<=77||code===85||code===86
  const wet=code>=51||precipitation>0
  const label=code>=95?'Thunderstorms':snow?'Snow':code>=80?'Showers':code>=61?'Rain':
    code>=51?'Drizzle':fog?'Fog':wet?'Light rain':['Clear','Mostly clear','Partly cloudy','Overcast'][code]
  if(!label)return null
  return {time:time*1000,temperature,label,wind,bearing,fog,snow,
    cloud:Math.max(cloud_cover/100,fog?1:wet?.85:0),
    fall:wet?Math.min(1,.14+Math.sqrt(precipitation)*.85+(code>=61?.16:0)):0}
}
export function cachedWeather(now){
  try{return conditions(JSON.parse(localStorage.getItem(cacheKey)),now)}catch{return null}
}
export async function fetchWeather(signal){
  const response=await fetch(forecast,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('Weather unavailable')
  const {current}=await response.json()
  const weather=conditions(current,Date.now())
  if(!weather)throw Error('Missing or stale weather')
  try{localStorage.setItem(cacheKey,JSON.stringify(current))}catch{}
  return weather
}

export const manualTimes=['day','afternoon','dusk','night']
export const weatherPresets={
  clear:{label:'Clear',cloud:0,fall:0},
  cloudy:{label:'Cloudy',cloud:.94,fall:0},
  rain:{label:'Rain',cloud:1,fall:.86,wind:15,bearing:230,snow:false},
  snow:{label:'Snow',cloud:.93,fall:.72,wind:6,bearing:50,snow:true},
  fog:{label:'Fog',cloud:1,fall:0,fog:true,wind:2}
}
export function environment(now,time,weather){
  if(time==='live')return liveScene(now,weather)
  const cloud=weather?.cloud??0
  const phase=time==='day'&&cloud>=.78?'overcast':time
  return {phase,cloud,weather}
}

export function liveScene(now,weather){
  const {sun,altitude,azimuth}=solarPosition(now)
  const cloud=weather?.cloud??0
  const phase=altitude< -6?'night':altitude<1?'dusk':cloud>=.78?'overcast':altitude<16?'afternoon':'day'
  const {hour,minute}=townTime(now)
  return {phase,sun,altitude,azimuth,cloud,weather,hour:hour+minute/60}
}
