import * as T from 'three'
import {box,bar,cyl,mesh,group,place,paint,PI,sin,cos} from './core.js'
import {registerAction} from './actions.js'
import {clockHands} from './liveClock.js'
import {artCanvas} from './mobile.js'

const ease=t=>t*t*(3-2*t)
function note(ctx,to,delay,hz,length,volume,wave='sine',hold=0){
  const o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+delay
  o.type=wave;o.frequency.value=hz
  a.gain.setValueAtTime(0,t)
  a.gain.linearRampToValueAtTime(volume,t+.004)
  a.gain.setValueAtTime(volume,t+.005+hold)
  a.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(a);a.connect(to)
  o.start(t);o.stop(t+length)
}
// Ratchet impacts spread out as the axle loses speed.
function ratchet(ctx,to,n,duration,hz){
  for(let i=0;i<n;i++){
    const delay=duration*(1-Math.sqrt(1-i/n))
    note(ctx,to,delay,hz*(1+.07*sin(41*i)),.034,.042*(1-i/n),'triangle')
  }
}

export function windClock(g){
  const model=group()
  const gold=new T.MeshStandardMaterial({color:0xffcf6e,roughness:.34,metalness:.38,
    emissive:0xffcf6e,emissiveIntensity:0})
  for(const side of [-1,1]){
    const face=place(model,group(),side*.174,4.26,.622,side*PI/2)
    function hand(length,z){
      const shape=new T.Shape()
      shape.moveTo(-.008,-.032)
      shape.lineTo(.008,-.032);shape.lineTo(.008,.114);shape.lineTo(.016,.147)
      shape.lineTo(0,length);shape.lineTo(-.016,.147);shape.lineTo(-.008,.114)
      return mesh(face,new T.ShapeGeometry(shape),gold,0,0,z)
    }
    clockHands(hand(.222,0),hand(.294,.005))
    cyl(face,gold,0,0,.01,.021,.021,.009,14).rotation.x=PI/2
  }
  const notes=[659,523,587,392],start=.73,interval=.28
  let t=0
  registerAction(g,{
    model,point:[0,4.26,.622],radius:.69,reach:5.4,range:64,label:'Chime the quarter',
    map:['Chime the quarter',61.24,-2.32,2.61,.6,'Pantiles Clock'],
    use({play}){
      t=0
      play((ctx,to)=>{
        ratchet(ctx,to,14,.74,1220)
        for(const [i,hz] of notes.entries()){
          for(const [ratio,v] of [[1,.12],[2.01,.055],[3.12,.021]])
            note(ctx,to,start+interval*i,hz*ratio,1.66,v)
        }
      })
    },
    update(dt,{reduce}){
      t+=dt
      // Let the hands catch the light with each note, without moving
      // either face away from the real time.
      const beat=(t-start)/interval
      gold.emissiveIntensity=!reduce&&beat>=0&&beat<notes.length ? .75*(1-beat%1)**3 : 0
      return beat<notes.length
    }
  })
}

export function frontWheel(bike){
  const model=group(),spokes=place(model,group(),.535,.345,0)
  const steel=paint(0x929590,.36,.62)
  const wires=new T.InstancedMesh(new T.CylinderGeometry(.00265,.00265,.588,4),steel,10)
  for(let i=0;i<10;i++)wires.setMatrixAt(i,new T.Matrix4().makeRotationZ(PI*i/10))
  spokes.add(wires)
  for(const s of [-1,1]){
    box(spokes,0xf9a323,0,s*.227,0,.078,.032,.013)
    box(spokes,0xffdd7d,0,s*.227,0,.068,.018,.016)
  }
  let t,start
  registerAction(bike,{
    model,point:[.535,.345,0],radius:.48,reach:2.9,label:'Spin the wheel',
    map:['Spin the wheel',-41.22,50.92,PI,-.624,'Cycle stand'],
    use({play}){
      start=spokes.rotation.z;t=0
      play((ctx,to)=>ratchet(ctx,to,29,2.74,1860))
    },
    update(dt,{reduce}){
      t=Math.min(1,t+dt/2.74)
      spokes.rotation.z=start-(reduce?.58:PI*7.32)*(1-(1-t)**2)
      return t<1
    }
  })
}

