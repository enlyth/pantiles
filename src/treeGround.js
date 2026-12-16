import * as T from 'three'
import {buffers,mesh,pbr,random,PI,sin,cos,clamp,lerp} from './core.js'
import {ground} from './ground.js'

const tau=PI*2
// The paved parts of the Upper Walk have narrow bands of rough setts. Leave
// flagstones between the tree openings where the steps meet the upper level.
const strips=[
  [-11.86,-8.28],[-5.97,-3.57],[-.94,1.34],[4.02,20.87],
  [24.29,26.36],[28.12,36.88],[40.03,42.13],[44.08,60.89],
  [62.55,64.26],[67.16,69.19],
]
const walls=[[4.1,20.85],[28.14,36.85],[44.17,58.85]]

// Curled lime leaf, ginkgo fan, papery lime bract with seeds and torn leaf.
// Margins keep the four cutouts separate in the mipmaps.
function litterMap(){
  const c=document.createElement('canvas'),ctx=c.getContext('2d'),rand=random(8253)
  c.width=c.height=384
  for(let i=0;i<4;i++){
    ctx.save()
    ctx.translate(i%2*192+96,Math.floor(i/2)*192)
    ctx.lineCap='round'
    function stroke(x,y,X,Y,w,color){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y)
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
    }
    if(i===1){
      const fan=new Path2D('M 0 129 C -14 84 -78 94 -81 49 Q -76 22 -59 29 Q -56 14 -35 19 Q -17 5 -7 13 L -2 50 L 10 10 Q 29 8 33 14 Q 54 10 60 27 Q 83 28 79 53 C 70 84 29 69 0 129')
      ctx.fillStyle='#d8ad47';ctx.fill(fan)
      stroke(0,123,-3,184,3,'#a47836')
      ctx.clip(fan)
      for(let j=-15;j<=15;j++)stroke(0,122,6*j,7+Math.abs(j)*2,2,j%3?'#c59245':'#f1cf6c')
    }else if(i===2){
      const wing=new Path2D('M -22 157 C -35 129 -70 69 -36 20 Q -21 -6 -12 19 C 2 46 -21 119 -22 157')
      ctx.fillStyle='#b19a62';ctx.fill(wing)
      stroke(-27,18,-24,173,2,'#79643e')
      stroke(-24,100,16,132,3,'#806241')
      for(let k=0;k<4;k++){
        const x=28+rand()*48,y=82+rand()*86
        stroke(16,132,x,y,2,'#6b4c2f')
        ctx.fillStyle='#705333';ctx.beginPath();ctx.arc(x,y,9,0,tau);ctx.fill()
        ctx.fillStyle='#c3aa77';ctx.beginPath();ctx.arc(x-2,y-2,5,0,tau);ctx.fill()
      }
    }else{
      const path=new Path2D([
        'M 0 145 C -39 175 -89 146 -79 95 Q -76 62 -31 29 L -6 5 C 5 23 53 42 67 84 C 88 132 45 170 0 145',
        '','',
        'M 1 141 Q -18 161 -64 132 L -53 102 L -69 94 Q -61 57 14 7 L 50 47 L 13 74 L 43 89 L 10 109 L 28 128 Z',
      ][i])
      stroke(-4,126,10,180,4,'#7a592c')
      const grad=ctx.createLinearGradient(-61,93,51,74)
      grad.addColorStop(0,'#82612e');grad.addColorStop(.38,'#e0be77')
      grad.addColorStop(.57,'#966735');grad.addColorStop(1,'#b78947')
      ctx.fillStyle=grad;ctx.fill(path);ctx.clip(path)
      for(let k=0;k<100;k++){
        ctx.fillStyle=rand()<.5?'#52300e44':'#fbde9366'
        ctx.beginPath();ctx.arc(rand()*160-80,rand()*144+8,rand()**2*6,0,tau);ctx.fill()
      }
      for(const side of [-1,1])for(let y=0;y<5;y++){
        stroke(0,140-22*y,side*(72-y*6),124-22*y-rand()*22,1.5,'#dfc98095')
      }
      stroke(0,152,-4,14,3,'#e6c987')
    }
    ctx.restore()
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

// Sections can be culled independently. Positions are shared within each
// indexed surface and the main scene batcher merges compatible materials.
function layer(material){
  const parts=new Map()
  material.vertexColors=true
  function section(x){
    const key=Math.floor(x/32)
    if(!parts.has(key)){
      const p=[],ix=[],uv=[],rgb=[]
      parts.set(key,{
        p,ix,uv,rgb,
        vertex(x,y,z,r,g,b,u=x,v=-z){
          const k=p.length/3
          p.push(x,y,z);rgb.push(r,g,b);uv.push(u,v)
          return k
        },
        quad(a,b,c,d){ix.push(a,b,c,a,c,d)},
      })
    }
    return parts.get(key)
  }
  function emit(g){
    for(const {p,ix,uv,rgb} of parts.values())mesh(g,buffers(p,ix,uv,null,rgb),material)
  }
  return {section,emit}
}

export function treeGround(g,streetTrees){
  const rand=random(83024),j=()=>rand()-.5
  const paving=layer(pbr('cobblestone_floor_03',0xffffff,.72))
  const soil=layer(pbr('gravelly_sand',0xffffff,.83))
  const brick=layer(pbr('asphalt_04',0xffffff,.38))
  const grit=layer(new T.MeshStandardMaterial({roughness:.94}))
  const litter=layer(new T.MeshStandardMaterial({map:litterMap(),alphaTest:.39,roughness:.91}))
  const pits=[]
  // Slight dampening at the joints and under the trees. The stone course
  // abuts the coping but stays back from the exposed stair noses.
  for(const [a,b] of strips){
    const s=paving.section((a+b)*.5),n=Math.ceil((b-a)/.28)
    const width=1.37+rand()*.12
    for(let i=0;i<=n;i++){
      const x=lerp(a,b,i/n)
      let contact=1
      for(const [id,tx,,d] of streetTrees)if(id>=116&&id<132){
        contact=Math.min(contact,.53+.47*clamp((Math.abs(x-tx)-d*.71)/.75))
      }
      const start=-1.96+.015*j(),end=-.594+.012*j()
      for(const [k,f] of [0,.037,.24,.57,.93,1].entries()){
        const z=lerp(start,end,f)
        const dim=(k===0||k===5||i===0||i===n ? .52 : 1)*(.96+j()*.23)
        const light=dim*lerp(contact,1,Math.abs(f-.5)*.89)
        const index=s.vertex(x,ground(x,z)+.004+.001*j(),z,light*.42,light*.43,light*.49,x/width,-z/width)
        if(k&&i)s.quad(index-7,index-6,index,index-1)
      }
    }
  }

  // Low weathered brick-on-edge surrounds. Each brick leans a little, with
  // a worn shoulder and a dark recessed joint between it and its neighbours.
  function treePit(x,z,d,id){
    // The old Fish Market pollard has heaved its bed out towards the
    // flagstones. Some of its brick course is missing beside the wall.
    const large=id===121
    if(large)z-=.119
    const rx=large ? .966 : .355+d*.57+rand()*.063
    const rz=large ? .806 : id===132?rx:Math.min(rx,.65,-z-.615,z+1.995)
    const count=Math.round(PI*(rx+rz)/.073),phase=rand()*tau
    const bx=brick.section(x),dirt=soil.section(x)
    const rim=.083/Math.min(rx,rz),inner=1-rim
    const edge=t=>1+.041*sin(3*t+phase)+.02*sin(7*t-phase)
    function ellipse(t,radius){
      const r=radius*edge(t)
      return [x+r*rx*cos(t),z+r*rz*sin(t)]
    }
    function rise(t,r){
      return .009+(.061+d*.085)*(1-r)**1.58*(1+.29*sin(5*t-phase))+.002*sin(11*t)
    }
    function height(px,pz){
      const u=(px-x)/rx,v=(pz-z)/rz,t=Math.atan2(v,u)
      const r=Math.hypot(u,v)/edge(t)
      return rise(t,Math.min(1,r))
    }
    const rings=[.13,.38,.63,inner-.03,inner+.03,1]
    const first=dirt.p.length/3
    for(let i=0;i<count;i++){
      const t=i*tau/count
      for(const radius of rings){
        const [u,v]=ellipse(t,radius)
        const y=ground(u,v)+rise(t,radius)
        const shade=radius>inner?.26:(.31+.71*radius)*(.93+j()*.39)
        dirt.vertex(u,y,v,.31*shade,.42*shade,.66*shade,u/1.55,-v/1.55)
      }
    }
    for(let i=0;i<count;i++){
      const a=first+i*rings.length,b=first+(i+1)%count*rings.length
      for(let k=0;k<rings.length-1;k++)dirt.quad(a+k,b+k,b+k+1,a+k+1)
      const gap=.03+rand()*.036,step=tau/count
      const offset=.014*j()
      if(large&&i*step>1.09&&i*step<1.84)continue
      const shade=.31+rand()*.29
      const h=.032+rand()*.014+.009*sin(3*i*step+phase)
      const base=bx.p.length/3
      for(let layer=0;layer<3;layer++){
        const lip=layer===2?.066:0
        const t0=(i+gap+lip)*step,t1=(i+1-gap-lip)*step
        const out=1+offset+(layer===0?.018:0)-lip*.15
        const inside=inner+offset+lip*.18
        for(const [t,r] of [[t0,inside],[t1,inside],[t1,out],[t0,out]]){
          const [u,v]=ellipse(t,r)
          const y=ground(u,v)+(layer===0?.001:h-(layer===1?.007:0)-(r>inner+.05?.006:0)+j()*.004)
          const tint=shade*(layer===0?.29:layer===1?.82:1)
          bx.vertex(u,y,v,tint*.93,tint*.58,tint*.42,u/.83,-v/.83)
        }
      }
      for(let k=0;k<4;k++){
        const a=base+k,b=base+(k+1)%4
        bx.quad(a,b,b+4,a+4);bx.quad(a+4,b+4,b+8,a+8)
      }
      bx.quad(base+8,base+9,base+10,base+11)
    }
    pits.push({x,z,rx,rz})
    return {inner,ellipse,rise,height}
  }

  // Beside the bandstand, roots lift and stain the compacted gravel.
  // Use the terrain's 3.4 m texture pitch across the edge of each rise.
  function gravelBed(x,z,d,id){
    const s=soil.section(x),radius=.66*d+.31,count=24
    const first=s.p.length/3
    function extent(t){
      return radius*(1+.084*sin(3*t+id)+.12*cos(5*t-id)+.036*sin(8*t))
    }
    function rise(r){
      return .002+.046*(1-r)**1.8
    }
    for(let i=0;i<count;i++){
      const t=i*tau/count
      for(const f of [.19,.54,.77,1]){
        const r=extent(t)*f,u=x+r*cos(t),v=z+r*sin(t)
        const y=ground(u,v)+rise(f)
        const tint=(.083+.74*f**1.75)*(1+.082*sin(t*7))
        s.vertex(u,y,v,tint,tint*1.19,tint*1.42,u/3.4,-v/3.4)
      }
    }
    for(let i=0;i<count;i++){
      const a=first+i*4,b=first+(i+1)%count*4
      for(let k=0;k<3;k++)s.quad(a+k,b+k,b+k+1,a+k+1)
    }
    pits.push({x,z,rx:radius,rz:radius})
    return (u,v)=>{
      const f=Math.hypot(u-x,v-z)/extent(Math.atan2(v-z,u-x))
      return f<1?rise(f):0
    }
  }

  // Each little stone sits on the local grade. This avoids hovering shards
  // when the walk changes pitch and lets the standard light pass shade them.
  function chip(x,z,y,size,dark){
    const s=grit.section(x),a=rand()*tau
    const color=(dark?.043:.11)+rand()*(dark?.126:.22)
    const top=s.vertex(x,y+size*(.38+rand()*.44),z,color*1.18,color,color*.79)
    for(let k=0;k<4;k++){
      const t=a+k*PI*.5,r=size*(k%2?.53:1)
      const side=color*(.42+rand()*.22)
      s.vertex(x+r*cos(t),y-.002,z+r*sin(t),side*1.13,side,side*.83)
    }
    for(let k=0;k<4;k++)s.ix.push(top,top+1+(k+1)%4,top+1+k)
  }
  function fallen(x,z,lift){
    // The ginkgo is the only street tree beyond the two walks.
    const kind=z>23?1:[0,2,3][Math.floor(rand()*3)]
    const s=litter.section(x),a=rand()*tau
    const length=.055+rand()*.061,width=length*(kind===2?.71:.61+rand()*.29)
    const curl=.003+rand()*.012,light=.39+rand()*.5,age=.75+rand()*.48
    const left=(kind%2)*.5,bottom=kind>1?0:.5
    for(let i=0;i<3;i++)for(let k=0;k<3;k++){
      const u=(i-1)*length*.5,v=(k-1)*width*.5
      const px=x+u*cos(a)-v*sin(a),pz=z+u*sin(a)+v*cos(a)
      const rise=curl*(.32*(k-1)**2+.70*(i===0?1:0))
      const h=typeof lift==='function'?lift(px,pz):lift
      const index=s.vertex(px,ground(px,pz)+.003+h+rise,pz,light,light*age,light*age,
        left+.003+.247*k,bottom+.003+.247*i)
      if(i&&k)s.quad(index-4,index-3,index,index-1)
    }
  }
  function drift(x,z,width,depth,n){
    for(let i=0;i<n;i++){
      const u=x+j()*width,v=z+j()*depth
      if(u> -12&&u<71&&v>-.53&&v<1.5&&!walls.some(([a,b])=>u>a&&u<b))continue
      if(pits.some(p=>((u-p.x)/p.rx)**2+((v-p.z)/p.rz)**2<1.38))continue
      const y=ground(u,v)
      const slope=Math.abs(ground(u+.11,v)-ground(u-.11,v))+Math.abs(ground(u,v+.11)-ground(u,v-.11))
      if(slope>.023)continue
      const lift=v> -1.96&&v<-.594&&strips.some(([a,b])=>u>a&&u<b)?.004:0
      if(rand()<.48)fallen(u,v,lift)
      else chip(u,v,y+lift+.001,.006+rand()*.016,true)
    }
  }
  for(const [id,x,z,d] of streetTrees){
    const bed=id>=116?treePit(x,z,d,id):null
    const gravel=bed?null:gravelBed(x,z,d,id)
    const leaves=2+Math.floor(rand()*5)
    for(let i=0;i<(bed?57:48);i++){
      const t=rand()*tau
      let u,v,h
      if(bed){
        const r=bed.inner*(.68+rand()*.27)
        const [px,pz]=bed.ellipse(t,r)
        u=px;v=pz;h=bed.rise(t,r)
        if(i<leaves)fallen(u,v,bed.height)
      }else{
        const r=d*.57+.04+rand()**2*.29
        u=x+r*cos(t);v=z+r*sin(t);h=gravel(u,v)
        if(i<leaves&&r>d*.76+.06)fallen(u,v,gravel)
      }
      chip(u,v,ground(u,v)+h,.007+rand()**2*.026,!!bed)
    }
  }
  for(const [,x,z] of streetTrees)drift(x,z,3.36,1.94,10)
  for(const bench of g.children)if(bench.name==='Park bench'){
    const {x,z}=bench.position
    if(Math.abs(sin(bench.rotation.y))>.5)drift(x,z,.84,2.08,13)
    else drift(x,z,2.08,.84,13)
  }
  for(const [a,b] of walls){
    // Fine aggregate collects in a narrow, irregular seam where the
    // front of the retaining wall meets the paving on the Lower Walk.
    const s=soil.section((a+b)*.5),n=Math.ceil((b-a)/.13)
    for(let i=0;i<=n;i++){
      const x=lerp(a,b,i/n)
      const width=.067+sin(x*4.7)*.018+j()*.035
      for(let k=0;k<=2;k++){
        const z=-.254+(k===1?.021+j()*.012:k===2?width:0)
        const y=ground(x,z)+(k===0?.016+rand()*.014:k===1?.006:.002)
        const f=(.41+.34*k)*(.77+rand()*.48)
        const index=s.vertex(x,y,z,.18*f,.22*f,.32*f,x/1.25,-z/1.25)
        if(k&&i)s.quad(index-4,index-3,index,index-1)
      }
      if(rand()<.61){
        const z=-.21+rand()*.061
        chip(x,z,ground(x,z)+.002,.006+rand()*.017,true)
      }
    }
    for(let x=a+.47;x<b-.35;x+=.59+rand()*1.52){
      drift(x,-.064+rand()*.19,.72,.31,5+Math.floor(rand()*6))
    }
  }
  for(const layer of [soil,paving,brick,grit,litter])layer.emit(g)
}
