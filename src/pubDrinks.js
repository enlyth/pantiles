import * as T from 'three'
import {group,clamp,paint,cyl,sin,cos,PI} from './core.js'
import {part,turned} from './pubJoinery.js'
import {raggedPoint,raggedYaw} from './raggedFloor.js'
import {winePoint,wineYaw} from './wineFloor.js'
import {registerAction} from './actions.js'
import {voices} from './propSound.js'

const ease=t=>T.MathUtils.smoothstep(t,0,1)
function clink(tone,t){
  tone(t,1472,1472,.48,.069)
  tone(t,3268,3268,.19,.05)
  tone(t,178,84,.093,.103)
}

// The drip tray is behind the pump badge. Lift the glass clear of its
// metal rim, then slide the finished drink out onto the rubber bar mat.
export function draught(bank,x,lever){
  const model=group()
  model.add(lever)
  const pint=part(model,x,.025,-.126)
  const clear=new T.MeshStandardMaterial({color:0xc6eff2,roughness:.12,metalness:.42,
    transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})
  clear.forceSinglePass=true
  turned(pint,clear,0,0,0,[[0,0],[.038,.001],[.04,.018],[.047,.16],
    [.048,.176],[.045,.176],[.037,.012],[0,.012]],24)
  const stout=paint(0x431f12,.166,.13)
  const ale=cyl(pint,stout,0,.01,0,.037,.044,1,24)
  const head=cyl(pint,0xffedcb,0,.01,0,.043,.044,.018,24)
  const stream=cyl(model,0x8d461b,x,.19,-.126,.005,.007,1,10)
  ale.visible=head.visible=stream.visible=false
  let t,full=false
  registerAction(bank,{
    point:[x,.236,-.126],radius:.298,reach:2.31,front:[0,0,1],model,
    map:['Pour a pint',...raggedPoint(-.881,-6.5265),raggedYaw,-.213,'The Ragged Trousers'],
    label:()=>full?'Return the glass':'Pour a pint',
    use({play}){
      t=0
      play((ctx,to)=>{
        const {noise,tone}=voices(ctx,to)
        if(full){clink(tone,.59);return}
        tone(.024,482,181,.093,.08)
        for(let i=0;i<18;i++){
          noise(.14+.083*i,1666+i*61,.35,.094)
          tone(.14+.083*i,285+18*i,419+23*i,.101,.032)
        }
        clink(tone,2.27)
      })
    },
    update(dt){
      t+=dt
      const slide=full?1-ease(t/.59):ease((t-1.68)/.59)
      pint.position.z=-.126+.384*slide
      pint.position.y=.025-.011*slide+.034*sin(PI*slide)
      lever.rotation.x=-.117+(full?0:.68*(ease(t/.16)-ease((t-1.41)/.18)))
      const fill=full?slide:clamp((t-.216)/1.32)
      ale.visible=head.visible=fill>0
      ale.scale.y=.139*fill
      ale.position.y=.011+ale.scale.y/2
      head.position.y=.011+ale.scale.y+.009*fill
      head.scale.y=fill
      const fall=clamp((t-.12)/.096)-clamp((t-1.53)/.099)
      stream.visible=!full&&fall>0
      stream.scale.y=fall*(.361-head.position.y)
      stream.position.y=.386-stream.scale.y/2
      if(t<(full?.59:2.27))return true
      full=!full
      return false
    }
  })
}

export function sparkling(bucket){
  const model=group()
  const cork=turned(model,paint(0xd7ab6f,.75),0,0,0,[
    [0,-.021],[.012,-.021],[.013,.001],[.021,.006],[.021,.027],[.017,.032],[0,.032]
  ],14)
  const spray=new T.InstancedMesh(new T.SphereGeometry(.0048,6,4),paint(0xffeec1,.23),36)
  const at=new T.Matrix4()
  model.add(spray);spray.visible=false
  const reset=()=>{
    cork.position.set(-.069,.327,0)
    cork.rotation.z=.221
  }
  reset()
  let t
  registerAction(bucket,{
    point:[-.043,.278,0],radius:.253,reach:1.88,front:[0,0,1],model,label:'Pop the cork',
    map:['Pop the cork',...winePoint(1.018,-6.019),PI+wineYaw,-.216,'The Wine Rooms'],
    use({play}){
      reset();t=0
      play((ctx,to)=>{
        const {noise,tone}=voices(ctx,to)
        noise(0,1220,.23,.133)
        tone(.18,940,143,.146,.214)
        noise(.18,3400,.123,.36)
        noise(.202,6800,1.88,.154)
        for(const beat of [.938,1.087])tone(beat,521,224,.112,.054)
      })
    },
    update(dt,{reduce}){
      t+=dt
      const age=Math.max(0,t-.18),flight=Math.min(.758,age)
      const bounce=clamp((age-.758)/.15)
      const arc=flight*(.758-flight)*(reduce?.89:4.905)
      cork.position.y=.327-.306*flight/.758+arc+.045*sin(PI*bounce)
      cork.position.x=-.069-.19*flight-.014*bounce
      cork.rotation.z=.221+(reduce?1.35:7.633)*flight/.758
      spray.visible=age>0&&age<.93&&!reduce
      if(spray.visible)for(let i=0;i<spray.count;i++){
        const a=Math.max(0,age-.01*i),r=a*(.11+i%7*.093)
        const y=a*(1.2+i%9*.201-4.905*a)
        at.makeScale(1,1.65,1).setPosition(-.069+r*sin(2.4*i)-a*.22,.327+y,r*cos(2.4*i))
        spray.setMatrixAt(i,y>0?at:at.makeScale(0,0,0))
      }
      spray.instanceMatrix.needsUpdate=spray.visible
      return t<1.37
    }
  })
}
