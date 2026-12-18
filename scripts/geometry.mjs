// Report visible geometry at eye level, independently of GPU timings.
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({cacheDir:'node_modules/.vite-geom',optimizeDeps:{exclude:['three']},
  server:{host:'127.0.0.1',port:5239,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const pg=await browser.newPage()
  await pg.route('**/measure.html',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}))
  await pg.goto(server.resolvedUrls.local[0]+'measure.html')
  const output=await pg.evaluate(async()=>{
    const {world}=await import('/src/world.js')
    const {ground}=await import('/src/ground.js')
    const {batch}=await import('/src/batch.js')
    const {visibility}=await import('/src/visibility.js')
    const T=await import('/node_modules/three/build/three.module.js')
    const mesh=batch(world()),filter=visibility(mesh,{multi:true}),camera=new T.PerspectiveCamera(64,1.6,.113,310)
    const results=[]
    for(const [name,x,z,yaw,pitch] of [
      ['street',68.95,2.87,2.83,.145],['arcade',18,-8.5,-.19,.06],['limes',-26.43,.1,4.02,.15],
      ['passage',7.42,26,-1.52,.03],['cameras',68.2,-15.1,-1.63,-.13],['pub',-20.55,67.93,2.85,-.085],
      ['mews',4.7,68,-3.05,.06],['cookware',8.44,4.98,-1.707,-.069],['deli',23.2,-15.46,1.705,-.1],
      ['lounge',-75.4244,-12.6065,1.76,-.086],['lounge stair',-73.035,-10.051,1.594,.306],
      ['WC landing',-23.535,63.727,3.14,.326],['Odey',2.27975,-13.47324,-.615,-.126],
      ['upper flight',104.56975,6.12715,-2.11302,-.28],
      ['bank',103.19666,12.7064,.25883,-.051],['bank entry',109.309,17.91,1.87772,-.071],
      ['charlotte',58.644,-10.321,2.161,-.13],['indigo',59.761,-16.399,-1.985,-.234],
      ['duke',45.3992,13.55754,.9906,-.123],['oyster',33.99642,10.46836,5.44818,-.177],
      ['cellar',4.78,14.8,.375,-.12],['wine',19.29304,-18.77054,-2.5181,-.074],['ragged',9.07045,-16.39444,.4769,-.073]
    ]){
      const groups={},items=[]
      camera.position.set(x,ground(x,z)+1.63,z)
      camera.rotation.set(pitch,yaw-1.47,0,'YXZ')
      filter(camera,true)
      const add=(label,n)=>{
        const g=groups[label]??={calls:0,tris:0}
        g.calls++
        g.tris+=n
      }
      for(const o of mesh.children)if(o.visible){
        const g=o.geometry,m=o.material
        const n=o.isBatchedMesh?o.userData.indices/3:(o.count??1)*Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
        const box=(o.isInstancedMesh||o.isBatchedMesh?o:g).boundingBox.clone().applyMatrix4(o.matrixWorld)
        const p=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
        const type=m.userData.shopRoom?'display':m.isMeshLambertMaterial?'tree':m.transparent?'transparent':
          m.map?.name?.split('/').pop()||(m.map?'graphic':o.isInstancedMesh?'instances':'solid')
        add(type,n);add('TOTAL',n)
        items.push({type,n,x:Math.round(p.x),z:Math.round(p.z),span:Math.round(size.length())})
      }
      results.push({name,groups,largest:items.sort((a,b)=>b.n-a.n).slice(0,20)})
    }
    return results
  })
  if(process.env.JSON)console.log(JSON.stringify(output))
  else for(const {name,groups,largest} of output){
    console.log(name)
    console.table(Object.fromEntries(Object.entries(groups).sort((a,b)=>b[1].tris-a[1].tris).slice(0,7)))
    if(process.env.LIST)console.table(largest)
  }
}finally{await browser.close();await server.close()}
