import * as T from 'three'
import {sin,cos,PI,place,box} from './core.js'
import {upper} from './ground.js'
import {stations,tenor,upright,spectacles,saxKeys} from './bandstand.js'
import {batch} from './batch.js'
import {CastGroup,performer} from './performer.js'
import {bandScore,requestSolo,soloPlaying} from './bandScore.js'
import {liveAction} from './actions.js'
import {voices} from './propSound.js'
import {bass} from './strings.js'
import {keys,drums} from './rhythm.js'
import {enclosure} from './venues.js'
import {performanceOn} from './population.js'

const ease=T.MathUtils.smoothstep
const tau=PI*2
function instrument(station,build,name){
  const g=new T.Group()
  build(g)
  const model=batch(g)
  model.name=name
  for(const m of model.children)m.castShadow=false
  station.add(model)
  return model
}

// The horn follows the mouthpiece. Both hands then follow the moving
// horn, including the bar of rest when it drops away from the lips.
function sax(player,station){
  const horn=instrument(station,tenor,'Tenor')
  player.glasses(instrument(station,spectacles,'Browline glasses'))
  const pearls=new T.InstancedMesh(new T.CylinderGeometry(.009,.009,.005,16).rotateX(PI/2),
    new T.MeshStandardMaterial({color:0xfff6d6,roughness:.29}),6)
  const seats=[...saxKeys(1),...saxKeys(-1)]
  const pressKey=new T.Matrix4()
  horn.add(pearls)
  const strap=new T.InstancedMesh(new T.BoxGeometry(.018,.004,1),
    new T.MeshStandardMaterial({color:0x191712,roughness:.84}),2)
  strap.frustumCulled=false
  station.add(strap)
  const link=new T.Object3D()
  const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(horn.matrix)
  const axis=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(horn.quaternion).toArray()
  const feet=[[.158,player.ankle,-.074],[-.167,player.ankle,-.224]]
  // Written pitches for B-flat tenor. Each bit closes a pearl, from
  // the left index down to the right ring finger.
  const fingering={62:31,64:23,65:7,67:3,69:1,72:63,74:31,76:23,77:7}
  return ({beat,notes})=>{
    let phrase=0,air=0,accent=0,lift=0,prev=-Infinity
    const pads=[0,0,0,0,0,0]
    for(const n of notes){
      if(n.part!=='sax')continue
      const age=beat-n.beat,left=n.duration-age
      // Keep the mouthpiece up through short gaps within a phrase.
      if(n.beat-prev<1.65&&beat>=prev&&age<=0)phrase=1
      prev=n.beat+n.duration
      phrase=Math.max(phrase,ease(age,-1.1,-.16)*ease(left,-1.03,-.12))
      const blowing=ease(age,-.17,.08)*ease(left,-.13,.08)
      air=Math.max(air,blowing)
      accent=Math.max(accent,ease(age,-.16,.04)*(1-ease(age,.04,.42)))
      lift=Math.max(lift,ease(age,-.47,.18)*ease(left,-.54,.07)*(n.note-60)/17)
      const press=ease(age,-.098,.009)*ease(left,-.073,.05)
      for(let k=0;k<6;k++)if(fingering[n.note]&(1<<k))pads[k]=Math.max(pads[k],press)
    }
    for(const [i,[x,y]] of seats.entries())pearls.setMatrixAt(i,pressKey.makeTranslation(x,y,.069-.004*pads[i]))
    pearls.instanceMatrix.needsUpdate=true
    const rest=1-phrase,sway=sin(beat*PI/4+.4),pulse=cos(tau*beat-.65)
    const breath=sin(beat*1.19+.9),nod=cos(PI*beat-.53)
    const gaze=.055*sin(.91*beat)+rest*(.29+.2*sin(beat*.69))
    player.pose({
      hips:[.035*sway,player.hip-.034-.005*pulse-.006*nod,-.146+.009*breath],
      body:[.067+.02*nod+.024*accent-.051*lift,.074*sway-.04,-.037*sway],
      head:[.103+.034*pulse+.029*accent-.068*lift-.061*rest,gaze,.041*breath],
      feet,footYaw:[.18,-.38],knees:[[.21,.54,.21],[-.29,.53,.16]]
    })
    player.face(beat,air)
    const lips=new T.Vector3(...player.point('MUpperLip')).lerp(new T.Vector3(...player.point('MBottomLip')),.5)
    horn.rotation.set(.239-.059*lift+.024*nod+.044*rest,.049*sway+.14*gaze,-.121+.05*sway,'YXZ')
    horn.position.set(0,1.026,-.32).applyQuaternion(horn.quaternion).negate().add(lips)
    horn.position.y-=rest*.089
    horn.position.z+=rest*.023
    horn.updateMatrix()
    const hook=point(0,.727,-.026)
    const neck=new T.Vector3(...player.point('Neck'))
    for(const side of [1,-1]){
      const i=side===1?0:3
      const start=neck.clone().add(new T.Vector3(side*.087,-.018,.033))
      link.position.lerpVectors(start,hook,.5)
      link.scale.z=start.distanceTo(hook)
      link.lookAt(hook)
      link.updateMatrix()
      strap.setMatrixAt(i?1:0,link.matrix)
      const pad=k=>(k===2?.411:.5)+.14*pads[i+k]+.095*rest
      player.arm(side,point(side*.113,i?.537:.727,-.027).toArray(),
        axis(-.29*side,-.22,1),axis(-side,-.16,-.34),
        [.45,pad(0),pad(1),pad(2),.66],[.49*side,1.01,-.19])
      player.thumb(side,axis(-side,.08,-.51))
    }
    strap.instanceMatrix.needsUpdate=true
  }
}

