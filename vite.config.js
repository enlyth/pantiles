import {defineConfig} from 'vite'

export default defineConfig(({mode})=>({
  base:'./',
  server:{port:5190,watch:{ignored:['**/release/**','**/screenshots/**']}},
  // A stable engine chunk can stay in the HTTP cache across town edits.
  // For file:// the exporter needs a single inline ES module.
  build:mode==='portable'?{
    rollupOptions:{output:{inlineDynamicImports:true}},
    chunkSizeWarningLimit:1840
  }:{
    rollupOptions:{output:{manualChunks(id){
      if(id.includes('/node_modules/three/'))return 'three'
    }}},
    chunkSizeWarningLimit:1280
  }
}))
