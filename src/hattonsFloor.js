// No. 38 uses the frame of the Upper Walk colonnade. The narrow oak
// threshold reconciles the street crossfall and the level café floor.
export const hattonsX=23.15,hattonsZ=-10.387537091988131,hattonsYaw=.008901842008279608
export const hattonsLevel=2.08,hattonsWidth=6.300249623034096
const c=Math.cos(hattonsYaw),s=Math.sin(hattonsYaw)
export const hattonsPoint=(u,v)=>[hattonsX+u*c+v*s,hattonsZ-u*s+v*c]
export const threshold=.664
export function hattonsFloor(x,z){
  if(x<19.82||x>26.39||z> -10.309||z< -22.5)return
  const u=(x-hattonsX)*c-(z-hattonsZ)*s,v=(x-hattonsX)*s+(z-hattonsZ)*c
  if(Math.abs(u)>hattonsWidth/2-.056||v>0||v< -11.97)return
  if(v<=-threshold)return hattonsLevel
  const walk=2.1-(x-5)/300
  return walk+(hattonsLevel-walk)*(-v/threshold)
}
export function hattonsInterior(x,z){
  if(x<19.82||x>26.39||z> -10.309||z< -22.5)return 0
  const u=(x-hattonsX)*c-(z-hattonsZ)*s,v=(x-hattonsX)*s+(z-hattonsZ)*c
  if(Math.abs(u)>3.098||v< -11.93)return 0
  const t=Math.min(1,Math.max(0,-v/1.176))
  return t*t*(3-2*t)
}
