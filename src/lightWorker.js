import {fields,tiles} from './lightData.js'

self.onmessage=async({data:{urls,url,columns,count}})=>{
  try{
    if(urls){
      const data=await fields(urls)
      self.postMessage(data,[data.atlas.buffer,data.outside.buffer])
    }else{
      const response=await fetch(url)
      const image=await createImageBitmap(await response.blob())
      const data=tiles(image,new OffscreenCanvas(1,1),columns,count)
      image.close()
      self.postMessage(data,[data.pixels.buffer])
    }
  }catch(error){
    self.postMessage({error:String(error)})
  }
}
