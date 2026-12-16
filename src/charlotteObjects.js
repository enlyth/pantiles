import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,box,cyl,bar,buffers,mesh,paint,random} from './core.js'
import {part,turned,ring,light,brass,steel,cast,ink,bulb} from './pubJoinery.js'
import {milk,midnight,glow,shade,gold,cane,glass,oval,obstacle} from './charlotteMaterials.js'
import {charlotteLevel,charlotteHeight} from './charlotteFloor.js'

const soft=new Map()
export function upholstered(p,m,x,y,z,w,h,d,r=.044){
  const key=[w,h,d,r].join()
  if(!soft.has(key)){
    const geo=new RoundedBoxGeometry(w,h,d,1,r)
    const {position,normal,uv}=geo.attributes
    for(let i=0;i<position.count;i++){
      const x=Math.abs(normal.getX(i))>.5?position.getZ(i):position.getX(i)
      const y=Math.abs(normal.getY(i))>.5?position.getZ(i):position.getY(i)
      uv.setXY(i,x*2.313,y*2.313)
    }
    soft.set(key,geo)
  }
  return mesh(p,soft.get(key),m,x,y,z)
}
// Upholstered tub seats. Sweep the inside padding, rolled top and woven
// back as three surfaces, keeping the silhouette curved at either end.
const shells=new Map()
function curvedBack(g,m,high){
  const n=18
  function shell(key,rows,finish){
    if(!shells.has(key+high)){
      const pos=[],uv=[],idx=[]
      for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
        const a=(i/n-.5)*(high?2.13:3.48),t=i/n*2-1,k=pos.length/3
        const [r,h]=rows[j],f=.947+.056*h
        pos.push((.248+r)*Math.sin(a)*f,h*(high?.373:.327)*(1-(high?.138:.425)*t*t),
          -.013-(.217+r)*Math.cos(a)-.057*h)
        uv.push(2.51*i/n,1.231*h)
        if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
      }
      const geometry=buffers(pos,idx,uv)
      shells.set(key+high,geometry)
    }
    mesh(g,shells.get(key+high),finish)
  }
  shell('outer',[[.019,.971],[.024,.73],[.023,.094],[.007,.026]],high?m:cane)
  shell('top',[[-.031,.973],[-.016,1.01],[.01,.998],[.019,.971]],m)
  shell('inner',[[-.029,.041],[-.033,.482],[-.038,.838],[-.031,.973]],m)
  // Cap the swept shell directly using its boundary vertices.
  for(const side of [-1,1]){
    const key='cap'+side+high
    if(!shells.has(key)){
      const a=side*(high?1.065:1.74),pos=[],uv=[],idx=[]
      const edge=[[.007,.026],[.023,.094],[.024,.73],[.019,.971],[.01,.998],
        [-.016,1.01],[-.031,.973],[-.038,.838],[-.033,.482],[-.029,.041]]
      for(const [j,[r,h]] of edge.entries()){
        pos.push((.248+r)*Math.sin(a)*(.947+.056*h),h*(high?.322:.188),-.013-(.217+r)*Math.cos(a)-.057*h)
        uv.push(r*5,h)
        if(j>1)idx.push(...(side>0?[0,j-1,j]:[0,j,j-1]))
      }
      shells.set(key,buffers(pos,idx,uv))
    }
    mesh(g,shells.get(key),m)
  }
}
export function shellChair(g,x,z,a,m,high=false){
  const p=part(g,x,charlotteHeight(x,z)-charlotteLevel+.006,z,a)
  const h=high?.782:.467
  obstacle(x,z,high?.256:.273)
  for(const k of [-1,1])for(const t of [-1,1]){
    const a=[k*.219,.019,t*.207],b=[k*.158,h-.08,t*.153]
    bar(p,ink,a,b,.011,7)
    cyl(p,brass,a[0],.018,a[2],.012,.011,.036,7)
    if(high)bar(p,ink,[k*.202,.277,t*.19],[t*.202,.277,-k*.19],.009,6)
  }
  cyl(p,cast,0,h-.086,.014,.214,.204,.024,12)
  const seat=turned(p,m,0,h-.091,.019,
    [[0,0],[.192,0],[.214,.009],[.226,.032],[.226,.058],[.208,.087],[.132,.093],[0,.094]],18)
  seat.scale.z=.921
  const piping=ring(p,m,0,h-.042,.019,.226,.003,18)
  piping.scale.z=.921
  const q=part(p,0,h-.086,0)
  curvedBack(q,m,high)
}

