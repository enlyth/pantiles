// Pub coordinates: facing the room from the terrace, +x is right and
// -z leads to the fire. Work before the inn is placed in Sussex Mews.
import * as T from 'three'
import {PI,sin,cos,clamp,textureFile,group,place,mesh,box,cyl,bar,paint} from './core.js'
import {disc,hit} from './ground.js'

export const part=(p,x=0,y=0,z=0,a=0)=>place(p,group(),x,y,z,a)
const scan=(name,color,roughness,strength)=>{
  const tex=(ext,srgb)=>textureFile('sussex/'+name+'_'+ext+'.webp',srgb,8)
  const m=new T.MeshStandardMaterial({map:tex('d',true),normalMap:tex('n',false),
    roughness,normalScale:new T.Vector2(strength,strength)})
  if(name==='wood_floor')m.roughnessMap=tex('rough',false)
  m.color.setRGB(...color)
  return m
}
const oak=scan('wood_floor',[1.116,1.137,1.264],.722,.526)
export const mahogany=scan('dark_wood',[.85,.836,.793],.267,.176)
export const fumed=scan('dark_wood',[.267,.414,.576],.517,.25)
export const elm=scan('dark_wood',[1.09,1.847,2.192],.405,.31)
export const oxblood=scan('leather_red_02',[.323,.074,.147],.287,.319)
export const brass=paint(0xebbf72,.186,.856),steel=paint(0xd7d6ce,.154,.936)
export const cast=paint(0x272422,.398,.538),ink=paint(0x16191b,.41,.194)
export const lamp=new T.MeshStandardMaterial({color:0xffedce,roughness:.48,emissive:0xffb662,emissiveIntensity:2.1})
lamp.userData.indoorLamp=true
// Independent light markers allow the source to sit below a shade rather
// than in its housing. The bake groups all four outdoor lighting presets.
export function light(p,x,y,z,intensity){
  const node=place(p,new T.Object3D(),x,y,z)
  node.userData.intensity=intensity
}
export const plane=new T.PlaneGeometry()
export function face(g,m,x,y,z,w,h){
  const o=mesh(g,plane,m,x,y,z)
  o.scale.set(w,h,1)
  return o
}
const latheCache=new Map()
export function turned(p,m,x,y,z,profile,n=10){
  const id=n+'|'+profile.join('/')
  if(!latheCache.has(id))latheCache.set(id,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n))
  return mesh(p,latheCache.get(id),m,x,y,z)
}
export function ring(p,m,x,y,z,r,t=.002,n=18){
  return turned(p,m,x,y,z,[[r-t,-t],[r+t,-t],[r+t,t],[r-t,t],[r-t,-t]],n)
}
const planks=new Map()
// Give long rails, square stiles and tabletops their own piece of the
// scan. End grain, sides and top keep their correct dimensions.
export function timber(g,m,x,y,z,w,h,d,rot=0,seed=0){
  const id=[w,h,d,seed%9].join('/')
  if(!planks.has(id)){
    const geo=new T.BoxGeometry(w,h,d)
    const {position:p,normal:n,uv}=geo.attributes
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
      const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
      let u=side?c:a,v=top?c:b
      if(side?h>d:top?d>w:h>w)[u,v]=[v,-u]
      uv.setXY(i,.5+u*.67,(seed%9)*.111+.39+v*.67)
    }
    planks.set(id,geo)
  }
  return mesh(g,planks.get(id),m,x,y,z,rot)
}

