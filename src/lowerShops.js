// The small paired shopfronts beside Coach and Horses Passage. The photographs
// show black glazing bars, shallow steps, tall doors and an opal lamp at each
// door. The individual kilims and framed landscapes are original illustrations.
import * as T from 'three'
import {box,bar,cyl,place,mesh,group,random,PI,sin,cos,paint} from './core.js'
import {bitmap} from './architecture.js'
import {artwork,plate,caption,iron,brass,dark,ivory} from './masonry.js'

const reds=['#731d15','#bd482f','#e4c596','#1c2c38','#b98b49','#485858']
const indigo=['#10232e','#1e4652','#e2cfa5','#913022','#d1a95e','#783432']
function litImage(w,h,draw){
  const m=artwork(w,h,draw)
  m.emissiveMap=m.map
  m.emissive.setRGB(.68,.57,.45)
  m.emissiveIntensity=.89
  m.userData.light='display'
  return m
}
function textile(palette,seed){
  const rand=random(seed+1490)
  return litImage(512,896,(c,w,h)=>{
    const fill=(x,y,a,b,i)=>{c.fillStyle=palette[i];c.fillRect(x,y,a,b)}
    function medallion(x,y,r,i,shape=0){
      const n=shape?16:4
      c.beginPath()
      for(let j=0;j<n;j++){
        const a=2*PI*j/n,R=j%2?r*(shape?.67:1):r
        c.lineTo(x+R*cos(a),y+R*sin(a))
      }
      c.closePath();c.fillStyle=palette[i];c.fill()
    }
    function flower(x,y,r,color){
      medallion(x,y,r,color,1)
      medallion(x,y,r*.55,0)
      medallion(x,y,r*.31,4)
      fill(x-r*.08,y-r*.08,r*.16,r*.16,3)
    }
    const bands=[0,4,3,1,2,0,4,3,2,3,4,0,2,5,2,0]
    const edges=[0,6,9,20,23,26,32,35,70,73,76,79,82,85,96,99]
    for(const [j,d] of edges.entries())fill(d,d,w-2*d,h-2*d,bands[j])
    for(let k=0;k<2;k++){
      c.save()
      if(k){c.translate(w,h);c.rotate(PI)}
      for(let j=0;j<w-24;j+=12){
        medallion(j+14,14,5,j%24?4:2)
        if(j>77&&j<w-90)medallion(j+14,90,4,0)
      }
      for(let j=0;j<h-24;j+=12){
        medallion(14,j+14,5,j%24?4:2)
        if(j>77&&j<h-90)medallion(90,j+14,4,0)
      }
      for(let j=0;j<13;j++){
        const x=52+34*j
        flower(x,52,14,j%2?5:0)
        medallion(x+17,52,5,4)
      }
      for(let j=1;j<23;j++){
        const y=52+j*34.4
        flower(52,y,14,j%2?0:5);medallion(52,y+17,6,4)
      }
      c.restore()
    }
    c.save();c.beginPath();c.rect(99,99,w-198,h-198);c.clip()
    const rows=seed===0?5:7,d=(w-198)/rows
    for(let j=-9;j<25;j++)for(let i=0;i<rows;i++){
      const x=99+d*(i+.5),y=99+d*(j+.5)
      const color=[3,1,2,0,5,1,0,2,0][(i-j+36)%9]
      if(seed===1)fill(x-d*.51,y-d*.51,d+1,d+1,color)
      medallion(x,y,d*.45,seed===1?color===2?3:2:4)
      medallion(x,y,d*.4,color===0?3:0)
      flower(x,y,d*.32,color===2?1:2)
      medallion(x-d/2,y-d/2,d*.15,color===2?4:5)
    }
    if(seed!==1)for(let j=-1;j<=1;j++){
      const x=w/2,y=h/2+j*213
      medallion(x,y,126,2,1);medallion(x,y,119,1,1);medallion(x,y,110,3,1)
      for(let i=0;i<8;i++){
        const a=PI*i/4
        flower(x+64*cos(a),y+64*sin(a),23,i%2?4:2)
      }
      flower(x,y,49,1);flower(x,y,25,2)
    }
    c.restore()
    for(let y=0;y<h;y+=2){
      c.fillStyle='rgba(20,8,2,'+(.07+rand()*.18)+')';c.fillRect(0,y,w,1.08)
    }
    for(let k=0;k<34000;k++){
      c.fillStyle=k%2?'#220c0638':'#fff2ca2e'
      c.fillRect(w*rand(),h*rand(),1+rand(),1+rand()*2)
    }
    const grad=c.createLinearGradient(0,0,w,0)
    for(let j=0;j<23;j++)grad.addColorStop(j/22,'rgba(20,8,2,'+(.09+.083*cos(.92*j)+rand()*.1)+')')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
  })
}
function view(seed){
  const rand=random(seed*541+20)
  return litImage(512,344,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    const color=seed===1?['#b5b8b9','#f6c49a','#a49171','#60492b']:['#6e99b3','#d9dfd8','#8f9f8a','#193c38']
    for(const [j,t] of [0,.46,.62,1].entries())g.addColorStop(t,color[j])
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let k=0;k<125;k++){
      const u=rand()*w,y=25+rand()*92
      c.fillStyle='#f6ebcc22'
      c.beginPath();c.ellipse(u,y,20+rand()*66,rand()*11,0,0,2*PI);c.fill()
    }
    for(let j=0;j<6;j++){
      let y=0
      for(let x=0;x<w;x+=2){
        y=y*.93+(rand()-.5)*3
        const t=141+23*j+sin(j*2+x*.012)*24+cos(x*.031+j*2.3)*6+y
        c.fillStyle=['#7a8790','#71847e','#566e68','#53603f','#8b8055','#283c38'][j]
        c.fillRect(x,t,2.1,159)
        if(rand()<.04&&j>0){
          c.fillStyle='#344535'
          c.beginPath();c.ellipse(x,t,4+j,9+rand()*j*6,0,0,2*PI);c.fill()
        }
      }
    }
    for(let i=0;i<29000;i++){
      c.fillStyle=i%2?'#2c2e2952':'#ffe8c72e'
      c.fillRect(rand()*w,rand()*h,rand()*7,rand()*2)
    }
  })
}
const glass=new T.MeshStandardMaterial({color:0x65818a,metalness:.54,roughness:.095,opacity:.32,transparent:true,depthWrite:false})
const wood=paint(0x724532,.64),grey=paint(0x4d575b,.57)
const lining=paint(0xba9e78,.86)
function casework(g,w,h,edge){
  const depth=1.42
  box(g,lining,0,h/2,-depth,w+.11,h+.08,.08)
  for(const s of [-1,1]){
    box(g,lining,s*(w/2+.012),h/2,-.809,.062,h+.03,depth)
    box(g,wood,0,h/2+s*(h/2+.015),-.802,w+.052,.063,depth)
    box(g,edge,s*(w/2-.041),h/2,-.09,.082,h,.149)
    box(g,edge,0,h/2+s*(h/2-.045),-.095,w-.164,.09,.135)
  }
  plate(g,glass,0,h/2,-.117,w-.126,h-.119)
}
function folded(g,mat,w,h,x,y,z){
  const geo=new T.PlaneGeometry(w,h,32,12)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)/w,b=p.getY(i)/h+.5
    p.setZ(i,.033*sin(19*u+2*b)*(.93-b*.58)+.01*cos(43*u-1.6*b))
    p.setY(i,p.getY(i)-.025*(1-4*u*u)*(1-b))
  }
  geo.computeVertexNormals()
  mesh(g,geo,mat,x,y,z)
  for(let i=0;i<w*35;i++){
    const u=i/(w*35)-.5
    const Y=y-h/2-.025*(1-4*u*u)
    bar(g,0xbda987,[x+w*u,Y+.013,z+.03*sin(19*u)],[x+w*u+.004,Y-.053+.009*sin(i),z+.03*sin(19*u)],.004,4)
  }
}
function rugs(g,w){
  const cloth=[textile(reds,0),textile(reds,1),textile(indigo,2)]
  bar(g,brass,[-w/2,2.02,-1.09],[w/2,2.02,-1.09],.026)
  for(const [i,x] of [-.809,.023,.806].entries()){
    const h=[1.54,1.926,1.5][i]
    folded(g,cloth[(i+2)%3],[.839,1.03,.806][i],h,x,2.02-h*.5,i===1?-.955:-1.053)
  }
  for(let j=0;j<6;j++){
    const width=1.066+(j%3)*.043,x=.457+.021*sin(12*j)
    box(g,[0x80241c,0x8e6337,0x252e33][j%3],x,.063+.073*j,-.55,width,.094,.666)
    plate(g,cloth[j%3],x,.069+.073*j,-.21,width,.076)
  }
  for(let j=0;j<4;j++){
    const h=.65+j*.127,r=.088+.024*(j%2)
    const x=-1.02+j*.237,z=-.52+.035*sin(j*9)
    const roll=cyl(g,cloth[(j+1)%3],x,h*.5,z,r,r,h,18)
    roll.rotation.z=.061*sin(j)
    cyl(g,0x4c382e,x-.5*h*sin(roll.rotation.z),h+.001,z,r*.46,r*.45,.013,14)
  }
}
function gallery(g){
  function framed(seed,x,y,z,w,angle=0){
    const p=place(g,group(),x,y,z,angle),h=w*.762
    box(p,seed%2?wood:brass,0,0,0,w,h,.079)
    box(p,ivory,0,0,.043,w-.07,h-.07,.012)
    plate(p,view(seed),0,0,.056,w*.77,w*.518)
  }
  framed(0,-.187,1.354,-1.311,1.408)
  framed(1,.856,1.047,-1.313,.593)
  framed(2,.605,.558,-.452,.844,-.158)
  framed(3,-.514,.437,-.444,.619,.183)
  box(g,wood,0,.156,-.49,2.34,.305,.52)
  for(const x of [-.91,.007,1.122])cyl(g,brass,x,.283,-.474,.044,.04,.165,16)
}
function shopWindow(shop,x,y,w,h,antique){
  const g=place(shop,group(),x,y,0)
  const edge=antique?iron:grey
  casework(g,w,h,edge)
  if(antique)rugs(g,w)
  else gallery(g)
  for(let i=1;i<7;i++)box(g,edge,w*(i/7-.5),h/2,-.077,.029,h-.08,.058)
  for(let i=1;i<5;i++)box(g,edge,0,h*i/5,-.079,w-.089,i===2?.04:.029,.063)
  box(g,ivory,0,-.021,-.038,w+.106,.066,.257)
  const light=new T.Object3D()
  light.position.set(0,h-.223,-.526);light.userData.intensity=1.27;g.add(light)
  caption(g,antique?'Handwoven':'Watercolours',-.09,.259,-.145,.232,.087,'#ebe1cc','#181818',{style:'italic',size:.58})
}
function shopDoor(shop,x,h,antique){
  const g=place(shop,group(),x,.452,0)
  const edge=antique?dark:grey
  casework(g,1.09,h,edge)
  for(const s of [-1,1]){
    box(g,ivory,s*.523,1.226,.004,.088,2.563,.12)
    box(g,edge,s*.446,1.224,-.075,.088,2.43,.127)
  }
  for(const y of [.47,2.172])box(g,edge,0,y,-.069,.879,.118,.121)
  box(g,edge,0,.26,-.046,.886,.377,.085)
  box(g,edge,0,.274,.004,.712,.245,.027)
  box(g,brass,0,.349,.027,.321,.053,.021)
  box(g,edge,0,2.324,-.074,.037,.318,.063)
  bar(g,brass,[.343,.934,-.016],[.343,1.403,-.016],.017)
  for(const y of [.934,1.403])bar(g,brass,[.343,y,-.072],[.343,y,-.016],.019)
  bar(g,brass,[-.185,1.49,-.087],[0,1.73,-.071],.003)
  bar(g,brass,[.185,1.49,-.087],[0,1.73,-.071],.003)
  caption(g,antique?'ORIENTAL CARPETS':'THE GALLERY',0,1.445,-.061,.435,.153,'#263237','#fff3d4',{size:.42})
  const room=new T.MeshBasicMaterial({map:bitmap(antique?'witsand_woolshop':'art_studio'),vertexColors:true})
  room.userData.light='shop'
  const curved=new T.PlaneGeometry(1.045,h,20,8)
  const {position,uv}=curved.attributes,colors=[]
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)-.5,v=uv.getY(i)-.5
    const dim=.59-.27*(v*v+u*u)*2
    colors.push(dim,dim,dim)
    position.setX(i,.526*sin(PI*u))
    position.setZ(i,-.221-.807*cos(PI*u))
    uv.setXY(i,(antique?.442:.281)+u*.277,.49+.336*v)
  }
  curved.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,curved,room,0,h/2,0)
  const lamp=new T.MeshStandardMaterial({color:0xd5bd8e,roughness:.41,emissive:0xffc067})
  lamp.userData.light='sconce'
  const a=antique?.573:-.573
  box(g,iron,a,2.38,.085,.134,.197,.158)
  cyl(g,lamp,a,2.345,.185,.068,.071,.14,12)
  cyl(g,iron,a,2.418,.185,.085,.076,.055,12)
  cyl(g,iron,a,2.269,.185,.075,.076,.017,12)
}
export function lowerShops(shop){
  shopWindow(shop,1.65,.82,2.58,2.17,false)
  shopWindow(shop,7.36,.811,2.693,2.182,true)
  shopDoor(shop,3.903,2.544,false);shopDoor(shop,5.203,2.55,true)
}
