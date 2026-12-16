// Make a single browser document, including the HDR environment and all texture maps.
// Blobs let the existing Three.js asset loaders work when launched via file://.
import {readdirSync,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {extname} from 'node:path'
const read=path=>readFileSync(path,'utf8')
const page=read('dist/index.html')
const assets={}
const types={'.hdr':'application/octet-stream','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.bin':'application/octet-stream'}
for(const folder of ['textures','architecture','trees','sussex','passage','lighting']){
  if(!existsSync('dist/'+folder))continue
  for(const name of readdirSync('dist/'+folder,{recursive:true})){
    const mime=types[extname(name)]
    if(!mime)continue
    const key='./'+folder+'/'+name
    assets[key]=[mime,readFileSync('dist/'+key).toString('base64')]
  }
}
const license=['node_modules/three/LICENSE','public/textures/EZ-Tree-LICENSE.txt','public/CREDITS.txt'].map(read).join('\n\n')
const file=page
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)">/,(_,css)=>'<style>'+read('dist/'+css)+'</style>')
  .replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/,(_,js)=>{
    const code=read('dist/'+js).replaceAll('</script','<\\/script')
    return '<!--\n'+license+'\n-->\n<script type="module">\nwindow.pantilesAssets='+JSON.stringify(assets)+';\n'+code+'\n</script>'
  })
if(file.includes('src="./assets/')||file.includes('href="./assets/'))throw Error('Unbundled resources')
mkdirSync('release',{recursive:true})
writeFileSync('release/The Pantiles.html',file)
console.log('Wrote release/The Pantiles.html with',Object.keys(assets).length,'assets.')
