// Verify a quiet view stops redrawing, animated props remain live, and
// keyboard input wakes the camera without needing to click the canvas.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {preview} from 'vite'

const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:5283}})
const browser=await chromium.launch({channel:'chromium'})
try{
  const pg=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference'})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(process.env.URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:150000})
  const frame=()=>pg.evaluate(()=>pantiles.renderer.info.render.frame)
  await pg.evaluate(()=>pantiles.view(68.95,2.87,2.83,.145))
  // A stationary walker used to see the flock at ~15 Hz. Compare against
  // actual animation callbacks so this also works on slow software GPUs.
  const updates=await pg.evaluate(async()=>{
    const frames=new Set()
    for(let i=0;i<24;i++){
      await new Promise(requestAnimationFrame)
      frames.add(pantiles.renderer.info.render.frame)
    }
    return frames.size
  })
  console.log('Opening flock',updates,'distinct frames over 24 animation callbacks')
  assert(updates>=23,'Nearby birds should follow the display clock')
  const town=await pg.evaluate(async()=>{
    const {renderer,view}=pantiles,render=renderer.render
    let root
    renderer.render=function(scene,...args){
      root??=scene.getObjectByName('Customers and pedestrians')
      return render.call(this,scene,...args)
    }
    view(21.26,-13.92,-Math.PI/2,-.22)
    try{
      await new Promise(requestAnimationFrame)
      const guests=root.getObjectByName('Hattons window table')
      const head=guests.getObjectByName('Bip01_Head')
      const walkers=root.children.filter(o=>o.name.startsWith('Promenade '))
      const start=walkers.map(o=>o.position.clone()),q=head.quaternion.clone()
      for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
      const moving=walkers.some((o,i)=>o.position.distanceTo(start[i])>.005)
      const chatting=guests.visible&&q.angleTo(head.quaternion)>.00001
      // A terrace occluder used to cross the upstairs room. Check each
      // pair from the far side, without forcing a draw or disabling culling.
      for(const [table,x,z,a] of [
        ['banquette',-74.45318,-13.83892,-1.93654],
        ['stage table',-75.32173,-8.83589,1.8508]
      ]){
        view(x,z,a,-.09)
        await new Promise(requestAnimationFrame)
        if(!root.getObjectByName('The Grey Lady '+table).visible)throw Error('Hidden guests at '+table)
      }
      return [walkers.length,moving,chatting]
    }finally{renderer.render=render}
  })
  assert.deepEqual(town,[6,true,true],'Walkers continue their routes while customers chat at Hattons')
  await pg.keyboard.press('h')
  await pg.uncheck('#people')
  await pg.click('#close')
  const performanceView=[-32.52,0,-Math.PI/2,-.016]
  const band=await pg.evaluate(async pose=>{
    const {renderer,view}=pantiles
    const render=renderer.render
    let stage,residents
    renderer.render=function(scene,...args){
      stage??=scene.getObjectByName('Bandstand quartet')
      residents??=scene.getObjectByName('Customers and pedestrians')
      return render.call(this,scene,...args)
    }
    view(...pose)
    const frames=new Set(),playing=new Set(),start=performance.now()
    try{
      // A held chord can keep the pianist's wrist fixed for 1.14 beats.
      // Sample cadence for 24 callbacks, allowing a full two beats for
      // all four hands to move even on a high-refresh display.
      for(let i=0;i<24||playing.size<4&&performance.now()-start<1450;i++){
        await new Promise(requestAnimationFrame)
        if(i<24)frames.add(renderer.info.render.frame)
        if(!stage?.visible)continue
        for(const station of stage.children){
          const hand=station.getObjectByName('Bip01_R_Hand')
          if(!hand)continue
          const p=hand.matrixWorld.elements
          if(!i)continue
          const first=station.userData.initialHand??=p.slice(12,15)
          if(first.some((x,j)=>Math.abs(x-p[12+j])>.0001))playing.add(station.name)
        }
      }
    }finally{renderer.render=render}
    return [frames.size,playing.size,[...playing],residents.visible]
  },performanceView)
  console.log('Bandstand',band[0],'frames,',band[1],'moving players',band[2])
  assert(band[0]>=23&&band[1]===4,'The quartet should animate at display cadence')
  assert.equal(band[3],false,'Customers and pedestrians can be hidden independently of the band')
  await pg.keyboard.press('h')
  await pg.check('#people')
  await pg.click('#close')
  for(const [label,pose,animated] of [
    ['Upper Walk trees',[68.95,2.87,2.83,.145],true],
    ['The Grey Lady audience',[-75.4244,-12.6065,1.76,-.086],true],
    ['Hearth and mirror',[-20.55,67.93,2.85,-.085],true],
    ['Sussex WC',[-23.535,63.727,3.14,.326],false],
    ['Framptons landing',[104.56975,6.12715,-2.11302,-.28],false]
  ]){
    await pg.evaluate(p=>pantiles.view(...p),pose)
    await pg.waitForTimeout(1650)
    const first=await frame()
    await pg.waitForTimeout(740)
    const draws=await frame()-first
    console.log(label,draws,'render passes')
    if(animated)assert(draws>=8,label+' should animate')
    else assert.equal(draws,0,label+' should be still')
    const heading=await pg.evaluate(()=>pantiles.camera.rotation.y)
    await pg.keyboard.down('ArrowRight')
    await pg.waitForFunction(a=>Math.abs(pantiles.camera.rotation.y-a)>.05,heading,{timeout:4000})
    await pg.keyboard.up('ArrowRight')
    assert(await frame()>first+draws)
  }
  await pg.keyboard.press('h')
  await pg.check('#reduce')
  await pg.click('#close')
  await pg.evaluate(()=>pantiles.view(68.95,2.87,2.83,.145))
  await pg.waitForTimeout(700)
  const still=await frame()
  await pg.waitForTimeout(740)
  assert.equal(await frame(),still,'Reduce motion should park the opening flock and trees')
  await pg.evaluate(p=>pantiles.view(...p),performanceView)
  await pg.waitForTimeout(700)
  const paused=await frame()
  await pg.waitForTimeout(740)
  assert.equal(await frame(),paused,'Reduce motion should park the bandstand')
  assert.deepEqual(errors,[])
}finally{await browser.close();server?.httpServer.close()}
