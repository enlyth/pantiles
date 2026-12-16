// A florist's short-wheelbase panel van at the service entrance. Fictional
// signwriting and registration. Local +Z points towards the front bumper.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,mesh,place,box,bar,cyl,paint,buffers,PI,cos,sin,lerp,profile,ramp} from './core.js'

const sage=paint(0xb0bfaf,.371,.248),edge=paint(0x9bac9e,.38,.239)
const rubber=paint(0x202124,.792),trim=paint(0x343739,.567),seal=paint(0x121416,.816)
const steel=paint(0xb3b5ae,.348,.73),chrome=paint(0xe7e6e1,.207,.77),linen=paint(0xe3dfc3,.677)
const red=paint(0x99101a,.215,.27),reflector=paint(0xc02219,.241,.36),amber=paint(0xd66a17,.284,.315)
const clear=paint(0xcecebd,.188,.46),shade=paint(0x494f51,.758)
const glass=new T.MeshStandardMaterial({color:0x53646d,roughness:.13,metalness:.464,transparent:true,opacity:.431,depthWrite:false})
const rounded=(g,m,x,y,z,w,h,d,r,a=0)=>mesh(g,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,a)
const uf=n=>Array.from({length:n+1},(_,i)=>i/n)
const ys=[.206,.267,.341,.575,.724,.842,.942,.96,1.011,1.066,1.275,1.525,1.685,1.752,1.799,1.827,1.84]
const widths=ys.map((y,i)=>[y,[.809,.854,.869,.877,.885,.888,.886,.878,.88,.878,.864,.834,.804,.783,.754,.712,.668][i]])
const width=y=>profile(y,widths)
const rear=y=>-2.129+.013*(1-y)**2+Math.max(0,y-1.47)**2*.238
const side=(y,z)=>width(y)-.049*ramp(z,1.36,2.02)**2
const nose=u=>2.02+(1-u**2)*(.071+.028*(1+u**2+u**4+u**6))
const windZ=y=>1.36-.77*ramp(y,1.066,1.84)+.031*sin(PI*ramp(y,1.066,1.84))
const top=[[1.36,1.066],[1.58,1.017],[1.842,.939],[1.957,.883],[2.02,.814]]
const axle=[-1.42,1.29]

// Parameterised patches share the same silhouette at seams. Each patch
// selects a winding from the outward normal near its middle.
function patch(g,m,horiz,vert,point,outward,uv=()=>[0,0]){
  const p=[],i=[],t=[],w=horiz.length
  for(const [j,v] of vert.entries())for(const [k,u] of horiz.entries()){
    const n=p.length/3
    p.push(...point(u,v));t.push(...uv(u,v))
    if(j&&k)i.push(n-w-1,n-w,n,n,n-1,n-w-1)
  }
  const a=Math.floor(w/2)+Math.floor(vert.length/2)*w
  const get=k=>new T.Vector3().fromArray(p,3*k)
  const norm=get(a-w).sub(get(a-w-1)).cross(get(a-1).sub(get(a-w-1)))
  if(norm.dot(new T.Vector3(...outward))<0)i.reverse()
  return mesh(g,buffers(p,i,t),m)
}
function line(g,m,points,r=.005,n=5){
  // Uncapped tubing keeps the close-up seams continuous around corners.
  const p=[],i=[],u=[]
  const pts=points.map(a=>new T.Vector3(...a))
  const tangent=new T.Vector3(),normal=new T.Vector3(),across=new T.Vector3()
  for(let j=0;j<pts.length;j++){
    tangent.subVectors(pts[Math.min(j+1,pts.length-1)],pts[Math.max(j-1,0)]).normalize()
    if(j===0)normal.set(0,Math.abs(tangent.y)>.85?0:1,Math.abs(tangent.y)>.85?1:0)
    across.crossVectors(tangent,normal).normalize()
    normal.crossVectors(across,tangent).normalize()
    for(let k=0;k<n;k++){
      const a=2*PI*k/n,b=j*n+k,c=j*n+(k+1)%n
      const v=pts[j].clone().addScaledVector(normal,cos(a)*r).addScaledVector(across,sin(a)*r)
      p.push(v.x,v.y,v.z);u.push(k/n,j)
      if(j)i.push(b-n,c-n,b,c-n,c,b)
    }
  }
  mesh(g,buffers(p,i,u),m)
}

