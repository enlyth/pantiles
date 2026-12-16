// Ground-floor coordinates for No. 44. Positive u runs along the fascia to
// the right. Negative v leads from the colonnade towards London Road.
export const raggedX=10.005,raggedZ=-10.270519287833828,raggedWidth=4.610182660664633
export const raggedLevel=2.116,raggedDepth=13.96,raggedYaw=.008901842008279608
const c=Math.cos(raggedYaw),s=Math.sin(raggedYaw)
export const raggedPoint=(u,v)=>[raggedX+u*c+v*s,raggedZ-u*s+v*c]
export function raggedFloor(x,z){
  if(x<7.53||x>12.35||z> -10.215||z< -24.32)return
  const u=(x-raggedX)*c-(z-raggedZ)*s,v=(x-raggedX)*s+(z-raggedZ)*c
  if(Math.abs(u)>2.262||v>0||v< -raggedDepth)return
  if(v<=-.642)return raggedLevel
  const walk=2.1-(x-5)/300
  return walk+(raggedLevel-walk)*(-v/.642)
}
export function raggedInterior(x,z){
  const u=(x-raggedX)*c-(z-raggedZ)*s,v=(x-raggedX)*s+(z-raggedZ)*c
  if(v>-.00001||Math.abs(u)>2.284||v< -raggedDepth)return 0
  const t=Math.max(0,Math.min(1,-v/1.35))
  return t*t*(3-2*t)
}
