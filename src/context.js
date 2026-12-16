// The outskirts behind the hand-modelled Pantiles. See data/geo/README.md for sources.
// s goes northeast, t goes southeast. AOD values are reduced by the scene's 80.6m datum.
import * as T from 'three'
import surroundings from '../data/geo/context.json' with { type: 'json' }
import { box, cyl, bar, mesh, group, buffers, place, paint, random } from './core.js'

const { PI, hypot, max, min, round, cos, sin } = Math
const ivory = 0xe6dfd0, lead = 0x535966, metal = 0x363c3e, lintel = 0xb4a38e
const cache = new Map(), stoneMaps = new Map()
function material(key, color, build, roughness = .86) {
  if (!cache.has(key)) {
    if (typeof document === 'undefined') return paint(color)
    const map = build()
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    cache.set(key, new T.MeshStandardMaterial({map, color, roughness}))
  }
  return cache.get(key)
}
function stone(name, color = 0xffffff) {
  return material(name + color, color, () => {
    if (!stoneMaps.has(name)) stoneMaps.set(name, new T.TextureLoader().load('./architecture/' + name + '.webp'))
    return stoneMaps.get(name)
  })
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
    return new T.CanvasTexture(canvas)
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
    panel(side,wall,span,h+10,0,(h-10)/2,0,span/tile,(h+10)/tile)
    if (span<1.8) continue
    box(side,ivory,0,h-.12,0,span+.12,.24,.27)
    const close=modern || (Math.abs(x)<140 && z<55 && z>-40)
    const bays=max(1,round(span/(modern?3:2.75)))
    const level=h/n, width=min(modern?2.23:1.26,span/bays*.7)
    for(let floor=0;floor<n;floor++){
      if(modern) box(side,floor===1 ? 0x866c50 : ivory,0,level*floor,.09,span,.23,.33)
      for(let col=0;col<bays;col++) {
        const wx=((col+.5)/bays-.5)*span
        const wy=level*(floor+.5)
        const height=level*(modern ? .89 : .59)
        panel(side,sash(modern ? (floor ? 'bronze':'shop') : 'sash',Math.floor(rand()*4)),width,height,wx,wy,.034)
        if(close) box(side,modern?0x947c63:ivory,wx,wy-height/2,.07,width+.17,.12,.25)
        if(modern) {
          for(const dir of [-1,1]) box(side,0x947c63,wx+dir*width/2,wy,.072,.105,height,.16)
        }
      }
    }
    if(modern) {
      box(side,lead,0,h+.93,-.82,span,2,.4)
      box(side,metal,0,h+1.96,-.82,span,.12,.66)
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

function clockFace() {
  return material('KCM clock',0xffffff,()=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const ctx=canvas.getContext('2d')
    ctx.translate(128,128)
    ctx.fillStyle='#242934'
    ctx.fillRect(-128,-128,256,256)
    ctx.fillStyle=ctx.strokeStyle='#e6c583'
    ctx.lineWidth=4
    ctx.beginPath()
    ctx.arc(0,0,124,0,PI*2)
    ctx.stroke()
    ctx.font='26px serif'
    ctx.textAlign='center'
    for(const numeral of 'XII I II III IIII V VI VII VIII IX X XI'.split(' ')) {
      ctx.fillText(numeral,0,-88)
      ctx.rotate(PI/6)
    }
    ctx.rotate(.85)
    ctx.fillRect(-3,-94,6,109)
    ctx.rotate(2.1)
    ctx.fillRect(-6,-58,12,72)
    return new T.CanvasTexture(canvas)
  })
}

// Seven Y-tracery lights on London Road and three on the gable front.
function churchWindow(g,x) {
  const glass=0x293036
  const radius=.75, base=1.44, head=5.58
  panel(g,glass,1.5,head-base,x,(base+head)/2,.024)
  mesh(g,new T.CircleGeometry(radius,16,0,PI),glass,x,head,.024)
  mesh(g,new T.TorusGeometry(radius,.057,4,16,PI),ivory,x,head,.069)
  for(let i=-3;i<=3;i++) box(g,i%3===0?ivory:lead,x+i*.25,(head+base)/2,.073,i%3===0?.072:.022,head-base,.043)
  for(let i=0;i<15;i++) box(g,lead,x,base+i*.30,.052,1.5,.022,.035)
  for(const d of [-1,1]) bar(g,ivory,[x,head,.08],[x+d*.45,head+.59,.08],.04)
  box(g,ivory,x,base,.095,1.7,.09,.22)
}

function church(parent) {
  const g=place(parent,group(),132.15,.13,38.4,.162)
  g.name='King Charles the Martyr'
  const brick=stone('red_bricks_04',0xd0b4a8)
  const tile=stone('roof_slates_03',0xf4b3a1)
  for (const dir of [-1,1]){
    const side=place(g,group(),0,0,9.8*dir,dir===1 ? 0 : PI)
    panel(side,brick,18.2,9.25,0,2.625,0,7,3.6)
    box(side,ivory,0,7.07,0,18.2,.51,.36)
    for(let i=-3;i<=3;i++) churchWindow(side,i*2.54)
    for(const x of [-8.66,-3.84,3.84,8.66]){
      box(side,0x894f39,x,3,.2,.36,6.1,.53)
      cyl(side,lintel,x,6.33,.2,.4,.05,.6,4).rotation.y=PI/4
    }
    for(const x of [-5.08,5.08]){
      box(side,0x783a33,x,1.6,.54,2.8,3.2,1.12)
      box(side,0x661d24,x,1.34,1.12,1.77,2.68,.12)
      box(side,0x441d1b,x,1.34,1.2,.045,2.69,.08)
      for(const dx of [-.44,.44]) {
        for(const y of [.61,1.88]) box(side,0x74262c,x+dx,y,1.20,.69,1.02,.045)
      }
      box(side,lintel,x,3.28,.6,3.16,.38,1.42)
      box(side,0x615141,x,3.51,.6,3.3,.13,1.53)
      for(const dx of [-1.13,1.13]) box(side,0x9b5941,x+dx,1.52,1.1,.38,3,.42)
    }
    const end=place(g,group(),9.1*dir,0,0,dir*PI/2)
    panel(end,brick,19.6,9.25,0,2.625,0,7.5,3.6)
    for(const xx of [-7.05,-1.94,4.94]) churchWindow(end,xx)
    if(dir===-1) {
      box(end,ivory,-4.525,4.4,.05,1.18,1.5,.07)
      for(let k=-3;k<=3;k++) bar(end,lead,[-4.525,4.91,.12],[-4.525+k*.15,3.86,.12],.009,4)
      bar(end,metal,[-4.525,4.91,.13],[-4.525,4.28,.42],.035,4)
    }
    for(const x of [-4.9,4.9]) {
      mesh(end,buffers([-4.9,7.25,0,4.9,7.25,0,0,11.57,0],[0,1,2],[0,0,3.76,0,1.88,1.66]),brick,x)
      for(const d of [-1,1]) bar(end,lintel,[x,11.6,.025],[x+5*d,7.19,.025],.14,5)
    }
    for(const z of [-4.9,4.9]) {
      const slope=panelSloped(tile,dir)
      place(g,slope,0,9.36,z+2.49*dir)
    }
  }
  const belfry=place(g,group(),-8.05,0,3.72)
  box(belfry,ivory,0,11.58,0,2.85,4.22,2.85)
  box(belfry,ivory,0,13.7,0,3.24,.31,3.24)
  for(let i=0;i<4;i++){
    const side=place(belfry,group(),0,0,0,i*PI/2)
    mesh(side,new T.CircleGeometry(1.04,32),clockFace(),0,12.27,1.44)
    for(const x of [-1.28,1.28]) box(side,ivory,x,12.32,1.44,.17,2.41,.13)
  }
  cyl(belfry,ivory,0,14,0,1.53,1.53,.49,8)
  cyl(belfry,0x38393a,0,14.96,0,1.06,1.06,1.54,8)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    cyl(belfry,ivory,1.22*cos(a),14.96,1.22*sin(a),.17,.17,1.64,6)
  }
  cyl(belfry,ivory,0,15.76,0,1.57,1.54,.22,8)
  mesh(belfry,new T.SphereGeometry(1.48,12,6,0,2*PI,0,PI/2),lead,0,15.8,0).scale.y=.76
  cyl(belfry,lead,0,17.32,0,.31,.045,1.22,8)
  cyl(belfry,0xb09653,0,18,0,.057,.044,.92,6)
  box(belfry,0xb09653,0,18.32,0,1.1,.079,.08)
}
function panelSloped(tile,dir) {
  const g=group()
  panel(g,tile,18.6,6.78,0,0,0,6.2,2.26)
  g.children[0].rotation.x=-PI/2+dir*.72
  return g
}
export function context() {
  const g=group()
  g.name='Surrounding streets'
  // The Corn Exchange block and adjacent coach houses use the detailed
  // passage survey. Rendering both footprints would close the tunnels.
  const detailed=new Set([1113444047,1168303616,1168303620,1168303621,1168303622,1168303623,1168303624,1168303625])
  for (const building of surroundings) {
    if (detailed.has(building.id)) continue
    if (building.id===162961896) church(g)
    else terrace(g,building)
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=o.receiveShadow=true })
  return g
}
