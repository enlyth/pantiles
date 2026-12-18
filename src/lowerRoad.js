// Lower Walk, looking west from the Corn Exchange. Use the 2017 view for
// the kerbs and paint only. All dimensions here are estimates in metres.
import {buffers,mesh,paint,lerp,ramp,profile,random,PI,sin,cos} from './core.js'

const end=-16
const south=[[-68,15.23],[-48,17.74],[-43,18.36],[-30,19.75],[-23,20.52],
  [-20,20.89],[-18,21.04],[end,21.09],[-12,21.15]]
const wall=10.82
// Vertices run west to east, including the straight returns against the
// wall. Duplicate x values give a vertical kerb in plan at each return.
const north=[[-68,wall],[-29.12,wall],[-29.12,11.86]]
function arc(points,x,z,r,a,b){
  for(let i=1;i<=12;i++){
    const t=lerp(a,b,i/12)
    points.push([x+r*cos(t),z+r*sin(t)])
  }
}
arc(north,-28.01,11.86,1.11,PI,PI/2)
north.push([-25.76,12.97])
arc(north,-25.76,11.86,1.11,PI/2,0)
north.push([-24.65,wall],[-20.55,wall],[-20.55,14.86])
arc(north,-19.19,14.86,1.36,PI,PI/2)
north.push([end,16.22])

const kerbHeight=(x,z)=>.079*ramp(x,-68,-66.5)*ramp(z,25,23.5)*
  (z<17?ramp(x,end,end-1.14)*ramp(z,10.5,wall):ramp(x,-12,-15.5))
// Smooth the eye height over the kerb faces and match the bottom tread.
export function lowerPaving(x,z){
  const height=kerbHeight(x,z)
  if(!height)return 0
  if(z>=17)return height*ramp(z-profile(x,south),-.1,.1)
  // Use perpendicular distance at the end faces. Sampling the z profile
  // alone would make the camera jump when walking parallel to the wall.
  let nearest=.1
  for(let i=1;i<north.length;i++){
    const [a,b]=north[i-1],[c,d]=north[i]
    if(x<a-nearest||x>c+nearest)continue
    const dx=c-a,dz=d-b
    const t=ramp((x-a)*dx+(z-b)*dz,0,dx*dx+dz*dz)
    nearest=Math.min(nearest,Math.hypot(x-a-t*dx,z-b-t*dz))
  }
  return height*ramp(z<=profile(x,north)?nearest:-nearest,-.1,.1)
}

function sampled(points,step,guide=points){
  const out=[points[0]]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    const n=Math.ceil(Math.hypot(guide[i][0]-guide[i-1][0],guide[i][1]-guide[i-1][1])/step)
    for(let j=1;j<=n;j++)out.push([lerp(x,X,j/n),lerp(z,Z,j/n)])
  }
  return out
}
// Intersect adjacent offsets at each joint so the paint stays parallel
// through convex and concave corners, including the ends of the bay.
function offset(path,d){
  const normals=path.slice(1).map(([x,z],i)=>{
    const dx=x-path[i][0],dz=z-path[i][1],len=Math.hypot(dx,dz)
    return [dz/len,-dx/len]
  })
  return path.map(([x,z],i)=>{
    const [a,b]=normals[i-1]??normals[0],[c,f]=normals[i]??normals.at(-1)
    const k=d/(1+a*c+b*f)
    return [x+(a+c)*k,z+(b+f)*k]
  })
}
export function lowerRoad(g,level,brick,stone){
  // Both footways share the forecourt's brick courses. The thin kerb
  // face drops to road level, with a band of darker stone along its top.
  function footway(path,back,side){
    const line=sampled(path,.36)
    const lip=sampled(offset(path,-side*.137),.36,path)
    const top=(x,z)=>level(x,z)+kerbHeight(x,z)+.004
    function strip(mat,cols,repeat,point,face=false){
      const p=[],uv=[],idx=[],rgb=[]
      for(let i=0;i<line.length;i++){
        for(let j=0;j<=cols;j++){
          const [x,y,z,k]=point(i,j/cols),n=p.length/3
          p.push(x,y,z)
          if(face)uv.push((x+z)/repeat,y/repeat)
          else uv.push(x/repeat,-z/repeat)
          rgb.push(k,k,k)
          if(i&&j){
            const a=n-cols-2
            if(side===1)idx.push(a,a+1,n,n,n-1,a)
            else idx.push(a,n,a+1,n,a,n-1)
          }
        }
      }
      mesh(g,buffers(p,idx,uv,null,rgb),mat)
    }
    strip(brick,14,3.9,(i,t)=>{
      const [x,b]=lip[i],z=lerp(b,back,t)
      return [x,top(x,z),z,.98+.038*cos(x*2+z)-.12*(1-t)**6]
    })
    strip(stone,1,2.58,(i,t)=>{
      const [a,b]=line[i],[c,d]=lip[i],x=lerp(a,c,t),z=lerp(b,d,t)
      return [x,top(x,z)+.002,z,.62+.06*sin(x*7+z)]
    })
    strip(stone,1,2.58,(i,t)=>{
      const [x,z]=line[i]
      return [x,lerp(level(x,z)-.012,top(x,z)+.002,t),z,.32+.21*t]
    },true)
  }
  footway(south,25,1)
  footway(north,10.5,-1)

  // Run a continuous pair around the narrowed mouth at the bollards,
  // back along the cycle apron and around the landing at the steps.
  const path=south.slice(0,-2)
  path.push([end-.59,21.08])
  arc(path,end-.59,20.49,.59,PI/2,0)
  path.push([end,16.81])
  arc(path,end-.59,16.81,.59,0,-PI/2)
  path.push(...north.slice(1,-1).reverse())
  const yellow=paint(0xd8b76b),white=paint(0xd5d2bd),rng=random(1763)
  function stripe(route,centre,width,mat){
    const p=[],uv=[],idx=[],rgb=[]
    for(const side of [-1,1]){
      const edge=offset(route,centre+side*width/2)
      for(const [x,z] of sampled(edge,.115,route))p.push(x,level(x,z)+.009,z)
    }
    const n=p.length/6
    for(let i=0;i<2*n;i++){
      const fade=.43+.47*rng()
      rgb.push(fade,fade,fade);uv.push(i%n,i<n?0:1)
      if(i>0&&i<n)idx.push(i-1,i,i+n,i+n,i+n-1,i-1)
    }
    mesh(g,buffers(p,idx,uv,null,rgb),mat)
  }
  for(const d of [.151,.278])stripe(path,d,.061,yellow)
  // Keep the long parking strip and loading marks seen in April 2026.
  for(const [a,b,mat] of [[-61,-36,white],[-36,-29.45,yellow]]){
    for(let x=a+.13;x<b-.32;x+=.83)stripe([[x,12.99],[x+.36,12.99]],0,.059,mat)
    for(let z=11;z<12.9;z+=.64)stripe([[a,z],[a,z+.34]],0,.061,mat)
  }
}
