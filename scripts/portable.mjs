// Make a single browser document, including the HDR environment and all texture maps.
// Blobs let the existing Three.js asset loaders work when launched via file://.
import {build} from 'vite'
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const read=path=>readFileSync(path,'utf8')
const {output}=await build({mode:'portable',build:{write:false,copyPublicDir:false}})
const generated=new Map(output.map(f=>['./'+f.fileName,f.code??f.source]))
const page=generated.get('./index.html')
const assets={},resources=[]
const types={'.hdr':'application/octet-stream','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.bin':'application/octet-stream','.mp3':'audio/mpeg'}
// Pick up the camera shop prints, Sussex Arms signs and any other
// in-scene asset folder. Exclude raw survey data and Vite's output.
for(const entry of readdirSync('public',{withFileTypes:true})){
  const folder=entry.name
  if(!entry.isDirectory()||folder==='geo')continue
  for(const name of readdirSync('public/'+folder,{recursive:true})){
    const mime=types[extname(name)]
    if(!mime)continue
    const key='./'+folder+'/'+name.replaceAll('\\','/')
    const id='asset-'+resources.length
    // Inert data after the UI can be discarded as each image is decoded.
    // Keep large base64 strings out of the JavaScript parser and heap.
    const encoded=readFileSync('public/'+key).toString('base64')
    resources.push('<script type="application/octet-stream" id="'+id+'">'+encoded+'</script>')
    assets[key]=[mime,id]
  }
}
const license=['node_modules/three/LICENSE','public/CREDITS.txt','public/sounds/CREDITS.txt','public/cat/source.txt','public/band/source.txt'].map(read).join('\n\n')
const file=page
  .replace(/<link rel="manifest"[^>]*>/,'')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)">/,(_,css)=>'<style>'+generated.get(css)+'</style>')
  .replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/,(_,js)=>{
    const code=generated.get(js).replaceAll('</script','<\\/script')
    return '<!--\n'+license+'\n-->\n<script type="module">\nwindow.pantilesAssets='+JSON.stringify(assets)+';\n'+code+'\n</script>'
  })
  .replace('</body>',()=>resources.join('\n')+'\n</body>')
if(file.includes('src="./assets/')||file.includes('href="./assets/'))throw Error('Unbundled resources')
mkdirSync('release',{recursive:true})
writeFileSync('release/The Pantiles.html',file)
console.log('Wrote release/The Pantiles.html with',Object.keys(assets).length,'assets.')