function artwork(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  c.textAlign='center';c.textBaseline='middle'
  draw(c,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}
function lettering(back){
  const map=artwork(1024,back?1024:416,(c,w,h)=>{
    if(back){
      const age=c.createLinearGradient(0,0,0,h)
      age.addColorStop(0,'#fff');age.addColorStop(.74,'#fff');age.addColorStop(.95,'#efece7');age.addColorStop(1,'#c3bcb4')
      c.fillStyle=age;c.fillRect(0,0,w,h)
    }
    c.translate(back?313:w/2,back?320:202)
    if(back)c.scale(.684,.861)
    c.fillStyle=c.strokeStyle='#243d33'
    c.lineCap='round'
    // The leaves, stems and pendant buds are painted onto the pressed
    // metal with the lettering. The offset leaves fit by the door seam.
    function sprig(x,y,d){
      c.save();c.translate(x,y);c.scale(d,1)
      c.lineWidth=4
      c.beginPath();c.moveTo(0,71);c.bezierCurveTo(52,48,18,1,98,-73);c.stroke()
      for(const [u,v,a,r] of [[24,50,-1.94,39],[34,25,.21,48],[44,2,-1.72,45],
        [62,-23,-.014,43],[78,-51,-1.38,29]]){
        c.save();c.translate(u,v);c.rotate(a)
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.4,-15,r*.7,-10,r,0)
        c.bezierCurveTo(r*.8,2,r*.49,14,0,0);c.fill();c.restore()
      }
      for(const [x,y] of [[99,-74],[113,-68],[113,-85]]){
        c.beginPath();c.arc(x,y,5,0,PI*2);c.fill()
      }
      c.restore()
    }
    if(back){
      // The left leaf carries the shop name clear of the shut line.
      // A little hand-painted bunch fills the narrower right hand leaf.
      c.save();c.translate(650,137);c.scale(1.89,1.53)
      for(const angle of [-.907,-.539,-.191]){
        c.save();c.rotate(angle)
        sprig(0,-70,1)
        c.restore()
      }
      c.beginPath();c.moveTo(-25,18);c.lineTo(10,-19);c.stroke()
      c.beginPath();c.moveTo(0,0);c.lineTo(14,25);c.stroke()
      c.restore()
      for(const s of [-1,1]){
        c.save();c.translate(0,58);c.scale(.36,.384);sprig(0,-468,s);c.restore()
      }
    }else for(const s of [-1,1])sprig(s*310,-17,s)
    c.font='italic 96px Georgia,serif'
    c.fillText('The Pantiles',0,-51,582)
    c.font='bold 37px Georgia,serif'
    c.fillText('F I N E   F L O W E R S',0,33,536)
    c.font='22px Georgia,serif'
    c.fillText('R O Y A L    T U N B R I D G E    W E L L S',0,98,359)
    c.lineWidth=2
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(s*201,96);c.lineTo(s*264,96);c.stroke()
    }
  })
  const m=sage.clone()
  m.map=map
  return m
}
function registration(g,z,y,front){
  const base=place(g,group(),0,y,z,front?0:PI)
  rounded(base,seal,0,0,0,.548,.139,.034,.015)
  const map=artwork(512,116,(c,w,h)=>{
    c.fillStyle=front?'#f6f4ee':'#ffbc19';c.fillRect(0,0,w,h)
    c.font='bold 96px Arial,sans-serif'
    c.fillStyle='#101013';c.fillText('TW18 FLR',w*.5,h*.546,w*.912)
    for(const x of [16,496]){
      c.beginPath();c.arc(x,h*.5,3.3,0,PI*2);c.fill()
    }
  })
  mesh(base,new T.PlaneGeometry(.521,.114),new T.MeshStandardMaterial({map,roughness:.396}),0,0,.019)
}

