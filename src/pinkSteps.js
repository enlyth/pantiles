// Survey frames for the two raised doorways on the way to Pink Alley.
// Distances u and v are along and out from the wall, relative to the door.
function approach(a,b,centre){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  const c=dx/length,s=dz/length,x=a[0]+c*centre,z=a[1]+s*centre
  return {a,b,centre,point:(u,v)=>[x+u*c-v*s,z+u*s+v*c],
    u:(X,Z)=>(X-x)*c+(Z-z)*s,v:(X,Z)=>(Z-z)*c-(X-x)*s}
}
const length=Math.hypot(15.85,5.67),c=15.85/length,s=5.67/length
const front=[84.55+.31*c,12.6+.31*s],back=[front[0]-12*s,front[1]+12*c]
export const vintry=approach(back,front,2.49)
export const rear=approach([92.56,27.1],[88.21,31.9],1.243)
const unit=t=>Math.max(0,Math.min(1,t))
export const porchLevel=base=>base(...vintry.point(0,1.47))+.628
export const serviceLevel=base=>base(...rear.point(0,1.452))+.402
export function pinkStepHeight(x,z,base){
  if(z<25){
    const u=vintry.u(x,z),v=vintry.v(x,z)
    if(v<0||v>1.84||Math.abs(u)>1)return
    // Sample the curve of the outer tread. The remaining noses are
    // concentric arcs, each recessed 245 mm from the previous one.
    const lip=1.703-.418*(1-Math.sqrt(unit(1-(u/.952)**2)))
    const t=unit((lip+.1225-v)/.98)
    const y=base(x,z)
    return y+t*(porchLevel(base)-y)
  }
  const u=rear.u(x,z),v=rear.v(x,z)
  if(Math.abs(u)>.796||v<0||v>1.4935)return
  const t=unit((1.4935-v)/.855)
  const y=base(x,z)
  return y+(serviceLevel(base)-y)*t
}
