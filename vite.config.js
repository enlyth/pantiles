import {defineConfig} from 'vite'
import {siteAssets} from './scripts/mobile.mjs'

// Stamp the HTML itself so the release is visible before the viewer starts.
const {GITHUB_RUN_NUMBER:run,GITHUB_RUN_ATTEMPT:attempt}=process.env
const version=run?'v'+run+(Number(attempt)>1?'.'+attempt:''):'local-'+Date.now().toString(36)

export default defineConfig(({mode,command})=>({
  base:'./',
  plugins:[siteAssets(command==='build'&&mode!=='portable'),{
    name:'walk-version',
    transformIndexHtml:html=>html.replace('__WALK_VERSION__',version)
  }],
  server:{port:5190,watch:{ignored:['**/release/**','**/screenshots/**']}},
  // A stable engine chunk can stay in the HTTP cache across town edits.
  // For file:// the exporter needs a single inline ES module.
  build:mode==='portable'?{
    rollupOptions:{output:{inlineDynamicImports:true}},
    chunkSizeWarningLimit:1840
  }:{
    copyPublicDir:false,
    rollupOptions:{output:{manualChunks(id){
      if(id.includes('/node_modules/three/'))return 'three'
    }}},
    chunkSizeWarningLimit:1280
  }
}))
