import * as T from 'three'
import {group,place,mesh,cyl,paint,textureFile,PI} from './core.js'
import {loadShape} from './mint.js'
import {exhibit} from './shopExhibits.js'

async function figure(name,dimensions){
  const path='dogs/'+name
  const geometry=await loadShape(path,dimensions)
  const material=new T.MeshStandardMaterial({
    map:textureFile(path+'.webp'),normalMap:textureFile(path+'_n.webp',false),
    normalScale:new T.Vector2(.75,-.75),roughness:.87
  })
  const dog=group()
  mesh(dog,geometry,material)
  return dog
}
const [beagle,labrador]=await Promise.all([
  figure('beagle-dog',[.692,.642,.268]),
  figure('labrador-retriever-dog',[.827,.793,.455])
])

// Match the taper of each neck just below the ears. The brass tag hangs
// vertically even where the strap slopes down the chest.
const brass=paint(0xf5be64,.31,.46)
function collar(dog,x,y,z,slope,width,depth,color){
  const band=place(dog,group(),x,y,z)
  band.rotation.z=-slope
  const strap=cyl(band,paint(color,.52),0,0,0,width,width-.016,.033,36)
  strap.scale.z=depth/width
  for(const a of [.87,1.16,1.45]){
    const stud=place(band,group(),(width-.007)*Math.cos(a),0,(depth-.006)*Math.sin(a),-a)
    cyl(stud,brass,0,0,0,.004,.004,.005,10).rotation.z=PI/2
  }
  const tag=place(band,group(),width+.004,-.019,.021)
  tag.rotation.z=slope
  mesh(tag,new T.TorusGeometry(.01,.002,5,16),brass)
  cyl(tag,brass,0,-.026,0,.018,.018,.004,24).rotation.x=PI/2
}
collar(beagle,.111,.399,0,.51,.118,.103,0x198e82)
collar(labrador,.143,.531,-.038,.36,.127,.111,0xc23829)

// Small convex lenses over the flat eye markings catch the window light.
const lens=new T.SphereGeometry(1,16,10)
function eyes(dog,x,y,z,offset){
  for(const s of [-1,1]){
    const eye=place(dog,group(),x,y,z+s*offset,-s*.58)
    mesh(eye,lens,paint(0x673a1b,.2)).scale.set(.006,.009,.012)
    mesh(eye,lens,paint(0x100e0c,.14),.004,0,0).scale.set(.003,.006,.006)
    mesh(eye,lens,0xfff9eb,.006,.003,s*.002).scale.setScalar(.0016)
  }
}
eyes(beagle,.251,.55,0,.045)
eyes(labrador,.311,.731,-.041,.044)

const poses=[[beagle,-.59,-.267,-.53,1],[labrador,.59,-.268,-.62,-1]]
export function displayDogs(parent,y){
  for(const [model,x,z,yaw,side] of poses){
    const base=place(parent,group(),x,y,z)
    base.scale.x=side
    place(base,model.clone(),0,0,0,yaw)
  }
  const model=group(),r=.084
  const ball=place(model,group(),-.188,y+r,-.195)
  mesh(ball,new T.SphereGeometry(r,24,16),paint(0xd13e24,.68))
  for(const a of [-.49,.49]){
    const stripe=mesh(ball,new T.TorusGeometry(r*Math.cos(a),.004,5,24),0xffdb71,0,0,r*Math.sin(a))
    stripe.rotation.y=.26
    stripe.position.applyEuler(stripe.rotation)
  }
  const shade=new T.MeshBasicMaterial({color:0x172314,transparent:true,opacity:.55,depthWrite:false})
  const contact=mesh(model,new T.CircleGeometry(.072,16),shade,-.188,y+.002,-.195)
  contact.rotation.x=-PI/2
  // Successive impact intervals shrink as the felt absorbs energy.
  const times=[0,.57,.96,1.22,1.39,1.5],duration=times.at(-1)
  exhibit(parent,model,{
    map:['Bounce the squeaky ball',72.37,6.57,-1.926,-.391,'Collared'],
    point:[0,y+.254,-.195],radius:.474,duration,
    sound({tone}){
      tone(0,897,1729,.149,.058)
      tone(.091,1402,613,.119,.043)
      for(let i=1;i<times.length;i++)tone(times[i],189,81,.095,.14/i)
    },
    move(t,reverse,reduce){
      const j=times.findIndex(end=>end>t)
      const h=j>0?4.905*(t-times[j-1])*(times[j]-t):0
      const u=reduce?Number(t>.5):t/duration
      const x=(reverse?-1:1)*.188*(2*u-1)
      contact.position.x=ball.position.x=x
      ball.position.y=y+r+(reduce?0:h)
      ball.rotation.z=-x/r
      shade.opacity=reduce?.55:.55/(1+12*h)
    }
  })
}

// Paint broad body shadows and the four paw contacts in the same local
// frame as each dog. The shelf is much finer than the lighting grid.
export function felt(ctx,w,h,span){
  function shadow(x,z,w,d){
    ctx.save()
    ctx.translate(x,z);ctx.scale(w,d)
    const shade=ctx.createRadialGradient(0,0,0,0,0,1)
    shade.addColorStop(0,'#081a16bb');shade.addColorStop(1,'#081a1600')
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  ctx.fillStyle='#477d54';ctx.fillRect(0,0,w,h)
  ctx.translate(w/2,h);ctx.scale(w/span,h/.671);ctx.translate(0,.0195)
  for(const [model,x,z,yaw,side] of poses){
    ctx.save()
    ctx.translate(x,z);ctx.scale(side,1);ctx.rotate(-yaw)
    if(model===beagle){
      shadow(-.066,0,.401,.172)
      for(const s of [-1,1]){
        shadow(-.284,s*.085,.076,.054)
        shadow(.13,s*.089,.076,.054)
      }
    }else{
      shadow(-.091,-.038,.338,.233)
      for(const s of [-1,1]){
        shadow(-.055,-.047+s*.14,.103,.067)
        shadow(.149,-.044+s*.124,.102,.068)
      }
    }
    ctx.restore()
  }
}
