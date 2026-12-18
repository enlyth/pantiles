import * as T from 'three'
import {box,mesh,textureFile} from './core.js'
import {registerAction} from './actions.js'

// Carry the last print for this walk. The image stays on the device.
let print
export function rememberPostcard(texture){print=texture}

export function letterSlot(boxFrame){
  const model=new T.Group(),card=new T.Group()
  model.add(card)
  card.visible=false
  box(card,0xfff7e0,0,0,0,.162,.116,.0015)
  const stock=textureFile('cameras/arcade.jpg')
  const paper=new T.MeshStandardMaterial({map:stock,roughness:.47})
  mesh(card,new T.PlaneGeometry(.151,.1),paper,0,.002,.0009)
  const start=new T.Vector3(),above=new T.Vector3(0,1.256,.34)
  const tilt=new T.Quaternion(),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
  const ease=T.MathUtils.smoothstep
  let t=0
  registerAction(boxFrame,{
    map:['Post a postcard',10.43,.25,-1.943,-.32,'Penfold pillar box'],
    point:[0,1.215,.27],front:[0,0,1],radius:.32,reach:2.35,model,
    label:()=>print?'Post your photo':'Post a postcard',
    use({camera,play}){
      paper.map=print||stock
      print=null
      // Lift the picture into view, turn it face up and feed the long
      // edge under the rain hood. The iron front hides the leading edge.
      model.worldToLocal(camera.localToWorld(start.set(.026,-.049,-.38)))
      model.getWorldQuaternion(tilt).invert().multiply(camera.quaternion)
      card.visible=true
      t=0
      play('paper')
    },
    update(dt,{reduce,play,notice}){
      t+=dt
      const lift=ease(t,0,.23),turn=ease(t,.71,1.42),slide=ease(t,1.42,1.79)
      card.position.lerpVectors(start,above,turn)
      card.position.y-=(1-lift)*.29
      card.position.z-=slide*.15
      card.quaternion.slerpQuaternions(tilt,flat,turn)
      card.rotateZ((1-turn)*(.065+.14*(1-lift)))
      if(reduce){
        card.position.copy(start)
        card.quaternion.copy(tilt)
      }
      if(t<(reduce?.8:1.79))return true
      card.visible=false
      play('post')
      notice('Postcard posted')
      return false
    }
  })
}
