// Cross-check the loose pavement furniture against the other pavement
// objects, steps, railings and solid shop volumes. Instrument in memory so
// the shipping build keeps its small collision API.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'

const server=await createServer({cacheDir:'node_modules/.vite-props',optimizeDeps:{exclude:['three']},
  server:{host:'127.0.0.1',port:5247,hmr:false,open:false},logLevel:'error',
  plugins:[{name:'street-survey',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/ground.js'))return code+'\nexport {planes,bounds}'
    if(id.endsWith('/src/world.js'))return code.replace('if(r)disc(x,z,r)','o.userData.footprint=r||-1;if(r)disc(x,z,r)')
  }}]})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const page=await browser.newPage()
  await page.route('**/props.html',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}))
  await page.goto(server.resolvedUrls.local[0]+'props.html')
  const {props,issues}=await page.evaluate(inspect)
  mkdirSync('screenshots',{recursive:true})
  writeFileSync('screenshots/props.json',JSON.stringify({props,issues},null,2))
  console.log(props.length,'pieces of street furniture,',issues.length,'possible overlaps')
  console.table(issues.slice(0,25))
  if(process.argv.includes('--strict')&&issues.length)process.exitCode=1
}finally{await browser.close();await server.close()}

async function inspect(){
  const {world}=await import('/src/world.js')
  const {planes,bounds,ground}=await import('/src/ground.js')
  const T=await import('/node_modules/three/build/three.module.js')
  const root=world()
  root.updateMatrixWorld(true)
  const all=[...bounds,...planes],props=[],issues=[]
  const {abs,min,max,hypot}=Math
  // Signed gap between the same rectangles and discs used by the walker.
  const radius=(a,x,z)=>a.r??a.w*abs(a.c*x-a.s*z)+a.d*abs(a.s*x+a.c*z)
  function gap(a,b){
    if(a.r!=null&&b.r==null)return gap(b,a)
    const dx=b.x-a.x,dz=b.z-a.z
    if(a.r!=null)return hypot(dx,dz)-a.r-b.r
    if(b.r!=null){
      const u=abs(dx*a.c-dz*a.s)-a.w,v=abs(dx*a.s+dz*a.c)-a.d
      return hypot(max(0,u),max(0,v))+min(0,max(u,v))-b.r
    }
    const d=(x,z)=>abs(dx*x+dz*z)-radius(a,x,z)-radius(b,x,z)
    return max(d(a.c,-a.s),d(a.s,a.c),d(b.c,-b.s),d(b.s,b.c))
  }
  const round=n=>+n.toFixed(3)
  // The picnic table shares the planter seat. Check the actual timbers,
  // including the ends of the cross rails below the table.
  const table=root.getObjectByName('Sussex Arms planter table')
  const bench=root.getObjectByName('Sussex Arms planter bench')
  const tableEdge=new T.Box3().setFromObject(table,true).max.x
  const seatEdge=new T.Box3().setFromObject(bench,true).min.x
  if(tableEdge>=seatEdge)issues.push({one:table.name,two:bench.name,overlap:round(tableEdge-seatEdge)})
  // The reversible La Casa menu is nested under the Grey Lady frontage.
  // Its collision disc includes the sweep of the feet as the board turns.
  const menu=root.getObjectByName('Linden Park Road at the Grey Lady').getObjectByName('Chalkboard')
  menu.userData.footprint=.405
  for(const o of [...root.children,menu]){
    const r=o.userData.footprint
    if(!r)continue
    const {x,z,y}=o.position
    const shape=all.find(a=>x===a.x&&z===a.z&&(r<0?a.w===.93:a.r===r))
    if(!shape)throw Error('Missing footprint for '+o.name)
    shape.label=o.name
    let up=0,down=0
    const p=new T.Vector3(),q=new T.Vector3(),instance=new T.Matrix4()
    const supports=o.userData.cafe?o.children:[o]
    for(const support of supports){
      const inv=new T.Matrix4().copy(support.matrixWorld).invert()
      support.traverse(m=>{
        if(!m.isMesh)return
        const v=m.geometry.attributes.position
        // A planter's leaves and branches are instanced in the crown.
        // Their shared source geometry is centred on the origin.
        for(let j=0;j<(m.isInstancedMesh?m.count:1);j++){
          if(m.isInstancedMesh)m.getMatrixAt(j,instance)
          const matrix=m.isInstancedMesh?instance.premultiply(m.matrixWorld):m.matrixWorld
          for(let i=0;i<v.count;i++){
            p.fromBufferAttribute(v,i).applyMatrix4(matrix)
            if(q.copy(p).applyMatrix4(inv).y>(support.userData.feet?.[2]??0)+.008)continue
            const distance=p.y-ground(p.x,p.z)
            up=max(up,distance);down=min(down,distance)
          }
        }
      })
    }
    if(o.userData.parasol){
      const canopy=new T.Vector3(0,2.28,0).applyMatrix4(o.children[0].matrixWorld)
      shape.canopy={x:canopy.x,z:canopy.z,r:1.397}
    }
    props.push({name:o.name,x,z,y:round(y),up:round(up),down:round(down),shape})
    if(up>.02||down<-.03)issues.push({one:o.name+' ('+x+', '+round(z)+')',two:'pavement',overlap:round(max(up,-down))})
  }
  const fmt=a=>(a.label||(a.r?'disc':'wall'))+' ('+round(a.x)+', '+round(a.z)+')'
  const seen=new Set()
  for(const {shape:a} of props){
    seen.add(a)
    for(const b of all){
      if(seen.has(b))continue
      const d=gap(a,b)
      if(d<-.016)issues.push({one:fmt(a),two:fmt(b),overlap:round(-d)})
    }
  }
  for(const {shape:a} of props){
    if(!a.canopy)continue
    for(const b of all){
      if(a===b||b.label&&!b.canopy&&b.label!=='Cast iron lantern')continue
      if(b.canopy&&a.x>b.x)continue
      const d=gap(a.canopy,b.canopy||b)
      if(d<-.025)issues.push({one:'Parasol ('+round(a.x)+', '+round(a.z)+')',two:fmt(b),overlap:round(-d)})
    }
  }
  // The brick return inside Mad Dog used to cut through the outside
  // drinks board. Cast perpendicular to the chamfer from the terrace,
  // stopping at the printed face 41 mm proud of the wall.
  const cellar=root.getObjectByName('Mad Dog Brewery — cellar, taproom and snug')
  if(!cellar)throw Error('Missing Mad Dog cellar')
  const c=Math.SQRT1_2,ray=new T.Raycaster(undefined,new T.Vector3(c,0,-c),0,.21-.041)
  let through=0
  for(let u=1.71;u<2.43;u+=.02){
    ray.ray.origin.set(2.716+c*(u-.21),.752,14.735+c*(u+.21))
    const [hit]=ray.intersectObject(cellar)
    if(hit)through=max(through,ray.far-hit.distance)
  }
  if(through>.001)issues.push({one:'Mad Dog drinks board',two:'cellar wall',overlap:round(through)})
  issues.sort((a,b)=>b.overlap-a.overlap)
  return {props,issues}
}
