// Check the geometry drawn after the animated frame is handed back to
// the resting batches. Neighbouring tables share the same canvas finish.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-parasols',
  server:{host:'127.0.0.1',port:5327,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const page=await browser.newPage()
  await page.route('**/test.html',r=>r.fulfill({contentType:'text/html',
    body:'<canvas id="scene"></canvas><button id="action"><i></i><span></span></button>'}))
  await page.goto(server.resolvedUrls.local[0]+'test.html')
  const widths=await page.evaluate(async()=>{
    const {parasol}=await import('/src/furniture.js')
    const {mountActions,interactions}=await import('/src/actions.js')
    const T=await import('/node_modules/three/build/three.module.js')
    const world=new T.Group(),scene=new T.Scene(),camera=new T.PerspectiveCamera()
    for(const x of [0,5]){
      const table=new T.Group()
      table.position.x=x
      parasol(table,0xf2ead6,true)
      world.add(table)
    }
    world.updateMatrixWorld(true)
    const show=mountActions(world,scene)(()=>null)
    const idle=()=>{},prefs={reduce:false}
    const actions=interactions(camera,prefs,{}, {interact:idle,refresh:idle},{cancel:idle})
    function resting(){
      show()
      const widths=[]
      for(const o of scene.children){
        if(!o.visible||!o.isInstancedMesh||!o.material.map)continue
        o.geometry.computeBoundingBox()
        const box=o.geometry.boundingBox
        for(let i=0;i<o.count;i++){
          const x=o.instanceMatrix.array[i*16+12]
          widths[x/5]=+(box.max.x-box.min.x).toFixed(3)
        }
      }
      return widths
    }
    function toggle(x){
      camera.position.set(x,1.84,2)
      camera.updateMatrixWorld()
      actions.tick(0)
      if(!actions.use(innerWidth/2,innerHeight/2))throw Error('Missed canopy')
      for(let i=0;i<15;i++){
        actions.tick(.1)
        show()
      }
      return resting()
    }
    const result=[resting(),toggle(5),toggle(0),toggle(5),toggle(0)]
    prefs.reduce=true
    result.push(toggle(0),toggle(0))
    return result
  })
  const open=2.83,closed=widths[1][1]
  assert(closed>.25&&closed<.5,'Folded canopy width '+closed)
  assert.deepEqual(widths,[[open,open],[open,closed],[closed,closed],[closed,open],
    [open,open],[closed,open],[open,open]])
  console.log('Parasol widths in metres',widths)
}finally{await browser.close();await server.close()}
