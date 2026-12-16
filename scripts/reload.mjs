// Start a separate development server and edit a disposable snapshot.
// The real checkout and the running visitor's Vite session stay untouched.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdtemp,cp,readFile,writeFile,rm,symlink} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'

const root=await mkdtemp(join(tmpdir(),'pantiles-reload-'))
let server,browser
try{
  for(const file of ['index.html','package.json','vite.config.js','src','data/geo/context.json']){
    await cp(file,join(root,file),{recursive:true})
  }
  // Give this server its own optimizer cache. Vite may restart when the
  // optimizer discovers a new dependency in another server's cache.
  await symlink(resolve('node_modules'),join(root,'node_modules'),'dir')
  await cp('public',join(root,'public'),{recursive:true})
  server=await createServer({root,cacheDir:join(root,'.vite'),server:{host:'127.0.0.1',port:5286,open:false},logLevel:'error'})
  await server.listen()
  browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
  const pg=await browser.newPage({viewport:{width:768,height:466}})
  const errors=[]
  pg.on('pageerror',err=>errors.push(err.message))
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))})
  const wait=()=>pg.waitForFunction(()=>window.pantiles&&!document.getElementById('loading'),null,{timeout:70000})
  await pg.goto(server.resolvedUrls.local[0])
  await wait()
  const sample=async name=>{
    const result=await pg.evaluate(()=>{
      const {route}=pantiles
      const stops=[]
      for(const [x,z,dir] of [[18,-8.5,-1],[65,4.8,1],[-8,19,1]]){
        const p={x,z}
        for(let i=0;i<95;i++)route.move(p,0,dir*.06)
        stops.push([p.x,p.z].map(t=>+t.toFixed(3)))
      }
      const relevant=performance.getEntriesByType('resource').map(e=>e.name.split('/').at(-1))
        .filter(f=>/^(world|ground|navigation|walking)\.js/.test(f))
      return {area:route.area,stops,relevant}
    })
    console.log(name,JSON.stringify(result))
    return {area:result.area,stops:result.stops}
  }
  const base=await sample('Fresh load')
  assert(base.area>4500&&base.area<8500)
  for(const [i,names] of [['ground'],['world'],['grades','ground','streets','world'],['navigation','walking','gait'],['duke','ground']].entries()){
    const next=pg.waitForEvent('framenavigated',{predicate:f=>f===pg.mainFrame(),timeout:24000})
    const marker='\n// Live edit '+i+'\n'
    for(const n of names){
      const file=join(root,'src',n+'.js')
      await writeFile(file,(await readFile(file,'utf8'))+marker)
    }
    await next;await wait()
    assert.deepEqual(await sample(names.join(' + ')),base)
  }
  // Move a real blocker into the path and then remove it. A stale spatial
  // index would also pass the no-op edits above, but fail one of these.
  const file=join(root,'src','world.js'),before=await readFile(file,'utf8')
  async function change(source,label){
    const next=pg.waitForEvent('framenavigated',{predicate:f=>f===pg.mainFrame(),timeout:24000})
    await writeFile(file,source)
    await next;await wait()
    return sample(label)
  }
  const after=await change(before.replace('  polygonBounds()','  polygonBounds()\n  hit(18,-9.18,1.75,.12,0,false)'),'Barrier added')
  assert(after.area<base.area)
  assert.equal(after.stops[0][1],-8.885)
  assert.deepEqual(await change(before,'Barrier removed'),base)
  assert.deepEqual(errors,[])
}finally{
  await browser?.close();await server?.close()
  await rm(root,{recursive:true,force:true})
}
