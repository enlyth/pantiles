// Facade components for the mews. Each elevation uses metres from its left
// jamb, real world heights and the street-facing normal as positive local Z.
import * as T from 'three'
import {artCanvas} from './mobile.js'
import {textureFile,group,box,cyl,mesh,place,paint,bar,buffers,pbr,PI,sin,cos,lerp,clamp,random} from './core.js'
import {hit} from './ground.js'

export const iron=paint(0x24282a,.45,.47),ivory=paint(0xf4f1e7,.65),lead=paint(0x535759,.59,.36)
export const dark=paint(0x181a1b,.57,.12),brass=paint(0xe4b86a,.32,.73),zinc=paint(0xa2a5a4,.45,.7)
function limewash(){
  const map=textureFile('architecture/white_stucco_02.webp')
  const normalMap=textureFile('architecture/white_stucco_02_n.webp',false)
  return new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.32,.32),roughness:.81})
}
export const render=limewash(),brick=pbr('brick_wall_006',0xf3e4db,.65),honey=pbr('brick_wall_07',0xdfc8bb,.79)
export const wallTile=pbr('grey_roof_01',0xffffff,.58),roofTile=pbr('grey_roof_01',0x95949a,.9)
export const blockStone=pbr('stone_pavers',0xffffff,.49)
export const tileRed=paint(0xb66141,.79)
render.color.multiplyScalar(1.4);wallTile.color.setRGB(2.36,.88,.47)
blockStone.color.setRGB(1.8,1.9,1.94)
const scales=new Map([[brick,2.59],[honey,1.43],[render,2.5],[roofTile,4.06],[wallTile,3.52],[blockStone,2.8]])

