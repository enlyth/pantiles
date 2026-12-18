// Shift depth quantisation while keeping the eye position, lighting, focal
// length and all scene animations fixed. The surviving colour differences
// identify surfaces competing for the same depth value.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
const server=await createServer({cacheDir:'node_modules/.vite-depth',optimizeDeps:{exclude:['three']},
  server:{host:'127.0.0.1',port:5257,hmr:false,open:false},logLevel:'error'})
const folder=process.env.OUT||'screenshots/depth'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  await server.listen()
  const pg=await browser.newPage({viewport:{width:920,height:560}})
  pg.on('pageerror',e=>console.error(e))
  if(process.env.FALLBACK)await pg.addInitScript(()=>{
    const original=WebGL2RenderingContext.prototype.getExtension
    WebGL2RenderingContext.prototype.getExtension=function(name){
      return name==='EXT_clip_control'?null:original.call(this,name)
    }
  })
  pg.on('console',m=>console.log(m.text().slice(0,350)))
  await pg.route('**/measure.html',r=>r.fulfill({contentType:'text/html',body:'<html><canvas id="scene"></canvas></html>'}))
  await pg.goto(server.resolvedUrls.local[0]+'measure.html')
  const {frames,rows}=await pg.evaluate(scan,{extra:+process.env.EXTRA||0,save:!!process.env.SAVE,mode:process.env.LIGHT||'day',
    poses:JSON.parse(process.env.POSES||'[]')})
  for(const [name,frame] of Object.entries(frames))writeFileSync(folder+'/'+name+'.jpg',Buffer.from(frame.split(',')[1],'base64'))
  writeFileSync(folder+'/scan.json',JSON.stringify(rows))
  console.log('Views',rows.length,'unstable pixels',rows.reduce((n,r)=>n+r.changed,0))
  console.table(rows.slice(0,12).map(({id,changed,peak,pose})=>({id,changed,peak,pose:pose.join(' ')})))
  // A few intersecting edges may switch at a single subpixel. A sash,
  // sign or length of cladding changing together is a visible regression.
  if(rows[0].changed>24)throw Error('Inspect the depth conflicts in view '+rows[0].id)
}finally{await browser.close();await server.close()}

