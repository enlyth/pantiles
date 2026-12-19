import * as T from 'three'
import {propVisibility} from './propVisibility.js'
import {CastGroup} from './performer.js'

// Props are built before their containing shop or street is positioned.
// Keep local anchors on the source tree only until batching is done.
const pending=new WeakMap(),targets=[]
export function registerAction(parent,action){
  if(!pending.has(parent))pending.set(parent,[])
  pending.get(parent).push(action)
}
export function mountActions(world,scene){
  targets.length=0
  world.traverse(parent=>{
    const specs=pending.get(parent)
    if(!specs)return
    for(const spec of specs){
      let frame
      if(spec.model){
        frame=new CastGroup()
        frame.matrixAutoUpdate=false
        frame.matrix.copy(parent.matrixWorld)
        frame.add(spec.model)
        scene.add(frame)
      }
      const point=new T.Vector3(...spec.point).applyMatrix4(parent.matrixWorld)
      const front=spec.front&&new T.Vector3(...spec.front).transformDirection(parent.matrixWorld)
      targets.push({...spec,point,front,frame})
    }
  })
  return propVisibility(targets,scene)
}
// Animated residents already belong to the live scene and can move their
// world-space target along with them.
export function liveAction(spec){targets.push(spec)}

export function interactions(camera,prefs,sound,ui,walk){
  const prompt=document.getElementById('action'),caption=prompt.querySelector('span')
  const marker=prompt.querySelector('i')
  const dir=new T.Vector3(),offset=new T.Vector3(),screen=new T.Vector3()
  const ray=new T.Raycaster(),mouse=new T.Vector2()
  let nearby=null
  const tried=new Set()
  // One map destination can introduce a repeated activity such as sitting.
  const stops=[...new Set(targets.map(t=>t.map).filter(Boolean))].sort((a,b)=>b[1]-a[1])
  const canVisit=stop=>targets.some(t=>t.map===stop&&(!t.enabled||t.enabled()))
  for(const item of targets){
    item.context={camera,get reduce(){return prefs.reduce},
      // A jump across town can happen while a print or dice roll finishes.
      notice:text=>{if(item.point.distanceToSquared(camera.position)<36)ui.notice(text)},
      sit:()=>walk.sit(item.point,item.front),play:cue=>sound.effect?.(cue,item.point)}
  }
  function available(item){
    offset.subVectors(item.point,camera.position)
    return offset.lengthSq()<=item.reach**2&&(!item.front||offset.dot(item.front)<-.1)&&
      (!item.enabled||item.enabled())
  }
  // Prefer the closest angular match when several objects share a counter.
  // Give a direct hit priority over a nearby object at the edge of the view.
  function pick(direction,allowHint){
    let best=null,score=Infinity
    for(const item of targets){
      if(!available(item))continue
      const along=offset.dot(direction)
      if(along<=0)continue
      const d=offset.lengthSq(),miss=Math.max(0,d-along*along)
      const hit=miss<=item.radius**2
      if(!hit&&!allowHint)continue
      const rank=(hit?0:2)+miss/d
      if(rank>=score)continue
      if(allowHint){
        screen.copy(item.point).project(camera)
        if(Math.abs(screen.x)>.98||Math.abs(screen.y)>.93)continue
      }
      best=item;score=rank
    }
    return best
  }
  function trigger(item){
    if(walk.seated){walk.stand();return true}
    if(!item)return false
    if(item.active)return true
    ui.interact();walk.cancel()
    item.use(item.context)
    if(item.map)tried.add(item.map)
    item.active=!!item.update
    prompt.hidden=true
    ui.refresh()
    return true
  }
  function use(x,y){
    camera.updateMatrixWorld()
    ray.setFromCamera(mouse.set(2*x/innerWidth-1,1-2*y/innerHeight),camera)
    return trigger(pick(ray.ray.direction,false))
  }
  prompt.onclick=()=>{
    if(walk.seated||nearby&&available(nearby))trigger(nearby)
    document.getElementById('scene').focus()
  }
  function tick(dt){
    let changed=false
    for(const item of targets){
      if(item.active){
        item.active=item.update(dt,item.context)
        changed=true
      }
    }
    camera.getWorldDirection(dir)
    nearby=walk.seated?null:pick(dir,true)
    if(!walk.seated&&(!nearby||nearby.active)){
      if(!prompt.hidden)prompt.hidden=true
      return changed
    }
    let label='Stand up',focused=true
    if(nearby){
      offset.subVectors(nearby.point,camera.position)
      focused=offset.lengthSq()-offset.dot(dir)**2<=nearby.radius**2
      label=typeof nearby.label==='function'?nearby.label():nearby.label
      screen.copy(nearby.point).project(camera)
      marker.style.left=(1+screen.x)*50+'%'
      marker.style.top=(1-screen.y)*50+'%'
    }
    if(caption.textContent!==label)caption.textContent=label
    prompt.classList.toggle('focused',focused)
    if(marker.hidden!==walk.seated)marker.hidden=walk.seated
    if(prompt.hidden)prompt.hidden=false
    return changed
  }
  return {tick,use,stops,tried,canVisit}
}
