// Details at the chef’s counter. The shells and citrus are repeated
// geometries. No photographs or transparent cards are used for the food.
import * as T from 'three'
import {mesh,box,paint,cyl,bar,buffers,sin,cos,PI} from './core.js'
import {part,timber,turned,art,label,text,brass,ink} from './pubJoinery.js'
import {oak,chrome,copper,green} from './mottramFit.js'
import {soft} from './dukeFinish.js'

const china=paint(0xefe5cc,.21,.066),leaf=paint(0x58a237,.643)
const scallop=paint(0x664633,.239),rust=paint(0xd05a29,.281)
const lemon=paint(0xffd838,.355),juice=paint(0xf8ecc2,.302)
const speck=new T.IcosahedronGeometry(1)

function oysterShape(){
  const points=[],triangles=[],uv=[],color=[],n=17
  const tone=new T.Color()
  const layers=[[.06,-.012,0x4c4240],[.82,-.006,0x63584c],[1,.013,0x424138],
    [.93,.016,0xcdbba3],[.82,.013,0xf3e7d2],[.51,.001,0xc9c0a4],[.01,-.002,0xc5b09a]]
  for(let j=0;j<layers.length;j++){
    const [r,y,c]=layers[j]
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,lobe=1+.114*sin(7*a)+.034*cos(11*a)
      const x=r*cos(a)*lobe*(1+.269*sin(a)),z=r*sin(a)*lobe
      points.push(x*.044,y+.0043*cos(5*a)*r,z*.066)
      uv.push((1+x)*.5,(1+z)*.5)
      color.push(...tone.setHex(c).multiplyScalar(.958+.133*sin(4*a)).toArray())
      const k=j*n+i,q=j*n+(i+1)%n
      if(j)triangles.push(k-n,k,q,q,q-n,k-n)
    }
  }
  return buffers(points,triangles,uv,null,color)
}
let shell
export function oyster(g){
  shell??=oysterShape()
  mesh(g,shell,paint(0xffffff,.31,.051))
  mesh(g,speck,china,0,.011,.007,.451).scale.set(.024,.011,.036)
  mesh(g,speck,scallop,.019,.013,.011,.713).scale.set(.007,.005,.016)
  mesh(g,speck,leaf,-.009,.021,-.011,.451).scale.set(.006,.002,.013)
}
export function lobster(g){
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const x=.052*s,u=s*(.117+.009*sin(14*k)),z=-.031+.024*k
      bar(g,rust,[x,0,z],[u,.007,z+.023],.006,5)
      bar(g,rust,[u,.007,z+.023],[u*.908,-.026,z+.064],.004,4)
    }
    mesh(g,speck,rust,.078*s,.012,-.142,.41*s).scale.set(.014,.017,.043)
    for(let j=0;j<4;j++){
      const a=j*.029-.038
      mesh(g,speck,scallop,s*.037,.028,a).scale.set(.0053,.002,.006)
    }
  }
}
export function citrus(g,x,y,z,a=0){
  const p=part(g,x,y,z,a)
  p.rotation.z=-.682
  cyl(p,lemon,0,0,0,.047,.046,.043,13)
  cyl(p,juice,0,.021,0,.041,.04,.008,13)
  for(let j=0;j<7;j++)box(p,0xfef5dc,0,.025,0,.073,.0016,.0017,j*PI/7)
}

