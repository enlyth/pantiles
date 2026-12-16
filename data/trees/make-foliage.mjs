// Original vector artwork for the packed foliage map. From the repository root
// run node data/trees/make-foliage.mjs. No imagery or network access required.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'

function draw(){
  let seed=90435
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const jitter=()=>rand()-.5
  const c=document.createElement('canvas')
  c.width=c.height=4096
  const pen=c.getContext('2d'), {cos,sin,PI}=Math
  // A faint green bleed into transparent pixels keeps the filtered edges
  // from turning black. Three.js discards these texels during alpha testing.
  pen.fillStyle='rgba(75,105,36,.047)'
  pen.fillRect(0,0,4096,4096)
  pen.lineCap=pen.lineJoin='round'
  function stroke(x,y,X,Y,w,color){
    pen.beginPath();pen.moveTo(x,y);pen.lineTo(X,Y)
    pen.strokeStyle=color;pen.lineWidth=w;pen.stroke()
  }
  function blade(fan,x,y,a,size,hue){
    pen.save()
    pen.translate(x,y)
    pen.rotate(-a)
    pen.scale(size*(.78+rand()*.32),size)
    const tint=.69+rand()*.54+hue
    const r=(fan?121:99)+jitter()*28,g=(fan?144:129)+jitter()*19,b=(fan?43:46)+jitter()*18
    const shade=v=>'rgb('+[r,g,b].map(u=>Math.round(u*tint*v)).join(',')+')'
    const shape=new Path2D()
    if(fan){
      shape.moveTo(0,0)
      shape.bezierCurveTo(-.025,.32,-.38,.24,-.55,.57)
      for(let i=0;i<=68;i++){
        const a=(i/68-.5)*1.63
        const l=.79+jitter()*.024+.032*cos(17*a)-.29*Math.exp(-Math.abs(a)*28)
        shape.lineTo(l*sin(a),l*cos(a))
      }
      shape.bezierCurveTo(.41,.23,.04,.36,0,0)
    }else{
      // Slightly asymmetrical cordate blade, toothed edges, long acuminate tip.
      shape.moveTo(0,0)
      for(const s of [-1,1]){
        const width=.98+rand()*.1
        const pts=[[0,0],[.09,-.055],[.21,-.069],[.34,-.015],[.422,.095],
          [.449,.253],[.416,.417],[.338,.572],[.228,.693],[.114,.807],[.047,.874],[0,1]]
        if(s===1)pts.reverse()
        for(let n=0;n<pts.length-1;n++){
          const [x0,y0]=pts[n], [x1,y1]=pts[n+1]
          const teeth=n===0||n===pts.length-2?2:4
          for(let k=0;k<teeth;k++){
            const dx=(x1-x0)/teeth,dy=(y1-y0)/teeth
            shape.lineTo(s*width*(x0+dx*k),y0+dy*k)
            shape.lineTo(s*width*(x0+dx*(k+.72)+.012*rand()),y0+dy*(k+.72)+.012*rand())
          }
        }
        shape.lineTo(0,s===-1?1:0)
      }
    }
    shape.closePath()
    const grad=pen.createLinearGradient(-.38,.05,.35,.73)
    grad.addColorStop(0,shade(.61))
    grad.addColorStop(.59,shade(1))
    grad.addColorStop(1,shade(1.25))
    pen.fillStyle=grad
    pen.fill(shape)
    pen.lineWidth=.012
    pen.strokeStyle=shade(.84)
    pen.stroke(shape)
    pen.clip(shape)
    const gleam=pen.createLinearGradient(-.4,.13,.49,.04)
    gleam.addColorStop(0,'#ffffbc08')
    gleam.addColorStop(.405,'#ffffdd47')
    gleam.addColorStop(.455,'#26230b44')
    gleam.addColorStop(.956,'#eaffff11')
    pen.fillStyle=gleam
    pen.fill(shape)
    if(fan){
      for(let i=0;i<40;i++){
        const a=(i/40-.5)*1.6
        stroke(0,0,sin(a),cos(a),.006,'#e1ee835e')
      }
    }else{
      // Veins radiate out from the petiole before becoming pinnate.
      for(const s of [-1,1]) for(const [x,y,h] of [[.35,.012,0],[.49,.22,.01],[.42,.49,.058],[.37,.59,.25],[.21,.76,.48],[.1,.84,.65]]){
        const y0=h+jitter()*.038
        for(let k=1;k<=4;k++){
          const u=.14*k+.155
          stroke(s*x*u,y0+(y-y0)*u,s*x*(u+.35),y0+(y-y0)*u+.045,.004,'#dfdf7942')
        }
        stroke(0,y0,s*x,y,.007,'#e2e2876b')
      }
      stroke(0,-.025,0,.88,.017,'#cfd774bb')
      stroke(.011,0,.004,.86,.008,'#352e184f')
    }
    for(let i=0;i<150;i++){
      pen.fillStyle=rand()<.5?'#fff8c61a':'#302b0c22'
      pen.beginPath();pen.arc(jitter(),rand(),rand()**4*.023+.002,0,2*PI);pen.fill()
    }
    if(rand()<.27){
      pen.fillStyle='#9c6b23ab'
      for(let i=0;i<5;i++){
        pen.beginPath();pen.arc(jitter(),rand(),.022*rand(),0,2*PI);pen.fill()
      }
    }
    pen.restore()
  }
  function leaf(fan,x,y,a,size,hue=0){
    const endX=x+sin(a)*size*.25, endY=y+cos(a)*size*.25
    stroke(x,y,endX,endY,.025*size,'#88943c')
    blade(fan,endX,endY,a,size,hue)
  }
  for(let cell=0;cell<16;cell++){
    pen.save()
    pen.translate((cell%4+.5)*1024,(Math.floor(cell/4)+1)*1024)
    pen.scale(1024,-1024)
    const fan=cell>=12
    if(cell>=9&&cell<=11||cell===15){
      leaf(fan,0,.005,0,fan?.78:.744)
    }else{
      const side=cell%2?-1:1
      const queue=[]
      let x=0,y=0
      const stems=cell%3===2?2:3
      for(let j=0;j<=stems;j++){
        const last=j===stems
        const X=jitter()*.097,Y=last?.72:.139+.515*j/stems+jitter()*.054
        stroke(x,y,X,Y,.011-.0015*j,'#664630')
        stroke(x+.003,y,X+.002,Y,.003,'#a88c4a')
        const sign=(j%2?-1:1)*side
        const dx=last?jitter()*.10:sign*(.205+rand()*.068)-X
        const dy=last?.087:.10+rand()*.18
        let px=X,py=Y
        for(let k=1;k<4;k++){
          const tx=X+dx*k/3+jitter()*.044, ty=Y+dy*k/3+jitter()*.043
          stroke(px,py,tx,ty,.009-k*.0012,'#666830')
          const heading=Math.atan2(dx,dy)
          for(const s of [-1,1]){
            const a=heading+s*(.58+rand()*.84)
            if(k===3&&s===sign||last&&k===1||rand()<.13)continue
            queue.push([fan,px+(tx-px)*(s===1?.68:.20),py+(ty-py)*(s===1?.68:.20),a,.117+rand()*.051,jitter()*.09])
          }
          px=tx;py=ty
        }
        queue.push([fan,px,py,Math.atan2(dx,dy)+jitter()*.48,.124+rand()*.04,.07])
        x=X;y=Y
      }
      for(let i=queue.length-1;i>0;i--){
        const j=Math.floor(rand()*(i+1)),a=queue[j]
        queue[j]=queue[i];queue[i]=a
      }
      for(const l of queue){
        const [,x,y,a]=l
        // Leave at least a narrow gutter on all but the attachment edge.
        l[4]=Math.min(l[4],(.485-Math.abs(x))/1.27,(.985-y)/1.27,
          cos(a)<0?y/1.27:1)
        leaf(...l)
      }
    }
    pen.restore()
  }
  const final=document.createElement('canvas')
  final.width=final.height=2048
  const g=final.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(c,0,0,2048,2048)
  return final.toDataURL('image/webp',.92).split(',')[1]
}

const browser=await chromium.launch({channel:'chromium',headless:true})
try{
  const page=await browser.newPage()
  const data=await page.evaluate(draw)
  writeFileSync('public/trees/foliage.webp',Buffer.from(data,'base64'))
}finally{await browser.close()}
