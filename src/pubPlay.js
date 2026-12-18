import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,sin,group,paint,box,cyl,mesh,clamp,lerp} from './core.js'
import {brass,ink,mahogany,part} from './pubJoinery.js'
import {dukeAngle,dukePoint} from './dukeFloor.js'
import {registerAction} from './actions.js'
import {voices} from './propSound.js'

export function windClock(q){
  const model=group(),minute=part(model),hour=part(model)
  box(minute,ink,0,.049,.132,.011,.113,.009)
  box(hour,ink,0,.035,.122,.016,.081,.009)
  cyl(q,brass,0,0,.143,.013,.013,.011,12).rotation.x=PI/2
  let hours=6,t
  function hands(amount){
    minute.rotation.z=-1.88-2*PI*amount
    hour.rotation.z=-(hours+amount+.299)*PI/6
  }
  hands(0)
  registerAction(q,{
    model,point:[0,0,.125],front:[0,0,1],radius:.32,reach:3.22,label:'Advance the hour',
    map:['Set the pub clock',...dukePoint(.418,-10.417),dukeAngle,.172,'Duke of York'],
    use({play}){
      t=0
      play((ctx,to)=>{
        const {tone,noise}=voices(ctx,to)
        for(let i=0;i<16;i++){
          const at=.047*i+.0017*i*i
          noise(at,3800,.049,.164)
          tone(at,i%2?1153:783,497,.044,.049)
        }
        for(const [start,f] of [[1.16,622],[1.49,466]]){
          tone(start,f,f,1.92,.098)
          tone(start,f*2.02,f*2.02,.73,.046)
          tone(start,f*3.46,f*3.46,.38,.022)
        }
      })
    },
    update(dt,{reduce}){
      t+=dt
      const progress=clamp(t/1.16)
      hands(reduce?Math.round(progress):1-(1-progress)**1.6)
      if(t<1.54)return true
      hours=(hours+1)%12
      return false
    }
  })
}

// One atlas covers both rounded dice. Box faces run +X, -X, +Y, -Y, +Z, -Z.
function diceFaces(){
  const sheet=document.createElement('canvas')
  sheet.width=768;sheet.height=128
  const c=sheet.getContext('2d')
  c.fillStyle='#f5e9d0';c.fillRect(0,0,768,128)
  const geometry=new RoundedBoxGeometry(.054,.054,.054,2,.006)
  const uv=geometry.attributes.uv
  for(const [i,n] of [3,4,1,6,2,5].entries()){
    const {start,count}=geometry.groups[i]
    for(let j=start;j<start+count;j++)uv.setX(j,(i+uv.getX(j))/6)
    function pip(x,y){
      c.fillStyle=n===1?'#b73222':'#221e22'
      c.beginPath();c.arc(128*i+64+x*32,64+y*32,n===1?16:11,0,PI*2);c.fill()
    }
    if(n%2)pip(0,0)
    for(const s of [-1,1]){
      if(n>=2)pip(s,s)
      if(n>=4)pip(s,-s)
      if(n===6)pip(s,0)
    }
  }
  geometry.clearGroups()
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  return {geometry,material:new T.MeshStandardMaterial({map,roughness:.32})}
}

export function diceTray(shelf){
  const tray=part(shelf,.29,.817,0)
  box(tray,mahogany,0,.009,0,.442,.018,.266)
  box(tray,paint(0x144336),0,.019,0,.424,.006,.247)
  for(const s of [-1,1]){
    box(tray,mahogany,0,.024,s*.126,.442,.043,.014)
    box(tray,mahogany,.214*s,.024,0,.014,.043,.241)
    box(tray,brass,0,.046,s*.126,.438,.002,.003)
    box(tray,brass,.214*s,.046,0,.003,.002,.254)
  }
  const model=group(),{geometry,material}=diceFaces()
  const dice=[-1,1].map(side=>({side,die:mesh(model,geometry,material,side*.082,.049,0)}))
  const faces=[[0,0],[-1,0],[0,1],[0,-1],[1,0],[2,0]]
  let t
  registerAction(tray,{
    model,point:[0,.055,0],front:[0,0,1],radius:.26,reach:1.95,label:'Roll the dice',
    map:['Roll the dice',3.84,12.201,PI,-.775,'Mad Dog Taproom'],
    use({play}){
      t=0
      for(const a of dice){
        a.roll=1+Math.floor(Math.random()*6)
        a.from=a.die.rotation.clone()
        a.start=a.die.position.clone()
        a.end=new T.Vector3(a.side*(.049+.093*Math.random()),.049,.116*Math.random()-.058)
        a.twist=Math.random()*2-1
      }
      play((ctx,to)=>{
        const {noise,tone}=voices(ctx,to)
        noise(0,1620,.32,.21)
        for(const at of [.422,.471,.629,.704,.735,.808]){
          noise(at,4230,.084,.31)
          tone(at,675+at*710,317,.076,.127*(1-at))
        }
      })
    },
    update(dt,{reduce,notice}){
      t+=dt
      for(const {side,die,from,start,end,twist,roll} of dice){
        const a=clamp(t/(side<0?.736:.817))
        const [x,z]=faces[roll-1]
        const p=reduce?Math.round(a):1-(1-a)**2
        die.position.lerpVectors(start,end,p)
        // Each bounce lasts half as long and rises a quarter as high.
        if(!reduce)die.position.y+=a<4/7?.242*sin(PI*a*7/4):a<6/7?.061*sin(PI*(a*7-4)/2):.015*sin(PI*(a*7-6))
        die.rotation.set(lerp(from.x,x*PI/2,p)+4*PI*p,lerp(from.y,twist,p),lerp(from.z,z*PI/2,p)+side*2*PI*p,'YXZ')
        if(a===1)die.rotation.set(x*PI/2,twist,z*PI/2,'YXZ')
      }
      if(t<.83)return true
      const [a,b]=dice.map(d=>d.roll)
      notice(a===b?'Double '+a+'!':a+' + '+b+' = '+(a+b))
      return false
    }
  })
}
