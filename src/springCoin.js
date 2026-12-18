import * as T from 'three'
import {registerAction} from './actions.js'

// The basin's water is opaque. Draw the submerged pennies in its existing
// surface pass so ripples distort their outlines and the sky reflects over them.
function pool(material,coins,wave){
  const compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>'spring basin'
  material.onBeforeCompile=shader=>{
    compile(shader)
    shader.uniforms.pennies={value:coins}
    shader.uniforms.impact={value:wave}
    shader.fragmentShader=`
      uniform vec2 pennies[${coins.length}];
      uniform vec3 impact;
      uniform mat3 normalMatrix;
    `+shader.fragmentShader.replace('#include <lights_physical_fragment>',`
      // The top cap of this one-metre cylinder maps Z to U and X to V.
      vec2 floorPoint=flow.yx-.5+.0018*vec2(h,k);
      if(impact.z>=0.){
        vec2 delta=floorPoint-impact.xy;
        float d=max(.001,length(delta));
        float crest=d-.59*impact.z+.005*sin(delta.x*17.+delta.y*27.+waterTime*3.);
        float strength=(1.-smoothstep(.01,.158,abs(crest)))*(1.-smoothstep(.17,1.22,impact.z));
        vec2 slope=delta/d*sin(crest*97.)*strength;
        normal=normalize(normal+normalMatrix*vec3(slope.x,0.,slope.y)*.19);
        floorPoint+=slope*.015;
        diffuseColor.rgb+=(.14+.06*h*k)*strength*smoothstep(.51,1.,cos(crest*97.));
      }
      for(int i=0;i<${coins.length};i++){
        vec2 diff=floorPoint-pennies[i];
        float d=length(diff);
        vec3 copper=mix(vec3(.79,.36,.104),vec3(.15,.054,.018),smoothstep(.01,.015,d));
        diffuseColor.rgb=mix(copper,diffuseColor.rgb,smoothstep(.014,.018,d));
      }
      #include <lights_physical_fragment>
    `)
  }
}

export function springCoin(parent,basin,copper){
  const centre=basin.position.clone()
  centre.y+=basin.scale.y/2
  const coins=Array.from({length:8},()=>new T.Vector2(1,1))
  const wave=new T.Vector3(0,0,-1)
  pool(basin.material,coins,wave)
  const model=new T.Group()
  const coin=new T.Mesh(new T.CylinderGeometry(.016,.016,.0024,32),copper)
  const count=18
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
    new T.MeshStandardMaterial({color:0xe9ffff,emissive:0x47696e,metalness:.37,roughness:.08}),count)
  const bead=new T.Object3D(),from=new T.Vector3(),to=new T.Vector3()
  drops.frustumCulled=false
  drops.count=0
  coin.visible=drops.visible=false
  model.add(coin,drops)
  let elapsed=Infinity,toss=0
  const flight=.65
  registerAction(parent,{
    point:centre.toArray(),radius:.55,reach:3.25,front:[0,0,1],model,label:'Toss a coin',
    map:['Toss a coin',91.75,2.697,-.524,-.66,'Chalybeate Spring'],
    use({camera}){
      // Start just inside the lower right of the view. Both ends of the
      // trajectory are fixed in the scene once the penny leaves the hand.
      const size=.43*Math.tan(camera.fov*Math.PI/360)
      from.set(Math.min(.146,size*camera.aspect*.59),-size*.78,-.43)
      model.worldToLocal(camera.localToWorld(from))
      const angle=toss*2.4,r=.112+.039*(toss%4)
      to.copy(centre)
      to.x+=r*Math.cos(angle);to.z+=r*Math.sin(angle)
      wave.z=-1
      coin.position.copy(from)
      elapsed=-flight
    },
    update(dt,{reduce,play}){
      elapsed=reduce?0:elapsed+dt
      if(elapsed<0){
        coin.visible=true
        const u=1+elapsed/flight
        coin.position.lerpVectors(from,to,u)
        coin.position.y+=4.905*flight*flight*u*(1-u)
        coin.rotation.set(.64+u*16,.41,u*3.3)
        return true
      }
      if(wave.z<0){
        wave.set(to.x-centre.x,to.z-centre.z,0)
        coins[toss++%coins.length].set(wave.x,wave.y)
        coin.visible=false
        drops.position.copy(to)
        play('splash')
      }
      const t=elapsed
      drops.visible=!reduce&&t<.43
      if(drops.visible){
        drops.count=0
        for(let i=0;i<count;i++){
          const a=i*2.4,v=1.02+.122*(i%9),r=t*(.28+.081*(i%5))
          const y=t*(v-4.905*t)
          if(y<0)continue
          bead.position.set(r*Math.cos(a),y,r*Math.sin(a))
          bead.scale.set(.008,.009+.004*Math.abs(v-9.81*t),.008)
          bead.updateMatrix()
          drops.setMatrixAt(drops.count++,bead.matrix)
        }
        drops.instanceMatrix.needsUpdate=true
      }
      wave.z=reduce||t>=1.22?-1:t
      return wave.z>=0
    }
  })
}
