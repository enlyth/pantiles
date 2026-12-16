// Enamel plates, corbelled gas-style lamps, drainage and small street details.
import * as T from 'three'
import {bar,box,cyl,group,mesh,place,pbr,paint,random,sin,cos,lerp,PI} from './core.js'
import {ground,disc,hit} from './ground.js'
import {iron,lead,ivory,dark,brass,zinc,caption,blockStone,masonry,artwork,plate} from './masonry.js'

const globe=new T.SphereGeometry(.192,20,14)
const glass=new T.MeshStandardMaterial({color:0xe2d9be,emissive:0x644c2f,roughness:.29})
glass.userData.light='lantern'
const halo=new T.TorusGeometry(.191,.014,7,24)
const halfRing=new T.TorusGeometry(.191,.009,5,13,PI)
const stud=new T.SphereGeometry(.024,7,4)
export function lampBracket(parent,x,y,z=0,a=0){
  const g=place(parent,group(),x,y,z,a)
  box(g,iron,0,-.244,.021,.095,.39,.044)
  box(g,iron,0,-.206,.17,.055,.047,.384)
  for(const h of [-.36,-.23,-.09])mesh(g,stud,lead,0,h,.04)
  for(let i=0;i<2;i++){
    const n=14
    const r=[.065,.093][i]
    const p=t=>[0,-.24-r+r*(1-.6*t)*Math.cos(t*PI*2.4),.067+(1-i)*.158+r*(1-.6*t)*Math.sin(t*PI*2.4)]
    for(let j=0;j<n;j++)bar(g,iron,p(j/n),p((j+1)/n),.013,6)
  }
  bar(g,iron,[0,-.423,.04],[0,-.214,.28],.017)
  mesh(g,globe,glass,0,0,.382)
  mesh(g,halo,iron,0,0,.382).rotation.x=PI/2
  for(let i=0;i<4;i++)mesh(g,halfRing,iron,0,0,.382,i*PI/2).rotation.z=PI/2
  cyl(g,iron,0,-.211,.382,.021,.061,.144,10)
  cyl(g,iron,0,.185,.382,.06,.015,.046)
  for(const s of [-1,1])mesh(g,stud,lead,s*.19,0,.382)
  return g
}
export function lampPost(g,x,z,pair=true,angle=0){
  const q=place(g,group(),x,ground(x,z),z,angle)
  disc(x,z,.185)
  const profile=[[.2,0],[.2,.084],[.175,.09],[.174,.144],[.137,.155],[.103,.54],[.107,.57],[.107,.62],[.064,.67],[.049,2.74],[.089,2.81],[.082,2.86],[.055,2.89],[.052,3.26],[.089,3.28],[.066,3.36],[0,3.45]]
  mesh(q,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),16),iron)
  for(const y of [.623,.671,2.28,2.796,3.24])cyl(q,y===2.28?0xebe6cd:iron,0,y,0,y<1?.11:.068,y<1?.11:.067,.025)
  for(const s of pair?[-1,1]:[1])lampBracket(q,0,3.125,0,s*PI/2)
}
const recessed=new T.MeshStandardMaterial({color:0xffe8b3,emissive:0xf5d198,emissiveIntensity:1.12,roughness:.37})
recessed.userData.light='sconce'
export function downlight(g,x,y,z){
  cyl(g,lead,x,y-.006,z,.167,.164,.025,18)
  cyl(g,iron,x,y-.019,z,.139,.134,.018,18)
  cyl(g,recessed,x,y-.026,z,.113,.114,.018,18)
}
export function streetName(g,x,y,z,name='SUSSEX MEWS',a=0){
  const q=place(g,group(),x,y,z,a)
  const w=Array.isArray(name)?1.113:1.066,h=Array.isArray(name)?.367:.209
  box(q,iron,0,0,.025,w,h,.046)
  caption(q,name,0,0,.049,w,h,'#1b2230','#f3ecd9',{size:.895,track:.019})
}
const sand=pbr('gravelly_sand',0xe0d7c9,.88)
sand.color.multiplyScalar(1.38)
const stone=new T.IcosahedronGeometry(1,0)
const pebbles=[0x9b8e7e,0xbaaa90,0x716653,0xe2d5bd,0xe8d6b8,0xb3a799,0xccbaa5,0xa59c91]
const brick=[0x844e3a,0x9d614b,0x8b5744,0x96644d,0x875446]
// Pebble-filled margins and clay edging follow the fall of the walkway.
export function channel(parent,x,z,X,Z,w=.334,scatter=true){
  const n=Math.round(Math.hypot(X-x,Z-z)/.219),s=-Math.atan2(Z-z,X-x)
  const rng=random(Math.round((x+31)*1157+z*190))
  for(let i=0;i<n;i++){
    const a=(i+.5)/n,u=lerp(x,X,a),v=lerp(z,Z,a),d=Math.hypot(X-x,Z-z)/n
    const y=ground(u,v)
    const q=place(parent,group(),u,y+.01,v,s)
    q.rotation.order='YXZ'
    q.rotation.z=(ground(u+.1*cos(s),v-.1*sin(s))-ground(u-.1*cos(s),v+.1*sin(s)))*5
    box(q,brick[Math.floor(rng()*5)],0,0,w-.036,d-.004,.031,.064)
    if(!scatter)continue
    masonry(q,sand,0,-.003,(w-.06)/2,d+.001,.024,w-.061,.83)
    for(let j=0;j<9;j++){
      const a=(j%3+.5+rng()*.62-.31)/3,b=(Math.floor(j/3)+.5+rng()*.64-.32)/3
      const m=mesh(q,stone,pebbles[Math.floor(rng()*8)],(a-.5)*d,.012,b*(w-.071),rng()*PI)
      m.scale.set(.023+rng()*.033,.012+rng()*.023,.022+rng()*.031)
    }
  }
}
export function drain(g,x,z,width=.35,depth=.43,rod=false,a=0){
  const q=place(g,group(),x,ground(x,z)+.012,z,a)
  q.rotateZ((ground(x+.12,z)-ground(x-.12,z))/.24)
  q.rotateX(-(ground(x,z+.12)-ground(x,z-.12))/.24)
  box(q,lead,0,-.027,0,width+.046,.065,depth+.045)
  box(q,0x171616,0,.006,0,width,.01,depth)
  const n=Math.round(width/.047)
  for(let i=0;i<n;i++)box(q,iron,width*((i+.5)/n-.5),.014,0,.026,.014,depth)
  if(rod)box(q,lead,0,.013,0,width,.017,.035)
}
const cover=artwork(256,256,(c,w,h)=>{
  const r=random(811)
  c.fillStyle='#444342';c.fillRect(0,0,w,h)
  for(let i=0;i<2300;i++){
    c.fillStyle=r()>.5?'#362e25':'#554b3e'
    c.fillRect(r()*w,r()*h,r()*3,r()*2)
  }
  c.strokeStyle='#151613';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18)
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const x=28+i*22,y=28+j*22
    c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#34312e';c.fillRect(-7,-7,14,14)
    c.fillStyle='#756a59';c.fillRect(-6,-8,12,12);c.restore()
  }
  c.fillStyle='#514e47';c.fillRect(93,112,70,30);c.fillStyle='#aaa094'
  c.font='bold 17px Arial';c.textAlign='center';c.fillText('WATER',128,134)
})
cover.metalness=.36
export function accessCover(g,x,z,angle=0,r=.58){
  const q=place(g,group(),x,ground(x,z)+.012,z,angle)
  q.rotateZ((ground(x+.12,z)-ground(x-.12,z))/.24)
  q.rotateX(-(ground(x,z+.12)-ground(x,z-.12))/.24)
  box(q,0x686258,0,-.016,0,r+.032,.034,r+.032)
  plate(q,cover,0,.003,0,r,r).rotation.x=-PI/2
}
export function litterBin(g,x,z){
  const q=place(g,group(),x,ground(x,z),z)
  disc(x,z,.32)
  cyl(q,dark,0,.49,0,.272,.278,.92,16)
  for(const a of [.066,.78,.94,1.046])cyl(q,a===.78?brass:iron,0,a,0,.29,.29,.031,16)
  cyl(q,iron,0,1.05,0,.295,.214,.092,16)
  for(let i=0;i<4;i++){
    const b=place(q,group(),0,0,0,i*PI/2)
    caption(b,'LITTER',0,.861,.28,.301,.088,'#1c211d','#d8b974',{border:false,track:.1})
    box(b,iron,0,.651,.27,.285,.154,.027)
    box(b,0x060708,0,.652,.286,.25,.119,.016)
  }
}
export function pubBoard(g,x,z,a=0){
  const q=place(g,group(),x,ground(x,z),z,a)
  hit(x,z,.568,.4,a)
  for(const s of [-1,1]){
    const face=place(q,group(),0,.55,s*.11,s===1?0:PI)
    face.rotation.x=-.186
    box(face,0x4d3927,0,0,0,.559,.974,.042)
    caption(face,['~THE','SUSSEX','ARMS','~THIS WAY','➜'],0,.011,.023,.499,.919,'#1a1b20','#efe9db',{border:false,style:'bold',size:.89})
    for(const k of [-1,1])box(face,0x4d3927,k*.249,-.035,0,.055,1.067,.05)
  }
}
