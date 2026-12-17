// The outskirts behind the hand-modelled Pantiles. See data/geo/README.md for sources.
// s goes northeast, t goes southeast. AOD values are reduced by the scene's 80.6m datum.
import * as T from 'three'
import { church, nearbyCorner } from './church.js'
import surroundings from '../data/geo/context.json' with { type: 'json' }
import { box, cyl, mesh, group, buffers, place, paint, random, textureFile } from './core.js'

const { PI, hypot, max, min, round } = Math
const ivory = 0xe6dfd0, lead = 0x535966, metal = 0x363c3e, lintel = 0xb4a38e
const cache = new Map()
function material(key, color, build, roughness = .86) {
  if (!cache.has(key)) {
    if (typeof document === 'undefined') return paint(color)
    const map = build()
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    if (map.isCanvasTexture) map.anisotropy = 4
    cache.set(key, new T.MeshStandardMaterial({map, color, roughness}))
  }
  return cache.get(key)
}
function stone(name, color = 0xffffff) {
  return material(name + color, color, () => textureFile('architecture/' + name + '.webp'))
}

function panel(parent, c, w, h, x, y, z, u = 1, v = 1) {
  const geo = new T.PlaneGeometry(w,h)
  const uv = geo.getAttribute('uv')
  for (let i=0; i<4; i++) uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v)
  mesh(parent, geo, c, x, y, z)
}

// Several variations on a sash light, with reflections, mullions and curtains.
// Single quad per window keeps the distant terraces inexpensive.
function sash(style, variant) {
  return material(style+variant, 0xffffff, () => {
    const canvas = document.createElement('canvas')
    canvas.width=128
    canvas.height=192
    const ctx=canvas.getContext('2d')
    const modern = style !== 'sash'
    function rect(color,x,y,w,h) {
      ctx.fillStyle=color
      ctx.fillRect(x,y,w,h)
    }
    const frame=modern?'#816b55':'#e4ddcf'
    rect('#352e2e',0,0,128,192)
    rect(frame,4,6,121,182)
    const reflection=ctx.createLinearGradient(0,9,18,190)
    reflection.addColorStop(0,['#75848d','#687884','#899499','#6b767f'][variant])
    reflection.addColorStop(.65,'#283138')
    reflection.addColorStop(1,'#544d48')
    rect(reflection,9,11,111,170)
    if(variant===1 || variant===3) {
      rect('#fff1cd44',10,11,variant===1?16:31,170)
      rect('#fff1cd31',92,11,27,170)
    }
    for (const xx of modern?[62]:[45,82]) rect(frame,xx,10,modern?5:1.8,173)
    if (!modern) {
      for(let i=1;i<6;i++) rect(frame,9,10+28*i,111,i===3?6:2)
    } else if (style==='bronze') {
      rect('#343435',0,121,128,4)
      for(let i=0;i<13;i++) rect('#343435',2+i*10,121,2,71)
    }
    rect('#1f21224a',4,6,121,14)
    const texture=new T.CanvasTexture(canvas)
    texture.name=`window/${style}/${variant}`
    return texture
  }, .36)
}

// Roof vertices share an inset hipped ridge on the building's longer axis.
function roof(parent, p, base, rise) {
  const center = p.reduce(([x,z],[a,b]) => [x+a/p.length,z+b/p.length], [0,0])
  const long = p.map(([x,z],i) => {
    const [xx,zz]=p[(i+1)%p.length]
    return [xx-x,zz-z,hypot(xx-x,zz-z)]
  }).sort((a,b)=>b[2]-a[2])[0]
  const ux=long[0]/long[2], uz=long[1]/long[2]
  const ridge=p.map(([x,z]) => {
    const d=rise ? ((x-center[0])*ux+(z-center[1])*uz)*.65 : 0
    return [center[0]+ux*d,base+rise,center[1]+uz*d]
  })
  const vertices=[],idx=[],uv=[]
  for(let i=0;i<p.length;i++) {
    const j=(i+1)%p.length
    const [x,z]=p[i], [xx,zz]=p[j]
    const k=vertices.length/3
    vertices.push(x,base,z,...ridge[i],...ridge[j],xx,base,zz)
    idx.push(k,k+1,k+3,k+1,k+2,k+3)
    const span=hypot(xx-x,zz-z)/4
    uv.push(0,0,0,1,span,1,span,0)
  }
  mesh(parent,buffers(vertices,idx,uv),stone('roof_slates_03'))
}

