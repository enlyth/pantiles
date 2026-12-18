// Collision and path finding share the same obstacles. A circular footprint
// slides around corners and allows the narrow bandstand and pub stairs.
const {abs,ceil,floor,round,min,max,hypot}=Math
const radius=.235,personRadius=.26,cellSize=3
function separation(x,z,b){
  const a=x-b.x,d=z-b.z
  if(b.r!==undefined)return Math.sqrt(a*a+d*d)-b.r
  const u=max(0,abs(a*b.c-d*b.s)-b.w),v=max(0,abs(a*b.s+d*b.c)-b.d)
  return Math.sqrt(u*u+v*v)
}
function dimensions(b){
  return b.r!==undefined?[b.r,b.r]:[b.w*abs(b.c)+b.d*abs(b.s),b.w*abs(b.s)+b.d*abs(b.c)]
}
function obstacles(bounds,discs){
  const bins=new Map()
  const key=(u,v)=>u+v*256
  for(const b of [...bounds,...discs]){
    const [w,d]=dimensions(b)
    for(let j=floor((b.z-d-.98)/cellSize);j<=floor((b.z+d+.98)/cellSize);j++){
      for(let i=floor((b.x-w-.98)/cellSize);i<=floor((b.x+w+.98)/cellSize);i++){
        const id=key(i,j)
        if(!bins.has(id))bins.set(id,[])
        bins.get(id).push(b)
      }
    }
  }
  const nearby=(x,z)=>bins.get(key(floor(x/cellSize),floor(z/cellSize)))||[]
  function clearance(x,z){
    let result=.975
    for(const b of nearby(x,z))result=min(result,separation(x,z,b))
    return result
  }
  function slide(p){
    for(let step=0;step<5;step++){
      let moved=false
      for(const b of nearby(p.x,p.z)){
        const a=p.x-b.x,d=p.z-b.z
        if(b.r!==undefined){
          const r=radius+b.r,ds=a*a+d*d
          if(ds>=r*r-1e-10)continue
          const n=ds>1e-12?r/Math.sqrt(ds):0
          p.x=b.x+(n?a*n:r);p.z=b.z+d*n
        }else{
          const u=a*b.c-d*b.s,v=a*b.s+d*b.c
          const dx=abs(u)-b.w,dz=abs(v)-b.d
          if(dx>=radius||dz>=radius)continue
          let x=0,z=0
          if(dx>0&&dz>0){
            const ds=dx*dx+dz*dz
            if(ds>=radius*radius-1e-10)continue
            const n=radius/Math.sqrt(ds)-1
            x=Math.sign(u)*dx*n;z=Math.sign(v)*dz*n
          }else if(dx>dz)x=Math.sign(u||1)*(radius-dx)
          else z=Math.sign(v||1)*(radius-dz)
          p.x+=x*b.c+z*b.s;p.z+=-x*b.s+z*b.c
        }
        moved=true
      }
      if(!moved)break
    }
  }
// Sweep the centre against the perimeter expanded by the player radius.
  // A box has four straight spans and four round corners. Find first contact
  // BEFORE travelling, then retain the component along the tangent. Testing
  // only the final point can undo a whole step when grazing a convex corner.
  let fraction,nx,nz
  function circle(x,z,dx,dz,r){
    const toward=-(x*dx+z*dz)
    if(toward<=1e-12)return
    const speed2=dx*dx+dz*dz,gap=x*x+z*z-r*r
    const discriminant=toward*toward-speed2*gap
    if(discriminant<=1e-20)return
    // Equivalent to (toward - sqrt(discriminant)) / speed2, but stable
    // when starting directly against a post or the rounded end of a rail.
    const t=max(0,gap/(toward+Math.sqrt(discriminant)))
    if(t>=fraction)return
    const a=x+dx*t,d=z+dz*t
    const distance=Math.sqrt(a*a+d*d)
    if(distance<1e-12)return
    fraction=t;nx=a/distance;nz=d/distance
  }
  function sweep(x,z,dx,dz,people){
    fraction=1
    // People move between frames. Only the visitor's step tests them,
    // leaving the shared path grid and the pedestrians' own routes intact.
    if(people)for(const q of people)circle(x-q.x,z-q.z,dx,dz,radius+personRadius)
    const reach=abs(dx)+abs(dz)
    for(const b of nearby(x,z)){
      const a=x-b.x,d=z-b.z
      if(b.r!==undefined){
        circle(a,d,dx,dz,radius+b.r)
        continue
      }
      // Oriented local coordinates. Normals are transformed back to world
      // space so furniture, walls and circular posts can share a single hit.
      const {c,s,w,d:h}=b
      const u=a*c-d*s,v=a*s+d*c
      if(abs(u)>w+radius+reach||abs(v)>h+radius+reach)continue
      const du=dx*c-dz*s,dv=dx*s+dz*c
      if(abs(du)>1e-12){
        const sign=du<0?1:-1,dist=u*sign-w-radius
        const t=max(0,dist/abs(du))
        if(dist>=-1e-8&&t<fraction&&abs(v+t*dv)<=h){
          fraction=t;nx=sign*c;nz=-sign*s
        }
      }
      if(abs(dv)>1e-12){
        const sign=dv<0?1:-1,dist=v*sign-h-radius
        const t=max(0,dist/abs(dv))
        if(dist>=-1e-8&&t<fraction&&abs(u+t*du)<=w){
          fraction=t;nx=sign*s;nz=sign*c
        }
      }
      if(abs(u)<w-reach||abs(v)<h-reach)continue
      for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
        const rx=u-i*w,rz=v-j*h
        if(abs(rx)>radius+reach||abs(rz)>radius+reach)continue
        circle(rx*c+rz*s,rz*c-rx*s,dx,dz,radius)
      }
    }
  }
  function move(p,dx,dz,people){
    const steps=max(1,ceil(hypot(dx,dz)/.058))
    for(let i=0;i<steps;i++){
      let vx=dx/steps,vz=dz/steps
      for(let contact=0;contact<5&&vx*vx+vz*vz>1e-18;contact++){
        sweep(p.x,p.z,vx,vz,people)
        p.x+=vx*fraction;p.z+=vz*fraction
        if(fraction===1)break
        const normal=vx*nx+vz*nz
        vx=(vx-normal*nx)*(1-fraction)
        vz=(vz-normal*nz)*(1-fraction)
      }
    }
  }
  return {clearance,move,slide}
}