// Walking obstacles also contribute contact shading at the floor.
// Project the actual furniture transforms once at assembly time.
const footprints=[]
export function obstacle(g,x,z,width,depth,angle=0){
  g.updateWorldMatrix(true,false)
  const t=g.matrixWorld.elements
  const u=t[0]*x+t[8]*z+t[12],v=t[2]*x+t[10]*z+t[14],a=Math.atan2(t[8],t[10])+angle
  if(depth===undefined)disc(v-18.4,66.8-u,width)
  else hit(v-18.4,66.8-u,width,depth,a+PI/2,false)
  footprints.push({u,v,c:cos(a),s:sin(a),r:width,d:depth})
}
// Floorboards run across the aisle as in the venue photographs. Shade
// below seats and along boards meeting the wall, including the recessed
// stairwell. Several subrectangles can share this continuous surface.
export function floor(g,l,r,back,front){
  const w=r-l,d=front-back
  const geo=new T.PlaneGeometry(w,d,Math.ceil(w/.075),Math.ceil(d/.075))
  geo.rotateX(-PI/2);geo.translate((l+r)/2,0,(front+back)/2)
  const {position:p,uv}=geo.attributes
  const shades=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    uv.setXY(i,z/2.05,x/2.05)
    let nearest=.61
    for(const item of footprints){
      const {u,v,c,s,r,d}=item,a=x-u,b=z-v
      if(d===undefined){
        if(Math.abs(a)>r+nearest||Math.abs(b)>r+nearest)continue
        nearest=Math.min(nearest,Math.hypot(a,b)-r)
      }else{
        const dx=Math.abs(a*c-b*s)-r/2,dz=Math.abs(a*s+b*c)-d/2
        if(dx>nearest||dz>nearest)continue
        nearest=Math.min(nearest,Math.max(dx,dz))
      }
    }
    const q=.395+.61*(1-Math.exp(-6.1*clamp(nearest+.035)))
    shades.push(q,q,q)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  mesh(g,geo,oak)
}
export function resetFloor(){footprints.length=0}

// Shared canvas sheets keep the pump clips, notices, book covers and
// framed prints on one material. A gutter separates neighbouring mipmaps.
const tiles=new Map()
let sheet,ctx,cursor=0,row=0,line=0
export function art(id,w,h,draw){
  if(tiles.has(id))return tiles.get(id)
  const size=2048,pad=6
  if(cursor+w+pad*2>size){cursor=0;row+=line;line=0}
  if(!sheet||row+h+pad*2>size){
    const el=document.createElement('canvas')
    el.width=el.height=size
    ctx=el.getContext('2d')
    const map=new T.CanvasTexture(el)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    sheet=new T.MeshStandardMaterial({map,roughness:.71})
    cursor=row=line=0
  }
  const x=cursor+pad,y=row+pad
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  draw(ctx,w,h)
  ctx.restore()
  const uv=new T.PlaneGeometry()
  const t=uv.attributes.uv
  for(let i=0;i<t.count;i++){
    t.setXY(i,(x+1+(w-2)*t.getX(i))/size,1-(y+h-1-(h-2)*t.getY(i))/size)
  }
  sheet.map.needsUpdate=true
  cursor+=w+pad*2;line=Math.max(line,h+pad*2)
  const tile={geo:uv,m:sheet}
  tiles.set(id,tile)
  return tile
}
export function label(g,tile,x,y,z,w,h){
  const obj=mesh(g,tile.geo,tile.m,x,y,z)
  obj.scale.set(w,h,1)
  return obj
}
export function text(c,words,x,y,h,w,color,font='Georgia',weight='bold'){
  c.fillStyle=color
  c.font=weight+' '+h+'px '+font
  c.textAlign='center';c.textBaseline='middle'
  c.fillText(words,x,y,w)
}
export function panel(g,tile,x,y,z,w,h,wood=fumed){
  const p=part(g,x,y,z)
  box(p,wood,0,0,.014,w,h,.028)
  const edge=Math.min(w,h)*.085
  for(const s of [-1,1]){
    timber(p,wood,s*(w-edge)/2,0,.031,edge,h,.027)
    timber(p,wood,0,s*(h-edge)/2,.031,w-edge,edge,.027)
    box(p,brass,s*(w/2-edge),0,.036,.006,h-2*edge,.012)
    box(p,brass,0,s*(h/2-edge),.036,w-2*edge,.006,.012)
  }
  label(p,tile,0,0,.0298,w-edge*2,h-edge*2)
  return p
}

