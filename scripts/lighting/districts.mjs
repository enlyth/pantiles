// Run node scripts/lighting/districts.mjs when a reflection boundary moves.
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {probeGrid,columnFloats,columnsLimit} from '../../src/probeGrid.js'

const offset=(x,z,u,v)=>[x-u,z-v]
const dot=(d,u,v)=>d[0]*u+d[1]*v

export function district(x,z,below){
  if(x>.42&&x<4.44&&z>6.9&&z<10.49&&below(1.98))return 58
  if(x>2.8&&x<13.8&&z>10.49&&z<16.46&&x-z> -11.88&&below(1.98))
    return x<9.48?59:60
  if(x>20.12&&x<26.1&&z<-10.51&&z>-22.3&&below(5.32))return z<-15.62?53:52
  if(x>42.91&&x<50.3&&z>4.61&&z<18.05&&below(3.99)){
    const d=offset(x,z,46.653,11.326)
    if(Math.abs(dot(d,.9986,.05296))<3.13&&Math.abs(dot(d,-.05296,.9986))<6.36)
      return z>13.25?55:54
  }
  if(x>31.09&&x<38.10&&z>8.25&&z<16.7&&below(4.09)){
    const d=offset(x,z,34.597,12.472)
    if(Math.abs(dot(d,.9993,.03729))<3.17&&Math.abs(dot(d,-.03729,.9993))<3.91)return 56
  }
  if(x>7.56&&x<12.3&&below(5.38)&&z<-10.41&&z>-24.25)return z<-19.66?63:(z<-15.41?62:61)
  if(x>16.75&&x<19.94&&below(5.35)&&z<-10.47&&z>-25.76)return z<-20.37?66:(z<-15.41?65:64)
  if(x>8.1&&x<29.61&&below(5.22)&&z<-6.911)return 57
  if(x>4.35&&x<24.23&&below(4.38)&&z>3.7&&z<11.74){
    const d=offset(x,z,8.55,3.8154)
    const u=dot(d,.99873,.050394),v=dot(d,-.050394,.99873)
    if(u>-3.75&&u<15.57&&v>.075&&v<7.)
      return u<1.57?44:(u<5.26?45:(u<9.16?46:(u<12.26?47:48)))
  }
  if(x> -1.86&&x<7.48&&z< -9.42&&z> -16.42&&below(5.46)){
    const d=offset(x,z,3.2,-9.962)
    const u=dot(d,.997956,-.063899),v=dot(d,.063899,.997956)
    if(Math.abs(u)<4.503&&v<-.074&&v> -5.83)return v<-3.45?87:(u<-1.39?86:85)
  }
  if(x>99.1&&z>4.7&&z<19.04&&below(6.04)){
    const d=offset(x,z,104.55,15.85)
    const u=dot(d,.84847,.52926),v=dot(d,-.52926,.84847)
    if(u> -5.72&&u< -1.43&&v< -5.87&&v> -8.72&&!below(1.14))return v< -7.44&&u< -3.01?83:84
    if(below(3.03)&&Math.abs(u)<5.97&&v<-.055&&v>-9.03&&u+v<4.353)
      return u< -2.1?74:(u>2.96?75:(v< -4.43?76:73))
  }
  if(x>53.45&&x<64.93&&below(5.31)&&z<-7.72&&z>-21.96){
    const d=offset(x,z,58.4,-8.396)
    const u=dot(d,.99207,.12568),v=dot(d,-.12568,.99207)
    if(Math.abs(u)<4.8&&v<-.1&&v>-12.83){
      if(u>1.14)return v<-8.94?71:(v<-5.31?70:69)
      return v<-7.42?72:(v<-3.49?68:67)
    }
  }
  if(x>63.1&&x<72.94&&below(4.75)&&z<-6.92&&z>-20.23){
    const d=offset(x,z,67.1,-7.294)
    const u=dot(d,.99207,.12568),v=dot(d,.12568,-.99207)
    if(Math.abs(u)<3.86&&v>.085&&v<12.35)return v<4.73?49:(v<8.65?50:51)
  }
  if(x<-17.95&&x>-33.76&&z>62.08&&z<70.678&&below(3.61)){
    if(x<-30.36&&z<68.391)return 38
    if(x>=-30.36&&z>62.87){
      if(z<64.277&&x> -27.49&&x< -22.601)return below(-.14)?81:82
      if(x> -21.08&&z<66.61)return 80
      if(x<-25.61)return 37
      return z<66.735&&x<-21.627?39:36
    }
  }
  if(x<-33.46&&x>-42.&&z>60.85&&z<71.48)return 33
  if(x<-41.01&&x>-73.6&&z>60.1)return 34
  if(x<-72.&&x>-79.3&&z<-6.31&&z>-19.42&&below(8.83)){
    if(x>-74.&&z>-13.43)return 79
    if(!below(6.07))return z<-13.81?77:78
  }
  if(x<-74.&&z<=7.)return 35
  if(x>18.46&&z>53.)return 43
  if(x>46.&&x<64.&&z>25.8&&z<51.)return 40
  if(x>36.66&&x<46.41&&z>4.2&&z<18.88)return 31
  if(x>81.13&&x<90.477&&z>12.55&&z<23.92)return 32
  if(x>80.768&&x<95.&&z>=23.92)return 42
  if(x>65.451&&x<=81.13&&z>17.)return 41
  if(z<-6.517&&x>-23.261&&x<-17.761)return 28
  if(z<-5.341&&x>68.21&&x<78.57)return 29
  if(z<-3.45&&x>81.34&&x<91.16)return 30
  if(x<-73.&&z>7.)return 26
  if(z>33.&&x<-32.)return x<-50.?25:(z>51.?23:24)
  if(z>61.5){
    if(x<-18.16)return 22
    if(x<-10.5&&z>70.75)return 22
    if(x<-11.)return 21
    return x<-1.?20:19
  }
  if(z>24.5&&x<14.5&&x>3.1)return z>48.?18:(z>33.2?17:16)
  if(z>10.55&&x<72.){
    if(x>50.)return 10
    if(x>26.5)return 11
    if(x>13.7)return 12
    if(x> -5.)return 13
    return x> -38.?14:15
  }
  if(x>73.5)return z>10.4?9:(z>4.3?27:8)
  if(x>55.5)return 0
  if(x>40.)return 1
  if(x>25.2)return 2
  if(x>7.5)return 3
  if(x> -14.)return 4
  if(x> -36.)return 5
  if(x> -57.)return 6
  return 7
}