function arch(g,s,z){
  const path=[[-.384,.214],[-.375,.337]]
  for(const u of uf(16))path.push([-.368*cos(PI*u),.35+.352*sin(PI*u)])
  path.push([.375,.337],[.384,.214])
  // Return the lip into the wheel well and darken the inside.
  for(const [m,a,b] of [[seal,.582,.863],[edge,.863,.89]]){
    patch(g,m,path,[a,b],([dz,y],x)=>[s*x,y,z+dz],[0,-1,0])
  }
  const points=path.map(([dz,y])=>[s*(side(y,z+dz)+.005),y,z+dz])
  line(g,edge,points,.016,5)
  return path.map(([dz,y])=>[z+dz,y])
}

function sidePanel(g,s,print){
  const edgeZ=.163
  const x=(y,z,d=0)=>s*(side(y,z)+d)
  const cols=[[-2.043,.214],[-1.877,.214],...arch(g,s,axle[0]),[-.94,.214],[-.624,.214],
    [0,.214],[.43,.214],[.79,.214],...arch(g,s,axle[1]),[1.842,.214],[1.957,.214],[2.02,.214]]
  const flank=patch(g,sage,cols,[0,.059,.211,.461,.778,.857,.882,.948,1],([z0,base],v)=>{
    const y=lerp(base,profile(z0,top),v)
    const z=z0===-2.043?rear(y)+.086:z0
    return [x(y,z),y,z]
  },[s,0,0])
  // Road dust at the sill and a light salt line around each arch.
  const positions=flank.geometry.attributes.position,colors=[]
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i),z=positions.getZ(i)
    const d=Math.min(...axle.map(a=>Math.hypot(y-.305,z-a)))
    const dust=.18*ramp(y,.665,.221)+.086*ramp(d,.526,.315)
    colors.push(1-dust*.85,1-dust,1-dust*1.18)
  }
  flank.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const signZ=(u,y)=>lerp(rear(y)+.086,edgeZ,u)
  const sign=(u,y)=>{
    const z=signZ(u,y)
    const du=Math.max(0,Math.abs(u-.5)-.4),dv=Math.max(0,Math.abs(y-1.393)-.217)
    const press=.021*ramp(Math.hypot(du*2.22,dv),.114,.075)
    return [x(y,z,-press),y,z]
  }
  const us=[0,.042,.052,.064,.074,.086,.104,.124,.266,.5,.734,.876,.896,.914,.926,.936,.948,.958,1]
  const levels=[1.066,1.081,1.101,1.113,1.128,1.199,1.275,1.397,1.525,1.58,1.664,1.684,1.712,1.735,1.752,1.799,1.827,1.84]
  patch(g,print,us,levels,sign,[s,0,0],(u,y)=>[s===1?1-u:u,ramp(y,1.066,1.742)])
  const seam=(z,y)=>[x(y,z,.002),y,z]
  // Cargo and cabin doors, rubbing strips, sliding door track, fuel cap.
  const cuts=[.319,.692,.942,.96,1.066,1.275,1.525,1.685,1.752,1.786]
  line(g,seal,cuts.map(y=>seam(.128,y)),.006)
  line(g,seal,[seam(.128,.319),seam(.201,.292),seam(.742,.292),seam(.843,.372),seam(.922,.554),
    seam(1.016,.678),seam(1.22,.758),seam(1.264,.844),seam(1.265,1.078)],.006)
  line(g,seal,[seam(-1.066,.324),seam(-1.112,.541),seam(-1.277,.716),seam(-1.283,.941)],.005)
  line(g,seal,[seam(.126,.316),seam(-1.064,.316)],.005)
  rounded(g,trim,x(.529,-.059,.009),.529,-.063,.044,.119,1.828,.021)
  box(g,seal,x(.583,0,.029),.584,-.063,.007,.012,1.764)
  box(g,rubber,x(.531,.126,.039),.529,.126,.007,.124,.011)
  rounded(g,trim,x(.98,-1.28,.001),.98,-1.38,.035,.047,1.124,.015)
  box(g,seal,x(.982,-1.33,.019),.982,-1.385,.009,.019,1.034)
  for(const h of [-.066,.326]){
    rounded(g,edge,x(.947,h,.001),.946,h,.026,.073,.213,.01)
    rounded(g,trim,x(.946,h,.025),.946,h,.047,.042,.186,.018)
  }
  rounded(g,amber,x(.914,1.418,.002),.914,1.419,.025,.032,.092,.011)
  if(s<0){
    for(const [r,m,d] of [[.082,trim,.002],[.077,edge,.006]])cyl(g,m,x(.811,-.951,d),.813,-.954,r,r,.016,20).rotation.z=PI/2
  }
  box(g,trim,s*.801,.174,-.066,.112,.067,1.931)

  const spans=[0,.032,.062,.086,.218,.494,.781,.903,.941,.963,1]
  const cabY=[1.066,1.091,1.112,1.275,1.523,1.628,1.711,1.733,1.754,1.798,1.827,1.84]
  function cab(u,y){
    const z=lerp(edgeZ,windZ(y),u)
    return [x(y,z),y,z]
  }
  for(const a of [0,1])patch(g,sage,a?[.903,.951,1]:[0,.032,.062],cabY,cab,[s,0,0])
  for(const v of [[1.066,1.091],[1.733,1.754,1.798,1.827,1.84]]){
    patch(g,sage,[.062,.903],v,cab,[s,0,0])
  }
  patch(g,glass,spans.slice(2,8),cabY.slice(1,8),cab,[s,0,0])
  for(const u of [.062,.903])line(g,seal,cabY.slice(1,8).map(y=>cab(u,y)),.023,7)
  for(const y of [1.091,1.733])line(g,seal,[cab(.062,y),cab(.903,y)],.023,7)
  const darkTri=[cab(.67,1.097),cab(.905,1.097),cab(.902,1.366)]
  mesh(g,buffers(darkTri.flat(),s>0?[0,2,1]:[0,1,2],[0,0,1,0,0,1]),trim)
  line(g,trim,[cab(.68,1.097),cab(.904,1.346)],.016)
  bar(g,trim,[s*.865,1.131,1.098],[s*.957,1.17,1.07],.037)
  const mirror=place(g,group(),s*.951,1.218,1.073,.297*s)
  rounded(mirror,trim,0,0,0,.158,.198,.107,.042)
  rounded(mirror,steel,0,0,-.056,.129,.161,.023,.01)
}

