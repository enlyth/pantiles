// Ground-floor units of 1887 The Pantiles. The public model stops before
// the fountain, so only the two Linden Close rooms need detailed stock.
import * as T from 'three'
import {group,place,PI,lerp,sin,cos} from './core.js'
import {roomMesh} from './shopRoomsMesh.js'
import {painting,sign} from './shopRoomsAtlas.js'
import {cabinet,chair,fabric,pendant,picture,plant,spots,vase} from './shopRooms.js'

export const potteryGlass=new T.MeshStandardMaterial({
  color:0x425b59,metalness:.6,roughness:.101,envMapIntensity:1.61,
  transparent:true,opacity:.41,depthWrite:false
})
const cream=0xf9f1df,brass=0xc7995c,black=0x252427,blue=0x233c4c
const oak=0xb67e4e,dark=0x543628,slate=0x343b3d,teal=0x31584d
const each=(a,b,n,f)=>{for(let i=0;i<n;i++)f(lerp(a,b,(i+.5)/n),i)}

function room(r,left,right,near){
  const {L,R,B,h,quad,plane,box,place,clean}=r
  const c=clean?0xf4eee6:0xcdbaa3
  const a=L-B*left,b=R+B*right
  const floor=clean?0xb89f84:0x73594c
  // Use the actual party wall angles. The right hand bay of the eye
  // centre and the first court window back onto opposite sides of a wall.
  for(const s of [-1,1]){
    const inset=s<0?left:right
    const x=s*(R+B*inset*.5)
    const len=Math.hypot(inset,1)*-B
    place(x,0,B*.5,-s*(PI/2-Math.atan(inset)),()=>{
      plane(0,h/2,0,len,h,c,'plaster',0,.711)
      box(0,.063,.034,len,.126,.068,dark)
      if(near){
        box(0,h-.086,.052,len,.149,.096,clean?oak:slate)
        if(inset>.3)picture(r,0,1.298,.072,1.201,1.173,painting(2),brass)
        else picture(r,.498,1.633,.062,1.356,1.249,painting(7),dark)
      }
    })
  }
  quad([L,0,0],[R,0,0],[b,0,B],[a,0,B],[0,1,0],floor,'boards',1.46)
  quad([L,h,0],[a,h,B],[b,h,B],[R,h,0],[0,-1,0],cream,'plaster',1.13)
  plane((a+b)/2,h/2,B,b-a,h,c,'plaster',0,near?.501:.769)
  box((a+b)/2,.059,B+.033,b-a,.115,.064,dark)
  return [a,b]
}
function propertyOffice(r,a,b){
  const {L,R,h,B,box,plane,place}=r
  // The pavement is nearly half a metre higher at the upper end.
  const step=.376
  box(R-1.573,step*.5,B*.5,3.171,step,-B,oak,'grain')
  box(R-3.241,.092,B*.5,.271,.183,-B,oak)
  box((a+b)*.5,h-.167,B+.152,b-a-.033,.334,.282,blue)
  spots(r,L+.367,R-.367,-1.025,5)
  spots(r,a+.377,b-.301,B+1.1,4)
  for(const s of [-1,1]){
    const x=s<0?-2.472:2.912,y=s<0?0:step
    place(x,y,-2.089,s*-.086,()=>{
      box(0,.761,0,2.117,.076,.814,oak,'grain')
      for(const k of [-1,1])box(k*.896,.361,0,.141,.722,.775,blue)
      chair(r,0,-.663,0,0x48484b)
      chair(r,-.25,.721,PI-.439,0x9d704f)
      box(0,.923,0,.067,.257,.107,slate)
      box(0,1.213,0,.696,.402,.059,black)
      box(.639,.833,.084,.443,.067,.316,cream)
      plant(r,-.713,.801,.033,.491,cream)
    })
    const u=s<0?-2.261:x
    cabinet(r,u,y,B+.333,1.767,.754,.54,blue,oak)
    for(const k of [-1,1])picture(r,u+k*.439,1.636+y,B+.098,.798,1.157,painting(5+2*s+k),dark)
  }
  cabinet(r,0,0,B+1.298,2.607,1.018,.682,0x695140,cream)
  box(0,1.638,B+.144,2.393,2.951,.228,blue)
  for(const s of [-1,1])pendant(r,.684*s,B+1.31,2.329,'brass')
  plane(0,1.808,B+.271,1.911,.349,cream,sign('CRADICK RETAIL','#233647'))
  plant(r,-1.811,0,-.748,1.426,blue)
  plant(r,2.045,step,-.687,1.263,blue)
  // Thin frosted glazing bands, interrupted at the doors.
  for(const s of [-1,1])for(const y of [1.011,1.089]){
    const x=3.104*s
    plane(x,y+.184*s,-.038,2.865,.027,0xb9c7c2)
  }
}
function eyeCentre(r,a,b){
  const {L,R,h,B,box,plane,cyl,bar,place,lamp}=r
  const rail=0x846439
  const m=(a+b)/2,W=b-a-.363
  const step=.285
  const edge=R-2.551,d=1.897
  r.quad([edge,step,0],[R-.01,step,0],[R-1.677,step,-d],[edge,step,-d],[0,1,0],oak,'grain')
  box(R-1.282,step/2,-.042,2.533,step,.075,oak,'grain')
  box(edge,step/2,-d/2,.057,step,d,oak)
  box(R-2.117,step/2,-d,.872,step,.079,oak)
  // Angled optician's fitting benches with lit rows of cases behind.
  cabinet(r,m,0,B+.341,W,.619,.537,0xd5bc8b,cream)
  box(m,1.271,B+.118,W,1.173,.202,0xefe7de,'plaster',1.37)
  const cols=4
  for(let j=0;j<=cols;j++)box(m+W*(j/cols-.5),1.248,B+.213,.053,1.221,.205,oak)
  for(let j=0;j<4;j++){
    const y=.756+j*.28
    box(m,y,B+.256,W,.039,.167,oak)
    each(a+.225,b-.225,cols,(u,k)=>{
      for(let t=-2;t<=2;t++){
        const x=u+t*.326
        const color=[0x35393c,0x543528,0x384445,0x774332][(j+k+t+4)%4]
        for(const s of [-1,1])box(x+s*.063,y+.079,B+.309,.096,.049,.039,color)
        box(x,y+.094,B+.295,.037,.016,.019,brass)
      }
    })
  }
  box(m,1.899,B+.231,W,.054,.212,oak)
  plane(m,1.882,B+.354,W,.02,cream,'plain',0,100,4.8)
  each(a+.48,b-.41,4,x=>lamp(x,1.804,B+.459,.607))
  spots(r,a+.241,b-.331,B+1.418,4)
  const desk=L+2.333
  cabinet(r,desk,0,-2.349,3.542,.918,.711,0x927455,cream)
  box(desk,1.161,-2.344,.537,.386,.067,black)
  box(desk,1.047,-2.344,.071,.207,.118,slate)
  plant(r,desk+1.319,.941,-2.349,.577,cream)
  for(const s of [-1,1]){
    pendant(r,desk+.794*s,-2.132,1.917,'brass',.785)
    chair(r,desk+s*.581,-1.464,PI-.233,teal)
  }
  // Thin wire rims, temples and bridge on stepped window stands.
  function frames(x,y,z,color){
    for(const s of [-1,1]){
      const p=i=>[x+s*.056+.046*sin(.7854*i),y+.036+.034*cos(.7854*i),z]
      for(let i=0;i<8;i++)bar(p(i),p(i+1),.0056,color,3)
      bar(p(2*s),[x+s*.105,y+.034,z-.121],.005,rail,3)
    }
    box(x,y+.049,z,.032,.011,.014,brass)
  }
  for(const [k,x] of [L+1.49,L+4.57,R-1.613].entries()){
    const y=k===2?step:0
    const w=k===2?1.361:2.225
    place(x,y,-.724,0,()=>{
      cabinet(r,0,0,0,w,.579,.601,0x9a805f,cream)
      const n=k===2?3:5
      each(-w*.465,w*.465,n,(u,j)=>{
        const H=j%2?.331:.169
        box(u,.597+H/2,0,.317,H,.232,cream,'grain')
        frames(u,.6+H,.084,j%2?black:teal)
        frames(u,.604,.218,j%3?0x643326:black)
      })
    })
    spots(r,x-w*.5,x+w*.5,-.713,2)
  }
  box(-1.621,h/2,-1.672,.182,h,.182,oak)
  box(-1.621,1.213,-1.569,.578,.778,.069,black)
  plane(-1.621,1.213,-1.531,.513,.719,cream,'eyeChart')
  for(const y of [.551,1.943])box(-1.621,y,-1.663,.266,.123,.268,brass)
  plane(-1.471,1.398,-.042,1.88,.239,cream,sign('PANTILES EYE CENTRE','#314347'))
  plant(r,.39,0,-2.179,1.339,teal)
  place(1.619,0,-2.617,.085,()=>{
    box(0,.744,0,1.163,.061,.621,oak,'grain')
    cyl(0,.351,0,.081,.714,slate)
    for(const s of [-1,1])chair(r,0,s*.615,s>0?PI:0,teal)
  })
}
function court(r,a,b,type,left,right){
  const {L,R,B,h,box,plane,lamp,seed}=r
  const close=type==='frames',work=type==='work'||type==='club'
  const lounge=type==='lounge'||type==='club'
  const col=close?oak:work?blue:lounge?0x563736:0x597671
  const W=b-a
  if(type==='hall'||type==='club'){
    for(const s of [-1,1])if(s>0?!right:!left){
      box(s*(R-.255),h*.5,-.216,.525,h,.411,0xc5af94,'plaster')
    }
  }
  box((a+b)/2,.394,B+.274,W-.194,.776,.492,col,'grain')
  const n=Math.max(2,Math.floor(W/1.731))
  each(a+.137,b-.137,n,(x,k)=>{
    const span=W/n
    if(close){
      box(x,1.233,B+.143,span-.197,.873,.123,cream,'plaster',1.382)
      for(let j=0;j<3;j++)box(x,.844+j*.284,B+.226,span-.143,.056,.201,oak)
    }else{
      picture(r,x,1.219,B+.118,Math.min(1.417,span*.778),Math.min(.862,h-.95),painting((seed+k)%11),slate)
    }
    if(work||lounge){
      box(x,.768,-1.117,span*.608,.069,.489,oak,'grain')
      for(const s of [-1,1])box(x+s*span*.227,.364,-1.114,.06,.736,.422,col)
      if(work){
        box(x,1.043,-1.125,.492,.309,.066,black)
        box(x,.863,-1.121,.064,.164,.093,slate)
        box(x,.407,-1.586,.469,.088,.399,slate)
        box(x,.694,-1.748,.469,.501,.114,slate)
        box(x,.214,-1.588,.107,.428,.107,black)
      }
      else vase(r,x,.806,-1.116,.342,cream)
    }else if(k%2)box(x,.469,-.756,span*.684,.924,.583,col,'grain')
    if(k%2&&!work&&!lounge)vase(r,x,.938,-.757,.459,0x62948d)
    if(!(k%2)&&!work&&!lounge){
      fabric(r,x,0,-.691,span*.692,.439,.684,col)
      box(x,.562,-.941,span*.649,.479,.141,col,'weave')
    }
    if(lounge&&k%2===0)fabric(r,x,0,-.514,.75,.472,.461,col)
    box(x,h-.082,-1.463,.382,.094,.17,cream,'plain',3.3)
    lamp(x,h-.18,-1.453,.528)
  })
  box((a+b)/2,h-.056,-1.437,W-.26,.066,.141,slate)
  if(type==='hall')plant(r,R-(right?1.824:.971),0,-1.426,1.137,cream)
}
export function potteryDisplay(g,x,z,bay,top,levels,type,seed,left,right){
  const near=type==='optical'||type==='office'
  const clean=type==='frames'||type==='optical'
  const depth=near?4.054:2.288
  const width=bay*levels.length-.134
  const level=type==='office'?levels[1]+.101:type==='optical'?levels[2]+.173:
    Math.max(...levels)+(type==='hall'?.14:.068)
  const name='The Potteries · '+type
  const r=roomMesh(place(g,group(),x,0,z),{width,height:top,level,depth,name,seed,clean})
  const [a,b]=room(r,left,right,near)
  for(let i=0;i<levels.length;i++){
    const d=level-levels[i]+.088,u=(i+.5-levels.length/2)*bay
    if(d>.008)r.box(u,-d*.5,-.079,bay-.107,d,.141,clean?0xc6ac8b:0x655444,'grain')
  }
  if(type==='office')propertyOffice(r,a,b)
  else if(type==='optical')eyeCentre(r,a,b)
  else court(r,a,b,type,left,right)
  r.finish()
}
