// Cadena House shares the curved Upper Walk datum with No. 22. The raised
// section of the cocktail bar faces London Road at the rear of the building.
export const charlotteX=58.4,charlotteZ=-8.396283783783785,charlotteYaw=-.1260178489692181
export const charlotteLevel=1.726,charlotteWidth=9.67673405052486
export const rise=1.02,landing=-7.46,stair=-5.72,threshold=1.16
const c=Math.cos(charlotteYaw),s=Math.sin(charlotteYaw)
export const charlottePoint=(u,v)=>[charlotteX+u*c+v*s,charlotteZ-u*s+v*c]
export function charlotteHeight(u,v){
  if(v> -threshold){
    const walk=2-(charlotteX+u*c+v*s-35)/60
    return walk+(charlotteLevel-walk)*(-v/threshold)
  }
  if(u<1.148&&v<stair){
    if(v<=landing)return charlotteLevel+rise
    if(u>-.354)return charlotteLevel+rise*(stair-v)/(stair-landing)
  }
  return charlotteLevel
}
export function charlotteFloor(x,z){
  if(x<53.56||x>64.88||z< -21.91||z> -7.77)return null
  const u=(x-charlotteX)*c-(z-charlotteZ)*s,v=(x-charlotteX)*s+(z-charlotteZ)*c
  if(Math.abs(u)>charlotteWidth/2-.048||v>0||v< -12.86)return null
  return charlotteHeight(u,v)
}
export function charlotteInterior(x,z){
  if(x<53.56||x>64.88||z< -21.91||z> -7.77)return 0
  const u=(x-charlotteX)*c-(z-charlotteZ)*s,v=(x-charlotteX)*s+(z-charlotteZ)*c
  if(Math.abs(u)>charlotteWidth/2-.048||v>0||v< -12.86)return 0
  const t=Math.min(1,-v/1.357)
  return t*t*(3-2*t)
}
export function charlotteLabel(x,z){
  const u=(x-charlotteX)*c-(z-charlotteZ)*s,v=(x-charlotteX)*s+(z-charlotteZ)*c
  if(u<1.148&&v<=landing)return 'Indigo Room'
  if(u>1.307&&v< -8.94)return 'The Eden Table'
  return 'Charlotte’s'
}
export function charlotteTiles(x,z){
  const u=(x-charlotteX)*c-(z-charlotteZ)*s,v=(x-charlotteX)*s+(z-charlotteZ)*c
  return u<.681&&v>stair
}