const backU=uf(24).map(v=>v*2-1)
function stern(u,y){
  const x=(width(y)-.078)*u
  let z=rear(y)-.029*(1-u**4)
  const inset=Math.max(Math.abs(u)-.858,1.017-y,y-1.687)
  z+=.016*ramp(inset,.004,-.024)
  return [x,y,z]
}
function shell(g){
  const print=lettering(false)
  for(const s of [-1,1]){
    sidePanel(g,s,print)
    patch(g,sage,uf(7),ys,(u,y)=>[s*(width(y)-.078+.078*cos(u*PI/2)),y,rear(y)+.086-.086*sin(u*PI/2)],[s,0,-1])
  }
  const rearY=[...ys,1.021,1.049,1.649,1.688,1.704].sort((a,b)=>a-b)
  patch(g,lettering(true),backU,rearY,stern,[0,0,-1],(x,y)=>[(1-x)/2,ramp(y,.206,1.84)])
  // Curved bonnet, front partition, front glass, then the full roof panel.
  const hood=(u,z)=>{
    const s=ramp(z,1.36,2.02),y=profile(z,top)
    const h=(1-u*u)*sin(PI*s)*.035
    return [u*side(y,z),y+h,z+s*(nose(u)-2.02)]
  }
  const cowl=[1.36,1.58,1.842,1.957,2.02]
  const wind=(u,y)=>[u*width(y),y,windZ(y)+.051*(1-u*u)*ramp(y,1.066,1.139)*ramp(y,1.84,1.739)]
  patch(g,sage,backU,cowl,hood,[0,1,0])
  patch(g,edge,backU,[.212,.535,.679,.75,.814],(u,y)=>[u*side(y,2.02),y,nose(u)],[0,0,1])
  const glassY=[1.098,1.122,1.239,1.486,1.626,1.709,1.754]
  for(const [u,m] of [[[-1,-.965,-.903],sage],[[.903,.965,1],sage],[backU.map(u=>u*.903),glass]]){
    patch(g,m,u,glassY,wind,[0,0,1])
  }
  for(const heights of [[1.066,1.098],[1.754,1.797,1.827,1.84]])patch(g,sage,backU,heights,wind,[0,0,1])
  for(const u of [-.903,.903])line(g,trim,glassY.map(y=>wind(u,y)),.022,7)
  for(const y of [1.098,1.754])line(g,trim,backU.map(u=>wind(u*.903,y)),.021,6)
  for(const s of [-1,1]){
    line(g,trim,cowl.map(z=>hood(.723*s,z)),.0049)
    const start=s<0?-.78:-.01
    bar(g,seal,wind(start+.531,1.099),wind(start+.342,1.146),.013)
    line(g,seal,uf(5).map(k=>{const [x,y,z]=wind(start+.672*k,1.15-.022*k);return [x,y,z+.014]}),.012)
  }

  const upper=1.84
  const edgePts=backU.map(u=>stern(u,upper))
  for(let i=0;i<7;i++){
    const t=PI/2*(1-(i+1)/7)
    edgePts.push([width(upper)-.078+.078*cos(t),upper,rear(upper)+.086-.086*sin(t)])
  }
  edgePts.push(...backU.map(u=>wind(-u,upper)))
  for(const u of uf(7)){
    const t=u*PI/2
    edgePts.push([-width(upper)+.078-.078*cos(t),upper,rear(upper)+.086-.086*sin(t)])
  }
  patch(g,sage,edgePts,[0,.134,.42,.73,.969],([x,y,z],p)=>
    [x*(1-p),y+.056*sin(PI/2*Math.sqrt(p)),lerp(z,-.69,p)],[0,1,0])
  // Finish the crown with a single fan, avoiding zero-area triangles.
  const crown=[0,1.896,-.69],fan=[],uv=[0,0]
  for(let i=0;i<edgePts.length;i++){
    const [x,,z]=edgePts[i]
    crown.push(x*.031,1.895983,lerp(z,-.69,.969));uv.push(0,0)
    if(i)fan.push(0,i+1,i)
  }
  mesh(g,buffers(crown,fan,uv),sage)
  for(const s of [-1,1])rounded(g,edge,s*.541,1.869,-.701,.035,.021,2.293,.008)
  box(g,seal,0,.228,0,1.267,.094,4.16)
  box(g,rubber,0,.328,-1.914,1.604,.163,.387)
  box(g,rubber,0,.327,1.866,1.604,.17,.383)
  box(g,trim,0,.331,-.11,1.668,.209,1.857)
}

