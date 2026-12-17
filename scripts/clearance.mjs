// Geometric QA. Run with node scripts/clearance.mjs [--step=0.05] [--strict].
// --out=screenshots --limit=20 --probe=0.036 (metres around the centreline)
// Output includes mesh names, bounds, representative coordinates and counts.
// Use --all to show near misses too. The JSON includes these in either mode.
// A strict run fails for unguarded body or eye obstructions, missing floor
// support, abrupt height changes or any access to the hidden perimeter.
// Build the same scene and navigation grid the app uses, without WebGL.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const opt=(key,value)=>process.argv.find(a=>a.startsWith('--'+key+'='))?.slice(key.length+3)??value
const step=Number(opt('step',.05))
if(!(step>=.05&&step<=.2))throw Error('Use a sample pitch of 0.05 to 0.20 metres')
const out=opt('out','screenshots')
const strict=process.argv.includes('--strict')
const config={step,probe:Number(opt('probe',Math.ceil(step*.71*1000)/1000)),eye:1.63,radius:.235}
if(!(config.probe>=.01&&config.probe<=.25))throw Error('Use a probe radius between 0.01 and 0.25 metres')
const server=await createServer({server:{host:'127.0.0.1',port:5254,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium',headless:true})
try{
  await server.listen()
  const pg=await browser.newPage()
  pg.on('pageerror',e=>console.error(e))
  await pg.route('**/clearance.html',r=>r.fulfill({contentType:'text/html',body:'<html lang="en"></html>'}))
  await pg.goto(server.resolvedUrls.local[0]+'clearance.html')
  const {image,...report}=await pg.evaluate(scan,config)
  mkdirSync(out,{recursive:true})
  writeFileSync(join(out,'clearance.png'),Buffer.from(image.split(',')[1],'base64'))
  writeFileSync(join(out,'clearance.json'),JSON.stringify(report,null,2)+'\n')
  console.log(report.stats)
  if(report.gaps.length)console.table(report.gaps.map(g=>({from:g.from.join(' '),to:g.to.join(' ')})))
  const rows=report.issues.filter(i=>i.direct||process.argv.includes('--all'))
  if(rows.length)console.table(rows.slice(0,+opt('limit',20)).map(i=>({
    test:(i.severe?'! ':'')+i.kind,x:i.x,z:i.z,strikes:i.direct,eye:i.eye,auto:i.auto,manual:i.manual,
    span:i.bbox.join(' '),subject:i.object.label
  })))
  console.log('Complete report in '+join(out,'clearance.json')+' and clearance.png')
  if(strict&&(report.stats.escaped||report.stats.unreached||report.stats.severe||report.gaps.length))process.exitCode=1
}finally{
  await browser.close()
  await server.close()
}

async function scan({step,probe,eye,radius}){
  const {world}=await import('/src/world.js')
  const {navigation,ground,perimeters}=await import('/src/ground.js')
  const {min,max,ceil,floor,round,abs,sqrt}=Math
  const started=performance.now()
  const root=world(),route=navigation(),{clearance}=route
  root.updateMatrixWorld(true)
  const built=performance.now()
  const x0=-88,z0=-29,w=ceil(206/step)+1,h=ceil(112/step)+1,n=w*h
  const X=k=>x0+(k%w)*step,Z=k=>z0+floor(k/w)*step
  const round2=v=>round(v*100)/100
  const open=new Uint8Array(n),queue=new Uint32Array(n)
  const base=new Float32Array(n),clear=new Float32Array(n)
  const support=new Float32Array(n).fill(-Infinity),supportId=new Uint32Array(n)
  const low=new Float32Array(n).fill(Infinity),high=new Float32Array(n).fill(-Infinity)
  const severity=new Uint8Array(n),owner=new Uint32Array(n),direct=new Uint8Array(n)
  const evidence=new Map()
  // A second flood fill also covers places a walker can reach by steering
  // manually along the edge of a collider, outside the coarser A* cells.
  let roof=-Infinity,cellar=Infinity
  let tail=1,automatic=0,escaped=0,manual=0
  const {home:[startX,startZ]}=await import('/src/walkMap.js')
  const home=round((startX-x0)/step)+w*round((startZ-z0)/step)
  queue[0]=home;open[home]=2
  const adjacent=[1,-1,w,-w]
  for(let q=0;q<tail;q++){
    const k=queue[q],x=X(k),z=Z(k)
    base[k]=ground(x,z)
    roof=max(roof,base[k]+eye+.55)
    cellar=min(cellar,base[k]-2)
    clear[k]=clearance(x,z)
    if(route.inside(x,z)){open[k]=3;automatic++}else manual++
    if(k<w||k>=n-w||k%w===0||k%w===w-1){escaped++;continue}
    for(let i=0;i<4;i++){
      const a=k+adjacent[i]
      if(open[a])continue
      open[a]=1
      if(clearance(X(a),Z(a))<radius-1e-7)continue
      open[a]=2;queue[tail++]=a
    }
  }
  // Every true navigation cell should also be reachable by walking. With a
  // pitch dividing 20 cm exactly, the working grid includes them all.
  let unreached=null
  const stride=round(.2/step)
  if(abs(stride*step-.2)<1e-8){
    let reached=0
    for(let j=0;j<h;j+=stride)for(let i=0;i<w;i+=stride)if(open[i+w*j]===3)reached++
    unreached=round(route.area*25)-reached
  }
  // Look for areas where a walk can reach the invisible safety net
  // before a physical obstruction. Scan just inside both polygons, grouping
  // contiguous samples so a small gap in a party wall is easy to locate.
  const gaps=[]
  for(const line of perimeters)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],len=Math.hypot(c-a,d-b)
    const ux=(c-a)/len,uz=(d-b)/len,m=ceil(len/step)
    let gap
    for(let j=0;j<=m;j++){
      const t=j*len/m
      const x=a+ux*t,z=b+uz*t
      let found
      for(const s of [-1,1]){
        const reach=s*(radius+.225+step*.73)
        const col=round((x-uz*reach-x0)/step),row=round((z+ux*reach-z0)/step)
        const k=row*w+col
        if(open[k]>=2){found=[round2(X(k)),round2(Z(k))];break}
      }
      if(!found){gap=null;continue}
      if(!gap){gap={from:found};gaps.push(gap)}
      gap.to=found
    }
  }
  const indexed=performance.now()
  const objects=[null],r2=probe*probe
  let objectCount=0,triangles=0,skip=0
  let slabMin,slabMax
  // Include support within 6 mm of a sample. A shoe easily spans the
  // 2–4 mm joints between the individually modelled flagstones and treads.
  function floorEdge(k,ax,ay,az,bx,by,bz){
    const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz
    const u=len?max(0,min(1,-(ax*dx+az*dz)/len)):0
    const x=ax+u*dx,z=az+u*dz
    if(x*x+z*z>.006**2)return -Infinity
    const d=ay+u*(by-ay)-base[k]
    return d<=.25?d:-Infinity
  }
  // For thin walls the nearest lattice sample may just miss the surface.
  // Project back onto the actual mesh along an edge within the body height
  // range, then check collision clearance at that point. This distinguishes
  // a surface we can walk through from one we can only brush against.
  let contactX,contactZ
  function strike(x,y,z,ax,ay,az,bx,by,bz,bottom,top){
    const dx=bx-ax,dy=by-ay,dz=bz-az,len=dx*dx+dz*dz
    let a=0,b=1
    if(abs(dy)<1e-8){
      if(ay<y+bottom||ay>y+top)return false
    }else{
      const u=(y+bottom-ay)/dy,v=(y+top-ay)/dy
      a=max(0,min(u,v));b=min(1,max(u,v))
      if(a>b)return false
    }
    const t=len?max(a,min(b,((x-ax)*dx+(z-az)*dz)/len)):a
    const tx=ax+t*dx,tz=az+t*dz
    if((tx-x)**2+(tz-z)**2>r2||clearance(tx,tz)<radius-1e-7)return false
    const d=ay+t*dy-ground(tx,tz)
    if(d<bottom-.0001||d>top+.0001)return false
    contactX=tx;contactZ=tz
    return true
  }
  // Clipping the triangle to a vertical range can create two more edges
  // inside the face. Check these horizontal cuts as well as the originals.
  // A vertical wall has no projected area but still crosses the eye plane.
  function cut(x,y,z,ax,ay,az,bx,by,bz,cx,cy,cz,h,bottom,top){
    const u=(h-ay)/(by-ay),v=(h-ay)/(cy-ay)
    return strike(x,y,z,ax+u*(bx-ax),h,az+u*(bz-az),
      ax+v*(cx-ax),h,az+v*(cz-az),bottom,top)
  }
  // Intersect one projected edge with a vertical cylinder. Its endpoint
  // heights bound a slice even for a perfectly vertical zero-area wall.
  function edge(ax,ay,az,bx,by,bz){
    const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz
    const d2=ax*ax+az*az
    if(len<1e-12){
      if(d2<=r2){slabMin=min(slabMin,ay,by);slabMax=max(slabMax,ay,by)}
      return
    }
    const c=-ax*dx-az*dz,det=c*c-(d2-r2)*len
    if(det<0)return
    const s=sqrt(det)
    const a=max(0,(c-s)/len),b=min(1,(c+s)/len)
    if(a>b)return
    const A=ay+(by-ay)*a,B=ay+(by-ay)*b
    slabMin=min(slabMin,A,B);slabMax=max(slabMax,A,B)
  }
  function triangle(id,positions,a,b,c,face){
    const ax=positions[a],ay=positions[a+1],az=positions[a+2]
    const bx=positions[b],by=positions[b+1],bz=positions[b+2]
    const cx=positions[c],cy=positions[c+1],cz=positions[c+2]
    const minY=min(ay,by,cy),maxY=max(ay,by,cy)
    if(minY>roof||maxY<cellar)return
    const xa=max(0,ceil((min(ax,bx,cx)-probe-x0)/step))
    const xb=min(w-1,floor((max(ax,bx,cx)+probe-x0)/step))
    const za=max(0,ceil((min(az,bz,cz)-probe-z0)/step))
    const zb=min(h-1,floor((max(az,bz,cz)+probe-z0)/step))
    if(xa>xb||za>zb)return
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az
    const den=ux*vz-uz*vx,inv=abs(den)<1e-12?0:1/den
    const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx
    // den is minus the Y component of the triangle normal.
    const floorFace=inv!==0&&den*face<=0&&den*den>.3*(nx*nx+nz*nz)
    for(let row=za;row<=zb;row++){
      const z=z0+row*step
      for(let col=xa,k=row*w+xa;col<=xb;col++,k++){
        if(open[k]<2)continue
        const y=base[k]
        if(minY>y+1.82||maxY<=y+support[k])continue
        const x=x0+col*step
        const rx=x-ax,rz=z-az
        const u=(rx*vz-rz*vx)*inv,v=(ux*rz-uz*rx)*inv
        const centred=inv!==0&&u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001
        const at=ay+uy*u+vy*v
        const delta=at-y
        if(floorFace&&minY<=y+.25){
          let d=centred?delta:-Infinity
          if(!centred&&support[k]<-.10){
            d=max(floorEdge(k,-rx,ay,-rz,bx-x,by,bz-z),
                  floorEdge(k,bx-x,by,bz-z,cx-x,cy,cz-z),
                  floorEdge(k,cx-x,cy,cz-z,-rx,ay,-rz))
          }
          if(d<=.25&&d>support[k]){support[k]=d;supportId[k]=id}
        }
        if(maxY<=y+.24)continue
        slabMin=centred?at:Infinity;slabMax=centred?at:-Infinity
        edge(-rx,ay,-rz,bx-x,by,bz-z)
        edge(bx-x,by,bz-z,cx-x,cy,cz-z)
        edge(cx-x,cy,cz-z,-rx,ay,-rz)
        if(slabMin>y+1.82||slabMax<=y+.24)continue
        const bottom=slabMin-y,top=slabMax-y
        const risk=top>=eye-.14&&bottom<=eye+.14?4:top>.56?3:2
        const slice=(lower,upper,h)=>{
          if(h<=minY||h>=maxY)return false
          if((ay<h)===(by<h))return cut(x,y,z,cx,cy,cz,ax,ay,az,bx,by,bz,h,lower,upper)
          if((ay<h)===(cy<h))return cut(x,y,z,bx,by,bz,cx,cy,cz,ax,ay,az,h,lower,upper)
          return cut(x,y,z,ax,ay,az,bx,by,bz,cx,cy,cz,h,lower,upper)
        }
        const hits=(lower,upper)=>centred&&delta>=lower&&delta<=upper||
            strike(x,y,z,ax,ay,az,bx,by,bz,lower,upper)||
            strike(x,y,z,bx,by,bz,cx,cy,cz,lower,upper)||
            strike(x,y,z,cx,cy,cz,ax,ay,az,lower,upper)||
            slice(lower,upper,y+lower)||slice(lower,upper,y+upper)
        contactX=x;contactZ=z
        const atEye=risk===4&&hits(eye-.035,eye+.035)
        const hit=atEye||hits(risk===4?eye-.14:risk===3?.56:.24,risk===4?eye+.14:1.82)
        low[k]=min(low[k],bottom);high[k]=max(high[k],top)
        const proof=atEye?2:hit?1:0
        if(proof*10+risk>severity[k]+direct[k]*10){
          severity[k]=risk;owner[k]=id;direct[k]=proof
          if(hit)evidence.set(k,[contactX,contactZ])
        }
      }
    }
  }
  let transformed=new Float64Array(3*4096)
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    objectCount++
    const g=o.geometry,p=g.attributes.position,idx=g.index?.array,m=o.material
    // Omit flat alpha-cutout leaves and nonphysical glow overlays.
    if(!m.visible||m.alphaTest>.01||m.opacity<.08||o.isInstancedMesh){skip++;return}
    if(!g.boundingSphere)g.computeBoundingSphere()
    const sphere=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
    if(sphere.center.y-sphere.radius>roof||sphere.center.y+sphere.radius<cellar)return
    const e=o.matrixWorld.elements
    if(p.count*3>transformed.length)transformed=new Float64Array(p.count*3)
    const q=transformed
    let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity,z1=Infinity,z2=-Infinity
    for(let j=0;j<p.count;j++){
      const a=p.getX(j),b=p.getY(j),c=p.getZ(j)
      const x=q[j*3]=e[0]*a+e[4]*b+e[8]*c+e[12]
      const y=q[j*3+1]=e[1]*a+e[5]*b+e[9]*c+e[13]
      const z=q[j*3+2]=e[2]*a+e[6]*b+e[10]*c+e[14]
      x1=min(x1,x);x2=max(x2,x);y1=min(y1,y);y2=max(y2,y);z1=min(z1,z);z2=max(z2,z)
    }
    if(y1>roof||y2<cellar||x2<x0||x1>x0+(w-1)*step||z2<z0||z1>z0+(h-1)*step)return
    let item=o
    while(!item.name&&item.parent&&item.parent!==root)item=item.parent
    const label=item.name||(item===root.children[0]?'Terrain':item.type)
    const map=m.map?.image?.src?.split('/').at(-1)?.split('?')[0]
    const path=map?.length<95?map:m.color?'#'+m.color.getHexString():m.type
    const id=objects.length
    objects.push({label,mesh:objectCount,material:path,shape:g.type,
      bounds:[x1,z1,x2,z2,y1,y2].map(round2)})
    const face=(m.side===2?0:m.side===1?-1:1)*(o.matrixWorld.determinant()<0?-1:1)
    const len=idx?.length??p.count
    triangles+=len/3
    for(let i=0;i<len;i+=3){
      const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2
      triangle(id,q,a*3,b*3,c*3,face)
    }
  })
  const measured=performance.now()
  const names=['clear','raised floor','shin','body','head','hover','unsupported','void','level jump']
  const colours=[[56,113,102],[255,182,61],[235,119,29],[243,72,74],[245,27,208],[61,161,232],[134,133,255],[255,255,255],[255,255,80]]
  const counts=Array(names.length).fill(0)
  const canvas=document.createElement('canvas')
  const fontSize=max(11,round(w/139))
  canvas.width=w;canvas.height=h+fontSize*3
  const context=canvas.getContext('2d'),picture=context.createImageData(w,h)
  const pixels=picture.data
  let unsupported=0,eyeStrikes=0,nearMisses=0
  for(let k=0;k<n;k++){
    let rgb=[20,32,38]
    if(open[k]>=2){
      const d=support[k]
      if(d<-.22)unsupported++
      // The camera interpolates across the individual stair treads. Look
      // for isolated discontinuities in the foot height independently.
      const jump=max(open[k+1]>=2?abs(base[k+1]-base[k]):0,open[k+w]>=2?abs(base[k+w]-base[k]):0)
      if(jump>.22){
        severity[k]=8;low[k]=high[k]=jump;owner[k]=supportId[k];direct[k]=1
        evidence.delete(k)
      }else if(d<-.22||!severity[k]&&(d<-.105||d>.21)){
        severity[k]=!Number.isFinite(d)||d<-.65?7:d<-.22?6:d<0?5:1
        low[k]=high[k]=d;owner[k]=supportId[k];direct[k]=1
        evidence.delete(k)
      }
      if(direct[k]===2)eyeStrikes++
      if(severity[k]&&!direct[k]){
        nearMisses++
        rgb=[95,105,112]
      }else{
        counts[severity[k]]++
        rgb=!severity[k]&&open[k]===2?[51,72,76]:colours[severity[k]]
      }
    }
    pixels[4*k]=rgb[0];pixels[4*k+1]=rgb[1];pixels[4*k+2]=rgb[2];pixels[4*k+3]=255
  }
  context.putImageData(picture,0,0)
  const issues=[],queued=new Uint8Array(n)
  const group=v=>v===8?8:v>=5?5:v>=2?2:v
  for(let start=0;start<n;start++){
    if(!severity[start]||queued[start])continue
    let first=0,last=1,near=0,exact=0,eyes=0,peak=0,confirmed=0,best=-1,at=start
    let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity,lo=Infinity,hi=-Infinity
    const countsById=new Map()
    const type=group(severity[start])
    queue[0]=start;queued[start]=1
    while(first<last){
      const k=queue[first++]
      const x=X(k),z=Z(k),risk=severity[k]
      peak=max(peak,risk)
      if(direct[k])confirmed=max(confirmed,risk)
      if(direct[k])exact++
      if(direct[k]===2)eyes++
      if(open[k]===3)near++
      x1=min(x,x1);z1=min(z,z1);x2=max(x,x2);z2=max(z,z2)
      if(evidence.has(k)){
        const [u,v]=evidence.get(k)
        x1=min(u,x1);z1=min(v,z1);x2=max(u,x2);z2=max(v,z2)
      }
      lo=min(lo,low[k]);hi=max(hi,high[k])
      countsById.set(owner[k],(countsById.get(owner[k])??0)+1)
      const score=risk*10+direct[k]*100+(open[k]===3?1:0)+clear[k]
      if(score>best){best=score;at=k}
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        const v=k+dz*w+dx
        if(severity[v]&&!queued[v]&&group(severity[v])===type){
          queue[last++]=v;queued[v]=1
        }
      }
    }
    const majority=[...countsById.entries()].sort((a,b)=>b[1]-a[1])
    const severe=confirmed>=3&&confirmed!==5
    const roundHeight=h=>Number.isFinite(h)?round2(h):null
    const [x,z]=evidence.get(at)??[X(at),Z(at)]
    const mm=v=>round(v*1000)/1000
    issues.push({kind:names[confirmed||peak],severe,x:mm(x),z:mm(z),y:mm(ground(x,z)),
      bbox:[x1,z1,x2,z2].map(round2),height:[roundHeight(lo),roundHeight(hi)],
      area:mm(last*step*step),auto:near,manual:last-near,direct:exact,eye:eyes,
      clearance:mm(clearance(x,z)),route:route.inside(x,z),
      object:objects[owner[at]]??{label:'No support'},
      topMeshes:majority.slice(0,4).map(([i,num])=>({...objects[i],samples:num})),
      rank:(severe?1e7:0)+(peak===4?5:peak>=6?4:peak===3?3:peak===2?2:1)*(last+near+exact*5+eyes*8)})
  }
  issues.sort((a,b)=>b.rank-a.rank)
  // The raw raster has one pixel per sample. Add circles so a single contact
  // remains visible when scaled down, and label the local axes in metres.
  context.font='600 '+fontSize+'px system-ui'
  context.lineWidth=max(1,w/1150)
  context.textBaseline='middle'
  const label=(v,x,z,c='#d9e3e5')=>{
    context.fillStyle=c
    context.fillText(v,x,z)
  }
  context.textAlign='center'
  for(let x=-80;x<=110;x+=10)label(x,(x-x0)/step,fontSize)
  context.textAlign='left'
  for(let z=-10;z<=80;z+=10)label(z,fontSize/2,(z-z0)/step)
  const ink=i=>'rgb('+colours[i].join(',')+')'
  for(const i of issues){
    if(!i.severe)continue
    context.strokeStyle=ink(names.indexOf(i.kind))
    context.beginPath()
    context.arc((i.x-x0)/step,(i.z-z0)/step,fontSize*.67,0,Math.PI*2)
    context.stroke()
  }
  context.fillStyle='#0f191f';context.fillRect(0,h,w,fontSize*3)
  label('Walkability   /   '+round(step*100)+' cm samples   /   X →   Z ↓   /   metres',fontSize,h+fontSize*1.5)
  const legends=[['Route',ink(0)],['Manual only','#759297'],['Body',ink(3)],['Head',ink(4)],
    ['Floor',ink(6)],['Level jump',ink(8)],['Shin',ink(2)]]
  legends.forEach(([name,c],i)=>label('● '+name,(.335+i*.095)*w,h+fontSize*1.5,c))
  return {stats:{step,probe,automatic,manual,routeArea:route.area,escaped,unreached,objectCount,triangles,skip,
    cells:Object.fromEntries(names.map((v,i)=>[v,counts[i]])),nearMisses,clusters:issues.length,unsupported,
    severe:issues.filter(i=>i.severe).length,eyeStrikes,
    worldMs:round(built-started),gridMs:round(indexed-built),meshMs:round(measured-indexed)},
    sample:{x0,z0,w,h,step,probe,radius,eye},gaps,issues,image:canvas.toDataURL()}
}
