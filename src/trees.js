import * as T from 'three'
import {smallScene} from './mobile.js'
import {loadTreeBank} from './treeBank.js'
import {textureFile,group,random,mesh,buffers,PI,sin,cos,clamp,lerp} from './core.js'
import {windTime,breeze} from './gust.js'

// Tilia and the car park ginkgo. Locations from the 2025 survey corrected to
// the modelled kerb, OSM tree positions and bandstand. Dimensions are estimates
// from the survey bands, pruning notes, local photos and EA LiDAR. See data/trees.
// Tree ID, street x/z, diameter at breast height, height, crown width (metres).
export const streetTrees=[
  [102,-79.26, 1.46,.38, 7.35,4.35],
  [103,-71.36, 6.77,.53,13.55,7.15],
  [104,-70.81, 1.14,.24, 8.65,4.63],
  [105,-65.34,  .83,.41,10.30,5.10],
  [106,-60.12,  .70,.27,10.75,4.80],
  [107,-59.82, 7.13,.44,12.35,6.60],
  [108,-55.25,  .52,.28,11.80,5.90],
  [109,-55.78, 7.14,.25,10.95,5.00],
  [110,-51.44,  .67,.46,11.65,5.80],
  [111,-50.99, 7.98,.26, 9.50,4.80],
  [112,-46.55, 1.23,.27,10.75,5.58],
  [113,-43.73, 8.10,.22,10.65,5.90],
  [114,-25.15, 7.76,.41,10.90,6.12],
  [115,-18.98, 8.61,.44,10.25,5.98],
  [116, -9.41,-1.26,.29,10.85,5.28],
  [117, -4.63,-1.23,.47,10.40,6.15],
  [118,   .25,-1.19,.22,10.66,4.26],
  [119,  4.65,-1.21,.23,10.48,4.84],
  [120, 12.04,-1.54,.19, 7.75,4.00],
  [121, 19.65,-1.30,.74,14.12,6.75],
  [122, 25.27,-1.31,.18, 7.85,3.70],
  [123, 34.17,-1.33,.21, 8.84,4.50],
  [124, 41.07,-1.31,.18, 7.29,3.80],
  [125, 46.28,-1.22,.16, 7.35,3.49],
  [126, 48.95,-1.26,.41,10.95,5.09],
  [127, 52.80,-1.25,.53,11.60,5.72],
  [128, 56.00,-1.22,.28, 8.45,4.17],
  [129, 59.91,-1.32,.26, 8.95,4.74],
  [130, 63.42,-1.20,.27, 9.06,4.50],
  [131, 68.18,-1.20,.49,11.91,6.02],
  [132, 64.35,26.64,.44,10.77,5.87],
]

const V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
const TAU=PI*2,radial=(a,r,y=0)=>V(r*cos(a),y,r*sin(a))
const texture=(name,srgb=true)=>textureFile('trees/'+name+'.webp',srgb)
function barkMaterial(name,tint,strength){
  return new T.MeshStandardMaterial({
    map:texture(name+'_diff'),normalMap:texture(name+'_nor_gl',false),
    normalScale:new T.Vector2(strength,strength),roughness:.91,color:tint,vertexColors:true,
  })
}
const furrowed=barkMaterial('bark_brown_02',0xe5ebec,1.29)
const smooth=barkMaterial('japanese_camphor_bark',0x8ca1af,1.30)
const foliage=new T.MeshLambertMaterial({
  map:texture('foliage'),side:T.DoubleSide,shadowSide:T.DoubleSide,
  alphaTest:.398,vertexColors:true,
})
foliage.userData.wind=true
foliage.map.anisotropy=2