// Pressed ribbed glass. Alternate narrow flutes around the shade rather
// than relying on lines that disappear as the player moves along the bar.
const glassShade=(()=>{
  const profile=[[.168,.003],[.168,.022],[.158,.061],[.135,.098],[.099,.134],[.055,.159],[.028,.166]]
  const n=80
  const shape=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),n)
  const {position:p}=shape.attributes
  for(let i=0;i<p.count;i++){
    const f=Math.floor(i/profile.length)%2?.987:1.008
    p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f)
  }
  shape.computeVertexNormals()
  return shape
})()
const opal=new T.MeshStandardMaterial({color:0xffd396,roughness:.27,side:T.DoubleSide,emissive:0xffa849,emissiveIntensity:.933})
opal.userData.indoorLamp=true
const shade=(()=>{
  const el=document.createElement('canvas')
  el.width=768;el.height=96
  const c=el.getContext('2d')
  const glow=c.createLinearGradient(0,0,0,el.height)
  glow.addColorStop(0,'#9a8362');glow.addColorStop(.22,'#fff8ec')
  glow.addColorStop(.73,'#fffaf1');glow.addColorStop(.9,'#e1ce9f')
  glow.addColorStop(1,'#d3ab80')
  c.fillStyle=glow;c.fillRect(0,0,el.width,el.height)
  for(let i=0;i<96;i++){
    c.fillStyle='rgba(104,74,41,.265)';c.fillRect(i*8,0,2.9,96)
    c.fillStyle='rgba(255,250,240,.79)';c.fillRect(i*8+4,0,1.8,96)
  }
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
  const glass=new T.MeshStandardMaterial({map,emissiveMap:map,color:0xffe8bb,
    side:T.DoubleSide,roughness:.302,emissive:0xffc069,emissiveIntensity:1.409})
  glass.userData.indoorLamp=true
  return glass
})()
const filament=new T.MeshStandardMaterial({color:0xffecbf,emissive:0xffce6d,emissiveIntensity:4.2,roughness:.57})
filament.userData.indoorLamp=true
const globe=new T.SphereGeometry(1,10,7)
export function bulb(g,x,y,z,r=.028){
  const p=mesh(g,globe,filament,x,y,z)
  p.scale.set(r,r*1.134,r)
}
export function pendant(g,x,z,base=2.105,ceiling=2.735,power=2){
  const p=part(g,x,base,z)
  const d=ceiling-base
  mesh(p,glassShade,shade)
  ring(p,brass,0,.003,0,.167,.004,26)
  ring(p,brass,0,.159,0,.049,.005,16)
  turned(p,brass,0,0,0,[[.058,.158],[.052,.182],[.023,.188],[.026,.203],[.013,.211],[.013,.228],[.005,.235]])
  cyl(p,brass,0,d-.021,0,.04,.071,.046,12)
  bar(p,cast,[0,.224,0],[0,d,0],.005)
  for(let h=.245,i=0;h<d-.015;h+=.044,i++){
    const t=ring(p,cast,0,h,0,.016,.0025,8)
    t.rotation.set(PI/2,i%2*PI/2,0,'YXZ')
    t.scale.z=1.75
  }
  bulb(p,0,.059,0,.044)
  light(p,0,-.043,0,power)
}
export function sconce(g,x,y,z=0,dual=false){
  const p=part(g,x,y,z)
  cyl(p,brass,0,-.129,.048,.062,.077,.074,10).rotation.x=PI/2
  for(const s of dual?[-1,1]:[0]){
    bar(p,brass,[0,-.13,.04],[s*.134,-.136,.179],.012)
    bar(p,brass,[s*.134,-.136,.179],[s*.134,-.03,.204],.013)
    turned(p,brass,s*.134,-.093,.204,[[.029,0],[.039,.036],[.026,.051],[.041,.076]])
    turned(p,opal,s*.134,-.031,.204,[[.041,0],[.047,.018],[.053,.084],[.078,.143],[.079,.153]],16)
    ring(p,brass,s*.134,.124,.204,.077,.003,16)
    bulb(p,s*.134,.06,.204)
  }
  light(p,0,.036,.299,dual?1.83:1.09)
}
const pea=new T.OctahedronGeometry(.0112)
export function string(g,a,b,drop=.024){
  const len=Math.hypot(...b.map((v,i)=>v-a[i])),n=Math.ceil(len/.114)
  let last=a
  for(let i=1;i<=n;i++){
    const q=i/n,at=a.map((v,j)=>v+q*(b[j]-v))
    at[1]-=drop*Math.sin(q*PI)
    bar(g,cast,last,at,.0025,4)
    const y=at[1]+(i%2?-.014:.008)
    const led=mesh(g,pea,filament,at[0],y,at[2]+.006)
    led.scale.y=1.27
    if(i%5===1)light(g,at[0],y+.023,at[2]+.026,.081)
    last=at
  }
}