function barnDoors(g){
  const pen=(u,y,d=.005)=>{
    const [x,v,z]=stern(u,y)
    return [x,v,z-d]
  }
  for(const s of [-1,1]){
    // The two leaves run between the tail-lamp pods. The larger near-side
    // leaf carries the registration, number-plate lights and the latch.
    const split=-.124
    const outer=ys.filter(y=>y>.402&&y<1.761)
    line(g,seal,[pen(.792*s,.441),pen(.844*s,.481),...outer.map(y=>pen(.844*s,y)),
      pen(.798*s,1.771),pen(.746*s,1.793),pen(split,1.793)],.0048)
    line(g,seal,uf(10).map(t=>pen(lerp(.799*s,split,t),.441)),.006)
    line(g,edge,uf(9).map(t=>pen(lerp(.803*s,split,t),1.016,.009)),.009)
    for(const y of [.614,1.638]){
      const [x,v,z]=pen(.868*s,y,.016)
      rounded(g,edge,x,v,z,.076,.079,.04,.009)
      cyl(g,trim,x,v,z-.014,.019,.019,.091,8)
    }
    const lamp=place(g,group(),s*.773,.902,-2.094,-s*.343)
    rounded(lamp,rubber,0,0,.002,.173,.667,.123,.041)
    rounded(lamp,red,0,.002,-.032,.154,.655,.109,.035)
    rounded(lamp,clear,0,.016,-.039,.156,.169,.114,.029)
    rounded(lamp,amber,0,.055,-.072,.137,.054,.058,.023)
    for(const y of [-.201,.214]){
      rounded(lamp,reflector,0,y,-.064,.124,.129,.071,.024)
      for(let j=-2;j<=2;j++)box(lamp,red,0,y+.017*j,-.101,.094,.006,.004)
    }
  }
  line(g,seal,[.443,.822,.942,1.009,1.041,1.512,1.645,1.687,1.752,1.789].map(y=>pen(-.124,y,.005)),.005)
  rounded(g,seal,.055,.917,-2.165,.156,.066,.037,.017)
  rounded(g,trim,.055,.925,-2.186,.179,.039,.032,.014)
  cyl(g,steel,-.137,.914,-2.166,.016,.016,.017,9).rotation.x=PI/2
  rounded(g,trim,.301,.743,-2.157,.601,.067,.074,.023)
  for(const x of [.136,.468])box(g,linen,x,.718,-2.181,.102,.027,.018)
  const plate=place(g,group(),.301,0,0)
  registration(plate,-2.165,.611,false)
  rounded(g,seal,.103,1.759,-2.113,.3,.056,.047,.022)
  rounded(g,red,.103,1.759,-2.13,.282,.037,.029,.013)
  rounded(g,trim,0,.329,-2.079,1.76,.281,.265,.079)
  rounded(g,rubber,0,.463,-2.109,1.422,.045,.206,.021)
  for(let j=-7;j<=7;j++)box(g,trim,j*.085,.484,-2.122,.051,.009,.146)
  for(const s of [-1,1]){
    rounded(g,trim,.812*s,.381,-2.021,.156,.367,.294,.054)
    rounded(g,red,.685*s,.287,-2.205,.128,.039,.017,.007)
    for(const x of [.27,.529])cyl(g,rubber,x*s,.354,-2.211,.014,.014,.012,9).rotation.x=PI/2
  }
  bar(g,steel,[-.492,.21,-1.883],[-.492,.169,-2.163],.032,9)
  bar(g,seal,[-.492,.167,-2.161],[-.492,.167,-2.166],.024,9)
}

