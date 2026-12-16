// Given a depth scan, locate the original unbatched meshes and local
// transforms at the suspect pixels, including the subpixel sample pattern.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createServer} from 'vite'

const folder=process.env.OUT||'screenshots/depth'
const ids=process.argv.slice(2).map(Number)
const all=JSON.parse(readFileSync(folder+'/scan.json'))
const suspect=ids.length?all.filter(r=>ids.includes(r.id)):all.slice(0,10)
const server=await createServer({cacheDir:'node_modules/.vite-seams',optimizeDeps:{exclude:['three']},
  server:{host:'127.0.0.1',port:5248,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const page=await browser.newPage()
  await page.route('**/trace.html',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}))
  await page.goto(server.resolvedUrls.local[0]+'trace.html')
  const results=await page.evaluate(trace,{rows:suspect,detail:!!process.env.DETAIL})
  for(const [id,...rows] of results)console.log(id,rows.sort((a,b)=>b[0]-a[0]).slice(0,4))
}finally{await browser.close();await server.close()}

async function trace({rows,detail}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {world}=await import('/src/world.js')
  const {ground}=await import('/src/ground.js')
  const root=world(),camera=new T.PerspectiveCamera(64,920/560,.113,310)
  root.updateMatrixWorld(true)
  const list=[]
  root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.alphaTest>0)return
    o.material.side=T.DoubleSide
    o.geometry.computeBoundingBox()
    list.push([o,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)])
  })
  const ray=new T.Raycaster()
  const round=n=>+n.toFixed(4)
  const xyz=p=>p.toArray().map(round).join(',')
  function describe({object:o,point,face}){
    const up=[]
    for(let p=o.parent;p;p=p.parent)if(p.name)up.unshift(p.name)
    return [up.join('/'),o.name,o.material.map?.name||'#'+o.material.color?.getHexString(),xyz(o.position),xyz(o.scale),
      detail&&('local '+xyz(o.worldToLocal(point.clone()))+' normal '+xyz(face.normal)+
        ' tri '+xyz(new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,face.a)))
    ].filter(Boolean).join(' ')
  }
  return rows.map(({pose:[x,z,yaw,pitch],sites,id})=>{
    camera.position.set(x,ground(x,z)+1.63,z)
    camera.rotation.set(pitch,yaw-Math.PI/2,0,'YXZ')
    camera.updateMatrixWorld()
    const hit=new Map()
    for(const [u,v] of sites.slice(0,28)){
      for(const [i,j] of [[.5,.5],[.375,.125],[.875,.375],[.125,.625],[.625,.875]]){
        ray.setFromCamera({x:(u+i)/460-1,y:1-(v+j)/280},camera)
        const objects=[]
        for(const [o,box] of list)if(ray.ray.intersectsBox(box))objects.push(o)
        const hits=ray.intersectObjects(objects,false)
        if(hits.length<2)continue
        const p=hits[0],q=hits.find(a=>a.object!==p.object)
        if(!q||q.distance-p.distance>.003)continue
        const key=p.object.material.id+':'+q.object.material.id
        if(hit.has(key)){hit.get(key)[0]++;continue}
        hit.set(key,[1,xyz(p.point),describe(p),describe(q)])
      }
    }
    return [id,...hit.values()]
  })
}
