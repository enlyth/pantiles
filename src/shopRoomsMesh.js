// Collect each room in its own coordinate frame. The atlas, repeated
// mouldings, stock and walls render in a single draw per visible shop.
import * as T from 'three'
import {random,clamp,PI,cos,sin} from './core.js'
import {roomArt,tile,tileScale} from './shopRoomsAtlas.js'
import {shopLight} from './shopHours.js'

const displays=new Map()
const metal=new Set([0xc7995c,0xa0b1b6,0x604429])
const satin=new Set([0xfff7db,0xfffaff,0x3d2720,0x643825,0x996043,0x892e22])
function displayMaterial({style,name}){
  const type=style==='vacant'||style==='cafe'||style==='hotel'?style:
    style==='dining'||style==='casa'||name.startsWith('The Buzz')?'restaurant':
    name.startsWith('Hotel')?'hotel':name==='Old Auction House'?'pub':'shop'
  if(!displays.has(type)){
    const material=new T.MeshStandardMaterial({map:roomArt,vertexColors:true,roughness:.79})
    material.userData.shopRoom=true
    material.onBeforeCompile=shader=>displayShader(shader,shopLight(type))
    displays.set(type,material)
  }
  return displays.get(type)
}
// Warm contribution from the room's own lights. Keep the daylight field,
// sun, fog and shadows, including the changing sun on the front displays.
function displayShader(shader,light){
  shader.uniforms.displayPower=light
  // A single finish byte distinguishes plaster and fabric, polished wood
  // and ceramics, and the small brass or stainless steel fittings.
  shader.vertexShader='attribute float finish; varying float polish;\n'+shader.vertexShader
    .replace('#include <color_vertex>','#include <color_vertex>\npolish=finish;')
  shader.fragmentShader='#define DISPLAY_ROOM\nuniform float displayPower;\nvarying float polish;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*(1.-.71*polish);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=.73*smoothstep(.51,.86,polish);')
    .replace('#include <emissivemap_fragment>',
      'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.23,.209,.188)*displayPower;')
}
const palettes=new Map()
function rgb(tint){
  if(!palettes.has(tint))palettes.set(tint,new T.Color(tint).toArray())
  return palettes.get(tint)
}