const cast=[['horn','horn',sax],['bass','bass',bass],['drums','kit',drums],['keys','keys',keys]]
// Leave the rigs loading while the town is built.
const loading=Promise.all(cast.map(async([role,where,play])=>{
  const [x,z,yaw]=stations[where]
  const station=new T.Group()
  station.name='Bandstand '+role
  station.position.set(x,0,z)
  station.rotation.y=yaw
  const player=await performer(station,role)
  if(role==='bass')instrument(station,upright,'Upright')
  const animate=play(player,station)
  return {station,update(score){
    animate(score)
    if(role!=='horn')player.face(score.beat)
  }}
}))

// The drum riser and keys stay on the deck. Packed flight cases occupy
// the two standing musicians' collision footprints between performances.
function flightCases(g){
  for(const name of ['bass','horn']){
    const [x,z,yaw,w,d]=stations[name]
    const h=name==='bass'?.81:.52
    const crate=place(g,new T.Group(),x,0,z,yaw)
    box(crate,0x1d1e20,0,h/2,0,w-.06,h,d-.06)
    for(const y of [.038,h*.76,h-.022])box(crate,0x858889,0,y,0,w-.04,.032,d-.04)
    for(const s of [-1,1])for(const t of [-1,1]){
      box(crate,0x909492,s*(w/2-.046),h/2,t*(d/2-.046),.048,h,.048)
      box(crate,0xc4c6c5,s*w*.28,h*.72,t*(d/2-.016),.056,.105,.021)
    }
  }
}

loading.catch(()=>{}) // Reported by the call below.

export async function musicians(scene,prefs,stageLights){
  const players=await loading
  const stage=place(scene,new CastGroup(),-32.52,upper(-32.52)+.55,6.91,PI)
  stage.name='Bandstand quartet'
  const bounds=new T.Sphere(stage.position.clone().add(new T.Vector3(0,1,0)),3.55)
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  const play=score=>{for(const p of players)p.update(score)}
  stage.add(...players.map(p=>p.station))
  const cases=instrument(scene,flightCases,'Bandstand flight cases')
  cases.position.copy(stage.position)
  cases.rotation.copy(stage.rotation)
  cases.visible=false
  const [x,z]=stations.horn
  liveAction({
    map:['Request a sax solo',-31.54,2.65,-PI/2,.06,'Bandstand'],
    point:stage.localToWorld(new T.Vector3(x,1.24,z)),radius:.65,reach:5,
    enabled:()=>!prefs.alone,
    label:()=>performanceOn(prefs)?'Request a sax solo':'Call the band for an encore',
    use({notice,play}){
      requestSolo()
      notice('Two bars for the tenor')
      play((ctx,to)=>{
        const {noise}=voices(ctx,to)
        for(const t of [0,.165,.34]){
          noise(t,1140,.11,.15)
          noise(t+.009,3150,.069,.083)
        }
      })
    },
    update:soloPlaying
  })
  play(bandScore())
  let frozen=false
  function tick(camera,reduced,range=Infinity){
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
    const {x,z}=camera.position
    const distance=bounds.center.distanceTo(camera.position)
    const visible=distance<54*range&&frustum.intersectsSphere(bounds)&&enclosure(x,z)<.48
    const playing=performanceOn(prefs)
    stageLights(playing)
    stage.visible=visible&&playing
    cases.visible=visible&&!stage.visible
    const active=stage.visible&&!reduced&&!window.pantilesCapture
    tick.near=active&&distance<28
    if(active||!frozen&&stage.visible)play(bandScore())
    frozen=stage.visible&&!active
    return active
  }
  return tick
}
