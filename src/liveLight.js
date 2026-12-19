import {Color,MathUtils} from 'three'

const {smoothstep,lerp}=MathUtils
const tint=(a,b,t)=>new Color(a).lerp(new Color(b),t)
const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))

// Drive the direct light continuously. The existing HDR panoramas and
// precomputed reflection sets supply the closest broad lighting conditions.
export function liveLight(times,live){
  const {altitude:h,phase,cloud,weather,hour}=live
  const {night,dusk,afternoon,day}=times
  // Darken the cloud deck and its diffuse fill together as rain intensifies.
  // Snow keeps the brighter, soft overcast light.
  const rain=weather?.snow?0:weather?.fall??0
  const overcast={...times.overcast}
  if(rain){
    overcast.sky=overcast.sky.map(v=>v*(1-.4*rain))
    overcast.light=overcast.light.map(v=>v*(1-.28*rain))
    overcast.haze=tint(overcast.haze,0x75889a,rain)
  }
  const haze=weather?.fog?.021:.005*(weather?.fall??0)
  const grey=smoothstep(cloud,.23,.98)
  const s={...(phase==='overcast'?overcast:times[phase])}
  // A fixed time keeps its sun direction and lamp schedule in all weather.
  if(h==null){
    s.strength*=1-grey*(phase==='night'?.85:1)
    s.bounce=s.bounce.map(v=>v*(1-grey))
    if(phase==='afternoon'||phase==='day'){
      s.haze=tint(s.haze,overcast.haze,.65*grey)
      s.light=blend(s.light,overcast.light,.55*grey)
    }
    s.fog+=haze
    return s
  }
  const twilight=smoothstep(h,-9,-3)
  const daylight=smoothstep(h,-3,9)
  const high=smoothstep(h,7,30)
  const transmission=(1-grey)*smoothstep(h,0,12)
  const solar=phase!=='night'
  // Stagger the last lights in the rooms above the shops.
  s.awake=hour<5?1-smoothstep(hour+24,21.5,25):smoothstep(hour,5,8)*(1-smoothstep(hour,21.5,25))
  const mix=(key,f=lerp)=>f(f(night[key],dusk[key],twilight),
    f(f(afternoon[key],day[key],high),overcast[key],grey),daylight)
  for(const key of ['scatter','exposure','brightness','glow','indoor','fog'])s[key]=mix(key)
  s.haze=mix('haze',tint)
  s.light=mix('light',blend)
  s.bounce=blend(afternoon.bounce,day.bounce,high).map(v=>v*transmission)
  // Twilight follows the real bearing. Below the horizon keep the night
  // panorama's cool fill separate from the (extinguished) solar key.
  if(solar){
    s.sun=live.sun
    s.key=tint(afternoon.key,day.key,high)
    s.strength=lerp(afternoon.strength,day.strength,high)*transmission
  }else s.strength*=1-.85*grey
  if(phase==='dusk')s.sky=s.sky.map(v=>v*lerp(.58,3.8,smoothstep(h,-6,1)))
  if(phase==='afternoon'||phase==='overcast')s.sky=s.sky.map(v=>v*lerp(.16,1,daylight))
  if(phase==='night')s.sky=s.sky.map(v=>v*lerp(1,2.6,twilight))
  s.fog+=haze
  return s
}