async function scan({extra,save,mode,poses}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {renderer,prepare,draw,camera,scene}=await import('/src/render.js')
  const {ground}=await import('/src/ground.js')
  const {home,places}=await import('/src/walkMap.js')
  const route=await prepare(()=>{},mode)
  const w=innerWidth,h=innerHeight
  const gl=renderer.getContext()
  console.log('Reversed depth capability',renderer.capabilities.reversedDepthBuffer,'samples',gl.getParameter(gl.MAX_SAMPLES))
  const target=new T.WebGLRenderTarget(w,h,{samples:4,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(w,h,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)})
  const scratch=document.createElement('canvas')
  scratch.width=w;scratch.height=h
  const ctx=scratch.getContext('2d')
  const views=[home,...places.map(p=>p.slice(1)),[84,2.49,2.93,.16],[-72,3,-.005,.146],
    [-67,13,.037,.177],[47,.23,3.05,.29],[18,1.34,.13,.273],[1,1,3.04,.214],[-50,.78,.135,.216],
    [37.1,20.56,3.11,.068],[28.1,19.8,-.07,.1],[-58,15,-.083,.164],[62,23.5,2.984,.154],
    [87.1,12.6,-1.77,.157],[106.93,20,.13,.16],[8.7,29,-1.43,.1],[8.96,43.7,1.56,.201],
    [-12.27,70.55,3.2,.22],[12,74.7,2.766,.1],[52.574,23.3,-1.572,.1],[37,5.7,-.45,.22],
    // Mouldings, angled door trim, head of the office lobby and the
    // junction of two bow windows, found by the wider walking survey.
    [28.948,3.222,3.026,-.064],[24.485,76.844,.607,.237],[19.382,.887,4.112,.137],
    [8.855,56.128,2.586,.229],[79.781,4.241,4.819,.044],[81.811,-2.711,4.475,-.03],
    [-.431,70.983,4.99,.397],[21.995,-.309,-1.79,.092],[13.6514,-.052,-2.551,.072],
    [8.411,5.78,-1.712,-.15],[15.082,7.742,-1.09,-.19],[18.8,8.4,.51,-.09],
    [67.482,-10.8,1.54,.062],[68.43,-17.71,4.626,-.079],[66.75,-4.631,1.5,.251],
    // Side wall of the Diamond Setter, striped Pharmacy awning,
    // Potteries returns and the two illuminated wine racks.
    [25.366,14.117,2.191,.099],[93.794,10.333,5.233,-.161],[-81.897,51.897,1.429,-.107],
    [19.28,-17.75,-3.12,.113],[19.32,-16.95,-2.92,-.06],[9.312,-17.48,-.161,-.288],
    [103.19666,12.7064,.25883,-.051],[103.42947,19.52834,.12136,.15],
    [59.306,-12.888,1.454,.093],[59.761,-16.399,-1.985,-.234],
    [47.08809,9.80871,.14459,-.293],[3.408,10.874,1.899,-.164],
    [-73.035,-10.051,1.594,.306],[-73.12,-13.87,-1.544,-.605],[-76.56,-14.866,1.58,-.18],
    [-75.424,-12.607,3.522,-.14],[-80.2,-.883,1.56,.171],[-72.936,-6.304,1.594,.452],
    // Door thresholds, the wall beyond the bar, both landings at the old
    // bank and the two flights in the Sussex Arms.
    [-7.131,65.293,2.636,-.21],[-8.2244,62.323,3.4935,-.342],[-33.458,47.76,3.112,-.58],
    [103.46807,8.01047,-.40564,.183],[107.08955,7.87687,2.57403,.094],
    [104.56975,6.12715,-2.11302,-.28],[105.90582,6.8969,2.97433,.011],
    [-19.41,67.754,1.643,-.254],[-28.58,66.19,1.152,-.078],[-27.4,63.691,-.008,-.55],
    [-25.291,63.748,.08,-.496],[-23.287,63.729,3.142,.522],[-26.163,63.693,3.123,.397],
    [-31.858,65.233,1.408,-.634],[-31.624,64.715,1.763,-.991],
    [-33,67,2.8,.04],[-27.31,68.62,3.177,-.189],[-23.708,68.795,1.426,-.042],[80.27,1.62,.14,.166],
    // The sloping dark bargeboards of the Duke as seen from below, and
    // the return wall and drinks list beside the Mad Dog entrance.
    [47.226,.253,-1.624,.887],[45.15,1.917,-1.011,1.056],[54.991,-.199,-2.575,.558],
    [38.05,.383,-.461,.57],[39.85,10.238,-.086,.992],[27.322,-.511,-.251,.339],
    [3.26,17.2,.831,-.267],[2.643,16.438,.148,-.275],[1.63,17.67,.809,.393]]
  // Nearly black slate and timber can alternate along the Duke's
  // entire verge without crossing the normal colour threshold.
  const gable=[47,.451,-1.5708,.913]
  views.push(gable,...poses)
  let seed=665
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<extra;){
    const x=rand()*195-85,z=rand()*93-14
    if(!route.inside(x,z)||route.clearance(x,z)<.252)continue
    views.push([x,z,rand()*6.283,rand()*.64-.17].map(n=>+n.toFixed(3)));i++
  }
  const pixels=new Uint8Array(w*h*4),low=new Uint8Array(pixels.length),high=new Uint8Array(pixels.length)
  const frames={},rows=[]
  const near=camera.near,far=camera.far
  for(const [id,pose] of views.entries()){
    const [x,z,yaw,pitch]=pose
    camera.position.set(x,ground(x,z)+1.63,z)
    camera.rotation.set(pitch,yaw-Math.PI/2,0,'YXZ')
    camera.near=near;camera.far=far;camera.updateProjectionMatrix()
    draw()
    if(save){ctx.drawImage(renderer.domElement,0,0)}
    low.fill(255);high.fill(0)
    for(const factor of [1,1.00791,1.07167,1.14253,1.25491]){
      camera.near=near*factor
      camera.far=far*factor
      camera.updateProjectionMatrix()
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
      for(let i=0;i<pixels.length;i++){
        low[i]=Math.min(low[i],pixels[i])
        high[i]=Math.max(high[i],pixels[i])
      }
    }
    const threshold=pose===gable?6:33
    let changed=0,peak=0
    const sites=[]
    for(let i=0;i<pixels.length;i+=4){
      const diff=Math.max(high[i]-low[i],high[i+1]-low[i+1],high[i+2]-low[i+2])
      peak=Math.max(peak,diff)
      if(diff<threshold)continue
      changed++
      const u=i/4%w,v=h-1-Math.floor(i/4/w)
      if(sites.length<1024)sites.push([u,v,diff])
      if(save){ctx.fillStyle='#ff00ff';ctx.fillRect(u-1,v-1,3,3)}
    }
    if(save&&changed)frames[id]=scratch.toDataURL('image/jpeg',.92)
    rows.push({id,pose,peak,changed,sites})
  }
  rows.sort((a,b)=>b.changed-a.changed)
  return {frames,rows}
}
