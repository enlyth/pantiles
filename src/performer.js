import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clamp,sin} from './core.js'
import {residents} from './cast.js'
import {mobileAssets} from './mobile.js'
import {loadBytes} from './assets.js'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const vec=a=>new T.Vector3().fromArray(a)
const angles=([x,y,z])=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const up=new T.Vector3(0,1,0)
const yaw=a=>new T.Quaternion().setFromAxisAngle(up,a)
const mix=(a,b,t)=>a.clone().slerp(b,t)
const zero=[0,0,0]

// Three updates even invisible descendants. Gate the whole rig at the
// same group used for visibility, including guests seen in the mirror.
export class CastGroup extends T.Group {
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force)
  }
}

// In these Biped rigs local X runs down each limb. Local Y points
// towards the kneecap, back of the elbow or palm respectively.
function frame(x,y){
  x.normalize()
  const z=new T.Vector3().crossVectors(x,y).normalize()
  return new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(x,y.crossVectors(z,x),z))
}

export async function performer(station,file){
  return rig(station,file,await loadModel(file))
}

export async function loadModel(file){
  const data=await loadBytes((mobileAssets?'./mobile/band/':'./band/')+file+'.bin')
  const {scene}=await loader.parseAsync(data,'')
  return scene
}

// Three draws two-sided hair as its back faces and then its front, changing
// the material and looking its shader up again both times. Two meshes with
// fixed sides submit the same two passes in the same order.
const sides=new WeakMap()
function splitSides(back){
  const m=back.material
  if(!sides.has(m)){
    const halves=[T.BackSide,T.FrontSide].map(side=>{
      const half=m.clone()
      half.side=side
      return half
    })
    sides.set(m,halves)
  }
  const front=back.clone(false)
  ;[back.material,front.material]=sides.get(m)
  // Share expressions and the sorting sphere, so both stay at one depth.
  front.morphTargetInfluences=back.morphTargetInfluences
  front.computeBoundingSphere=()=>{
    if(!back.boundingSphere)back.computeBoundingSphere()
    front.boundingSphere=back.boundingSphere
  }
  back.parent.add(front)
}

