import {box,cyl,bar,paint,PI,cos,sin} from './core.js'
import {part,timber,light,turned,brass,fumed,elm,lamp} from './pubJoinery.js'
import {die} from './framptonsHouse.js'
import {boards} from './dukeRoomsFit.js'

const iron=paint(0x303036,.473,.423)
const silk=paint(0xe8c78c,.196,.587)
const dim=paint(0x878381,.302,.517)
function pendant(g,x,z,h=2.295,top=3.234,caged=false){
  const f=part(g,x,h,z)
  cyl(f,iron,0,(top-h)/2,0,.006,.006,top-h,6)
  cyl(f,iron,0,top-h-.024,0,.039,.039,.068,7)
  cyl(f,brass,0,.162,0,.032,.028,.094,9)
  cyl(f,die,0,.175,0,.033,.033,.019,8)
  turned(f,lamp,0,0,0,[[.009,0],[.043,.016],[.053,.046],[.051,.073],[.036,.102],
    [.021,.119],[.021,.142]],11)
  if(caged){
    for(let i=0;i<7;i++){
      const a=i*2*PI/7,c=cos(a),s=sin(a)
      const u=c*.087,v=s*.087
      bar(f,brass,[c*.029,.152,s*.029],[u,.089,v],.003,4)
      bar(f,brass,[u,.089,v],[u,-.004,v],.003,4)
      bar(f,brass,[u,-.004,v],[c*.029,-.031,s*.029],.003,4)
    }
  }
  light(f,0,-.061,0,.889)
}
function strip(g,a,b,n){
  const r=part(g,...a)
  const yaw=-Math.atan2(b[2]-a[2],b[0]-a[0])
  r.rotation.y=yaw
  const len=Math.hypot(b[2]-a[2],b[0]-a[0])
  bar(r,dim,[0,0,0],[len,0,0],.016,7)
  for(let k=0;k<=n;k++){
    const x=len*k/n
    cyl(r,dim,x,.013,0,.027,.029,.073,7)
    if(k>0&&k<n){
      bar(r,dim,[x,-.011,0],[x,-.079,.026],.013,7)
      const l=part(r,x,-.101,.026)
      l.rotation.x=-.323*(k%2===0?-1:1)
      cyl(l,die,0,0,0,.052,.041,.105,8)
      cyl(l,lamp,0,-.062,0,.038,.042,.027,8)
      light(l,0,-.14,0,.601)
    }
  }
}

export function wiring(g){
  // An exposed girder runs directly over the bar. The ceiling above it is
  // dark oak boxing, with galvanised conduit and surface lighting.
  const ceiling=fumed.clone()
  ceiling.color.setRGB(.334,.308,.271)
  // Stop the timber soffit at the stair opening, clear of the landing.
  const width=6.718,back=-4.177,h=3.238,depth=3.176
  boards(g,.537,h,back,width,depth,true,ceiling)
  for(const s of [-1,1]){
    timber(g,elm,.536,h+.091,back+s*(depth/2-.005),width+.041,.191,.073)
    timber(g,fumed,.536+s*width*.5,h+.083,back,.092,.202,depth+.04)
  }
  const y=3.062
  box(g,iron,.531,y,-4.513,6.632,.311,.143)
  for(const s of [-1,1])box(g,die,.539,y+s*.133,-4.507,6.786,.044,.298)
  for(const x of [-2.521,-1.741,-.079,1.695,3.574]){
    box(g,iron,x,y-.168,-4.513,.317,.04,.339)
    for(const s of [-1,1])for(const t of [-1,1])cyl(g,die,x+s*.108,y-.199,-4.509+t*.119,.016,.015,.023,6)
  }
  for(const z of [-3.681,-5.611])strip(g,[-2.51,3.203,z],[3.689,3.203,z],5)
  for(const x of [-2.51,3.689])strip(g,[x,3.203,-3.677],[x,3.203,-5.611],1)
  for(const [i,x] of [-1.846,-.581,.653,1.823,3.029].entries())pendant(g,x,-3.681,i%2?2.289:2.197,3.211,i===2)
  pendant(g,-2.124,-5.136,2.218,3.212,true)
  pendant(g,3.336,-5.198,2.259)
  for(const x of [-4.329,.087,2.371,5.032]){
    const z=x===5.032?-3.337:-1.155
    pendant(g,x,z,2.328,3.463,x===-4.329)
  }
  pendant(g,5.058,-6.018,2.294,3.421,true)
  strip(g,[-5.323,3.371,-1.023],[3.863,3.371,-1.023],5)
  strip(g,[-4.903,3.341,-5.673],[-4.903,3.341,-1.053],3)
  strip(g,[5.04,3.339,-6.944],[5.04,3.339,-.866],3)
  // Brass wall sconces beside the framed photographs.
  for(const z of [-2.186,-5.182]){
    const p=part(g,-5.658,2.046,z,PI/2)
    cyl(p,die,0,0,0,.089,.089,.039,9).rotation.x=PI/2
    bar(p,silk,[0,0,.016],[0,.049,.213],.023,8)
    cyl(p,brass,0,.073,.212,.041,.041,.075,8)
    cyl(p,lamp,0,.197,.212,.119,.063,.158,11)
    light(p,0,.197,.316,.604)
  }
}
