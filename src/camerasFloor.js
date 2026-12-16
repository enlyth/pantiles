// Ground floor of No. 22 in the same frame as the colonnade. The vestibule
// rises from the gently sloping Upper Walk to the level hardwood floor.
export const shopX=67.1,shopZ=-7.294087837837838,shopYaw=-.1260178489692181
export const shopLevel=1.555,shopWidth=7.862346416051449,entrance=1.42
const c=Math.cos(shopYaw),s=Math.sin(shopYaw)
export const cameraPoint=(u,v)=>[shopX+c*u+s*v,shopZ-s*u+c*v]
export function cameraFloor(x,z){
  if(x<63||x>73||z> -6.77||z< -20.8)return
  const u=(x-shopX)*c-(z-shopZ)*s,v=(x-shopX)*s+(z-shopZ)*c
  if(Math.abs(u)>shopWidth/2-.084||v>0||v< -12.98)return
  if(v<=-entrance)return shopLevel
  // Only the central ramp is accessible within the front window line.
  const street=1.50-.14*(x-65)/6
  return street+(shopLevel-street)*(-v/entrance)
}
// Keep audio local to the through-shop. The fade is centred on the inner
// door jamb, leaving the shop windows and the passage in the street mix.
export function cameraInterior(x,z){
  if(x<63||x>73||z> -6.77||z< -20.8)return 0
  const u=(x-shopX)*c-(z-shopZ)*s,v=(x-shopX)*s+(z-shopZ)*c
  if(Math.abs(u)>3.71||v< -12.18)return 0
  const f=Math.max(0,Math.min(1,(-v-entrance)/1.27+.5))
  return f*f*(3-2*f)
}