// Starting under the cellar, walk upwards to the next height encountered
// on the chosen path. Most street cells have no vertical transitions.
export function bake(){
  const {left,back,width,depth,scale}=probeGrid
  const size=width*depth
  const bytes=new Uint8Array(size+columnsLimit*columnFloats*4)
  const profiles=new Float32Array(bytes.buffer,size)
  const table=new Map(),row=new Float32Array(columnFloats)
  let height,next
  function below(y){
    if(height>=y)return false
    next=Math.min(next,y)
    return true
  }
  for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
    const x=left+(i+.5)/scale,z=back+(j+.5)/scale
    row.fill(1e5,0,4)
    height=-Infinity
    let n=0
    do{
      next=Infinity
      const id=district(x,z,below)
      if(n===0||row[3+n]!==id){
        if(n>=4)throw Error('Too many floors at '+[x,z])
        if(n)row[n-1]=height
        row.fill(id,4+n)
        n++
      }
      height=next
    }while(Number.isFinite(height))
    // A single-probe column is common enough to avoid string allocation.
    const key=n===1?row[4]:row.join()
    if(!table.has(key)){
      if(table.size>=columnsLimit)throw Error('Too many reflection columns')
      profiles.set(row,table.size*columnFloats)
      table.set(key,table.size)
    }
    bytes[j*width+i]=table.get(key)
  }
  return bytes
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=gzipSync(bake(),{level:9})
  writeFileSync('public/lighting/districts.bin',data)
  console.log('Reflection lookup',data.length,'bytes')
}
