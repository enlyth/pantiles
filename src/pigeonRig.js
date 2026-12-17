import * as T from 'three'
import {PI,clamp,cos,lerp,ramp,sin,textureFile} from './core.js'
import {ground} from './ground.js'

const ease=t=>t*t*(3-2*t)
const blend=(v,a,b)=>ease(ramp(v,a,b))
const plumage=textureFile('birds/pigeon.webp')
const sides=[-1,1]

// Weights refer to the bind pose of the pinned mesh in scripts/pigeon.mjs.
// The throat bends from the breast, with a separate rigid skull and bill.
async function load(){
  const response=await fetch(T.DefaultLoadingManager.resolveURL('./birds/pigeon.bin'))
  if(!response.ok)throw Error('Could not load the pigeon mesh')
  const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [count,n]=new Uint32Array(bytes,0,2)
  const p=Float32Array.from(new Int16Array(bytes,8,3*count),v=>v*.00001)
  const weights=[],joints=[],colors=[]
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    const leg=blend(y,.067,.034)*blend(x,-.024,.006)
    const foot=leg*blend(y,.034,.013),ankle=z<0?4:5
    const neck=blend(y+.3*(x-.06),.127,.211)*blend(x,.009,.059)
    const head=blend(y,.192,.216)
    const tail=blend(x,-.035,-.127)
    if(leg){
      joints.push(0,ankle,0,0)
      weights.push(1-leg,leg,0,0)
    }else{
      joints.push(0,1,2,3)
      weights.push(1-neck-tail,neck*(1-head),neck*head,tail)
    }
    // Darken the bare shanks and toes, keeping a soft transition to down.
    colors.push(1-.68*foot,1-.84*foot,1-.82*foot)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,8+10*count+2*n,3*count),3,true))
  g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes,8+6*count,2*count),2,true))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,8+10*count,n),1))
  return skin(g,joints,weights)
}
function skin(g,joints,weights){
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  return g
}

// The standing scan includes folded feathers. Pull them in and expose
// the darker flank as the flight feathers open, so there is only one
// pair of wing bars in silhouette.
function coat(tint,opening){
  const material=new T.MeshStandardMaterial({map:plumage,vertexColors:true,color:tint,roughness:.92})
  material.onBeforeCompile=shader=>{
    shader.uniforms.opening=opening
    shader.vertexShader='uniform float opening; varying float flank;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float back=1.-smoothstep(.035,.094,position.x);
      float side=smoothstep(.004,.023,abs(position.z));
      flank=opening*back*side*smoothstep(.038,.078,position.y);
      transformed.z*=1.-.29*flank;
      transformed.x+=.024*flank*(1.-smoothstep(-.117,-.055,position.x));
    `)
    shader.fragmentShader='varying float flank;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*vec3(.105,.124,.15),flank*.96);
    `)
  }
  return material
}

// A cambered leading edge and overlapping rows of primaries and secondaries.
// The wrist drives the outer feathers a little later than the shoulder.
function flightFeathers(){
  const p=[],colors=[],ix=[],weights=[],joints=[]
  const g=new T.BufferGeometry()
  for(const side of sides){
    const shoulder=side<0?6:8
    function surface(rows,cols,point){
      for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
        const [x,y,z,tint,light]=point(i/rows,j/cols)
        const k=p.length/3
        p.push(.022+x,.141+y,side*(.021+z))
        const c=new T.Color(tint).multiplyScalar(light)
        colors.push(c.r,c.g,c.b)
        const wrist=blend(z,.084,.165)
        joints.push(shoulder,shoulder+1,0,0)
        weights.push(1-wrist,wrist,0,0)
        if(i&&j){
          const a=k-cols-2
          if(side===1)ix.push(a,k-1,k,a,k,a+1)
          else ix.push(a,k,k-1,a,a+1,k)
        }
      }
    }
    // Each feather broadens near its base and narrows to a rounded tip.
    for(let i=0;i<20;i++){
      const u=i/19,f=blend(u,.36,1),z0=.012+u*.164
      const z1=.018+.266*u+.016*sin(PI*u)
      const x0=.012+.046*sin(PI*u),x1=-.113+.020*u+.114*f
      surface(8,4,(t,v)=>{
        const width=(.012+.006*sin(t*PI))*(1-.85*t**9)
        const x=lerp(x0,x1,t)+(2*v-1)*width*f
        const z=lerp(z0,z1,t)+(2*v-1)*width*(1-.55*f)
        const y=.012*sin(PI*u)+.009*sin(PI*t)-.017*t*t+.003*sin(PI*v)+.002*v
        return [x,y,z,i>12?0x41434a:0x636773,.74+.23*sin(v*PI)+.13*v+.043*sin(31*i)]
      })
    }
    surface(36,18,(u,v)=>{
      const z=u*.225
      const chord=.112*(1-u**3)
      const x=.032+.04*sin(PI*u)-.014*u-chord*v
      const y=.002+.019*sin(u*PI)+.013*sin(PI*v)-.004*v
      const band=u+.24*v
      return [x,y,z,(band>.42&&band<.49||band>.58&&band<.65)?0x303137:0x9197a2,
        .9+.07*cos(77*u)+.07*cos(39*v)]
    })
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return skin(g,joints,weights)
}
const bodyGeometry=await load(),wingGeometry=flightFeathers()
const feathers=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91})
const shadowSurface=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false})
const shadowShape=new T.CircleGeometry(1,20).rotateX(-PI/2)
const rgba=new Float32Array(shadowShape.attributes.position.count*4)
rgba[3]=.66
shadowShape.setAttribute('color',new T.BufferAttribute(rgba,4))

