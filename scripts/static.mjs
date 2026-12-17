// Run node scripts/static.mjs after changing the tree survey or outer terraces.
// Reuse its actual materials and geometry in a private Vite session.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {writeFileSync,readFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'

const check=process.argv.includes('--check')
const server=await createServer({server:{host:'127.0.0.1',port:5243,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const page=await browser.newPage()
  await page.route('**/capture.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  for(const name of ['skyline','avenue','terraces']){
    await page.route('**/'+name+'.raw',r=>{
      const file='public/'+(name==='terraces'?'architecture':'trees')+'/'+name+'.bin'
      const raw=r.request().postDataBuffer()
      if(check){
        if(!gunzipSync(readFileSync(file)).equals(raw)){
          console.error(file,'needs rebuilding')
          process.exitCode=1
        }else console.log(file,'matches source geometry')
      }else{
        const data=gzipSync(raw,{level:9})
        writeFileSync(file,data)
        console.log(name,data.length,'bytes')
      }
      return r.fulfill({body:'ok'})
    })
  }
  await page.goto(server.resolvedUrls.local[0]+'capture.html')
  await page.evaluate(async()=>{
    const {grow,streetTrees}=await import('/src/trees.js')
    const T=await import('/node_modules/three/build/three.module.js')
    function pack(name,ids){
      const parts=[]
      function words(...values){
        if(values.some(x=>x<0||x>65535))throw Error('Tree buffer too large')
        parts.push(new Uint16Array(values))
      }
      words(1,ids.length)
      for(const id of ids){
        const g=grow(id,true,name==='avenue'?id:null)
        // Ignore the pollard's individual hanging blades at this detail.
        const meshes=g.children.filter(o=>!o.isInstancedMesh)
        words(id,meshes.length)
        for(const {geometry,material} of meshes){
          const {position,uv,normal,color}=geometry.attributes
          const kind=material.userData.wind?2:material.map.name.includes('bark_brown')?1:0
          words(kind,position.count,geometry.index.count)
          parts.push(Int16Array.from(position.array,v=>Math.round(v*1000)))
          if(kind===2)parts.push(uv.array,normal.array,color.array)
          else parts.push(Uint16Array.from(uv.array,v=>T.DataUtils.toHalfFloat(v)),
            Int8Array.from(normal.array,v=>Math.round(v*127)),
            Uint8Array.from(color.array,v=>Math.min(255,Math.round(v*255))))
          parts.push(geometry.index.array)
        }
      }
      return fetch('/'+name+'.raw',{method:'POST',body:new Blob(parts)})
    }
    await pack('skyline',Array.from({length:12},(_,i)=>150+i))
    await pack('avenue',streetTrees.map(row=>row[0]))

    const {context}=await import('/src/context.js')
    const {batch}=await import('/src/batch.js')
    const town=batch(context({details:false}))
    const buffers=[],materials=[],ids=new Map()
    let offset=0
    function packAttribute(attr){
      const {array,itemSize}=attr,type=array.constructor.name
      if(attr.normalized||!['Float32Array','Uint16Array','Uint32Array'].includes(type))
        throw Error('Unexpected terrace attribute '+type)
      const meta=[offset,array.length,itemSize,type]
      const padding=(-array.byteLength)&3
      buffers.push(array,new Uint8Array(padding))
      offset+=array.byteLength+padding
      return meta
    }
    const parts=town.children.map(o=>{
      const {geometry:g,material:m,userData:{detail,sections}}=o
      if(!m.isMeshStandardMaterial||!m.color.equals(new T.Color(0xffffff))||m.transparent||
        m.metalness||m.normalMap||m.map&&!m.map.name||detail===undefined)throw Error('Unsupported terrace material')
      if(!ids.has(m)){
        ids.set(m,materials.length)
        materials.push({map:m.map?.name,roughness:m.roughness,vertexColors:m.vertexColors})
      }
      const attributes={}
      for(const [name,attr] of Object.entries(g.attributes))attributes[name]=packAttribute(attr)
      return {material:ids.get(m),attributes,index:packAttribute(g.index),detail,
        matrices:o.isInstancedMesh?packAttribute(o.instanceMatrix):undefined,
        colors:o.isInstancedMesh?packAttribute(o.instanceColor):undefined,
        sections:sections?.map(({count,box})=>[count,box.min.toArray(),box.max.toArray()])}
    })
    const header=new TextEncoder().encode(JSON.stringify({version:1,materials,parts}))
    const body=new Blob([new Uint32Array([header.length]),header,new Uint8Array((-header.length)&3),...buffers])
    await fetch('/terraces.raw',{method:'POST',body})
  })
}finally{await browser.close();await server.close()}
