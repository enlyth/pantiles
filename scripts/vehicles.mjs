// Offline import of the four pinned Mint meshes. Run with a directory of
// original GLBs (see data/geo/vehicles.md). No model requests at runtime.
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {packMesh} from './mint.mjs'
import sharp from 'sharp'
import {finish} from './vehicleFinish.mjs'

const sources={
  'burgundy-hatchback-car':'3368f130b8679a690974ca0909cf9b7968b694672cc8a94dda91bea64b21def9',
  'blue-hatchback-car':'c6101adf77792ef7932049ec9828a8a87348ee7f0d35e382fc43cfb3361f6c35',
  'white-crossover-suv':'3deed1ea002d56bf6891f7f147438c78492152793860b87deeb8c50a317fc4e6',
  'white-delivery-van':'c3ee05226957ba82ae948b67933f40a586e00145b873397116b0ccf344b3828e'
}
const folder='public/vehicles'
mkdirSync(folder,{recursive:true})
for(const [name,hash] of Object.entries(sources)){
  const out=join(folder,name)
  const {doc,view,pos,uv,indices}=packMesh(join(process.argv[2],name+'.glb'),hash,out)
  const painted=await finish(name,view(4),view(5),pos,uv,indices)
  for(const {name:kind,bufferView} of doc.images){
    const diffuse=kind==='diffuse'
    let img=(painted[kind]??sharp(view(bufferView))).resize({width:diffuse?2048:768,withoutEnlargement:true})
    if(diffuse)img=img.sharpen({sigma:1.15,m1:1.15,m2:1.6})
    await img.webp({quality:diffuse?94:89}).toFile(out+'-'+kind+'.webp')
  }
  console.log(name,pos.length/3,'vertices',indices.length/3,'triangles')
}