export function parkingTicket(machine){
  const model=group()
  const canvas=artCanvas(256,320),c=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const paper=new T.MeshStandardMaterial({map,side:T.DoubleSide})
  const slip=mesh(model,new T.PlaneGeometry(.157,.199),paper,0,.856,.19)
  slip.rotation.x=-1.28
  let t=0,ticket=0
  function print(){
    c.fillStyle='#fff8de';c.fillRect(0,0,256,320)
    c.fillStyle='#254d62';c.fillRect(0,0,256,62)
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 29px Arial'
    c.fillText('THE PANTILES',128,42)
    c.fillStyle='#142e3b';c.fillText('PARKING',128,106)
    c.font='bold 52px monospace';c.fillText(String(++ticket).padStart(5,'0'),128,183)
    c.font='21px Arial';c.fillText('DISPLAY IN WINDOW',128,221)
    for(let x=25;x<230;x+=5)c.fillRect(x,247,1+(x*ticket)%4,42)
    map.needsUpdate=true
  }
  registerAction(machine,{
    model,point:[0,1.17,.25],radius:.59,reach:2.85,front:[0,0,1],label:'Print a ticket',
    map:['Print a ticket',-47.658,69.395,-1.178,-.353,'Car park'],
    use({play}){
      t=0;print()
      play((ctx,to)=>{
        note(ctx,to,0,1130,.145,.064)
        for(let i=0;i<8;i++)note(ctx,to,.21+i*.066,282+i%2*63,.071,.049,'triangle')
        note(ctx,to,.79,825,.06,.056,'triangle')
      })
    },
    update(dt,{reduce}){
      t+=dt
      const feed=reduce?1:Math.min(1,Math.max(0,t-.2)*1.7)
      slip.position.set(0,.852-.052*feed,.125+.22*feed)
      return t<.81
    }
  })
}

export function vanHorn(van){
  const model=group(),lit=new T.MeshBasicMaterial({color:0xffbe3b})
  for(const s of [-1,1]){
    const rear=place(model,group(),s*.773,.902,-2.094,-s*.343)
    box(rear,lit,0,.055,-.103,.126,.047,.006)
    const front=place(model,group(),s*.628,.713,2.043,.326*s)
    front.rotation.z=.088*s
    box(front,lit,.157*s,.005,.106,.043,.088,.005)
  }
  let t=0
  model.visible=false
  registerAction(van,{
    model,point:[0,.96,-2.184],radius:.91,reach:3.9,front:[0,0,-1],label:'Beep the van',
    map:['Beep the van',53.46,35.77,-1.51,-.23,'Florist delivery'],
    use({play}){
      t=0
      play((ctx,to)=>{
        for(const delay of [0,.29])for(const hz of [371,462]){
          note(ctx,to,delay,hz,.192,.058,'sawtooth',.098)
          note(ctx,to,delay,hz*2,.191,.028,'sine',.094)
        }
      })
    },
    update(dt,{reduce}){
      t+=dt
      model.visible=t<.83&&(reduce||t<.29||t>.54)
      return t<.83
    }
  })
}

// Four folded paper sails meet at a brass drawing pin. Use the actual
// fold to catch light on alternate faces as the paper wheel accelerates.
export function pinwheel(pot){
  const model=group()
  const blades=place(model,group(),0,1.215,.268)
  bar(pot,0xbd8d57,[0,.52,.214],[0,1.266,.214],.01)
  cyl(pot,paint(0xeec066,.35,.46),0,1.215,.263,.022,.022,.109).rotation.x=PI/2
  const pos=[],rgb=[]
  for(let i=0;i<4;i++){
    const a=PI*i/2,x=cos(a),y=sin(a)
    const color=new T.Color([0xc94b3f,0xe7b248,0x2b797c,0xf3dfb6][i])
    const p=[[0,0,0],[.103,-.025,-.017],[.177,.169,.004],[-.039,.128,.033],[0,0,.036]]
    for(const k of [0,1,2,0,2,3,3,2,4]){
      const [u,v,z]=p[k]
      pos.push(x*u-y*v,y*u+x*v,z)
      rgb.push(color.r,color.g,color.b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  mesh(blades,geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}))
  let t,angle
  registerAction(pot,{
    model,point:[0,1.215,.268],radius:.41,reach:2.95,label:'Blow on the pinwheel',
    map:['Spin the pinwheel',-59,.97,PI/2,-.21,'Upper Walk'],
    use({play}){
      angle=blades.rotation.z;t=0
      play((ctx,to)=>{
        const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
        noise.buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*.65),ctx.sampleRate)
        const data=noise.buffer.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*sin(PI*i/data.length)
        filter.type='bandpass';filter.frequency.value=1190
        amp.gain.value=.23
        noise.connect(filter);filter.connect(amp);amp.connect(to);noise.start()
        ratchet(ctx,to,19,2.07,830)
      })
    },
    update(dt,{reduce}){
      t=Math.min(1,t+dt/2.42)
      // Integrate a short push followed by drag, ending with zero speed.
      blades.rotation.z=angle+(reduce?.42:26)*(1-(1-t)**4*(1+4*t))
      return t<1
    }
  })
}