export function pigeonRig(parent,b){
  const root=new T.Group()
  parent.add(root)
  const opening={value:0}
  const torso=new T.SkinnedMesh(bodyGeometry,coat(b.tint,opening))
  const wings=new T.SkinnedMesh(wingGeometry,feathers)
  const shadow=new T.Mesh(shadowShape,shadowSurface)
  root.add(torso,wings,shadow)
  const joints=[]
  function joint(owner,x,y,z=0){
    const bone=new T.Bone()
    owner.add(bone)
    bone.position.set(x,y,z)
    joints.push(bone)
    return bone
  }
  const body=joint(torso,.022,.074),neck=joint(body,.037,.068)
  const head=joint(neck,.031,.071),tail=joint(body,-.069,-.018)
  const feet=sides.map(s=>joint(torso,.034,.01,.018*s))
  const arms=sides.map(s=>{
    const arm=joint(body,0,.067,.021*s)
    const wrist=joint(arm,.046,0,.122*s)
    return {arm,wrist}
  })
  root.updateMatrixWorld(true)
  const skeleton=new T.Skeleton(joints)
  for(const mesh of [torso,wings]){
    mesh.bind(skeleton,new T.Matrix4())
    mesh.frustumCulled=false
    mesh.receiveShadow=true
  }
  root.visible=false

  function pose(){
    const {x,z,yaw,size,lift,phase,age,walk,peck,flight,duration,flap}=b
    const t=flight?clamp(1-flight/duration):0
    const spread=flight?blend(t,0,.095)*blend(t,1,.905):0
    opening.value=spread
    const air=blend(lift,0,.31),brake=blend(t,.64,.92)*air
    const y=ground(x,z),dx=.075*cos(yaw),dz=.075*sin(yaw)
    const slope=Math.atan((ground(x+dx,z+dz)-ground(x-dx,z-dz))/.15)
    const cross=Math.atan((ground(x-dz,z+dx)-ground(x+dz,z-dx))/.15)
    root.position.set(x,y+lift,z)
    root.rotation.set(0,-yaw,0)
    root.scale.setScalar(size)
    shadow.visible=lift<.7
    if(shadow.visible){
      shadow.position.set(0,(.006-lift)/size,0)
      shadow.rotation.set(-cross,0,slope)
      const radius=.16*blend(lift,.7,0)
      shadow.scale.set(radius,1,radius*.56)
    }
    const beat=phase%1,tap=(phase*2)%1
    const bob=.0032*cos(4*PI*beat)*walk+.0011*sin(age*4)
    const pitch=-.53*peck-.55*air+.37*brake+.032*spread*cos(flap)+.026*walk*sin(2*PI*tap)
    body.position.y=.074+bob-.009*peck-.01*b.crouch
    body.rotation.set(.042*walk*cos(beat*2*PI)+air*b.bank,0,pitch,'YXZ')
    // A pigeon holds its gaze through stance, then thrusts its head
    // forward just before the next foot contacts the paving.
    const thrust=(blend(tap,.62,.99)-tap+.29)*walk
    neck.position.x=.037+.02*thrust+.009*air
    neck.rotation.z=-1.09*peck-.47*air+.25*brake-.24*thrust
    head.rotation.set(0,b.look*(1-air)*(1-peck),-.18*peck+.88*air-.53*brake+.24*thrust,'YXZ')
    tail.rotation.z=.19*peck-.18*brake+.041*sin(age*3.1)
    tail.scale.z=1+air*.5+brake*.55
    // Trail the toes under the belly, reaching forward again on approach.
    const tuck=air*(1-.78*brake)
    for(let i=0;i<2;i++){
      const step=(phase+.5*i)%1,stride=step<.56?.5-step/.56:blend(step,.56,1)-.5
      const sole=feet[i]
      const back=.086*stride*walk-.052*tuck
      const up=step>.56?sin(PI*(step-.56)/.44)*walk:0
      sole.position.set(.034+back,.01+.02*up+.073*tuck+(slope*(.034+back)-cross*sole.position.z)*(1-air),
        sides[i]*.018)
      sole.rotation.z=-.46*up-.21*tuck+slope*(1-air)
    }
    wings.visible=spread>.01
    if(wings.visible)for(let i=0;i<2;i++){
      const s=sides[i],{arm,wrist}=arms[i]
      const power=1-.65*b.glide
      const stroke=power*(.18+.92*sin(flap))+.18*brake
      arm.rotation.set(-s*stroke,-s*(1-spread)*1.3,-pitch-.14+.2*cos(flap)*power,'ZYX')
      arm.scale.set(.55+.45*spread,1,spread)
      wrist.rotation.set(s*(.43*cos(flap)+.19)*power,-s*(.18+.45*power*blend(cos(flap),-.3,1)),0,'YXZ')
    }
  }
  return {root,pose}
}