function frontEnd(g){
  rounded(g,trim,0,.409,2.038,1.758,.423,.324,.114)
  rounded(g,seal,0,.408,2.177,1.111,.321,.061,.029)
  for(const y of [.292,.339,.387,.44,.487,.532])box(g,trim,0,y,2.21,1.052,.018,.016)
  registration(g,2.218,.474,true)
  rounded(g,seal,0,.704,2.117,.886,.168,.062,.029)
  for(const y of [.664,.705,.746])box(g,steel,0,y,2.148,.854,.021,.011)
  for(const s of [-1,1]){
    const lamp=place(g,group(),s*.628,.713,2.043,.326*s)
    lamp.rotation.z=.088*s
    rounded(lamp,trim,0,.004,.007,.416,.203,.158,.058)
    rounded(lamp,clear,0,.01,.022,.407,.188,.164,.055)
    for(const u of [-.082,.049]){
      cyl(lamp,chrome,u*s,.01,.105,.054,.054,.012,12).rotation.x=PI/2
      cyl(lamp,linen,u*s,.01,.113,.028,.028,.012,10).rotation.x=PI/2
    }
    rounded(lamp,amber,.157*s,.005,.086,.051,.102,.034,.015)
    const fog=place(g,group(),s*.686,.365,2.183,.119*s)
    cyl(fog,seal,0,0,0,.073,.073,.059,16).rotation.x=PI/2
    cyl(fog,clear,0,0,.028,.056,.052,.028,16).rotation.x=PI/2
    rounded(g,trim,.792*s,.436,1.957,.167,.346,.408,.061)
  }
}