const leafCache=[]
function leafGeometry(index){
  if(!leafCache[index]){
    const pos=[],idx=[],uv=[],shades=[]
    for(let j=0;j<=6;j++)for(let i=-1;i<=1;i++){
      const t=j/6,k=pos.length/3
      const w=(.015+Math.sin(t*PI)*.211)*(index===1?1.147:index===2?.258:.836)
      pos.push(w*i,t-.23*t*t,t*t*.514+(1-Math.abs(i))*.062*Math.sin(t*PI))
      uv.push((i+1)*.5,t)
      const value=.504+t*.523+(i===0?.113:0)
      shades.push(value,value,value)
      if(j&&i>-1)idx.push(k-4,k-3,k,k-4,k,k-1)
    }
    leafCache[index]=buffers(pos,idx,uv,null,shades)
  }
  return leafCache[index]
}
const leafMap=(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=128;canvas.height=256
  const c=canvas.getContext('2d'),r=random(813)
  const a=c.createLinearGradient(0,0,128,0)
  for(const [t,s] of [[0,'#999578'],[.42,'#f6f6e3'],[.5,'#d5d6bb'],[.66,'#ebeaca'],[1,'#918b6f']])
    a.addColorStop(t,s)
  c.fillStyle=a;c.fillRect(0,0,128,256)
  c.lineWidth=1.72;c.strokeStyle='#efedc6';c.beginPath();c.moveTo(64,255);c.lineTo(64,0);c.stroke()
  for(let j=0;j<18;j++)for(const s of [-1,1]){
    c.strokeStyle='rgba(254,255,235,.76)';c.lineWidth=.86
    const y=j*16
    c.beginPath();c.moveTo(64,y);c.quadraticCurveTo(64+s*27,y-21,64+s*63,y-34);c.stroke()
  }
  for(let i=0;i<417;i++){
    c.fillStyle=r()>.5?'rgba(255,240,174,.27)':'rgba(43,59,28,.11)'
    c.fillRect(128*r(),256*r(),4*r(),7*r())
  }
  const m=new T.CanvasTexture(canvas)
  m.colorSpace=T.SRGBColorSpace;m.anisotropy=6
  return m
})()
const leaves=[0x295d2c,0x598e2f,0x729945,0x38562c,0x75914d,0x1c522d].map(c=>{
  const m=new T.MeshStandardMaterial({color:c,map:leafMap,roughness:.431,side:T.DoubleSide})
  return m
})
export function foliage(p,x,y,z,size,seed=1,count=19,hang=false){
  const a=part(p,x,y,z),r=random(seed)
  for(let j=0;j<count;j++){
    const k=j%3
    const q=part(a,0,0,0,j*2.391+r()*.414)
    const h=size*(.578+.636*r())
    const obj=mesh(q,leafGeometry(k),leaves[Math.floor(r()*leaves.length)])
    obj.rotation.x=(hang?1.682:.042)+r()*1.462
    obj.rotation.z=(r()-.5)*.631;obj.rotation.y=(r()-.5)*1.262
    obj.scale.set(h,h,h)
  }
}
export function pot(g,x,y,z,r=.1,seed=1){
  const p=part(g,x,y,z)
  turned(p,seed%2?milk:midnight,0,0,0,[[.68*r,0],[r,1.224*r],[.937*r,1.224*r],[.924*r,1.073*r]],11)
  cyl(p,0x47392c,0,1.08*r,0,.922*r,.923*r,.011,11)
  foliage(p,0,1.112*r,0,3.04*r,seed,23)
}
const citrus=paint(0xd88c22,.364),sour=paint(0xe9d79c,.203,.09),negroni=paint(0xa91a2a,.146,.34)
const tinted=glass.clone()
tinted.opacity=.361
export function drink(p,x,y,z,index=0){
  const a=part(p,x,y,z,index*1.285)
  box(a,midnight,0,.002,0,.121,.004,.12)
  cyl(a,steel,0,.007,0,.041,.039,.004,13)
  cyl(a,steel,0,.058,0,.0028,.0027,.104,6)
  turned(a,tinted,0,0,0,[[.003,.106],[.037,.123],[.056,.154],[.057,.168]],14)
  const finish=index%2?sour:negroni
  turned(a,finish,0,0,0,[[0,.107],[.034,.123],[.052,.154],[0,.154]],14)
  cyl(a,finish,0,.154,0,.052,.052,.003,15)
  if(index%2)cyl(a,milk,0,.157,0,.052,.052,.006,15)
  else{
    bar(a,brass,[-.067,.173,-.003],[.08,.168,.011],.0014,5)
    oval(a,0x701823,.025,.173,.001,.009)
    const o=cyl(a,citrus,-.026,.16,.014,.02,.02,.003,10)
    o.rotation.z=.159
  }
  ring(a,steel,0,.168,0,.057,.0012,16)
}
export function tumbler(p,x,y,z,water=false){
  const m=water?paint(0x7c968f,.176,.506):paint(0x9a652e,.164,.551)
  cyl(p,m,x,y+.043,z,.035,.039,.084,14)
  for(let i=0;i<13;i++){
    const a=i*PI*2/13
    cyl(p,m,x+.036*Math.cos(a),y+.041,z+.036*Math.sin(a),.002,.003,.078,5)
  }
  ring(p,brass,x,y+.086,z,.038,.0017)
  if(!water){
    cyl(p,milk,x,y+.077,z,.034,.035,.011,12)
    bulb(p,x,y+.092,z,.006)
    light(p,x,y+.128,z,.104)
  }
}
export function tableLamp(p,x,y,z,red=true){
  const finish=red?shade:midnight
  cyl(p,finish,x,y+.079,z,.043,.042,.157,12)
  cyl(p,gold,x,y+.154,z,.021,.023,.043,10)
  turned(p,finish,x,y+.177,z,[[.081,0],[.079,.052],[.063,.083],[.046,.096],[.023,.102],[0,.103]],16)
  cyl(p,glow,x,y+.18,z,.079,.079,.009,14)
  light(p,x,y+.134,z+.096,.254)
  light(p,x,y+.134,z-.096,.254)
}
