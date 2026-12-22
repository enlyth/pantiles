import {Material} from 'three'

// Arrays shared by nearly every material. Three uploads arrays on each
// change of material without checking them against the program's last copy.
const shared=['directionalShadowMatrix','dipOrigin','dipAxis']
function remember(uniform){
  const upload=uniform.setValue,last=[]
  uniform.setValue=function(gl,value,textures){
    let same=last.length>0,k=0
    for(const item of value){
      if(item.elements){
        for(const n of item.elements){if(last[k]!==n){last[k]=n;same=false}k++}
      }else{
        if(last[k]!==item.x||last[k+1]!==item.y||last[k+2]!==item.z||last[k+3]!==item.w){
          last[k]=item.x;last[k+1]=item.y;last[k+2]=item.z;last[k+3]=item.w
          same=false
        }
        k+=4
      }
    }
    if(!same)upload.call(this,gl,value,textures)
  }
}

// Draw opaque materials that share a program together, so the light fields,
// shadow map and camera stay bound between them. Within a program keep the
// renderer's own order: material, kind of mesh, then front to back.
function order(a,b){
  return a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||
    a.material.programRank-b.material.programRank||a.material.id-b.material.id||
    a.materialVariant-b.materialVariant||a.z-b.z||a.id-b.id
}
Material.prototype.programRank=0

export function submission(renderer,scene){
  const known=new WeakSet()
  let newest,count=0
  renderer.setOpaqueSort(order)
  // Programs arrive with the first frame, a new light or graphics mode, and
  // again after a lost context. Otherwise this costs one comparison a frame.
  return function update(){
    const programs=renderer.info.programs
    if(programs.length===count&&programs.at(-1)===newest)return
    count=programs.length
    newest=programs.at(-1)
    for(const program of programs){
      if(known.has(program))continue
      known.add(program)
      const {map}=program.getUniforms()
      for(const name of shared)if(map[name])remember(map[name])
    }
    scene.traverse(({material})=>{
      for(const m of Array.isArray(material)?material:[material]){
        const program=m&&renderer.properties.get(m).currentProgram
        if(program)m.programRank=program.id
      }
    })
  }
}
