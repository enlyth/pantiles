// Import first. These requests leave before the modules that wait for them.
import {preload} from './assets.js'
import {prefetchFields} from './loadLighting.js'
import {mobileAssets} from './mobile.js'

if(!window.pantilesCapture){
  for(const name of ['burgundy-hatchback-car','blue-hatchback-car','white-crossover-suv','white-delivery-van'])
    preload('./vehicles/'+name+'.bin')
  for(const name of ['dogs/beagle-dog','dogs/labrador-retriever-dog','birds/pigeon','cat/tabby'])
    preload('./'+name+'.bin')
  for(const name of ['horn','bass','drums','keys'])
    preload((mobileAssets?'./mobile/band/':'./band/')+name+'.bin')
  // The light grids are the largest download and don't depend on the time.
  prefetchFields()
}
