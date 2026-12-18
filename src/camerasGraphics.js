// Small typography, lens coatings and artwork for the photographic shop.
// All the tickets, packaging and decals share one or two sheets of artwork.
import * as T from 'three'
import {artCanvas} from './mobile.js'
import {mesh,box,textureFile,PI} from './core.js'

const graphics=new Map(),edge=2048,gap=5
let sheet,surface,rows=[],bottom=0
function region(key,w,h,draw){
  if(graphics.has(key))return graphics.get(key)
  const W=w+gap*2,H=h+gap*2
  let row
  for(const r of rows)if(r.x+W<=edge&&r.h>=H&&(!row||r.h<row.h))row=r
  if(!row){
    if(!sheet||bottom+H>edge){
      const canvas=artCanvas(edge,edge)
      sheet=new T.CanvasTexture(canvas)
      sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=6
      surface=new T.MeshStandardMaterial({map:sheet,alphaTest:.37,roughness:.59})
      rows=[];bottom=0
    }
    row={x:0,y:bottom,h:H};rows.push(row);bottom+=H
  }
  const x=row.x+gap,y=row.y+gap
  row.x+=W
  const ctx=sheet.image.getContext('2d')
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  draw(ctx,w,h)
  ctx.restore();sheet.needsUpdate=true
  const geo=new T.PlaneGeometry(),a=geo.attributes.uv
  for(let i=0;i<a.count;i++)a.setXY(i,(x+.5+a.getX(i)*(w-1))/edge,1-(y+.5+(1-a.getY(i))*(h-1))/edge)
  const result=[geo,surface]
  graphics.set(key,result)
  return result
}
export function print(g,key,x,y,z,w,h,W,H,draw){
  const card=mesh(g,...region(key,W,H,draw),x,y,z)
  card.scale.set(w,h,1)
  return card
}
export function type(c,value,x,y,sz,ink,width,font='Arial',weight='normal'){
  c.font=weight+' '+sz+'px '+font
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink
  c.fillText(value,x,y,width)
}
export function label(g,text,x,y,z,w,h,bg,fg,style='bold',font='Arial',height=50){
  const key=[text,w,h,bg,fg,style,font].join('|')
  return print(g,key,x,y,z,w,h,Math.min(694,Math.max(78,Math.round(height*w/h))),height,(c,W,H)=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
    type(c,text,W/2,H*.535,H*.758,fg,W*.945,font,style)
  })
}
function disk(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
export function optic(g,x,y,z,r,i=0){
  const tint=i%3
  return print(g,'front element '+tint,x,y,z,r*2,r*2,152,152,(c,w,h)=>{
    c.translate(w/2,h/2)
    disk(c,0,0,75,'#242426');disk(c,0,0,71,'#090b11')
    for(let i=0;i<3;i++)disk(c,0,0,68-i*3,i%2?'#101013':'#373736')
    const a=c.createRadialGradient(-8,-1,1,1,-2,59)
    a.addColorStop(0,'#0b0b12');a.addColorStop(.43,['#111c25','#2c202f','#1f2233'][tint])
    a.addColorStop(.83,['#275055','#4e243d','#343061'][tint]);a.addColorStop(1,'#101621')
    disk(c,0,0,59,a)
    for(let j=0;j<9;j++){
      c.rotate(2*PI/9);c.fillStyle='#14161aca';c.strokeStyle='#313234'
      c.beginPath();c.moveTo(17,-7);c.lineTo(31,-34);c.lineTo(17,-39);c.lineTo(10,-14)
      c.fill();c.stroke()
    }
    disk(c,0,0,16,'#05060a')
    c.fillStyle='rgba(174,219,235,.45)'
    c.beginPath();c.ellipse(-24,-34,16,6,-.58,0,PI*2);c.fill()
    disk(c,-11,-42,4,'#fbf6df')
    disk(c,17,16,7,'#af71d567');disk(c,26,25,4,'#83da9547')
  })
}

const photos=['clock','bandstand','arcade','bath','entrance','church','spring','court']
const paper=new Map(),quad=new T.PlaneGeometry()
export function photoPaper(id){
  const file=photos[id%photos.length]
  if(!paper.has(file)){
    const map=textureFile('cameras/'+file+'.jpg')
    paper.set(file,new T.MeshStandardMaterial({map,roughness:.391,metalness:.053}))
  }
  return paper.get(file)
}
export function photograph(g,x,y,z,w,h,id,framed=true){
  const border=Math.min(.05,h*.122),mat=photoPaper(id)
  if(framed){
    box(g,id%3===2?0x74482c:0x262527,x,y,z,w,h,.033)
    box(g,0xf3ede0,x,y,z+.017,w-.025,h-.025,.009)
  }
  const image=mesh(g,quad,mat,x,y,z+(framed?.024:0))
  image.scale.set(w-(framed?border*2:0),h-(framed?border*2:0),1)
  return image
}
function icon(c,x,y,size,kind){
  c.save();c.translate(x,y);c.scale(size,size)
  if(kind==='lens'){
    c.fillStyle='#252527';c.fillRect(-.31,-.43,.62,.84)
    for(const k of [-.385,-.236,-.203,.08,.111,.30]){
      c.fillStyle='#555558';c.fillRect(-.33,k,.66,.019)
    }
    c.fillStyle='#ad3735';c.fillRect(-.325,-.31,.65,.027)
  }else if(kind==='optics'){
    c.fillStyle='#395044';c.fillRect(-.367,-.375,.31,.766);c.fillRect(.055,-.375,.31,.766)
    c.fillStyle='#252525';c.fillRect(-.22,-.208,.44,.163)
    for(const i of [-1,1]){
      c.fillRect(i*.207-.132,-.44,.262,.076)
      c.fillRect(i*.207-.174,.303,.348,.082)
    }
  }else{
    c.fillStyle='#29292a';c.fillRect(-.456,-.254,.916,.538)
    c.fillRect(-.135,-.338,.298,.149);c.fillRect(.301,-.302,.122,.061)
    disk(c,0,.015,.247,'#696869');disk(c,0,.015,.22,'#16161b')
    disk(c,0,.015,.119,'#334b50');disk(c,-.04,-.039,.026,'#d2dbda')
  }
  c.restore()
}
const items=[
  ['Canon','EOS R50','#e0ddd8','#b5212a','camera'],['Nikon','Z50 II','#25242a','#f1c51f','camera'],
  ['FUJIFILM','X-T5','#1d2122','#327147','camera'],['SONY','α 7 IV','#333439','#c05722','camera'],
  ['SIGMA','24 – 70 mm','#efece4','#171719','lens'],['Canon','RF 50 mm','#e8e3df','#bc1935','lens'],
  ['Nikon','Z 24 – 120 mm','#252528','#f0c52f','lens'],['SONY','FE 35 mm','#343436','#d56827','lens'],
  ['HAWKE','ENDURANCE  8×42','#e6e1d4','#506043','optics'],['ZEISS','HDX  10×42','#172434','#2858a0','optics'],
  ['ILFORD','HP5 PLUS 400','#ebeae3','#468748','film'],['ILFORD','FP4 PLUS 125','#efede7','#6c8598','film'],
  ['FUJIFILM','C200 • 36','#eeeede','#219448','film'],['instax','mini • 10','#fcfdef','#22a4be','film']
]
export function carton(g,x,y,z,id,scale=1){
  const [brand,name,bg,stripe,kind]=items[id]
  const light=bg[1]!=='e'&&bg[1]!=='f'
  const [w,h,d]=(kind==='film'?[.087,.063,.064]:kind==='lens'?[.151,.239,.148]:
    kind==='optics'?[.214,.252,.161]:[.269,.159,.181]).map(v=>v*scale)
  const fg=light?'#edeae7':'#1b1c1e'
  box(g,parseInt(bg.slice(1),16),x,y+h*.5,z,w,h,d)
  print(g,'box'+id,x,y+h*.5,z+d*.5+.001,w,h,kind==='film'?136:216,kind==='lens'?238:147,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=stripe;c.fillRect(0,H*.897,W,H*.103)
    type(c,brand,W*.5,H*.154,H*.207,fg,W*.893,'Arial','bold')
    if(kind==='film'){
      c.fillStyle=stripe;c.fillRect(0,H*.36,W,H*.33)
      type(c,name,W*.5,H*.54,H*.197,'#fff',W*.935,'Arial','bold')
      type(c,'35 mm     36',W*.504,H*.789,H*.124,fg,W*.89)
    }else{
      icon(c,W*.5,H*.483,Math.min(W*.67,H*.482),kind)
      type(c,name,W*.5,H*.795,H*.138,fg,W*.872,'Arial','bold')
    }
  })
  return [w,h,d]
}
const stock=[
  ['EOS R50','18 – 45 mm','£689'],['Z50 II','16 – 50 mm','£899'],['X-T5','Body + 35 mm','£1,529'],['α 7 IV','28 – 70 mm','£1,849'],
  ['24 – 70 mm','F2.8  •  Art','£1,059'],['RF 50 mm','F1.8  •  STM','£199'],['Z 24 – 120','F4  •  S','£969'],['FE 35 mm','F1.8','£479'],
  ['8 × 42','Endurance ED','£259'],['10 × 42','Conquest HDX','£1,129'],
  ['35 mm','Film processing','C41'],['USED','Fully checked','£349']
]
export function price(g,x,y,z,id,s=1){
  const [name,details,cost]=stock[id]
  const w=.108*s,h=.063*s
  const a=print(g,'ticket'+id,x,y+h*.48,z,w,h,151,92,(c,W,H)=>{
    c.fillStyle='#f7f1dc';c.fillRect(0,0,W,H)
    c.fillStyle='#1a3264';c.fillRect(0,0,W,H*.224)
    type(c,'PANTILES CAMERAS',W/2,11,13,'#fff',W*.915,'Arial','bold')
    type(c,name,W/2,37,26,'#1f2425',W*.97,'Arial','bold')
    type(c,details,W/2,57,14,'#444',W*.943)
    type(c,cost,W/2,77,24,'#a02222',W*.925,'Arial','bold')
  })
  a.rotation.x=-.269
  box(g,0x25272b,x,y+.006,z-.005,w+.004,.01,.023)
}