// Each spray starts at the base of its cell. Vary the wave along the twig
// so its petiole stays attached. Neighbours respond to the same travelling gust.
foliage.onBeforeCompile=shader=>{
  shader.uniforms.windTime=windTime
  shader.vertexShader=breeze+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifndef USE_INSTANCING
      vColor*=3.0;
    #endif
    vec4 local=vec4(position,1.0);
    #ifdef USE_INSTANCING
      local=instanceMatrix*local;
    #endif
    vec3 w=(modelMatrix*local).xyz;
    float s=fract(uv.y*4.);
    float gust=sin(dot(w,vec3(.61,.78,.87))-windTime*1.35);
    float ripple=sin(dot(w,vec3(5.2,6.3,4.1))-windTime*3.4);
    float wave=sin(dot(w,vec3(1.2,2.6,1.3))-windTime*2.23);
    float surge=pressure(w.xz);
    float motion=s*((.54+surge)*(.019*gust+.009*wave+.006*ripple)+.026*surge);
    #ifdef USE_INSTANCING
      transformed.xy+=vec2(motion*1.9, motion*3.8+s*.024*ripple);
    #else
      transformed+=vec3(motion, .45*motion+s*.006*ripple, .44*motion+.006*s*wave);
    #endif
  `)
  // Use the broad normal of each leaf cloud for the skylight, then let some
  // warm sunlight through the thin blade. This still receives the scene's
  // cast shadows. Attenuation and the sun direction come from Three's lights.
  const translucent=T.ShaderChunk.lights_lambert_pars_fragment
    .replace('vec3 irradiance = dotNL * directLight.color;',`
      float facing=dot(geometryNormal,directLight.direction);
      float back=pow(saturate(-dot(geometryViewDir,directLight.direction)),3.);
      float wrap=.19+.81*dotNL+.37*max(0.,-facing);
      vec3 irradiance=directLight.color*(wrap+vec3(.78,.52,.23)*back);
    `)
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <lights_lambert_pars_fragment>',translucent)
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);')
}

// A ring follows the previous cross-section by parallel transport. Twists in
// the grain, buttresses and scars are continuous across the bark's UV seam.
function timber(rand,dbh,phase,mature,background,id){
  const points=[],indices=[],uv=[],colors=[],seams=[]
  const pitch=mature?1.23:1.36
  const buttresses=5+Math.floor(rand()*3)
  const tau=rand(),shade=.83+rand()*.24
  // The main bole, flared roots and healing pruning collars use one surface.
  // Position the two identifiable old wounds and the Fish Market pollard.
  const scars=[]
  if(!background){
    const count=id===121?21:mature?5:2
    for(let i=0;i<count;i++){
      const y=id===121?1.58+rand()*1.13:.64+rand()*1.98
      const width=dbh*(.19+.16*rand())
      scars.push([rand()*TAU,y,width,rand()*.42])
    }
    if(id===105)scars.push([.895,2,.122,.94])
    if(id===115)scars.push([PI+.895,1,.147,.93])
  }
  function stem(line,radii,sides,main=false){
    const first=points.length/3
    const u0=main?tau:rand(),v0=main?0:rand()
    const repeats=Math.max(.08,radii[0]*TAU/pitch)
    const wraps=main?Math.max(1,Math.round(PI*dbh/pitch)):repeats
    let u=V(cos(phase),0,sin(phase)),run=0
    for(let i=0;i<line.length;i++){
      const p=line[i]
      const dir=line[Math.min(i+1,line.length-1)].clone().sub(line[Math.max(i-1,0)]).normalize()
      if(main)dir.lerp(up,clamp(4.34-p.y)).normalize()
      const v=dir.clone().cross(u).normalize()
      u=v.clone().cross(dir).normalize()
      if(i)run+=p.distanceTo(line[i-1])
      const y=Math.max(0,p.y),foot=Math.exp(-y*5.2)
      const base=first+i*(sides+1),r=radii[i]
      if(sides>=6)seams.push(base,base+sides)
      const ambient=shade*(1-.66*Math.exp(-y*10))*(1-.36*clamp((y-2)*.56))*(r<.017?.65:1)
      for(let k=0;k<=sides;k++){
        const a=TAU*k/sides,c=cos(a),s=sin(a)
        const ridges=cos(a*buttresses+.64*sin(3*a)+y*1.15+.31*sin(9*y+2*a))
        const flute=.056*cos(a*3+y*1.4)+.023*sin(9*a-3*y+phase)
        let d=r*(1+flute+.032*ridges)
        let dark=1,burr=0
        if(main&&y<3.4){
          // Narrow radial buttresses split around the leading roots and
          // disappear into the soil. Foot contact is below pavement level.
          const lobe=(.5+.5*ridges)**2.23
          const root=(.75+.21*sin(a*3+phase))*(.12+dbh*.24)
          d+=root*lobe*Math.exp(-y/(.046+dbh*.11))
          for(const [dir,h,width,severity] of scars){
            if(Math.abs(y-h)>width*2.5)continue
            const dy=(y-h)*.80
            const dist=(2*r*r*(1-cos(a+dir-phase)) + dy*dy)/(width*width)
            if(dist>4.6)continue
            const rim=Math.exp(-dist*1.15),core=Math.exp(-dist*5.94)
            burr+=width*(rim*.49-severity*core*.81)
            dark*=1-core*severity*.83
          }
          d+=burr
        }
        points.push(
          p.x+(u.x*c+v.x*s)*d,p.y+(u.y*c+v.y*s)*d,p.z+(u.z*c+v.z*s)*d)
        const twist=main?.033*sin(y*2.3)+.023*sin(2*a+y*1.4)+.033*y:.009*sin(2*a+y*3)
        const grain=main?.032*sin(a*4+y*1.88)+.11*burr:0
        uv.push(u0+wraps*(k/sides+twist),v0+run/pitch+grain)
        const tint=ambient*dark*(1+flute+.058*ridges+.056*sin(13*a-y*5))
        const moss=foot+.17*Math.max(0,sin(a*4+y*8+phase))
        colors.push(tint*(1-.13*moss),tint,tint*(1-.21*moss))
        const n=base+k,m=n-sides-1
        if(i&&k<sides)indices.push(m,m+1,n,m+1,n+1,n)
      }
    }
  }
  function bole(line,radii,lean,fork){
    const r=dbh*.5
    const levels=background?[-.08,.12,1.5]:[-.08,0,.018,.04,.072,.11,.16,.23,.35,.49,.73,1,1.3,1.63,1.9,2.14,2.38]
    for(const [,y,w] of scars){
      for(const k of [-1,-.44,0,.44,1])levels.push(y+w*k)
    }
    const sides=background?9:id===121?60:mature?38:28
    const trunk=[],girth=[]
    let last=-1
    for(const y of levels.sort((a,b)=>a-b)){
      if(y-last<.016||y>=fork-.04)continue
      const w=sin(clamp(y/fork)*PI)*r
      const p=lean.clone().multiplyScalar(clamp(y/fork))
      p.x+=w*.23*sin(y*1.75+phase);p.y=y;p.z+=w*.25*cos(y*2.37+phase)
      const h=Math.max(0,y)
      trunk.push(p)
      girth.push(r*(.991+.35*Math.exp(-h*7.5)+.084*Math.exp(-h*.88)+.074*Math.exp((y-fork)*2.51)))
      last=y
    }
    // Continue the principal leader without a horizontal seam at the fork.
    radii[0]=r*1.03
    stem(trunk.concat(line),girth.concat(radii),sides,true)
  }
  function finish(g){
    const geo=buffers(points,indices,uv,null,colors)
    const n=geo.attributes.normal,a=V(),b=V()
    for(let i=0;i<seams.length;i+=2){
      a.fromBufferAttribute(n,seams[i]).add(b.fromBufferAttribute(n,seams[i+1])).normalize()
      for(let k=i;k<i+2;k++)n.setXYZ(seams[k],a.x,a.y,a.z)
    }
    mesh(g,geo,mature?furrowed:smooth)
  }
  return {stem,bole,finish}
}

// Lower shoots and trailing tips carry individual folded blades. Their
// geometry is shared, with a unique inclination, width and tint per petiole.
function bladeGeometry(tile){
  const positions=[],normals=[],uv=[],indices=[]
  for(let z=0;z<=2;z++)for(let x=-1;x<=1;x++){
    const i=z*3+x+1
    positions.push(x*.5,.055*x*x+.06*(z===1?1:0)-.042*(z===2?1:0),z*.5)
    const n=V(-.21*x,1,.25*(z-1)).normalize()
    normals.push(n.x,n.y,n.z)
    uv.push((tile%4+.5)*.25+.124*x,(tile===15?0:.25)+.001+.124*z)
    if(z&&x>-1)indices.push(i-4,i-1,i,i-4,i,i-3)
  }
  return buffers(positions,indices,uv,normals,new Array(positions.length).fill(1))
}
const limeBlades=[9,10,11].map(bladeGeometry),ginkgoBlade=bladeGeometry(15)
export function looseLeaves(count){
  const material=new T.MeshLambertMaterial({
    map:foliage.map,side:T.DoubleSide,alphaTest:foliage.alphaTest
  })
  const blade=limeBlades[1].clone().translate(0,0,-.5)
  const leaves=new T.InstancedMesh(blade,material,count)
  leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
  leaves.receiveShadow=true
  leaves.frustumCulled=false
  return leaves
}

function canopy(rand,fan,height,radius,background){
  const points=[],indices=[],uv=[],normals=[],colors=[]
  const tint=.81+rand()*.27,hue=(rand()-.5)*.28
  const twigs=[]
  const pack=v=>Math.min(255,Math.round(v*85))
  function spray(p,dir,size){
    const tile=fan?12+Math.floor(rand()*3):Math.floor(rand()*9)
    const left=(tile%4)*.25,bottom=.75-Math.floor(tile/4)*.25
    const k=points.length/3
    const flip=rand()<.5?1:-1
    const twist=(rand()-.5)*2.09
    const across=dir.clone().cross(up).normalize().applyAxisAngle(dir,twist)
    const outward=V(p.x,p.y-height*.57,p.z).normalize()
    const normal=across.clone().cross(dir).multiplyScalar(.58)
      .addScaledVector(outward,.81).addScaledVector(up,.26).normalize()
    const sky=clamp((p.y-2)/(height-2))
    const edge=clamp((p.x*p.x+p.z*p.z)/(radius*radius))
    const light=tint*(.45+.59*sky+.26*edge)*(.72+.58*rand())
    const green=.93+rand()*.14,red=.87+hue+(rand()-.5)*.28
    const blue=1.08-hue+rand()*.24
    const width=size*(.48+rand()*.08)
    const seg=background?1:2
    const curve=(.045+rand()*.08)*size
    for(let j=0;j<=seg;j++){
      const t=j/seg
      const bend=curve*4*t*(1-t),n=k+j*2
      const base=p.clone().addScaledVector(dir,t*size)
      base.y+=bend
      const brightness=light*(.69+.57*t)
      for(const side of [-1,1]){
        const w=width*side*(.80+.25*t)
        points.push(base.x+across.x*w,base.y+across.y*w,base.z+across.z*w)
        const v=normal.clone().addScaledVector(dir,(t-.5)*.68).addScaledVector(across,side*.33).normalize()
        normals.push(Math.round(v.x*127),Math.round(v.y*127),Math.round(v.z*127))
        uv.push(Math.round((left+(flip===side?.249:.001))*65535),Math.round((bottom+.0004+.249*t)*65535))
        colors.push(pack(brightness*red),pack(brightness*green),pack(brightness*blue))
      }
      if(j>0)indices.push(n-2,n-1,n,n-1,n+1,n)
    }
  }
  function finish(g){
    if(twigs.length){
      const geo=fan?ginkgoBlade:limeBlades[twigs.length%3]
      const blades=new T.InstancedMesh(geo,foliage,twigs.length)
      twigs.forEach(([matrix,color],i)=>{
        blades.setMatrixAt(i,matrix)
        blades.setColorAt(i,color)
      })
      blades.userData.outerLeaves=true
      blades.castShadow=blades.receiveShadow=true
      blades.computeBoundingSphere()
      g.add(blades)
    }
    // The sprays account for most foliage vertices. Keep full position
    // precision, 16-bit UVs for the atlas and normalized bytes for the
    // normals and tint. The vertex shader restores the linear tint range.
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
    // Append one flat quad per curved spray in matching order. A sliding
    // index range replaces a few sprays at a time without changing the
    // canopy outline, material or vertex buffers.
    const count=indices.length
    if(!background&&live)for(let i=0;i<points.length/3;i+=6)indices.push(i,i+1,i+4,i+1,i+5,i+4)
    geo.setIndex(indices)
    geo.setDrawRange(0,count)
    const leaves=mesh(g,geo,foliage)
    if(!background&&live)leaves.userData.sprays=count/12
    leaves.castShadow=leaves.receiveShadow=true
  }
  function blade(origin,heading,pitch,size){
    const dir=radial(heading,1,pitch).normalize()
    const across=up.clone().cross(dir).normalize().applyAxisAngle(dir,(rand()-.5)*1.25)
    const normal=dir.clone().cross(across)
    const matrix=new T.Matrix4().makeBasis(across,normal,dir)
    matrix.scale(V(size*(.82+.31*rand()),size,size))
    matrix.setPosition(origin)
    const level=.72+.39*clamp((origin.y-2)/height)
    const color=new T.Color(.92+hue+.19*rand(),.95+.15*rand(),.95+.34*rand())
      .multiplyScalar(tint*level*(.64+.72*rand()))
    twigs.push([matrix,color])
  }
  return {spray,blade,finish}
}

// A trunk can divide into two leaders, and each leader carries staggered
// scaffolds. These fork into branchlets, side shoots and leafy terminal twigs.
export const treeStage='Lime trees and the ginkgo'
export function tree(seed,background=false,treeId=null){
  if(background&&distant.length)return distant[Math.abs(seed)%distant.length].clone()
  if(treeId&&avenue.has(treeId))return avenue.get(treeId).clone()
  return grow(seed,background||smallScene&&!!treeId,treeId)
}
export function grow(seed,background=false,treeId=null){
  const groupTree=group()
  const rand=random(Math.imul(treeId??seed,0x9e3779b1)),j=()=>rand()-.5
  const row=streetTrees.find(([id])=>treeId===id)
  const [,,,dbh,height,spread]=row??[0,0,0,.39+rand()*.15,9+rand()*3,5.8+rand()*2]
  const r=dbh*.5,radius=spread*.5,mature=dbh>.30,fan=treeId===132,pollard=treeId===121
  const phase=rand()*TAU
  const {stem,bole,finish:wood}=timber(random(Math.imul(treeId??seed,0x94d049bb)),dbh,phase,mature,background,treeId)
  const {spray,blade,finish:leaves}=canopy(rand,fan,height,radius,background)
  // More headroom on the northern edge by the clock. On the younger
  // replacements the survey calls for just 2.4 m of pavement clearance.
  const clockTree=treeId>=128&&treeId<=130
  const lifted=treeId===119||treeId>=122&&treeId<=124
  const fork=pollard?2.46:(clockTree?3.25:lifted?2.31:2.63)+rand()*.62
  const lean=treeId===127?V(.24,0,-.18):V(j()*.34,0,j()*.28)
  const crown=lean.clone().add(V(0,fork,0))
  function limb(from,to,thick,thin,bend,steps,sides,main=false){
    const length=from.distanceTo(to),jag=Math.min(.20,length*.11)
    const controls=[from],curve=steps>=6
    const samples=curve?Math.floor(steps*.65):steps
    for(let i=1;i<samples;i++){
      const t=i/samples
      const p=from.clone().lerp(to,t).addScaledVector(bend,sin(PI*t))
      p.add(V(j()*jag,j()*jag,j()*jag))
      controls.push(p)
    }
    controls.push(to)
    const line=curve?new T.CatmullRomCurve3(controls).getPoints(steps+1):controls
    const radii=line.map((p,i)=>{
      const t=i/(line.length-1)
      return lerp(thick,thin,t)*(1+.074*j()+.14*Math.exp(-t*14))
    })
    if(main)bole(line,radii,lean,fork)
    else stem(line,radii,sides)
    return line
  }
  function at(line,t){
    const u=clamp(t)*(line.length-1),i=Math.min(line.length-2,Math.floor(u))
    return line[i].clone().lerp(line[i+1],u-i)
  }
  const split=pollard||treeId===110||treeId===132||mature&&rand()>.32
  const guides=split?2:1
  const leaders=[]
  for(let i=0;i<guides;i++){
    const a=phase+i*PI+j()*.95
    const top=radial(a,radius*(split?.23:.09),height-(i===0?.94:1.53))
    const curve=radial(a,radius*(.08+rand()*.17))
    leaders.push(limb(crown,top,r*(split?.71:.96),.016,curve,background?5:14,background?6:11,i===0))
  }

  const count=background?10:Math.round(12+(height-7)*1.1+radius)
  for(let i=0;i<count;i++){
    const v=(i+rand()*.81)/count
    const a=phase+2.39996*i+j()*.49
    const guide=leaders[split&&cos(a-phase)<0?1:0]
    const origin=at(guide,.012+Math.pow(v,1.14)*.96)
    const shell=(.83+.21*sin(PI*clamp(v*1.45))-.36*v**5)
      *(1+.07*sin(3*a)+.11*j())
    const reach=radius*shell-.29*clamp((6.45-spread)*.5)
    const lift=(.12+.74*rand()+v*.82)*Math.min(1.22,(height-origin.y)*.36)
    const tip=radial(a,reach*(.57+rand()*.23),Math.min(height-.9,origin.y+lift))
    const thickness=r*(.22+rand()*.18)*(1.02-.53*v)
    const scaffold=limb(origin,tip,thickness,.012,V(j()*.37,j()*.33+.12,j()*.37),
      background?3:6,background?4:thickness>.047?8:6)
    const nForks=background?4:5+Math.floor(rand()*2)
    for(let k=0;k<nForks;k++){
      const fraction=(k+1)/nForks
      const base=at(scaffold,.11+.89*fraction)
      const angle=a+(k%2?1:-1)*(.14+rand()*.53)*(1.32-.62*fraction)
      const length=reach*(.58+.28*fraction+.19*j())
      const clearance=clockTree?2.84+.61*clamp(-sin(angle)*1.42):2.41
      const level=clamp(base.y+.09+rand()*.74+j()*.84,clearance+.33,height-.78)
      const end=radial(angle,length,level)
      const side=limb(base,end,Math.min(.033,thickness*.64),.005,
        radial(angle+.76,.19*j(),j()*.44),background?2:3,background?3:4)
      const shootCount=background?3:3+Math.floor(rand()*2)
      for(let t=0;t<shootCount;t++){
        const start=at(side,.12+.88*(t+1)/shootCount)
        const theta=angle+j()*3.21
        const q=start.clone().add(radial(theta,.22+rand()*.42,j()*.88+.065))
        q.y=clamp(q.y,clearance+.40,height-.44)
        if(!background)stem([start,q],[.008,.0027],3)
        const sprays=background?3:4+Math.floor(rand()*3)
        const turn=rand()*TAU
        for(let h=0;h<sprays;h++){
          const p=background?start:start.clone().lerp(q,(h+1)/sprays)
          const d=radial(turn+h*2.40+j()*.88,1,j()*1.72+.12)
            .addScaledVector(radial(theta,1),.43).normalize()
          const size=background?1.08+rand()*.54:.46+rand()*.28
          if(p.y+size*d.y<clearance)d.y=(clearance-p.y)/size
          if(p.y+size*d.y>height)d.y=(height-p.y)/size
          spray(p,d,size)
        }
        // The light-catching outskirts have pendant sprays and more space.
        const outside=q.x*q.x+q.z*q.z>.60*radius*radius
        if(!background&&rand()<(q.y<4.5?.68:outside?.25:.06)){
          const a=theta+j()*.9,len=.33+rand()*.29
          const droop=Math.max(clearance+.14-q.y,rand()*.64-.58)
          const mid=q.clone().add(radial(a+j()*.27,len*.54,droop*.25))
          const last=q.clone().add(radial(a,len,droop))
          const twig=[q,mid,last]
          stem(twig,[.004,.002,.0007],3)
          const n=7+Math.floor(rand()*4)
          for(let h=0;h<n;h++){
            const pitch=droop*.90-.22+j()*.8
            blade(at(twig,(h+1)/n),a+(h%2?-1:1)*(.57+rand()),pitch,.11+rand()*.043)
          }
        }
      }
    }
  }
  if(pollard){
    for(let i=0;i<21;i++){
      const a=phase+i*2.4,y=2.15+rand()*.67
      const start=lean.clone().add(radial(a,r*.68,y))
      const tip=lean.clone().add(radial(a,r+.16+rand()*.22,y+.31+rand()*.74))
      const shoot=limb(start,tip,.012,.002,radial(a,.09),3,4)
      for(let h=0;h<10;h++){
        blade(at(shoot,.24+.075*h),a+(h%2?-1:1)*(.55+rand()),j()-.31,.105+rand()*.05)
      }
    }
  }
  wood(groupTree)
  leaves(groupTree)
  return groupTree
}

// Load only the static meshes used in this session. Nearby surveyed trees
// keep their unique branches on Adaptive and High detail.
let live=false
const distant=[],avenue=new Map()
export async function prepareTrees(){
  if(window.pantilesCapture)return
  live=true
  const materials=[smooth,furrowed,foliage]
  await Promise.all([
    loadTreeBank('skyline',materials).then(trees=>distant.push(...trees.values())),
    smallScene&&loadTreeBank('avenue',materials).then(trees=>{
      for(const [id,g] of trees)avenue.set(id,g)
    })
  ])
}
