import * as T from 'three'
import {PI,sin,group,box,paint,bar} from './core.js'
import {part} from './pubJoinery.js'
import {registerAction} from './actions.js'
import {loungePoint,loungeYaw} from './loungeFloor.js'
import {voices} from './propSound.js'

export function crash(stand,disc,drum,wood){
  const model=group()
  model.add(disc)
  const lean=disc.rotation.z
  const snare=part(model)
  snare.position.copy(stand.worldToLocal(drum.getWorldPosition(new T.Vector3())))
  snare.rotation.copy(drum.rotation)
  const sticks=[-1,1].map(s=>{
    const stick=part(snare,.17,.099+s*.006,-.104*s)
    bar(stick,wood,[0,0,0],[-.317,0,.167*s],.0064)
    return stick
  })
  let t,round=0,rhythm
  registerAction(stand,{
    point:disc.position.toArray(),radius:.49,reach:3.1,model,
    map:['Play the drums',...loungePoint(-1.13,-9.65),1.85+loungeYaw,-.15,'The Grey Lady'],
    label:'Play a drum fill',
    use({play}){
      t=0
      rhythm=round++%2?[0,.16,.24,.32,.56]:[0,.24,.36,.48,.60]
      play((ctx,to)=>{
        const {noise,tone}=voices(ctx,to)
        for(const [i,beat] of rhythm.entries()){
          const strike=i===1||i===2
          tone(beat,strike?269:154-i*7,strike?155:49,.36,.176)
          if(strike)noise(beat,2900,.34,.289)
        }
        tone(.72,136,49,.452,.183)
        noise(.72,7180,1.75,.277)
        noise(.72,3290,1.24,.148)
      })
    },
    update(dt,{reduce}){
      t+=dt
      for(let i=0;i<2;i++){
        const lead=(rhythm[1+i]-t)/.156
        sticks[i].rotation.z=lead>0&&lead<1?-(reduce?.09:.56)*sin(PI*lead):0
      }
      const a=Math.max(0,t-.72),w=(reduce?.07:.39)*Math.exp(-4*a)
      disc.rotation.z=lean+w*sin(29*a)
      disc.rotation.x=.087+w*.5*sin(36*a)
      if(a<1.4)return true
      disc.rotation.set(.087,0,lean)
      return false
    }
  })
}

export function houseKeys(q,key,book,score){
  const model=group()
  const whites=new T.InstancedMesh(new T.BoxGeometry(.02236,.034,.149),key,52)
  const at=new T.Matrix4()
  const press=(i,down)=>whites.setMatrixAt(i,at.makeTranslation((i-25.5)*.02323,down?.047:.056,.124))
  for(let i=0;i<52;i++)press(i,false)
  model.add(whites)
  // A loose sheet hinged along the score's spine turns after each phrase.
  const spine=part(model)
  spine.position.copy(book.position)
  spine.rotation.copy(book.rotation)
  const page=part(spine,0,0,.021,-.144)
  const sheet=score.clone()
  sheet.material=sheet.material.clone()
  sheet.material.side=T.DoubleSide
  sheet.position.set(.101,0,0)
  page.add(sheet)
  // The level meter on the audience side follows the keys as they fall.
  const glow=paint(0x6ce5bd,.25).clone()
  glow.emissive.set(0x36efae);glow.emissiveIntensity=1.55
  const meter=box(model,glow,.378,.017,-.194,.178,.008,.005)
  meter.visible=false
  const phrases=[
    [23,25,27,29,31,30,29,27],[24,26,28,30,32,31,28,26],[20,22,24,26,29,28,26,24]
  ]
  let round=0,t,phrase
  registerAction(q,{
    point:[0,.06,0],radius:.53,reach:3.25,model,label:'Play the keyboard',
    map:['Play the keys',...loungePoint(.16,-9.61),1.544+loungeYaw,-.264,'The Grey Lady'],
    use({play}){
      phrase=phrases[round++%phrases.length];t=0
      play((ctx,to)=>{
        const {tone,noise}=voices(ctx,to)
        for(const [j,i] of phrase.entries()){
          const semitones=12*Math.floor(i/7)+[0,2,3,5,7,8,10][i%7]
          const hz=27.5*2**(semitones/12)
          for(const [ratio,level,decay] of [[1,.116,1.26],[2,.048,.81],[3,.031,.39],[7.013,.012,.117]])
            tone(j*.148,hz*ratio,hz*ratio,decay,level)
        }
        noise(1.092,2890,.41,.043)
      })
    },
    update(dt,{reduce}){
      t+=dt
      const current=Math.floor(t/.148)
      for(const i of phrase)press(i,phrase[current]===i)
      whites.instanceMatrix.needsUpdate=true
      meter.visible=current<phrase.length
      meter.scale.x=reduce?.123:.162-.084*(t%.148)/.148
      const turn=T.MathUtils.smoothstep(t,1.034,1.59)
      const amount=reduce?Math.round(turn):turn
      page.rotation.y=-.144-(PI-.288)*(round%2?amount:1-amount)
      return t<1.59
    }
  })
}