const signCache=new Map(),paneCache=new Map()
const plane=new T.PlaneGeometry()
export const plate=(g,mat,x,y,z,w,h)=> {
  const o=mesh(g,plane,mat,x,y,z)
  o.scale.set(w,h,1)
  return o
}
export function artwork(width,height,draw,readBack){
  const canvas=artCanvas(width,height,readBack)
  draw(canvas.getContext('2d'),width,height)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  return new T.MeshStandardMaterial({map:tex,roughness:.63})
}
export function caption(g,lines,x,y,z,w,h,bg='#20242a',fg='#f9f3e8',opt={}){
  const key=JSON.stringify([lines,w,h,bg,fg,opt])
  if(!signCache.has(key)){
    const W=w>1.2?768:384,H=Math.max(40,Math.round(W*h/w))
    const m=artwork(W,H,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H)
      c.fillStyle=c.strokeStyle=fg
      if(opt.border!==false){
        const gap=Math.min(W,H)*.057
        c.lineWidth=gap*.32
        c.beginPath();c.roundRect(gap,gap,W-2*gap,H-2*gap,gap*1.2);c.stroke()
        for(const a of [gap*1.9,W-gap*1.9])for(const b of [gap*1.9,H-gap*1.9]){
          c.beginPath();c.arc(a,b,gap*.37,0,PI*2);c.fill()
        }
      }
      if(!Array.isArray(lines))lines=[lines]
      c.textAlign='center';c.textBaseline='middle'
      const row=H*(opt.size||.78)/lines.length
      for(const [i,text] of lines.entries()){
        const f=row*(text.startsWith('~')?.54:.87)
        c.font=(opt.style||'')+' '+f+'px '+(opt.font||'Georgia,serif')
        c.letterSpacing=opt.track?f*opt.track+'px':'0px'
        c.fillText(text.replace(/^~/,''),W/2,H*.51+row*(i+.5-lines.length/2),W*.875)
      }
    })
    signCache.set(key,m)
  }
  return plate(g,signCache.get(key),x,y,z,w,h)
}
export function wallFrame(g,x,z,X,Z,collide=false){
  const len=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x)
  const q=place(g,group(),x,0,z,a)
  q.len=len
  if(collide)hit((x+X)/2-.12*sin(a),(z+Z)/2-.12*cos(a),len+.018,.39,a)
  return q
}
export function masonry(g,mat,x,y,z,w,h,d,repeat=scales.get(mat)||2.6){
  const b=new T.BoxGeometry(w,h,d),p=b.attributes.position,uv=b.attributes.uv
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+x,v=p.getY(i)+y,f=p.getZ(i)+z
    uv.setXY(i,(i<8?f:u)/repeat,(i>=8&&i<16?-f:v)/repeat)
  }
  return mesh(g,b,mat,x,y,z)
}
export function slabRoof(g,mat,pts,y,thickness=.18,overhang=0){
  const edge=pts.map(([x,z])=>new T.Vector2(x,-z))
  if(overhang){
    // Keep the exposed flashing clear of the wall face even at an
    // angled corner. Offset the outline, leaving the footprint alone.
    const sign=T.ShapeUtils.isClockWise(edge)?1:-1
    const normals=edge.map((p,i)=>{
      const d=edge[(i+1)%edge.length].clone().sub(p)
      return d.set(-d.y,d.x).normalize().multiplyScalar(sign)
    })
    edge.forEach((p,i)=>{
      const a=normals[(i+edge.length-1)%edge.length],b=normals[i]
      const step=overhang/Math.max(.35,1+a.dot(b))
      p.addScaledVector(a,step).addScaledVector(b,step)
    })
  }
  const shape=new T.Shape(edge)
  const geometry=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false})
  const uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3)
  mesh(g,geometry,mat,0,y,0).rotation.x=-PI/2
}
export function pitched(g,x,z,X,Z,height,depth,rise,mat=roofTile,openEnd=false){
  const q=wallFrame(g,x,z,X,Z)
  const a=Math.atan2(rise,depth/2),hyp=Math.hypot(depth/2,rise)
  for(const s of [-1,1]){
    const m=masonry(q,mat,q.len/2,height+rise/2,-depth/2+s*(depth*.25+.05),q.len+.23,.135,hyp+.2)
    m.rotation.x=s*a
  }
  const b=buffers([0,height,0,0,height,-depth,0,height+rise,-depth/2],[0,1,2],[0,0,depth/2,0,depth/4,rise/2])
  for(const k of openEnd?[q.len]:[0,q.len]){
    const side=mesh(q,b,brick,k,0,0)
    side.material.side=T.DoubleSide
  }
  bar(q,lead,[-.19,height+rise+.055,-depth/2],[q.len+.19,height+rise+.055,-depth/2],.093)
  for(const k of [0,-depth]){
    box(q,ivory,q.len/2,height-.08,k,q.len+.26,.195,.19)
    bar(q,iron,[-.1,height-.045,k],[q.len+.1,height-.045,k],.096)
  }
  return q
}
export function stack(g,x,y,z,w=.91,h=2.1,n=2){
  masonry(g,brick,x,y+h*.5,z,w,h,.55)
  for(const a of [.14,.23,.32])masonry(g,brick,x,y+h-a,z,w+.09,.068,.64)
  box(g,lead,x,y+h,z,w+.14,.11,.69)
  for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5)
    cyl(g,0x9a5135,a,y+h+.285,z,.155,.12,.49,12)
    cyl(g,0x9a5135,a,y+h+.49,z,.145,.145,.09,12)
    cyl(g,0x292221,a,y+h+.537,z,.103,.103,.013,12)
  }
}
function pane(style,seed){
  const id=(Math.abs(Math.round(seed*113))%8)
  const key=style+id
  if(paneCache.has(key))return paneCache.get(key)
  const mat=artwork(128,192,(c,w,h)=>{
    const s=random(id+70)
    const sky=c.createLinearGradient(0,0,w*.11,h)
    sky.addColorStop(0,'#363e47');sky.addColorStop(.72,'#252621');sky.addColorStop(1,'#0c1011')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    const blinds=style==='blind'?h*.96:style==='office'?s()*.55*h:[0,.94,.33,.15,0,.44,.9,.02][id]*h
    for(let y=0;y<blinds;y+=4){
      const t=(.38+.2*y/h+s()*.03)
      c.fillStyle='rgba(221,213,197,'+t+')';c.fillRect(0,y,w,3.1)
    }
    if((style==='sash'||style==='carpet')&&id%3){
      for(let i=0;i<w;i++){
        const d=Math.min(w-i,i)
        if(d<(style==='carpet'?75:23)){
          c.fillStyle='rgba(224,210,191,'+(.17+.09*Math.sin(i*.45)+.08*Math.sin(i*.8))+')'
          c.fillRect(i,0,1,h)
        }
      }
    }
    c.lineWidth=7;c.strokeStyle='#0e1112';c.shadowColor='#000';c.shadowBlur=12;c.strokeRect(0,0,w,h)
  })
  mat.roughness=.115;mat.metalness=.28
  mat.userData.light='pane'+(id%6)
  paneCache.set(key,mat);return mat
}
function swungDoor(q,w,h,style,label){
  const col=style==='service'?paint(0x455057):paint(0x141718,.43)
  box(q,ivory,0,h/2,-.102,w,h,.08)
  box(q,col,0,h/2,-.044,w-.115,h-.062,.07)
  for(const sx of [-1,1])for(const [a,b] of [[.105,.395],[.452,.82],[.87,.955]]){
    const m=w*.202,x=m*sx
    box(q,0x0e1213,x,(a+b)*h/2,-.005,m*1.74,h*(b-a),.02)
    box(q,col,x,(a+b)*h/2,.011,m*1.45,h*(b-a)-.028,.022)
  }
  box(q,brass,0,h*.234,.032,.367,.084,.042)
  box(q,0x6c5430,0,h*.235,.055,.319,.035,.009)
  cyl(q,brass,.013,h*.493,.059,.048,.048,.105,12).rotation.x=PI/2
  mesh(q,new T.SphereGeometry(.043,12,8),brass,.013,h*.493,.116)
  if(label)caption(q,label,0,h*.893,.03,w*.68,.102,'#141718','#ffefcb',{border:false,style:'italic'})
  box(q,blockStone,0,.02,.027,w,.054,.29)
}
function glazing(q,w,h,style,seed,label,cols,lines){
  if(style==='solid'||style==='service'){swungDoor(q,w,h,style,label);return}
  if(style==='void')return
  const office=style==='office'||style==='modern',heavy=style==='carpet',c=heavy?iron:ivory
  box(q,0x6a6254,0,h/2,-.201,w+.03,h+.02,.045)
  plate(q,pane(style,seed),0,h/2,-.127,w-.085,h-.08)
  for(const s of [-1,1]){
    box(q,c,s*(w/2-.038),h/2,-.104,.074,h,.105)
    box(q,c,0,h/2+s*(h/2-.038),-.104,w-.072,.075,.105)
    box(q,c,s*(w/2-.08),h/2,-.081,.026,h,.036)
  }
  const columns=cols??(office?1:heavy?Math.max(3,Math.round(w/.36)):w>1.78?4:w<.8?2:3)
  const rows=lines??(office?2:h>1.76?5:4)
  for(let j=1;j<columns;j++)box(q,c,w*(j/columns-.5),h/2,-.093,.025,h-.12,.046)
  for(let j=1;j<rows;j++){
    const meeting=j===Math.floor(rows/2)
    box(q,c,0,office?h*.59:j*h/rows,-.087,w-.1,meeting?.059:.023,meeting?.084:.044)
  }
  box(q,style==='sash'?iron:ivory,0,-.022,-.04,w+.105,.064,.256)
}

