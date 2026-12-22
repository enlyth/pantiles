// Materials specific to the Gloster cellars. Measurements in metres.
// Interior furniture is modelled in scene coordinates, relative to tile level.
import * as T from 'three'
import {box,buffers,mesh,paint,random,textureFile,clamp} from './core.js'
import {disc,hit} from './ground.js'
import {timber} from './pubJoinery.js'

export const pine=new T.MeshStandardMaterial({
  map:textureFile('sussex/wood_floor_d.webp'),normalMap:textureFile('sussex/wood_floor_n.webp',false),
  normalScale:new T.Vector2(.35,.35),roughness:.544
})
pine.color.setRGB(1.92,1.84,1.67)
export const wax=pine.clone()
wax.color.setRGB(1.24,.82,.596)
export const enamel=paint(0x142024,.292,.196)
export const pewter=paint(0xada995,.269,.738)
export const glass=new T.MeshStandardMaterial({
  color:0xb3d4d5,metalness:.65,roughness:.07,transparent:true,opacity:.23,
  side:T.DoubleSide,depthWrite:false,envMapIntensity:1.22
})
glass.forceSinglePass=true
export const froth=paint(0xf2dfbd,.63)

function texture(canvas,srgb=false){
  const t=new T.CanvasTexture(canvas)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
  return t
}
// A hand-set tile grid and a half-bond of painted breeze blocks. The same
// seed generates their diffuse and height textures, including recessed joints.
function surface(blocks){
  const n=512,r=random(blocks?404:19),gap=blocks?1.85:1.45
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const h=document.createElement('canvas')
  h.width=h.height=n
  const d=h.getContext('2d',{willReadFrequently:true})
  c.fillStyle=blocks?'#bbbdbc':'#c1ad94';c.fillRect(0,0,n,n)
  d.fillStyle='#191919';d.fillRect(0,0,n,n)
  const w=blocks?128:64
  for(let j=0;j<8;j++)for(let i=-1;i<n/w;i++){
    const x=w*(i+(blocks&&(j&1) ? .5 : 0)),y=j*64
    const v=r(),k=.865+.215*r()
    c.fillStyle=blocks?'rgb('+[234+v*12,232+v*12,229+v*12]+')':
      'rgb('+[172*k,104*k+v*14,58*k+v*10]+')'
    for(const [layer,a,b] of [[c,gap*.73,2.5],[d,gap*.68,2.2],[d,gap*1.57,2.9]]){
      if(layer===d)layer.fillStyle=a>gap?'#cacaca':'#767676'
      layer.beginPath();layer.roundRect(x+a,y+a,w-a*2,64-a*2,b);layer.fill()
    }
    for(let q=0;q<(blocks?2:32);q++){
      const g=c.createRadialGradient(0,0,0,0,0,18)
      g.addColorStop(0,r()>.51?'rgba(255,241,200,.072)':'rgba(58,40,29,.078)')
      g.addColorStop(1,'rgba(0,0,0,0)')
      c.save();c.translate(x+r()*w,y+r()*64);c.fillStyle=g;c.fillRect(-18,-18,36,36);c.restore()
    }
  }
  for(const ctx of [c,d]){
    const pixels=ctx.getImageData(0,0,n,n)
    for(let i=0;i<pixels.data.length;i+=4){
      const m=(r()+r()+r()-1.5)*(ctx===c?7:14)
      for(let j=0;j<3;j++)pixels.data[i+j]+=m
    }
    ctx.putImageData(pixels,0,0)
  }
  return new T.MeshStandardMaterial({map:texture(canvas,true),bumpMap:texture(h),
    bumpScale:blocks?.0056:.0041,roughness:blocks?.79:.49})
}
export const quarry=surface(false),cream=surface(true),red=cream.clone()
red.color.set(0xa94032);cream.color.set(0xffefd9)

// Project a furniture footprint once for both collision and contact shadow.
const shades=[]
export function obstacle(g,x,z,w,d,rot=0){
  g.updateWorldMatrix(true,false)
  const m=g.matrixWorld.elements
  const u=m[0]*x+m[8]*z+m[12],v=m[2]*x+m[10]*z+m[14],a=rot+Math.atan2(m[8],m[10])
  if(d===undefined)disc(u,v,w)
  else hit(u,v,w,d,a,false)
  shades.push({x:u,z:v,c:Math.cos(a),s:Math.sin(a),w:d===undefined?w:w*.5,d:d&&d*.5})
}
export function floor(g){
  function patch(z0,z1,x1,n,k,left){
    const pos=[],uv=[],idx=[],colors=[]
    for(let j=0;j<=k;j++){
      const z=z0+j/k*(z1-z0),x0=left??Math.max(2.784,z-12.019+.096)
      for(let i=0;i<=n;i++){
        const x=x0+i/n*(x1-x0),p=pos.length/3
        pos.push(x,0,z)
        uv.push(x/1.6,-z/1.6)
        let distance=z<10.4?Math.min(x-.5,4.38-x,z-7,x<2.87?10.32-z:1):
          Math.min(x-2.815,x>4.44?z-11.34:4.42-x,16.27-z,13.715-x)
        for(const o of shades){
          const dx=x-o.x,dz=z-o.z
          const d=o.d===undefined?Math.sqrt(dx*dx+dz*dz)-o.w:
            Math.max(Math.abs(dx*o.c-dz*o.s)-o.w,Math.abs(dx*o.s+dz*o.c)-o.d)
          distance=Math.min(distance,d)
        }
        const a=.44+.56*clamp(1-Math.exp(-10*Math.max(0,distance)))
        colors.push(a,a,a)
        if(i&&j)idx.push(p-n-2,p-1,p,p-n-2,p,p-n-1)
      }
    }
    mesh(g,buffers(pos,idx,uv,null,colors),quarry)
  }
  patch(6.93,10.4,4.44,46,39,.41)
  patch(10.4,11.33,4.57,23,11)
  patch(11.33,16.344,13.798,115,55)
  shades.length=0
}
export function panelling(p,x,w){
  obstacle(p,x,.094,w,.195)
  const n=Math.ceil(w/.092)
  box(p,0x594333,x,.54,.012,w,1.08,.026)
  for(let i=0;i<n;i++)timber(p,wax,x+w*((i+.5)/n-.5),.533,.028,w/n-.002,1.066,.021,0,i+2)
  timber(p,wax,x,.061,.044,w,.122,.023)
  timber(p,wax,x,1.066,.042,w,.067,.033)
  timber(p,pine,x,1.12,.102,w,.042,.204)
  for(let i=0;i<Math.ceil(w);i++){
    const a=x+w*((i+.5)/Math.ceil(w)-.5)
    box(p,enamel,a,1.089,.123,.021,.019,.133)
    box(p,enamel,a,1.004,.058,.021,.158,.017)
    box(p,enamel,a,1.018,.114,.017,.157,.014).rotation.x=.771
  }
}
