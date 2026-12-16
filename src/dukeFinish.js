// Close-range joinery and metalwork for No. 17 and No. 19.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mesh,paint,PI,cos,sin,box,cyl} from './core.js'
import {part,art,label,text,turned,brass,oxblood,elm,cast} from './pubJoinery.js'
import {stop} from './dukeEntry.js'

const softShapes=new Map()
// Light catches the turned-over rims. Build each cross-section once.
export function soft(g,m,x,y,z,w,h,d,r=.008){
  const key=[w,h,d,r].join('/')
  if(!softShapes.has(key)){
    const geo=new RoundedBoxGeometry(w,h,d,1,r)
    const {position:p,normal:n,uv}=geo.attributes
    for(let i=0;i<p.count;i++){
      const side=Math.abs(n.getX(i))>.64,top=Math.abs(n.getY(i))>.64
      const u=side?p.getZ(i):p.getX(i),v=top?p.getZ(i):p.getY(i)
      uv.setXY(i,.42+u*.84,.28+v*.84)
    }
    softShapes.set(key,geo)
  }
  return mesh(g,softShapes.get(key),m,x,y,z)
}
export function plate(g,x,y,z,w,h,words,bg='#262824',fg='#f2d892'){
  const tag=art('duke/stamp/'+words,164,52,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle=fg;c.lineWidth=1.4;c.strokeRect(3,3,w-6,h-6)
    text(c,words,w/2,h/2+1,21,w-19,fg)
  })
  return label(g,tag,x,y,z,w,h)
}
const leather=oxblood.clone(),cognac=oxblood.clone()
leather.color.setRGB(.071,.088,.113);leather.roughness=.381
cognac.color.setRGB(.61,.281,.271);cognac.roughness=.327
export function armchair(g,x,z,a,light=false){
  const m=light?cognac:leather
  const p=part(g,x,.044,z,a)
  stop(p,0,0,.56,.579)
  for(const s of [-1,1])for(const k of [-1,1]){
    const leg=cyl(p,elm,s*.211,.161,k*.193,.018,.028,.337,6)
    leg.rotation.z=s*.066;leg.rotation.x=-k*.072
    cyl(p,brass,s*.221,.017,k*.206,.019,.018,.035,6)
  }
  soft(p,m,0,.372,0,.534,.116,.49,.032)
  soft(p,m,0,.428,-.036,.484,.096,.408,.042)
  soft(p,m,0,.622,.194,.476,.477,.124,.048).rotation.x=.102
  for(const s of [-1,1]){
    soft(p,m,s*.225,.55,.018,.099,.338,.487,.044).rotation.x=-.198
    soft(p,m,s*.226,.719,.042,.097,.059,.481,.029).rotation.x=-.213
    for(let j=0;j<8;j++){
      const y=.447+j*.034
      cyl(p,brass,s*.228,y,-.203-(y-.573)*.199,.005,.006,.012,6).rotation.x=PI/2
    }
  }
}

// Pick up the legs and table footprints in the floor's vertex lighting.
// Marks are transformed exactly as in the runtime obstacle pass.
export function footShade(g,plane){
  g.updateWorldMatrix(true,true)
  const inv=plane.matrixWorld.clone().invert(),items=[]
  g.traverse(p=>{
    if(!p.userData.innStops)return
    const t=inv.clone().multiply(p.matrixWorld).elements
    for(const {x,z,w,d,angle} of p.userData.innStops){
      const u=t[0]*x+t[8]*z+t[12],v=t[1]*x+t[9]*z+t[13]
      const a=Math.atan2(t[1],t[0])+angle
      items.push({x:u,y:v,c:cos(a),s:sin(a),w:d?w/2:w,d:d?d/2:0})
    }
  })
  const geo=plane.geometry,p=geo.attributes.position,c=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    let dist=.471
    for(const item of items){
      const X=x-item.x,Y=y-item.y
      const d=item.d?Math.max(Math.abs(item.c*X+item.s*Y)-item.w,Math.abs(item.c*Y-item.s*X)-item.d):Math.hypot(X,Y)-item.w
      dist=Math.min(dist,d)
    }
    const k=.473+.53*(1-Math.exp(-7.16*Math.max(dist+.103,0)))
    c.push(k,k,k)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
}