// Lay each course out in a continuous UV frame. Reveal strips return into the
// jambs so looking along the alley shows actual shadows and inset joinery.
export function elevation(g,mat,bottom,top,openings=[],opts={}){
  const length=g.len,thick=opts.recess||.158,z=opts.z||0,scale=opts.scale||scales.get(mat)||2.6
  const p=[],u=[],idx=[],c=[]
  function panel(x0,y0,x1,y1){
    if(x1-x0<.001||y1-y0<.001)return
    const k=p.length/3
    const ys=[y0,y1]
    for(const b of [bottom+.13,bottom+.48,top-.20])if(b>y0&&b<y1)ys.push(b)
    ys.sort((a,b)=>a-b)
    for(let j=0;j<ys.length;j++){
      const y=ys[j]
      for(const x of [x0,x1]){
        p.push(x,y,z);u.push(x/scale+(opts.u||0),y/scale)
        const depth=opts.weather??.29
        const damp=clamp((bottom+.45-y)/.45)*(.81+.19*sin(1+x*7))
        const l=1-depth*damp-.10*clamp((y-top+.2)/.2)
        c.push(l,l*(1+.045*damp),l*(1-.085*damp))
      }
      const a=k+j*2
      if(j)idx.push(a-2,a-1,a,a-1,a+1,a)
    }
  }
  const all=openings.map(([x,y,w,h,type='sash',label='',cols,lines])=>({x,y,w,h,type,label,cols,lines}))
  const cuts=[0,length]
  for(const o of all)cuts.push(Math.max(0,o.x-o.w/2),Math.min(length,o.x+o.w/2))
  cuts.sort((a,b)=>a-b);all.sort((a,b)=>a.y-b.y)
  for(let j=1;j<cuts.length;j++){
    const l=cuts[j-1],r=cuts[j],mid=(l+r)/2
    if(r-l<.001)continue
    let y=bottom
    for(const o of all)if(Math.abs(o.x-mid)<o.w/2){
      panel(l,y,r,o.y);y=o.y+o.h
    }
    panel(l,y,r,top)
  }
  if(p.length){
    const wall=mesh(g,buffers(p,idx,u,null,c),mat)
    if(mat.map)wall.material.side=T.DoubleSide
  }
  for(const {x,y,w,h,type,label,cols,lines} of all){
    const q=place(g,group(),x,y,z)
    const m=opts.jamb||mat
    for(const s of [-1,1]){
      masonry(q,m,s*(w/2+.009),h/2,-thick/2-.005,.024,h+.024,thick)
      masonry(q,m,0,h*.5+s*(h/2+.008),-thick/2-.004,w,.024,thick)
    }
    if(opts.soldiers){
      const n=Math.round(w/.066)
      for(let i=0;i<n;i++){
        const color=[0x8d4432,0x984b36,0xad6141,0x91523c,0xa7583e][(i*47+Math.floor(x*71))%5]
        box(q,color,w*((i+.5)/n-.5),h+.118,.005,w/n-.006,.211,.021)
      }
    }
    glazing(q,w,h,type,x+g.position.x*7+y*13,label,cols,lines)
  }
  return g
}
export function pipe(g,x,base,height,z=.069){
  cyl(g,iron,x,(height+base)/2,z,.054,.054,height-base,12)
  for(let y=base+.31;y<height;y+=2.7){
    for(const j of [0,.073])cyl(g,iron,x,y+j,z,.067,.067,.034,12)
    box(g,iron,x,y+.03,z*.4,.188,.026,z*.8)
  }
  cyl(g,iron,x,base+.11,z,.08,.067,.21,12)
}
export function cornice(g,y,z=.07,col=ivory){
  for(const [a,h,d] of [[-.18,.03,.12],[-.1,.124,.15],[0,.08,.22],[.068,.035,.266]]){
    box(g,col,g.len/2,y+a,z,g.len,h,d)
  }
}
export function sidings(g,y0,y1,z=.014){
  const n=Math.ceil((y1-y0)/.179)
  for(let i=0;i<n;i++){
    const a=y0+(y1-y0)*(i+.5)/n
    const q=box(g,i%3===0?0xe2dfd6:0xebe7dc,g.len/2,a,z,g.len,(y1-y0)/n-.005,.038)
    q.rotation.x=-.095
  }
}