const bronze=paint(0xc7925f,.277,.687)
export function kitchenTools(g){
  // A set of strainers hangs from the extractor. Handles point toward
  // the cook. Adjacent hooks carry a ladle and two fish slices.
  bar(g,brass,[-2.503,1.951,.215],[-.702,1.951,.215],.014,7)
  for(const x of [-2.352,-.853])bar(g,brass,[x,1.941,.215],[x,2.172,.215],.008,6)
  for(let j=0;j<6;j++){
    const p=part(g,-2.286+.276*j,1.971,.269,.201*cos(j))
    bar(p,chrome,[0,0,0],[0,-.244,0],.011,6)
    bar(p,brass,[0,-.021,0],[0,-.121,0],.014,6)
    if(j<3){
      cyl(p,j%2?chrome:copper,0,-.303,.021,.103,.115,.053,12).rotation.x=PI/2
      cyl(p,bronze,0,-.303,.051,.095,.09,.013,13).rotation.x=PI/2
    }else if(j===3){
      mesh(p,speck,chrome,0,-.296,.018).scale.set(.061,.087,.025)
    }else{
      soft(p,chrome,0,-.298,.015,.098,.146,.026,.013)
      for(const t of [-1,0,1])box(p,ink,.022*t,-.313,.028,.007,.076,.005)
    }
  }
  for(let i=0;i<3;i++){
    const p=part(g,1.168-.201*i,1.033,.122)
    cyl(p,china,0,.079,0,.077,.071,.152,10)
    for(let k=0;k<8;k++){
      const a=k*PI/4
      const sprig=mesh(p,speck,leaf,.047*cos(a),.212+.032*sin(a),.041*sin(a),a)
      sprig.scale.set(.032,.086,.019);sprig.rotation.z=.589
    }
  }
  for(const u of [-2.509,-1.834,-1.159]){
    const lid=part(g,u,1.161,.429)
    turned(lid,nickel,0,0,0,[[.122,.009],[.088,.046],[.027,.057],[0,.057]],12)
    cyl(lid,ink,0,.069,0,.028,.024,.041,8)
  }
}
const nickel=paint(0xd0d0c6,.291,.766)

export function champagneCabinet(g){
  // Undercounter wine coolers with inset glass, metal kick vents and
  // oak runners. The bottle ends are visible through smoked glass.
  const bottleBase=paint(0x152319,.157,.267),back=paint(0x131918,.224,.253)
  for(let j=0;j<6;j++){
    const p=part(g,(j-2.5)*.78,.594,.447)
    box(p,ink,0,0,.018,.753,.881,.034)
    box(p,back,0,.037,.043,.678,.623,.022)
    for(const x of [-.336,.336])box(p,nickel,x,.008,.061,.021,.728,.046)
    for(let i=0;i<5;i++)box(p,nickel,0,-.427+i*.021,.056,.654,.006,.028)
    for(let i=0;i<3;i++){
      const y=i*.183-.199
      timber(p,oak,0,y,.067,.653,.023,.032)
      for(let n=0;n<5;n++){
        const x=(n-2)*.124
        cyl(p,bottleBase,x,y+.069,.073,.046,.041,.038,8).rotation.x=PI/2
        cyl(p,j%2?bronze:green,x,y+.069,.094,.026,.026,.009,7).rotation.x=PI/2
      }
    }
    soft(p,chrome,0,.348,.118,.458,.026,.079,.012)
    box(p,ink,0,.387,.069,.113,.029,.035)
  }
  // A champagne cooler and folded linen at each end of the rear counter.
  for(const s of [-1,1]){
    const p=part(g,s*1.378,1.102,.38)
    turned(p,nickel,0,0,0,[[.092,0],[.141,.249],[.145,.253],[.138,.259],[.133,.25],[.091,.061]],14)
    for(const t of [-1,1])box(p,brass,.142*t,.182,0,.04,.046,.057)
    cyl(p,green,.009,.248,0,.052,.049,.214,9).rotation.z=-.292
    cyl(p,brass,.048,.389,0,.029,.019,.129,10).rotation.z=-.292
  }
}

export function menu(g,x,y,z,title,caption){
  const p=part(g,x,y,z)
  p.rotation.x=-.219
  const tag=art('fish/service/'+title,136,92,(c,w,h)=>{
    c.fillStyle='#223833';c.fillRect(0,0,w,h)
    c.lineWidth=2;c.strokeStyle='#ecc999';c.strokeRect(4,4,w-8,h-8)
    text(c,title,w/2,35,17,w-18,'#fff7e2','Georgia','italic')
    text(c,caption,w/2,63,10,w-21,'#fbc889')
  })
  timber(p,oak,0,0,0,.227,.159,.013)
  label(p,tag,0,0,.01,.219,.151)
  return p
}
