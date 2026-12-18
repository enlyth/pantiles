import * as T from 'three'

// The café boards and parasols repeat down the entire walk. Draw their
// resting poses together by geometry and finish. Only a prop in motion
// needs an independent model (e.g. while its fabric is deforming).
export function propVisibility(targets,scene){
  const groups=new Map(),props=[]
  const local=new T.Matrix4(),world=new T.Matrix4()
  function capture(frame,box){
    frame.updateMatrixWorld(true)
    box.expandByObject(frame)
    const parts=[]
    frame.traverse(o=>{
      if(!o.isMesh)return
      // Parasol poses temporarily swap the live cloth's geometry. Retain
      // the geometry for this pose before the mesh resumes animating.
      const {geometry,material,castShadow,receiveShadow}=o
      const key=geometry.id+'/'+material.id
      if(!groups.has(key))groups.set(key,{geometry,material,castShadow,receiveShadow,slots:[]})
      const group=groups.get(key)
      const count=o.isInstancedMesh?o.count:1
      const part={group,matrices:new Float32Array(16*count),count,visible:false}
      for(let i=0;i<count;i++){
        if(o.isInstancedMesh){
          o.getMatrixAt(i,local)
          world.multiplyMatrices(o.matrixWorld,local)
        }else world.copy(o.matrixWorld)
        world.toArray(part.matrices,16*i)
      }
      group.slots.push(part)
      parts.push(part)
    })
    return parts
  }
  for(const item of targets){
    const {frame}=item
    if(!frame)continue
    const box=new T.Box3()
    const poses=item.poses?.(()=>capture(frame,box))
    if(!poses){
      // Like the captured poses, standalone props have a manually copied
      // transform. Apply it before measuring the keys, cymbal, etc.
      frame.updateMatrixWorld(true)
      box.setFromObject(frame)
    }
    box.expandByScalar(.12)
    props.push({item,poses,box,range:(item.range??24)**2})
  }
  for(const group of groups.values()){
    const {geometry,material,slots}=group
    const mesh=group.mesh=new T.InstancedMesh(geometry,material,slots.reduce((n,s)=>n+s.count,0))
    mesh.castShadow=group.castShadow
    mesh.receiveShadow=group.receiveShadow
    mesh.matrixAutoUpdate=mesh.frustumCulled=false
    mesh.visible=false
    scene.add(mesh)
  }

  // Use the same rooms, windows and solid walls as the street, including
  // the reflected camera in the Sussex Arms. Repack only changed groups.
  return holder=>{
    for(const p of props)p.owner=holder(p.box)
    return (eye,shown)=>{
      for(const p of props){
        const {item,poses}=p
        const visible=!eye||item.point.distanceToSquared(eye)<p.range&&(item.active||shown(p))
        item.frame.visible=visible&&(!poses||!!item.active)
        if(!poses)continue
        const pose=visible&&!item.active?poses[item.pose()]:null
        if(pose===p.last)continue
        if(p.last)for(const s of p.last){s.visible=false;s.group.dirty=true}
        if(pose)for(const s of pose){s.visible=true;s.group.dirty=true}
        p.last=pose
      }
      for(const group of groups.values()){
        if(!group.dirty)continue
        const {mesh,slots}=group
        let count=0
        for(const slot of slots)if(slot.visible){
          mesh.instanceMatrix.array.set(slot.matrices,count*16)
          count+=slot.count
        }
        mesh.count=count
        mesh.visible=count>0
        if(count)mesh.instanceMatrix.needsUpdate=true
        group.dirty=false
      }
    }
  }
}
