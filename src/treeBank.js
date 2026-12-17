import * as T from 'three'

// Little-endian Uint16 stream. Local millimetres preserve the trunk flares
// at ground level. Index and attribute arrays share the decompressed block.
export async function loadTreeBank(name,materials){
  const trees=new Map()
  try{
    const response=await fetch(T.DefaultLoadingManager.resolveURL('./trees/'+name+'.bin'))
    if(!response.ok)throw Error('Missing tree bank')
    const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    let offset=0
    function take(Type,n){
      const a=new Type(bytes,offset,n)
      offset+=a.byteLength
      return a
    }
    const word=()=>take(Uint16Array,1)[0]
    if(word()!==1)throw Error('Unknown tree format')
    const count=word()
    for(let i=0;i<count;i++){
      const id=word(),root=new T.Group(),n=word()
      for(let j=0;j<n;j++){
        const kind=word(),vertices=word(),indices=word()
        const geometry=new T.BufferGeometry()
        const xyz=take(Int16Array,vertices*3)
        const pos=Float32Array.from(xyz,x=>x/1000)
        geometry.setAttribute('position',new T.BufferAttribute(pos,3))
        const uv=kind===2?new T.BufferAttribute(take(Uint16Array,vertices*2),2,true):
          new T.Float16BufferAttribute(take(Uint16Array,vertices*2),2)
        geometry.setAttribute('uv',uv)
        geometry.setAttribute('normal',new T.BufferAttribute(take(Int8Array,vertices*3),3,true))
        geometry.setAttribute('color',new T.BufferAttribute(take(Uint8Array,vertices*3),3,true))
        geometry.setIndex(new T.BufferAttribute(take(Uint16Array,indices),1))
        const mesh=new T.Mesh(geometry,materials[kind])
        mesh.castShadow=mesh.receiveShadow=true
        root.add(mesh)
      }
      trees.set(id,root)
    }
    if(offset!==bytes.byteLength)throw Error('Unexpected tree data')
  }catch(error){
    console.warn('Regenerating '+name+' trees locally',error)
    trees.clear()
  }
  return trees
}
