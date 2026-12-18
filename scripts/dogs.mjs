// Rebuild from a directory containing the original Mint GLBs listed in public/CREDITS.txt.
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {packMesh,projectTexture} from './mint.mjs'

const sources={
  'beagle-dog':'eef311094e3db110c6f2dfae757e042ab1e96f3c138b716019f0d7f074f2387e',
  'labrador-retriever-dog':'667c9959e40bac089bdb3c1f38a5ff01aaf2b9896a0e9f26c9813031e98be3d1'
}
// Short hair follows the back and falls vertically along the legs. Work
// in body space so the grain meets across the coat's UV seams.
function grain(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  function noise(a,b){
    const seed=Math.imul(a,971311)+Math.imul(b,7271)
    return Math.imul(seed^(seed>>>11),1597334677)/2147483648
  }
  return (1-v)*((1-u)*noise(i,j)+u*noise(i+1,j))+v*((1-u)*noise(i,j+1)+u*noise(i+1,j+1))
}
const clamp=x=>Math.max(0,Math.min(1,x))
mkdirSync('public/dogs',{recursive:true})
for(const [name,hash] of Object.entries(sources)){
  const out='public/dogs/'+name
  const {view,pos,uv,indices}=packMesh(join(process.argv[2],name+'.glb'),hash,out)
  const lab=name==='labrador-retriever-dog'
  const {data,info}=await sharp(view(4)).resize(1024).sharpen(.85).raw().toBuffer({resolveWithObject:true})
  projectTexture(pos,uv,indices,info.width,[1,1,1],(x,y,z,p)=>{
    const side=y-x*(lab?.86:.3)+.14*z+.014*Math.sin(18*x+5*z)
    const flank=grain(x*170+z*79,side*600)
    const leg=grain(y*167,(x+.31*z+.018*Math.sin(13*y))*542)
    const t=clamp((y-.24)*5)
    const hair=.62*(leg*(1-t)+flank*t)+.38*grain(x*573+z*211,y*625-z*319)
    const k=p*3
    // Leave the nose, eyes and open mouth dark and smooth.
    const amount=clamp((data[k+1]-9)/22)*clamp((.49-x)*12)
    const change=amount*(hair*(lab?19:24)+(lab?7:0))
    for(let i=k;i<k+3;i++)data[i]=Math.round(Math.max(0,Math.min(255,data[i]+change)))
  })
  await sharp(data,{raw:info}).webp({quality:90}).toFile(out+'.webp')
  await sharp(view(6)).resize(768).webp({quality:89}).toFile(out+'_n.webp')
}