function wheel(g,x,z){
  const hub=place(g,group(),x,.305,z,x<0?-PI/2:PI/2)
  const ring=(m,sections)=>{
    patch(hub,m,uf(24),sections,(u,[r,v])=>[r*cos(2*PI*u),r*sin(2*PI*u),v],[0,0,1])
  }
  // Tyre section, separate rolled lip, dished steel wheel and hub cover.
  patch(hub,rubber,uf(32),[[.182,-.084],[.253,-.105],[.294,-.093],[.305,-.076],
    [.305,.076],[.294,.094],[.264,.105],[.219,.104],[.199,.092],[.182,.087]],
    (u,[r,v])=>[r*cos(2*PI*u),r*sin(2*PI*u),v],[-1,0,0])
  ring(steel,[[.078,.103],[.123,.084],[.156,.071],[.178,.079],[.182,.098],[.194,.098],[.201,.081]])
  const face=(m,r,h,b,n=16)=>cyl(hub,m,0,0,h,r,r,b,n).rotation.x=PI/2
  face(trim,.173,.012,.121,22)
  face(trim,.091,.096,.04)
  face(steel,.057,.116,.017)
  face(shade,.044,.125,.011)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    const disc=mesh(hub,new T.CircleGeometry(.023,8),seal,.144*cos(a),.144*sin(a),.082)
    disc.scale.y=.763;disc.rotation.z=a-PI/2
  }
  for(let i=0;i<5;i++){
    const a=i*PI*.4
    cyl(hub,steel,.067*cos(a),.067*sin(a),.117,.012,.012,.021,6).rotation.x=PI/2
  }
  mesh(hub,new T.TorusGeometry(.212,.006,4,24),trim,0,0,.103)
  box(hub,rubber,0,-.294,0,.16,.022,.151)
}
function cabin(g){
  box(g,shade,0,1.047,.04,1.497,1.394,.176)
  box(g,seal,0,1.443,.134,1.471,.443,.027)
  for(const s of [-1,1]){
    const seat=place(g,group(),s*.393,0,.542)
    rounded(seat,shade,0,.633,.091,.518,.176,.522,.078)
    rounded(seat,trim,0,.988,-.139,.54,.737,.155,.074).rotation.x=-.096
    rounded(seat,shade,0,1.025,-.052,.367,.544,.085,.042).rotation.x=-.096
    for(const k of [-1,1])cyl(seat,steel,k*.087,1.349,-.172,.016,.016,.132,7)
    rounded(seat,trim,0,1.466,-.173,.318,.192,.157,.071)
    bar(seat,rubber,[s*.291,1.454,-.112],[s*.173,.724,.094],.023)
  }
  rounded(g,trim,0,.954,1.218,1.651,.246,.488,.112)
  rounded(g,seal,-.402,1.056,1.108,.446,.189,.259,.084)
  const wheel=place(g,group(),-.403,1.042,.902)
  wheel.rotation.x=.496
  mesh(wheel,new T.TorusGeometry(.181,.019,6,24),trim)
  for(const a of [0,PI,1.5*PI])bar(wheel,rubber,[0,0,0],[.176*cos(a),.176*sin(a),0],.019,6)
  cyl(wheel,trim,0,0,.04,.062,.078,.141,12).rotation.x=PI/2
  bar(g,rubber,[0,1.723,.691],[0,1.618,.603],.014)
  rounded(g,trim,0,1.615,.615,.229,.075,.051,.023,-.096)
}

export function deliveryVan(){
  const van=group()
  van.name='Market Street florist delivery'
  shell(van)
  for(const z of axle)for(const x of [-.757,.757])wheel(van,x,z)
  barnDoors(van)
  frontEnd(van)
  cabin(van)
  return van
}
