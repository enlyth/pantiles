// Stock is modelled in metres. The same small components can be inspected
// at arm's length in the displays, or on the larger tripod-mounted pieces.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,place,mesh,paint,box,bar,PI,sin,cos} from './core.js'
import {label,print,type,optic,photograph} from './camerasGraphics.js'

const silver=paint(0xb3b4b0,.33,.649),chrome=paint(0xe7e3d5,.21,.824)
const gunmetal=paint(0x414246,.382,.411),ebony=paint(0x1c1d1e,.366,.262),rubber=paint(0x29282b,.84)
const coated=paint(0x2c2c2d,.347,.125),red=paint(0xd5302d,.44,.374),gold=paint(0xdab477,.41,.55)
const soften=new RoundedBoxGeometry(1,1,1,1,.165)
const barrel=new T.CylinderGeometry(1,1,1,15),axle=new T.CylinderGeometry(1,1,1,9)
export function padded(g,m,x,y,z,w,h,d){
  const part=mesh(g,soften,m,x,y,z)
  part.scale.set(w,h,d)
  return part
}
function drum(g,m,x,y,z,r,d,side=true,small=false){
  const p=mesh(g,small?axle:barrel,m,x,y,z)
  p.scale.set(r,d,r)
  if(side)p.rotation.x=PI/2
  return p
}
const brands=['Canon','Nikon','FUJIFILM','SONY']
// Optical axis is +Z. A turned outer shell, separate rubber grip and two
// aperture rings catch enough light to keep even the black stock readable.
export function lens(g,x,y,z,id=0,up=false){
  const q=place(g,group(),x,y,z),i=id%4
  const l=[.092,.058,.108,.077][i],r=[.042,.036,.042,.037][i]
  if(up)q.rotation.x=-PI/2
  const body=up&&i===2?0xe4e2d8:ebony,band=[red,red,gold,gunmetal][i]
  drum(q,chrome,0,0,.006,r*.86,.012)
  drum(q,body,0,0,l*.532,r*.944,l*.92)
  drum(q,gunmetal,0,0,l*.206,r*.973,.007)
  drum(q,rubber,0,0,l*.589,r,l*.371)
  drum(q,band,0,0,l*.82,r*.989,.0034)
  drum(q,coated,0,0,l*.948,r,l*.101)
  optic(q,0,0,l+.00057,r*.932,i)
  box(q,gunmetal,r*.95,0,.303*l,.003,.014,.012)
  // A narrow engraved band, visible on the upright sample optics.
  if(up){
    const a=place(q,group(),0,-r*.962,.314*l)
    a.rotation.x=PI/2
    label(a,['24–70','50','24–120','35'][i],0,0,.0011,.028,.0098,null,'#f2e8d6','normal','Arial',27)
  }
  return q
}
export function camera(g,x,y,z,id=0,yaw=0){
  const i=id%4,q=place(g,group(),x,y,z,yaw),bright=i===2
  const shell=bright?silver:gunmetal
  padded(q,rubber,0,.039,0,.137,.078,.055)
  padded(q,coated,-.051,.045,.018,.04,.087,.069)
  padded(q,shell,0,.077,-.001,.133,.019,.054)
  // Viewfinder, baseplate, thumb wheel, mode selector and shutter release.
  box(q,ebony,0,.005,-.003,.126,.009,.045)
  padded(q,shell,.004,.089,-.002,.056,.031,.051)
  box(q,chrome,.004,.105,-.007,.022,.003,.019)
  box(q,ebony,.004,.094,-.03,.032,.019,.017)
  box(q,0x464b56,.004,.094,-.039,.021,.012,.003)
  for(const side of [-1,1]){
    drum(q,bright?chrome:ebony,side*.046,.09,0,.013,.012,false)
    drum(q,ebony,side*.046,.097,0,.011,.002,false)
    box(q,0xd6d3c3,side*.046,.0986,.007,.0017,.001,.005)
    box(q,chrome,side*.067,.065,.002,.006,.005,.009)
  }
  drum(q,chrome,-.048,.089,.032,.008,.004,false,true)
  drum(q,ebony,-.048,.092,.032,.006,.002,false,true)
  drum(q,red,.038,.089,.018,.003,.003,false,true)
  box(q,0xeac4a5,-.032,.069,.028,.005,.005,.003)
  box(q,ebony,.008,.044,-.03,.085,.056,.007)
  photograph(q,.008,.044,-.034,.076,.05,(id+2)%8,false).rotation.y=PI
  drum(q,gunmetal,-.05,.043,-.03,.011,.005,true,true)
  drum(q,ebony,-.05,.043,-.033,.005,.003,true,true)
  label(q,brands[i],.004,.092,.0246,.043,.0098,null,bright?'#111':'#fff',
    i===1?'italic bold':'bold',i===0||i===3?'Georgia':'Arial',36)
  lens(q,.006,.045,.024,id)
  return q
}
export function binocular(g,x,y,z,id=0,yaw=0){
  const q=place(g,group(),x,y,z,yaw),olive=id%2===0
  const tone=olive?paint(0x485644,.733):paint(0x2a3036,.61)
  for(const s of [-1,1]){
    drum(q,ebony,.034*s,.029,-.047,.021,.062)
    drum(q,tone,.034*s,.03,.012,.028,.115)
    drum(q,coated,.034*s,.03,.068,.029,.01)
    drum(q,rubber,.034*s,.029,-.077,.022,.014)
    optic(q,.034*s,.03,.0736,.026,id)
  }
  padded(q,tone,0,.035,-.016,.084,.035,.052)
  drum(q,gunmetal,0,.042,-.025,.014,.076)
  drum(q,ebony,0,.042,-.053,.018,.025)
  box(q,olive?red:0x326698,.035,.059,.032,.014,.003,.016)
  return q
}
export function tripod(g,x,y,z,id=0,h=1.279,spread=.31,turn=0){
  const q=place(g,group(),x,y,z,turn),metal=id%2?gunmetal:silver
  const yoke=h*.83
  for(let k=0;k<3;k++){
    const a=k*2*PI/3+.264
    const point=f=>[(spread-(spread-.033)*f)*cos(a),.014+yoke*f,(spread-(spread-.033)*f)*sin(a)]
    bar(q,ebony,point(0),point(1),.012)
    bar(q,metal,point(.305),point(.974),.016)
    bar(q,rubber,point(.716),point(.946),.019)
    for(const f of [.299,.602,.968])bar(q,ebony,point(f),point(f+.033),.022)
    drum(q,rubber,...point(0),.019,.028,false,true)
    bar(q,gunmetal,point(.773),[0,yoke*.667,0],.005,5)
  }
  drum(q,ebony,0,yoke+.025,0,.058,.064,false)
  drum(q,metal,0,(h+yoke)/2-.177,0,.019,h-yoke+.337,false)
  drum(q,gunmetal,0,h-.041,0,.037,.07,false)
  drum(q,red,0,h-.068,0,.0376,.008,false)
  box(q,ebony,0,h-.008,0,.082,.016,.068)
  bar(q,metal,[-.024,h-.03,0],[-.128,h-.114,-.139],.007,6)
  bar(q,rubber,[-.128,h-.114,-.139],[-.161,h-.14,-.183],.013,6)
  return q
}
export function bag(g,x,y,z,id){
  const tone=[0x25282b,0x494a40,0x835439,0x4e545a][id%4]
  padded(g,tone,x,y+.133,z,.328,.259,.181)
  padded(g,rubber,x,y+.113,z+.086,.286,.156,.071)
  padded(g,tone,x,y+.208,z+.063,.325,.113,.132)
  for(const a of [-1,1]){
    box(g,rubber,x+a*.104,y+.118,z+.131,.022,.136,.007)
    box(g,gunmetal,x+a*.104,y+.13,z+.139,.034,.037,.011)
    box(g,silver,x+a*.104,y+.128,z+.146,.023,.007,.006)
    box(g,rubber,x+a*.053,y+.268,z,.018,.04,.022)
  }
  padded(g,ebony,x,y+.285,z,.126,.024,.03)
  box(g,id%2?0xca6739:0xb0a480,x,y+.201,z+.132,.061,.021,.008)
}
export function memory(g,x,y,z,id){
  const size=[32,64,128,256,64][id%5]
  const tag=print(g,'SD '+size,x,y,z,.112,.168,110,168,(c,w,h)=>{
    c.fillStyle='#f4f3ed';c.fillRect(0,0,w,h)
    c.fillStyle='#a21e16';c.fillRect(0,12,w,34);c.fillRect(0,134,w,34)
    c.fillStyle='#312d2b';c.fillRect(0,45,w,89)
    type(c,'SanDisk',w/2,30,23,'#fff',89,'Georgia','bold')
    type(c,'Extreme',w/2,62,17,'#dba950',98,'Arial','italic bold')
    type(c,size+' GB',w/2,152,23,'#fff',94,'Arial','bold')
  })
  box(g,0x161719,x,y-.022,z+.004,.036,.046,.005)
  box(g,0xc69844,x,y-.018,z+.008,.033,.016,.002)
  bar(g,gunmetal,[x,y+.079,z-.083],[x,y+.079,z+.018],.003,5)
  return tag
}