// A* on a 20 cm grid. Distance from the nearest obstacle is also a travel
// cost. Prefer the middle of an alley to grazing tables, trunks or railings.
export function navigation(bounds,discs){
  // Capture the spatial index in the same closure as the path grid. A
  // freshly assembled scene must never change an existing walker's walls.
  const {clearance,slide,move}=obstacles(bounds,discs)
  const X=-88,Z=-29,scale=5,W=1031,H=561,N=W*H
  const point=i=>({x:X+i%W/scale,z:Z+floor(i/W)/scale})
  const cell=(x,z)=>round((x-X)*scale)+round((z-Z)*scale)*W
  const gap=new Uint8Array(N).fill(100)
  for(const b of [...bounds,...discs]){
    const [w,d]=dimensions(b)
    const l=max(0,floor((b.x-X-w-1)*scale)),r=min(W-1,ceil((b.x-X+w+1)*scale))
    const t=max(0,floor((b.z-Z-d-1)*scale)),f=min(H-1,ceil((b.z-Z+d+1)*scale))
    for(let j=t;j<=f;j++)for(let i=l;i<=r;i++){
      const k=j*W+i
      if(!gap[k])continue
      const dist=separation(X+i/scale,Z+j/scale,b)
      gap[k]=dist<radius+.061?0:min(gap[k],round(dist*100))
    }
  }
  // Only keep cells connected to the Lower Walk. A missed click cannot take
  // a shortcut through a party wall or send a walker outside the precinct.
  const offsets=[-1,1,-W,W,-W-1,-W+1,W-1,W+1]
  const reachable=new Uint8Array(N)
  const queue=new Int32Array(N)
  let end=0
  const home=cell(68.95,2.87)
  queue[end++]=home
  reachable[home]=1
  for(let first=0;first<end;first++){
    const i=queue[first]
    for(let n=0;n<4;n++){
      const v=i+offsets[n]
      if(!gap[v]||reachable[v]||v<W||v>=N-W||v%W<1||v%W>W-2)continue
      reachable[v]=1;queue[end++]=v
    }
  }
  for(let i=0;i<N;i++)if(!reachable[i])gap[i]=0
  const cost=new Float32Array(101)
  for(let i=0;i<=100;i++)cost[i]=1+.95*max(0,(88-i)/60)**2
  const find=(p,r,goal=false)=>{
    const base=cell(p.x,p.z)
    let choice=-1,best=Infinity
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const k=base+i+j*W,d=i*i+j*j
      if(gap[k]&&d<best){
        const q=point(k)
        // The snap to the nearest clear cell must start on the same side
        // of the obstacle, even from a position flush against a narrow post.
        const count=goal?0:ceil(hypot(q.x-p.x,q.z-p.z)*14)
        let ok=true
        for(let l=1;l<count;l++){
          const a=l/count
          if(clearance(p.x+(q.x-p.x)*a,p.z+(q.z-p.z)*a)<radius-.003){ok=false;break}
        }
        if(ok){choice=k;best=d}
      }
    }
    return choice
  }
  const prev=new Int32Array(N),dist=new Float32Array(N),rank=new Float32Array(N)
  const index=new Int32Array(N)
  // Binary heap, with an index per node to support updating priorities.
  const heap=queue
  let size=0
  function push(k){
    let i=index[k]
    if(i===0)i=++size
    while(i>1&&rank[heap[i>>1]]>rank[k]){
      heap[i]=heap[i>>1];index[heap[i]]=i;i>>=1
    }
    heap[i]=k;index[k]=i
  }
  function take(){
    const next=heap[1],last=heap[size--]
    index[next]=-1
    if(size){
      let i=1
      while(i*2<=size){
        let child=i*2
        if(child<size&&rank[heap[child+1]]<rank[heap[child]])child++
        if(rank[heap[child]]>=rank[last])break
        heap[i]=heap[child];index[heap[i]]=i;i=child
      }
      heap[i]=last;index[last]=i
    }
    return next
  }
  function clear(a,b){
    const p=point(a),q=point(b)
    const steps=max(1,ceil(hypot(q.x-p.x,q.z-p.z)*11))
    const minGap=min(61,gap[a],gap[b])
    for(let i=1;i<steps;i++){
      const x=p.x+(q.x-p.x)*i/steps,z=p.z+(q.z-p.z)*i/steps
      const d=gap[cell(x,z)]
      if(!d||d<minGap-2||d<40&&clearance(x,z)<radius+.021)return false
    }
    return true
  }
  function route(from,to){
    if(!Number.isFinite(to.x+to.z)||to.x<X+1||to.x>X+(W-1)/scale-1||to.z<Z+1||to.z>80)return []
    const a=find(from,4),b=find(to,6,true)
    if(a<0||b<0||a===b)return []
    const bx=b%W,bz=floor(b/W)
    size=0;index.fill(0);rank[a]=dist[a]=0;prev[a]=-1
    push(a)
    while(size){
      const i=take()
      if(i===b)break
      for(let n=0;n<8;n++){
        const step=offsets[n],j=i+step
        if(!gap[j]||index[j]<0)continue
        if(n>=4){
          const dx=n%2?1:-1
          if(!gap[i+dx]||!gap[j-dx])continue
        }
        const next=dist[i]+cost[gap[j]]*(n>=4?1.41421356:1)
        if(index[j]&&dist[j]<=next+.0001)continue
        const u=abs(j%W-bx),v=abs(floor(j/W)-bz)
        prev[j]=i;dist[j]=next;rank[j]=next+max(u,v)+.4142*min(u,v)
        push(j)
      }
    }
    if(index[b]!==-1)return []
    const path=[]
    for(let j=b;j!==-1;j=prev[j])path.push(j)
    const way=[]
    for(let i=path.length-1;i>0;){
      let k=i-1
      while(k>0&&clear(path[i],path[k-1]))k--
      way.push(point(path[k]));i=k
    }
    // The 20 cm grid steers around furniture. At a counter it can leave a
    // valid destination another cell away. Test the last few centimetres
    // with the same swept disc as a manual step, never snapping through glass.
    const end=way.at(-1),dx=to.x-end.x,dz=to.z-end.z
    const distance=hypot(dx,dz)
    if(distance>.012&&distance<.39&&clearance(to.x,to.z)>=radius){
      const q={...end}
      move(q,dx,dz)
      if(hypot(q.x-to.x,q.z-to.z)<.0001)way.push(q)
    }
    return way
  }
  route.inside=(x,z)=>!!gap[cell(x,z)]
  route.area=end/(scale*scale)
  route.clearance=clearance
  route.slide=slide
  route.move=move
  return route
}
