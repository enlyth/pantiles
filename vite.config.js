import { defineConfig } from 'vite'
export default defineConfig({
  base:'./',
  server:{port:5190,watch:{ignored:['**/release/**','**/screenshots/**']}},
  // The offline build inlines a single module, including Three.js.
  build:{chunkSizeWarningLimit:1280}
})