function terrace(parent, {id,name,points,lidar}) {
  const modern = id===1118080140 // The Potteries opened after this LiDAR survey
  const rand=random(id)
  const [ground,low,median,peak]=lidar
  const y=modern ? -.4 : ground-80.6
  const h=modern ? 14.4 : max(3.5,min(median-1, max(low,median-2.3))-ground)
  const n=modern ? 4 : max(1,round(h/3.05))
  // Head heights of the five shopfronts built in greyLady.js and west.js.
  // Preserve the upper flats, including the shortened lights on the slope.
  const retail=modern?{2:4.582,3:3.855,4:3.451,5:3.152,6:2.88}:null
  const buff = modern && stone('yellow_brick',0xf7e2c7)
  const wall = modern ? stone('white_stucco_02',0xfff0db) : [
    stone('yellow_brick'), stone('red_bricks_04'), stone('red_bricks_04',0xd1c4bd),
    stone('white_stucco_02'),stone('white_stucco_02',0xeee6d5)
  ][Math.floor(rand()*5)]
  const g=place(parent,group(),0,y,0)
  g.name=name || 'OSM '+id
  for(let i=0;i<points.length;i++) {
    const [x,z]=points[i], [xx,zz]=points[(i+1)%points.length]
    const span=hypot(xx-x,zz-z)
    if (span<.02) continue
    const side=place(g, group(), (x+xx)/2,0,(z+zz)/2, PI-Math.atan2(zz-z,xx-x))
    const tile=modern?4:2.7
    // Deep skirt for the side streets at different elevations.
    const base=retail?.[i]!==undefined?retail[i]-y:-10
    panel(side,modern&&i>=2&&i<=4?buff:wall,span,h-base,0,(h+base)/2,0,span/tile,(h-base)/tile)
    if (span<1.8) continue
    box(side,ivory,0,h-.12,0,span+.12,.24,.27)
    const close=modern || (Math.abs(x)<140 && z<55 && z>-40)
    const bays=max(1,round(span/(modern?3:2.75)))
    const level=h/n, width=min(modern?2.23:1.26,span/bays*.7)
    for(let floor=0;floor<n;floor++){
      if(modern&&level*floor-.115>base) box(side,ivory,0,level*floor,.05,span,.086,.12)
      for(let col=0;col<bays;col++) {
        const wx=((col+.5)/bays-.5)*span
        const variant=Math.floor(rand()*4)
        const centre=level*(floor+.5),half=level*(modern?.445:.295)
        const bottom=max(centre-half,base+.09),height=centre+half-bottom
        if(height<.12)continue
        const wy=bottom+height*.5
        panel(side,sash(modern ? (floor ? 'bronze':'shop') : 'sash',variant),width,height,wx,wy,.034)
        if(close) box(side,modern?0x947c63:ivory,wx,wy-height/2,.07,width+.17,.12,.25)
        if(modern) {
          for(const dir of [-1,1]) box(side,0x947c63,wx+dir*width/2,wy,.072,.105,height,.16)
        }
      }
    }
    if(modern) {
      // Low parapets, with open pergola frames above the roof terraces.
      box(side,i>=2&&i<=4?buff:ivory,0,h+.371,-.165,span,.787,.35)
      box(side,ivory,0,h+.775,-.165,span+.12,.075,.432)
      if(i>=2&&i<=6){
        const n=Math.ceil(span/3.3)
        for(let j=0;j<=n;j++)box(side,metal,(span-1.8)*(j/n-.5),h+1.17,-1.083,.09,2.34,.118)
        box(side,metal,0,h+2.319,-1.083,span-1.52,.11,.152)
      }
    }
  }
  if(modern) {
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    mesh(g,new T.ShapeGeometry(shape),lead,0,h,0).rotation.x=-PI/2
    return
  }
  const rise=max(.42,min(3.1,peak-ground-h))
  roof(g,points,h,rise)
  if (h>4.5) {
    // Set chimney stacks back from the eaves along both adjoining walls.
    const [a,b]=points[0]
    const inward=([u,v])=>[(u-a)/hypot(u-a,v-b),(v-b)/hypot(u-a,v-b)]
    const [p,q]=inward(points[1]), [r,s]=inward(points.at(-1))
    const x=a+.86*(p+r), z=b+.86*(q+s)
    box(g,0x875849,x,h+.7,z,.73,3,.94)
    box(g,lintel,x,h+2.2,z,.86,.15,1)
    for (const s of [-1,1]) cyl(g,0x9d604b,x,h+2.46,z+s*.24,.15,.13,.43,7)
  }
}

