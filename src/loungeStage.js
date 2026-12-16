import * as T from 'three'
import {PI,sin,cos,random,box,bar,mesh,paint,buffers} from './core.js'
import {light,ink,steel,brass,elm,timber,part,string,turned} from './pubJoinery.js'
import {pin,wire} from './hattonsMaterials.js'
import {drumKit,microphone,keyboard} from './loungeKit.js'
import {guitar} from './loungeStrings.js'
import {speaker,backdrop,backline} from './loungeBackline.js'

const stageBlack=paint(0x292933,.749)
const wood=elm.clone()
wood.color.setRGB(2.354,3.457,2.715)
const mirror=paint(0xe4e6ef,.115,.943)
const gels=[0x4b89ff,0xff8780,0x78c9f5,0xffcf7d].map(t=>{
  const m=new T.MeshStandardMaterial({color:t,roughness:.3,emissive:t,emissiveIntensity:4.1})
  m.userData.indoorLamp=true
  return m
})
function ball(g){
  const q=part(g,-.133,2.024,.113)
  bar(q,steel,[0,.118,0],[0,.439,0],.005)
  pin(q,ink,0,.369,0,.063,.094)
  pin(q,steel,0,.145,0,.022,.031)
  mesh(q,new T.SphereGeometry(.126,20,14),ink)
  // Individually oriented mirrors. Use one mesh and flat normals, leaving a
  // dark joint between tiles, so highlights change as the listener moves.
  const xyz=[],norm=[],col=[],ix=[],uv=[],r=random(2222)
  for(let j=0;j<18;j++){
    const t=(j-8.5)*PI/18,n=Math.max(5,Math.round(36*cos(t)))
    for(let i=0;i<n;i++){
      const a=(i+.5)*PI*2/n,k=xyz.length/3,C=.47+r()*.61
      const X=sin(a)*cos(t),Y=sin(t),Z=cos(a)*cos(t)
      const f=.063*sin(81*Y+23*X)
      const N=new T.Vector3(X+f,Y-.5*f,Z+f*.372).normalize()
      for(const v of [-1,1])for(const u of [-1,1]){
        const A=a+u*PI*.921/n,T=t+v*PI*.02563
        xyz.push(.128*sin(A)*cos(T),.128*sin(T),.128*cos(A)*cos(T))
        norm.push(N.x,N.y,N.z);col.push(C*.913,C*.977,C);uv.push((u+1)/2,(v+1)/2)
      }
      ix.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  mesh(q,buffers(xyz,ix,uv,norm,col),mirror)
}
function par(g,x,y,z,f,r,id){
  const p=part(g,x,y,z,r)
  bar(p,ink,[0,0,0],[0,-.117,0],.017)
  for(const s of [-1,1]){
    bar(p,ink,[0,-.094,0],[s*.104,-.11,0],.012,6)
    bar(p,ink,[s*.104,-.11,0],[s*.104,-.201,0],.012,6)
  }
  const a=part(p,0,-.192,0)
  a.rotation.x=f
  turned(a,ink,0,0,0,[[.073,-.122],[.091,-.109],[.091,.063],[.059,.084],[.054,.119],[.001,.119]],14)
  pin(a,gels[id],0,-.122,0,.066,.016)
  for(let i=0;i<6;i++){
    const phi=i*PI/3
    pin(a,ink,.051*sin(phi),-.132,.051*cos(phi),.004,.005)
  }
  light(a,0,-.231,0,1.432)
}
function lighting(q){
  bar(q,ink,[-2.27,2.421,.61],[2.263,2.421,.61],.026)
  const w=1.131
  for(let i=0;i<4;i++)par(q,(i-1.5)*w,2.435,.61,.581,(1.5-i)*-.219,i)
  for(let i=0;i<3;i++)par(q,(i-1)*1.514,2.375,-1.179,-.168,0,i+1)
  for(const s of [-1,1]){
    string(q,[0,2.221,-.041],[s*2.196,2.18,-.041],.174)
    string(q,[s*2.189,2.186,-.042],[s*2.185,2.226,-2.146],.179)
    wire(q,ink,[[s*2.204,1.163,-.055],[s*2.11,.946,-.088],[s*2.176,1.425,-.068],
      [s*2.061,2.291,.053],[s*1.638,2.413,.612]],.008,14)
  }
  ball(q)
}
function frame(g){
  box(g,ink,0,-.139,-1.195,4.681,.198,2.383)
  box(g,stageBlack,0,-.021,-1.194,4.679,.044,2.392)
  for(const s of [-1,1]){
    const p=part(g,2.181*s,0,-.105)
    timber(p,wood,0,1.113,0,.152,2.302,.168)
    timber(p,wood,-.199*s,2.048,0,.111,.591,.102).rotation.z=s*.785
    for(const y of [.226,1.788,2.189]){
      pin(p,brass,0,y,.088,.015,.008,true)
      box(p,ink,0,y,.094,.014,.002,.003)
    }
    bar(p,ink,[s*.075,.02,.017],[s*.075,2.416,.067],.012)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.153
    box(g,stageBlack,x,-.122,.002,1.137,.129,.021)
    for(const s of [-1,1])pin(g,steel,x+s*.55,-.12,.013,.008,.007,true)
  }
  box(g,ink,0,-.035,.003,4.669,.037,.037)
  box(g,steel,0,-.026,.023,4.668,.008,.008)
  timber(g,wood,0,2.324,-.105,4.609,.19,.175)
  for(let i=0;i<13;i++)pin(g,brass,(i-6)*.334,2.331,-.015,.013,.008,true)
}
export function stage(room){
  const {g,solid}=room,q=part(g,-.818,.233,-10.431)
  frame(q)
  backdrop(q)
  backline(q)
  drumKit(q,-1.338,-1.135,.136)
  guitar(q,-.471,-1.096,.116,true)
  guitar(q,1.317,-.298,-.252)
  keyboard(q,1.03,-1.173,-.439)
  for(const s of [-1,1])speaker(q,s*1.966,-.54,-s*.178)
  microphone(q,.229,-.412,1.338,-.643)
  microphone(q,.564,-1.091,1.138,-.933)
  lighting(q)
  solid(-.818,-11.639,4.798,2.491)
}
