// Survey endpoints matching the existing No. 17 and No. 19 façades.
// Local +X is right when facing a frontage. Negative Z leads indoors.
export const dukeAngle=Math.PI-Math.atan2(.35,6.6)
export const fishAngle=Math.PI-Math.atan2(.25,6.7)
export const dukeHalf=Math.hypot(6.6,.35)/2,fishHalf=Math.hypot(6.7,.25)/2
export const dukeLevel=1.12354579,fishLevel=.977253976
export const sideDoor=13.1*.682,stepRun=.734
const c=Math.cos(dukeAngle),s=Math.sin(dukeAngle)
const a=Math.cos(fishAngle),b=Math.sin(fishAngle)
const clip=dukeHalf-1.16
const ramp=(x,y,z)=>Math.max(0,Math.min(1,(x-y)/(z-y)))
const blend=f=>f*f*(3-2*f)

export const dukePoint=(u,v)=>[47+c*u+s*v,4.785-s*u+c*v]
export const fishPoint=(u,v)=>[34.75+a*u+b*v,8.375-b*u+a*v]
export const cornerPoint=(u,v)=>dukePoint(dukeHalf-.58+(u+v)*Math.SQRT1_2,-.58+(v-u)*Math.SQRT1_2)
export const terracePoint=(u,v)=>dukePoint(dukeHalf+v,-sideDoor-u)

export function dukeFloor(x,z){
  if(x<41.85||x>50.42||z<4.45||z>18.1)return null
  const u=c*(x-47)-s*(z-4.785),v=s*(x-47)+c*(z-4.785)
  const front=(u+v-clip)*Math.SQRT1_2
  const side=u-dukeHalf
  if(Math.abs(v+sideDoor)<.792&&side>-.015&&side<stepRun+.205){
    // Two low stone treads. Interpolate through the nosings so eye and
    // footsteps move continuously between the sloping terrace and bar.
    const outside=.799+.037*(v+sideDoor)
    return dukeLevel+(outside-dukeLevel)*ramp(side,.365,stepRun+.175)
  }
  if(Math.abs(u-v-dukeHalf)<1.143&&front>=-.159&&front<.277){
    return dukeLevel+(1.103-.015*(u-v-dukeHalf)-dukeLevel)*ramp(front,-.159,.277)
  }
  if(Math.abs(u)>dukeHalf||v>0||v< -13.1||front>0)return null
  return dukeLevel
}

export function dukeInterior(x,z){
  if(x<41.85||x>50.42||z<4.45||z>18.1)return 0
  const u=c*(x-47)-s*(z-4.785),v=s*(x-47)+c*(z-4.785)
  const door=(u+v-clip)*Math.SQRT1_2
  if(Math.abs(v+sideDoor)<.83&&u>dukeHalf-1.2)return blend(ramp(dukeHalf-u,-.51,1.18))
  if(Math.abs(u-v-dukeHalf)<1.2&&door> -1.2)return blend(ramp(-door,-.4,1.11))
  return Math.abs(u)<dukeHalf&&v<0&&v> -13.1&&door<0?1:0
}

export function fishFloor(x,z){
  if(x<31||x>38.21||z<7.96||z>16.82)return null
  const u=a*(x-34.75)-b*(z-8.375),v=b*(x-34.75)+a*(z-8.375)
  if(Math.abs(u)<1.036&&v>=-.137&&v<.279){
    return fishLevel+(.95-u*.019-fishLevel)*ramp(v,-.137,.279)
  }
  if(Math.abs(u)>fishHalf||v>0||v< -8.2)return null
  return fishLevel
}

export function fishInterior(x,z){
  if(x<31||x>38.21||z<7.95||z>16.82)return 0
  const u=a*(x-34.75)-b*(z-8.375),v=b*(x-34.75)+a*(z-8.375)
  if(Math.abs(u)>fishHalf||v< -8.2)return 0
  return Math.abs(u)<1.07?blend(ramp(-v,-.42,.997)):v<=0?1:0
}