export function context({details=true,terraces=true}={}) {
  const g=group()
  g.name='Surrounding streets'
  // The Corn Exchange block and adjacent coach houses use the detailed
  // passage survey. Rendering both footprints would close the tunnels.
  const detailed=new Set([1113444047,1168303616,1168303620,1168303621,1168303622,1168303623,1168303624,1168303625])
  // Market Cellars and the two rear entrances off Market Street.
  for(const id of [1168303605,1168303606,1168303607])detailed.add(id)
  // Frant Road and the stucco terrace at the bend into Nevill Street.
  for (const id of [1168303619,1167364723,1167364724,1167364725,1167364726,1167364727,1167364728]) detailed.add(id)
  // Linden Close now has a flat-roofed block opposite the auction hall.
  detailed.add(639972230)
  for (const building of surroundings) {
    if (detailed.has(building.id)) continue
    if (building.id===162961896) {if(details)church(g)}
    else if (building.id===1553638822||building.id===1553646750) {if(details)nearbyCorner(g,building)}
    else if(terraces)terrace(g,building)
  }
  // At the mouth of The Pantiles the northward view extends beyond the
  // original crop. Keep the openings at the High Street junction.
  if(terraces)for(const row of [
    {id:1553646747,points:[[195.4,27.4],[208.2,27],[210.3,28.2],[211.6,39.8],[195.5,36.4]],lidar:[83.5,96.2,97.9,99.1]},
    {id:1553664201,points:[[220.8,26.6],[236.8,25.4],[237.9,40.8],[222,42]],lidar:[84.2,97,97.4,98]},
    {id:1553664202,points:[[236.8,25.4],[245.3,24.8],[246.7,43.7],[238.1,44.3]],lidar:[84.6,94,96,97.6]}
  ]) terrace(g,row)
  g.traverse(o=>{ if(o.isMesh) o.castShadow=o.receiveShadow=true })
  return g
}

// Restore the shared batches directly. Detailed corners and the church
// still use their interactive scene builders. Retain the procedural path
// for the offline survey, the lighting baker and a missing or stale pack.
export async function loadTerraces(){
  const response=await fetch(T.DefaultLoadingManager.resolveURL('./architecture/terraces.bin'))
  if(!response.ok)throw Error('Missing terrace pack')
  const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [size]=new Uint32Array(bytes,0,1)
  const {version,materials,parts}=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)))
  if(version!==1)throw Error('Unknown terrace format')
  const base=4+Math.ceil(size/4)*4
  const palette=materials.map(({map,roughness,vertexColors})=>{
    let texture=null
    if(map){
      const [folder,style,variant]=map.split('/')
      texture=folder==='window'?sash(style,+variant).map:textureFile(map)
    }
    return new T.MeshStandardMaterial({map:texture,vertexColors,roughness})
  })
  function attribute([offset,count,itemSize,type]){
    const ArrayType=type==='Float32Array'?Float32Array:type==='Uint16Array'?Uint16Array:Uint32Array
    return new T.BufferAttribute(new ArrayType(bytes,base+offset,count),itemSize)
  }
  return parts.map(({material,attributes,index,matrices,colors,detail,sections})=>{
    const geometry=new T.BufferGeometry()
    for(const [name,attr] of Object.entries(attributes))geometry.setAttribute(name,attribute(attr))
    geometry.setIndex(attribute(index))
    const m=palette[material]
    let mesh
    if(matrices){
      const matrix=attribute(matrices)
      mesh=new T.InstancedMesh(geometry,m,matrix.count)
      mesh.instanceMatrix.array.set(matrix.array)
      mesh.instanceColor=new T.InstancedBufferAttribute(attribute(colors).array,3)
    }else mesh=new T.Mesh(geometry,m)
    mesh.userData.detail=detail
    if(sections)mesh.userData.sections=sections.map(([count,min,max])=>({
      count,box:new T.Box3(new T.Vector3(...min),new T.Vector3(...max))
    }))
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  })
}
