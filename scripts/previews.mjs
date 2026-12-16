// Generate venue thumbnails from the actual player's viewpoint, with the
// same shaders and fixed daytime exposure as the default browser build.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {preview} from 'vite'
import {strict as assert} from 'node:assert'
const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:4205}})
const url=process.env.URL||server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chromium'})
try{
  mkdirSync('public/guide',{recursive:true})
  const pg=await browser.newPage({viewport:{width:1098,height:600}})
  const errors=[]
  pg.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,800))})
  pg.on('pageerror',err=>errors.push(err.message))
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:120000})
  const shots=await pg.evaluate(()=>{
    const {renderer,view,draw,places}=window.pantiles
    renderer.setAnimationLoop(null)
    const canvas=document.createElement('canvas'),result=[]
    canvas.width=366;canvas.height=200
    const ctx=canvas.getContext('2d',{alpha:false})
    ctx.imageSmoothingQuality='high'
    document.querySelectorAll('#places button').forEach((button,i)=>{
      if(!button.dataset.preview)return
      view(...places[i].slice(1))
      draw()
      ctx.drawImage(renderer.domElement,0,0,366,200)
      result.push([button.dataset.preview,canvas.toDataURL('image/webp',.872).split(',')[1]])
    })
    return result
  })
  assert.equal(new Set(shots.map(s=>s[0])).size,shots.length)
  assert(shots.length>=9)
  assert.deepEqual(errors,[])
  for(const [name,bytes] of shots){
    const data=Buffer.from(bytes,'base64')
    assert(data.byteLength>2200,name+' preview appears blank')
    writeFileSync('public/guide/'+name+'.webp',data)
    console.log(name,data.length)
  }
}finally{await browser.close();await server?.close()}
