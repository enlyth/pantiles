import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const windTime={value:0}

// A broad gust travels along and slightly across the walks. Give the
// same patches of air to the canopy, hinged signs and detached leaves.
export const breeze=`
  uniform float windTime;
  float pressure(vec2 p){
    float a=.5+.5*sin(dot(p,vec2(.17,.065))-.67*windTime);
    return a*a*(.73+.27*sin(.41*windTime-.123*p.x+.21*p.y));
  }
`
export function pressure(x,z,t){
  const a=.5+.5*Math.sin(.17*x+.065*z-.67*t)
  return a*a*(.73+.27*Math.sin(.41*t-.123*x+.21*z))
}

const finishes=new WeakMap()
function swinging(material){
  if(finishes.has(material))return finishes.get(material)
  const m=material.clone()
  m.userData.wind=true
  m.onBeforeCompile=shader=>{
    shader.uniforms.windTime=windTime
    shader.vertexShader=breeze+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        vec2 pin=modelMatrix[3].xz;
        float gust=pressure(pin);
        float force=dot(modelMatrix[0].xz,vec2(.94,.34));
        float phase=windTime*4.26-.97*pin.x+.39*pin.y;
        float angle=force*(.035*gust+(.009+.021*gust)*sin(phase)+.006*sin(phase*.69));
        mat2 swing=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
        objectNormal.xy=swing*objectNormal.xy;
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.xy=swing*transformed.xy;
      `)
  }
  finishes.set(material,m)
  return m
}

// Fold both printed faces, rails and hangers into one mesh per finish.
// Local Z lies along the support bar. Its bracket stays in the static batch.
export function suspend(parent,panel,height,yaw=0){
  panel.updateMatrixWorld(true)
  const parts=new Map()
  panel.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld).translate(0,-height,0).rotateY(-yaw)
    if(!parts.has(o.material))parts.set(o.material,[])
    parts.get(o.material).push(g)
  })
  for(const [material,list] of parts){
    const mesh=new T.Mesh(mergeGeometries(list),swinging(material))
    mesh.position.y=height
    mesh.rotation.y=yaw
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
  }
}