export function roomMesh(parent,opts){
  const {width,depth,height,seed,level}=opts
  const rnd=random(7831+61*seed)
  const verts=[],normals=[],uv=[],indices=[],colors=[],finishCodes=[]
  const lamps=[],shadow=[]
  const h=height-level,L=-width*.5,R=width*.5,B=-depth
  let x0=0,y0=0,z0=0,c=1,s=0
  function point(x,y,z){return [x0+x*c+z*s,y0+y,z0+z*c-x*s]}
  function normal(x,y,z){return [x*c+z*s,y,z*c-x*s]}
  function place(x,y,z,turn,draw){
    const prev=[x0,y0,z0,c,s]
    const [a,b,d]=point(x,y,z)
    const u=cos(turn),v=sin(turn)
    x0=a;y0=b;z0=d
    const C=c*u-s*v
    s=s*u+c*v;c=C
    draw()
    ;[x0,y0,z0,c,s]=prev
  }
  // The bake uses these centres. The same coordinates supply the small,
  // directional pools of light on furniture, goods and panelled walls.
  function lamp(x,y,z,k=1){
    const pos=point(x,y,z)
    lamps.push([...pos,k])
    if(k<.57)return
    const o=new T.Object3D()
    o.position.fromArray(pos);o.position.y+=level;o.userData.intensity=k*.59
    parent.add(o)
  }
  function shade(x,z,w,d){
    const [a,,b]=point(x,0,z)
    const xw=(Math.abs(c)*w+Math.abs(s)*d)*.57
    const zw=(Math.abs(s)*w+Math.abs(c)*d)*.57
    shadow.push([a,b,1/(xw*xw),1/(zw*zw)])
  }
  function vertex(p,n,col,u,v,gain=1){
    verts.push(...p)
    normals.push(Math.round(n[0]*127),Math.round(n[1]*127),Math.round(n[2]*127))
    uv.push(Math.round(u*65535),Math.round(v*65535))
    finishCodes.push(metal.has(col)?255:satin.has(col)?111:0)
    const [r,g,b]=rgb(col)
    colors.push(r*gain,g*gain,b*gain)
  }
  function quad(a,b,d,e,n,col,key='plain',k=1){
    const q=verts.length/3,[u,v]=tile(key),step=key==='plain'?0:tileScale
    const m=normal(...n)
    vertex(point(...a),m,col,u,v,k)
    vertex(point(...b),m,col,u+step,v,k)
    vertex(point(...d),m,col,u+step,v+step,k)
    vertex(point(...e),m,col,u,v+step,k)
    indices.push(q,q+1,q+3,q+3,q+1,q+2)
  }
  function box(x,y,z,w,H,d,tint,pattern='plain',gain=1){
    const a=x-w*.5,b=x+w*.5,f=z+d*.5,t=z-d*.5,l=y-H*.5,m=y+H*.5
    quad([a,l,f],[b,l,f],[b,m,f],[a,m,f],[0,0,1],tint,pattern,gain)
    quad([b,l,t],[a,l,t],[a,m,t],[b,m,t],[0,0,-1],tint,'plain',gain)
    quad([a,l,t],[a,l,f],[a,m,f],[a,m,t],[-1,0,0],tint,'plain',gain)
    quad([b,l,f],[b,l,t],[b,m,t],[b,m,f],[1,0,0],tint,'plain',gain)
    quad([a,m,f],[b,m,f],[b,m,t],[a,m,t],[0,1,0],tint,pattern==='grain'?'grain':'plain',gain)
    quad([a,l,t],[b,l,t],[b,l,f],[a,l,f],[0,-1,0],tint,'plain',gain)
  }
  // A plane facing +z, pitched from vertical toward the viewer at +pi/2.
  // A subdivided surface follows local sources and contact shadows.
  function plane(x,y,z,w,H,col,key='plain',pitch=0,step=100,gain=1){
    const [u,v]=tile(key),nx=Math.ceil(w/step),ny=Math.ceil(H/step)
    const du=key==='plain'?0:tileScale
    const sn=sin(pitch),cs=cos(pitch),n=normal(0,sn,cs)
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const t=H*(j/ny-.5),a=x+w*(i/nx-.5)
      const q=verts.length/3
      vertex(point(a,y+t*cs,z-t*sn),n,col,u+i/nx*du,v+j/ny*du,gain)
      if(i&&j)indices.push(q-nx-2,q-nx-1,q-1,q-1,q-nx-1,q)
    }
  }
  // Turned shapes use one shared ring between adjacent spans. A fourth
  // parameter controls radial pleats in fabric or a fluted shade.
  function turned(x,y,z,rings,tint,n=8,key='plain',gain=1){
    const [u,v]=tile(key),a=verts.length/3,du=key==='plain'?0:tileScale
    for(let k=0;k<rings.length;k++){
      const [h,r,d=r,f=0]=rings[k]
      const [y1,r1]=rings[Math.max(0,k-1)],[y2,r2]=rings[Math.min(rings.length-1,k+1)]
      const angle=Math.atan2(r1-r2,y2-y1)
      for(let j=0;j<n;j++){
        const t=2*PI*j/n
        const sn=sin(t),cs=cos(t),fold=j%2?1-f:1
        const nx=sn*fold, nz=cs*fold
        const norm=normal(sn*cos(angle),sin(angle),cs*cos(angle))
        vertex(point(x+nx*r,y+h,z+nz*d),norm,tint,u+(.5+.5*sn)*du,v+k/(rings.length-1)*du,gain*(j%2?1-1.6*f:1))
        if(k){
          const p=a+k*n+j,b=a+k*n+(j+1)%n
          indices.push(p-n,b-n,p,p,b-n,b)
        }
      }
    }
    const last=a+n*(rings.length-1)
    for(let j=1;j<n-1;j++)indices.push(a,a+j+1,a+j,last,last+j,last+j+1)
  }
  function cyl(x,y,z,r,H,col,n=8,gain=1){
    turned(x,y,z,[[-H/2,r],[H/2,r]],col,n,'plain',gain)
  }
  // Thin tubes, straps, branches and chair spindles between two anchors.
  function bar(a,b,r,tint,n=5){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3(...a)).normalize()
    const up=Math.abs(axis.y)<.98?new T.Vector3(0,1,0):new T.Vector3(1,0,0)
    const q=up.cross(axis).normalize(),t=axis.clone().cross(q),o=verts.length/3
    for(let i=0;i<n;i++){
      const angle=2*PI*i/n,v=q.clone().multiplyScalar(cos(angle)).addScaledVector(t,sin(angle))
      const m=normal(v.x,v.y,v.z)
      for(const p of [a,b])vertex(point(p[0]+r*v.x,p[1]+r*v.y,p[2]+r*v.z),m,tint,.05,.95)
      const l=o+2*i,p=o+2*((i+1)%n)
      indices.push(l,p,l+1,l+1,p,p+1)
    }
  }
  function finish(){
    for(let i=0;i<verts.length;i+=3){
      const x=verts[i],y=verts[i+1],z=verts[i+2]
      const nx=normals[i]/127,ny=normals[i+1]/127,nz=normals[i+2]/127
      const front=clamp(1+z/depth)
      let k=.57+.25*ny+.34*front*front*(.8+.5*nz)
      for(let j=0;j<lamps.length;j++){
        const l=lamps[j],u=l[0]-x,v=l[1]-y,w=l[2]-z,d2=u*u+v*v+w*w
        if(d2>32)continue
        const incidence=Math.max(0,(u*nx+v*ny+w*nz)/Math.sqrt(d2+.004))
        k+=l[3]*(.22+incidence)*(.45+.55*clamp(v+.6))/(.46+d2)
      }
      // Ambient occlusion in the room corners and under the furniture.
      const near=Math.min(x-L,R-x,z-B,h-y)
      let ao=1-.19*clamp(1-near*3)
      if(y<.23)ao*=.77+.23*clamp(y/.23)
      if(Math.abs(y)<.013&&ny>.9){
        for(let j=0;j<shadow.length;j++){
          const [a,b,u,v]=shadow[j],q=(x-a)**2*u+(z-b)**2*v
          if(q<3)ao*=.39+.61*clamp(q*.38)
        }
      }
      const light=k*ao
      colors[i]=T.DataUtils.toHalfFloat(colors[i]*light*1.115)
      colors[i+1]=T.DataUtils.toHalfFloat(colors[i+1]*light)
      colors[i+2]=T.DataUtils.toHalfFloat(colors[i+2]*light*.91)
    }
    // Retain metre-accurate positions and HDR lighting. The normal, UV
    // and colour streams together use thirteen bytes per vertex.
    const geometry=new T.BufferGeometry()
    geometry.setIndex(indices)
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geometry.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
    geometry.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
    geometry.setAttribute('color',new T.Float16BufferAttribute(colors,3))
    geometry.setAttribute('finish',new T.Uint8BufferAttribute(finishCodes,1,true))
    const m=new T.Mesh(geometry,displayMaterial(opts))
    m.name='Shop room • '+opts.name
    m.position.y=level;m.castShadow=m.receiveShadow=true
    m.userData.roomDisplay=true
    parent.add(m)
  }
  return {...opts,L,R,B,h,rnd,pick:a=>a[Math.floor(rnd()*a.length)],
    place,lamp,shade,quad,box,plane,turned,cyl,bar,finish}
}