const menuStop=['Turn the menu',34,-4.25,PI/2,-.51,'Colonnade']
const parasolStop=['Adjust the parasol',37.7,-2.72,PI/2,.12,'Café terrace']
export function turnMenu(parent,model){
  let t,start,side=0
  registerAction(parent,{
    model,point:[0,.65,0],radius:.46,reach:2.62,range:65,label:'Turn the menu',
    map:menuStop,
    poses(capture){
      model.rotation.y=PI
      const back=capture()
      model.rotation.y=0
      return [capture(),back]
    },
    pose:()=>side,
    use({play}){
      t=0;start=model.rotation.y
      side=1-side
      play((ctx,to)=>{
        note(ctx,to,0,156,.15,.067,'triangle')
        note(ctx,to,.66,129,.17,.085,'triangle')
        note(ctx,to,.698,249,.09,.05)
      })
    },
    update(dt,{reduce}){
      t=reduce?1:Math.min(1,t+dt/.72)
      model.position.y=.093*sin(PI*t)
      model.rotation.y=start+PI*ease(t)
      if(t===1)model.rotation.y=side*PI
      return t<1
    }
  })
}

const sparGeometry=new T.CylinderGeometry(1,1,1,6)
let furled
// Rotate the full-length spars down from the ferrule. The lower sliding
// collar follows the inner brace length, as on a real café parasol.
export function foldParasol(table,cloth,iron,brass){
  const model=group()
  const fabric=cloth.geometry,geo=cloth.geometry=fabric.clone()
  const p=geo.attributes.position,open=p.array.slice()
  const collar=cyl(model,iron,0,2.156,0,.05,.05,.114)
  const ribs=new T.InstancedMesh(sparGeometry,brass,16)
  model.add(cloth,ribs)
  const rod=new T.Object3D(),up=new T.Vector3(0,1,0)
  function spar(i,a,b,r){
    rod.position.lerpVectors(a,b,.5)
    rod.scale.set(r,a.distanceTo(b),r)
    rod.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
    rod.updateMatrix()
    ribs.setMatrixAt(i,rod.matrix)
  }
  const tip=new T.Vector3(0,2.774,0),end=new T.Vector3()
  function fold(f){
    const a=.315+1.15*f,w=cos(a)/cos(.315),dy=1.481*(sin(a)-sin(.315))
    for(let i=0;i<p.count;i++){
      const x=open[3*i],y=open[3*i+1],z=open[3*i+2]
      const k=(i%7)/6
      const r=Math.hypot(x,z)/Math.sqrt(1-2*k*(1-k)*(1-Math.SQRT1_2))
      const scale=w+.055*f*sin(k*PI)
      p.setXYZ(i,x*scale,y-dy*r/1.415,z*scale)
    }
    p.needsUpdate=true;geo.computeVertexNormals()
    collar.position.y=tip.y-.855*sin(a)-Math.sqrt(.882**2-(.855*cos(a))**2)
    for(let i=0;i<8;i++){
      const x=cos(i*PI/4)*cos(a),z=sin(i*PI/4)*cos(a)
      spar(i,tip,end.set(x*1.481,tip.y-1.481*sin(a),z*1.481),.014)
      spar(i+8,collar.position,end.set(x*.855,tip.y-.855*sin(a),z*.855),.01)
    }
    ribs.instanceMatrix.needsUpdate=true
  }
  let folded=false,t=0
  fold(0)
  registerAction(table,{
    model,point:[0,1.84,0],radius:.62,reach:3.6,range:115,label:()=>folded?'Open the parasol':'Fold the parasol',
    map:parasolStop,
    poses(capture){
      fold(1)
      cloth.geometry=furled??=geo.clone()
      const closed=capture()
      fold(0)
      cloth.geometry=fabric
      const spread=capture()
      cloth.geometry=geo
      return [spread,closed]
    },
    pose:()=>Number(folded),
    use({play}){
      t=0;folded=!folded
      play((ctx,to)=>{
        ratchet(ctx,to,10,1.01,455)
        note(ctx,to,1.018,680,.139,.055,'triangle')
        note(ctx,to,1.042,287,.097,.05)
      })
    },
    update(dt,{reduce}){
      t=reduce?1:Math.min(1,t+dt/1.07)
      fold(ease(folded?t:1-t))
      return t<1
    }
  })
}
