import * as T from 'three'
import {clamp,PI,ramp,sin,cos,textureFile} from './core.js'

const coat=textureFile('cat/tabby.webp')
const fur=textureFile('cat/tabby_n.webp',false)
const smooth=t=>t*t*(3-2*t)
const blend=(x,a,b)=>smooth(ramp(x,a,b))
const sides=[-1,1]
const stride=.316
const cycle=PI*2

async function tabby(){
  const response=await fetch(T.DefaultLoadingManager.resolveURL('./cat/tabby.bin'))
  if(!response.ok)throw Error('Missing tabby mesh')
  const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [count,n]=new Uint32Array(bytes,0,2)
  const p=Float32Array.from(new Int16Array(bytes,8,3*count),v=>v*.00002)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,8+10*count+2*n,3*count),3,true))
  g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes,8+6*count,2*count),2,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,8+10*count,n),1))
  // Smooth weights on the pinned standing mesh, in metres. Separate the
  // inner legs below the belly, then blend into shoulder and haunch.
  const weights=[],joints=[]
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2],side=z>0?1:0
    if(x<-.15&&y>.17){
      const base=blend(x,-.15,-.19),mid=blend(x,-.2,-.266),tip=blend(y,.238,.294)
      joints.push(0,4,5,6)
      weights.push(1-base,base*(1-mid),base*mid*(1-tip),base*mid*tip)
    }else if(x>.035&&y>.16){
      const head=blend(x+.76*(y-.23),.08,.201)*blend(y,.16,.223)
      const ear=blend(y,.331,.36)*blend(Math.abs(z),.024,.05)
      joints.push(0,1,2+side,0)
      weights.push(1-head,head*(1-ear),head*ear,0)
    }else{
      const front=x>0,bone=7+3*side+(front?0:6)
      const leg=blend(y,.177,.081)*blend(Math.abs(x),.025,.084)*
        Math.max(blend(Math.abs(z),.004,.033),blend(y,.103,.077))
      const lower=blend(y,.114,.052),pad=blend(y,.051,.022)
      joints.push(0,bone,bone+1,bone+2)
      weights.push(1-leg,leg*(1-lower),leg*lower*(1-pad),leg*lower*pad)
    }
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  return g
}

const shape=await tabby()
export function catRig(root){
  const body=new T.SkinnedMesh(shape,new T.MeshStandardMaterial({map:coat,roughness:.94,
    normalMap:fur,normalScale:new T.Vector2(.86,-.86)}))
  body.frustumCulled=false
  body.receiveShadow=true
  root.add(body)
  const bones=[]
  function bone(parent,x,y,z=0){
    const b=new T.Bone()
    parent.add(b);bones.push(b)
    b.position.set(x,y,z)
    return b
  }
  const back=bone(body,.105,.157),head=bone(back,.038,.078)
  const ears=sides.map(s=>bone(head,.024,.095,s*.052))
  const tail=bone(back,-.267,.055),sweep=bone(tail,-.072,.01),tip=bone(sweep,-.057,.04)
  const legs=[]
  for(const front of [true,false])for(const s of sides){
    const z=s*.039
    const upper=bone(body,front?.11:-.117,.156,z)
    const lower=bone(body,front?.088:-.118,.084,z)
    const paw=bone(body,front?.111:-.145,.015,z)
    legs.push({upper,lower,paw,front,s})
  }
  body.bind(new T.Skeleton(bones))
  // The town's shadow map is static. Ground the rib cage and each paw
  // with feathered contact patches, all following the slope of the walk.
  const disc=new T.CircleGeometry(1,20).rotateX(-PI/2)
  const rgba=new Float32Array(disc.attributes.position.count*4)
  rgba[3]=.72
  disc.setAttribute('color',new T.BufferAttribute(rgba,4))
  const shade=new T.InstancedMesh(disc,new T.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false}),5)
  root.add(shade)
  shade.frustumCulled=false
  const patch=new T.Object3D()
  function shadow(i,x,z,w,d){
    patch.position.set(x,.005,z);patch.scale.set(w,1,d)
    patch.updateMatrix()
    shade.setMatrixAt(i,patch.matrix)
  }
  return function pose(age,distance,walk,sit,lick,look,raise,turn){
    const phase=distance/stride%1
    const sway=.007*walk*sin(cycle*phase)
    const bob=.0023*sin(3*age)+.005*walk*cos(2*cycle*phase)
    const pitch=.433*sit-.025*walk*cos(cycle*phase)
    back.position.set(.105-.024*sit,.157+bob,sway)
    back.rotation.set(-sway*5,turn*.055,pitch,'YXZ')
    const wash=lick*(.91+.105*sin(age*11))
    head.rotation.set(.045*sin(age*1.4)+.14*lick,look*(1-lick)-.21*lick,
      -.83*pitch+raise*(1-lick)-wash+.023*cos(4*age)-.038*walk,'YXZ')
    for(let i=0;i<2;i++)ears[i].rotation.x=sides[i]*.37*blend(sin(age*2+i*.31),.92,1)
    tail.rotation.set(0,.38*sin(age*2.31)+.34*turn,.17*sin(age*1.45)-.39*walk-.27*sit)
    sweep.rotation.y=.3*cos(age*2.31)
    tip.rotation.z=.32*sin(age*3.5)+.12
    shadow(0,-.02,0,.306,.137)
    let index=1
    for(const {upper,lower,paw,front,s} of legs){
      // Lateral sequence walk. During stance the paw moves back by the
      // exact travelled distance. Only the recovery stroke leaves the ground.
      const t=(phase+(s>0?.5:0)+(front?.78:0))%1
      const swing=clamp((t-.62)/.38),lift=sin(PI*swing)*walk
      const dx=(.31-t+smooth(swing))*stride*walk
      const washPaw=front&&s===1?lick:0
      const x=(front?.111:-.145)+dx+.096*washPaw+(front?0:.069*sit)
      const y=.015+.037*lift+.143*washPaw
      const kneeX=(front?.088:-.118)+.5*dx+(front?-.014:.014)*lift+.05*sit*(front?-.5:1)
      const kneeY=.084+.018*lift-(front?0:.035*sit)+.034*washPaw
      const hipX=front?back.position.x:back.position.x-.222*cos(pitch)
      const hipY=back.position.y-(front?0:.222*sin(pitch))
      // Pose each segment from its two endpoints. The rear hock and
      // front elbow fold in opposite directions on the recovery stroke.
      upper.position.set(hipX,hipY,s*.039+sway)
      lower.position.set(kneeX,kneeY,s*.039)
      paw.position.set(x,y,s*.039)
      upper.rotation.z=Math.atan2(kneeX-hipX,hipY-kneeY)+(front?.23:.014)
      lower.rotation.z=Math.atan2(x-kneeX,kneeY-y)-(front?.322:-.373)
      paw.rotation.z=-.32*lift+.8*washPaw
      const contact=blend(y,.064,.015)
      shadow(index++,x+.009,s*.039,.059*contact,.041*contact)
    }
    shade.instanceMatrix.needsUpdate=true
  }
}
