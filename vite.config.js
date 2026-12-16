import { defineConfig } from 'vite'
export default defineConfig({
  base:'./',
  server:{port:5190,watch:{ignored:['**/release/**','**/screenshots/**']}},
  build:{chunkSizeWarningLimit:930}
})