export function rig(station,file,scene){
  const bandSeed={horn:1.6,drums:4.8,keys:2.1,bass:3.6}[file]
  scene.name=(bandSeed?'Musician ':'Resident ')+file
  scene.updateMatrixWorld(true)
  const bones={},faces=[],hair=[]
  scene.traverse(o=>{
    if(o.isMesh){
      o.frustumCulled=false
      o.receiveShadow=true
      // Sorting still asks for a sphere on first draw. Opaque parts can
      // use the glTF bounds without skinning every vertex on the CPU.
      if(o.isSkinnedMesh&&!o.material.transparent&&o.geometry.boundingSphere)
        o.boundingSphere=o.geometry.boundingSphere.clone()
      if(o.morphTargetDictionary){
        const shapes={}
        for(const [name,index] of Object.entries(o.morphTargetDictionary))shapes[name.slice(6)]=index
        faces.push({shapes,weights:o.morphTargetInfluences})
      }
      const m=o.material
      if(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass)hair.push(o)
    }
    if(!o.isBone)return
    const key=o.name.replace(/^Bip01[ _]/,'').replaceAll('_',' ')
    const parent=bones[o.parent.name.replace(/^Bip01[ _]/,'').replaceAll('_',' ')]
    const q=o.getWorldQuaternion(new T.Quaternion()),p=o.getWorldPosition(new T.Vector3())
    bones[key]={o,parent,q,p,rest:q.clone(),local:o.quaternion.clone()}
  })
  hair.forEach(splitSides)
  station.add(scene)
  const hip=bones.Pelvis.p.y,ankle=bones['L Foot'].p.y
  // Solve in the instrument's local space. The station, stage and world
  // transforms are applied by Three only once the whole pose is complete.
  function position(b){
    if(b.parent)b.p.copy(b.o.position).applyQuaternion(b.parent.q).add(b.parent.p)
    return b.p
  }
  function turn(b,q){
    position(b)
    b.q.copy(q)
    if(b.parent)b.o.quaternion.copy(b.parent.q).invert().multiply(q)
    else b.o.quaternion.copy(q)
  }
  const aim=(b,q)=>turn(b,q.clone().multiply(b.rest))
  function follow(b){
    position(b)
    b.q.copy(b.parent.q).multiply(b.o.quaternion)
  }
  function limb(a,b,end,target,pole){
    const base=position(a)
    const len=b.o.position.length(),reach=end.o.position.length()
    const axis=target.clone().sub(base)
    const d=clamp(axis.length(),Math.abs(len-reach)+.001,len+reach-.0002)
    axis.normalize()
    const along=(len*len-reach*reach+d*d)/(2*d)
    const normal=pole.sub(base)
    normal.addScaledVector(axis,-normal.dot(axis)).normalize()
    const first=axis.clone().multiplyScalar(along).addScaledVector(normal,Math.sqrt(Math.max(0,len*len-along*along)))
    const second=axis.multiplyScalar(d).sub(first)
    turn(a,frame(first,normal.clone()))
    turn(b,frame(second,normal))
  }
  let facing,chest
  function pose({hips,yaw:heading=0,body=zero,head=zero,feet,knees,footYaw,footPitch}){
    facing=yaw(heading)
    chest=facing.clone().multiply(angles(body))
    const look=chest.clone().multiply(angles(head))
    bones.Pelvis.o.position.fromArray(hips)
    bones.Pelvis.p.fromArray(hips)
    aim(bones.Pelvis,facing)
    aim(bones.Spine,mix(facing,chest,.18))
    aim(bones.Spine1,mix(facing,chest,.57))
    aim(bones.Spine2,chest)
    aim(bones.Neck,mix(chest,look,.49))
    aim(bones.Head,look)
    follow(bones.MJaw)
    for(const [i,key] of ['L ','R '].entries()){
      const side=i?-1:1
      const foot=bones[key+'Foot']
      const pole=knees?vec(knees[i]):new T.Vector3(side*.21,0,1).applyQuaternion(facing).add(bones.Pelvis.p)
      limb(bones[key+'Thigh'],bones[key+'Calf'],foot,vec(feet[i]),pole)
      const footRotation=yaw(footYaw?.[i]??heading+side*.22)
      if(footPitch)footRotation.multiply(angles([footPitch[i],0,0]))
      aim(foot,footRotation.multiply(yaw(-side*.25)))
      aim(bones[key+'Clavicle'],chest)
    }
  }
  function arm(side,wrist,direction,palm,curl,elbow){
    const key=side>0?'L ':'R '
    const shoulder=bones[key+'UpperArm'],fore=bones[key+'Forearm'],hand=bones[key+'Hand']
    const target=vec(wrist)
    const reach=fore.o.position.length()+hand.o.position.length()
    const stretch=position(shoulder).distanceTo(target)-reach
    const clavicle=bones[key+'Clavicle']
    if(stretch>-.03){
      // Let the shoulder blade glide forwards into the last few cm.
      const axis=shoulder.p.clone().sub(clavicle.p).normalize()
      const to=target.clone().sub(clavicle.p).normalize()
      const protract=new T.Quaternion().setFromUnitVectors(axis,to)
      turn(clavicle,mix(new T.Quaternion(),protract,.32*clamp((stretch+.03)/.077)**2).multiply(clavicle.q))
    }
    const pole=elbow?vec(elbow):new T.Vector3(.49*side,-.59,-.36).applyQuaternion(chest).add(shoulder.p)
    limb(shoulder,fore,hand,target,pole)
    turn(hand,frame(vec(direction),vec(palm)))
    for(let f=0;f<5;f++){
      const id=key+'Finger'+f,bend=curl[f]
      for(let k=0;k<3;k++){
        const joint=bones[id+(k||'')]
        if(f===0){
          joint.o.quaternion.copy(joint.local)
          joint.o.rotateZ(bend*(k===0?.35:.61))
        }else{
          const angle=bend*(k===0?1:k===1?1.12:.63)
          joint.o.quaternion.setFromEuler(new T.Euler(0,k===0?(2.5-f)*.056*side:0,angle,'YZX'))
        }
        follow(joint)
      }
    }
  }
  function thumb(side,direction){
    const id=(side>0?'L ':'R ')+'Finger0'
    const b=bones[id]
    const axis=new T.Vector3(1,0,0).applyQuaternion(b.q)
    turn(b,new T.Quaternion().setFromUnitVectors(axis,vec(direction).normalize()).multiply(b.q))
    follow(bones[id+'1'])
    follow(bones[id+'2'])
  }
  function point(key){
    const b=bones[key]
    return position(b).toArray()
  }
  function glasses(frame){
    frame.quaternion.copy(bones.Head.rest).invert()
    bones.Head.o.add(frame)
  }
  const seed=bandSeed??(file.charCodeAt(0)*.41+Number(file.at(-1))*1.87)%5
  function face(beat,air=0,speech=0,smile=0){
    const t=beat*60/86+seed
    const cycle=4.26+seed*.28
    const b=t%cycle-1.6-sin(Math.floor(t/cycle)*7.34+seed)*1.15
    const blink=clamp(Math.min(b/.067,(.19-b)/.123))
    const focus=.5+.5*sin(t*.93)
    const lids=.14+.063*focus+air*(.13+.57*T.MathUtils.smoothstep(focus,.68,.96))
    const glance=.19*Math.tanh(5*sin(t*1.13+seed))+.08*sin(t*.62)
    for(const {shapes,weights} of faces){
      weights[shapes.BrowInnerUp]=.11*focus
      weights[shapes.CheekPuff]=air*.24
      weights[shapes.MouthPucker]=air*.48
      weights[shapes.JawOpen]=.028+.04*focus*(1-air)+speech*.45
      for(const side of ['Left','Right']){
        const s=side==='Left'?1:-1
        weights[shapes['EyeBlink'+side]]=lids+(1-lids)*blink
        weights[shapes['EyeLookDown'+side]]=.16+focus*.15
        weights[shapes['EyeSquint'+side]]=.12+.12*focus
        weights[shapes['EyeLookIn'+side]]=Math.max(0,glance*s)
        weights[shapes['EyeLookOut'+side]]=Math.max(0,-glance*s)
        weights[shapes['MouthSmile'+side]]=(.085+.08*focus)*(1-air)+smile*.55
      }
    }
  }
  const female=file==='keys'||!!residents[file]?.includes('Female_')
  return {pose,point,arm,thumb,face,glasses,hip,ankle,female}
}