// Thin liquid and glass shells need transparency. Gather all drinking
// glasses in a room into one static instance buffer after layout.
let stemware
const crystal=new T.MeshStandardMaterial({color:0xd3eee8,metalness:.373,
  roughness:.093,opacity:.436,transparent:true,depthWrite:false,side:T.DoubleSide})
crystal.forceSinglePass=true
export function glassware(g){
  if(!stemware)stemware=new T.LatheGeometry([
    [.033,.004],[.033,.007],[.006,.008],[.004,.013],[.003,.087],
    [.008,.095],[.024,.108],[.027,.133],[.025,.196],[.021,.221],[.019,.22]
  ].map(([r,h])=>new T.Vector2(r,h)),10)
  g.updateWorldMatrix(true,true)
  const local=g.matrixWorld.clone().invert(),stems=[]
  g.traverse(q=>{if(q.userData.crystal)stems.push(q)})
  if(!stems.length)return
  const group=new T.InstancedMesh(stemware,crystal,stems.length)
  for(let i=0;i<stems.length;i++)group.setMatrixAt(i,local.clone().multiply(stems[i].matrixWorld))
  group.computeBoundingSphere()
  g.add(group)
}
const liquid=paint(0xf0c575,.157,.159),crest=paint(0xeaf6ea,.216,.371)
export function champagne(g,x,y,z,inverted){
  const p=part(g,x,y,z)
  p.userData.crystal=true
  if(inverted){
    p.rotation.x=PI;p.scale.set(1.326,.909,1.326)
  }else{
    turned(p,liquid,0,.102,0,[[.012,0],[.021,.007],[.024,.027],[.022,.08],[0,.08]],9)
    cyl(p,brass,.008,.156,.022,.001,.001,.015,4)
    cyl(p,brass,.009,.166,.017,.001,.001,.011,4)
  }
  cyl(p,crest,0,.053,0,.003,.003,.089,6)
  cyl(p,crest,0,.004,0,.031,.029,.003,9)
  turned(p,crest,0,.221,0,[[.021,-.002],[.021,0],[.019,.001]],10)
}

export function tableSteel(p){
  // A four-pronged fork, broad-bladed knife and folded napkin.
  const metal=paint(0xd7d4cb,.187,.747)
  soft(p,0xebe6d5,.161,.011,0,.067,.019,.197,.008)
  box(p,0xccc8ba,.161,.023,-.053,.068,.004,.073)
  box(p,0xfefff9,.161,.022,.017,.068,.004,.063)
  soft(p,metal,-.154,.006,.039,.014,.009,.119,.005)
  box(p,metal,-.154,.008,-.043,.008,.003,.055)
  box(p,metal,-.154,.009,-.069,.023,.005,.016)
  for(let j=0;j<4;j++)box(p,metal,-.1627+j*.0058,.011,-.087,.003,.003,.033)
  soft(p,metal,.161,.029,.043,.016,.011,.11,.005)
  box(p,metal,.161,.029,-.055,.013,.005,.096)
}

export function pint(g,x,y,z,dark=false){
  const p=part(g,x,y,z)
  const brew=paint(dark?0x783611:0xcf7c19,.191,.153)
  turned(p,brew,0,0,0,[[.032,.004],[.034,.014],[.039,.121],[.043,.13],[.041,.138],[.042,.158]],12)
  cyl(p,crest,0,.005,0,.034,.034,.011,10)
  cyl(p,0xf0ddb5,0,.162,0,.042,.043,.016,12)
  turned(p,crest,0,.171,0,[[.043,-.018],[.043,0],[.041,.001]],12)
  const co=art('duke/coaster',80,80,(c,w,h)=>{
    c.fillStyle='#303a32';c.fillRect(0,0,w,h)
    c.strokeStyle='#bcab78';c.lineWidth=3
    c.beginPath();c.arc(40,40,36,0,PI*2);c.stroke()
    text(c,'FULLER’S',w/2,h/2,12,65,'#fff3d5')
  })
  box(p,cast,0,.002,0,.114,.003,.114)
  label(p,co,0,.004,0,.112,.112).rotation.x=-PI/2
}
