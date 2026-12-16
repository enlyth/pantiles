// Curved laminated pastry profiles, a glazed cake case and café lunches.
import * as T from 'three'
import {PI,sin,cos,box,cyl,bar,mesh,random,buffers,paint} from './core.js'
import {part,turned,ring} from './pubJoinery.js'
import {padded,oval,pin} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {glass,shelfGlass,nickel,bone,black} from './odeyFit.js'
import {script} from './odeyPrint.js'

const cream=paint(0xf7ddb0,.734),crust=paint(0xca7234,.546)
const filling=paint(0x462116,.586),pastry=paint(0xc77428,.55)
const brownie=paint(0x522a19,.65),golden=paint(0xd5964e,.516)
function croissantShape(){
  const p=[],c=[],uv=[],ix=[],n=9,m=31,r=random(232)
  for(let j=0;j<=m;j++){
    const t=(j/m-.5)*2,h=1-t*t
    const lam=.5+.5*cos(8*PI*t+.29)
    for(let i=0;i<n;i++){
      const A=i*2*PI/n,rad=(.005+.024*h)*(.88+.18*lam+.075*r())
      const x=.073*t-rad*.31*t*cos(A),z=.057*t*t+cos(A)*rad
      const y=.012+.018*h+rad*.941*sin(A)
      const k=p.length/3
      p.push(x,y,z);uv.push(t,i/n)
      const tone=.689+.35*lam+.154*r()
      c.push(tone,tone,tone*.774)
      if(j){
        const b=i===n-1?k-n+1:k+1
        ix.push(k-n,k,b-n,b-n,k,b)
      }
    }
  }
  return buffers(p,ix,uv,null,c)
}
const crescent=croissantShape()
function croissant(g,x,y,z,angle){
  mesh(g,crescent,pastry,x,y,z,angle).scale.x=.77
  for(const s of [-1,1])oval(g,golden,x+.0562*s*cos(angle)+.057*sin(angle),y+.012,
    z-.0562*s*sin(angle)+.057*cos(angle),.006,.006,.006,true)
}
function chocolate(g,x,y,z,angle){
  const a=part(g,x,y,z,angle)
  padded(a,crust,0,.026,0,.091,.05,.083)
  for(const s of [-1,1]){
    oval(a,golden,.019*s,.032,.001,.023,.022,.043)
    pin(a,filling,.027*s,.026,.042,.008,.006,true)
  }
  for(let i=-1;i<=1;i++)bar(a,pastry,[i*.023-.009,.046,-.029],[i*.024+.006,.049,.035],.003,5)
}
function muffin(g,x,y,z,r){
  cyl(g,0x7c402e,x,y+.018,z,.028,.033,.036,9)
  oval(g,golden,x,y+.041,z,.039,.027,.039)
  for(let i=0;i<8;i++){
    const a=i*PI/4,d=.029*r()
    oval(g,i%2?cream:filling,x+sin(a)*d,y+.065-d*.427,z+cos(a)*d,.004,.004,.006,true)
  }
}
function crumbs(g,x,y,z,d,r){
  const q=part(g,x,y,z)
  box(q,d?brownie:pastry,0,.018,0,.079,.035,.089)
  box(q,d?0x381f19:golden,0,.037,0,.078,.006,.09)
  for(let i=0;i<12;i++){
    const a=box(q,i%2?golden:cream,(r()-.5)*.068,.042,(r()-.5)*.077,.005+r()*.004,.004,.007+r()*.003)
    a.rotation.y=i*2.44
  }
}
function plaque(g,x,y,z,line,cost){
  const q=part(g,x,y,z)
  q.rotation.x=-.43
  box(q,black,0,0,0,.135,.044,.006)
  print(q,'Odey ticket '+line,0,0,.004,.128,.041,137,44,(c,w,h)=>{
    c.fillStyle='#19201e';c.fillRect(0,0,w,h)
    type(c,line,w/2,14,12,'#efeddd',w-6,'Arial','bold')
    type(c,cost,w/2,32,12,'#e9ddbe',w-8)
  })
}
export function casework(g){
  const q=part(g,-.844,1.021,-.177)
  const r=random(690)
  box(q,black,0,.017,0,.804,.034,.464)
  for(const i of [-1,1]){
    box(q,shelfGlass,.394*i,.313,0,.008,.581,.447)
    box(q,glass,.394*i,.313,.221,.006,.582,.008)
    for(const h of [.108,.486])pin(q,nickel,i*.377,h,.219,.008,.022,true)
  }
  box(q,shelfGlass,0,.315,.221,.794,.576,.006)
  for(const [j,h] of [.037,.224,.411,.602].entries()){
    box(q,shelfGlass,0,h,0,.794,.009,.453)
    box(q,glass,0,h,.227,.799,.008,.009)
    for(const s of [-1,1])box(q,glass,s*.397,h,0,.007,.008,.449)
    if(j===3)continue
    const t=h+.006
    for(const i of [-1,0,1]){
      const x=i*.253
      for(let k=0;k<4;k++){
        const v=k<2?.11:-.062,u=x+(k%2-.5)*.117
        const a=(r()-.5)*.443
        if(j===0||j===1&&i===0){
          if(i<0)chocolate(q,u,t,v,a)
          else if(i===0)croissant(q,u,t,v-.029,a)
          else muffin(q,u,t,v,r)
        }else if(j===1&&i<0)croissant(q,u,t,v-.018,a)
        else crumbs(q,u,t,v,i>0,r)
      }
      const [line,cost]=[
        [['PAIN AU CHOC','£3.50'],['CROISSANT','£3.50'],['MUFFIN','£3.75']],
        [['HAM & CHEESE','£6.50'],['ALMOND','£4.00'],['BROWNIE','£3.50']],
        [['BANANA BREAD','£3.50'],['FLAPJACK','£3.50'],['CHOCOLATE','£3.75']]
      ][j][i+1]
      plaque(q,x,t+.022,.186,line,cost)
    }
  }
  label(q,'Lincat',.244,.021,.235,.09,.024,'#211f21','#e6dcc2','italic bold')
}
const bun=new T.TorusGeometry(.042,.0225,8,22)
const crustTop=paint(0xb7622f,.407),green=paint(0x638346,.592)
function platter(q){
  turned(q,bone,0,0,0,[[.001,.001],[.074,.001],[.078,.004],[.118,.014],[.116,.019],[.072,.009],[.001,.009]],20)
  const paper=print(q,'odey deli paper',0,.02,0,.195,.193,167,164,(c,w,h)=>{
    c.fillStyle='#fffbef';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)script(c,18+44*i,15+j*34,31)
  })
  paper.rotation.set(-PI/2,.048,-.361,'YXZ')
}
export function bagel(g,x,y,z,rot=0){
  const q=part(g,x,y,z,rot)
  platter(q)
  for(const s of [-1,1]){
    const a=mesh(q,bun,s>0?crustTop:golden,0,.064+s*.023,.004*s)
    a.rotation.x=PI/2;a.scale.z=.793
  }
  for(let i=0;i<7;i++){
    const a=i*2*PI/7
    const leaf=oval(q,green,.045*cos(a),.059,.045*sin(a),.026,.006,.023,true)
    leaf.rotation.set(.336,a,.164)
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2
    const bacon=oval(q,i%2?0x973623:0xd76b41,.041*cos(a),.068,.039*sin(a),.031,.006,.043,true)
    bacon.rotation.y=a
  }
  oval(q,cream,0,.074,0,.065,.007,.049)
  const r=random(894)
  for(let i=0;i<23;i++){
    const a=r()*2*PI
    const seed=box(q,cream,.042*cos(a),.105,.042*sin(a)+.004,.0017,.0011,.0031)
    seed.rotation.y=i
  }
}
export function roll(g,x,y,z,rot=0){
  const q=part(g,x,y,z,rot)
  platter(q)
  const bread=cyl(q,pastry,0,.049,0,.027,.029,.135,12)
  bread.rotation.z=PI/2
  for(const s of [-1,1])pin(q,brownie,s*.068,.049,0,.019,.004).rotation.z=PI/2
  for(let k=0;k<5;k++)ring(q,golden,.027*(k-2),.049,0,.027,.0016,11).rotation.z=PI/2
}
