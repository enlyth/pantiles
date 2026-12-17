import * as T from 'three'
import {artCanvas} from './mobile.js'
import {framptons} from './framptons.js'
import {dukeRoom,dukeDoor} from './dukeRooms.js'
import {opening,clearPane} from './dukeEntry.js'
import {fishRoom} from './dukeRoomsFish.js'
import {shopRoom} from './shopRooms.js'
import {textureFile} from './core.js'
import {victoriaFront,victoriaLevel,cornFront,terraceDoor} from './lowerHouses.js'
import {hangingBasket} from './furniture.js'
import {suspend} from './gust.js'

// All dimensions in metres. Street is +Z. The upper walk arcade is built
// separately so its cornice, deck and railings can bridge adjoining premises.
const cube = new T.BoxGeometry(), plane = new T.PlaneGeometry()
const post = new T.CylinderGeometry(0.5, 0.5, 1, 8)
const mats = new Map()
function cached(key, make) {
  if (!mats.has(key)) mats.set(key, make())
  return mats.get(key)
}
function paint(color, roughness=.78, metalness=0) {
  if (color.isMaterial) return color
  return cached([color,roughness,metalness].join(), () => new T.MeshStandardMaterial({color,roughness,metalness}))
}
function tint(color, strength) {
  return new T.Color(color).multiplyScalar(strength).getHex()
}
export function bitmap(name) {
  return textureFile('architecture/'+name+'.webp',!name.endsWith('_n'))
}
function stone(name,color=0xffffff) {
  return cached(name+color,()=>new T.MeshStandardMaterial({
    color, map:bitmap(name), normalMap:bitmap(name+'_n'),
    normalScale:new T.Vector2(.62,.62), roughness:.91,
  }))
}
function canvas(w,h,draw) {
  const el = artCanvas(w,h)
  draw(el.getContext('2d'),w,h)
  const map = new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
const css = c => '#'+new T.Color(c).getHexString()
// Shop identities from the street photographs. Frame, lettering, fascia, lettering style.
// Some signboards are a different colour to the paint on the door and stallrisers.
const fronts={
  'La Casa Vecchia':[0x272420,0x292925,0xf8f5ec,'serif'],
  'The Pantiles News':[0xece8da,0x223629,0xf8f5ec,'serif'],
  'Taw':[0xf4eee4,0x242627,0xf5f1e8,'serif'],
  'Catherine Hills':[0xf4f1e8,0x393735,0xf4f1e8,'hills'],
  'Collared':[0x73442e,0xf5be5c,0x724531,'gilt'],
  'Eggs Eleven':[0x272a32,0xf9f4e8,0x211e21,'eggs'],
  'Ripples':[0xfbf6ed,0x181717,0xfffbf6,'ripples'],
  'Sweet Fifteen':[0x9ecac5,0x2f4243,0xeff3e9,'sweet'],
  'Söderberg':[0xfaf7ed,0x282523,0xf8f3e9,'serif'],
  'The Duke of York':[0x243139,0xf8e9c6,0x273840,'pub'],
  'Trevor Mottram':[0x1d423b,0xf8e4bd,0x193732,'kitchen'],
  'Peter Jenner':[0xf1ebdc,0x3a3222,0xebe4d8,'jenner'],
  'The Diamond Setter':[0x20354a,0xe4c37b,0x1a2c40,'jewel'],
  'The CakeShed':[0x32413d,0x293633,0xede9dd,'cake'],
  'Kumquat':[0x244540,0xe3bd78,0x1e3a38,'kumquat'],
  'Charlotte’s':[0x263331,0xe2c898,0x20302f,'cocktail'],
  'Pantiles Cameras':[0xe7e3d6,0x143679,0xf0e9da,'camera'],
  'Futon Company':[0xf0ebdf,0x241e19,0xf5f0e4,'modern'],
  'The Buzz':[0x23312c,0xddd2b7,0x223331,'modern'],
  'The Spa Galleries':[0x303530,0xf2eace,0x252a29,'serif'],
  'Hattons':[0xeae6da,0x192d46,0xf1eee7,'hattons'],
  'Dee Airey':[0xece6d9,0x25302e,0xfffaf0,'serif'],
  'Pantiles Bride':[0xe6e0d4,0x3c3a35,0xfffaf0,'serif'],
  'The Wine Rooms':[0x262222,0xe6d9c7,0x3b3533,'serif'],
  'The Pantiles Café':[0xe4e1d4,0x262829,0xedeadd,'pub'],
  'The Ragged Trousers':[0x40342d,0xf4ce9c,0x433128,'pub'],
  'The Tunbridge Wells Hotel':[0x363834,0xe3c791,0x2e322f,'pub'],
  'Fairfax Gallery':[0xfbf7ef,0x59554b,0xfffcf5,'modern']
}
const serif='Georgia,"Times New Roman",serif',sans='Arial,sans-serif'
function type(c,str,x,y,size,width,font=serif,tracking=.06){
  c.textAlign='center'
  c.textBaseline='middle'
  c.font=size+'px '+font
  c.letterSpacing=(size*tracking)+'px'
  c.fillText(str,x+size*tracking*.5,y,width)
}
function disk(c,x,y,r,color) {
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}
function ornament(c,x,y,h){
  c.save()
  c.translate(x,y)
  c.scale(h,h)
  c.strokeStyle=c.fillStyle
  c.lineWidth=.041
  for(let i=0;i<2;i++){
    c.scale(-1,1)
    c.beginPath()
    c.moveTo(0,.14)
    c.bezierCurveTo(-.12,.01,-.05,-.25,.09,-.17)
    c.bezierCurveTo(.22,-.07,.04,.13,.28,.16)
    c.bezierCurveTo(.59,.19,.51,-.24,.31,-.13)
    c.bezierCurveTo(.23,-.08,.32,.07,.36,-.034)
    c.stroke()
    c.beginPath()
    c.moveTo(0,.14)
    c.bezierCurveTo(.57,.28,.53,-.25,.78,.02)
    c.bezierCurveTo(1,.23,1.03,.04,1,-.01)
    c.bezierCurveTo(.82,.34,.49,-.2,.41,.009)
    c.fill()
  }
  c.restore()
}
function wordmark(c,name,style,w,h){
  const cx=w/2,cy=h*.545
  const label=(str=name.toUpperCase(),size=.56,font=serif,tracking=.12,extent=.92,y=cy,x=cx)=>
    type(c,str,x,y,h*size,w*extent,font,tracking)
  switch(style){
    case 'hills': {
      label('Catherine Hills',.646,'Georgia, serif',.069,.84)
      break
    }
    case 'eggs': {
      const d=Math.min(.59*h,w*.077)
      label('EGGS',.415,sans,.24,.31,cy,cx-3.45*d)
      label('ELEVEN',.415,sans,.24,.36,cy,cx+1.38*d)
      c.strokeStyle='#c99e4d'
      c.lineWidth=h*.036
      c.beginPath()
      c.ellipse(cx-1.23*d,cy-.06*h,.35*d,.378*h,0,.18,Math.PI*2)
      c.lineTo(cx-1.57*d,cy-.06*h)
      c.stroke()
      break
    }
    case 'kitchen':
      c.strokeStyle=c.fillStyle
      c.lineWidth=h*.018
      c.strokeRect(h*.11,h*.102,w-h*.22,h*.796)
      if(!name) ornament(c,cx,h*.49,1.09*h)
      else {
        label('TREVOR MOTTRAM',.49,serif,.20,.75,h*.457)
        label('KITCHENWARE  ·  SINCE 1975',.135,sans,.16,.7,h*.77)
      }
      break
    case 'gilt':
      c.save()
      c.translate(cx,0)
      c.scale(.72,1)
      label('COLLARED',.73,'"Times New Roman",serif',.012,.75,cy,0)
      c.restore()
      break
    case 'camera': label('PANTILES   CAMERA   &   BINOCULAR   CENTRE',.58,serif,.024,.95);break
    case 'sweet':
      label('SWEET  FIFTEEN',.51,sans,.11,.78)
      for(const s of [-1,1]){
        for(let i=0;i<3;i++)disk(c,w*(.5+.41*s)+(i-1)*.15*h,h*.48+(i%2)*h*.11,.114*h,['#b9947b','#86b6a6','#d69399'][i])
      }
      break
    case 'jewel': {
      const x=cx-Math.min(.38*w,3.3*h)
      c.strokeStyle=c.fillStyle
      c.lineWidth=h*.028
      c.beginPath()
      for(const [dx,dy] of [[-.31,.42],[-.18,.245],[.18,.245],[.31,.42],[0,.78],[-.31,.42],[.31,.42]]){
        c.lineTo(x+dx*h,dy*h)
      }
      c.stroke()
      label('THE DIAMOND SETTER',.425,serif,.037,.67,.47*h,cx+h*.24)
      label('ENGAGEMENT & WEDDING RING SPECIALISTS',.119,sans,.09,.7,.762*h,cx+h*.24)
      break
    }
    case 'cake':
      label('THE',.525,sans,.075,.18,cy,cx-.283*w)
      label('CAKE',.68,serif,.012,.292)
      label('SHED',.525,sans,.075,.224,cy,cx+.292*w)
      break
    case 'cocktail':
      label('C h a r l o t t e ’ s',.68,serif,.22,.8);break
    case 'kumquat': {
      const x=cx-Math.min(w*.39,h*2.74)
      c.save()
      c.translate(x,h*.5)
      for(let i=0;i<8;i++){
        c.rotate(Math.PI/4)
        c.beginPath()
        c.ellipse(0,-.198*h,.044*h,.157*h,.32,0,Math.PI*2)
        c.fill()
      }
      c.restore()
      label('KUMQUAT',.64,serif,.116,.629,cy,cx+h*.26);break
    }
    case 'hattons':
      label('HATTONS',.58,serif,.185,.72,h*.465)
      label('DELI  &  CAFÉ',.155,sans,.22,.6,h*.804);break
    case 'jenner':
      c.translate(cx,0)
      c.transform(1,0,-.16,1,.1*h,0)
      label('PETER JENNER',.65,serif,.087,.93,cy,0)
      break
    case 'modern': label(undefined,.53,sans,.224);break
    case 'pub': label(undefined,.616,serif,.15,.8);break
    case 'serif': label(name,.608,serif,.02,.81);break
    case 'ripples': label('Ripples',.91,'"Times New Roman",serif',-.055);break
    default: label()
  }
}
function sign(label,bg,fg,aspect,font=0) {
  return cached(['sign',label,bg,fg,aspect,font].join(),()=>{
    const resolution = aspect<2 ? 128 : aspect<7 ? 512 : 1024
    const map = canvas(resolution,Math.max(64,Math.round(resolution/aspect)),(c,w,h)=>{
      c.fillStyle=css(bg)
      c.fillRect(0,0,w,h)
      c.fillStyle=css(fg)
      c.save()
      c.shadowOffsetY=1
      c.shadowBlur=1.6
      c.shadowColor='rgba(0,0,0,.4)'
      if(typeof font==='string')wordmark(c,label,font,w,h)
      else {
        c.font=(font===2?'italic ':'')+h*(font===1?.54:.67)+'px '+[serif,sans,serif][font]
        c.textBaseline='middle'
        c.textAlign='center'
        c.letterSpacing=(h*[.085,.135,.011][font])+'px'
        c.fillText(font===2?label:label.toUpperCase(),w/2,h*.54,w*.92)
      }
      c.restore()
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'rgba(24,20,17,.44)')
      g.addColorStop(.23,'rgba(24,20,17,0)')
      g.addColorStop(.90,'rgba(24,20,17,0)')
      g.addColorStop(1,'rgba(24,20,17,.21)')
      c.fillStyle=g
      c.fillRect(0,0,w,h)
      for(let j=0;j<w*.65;j++){
        c.fillStyle='rgba(39,31,28,.055)'
        c.fillRect((j*137.508)%w,0,1,(j*103.2)%(.19*h))
      }
    })
    return new T.MeshStandardMaterial({map,roughness:.63})
  })
}

// A shared sheet for small artwork on plates, price tickets and window vinyl.
// Insets keep neighbouring panels separate when mipmapped at a distance.
const designs=new Map()
let sheet,art,used=0
const shelves=[]
function print(key,w,h,draw) {
  if(designs.has(key))return designs.get(key)
  const side=2048,pad=6,W=w+2*pad,H=h+2*pad
  let row
  for(const band of shelves){
    if(band.x+W<=side&&band.h>=H&&(!row||band.h<row.h))row=band
  }
  if(!row){
    if(!sheet||used+H>side){
      sheet=canvas(side,side,()=>{})
      art=new T.MeshStandardMaterial({map:sheet,alphaTest:.34,roughness:.55})
      shelves.length=used=0
    }
    row={x:0,y:used,h:H}
    shelves.push(row)
    used+=H
  }
  const x=row.x+pad,y=row.y+pad,c=sheet.image.getContext('2d')
  row.x+=W
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.rect(0,0,w,h)
  c.clip()
  draw(c,w,h)
  c.restore()
  sheet.needsUpdate=true
  const geo=plane.clone(),uv=geo.attributes.uv
  for(let j=0;j<4;j++) uv.setXY(j,(x+uv.getX(j)*w)/side,1-(y+(1-uv.getY(j))*h)/side)
  const product=[geo,art]
  designs.set(key,product)
  return product
}

// Streaking, nicks and dirt on painted cills and pilasters. The map is shared
// across colours to keep timber in a single batch per street section.
let patina
function joinery(color) {
  if(!patina){
    patina=canvas(128,512,(c,w,h)=>{
      let k=27
      const rnd=()=>((k=Math.imul(1664525,k)+1013904223)>>>0)/4294967296
      const img=c.createImageData(w,h)
      for(let x=0;x<w;x++){
        let grain=(rnd()-.5)*12
        const drip=rnd()**8*.28
        for(let y=0;y<h;y++){
          const i=(y*w+x)*4,edge=Math.min(x,w-x-1,y,h-y-1)
          grain=Math.min(8,Math.max(-8,grain+rnd()-.5))
          const stain=22*(y/h)**9+128*drip*(1-y/h)**3
          const chip=edge<5&&rnd()<.39/(edge+1)?rnd()*87:0
          const t=247+grain-rnd()*9-50/(1+edge*1.2)-stain-chip
          img.data.set([t,t-stain*.064,t-stain*.13,255],i)
        }
      }
      c.putImageData(img,0,0)
    })
  }
  return cached('timber'+color,()=>new T.MeshStandardMaterial({
    color:new T.Color(color).multiplyScalar(1.155),map:patina,roughness:.58
  }))
}
// Sash windows have a separate box frame, glazing bars and a shaded, reflective
// inner pane. Blinds and curtains sit visually behind the exterior reflection.
function glazing(variant,room=false) {
  if(room)return cached('room'+variant,()=>{
    const pane=glazing(variant).clone()
    pane.userData.sash=true
    return pane
  })
  return cached('glass'+variant,()=>{
    const map=canvas(192,256,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#111516')
      g.addColorStop(.75,'#333632')
      g.addColorStop(1,'#141819')
      c.fillStyle=g
      c.fillRect(0,0,w,h)
      if(variant%2===0){
        for(let x=0;x<w;x++) {
          const edge=Math.min(x,w-x)
          const light=65+35*Math.sin(x*.36)+17*Math.sin(x*.92)
          c.fillStyle='rgb('+light+','+(light*.95)+','+(light*.85)+')'
          if(edge<33 || variant===4) c.fillRect(x,0,1,h)
        }
      }
      if(variant%3!==0) {
        const end=[0,84,144,0,44,238][variant]
        for(let y=0;y<end;y+=5) {
          const l=82+Math.min(50,y)
          c.fillStyle='rgb('+l+','+(l*.97)+','+(l*.9)+')'
          c.fillRect(0,y,w,3.5)
        }
      }
      c.shadowBlur=18
      c.shadowColor='#000'
      c.lineWidth=9
      c.strokeRect(0,0,w,h)
    })
    const pane=new T.MeshStandardMaterial({map,roughness:.17,metalness:.22,envMapIntensity:1.05})
    pane.userData.light='pane'+variant
    return pane
  })
}
function glass(variant=0) {
  return cached('display'+variant,()=>new T.MeshStandardMaterial({
    color:[0x415652,0x405358,0x2f4546][variant],metalness:.61,roughness:[.105,.081,.14][variant],
    transparent:true,opacity:[.412,.347,.489][variant],depthWrite:false,envMapIntensity:1.63
  }))
}

// A few hundred tiny, folded leaves and geranium petals in one indexed mesh.
const plants=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.8})
export function flowers(width,rand) {
  const p=[],i=[],uv=[],c=[]
  const color=new T.Color()
  function petal(x,y,z,a,L,W,H,m) {
    const j=p.length/3,u=Math.cos(a),v=Math.sin(a)
    const X=x+u*L*.49,Y=y+H*.73+.012,Z=z+v*L*.49
    p.push(x,y,z, X-v*W,Y,Z+u*W, x+u*L,y+H,z+v*L, X+v*W,Y+.01,Z-u*W)
    uv.push(0,0,0,1,1,1,1,0)
    i.push(j,j+1,j+2,j+2,j+3,j)
    for(const b of [.51,.78,1.2,.9]) c.push(m.r*b,m.g*b,m.b*b)
  }
  for(let j=0;j<width*82;j++){
    const x=(rand()-.5)*width,z=(rand()-.5)*.29
    const y=(rand()-.27)*.17-(z>.09?rand()*.28:0)
    for(let k=0;k<5;k++) {
      color.setHSL(.205+rand()*.11,.46+rand()*.26,.16+rand()*.26,T.SRGBColorSpace)
      petal(x,y,z,k*2.38,.08+rand()*.06,.025,.14*(rand()-.36),color)
    }
    if(rand()<.42) {
      color.set([0xc32548,0xe22265,0x882871,0xd4367c,0xfdf4de][Math.floor(rand()*5)])
      for(let k=0;k<7;k++) petal(x,y+.112,z+.019,k*.897,.045,.023,.035*rand(),color)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(i)
  geo.computeVertexNormals()
  return geo
}
// Individually decorated stock fronts use the same atlas as the signs.
function plate(kind){
  return print('china'+kind,112,112,c=>{
    const rim=['#284669','#a4222a','#243b2b','#ad8873','#156e88','#716457'][kind]
    const base=['#fcfcfa','#b53527','#ecf2de','#f1dfca','#fff4dd','#fff8ef'][kind]
    disk(c,56,56,55,rim)
    disk(c,56,56,53,base)
    c.translate(56,56)
    if(kind===1){
      for(let i=0;i<113;i++)disk(c,Math.cos(i*2.4)*5*Math.sqrt(i),Math.sin(i*2.4)*5*Math.sqrt(i),2.3,'#fff7ed')
    }else if(kind===3){
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11){
        c.fillStyle=['#916853','#f6d38a','#ce3829','#254f61','#678c8a'][(i*3+j*5+29)%5]
        c.fillRect(i*14.4-6,j*14.4-6,12,12)
      }
    }else{
      disk(c,0,0,35,rim)
      disk(c,0,0,33,base)
      for(let i=0;i<28;i++){
        c.rotate(Math.PI/14)
        disk(c,45,0,i%2?4.3:2.3,rim)
        disk(c,45,0,i%2?3.2:1.2,base)
        disk(c,38,-3,1.22,rim)
        if(i%2===0)disk(c,15,0,3.4,rim)
      }
    }
    const g=c.createRadialGradient(2,5,12,0,0,41)
    g.addColorStop(0,'rgba(118,93,77,0)')
    g.addColorStop(.69,'rgba(118,93,77,.19)')
    g.addColorStop(1,'rgba(118,93,77,0)')
    disk(c,0,0,41,g)
  })
}
function packet(kind){
  return print('packet'+kind,96,128,c=>{
    const dye=['#385575','#874b2a','#537a6a','#f4d77d','#ad3d33','#cc805a'][kind]
    c.fillStyle=dye
    c.fillRect(0,0,96,128)
    for(let i=0;i<90;i++)disk(c,(i*17)%95,(i*13.47)%128,2.6,'#ffffef64')
    c.fillStyle='#fffbe9'
    c.fillRect(9,29,78,66)
    c.fillStyle='#243f42'
    type(c,['TEA','COCOA','HERBS','GINGER','TOMATO','ORANGE'][kind],48,48,15,72)
    ornament(c,48,66,15)
    type(c,'PANTILES',48,83,8,63,sans,.12)
  })
}
function picture(kind){
  return print('print'+kind,228,164,(c,w,h)=>{
    const tones=[
      ['#e2bf84','#efb892','#ae8270','#4c4444','#423c38'],
      ['#9aafb2','#ece2c9','#939c8a','#52636b','#252d33'],
      ['#728790','#dbccb0','#547e87','#c59f7a','#5b3530']
    ][kind]
    const g=c.createLinearGradient(0,0,0,115)
    g.addColorStop(0,tones[0]);g.addColorStop(.73,tones[1]);g.addColorStop(1,tones[0])
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    disk(c,w*(.29+.18*kind),h*.35,12,'#ffebc8')
    for(let i=0;i<3;i++){
      c.fillStyle=tones[2+i]
      c.beginPath()
      c.moveTo(0,h)
      for(let j=0;j<=w;j++)c.lineTo(j,82+22*i+Math.sin(j*.021+i*4)*23+Math.sin(j*.062+i)*5+Math.sin(j*22)*1.6)
      c.lineTo(w,h);c.fill()
    }
    for(let j=0;j<3700;j++){
      c.fillStyle=j%3?'#533e2e12':'#ffffef26'
      c.fillRect((j*85.045)%w,(j*41.731)%h,1.4,1)
    }
  })
}
function chalkboard(name){
  return print('blackboard'+name,144,184,(c,w)=>{
    c.fillStyle='#252a28'
    c.fillRect(0,0,w,184)
    c.fillStyle='#f7eacf'
    ornament(c,72,23,24)
    type(c,name,72,49,18,122)
    const drinks=/york|trousers|pub|tap|charlotte/i.test(name)?['Real ales','Wine  &  spirits','Cocktails']:['Fresh coffee','Tea  &  cake','All day brunch']
    drinks.forEach((s,i)=>type(c,s,72,83+i*26,15,118))
    ornament(c,72,166,14)
  })
}
const china=new T.CylinderGeometry(.5,.45,.051,10)
const bowl=new T.CylinderGeometry(.5,.335,1,9)
const bead=new T.SphereGeometry(.5,7,4)
const handleHoop=new T.TorusGeometry(.036,.008,3,9)
const polished=c=>cached('stock'+c,()=>{
  const m=new T.MeshStandardMaterial({color:c,roughness:.36,emissive:0x211508})
  m.color.multiplyScalar(1.92)
  return m
})
// Flat mouldings, scrolls and cast-iron spearheads over three-dimensional rails.
function ironwork(){
  return print('ironwork',160,224,(c,w,h)=>{
    c.strokeStyle=c.fillStyle='#181b1b'
    c.lineWidth=5
    c.beginPath()
    c.moveTo(79,34);c.lineTo(79,h)
    c.stroke()
    for(const y of [43,54,173,218])c.fillRect(0,y,w,5)
    for(const x of [0,80,160]){
      disk(c,x,38,7,'#181b1b')
      c.beginPath()
      for(const [u,v] of [[-8,23],[0,2],[8,23],[0,34]])c.lineTo(x+u,v)
      c.fill()
    }
    for(let i=0;i<2;i++){
      c.save()
      c.translate(80,0)
      c.scale(i===0?-1:1,1)
      for(const y of [80,147,198]){
        c.beginPath()
        c.arc(40,y,y===198?19:24,0,Math.PI*2)
        c.stroke()
      }
      c.beginPath()
      c.moveTo(0,59);c.bezierCurveTo(0,117,80,110,80,167)
      c.moveTo(80,59);c.bezierCurveTo(80,117,0,110,0,167)
      c.stroke()
      c.restore()
    }
  })
}
function blade(name,bg,fg) {
  return cached('blade'+name+bg,()=>{
    const map=canvas(384,320,(c,w,h)=>{
      c.fillStyle=css(bg)
      c.fillRect(0,0,w,h)
      c.strokeStyle=css(fg)
      c.lineWidth=2
      c.strokeRect(13,13,w-26,h-26)
      c.strokeRect(18,18,w-36,h-36)
      c.fillStyle=css(fg)
      c.textAlign='center'
      c.textBaseline='middle'
      c.beginPath()
      c.arc(w/2,94,50,0,Math.PI*2)
      c.stroke()
      c.font='italic 76px Georgia,serif'
      c.fillText(name.replace(/^the /i,'')[0],w/2,97)
      const [a,...b]=name.toUpperCase().split(' ')
      c.font='44px Georgia,serif'
      c.letterSpacing='4px'
      const lines=b.length?[a,b.join(' ')]:[a]
      lines.forEach((line,i)=>c.fillText(line,w/2,lines.length>1?187+45*i:213,w-62))
      c.font='14px Arial,sans-serif'
      c.fillText('THE PANTILES',w/2,273,w-74)
    })
    return new T.MeshStandardMaterial({map,roughness:.58})
  })
}

// Face-specific UVs retain real-world brick and slate sizes across lot widths.
function masonryBox(w,h,d,tile) {
  const mesh = cube.clone(), uv=mesh.attributes.uv
  for(let j=0;j<24;j++) {
    uv.setXY(j, uv.getX(j)*(j<8?d:w)/tile,uv.getY(j)*(j>=8&&j<16?d:h)/tile)
  }
  return mesh
}
// Give the street wall a fine grid on the front only. Vertex tints reproduce
// slow runoff below the cornice and weathering around the projecting floors.
// The other five faces can keep their original single quads.
function rain(geometry,W,H,rise,seed,openBase=false) {
  const {position,uv}=geometry.attributes
  const ix=Array.from(geometry.index.array),p=Array.from(position.array),t=Array.from(uv.array)
  const col=Array.from({length:p.length},()=>1)
  const width=uv.getX(17),height=uv.getY(16)
  const hash=k=>Math.abs(Math.sin(seed*64.819+k*123.17)*5637.11)%1
  const n=Math.ceil(W/.426),rows=Math.ceil(H/.531)
  ix.splice(24,6)
  // The former bank has separate ceilings around a through stairwell.
  // Leave out the lower face of its otherwise solid upper storeys.
  if(openBase)ix.splice(18,6)
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/rows,x=W*u,y=H*v,k=p.length/3
    p.push(u-.5,v-.5,.5)
    t.push(u*width,v*height)
    const wet=hash(i)**4,edge=Math.min(x,W-x)
    const runoff=.116*wet+(.145+.129*wet)*Math.exp(-(H-y)*2.38)+.147*Math.exp(-edge*4.13)
    const stain=.078*Math.exp(-y*3.7)+.125*Math.exp(-(rise-y%rise)*7)+.054*hash(i+j*17)
    const scale=1.06-runoff-stain
    col.push(scale,scale-.036*wet,scale-.052*wet)
    if(i<n&&j<rows)ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geometry.setIndex(ix)
  geometry.deleteAttribute('normal')
  geometry.computeVertexNormals()
}
function roofPanel(a,b,c,d) {
  const geo=new T.BufferGeometry()
  const points=[a,b,c,...(d?[d]:[])]
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  const alongX=a[2]===b[2]
  geo.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(p=>[
    p[alongX?0:2]/3.1,Math.hypot(p[1]-a[1],p[alongX?2:0]-a[alongX?2:0])/3.1
  ]),2))
  geo.setIndex(d?[0,1,2,0,2,3]:[0,1,2])
  geo.computeVertexNormals()
  return geo
}
function triangle(w,h) {
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute([-w/2,0,0,w/2,0,0,0,h,0],3))
  geom.setAttribute('uv',new T.Float32BufferAttribute([0,0,w/3,0,w/6,h/3],2))
  geom.setIndex([0,1,2])
  geom.computeVertexNormals()
  return geom
}
const cream=0xf0ede1, chalk=0xf6f4ed, stoneGrey=0xa8a399, iron=0x27282a, lead=0x525358, coal=0x161a1a
const brass=paint(0xd7ab65,.28,.64)
const frames=[0x233633,0x26363d,0x24302c,0x34312b,0x515a57,0xdedacc,0x34484b,0x442934]

export function building({
  width:w,depth:d=11,floors=3,style='stucco',name='',shopColor,wallColor,seed=1,
  signY=3.3,arcade=false,bay=false,awning=false,projection=0,pediment=false,
  balcony=false,veranda=false,trim,number='',bays,sideWindows=true
}) {
  let state=Math.imul((Number(seed)||1)>>>0,0x9e3779b1)>>>0
  const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const pick=a=>a[Math.floor(rng()*a.length)]
  const group=new T.Group()
  group.name=String(name || number || 'The Pantiles')
  if(name==='The Grey Lady')return group
  function add(geometry,mat,x,y,z,sx=1,sy=1,sz=1,parent=group) {
    const m=new T.Mesh(geometry,paint(mat))
    m.position.set(x,y,z)
    m.scale.set(sx,sy,sz)
    m.castShadow=!m.material.transparent&&!m.material.isMeshBasicMaterial
    m.receiveShadow=true
    parent.add(m)
    return m
  }
  const box=(x,y,z,W,H,D,m,p)=>add(cube,m,x,y,z,W,H,D,p)
  const rod=(x,y,z,D,H,m,p)=>add(post,m,x,y,z,D,H,D,p)
  const face=(x,y,z,W,H,m,p)=>add(plane,m,x,y,z,W,H,1,p)
  const block=(x,y,z,W,H,D,m,t=2.45,p)=>add(masonryBox(W,H,D,t),m,x,y,z,W,H,D,p)
  const pivot=(x,y,z,angle=0,parent=group)=>{
    const g=new T.Group()
    g.position.set(x,y,z)
    g.rotation.y=angle
    parent.add(g)
    return g
  }
  const letter=(label,bg,fg,x,y,z,W,H,f=0,p)=>face(x,y,z,W,H,sign(label,bg,fg,W/H,f),p)
  const fish=/sankey|old fish/i.test(name), corn=/corn exchange/i.test(name)
  const victoria=/victoria/i.test(name), bath=/bath house/i.test(name), duke=/duke of york/i.test(name)
  // The survey envelope of the Bath House overlaps the upper stair
  // landing at Framptons. Keep the party wall continuous to the roof.
  if(bath)d=8.512
  const sussex=name==='Sussex House',society=name==='Tunbridge Wells Art Society',houses=sussex||society
  const special=corn||victoria||bath, blackSash=victoria||(!bath&&/duke|hotel|frampton|jenner/i.test(name))
  const camera=name==='Pantiles Cameras',cocktail=name==='Charlotte’s'
  const eggs=number===11,pet=number===9,ripples=number===13,sweets=number===15
  const kitchen=/mottram/i.test(name)&&!!number,jewel=number===39,jenner=number===43
  const bakehouse=number===7,futon=number===8,hills=number===21
  const front=(/mottram|diamond setter/i.test(name)&&!number)?null:fronts[name]
  if (front) {
    shopColor=front[0]
    trim=front[1]
  }
  if (futon) floors=3
  if (jewel){floors=3;style='brick'}
  if (fish) floors=1
  if (corn) floors=3
  if (victoria) floors=4
  if (bath||duke) floors=2
  const grand=arcade&&floors===4&&bay
  const half=w/2, first=3.95, rise=duke?2.5:bath?3.8:victoria?3.24:sussex?3:society?2.82:grand?3.094:pet?3.15:eggs?3.35:ripples?3.18:bakehouse?2.615:2.72+rng()*.38
  const H=first+(floors-1)*rise
  const store=shopColor??pick(frames)
  const ink=trim??(new T.Color(store).g>.4?0x222a2b:pick([0xede1c4,0xf9f3db,0xdabc83]))
  const storeShadow=tint(store,.58), storeEdge=tint(store,1.22)
  const brick=stone('red_bricks_04'), slate=stone('roof_slates_03',0xb0aeb0)
  const render=wallColor??(bath?0xffebca:pick([0xfffdf4,0xfff9ea,0xffffff,0xfffcf7]))
  const stucco=stone('white_stucco_02',render)
  stucco.color.set(render).multiplyScalar(1.28)
  const clapboard=style==='weatherboard'
  const wall=style==='brick'?brick:style==='yellowBrick'?stone('yellow_brick'):
    style==='tile'?stone('roof_slates_03',0xee9e72):stucco
  const P=projection
  const n=corn||bath?3:victoria?8:grand?1:pet||eggs||bakehouse||futon||number===33||number===35?2:number===37?3:bays??Math.max(1,Math.round(w/(bay?3.25:2.5)))
  const unit=w/n
  const frame=blackSash?iron:cream
  const darkSill=blackSash&&!duke||clapboard||corn
  const roofParapet=grand||eggs||ripples||sweets||number===33||number===35||number===37||jewel||
    pediment||special||houses||(!pet&&!clapboard&&!duke&&rng()<.34)
  // Preserve the independent sequence of blinds and window layouts
  // after removing the former shop panorama selection.
  rng()

  function sash(parent,x,y,z,W,height,cols=3,rows=4,outer=frame,details=true,shade=Math.floor(rng()*6)) {
    const surround=outer===iron?.095:.065
    const g=pivot(x,y,z,0,parent)
    // A hollow surround. The previous solid frame ended 2.5 mm behind
    // the glass, less than a depth step across the street on some GPUs.
    // Keep every backing well away from the pane, even on the small sashes.
    if(shade!=='taproom'&&shade!=='house')box(0,0,.006,W+.065,height+.075,.032,outer===iron?iron:0x756f65,g)
    for(const s of [-1,1]){
      box(s*(W-surround)/2,0,.062,surround+.003,height,.093,outer,g)
      box(0,s*(height-.075)/2,.062,W-2*surround,.078,.093,outer,g)
    }
    if(shade==='taproom')face(0,0,.066,W-2*surround+.008,height-.143,clearPane,g)
    else if(shade==='house')face(0,0,.095,W-2*surround,height-.15,glass(0),g)
    else face(0,0,.095,W-2*surround,height-.15,glazing(shade,true),g)
    box(0,-height/2-.01,.11,W+.17,.085,.21,darkSill?iron:cream,g)
    if (details) {
      for(const end of [-1,1]){
        box(end*(W/2-surround),0,.115,.04,height-.09,.054,chalk,g)
        box(0,end*(height/2-.073),.116,W-.12,.042,.051,chalk,g)
      }
      for(let i=1;i<cols;i++) box((W-2*surround)*(i/cols-.5),0,.119,.022,height-.15,.024,chalk,g)
      for(let i=1;i<rows;i++) box(0,(height-.15)*(i/rows-.5),.122,W-2*surround,i===rows/2?.051:.024,.03,chalk,g)
      if (!clapboard) {
        box(0,height/2+.07,.077,W+.18,.10,.19,outer,g)
        if (outer!==iron) box(0,height/2+.01,.098,W+.04,.025,.10,stoneGrey,g)
      }
    } else {
      box(0,0,.112,W-.095,.041,.038,chalk,g)
      box(0,0,.11,.029,height-.1,.031,chalk,g)
    }
  }

  function railing(y,Z,W,cross=false){
    box(0,y,Z/2,W,.145,Z,lead)
    for(const dy of [.08,.71,.82])box(0,y+dy,Z-.03,W,.035,.032,iron)
    const count=Math.ceil(W/(cross?1.07:.42))
    for(let i=0;i<=count;i++){
      const x=W*(i/count-.5),u=W/count
      rod(x,y+.475,Z-.03,cross?.056:.024,.83,iron)
      if(i%3===0)rod(x,y+.904,Z-.03,.058,.072,iron)
      if(i===count)continue
      if(cross){
        for(const s of [-1,1])box(x+u/2,y+.457,Z-.035,Math.hypot(u,.686),.044,.049,iron).rotation.z=s*Math.atan2(.686,u)
      }else decal(ironwork(),x+u/2,y+.478,Z-.029,u,.861)
    }
    for(const s of [-1,1]){
      for(const dy of [.08,.82])box(s*W/2,y+dy,Z/2,.03,.034,Z,iron)
      for(let j=.1;j<Z;j+=.14)rod(s*W/2,y+.46,j,.02,.8,iron)
    }
  }
  function guard(parent,W,y,z,H=.412) {
    const count=Math.ceil(W/.354)
    for(let i=0;i<count;i++)decal(ironwork(),W*((i+.5)/count-.5),y+H*.5,z,W/count,H,parent)
    for(const dy of [.033,.843])box(0,y+H*dy,z,W,.023,.036,iron,parent)
    for(const s of [-1,1])box(s*W*.495,y+H*.52,z,.033,H,.042,iron,parent)
  }

  // The curved sashes at No. 7 and the two stacked bow windows at No. 33.
  function bow(x,y,W,wh,level){
    const D=number===33?.626:.41,r=(W*W*.25+D*D)/(2*D),a=Math.asin(W*.5/r)
    const g=pivot(x,y,D-r)
    const outer=number===33?iron:cream
    function arc(offset,H,Y,mat) {
      const R=r+offset
      add(new T.CylinderGeometry(R,R,H,16,1,true,-a,2*a),mat,0,Y,0,1,1,1,g)
    }
    arc(0,level===2?rise:rise-.076,0,stucco)
    arc(.031,wh,0,glazing(number===33&&level===2?3:Math.floor(rng()*6)))
    for(const s of [-1,1]){
      arc(.068,.098,s*(wh/2+.046),outer)
      arc(.095,.056,s*(wh/2+.113),cream)
    }
    if(level===floors-1||bakehouse){
      arc(.151,.102,wh/2+.187,lead)
      arc(.122,.096,wh/2+.254,cream)
    }
    for(let i=0;i<=6;i++){
      const theta=a*(i/3-1),t=pivot(0,0,0,theta,g)
      box(0,0,r+.059,i===0||i===6?.119:i%2?.022:.053,wh+.114,.077,outer,t)
      if(i===0||i===6)box(0,0,r+.061,.108,rise-.089,.122,cream,t)
    }
    for(let i=1;i<4;i++)arc(.067,i===2?.046:.021,(i/4-.5)*wh,outer)
  }

  // The centre facets are wide on Collared and narrow on Eggs Eleven. Closing
  // the top and bottom profiles is important when walking tight to the wall.
  function canted(x,y,W,wh,level){
    const full=arcade&&floors===4
    const D=full?.852:pet?.937:.729,front=W*(eggs?.49:pet?.516:.566)
    const run=(W-front)/2,dia=Math.hypot(run,D)
    const g=pivot(x,y,P)
    const shade=pet?4:eggs?3:Math.floor(rng()*6)
    function slab(h,dy,m,extension=.011){
      const shape=new T.Shape()
      shape.moveTo(-W/2-extension,0)
      shape.lineTo(W/2+extension,0)
      shape.lineTo(front/2+extension,D+extension)
      shape.lineTo(-front/2-extension,D+extension)
      shape.closePath()
      const mesh=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
      mesh.rotateX(Math.PI*.5)
      add(mesh,m,0,dy+h/2,0,1,1,1,g)
    }
    const panels=[[0,D,0,front,2]]
    for(const s of [-1,1])panels.push([s*(front+run)*.5,D*.5,s*Math.atan2(D,run),dia,1])
    for(const [X,Z,theta,W,cols] of panels){
      const pane=pivot(X,0,Z,theta,g)
      const outside=full?rise+.025:wh+.318
      box(0,0,-.048,W+.018,outside,.105,cream,pane)
      const ww=W-(full?.279:.128)
      sash(pane,0,0,.006,ww,wh,cols,2,cream,true,shade)
      for(const s of [-1,1]){
        box(s*(W/2-.042),0,.071,.094,outside,.168,cream,pane)
        for(const dy of [wh/2+.035,wh/2+.108,-wh/2-.056])
          box(s*(W/2-.042),dy,.061,.163,.06,.226,chalk,pane)
      }
      if(full){
        for(const h of [-rise/2+.134,rise/2-.093])box(0,h,.051,W,.072,.133,stoneGrey,pane)
      }else if(!pet)guard(pane,W+.088,-wh/2-.074,.269,.408)
    }
    if(!full||level===floors-1){
      slab(.123,wh/2+.177,cream,.138)
      slab(.077,wh/2+.276,lead,.193)
      if(pet){
        const V=front*.837,top=wh/2+.567
        add(roofPanel([-front/2,wh/2+.301,D],[front/2,wh/2+.301,D],[V/2,top,0],[-V/2,top,0]),slate,0,0,0,1,1,1,g)
        for(const s of [-1,1]){
          const A=[s*front/2,wh/2+.301,D],B=[s*W/2,wh/2+.301,0]
          add(roofPanel(s===1?A:B,s===1?B:A,[s*V/2,top,0]),slate,0,0,0,1,1,1,g)
        }
      }
    }
    if(level===1){
      slab(.197,-wh/2-.131,cream,.111)
      slab(.056,-wh/2-.247,full?stoneGrey:lead,.087)
    }
  }

  function archway(x,y,W,H,z,parent=group) {
    const transom=print('arched',179,108,(c,w,h)=>{
      disk(c,w/2,h,w*.493,'#e2d5b6')
      disk(c,w/2,h,w*.437,'#302f2b')
      disk(c,w/2,h,w*.41,'#414a4b')
      c.strokeStyle='#b4b0a2'
      c.lineWidth=2
      for(let i=1;i<6;i++){
        const t=i*Math.PI/6
        c.beginPath()
        c.moveTo(w/2,h)
        c.lineTo(w/2+w*.413*Math.cos(t),h-w*.413*Math.sin(t))
        c.stroke()
      }
    })
    box(x,y,z,W,H,.149,store,parent)
    decal(transom,x,y+H*.5+.322,z+.082,W,.647,parent)
    for(const s of [-1,1])box(x+s*(W*.5-.024),y,z+.095,.069,H,.079,cream,parent)
    box(x,y+H/2,z+.114,W,.083,.108,cream,parent)
    rod(x+.238,y-.374,z+.134,.062,.171,brass,parent)
  }
  function flowerbox(x,y,z,W,parent=group) {
    box(x,y-.139,z+.163,W,.223,.232,iron,parent)
    box(x,y-.051,z+.163,W+.049,.054,.273,lead,parent)
    add(flowers(W,rng),plants,x,y,z+.167,1,1,1,parent)
  }
  function jewellerBracket(x){
    const g=pivot(x,0,.138)
    const plate=print('Catherine Hills projecting sign',384,309,(c,w,h)=>{
      c.fillStyle='#242621';c.fillRect(0,0,w,h)
      c.strokeStyle=c.fillStyle='#d5c6a8';c.lineWidth=4
      c.strokeRect(11,11,w-22,h-22)
      type(c,'CH',w*.5,h*.393,h*.392,w*.73,serif,-.077)
      type(c,'Catherine Hills',w*.5,h*.731,h*.12,w*.798,serif,.039)
      type(c,'JEWELLERY',w*.5,h*.859,h*.056,w*.582,serif,.192)
    })
    box(0,3.04,.067,.14,.997,.162,iron,g)
    box(0,3.427,.637,.057,.051,1.198,iron,g)
    const scroll=new T.TorusGeometry(.124,.012,6,22,Math.PI*1.87)
    for(let j=0;j<4;j++){
      const p=pivot(0,3.374,.324+j*.243,Math.PI/2,g)
      add(scroll,iron,0,0,0,.94,1.26,1,p).rotation.z=-.39
      add(bead,brass,-.091,.049,0,.026,.03,.019,p)
    }
    const panel=new T.Group()
    for(const z of [.498,1.005])rod(0,3.269,z,.023,.319,iron,panel)
    box(0,2.808,.743,.062,.64,.756,iron,panel)
    for(const s of [-1,1])decal(plate,.035*s,2.811,.744,.738,.614,panel).rotation.y=s*Math.PI/2
    suspend(g,panel,3.427)
    const letters=print('Bespoke and collections',602,92,(c,w,h)=>{
      c.fillStyle='#f1d9a4'
      type(c,'Bespoke & Collections',w*.5,h*.521,h*.44,w*.981,serif,.034)
    })
    decal(letters,-w*.234,2.19,.082,w*.369,.274)
  }
  function hangingSign(x) {
    const g=pivot(x,0,.147)
    const plate=blade(name,store,ink)
    box(0,3.136,.039,.105,.62,.169,iron,g)
    box(0,3.36,.644,.048,.049,1.359,iron,g)
    box(0,3.147,.293,.042,.039,.641,iron,g).rotation.x=-.698
    rod(0,3.362,1.327,.081,.101,brass,g)
    const panel=new T.Group()
    for(const z of [.555,1.133])rod(0,3.261,z,.021,.185,iron,panel)
    box(0,2.864,.844,.071,.688,.826,iron,panel)
    for(const s of [-1,1]){
      face(s*.037,2.864,.844,.797,.664,plate,panel).rotation.y=s*Math.PI/2
      box(0,2.864+s*.343,.844,.085,.035,.862,brass,panel)
    }
    suspend(g,panel,3.36)
  }

  function tavernSign(){
    const g=pivot(0,1.803,.087)
    g.scale.set(.886,.802,.823)
    const plate=print('duke panel',316,424,(c,w,h)=>{
      c.fillStyle='#121d24';c.fillRect(0,0,w,h)
      c.strokeStyle='#bc9756';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12)
      c.lineWidth=2;c.strokeRect(14,14,w-28,h-28)
      c.fillStyle='#edd49c'
      ornament(c,158,60,68)
      for(const [line,y,size] of [['THE',116,31],['DUKE',177,78],['OF YORK',252,48],['FULLER’S',373,28]])type(c,line,158,y,size,263,serif,.064)
      ornament(c,158,311,70)
    })
    box(0,3.88,.073,.139,1.451,.233,iron,g)
    for(const dh of [-.871,.871]){
      box(0,3.91+dh,.816,.096,.091,1.659,iron,g)
      box(0,3.91+dh,.95,.139,.059,1.246,brass,g)
    }
    box(0,3.95,.946,.114,1.681,1.237,coal,g)
    for(const s of [-1,1]){
      decal(plate,s*.059,3.95,.946,1.223,1.64,g).rotation.y=s*Math.PI/2
      box(0,3.95,.946+s*.646,.147,1.766,.067,iron,g)
      add(bead,brass,0,4.904,.946+s*.646,.129,.174,.129,g)
    }
    box(0,4.89,.946,.196,.09,1.46,iron,g)
    box(0,5.048,.964,.113,.22,1.013,0x8f2029,g)
    for(const s of [-1,1])letter('Fuller’s',0x8f2029,cream,s*.063,5.048,.964,1.008,.213,0,g).rotation.y=s*Math.PI/2
  }
  function tavernFront(){
    // The gable is square above a diagonal entrance under its corner.
    const cut=1.16
    dukeRoom(group,w,d,wall,block)
    box(-cut/2,.03,.033,w-cut,.598,.115,store)
    // Project the corner soffit slightly past both faces of the render.
    box(0,2.93,-cut/2,w+.062,.059,cut+.06,store)
    const corner=pivot(half-cut/2,0,-cut/2,Math.PI/4)
    dukeDoor(corner,0,1.665,store)
    box(0,.023,.076,1.682,.072,.314,stoneGrey,corner)
    for(const side of [-1,1])box(side*.82,1.47,.139,.083,2.922,.137,storeEdge,corner)
    for(const x of [-1.201,.694])sash(group,x,1.922,.026,1.32,1.724,1,2,cream,true,'taproom')
    const door=-half+.603
    dukeDoor(group,door,1.046,store,true)
    letter('17',store,cream,door,2.717,.126,.32,.184)
    box(1.708,1.632,.097,.323,.411,.072,brass)
    letter('FULLER’S',store,ink,1.708,1.632,.14,.286,.362)
    box(0,3.323,.071,w+.072,.551,.212,store)
    for(const y of [3.019,3.619])box(0,y,.103,w+.181,.073,.284,iron)
    letter('The Duke of York',store,ink,0,3.311,.185,w*.737,.454,0)
    for(const x of [-2.136,-.71,.71,2.136]){
      box(x,3.573,.344,.03,.034,.471,brass)
      add(bowl,brass,x,3.557,.567,.154,.137,.154).rotation.z=Math.PI
      rod(x,3.491,.567,.123,.037,glow)
    }
    for(const s of [-1,1]){
      const x=s*2.668
      box(x,4.705,.263,.045,.052,.563,iron)
      box(x,4.558,.243,.033,.049,.479,iron).rotation.x=-.721
      const plant=hangingBasket({seed:s*34+83})
      plant.position.set(x,4.71,.487);group.add(plant)
      add(flowers(.393,rng),plants,x,3.998,.64,.965,.934,1)
    }
    tavernSign()
  }
  function tavernSide(parent,side){
    // The longer, dormered elevation returns along the passage to the market.
    const X=u=>(u-.5)*side
    box(X(.384),3.323,.067,side*.768,.551,.186,store,parent)
    for(const y of [3.019,3.619])box(X(.384),y,.105,side*.768,.073,.274,iron,parent)
    for(const [a,b] of [[1.16,.682*side-.68],[.682*side+.68,side]]){
      box((a+b-side)/2,-.155,.029,b-a,.898,.108,store,parent)
    }
    letter('The Duke of York',store,ink,X(.393),3.326,.161,side*.529,.467,0,parent)
    letter('Fuller’s',0x8f2029,cream,X(.156),5.068,.015,1.206,.311,0,parent)
    for(const u of [.283,.545,.822])sash(parent,X(u),5.089,.018,1.029,1.684,1,2,cream)
    for(const u of [.183,.348,.51,.873])sash(parent,X(u),1.894,.024,1.321,1.743,1,2,cream,true,'taproom')
    dukeDoor(parent,X(.682),1.427,store)
    for(const u of [.392,.467,.688,.942]){
      const x=X(u)
      box(x,5.285,.226,.043,.049,.527,iron,parent)
      box(x,5.115,.166,.036,.048,.468,iron,parent).rotation.x=-.81
      const basket=hangingBasket({seed:Math.floor(u*311)})
      basket.position.set(x,5.298,.481)
      parent.add(basket)
      add(flowers(.435,rng),plants,x,4.576,.666,1.148,1.017,1.0,parent)
    }
    const opal=cached('globe',()=>new T.MeshStandardMaterial({color:0xffebce,emissive:0x392c19,roughness:.274}))
    opal.userData.light='street'
    for(const u of [.128,.595,.761]){
      const g=pivot(X(u),2.818,.064,0,parent)
      box(0,.049,.189,.053,.043,.418,iron,g)
      box(0,0,.369,.248,.338,.248,opal,g)
      box(0,-.162,.369,.293,.052,.293,iron,g)
      for(const x of [-.127,.127])for(const z of [.241,.497])box(x,0,z,.023,.367,.023,iron,g)
      add(new T.CylinderGeometry(.061,.249,.137,4),iron,0,.217,.369,1,1,1,g).rotation.y=Math.PI/4
      rod(0,.297,.369,.067,.099,brass,g)
    }
    for(const u of [.272,.392,.512]){
      box(X(u),3.575,.254,.027,.039,.521,brass,parent)
      add(bowl,brass,X(u),3.55,.484,.159,.119,.159,parent).rotation.z=Math.PI
      rod(X(u),3.491,.484,.126,.036,glow,parent)
    }
  }

  function dormer(parent,x,y,z,flat=false){
    const g=pivot(x,y,z,0,parent)
    box(0,.682,-.754,1.224,1.432,1.54,duke?iron:cream,g)
    sash(g,0,.742,.025,1.073,1.189,2,2,duke?iron:cream,false)
    if(flat){
      box(0,1.437,-.591,1.364,.094,1.683,lead,g)
      for(const s of [-1,1])box(s*.597,.719,-.632,.081,1.341,1.429,lead,g)
      return
    }
    add(triangle(1.246,.434),cream,0,1.402,.022,1,1,1,g)
    for(const s of [-1,1]){
      box(s*.32,1.623,-.773,.894,.101,1.814,lead,g).rotation.z=-s*.613
      box(s*.32,1.581,.125,.894,.094,.076,duke?iron:chalk,g).rotation.z=-s*.613
      if(duke)box(s*.191,1.522,.057,.049,.238,.067,iron,g)
    }
  }
  function pubRoof(){
    const peak=2.758,slope=Math.hypot(half,peak),c=half/slope,s=peak/slope
    // A single mitred profile meets at the ridge. The thicker bargeboard
    // covers the slate edge on both faces, including the visible underside.
    function gable(depth,thickness,overhang){
      const x=half+overhang*c,y=-overhang*s
      const dx=thickness*s/2,dy=thickness*c/2,rise=thickness/(2*c)
      const outline=new T.Shape()
      outline.moveTo(0,peak+rise)
      outline.lineTo(x+dx,y+dy)
      outline.lineTo(x-dx,y-dy)
      outline.lineTo(0,peak-rise)
      outline.lineTo(-x+dx,y-dy)
      outline.lineTo(-x-dx,y+dy)
      outline.closePath()
      return new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false})
    }
    const roof=gable(d+.04,.17,.2365),verge=gable(.2,.2,.255)
    // Keep the courses running along the ridge at their original scale.
    const {position,normal,uv}=roof.attributes
    for(let i=0;i<position.count;i++)if(!normal.getZ(i)){
      const z=position.getZ(i)
      uv.setXY(i,(normal.getX(i)>0?d+.04-z:z)/3.11,position.getY(i)/s/3.11)
    }
    add(roof,slate,0,H,-d-.02)
    for(const s of [-1,1]){
      const g=pivot(0,H,-d/2,s*Math.PI/2)
      box(0,-.023,half+.131,d+.438,.139,.171,iron,g)
      if(s===1)for(const x of [-3.78,0,3.78]) dormer(g,x,.251,half-.592)
      const wall=pivot(0,H,s===1?0:-d,s===1?0:Math.PI)
      add(triangle(w,peak),stucco,0,0,0,1,1,1,wall)
      add(verge,iron,0,0,-.02,1,1,1,wall)
      for(const k of [-1,1])box(k*.814,peak/2-.328,.043,.128,1.841,.136,iron,wall)
      box(0,.193,.039,w-.21,.107,.139,iron,wall)
      box(0,peak/2,.046,.122,peak,.163,iron,wall)
      box(0,.663,.053,w-1.663,.112,.102,iron,wall)
      for(const k of [-1,1]){
        box(k*1.692,.617,.043,.093,1.181,.104,iron,wall)
        sash(wall,k*.343,1.298,.149,.629,1.157,1,2,cream,false)
        box(k*.334,2.114,.09,.817,.101,.129,iron,wall).rotation.z=-k*.68
      }
    }
    rod(0,H+peak+.151,-d/2,.18,d+.424,0x984d31).rotation.x=Math.PI/2
    block(-.561,H+peak-.383,-d+1.13,.673,2.118,.934,brick)
    box(-.561,H+peak+.694,-d+1.13,.801,.124,1.032,stoneGrey)
    for(const offset of [-.22,.22])rod(-.561,H+peak+.968,-d+1.13+offset,.21,.483,0x984d31)
  }
  function market(){
    const height=3.2, peak=1.68
    fishRoom(group,w,d)
    for(const [x,z,a,W] of [[0,0,0,w],[0,-d,Math.PI,w],[half,-d/2,Math.PI/2,d],[-half,-d/2,-Math.PI/2,d]]) {
      const g=pivot(x,0,z,a)
      const front=a===0
      if(front){
        opening(g,0,W/3,iron,true)
        for(const s of [-1,1])face(s*W/3,1.94,.07,W/3-.041,2.09,clearPane,g)
      }else face(0,1.94,.07,W-.041,2.09,clearPane,g)
      const divisions=front?3:Math.round(W/1.08)
      for(let j=0;j<divisions;j++) {
        const X=(j+.5-divisions/2)*W/divisions
        const door=j===1&&front
        const U=W/divisions
        if(door)continue
        box(X,.49,.05,U,.98,.115,cream,g)
        if(!front) {
          box(X,2.57,.097,U,.07,.12,coal,g)
          box(X,2.79,.084,.04,.51,.055,coal,g)
        }
      }
      for(let j=0;j<=divisions;j++) {
        const X=(j/divisions-.5)*W
        box(X,1.57,.094,.10,3.14,.125,coal,g)
        if (front||j%3===0) {
          block(X,.45,.145,.29,.9,.29,brick,2.7,g)
          box(X,1.97,.156,.18,2.1,.19,coal,g)
          for(const h of [.94,1.08,2.85,3.02]) box(X,h,.15,.24,.068,.25,iron,g)
        }
      }
      for(const dy of [.09,.93,3.02,3.16]){
        if(front&&dy<1)for(const s of [-1,1])box(s*W/3,dy,.12,W/3+.109,.105,.19,iron,g)
        else box(0,dy,.12,W+.1,.105,.19,iron,g)
      }
      if (W===w) {
        add(triangle(w,peak),stucco,0,height,.011,1,1,1,g)
        box(0,3.71,.075,w*.69,.089,.12,cream,g)
        for (const s of [-1,1]) {
          const hyp=Math.hypot(half,peak)
          box(s*w/4,height+peak/2,.063,hyp+.15,.19,.19,cream,g).rotation.z=-s*Math.atan2(peak,half)
          box(s*w/4,height+peak/2-.09,.055,hyp-.13,.058,.10,iron,g).rotation.z=-s*Math.atan2(peak,half)
          for(let j=1;j<7;j++) box(s*w*j/14,height+peak*(1-j/7)-.18,.11,.089,.105,.15,iron,g)
        }
        const origin=print('fishmarket',391,182,(c,w,h)=>{
          c.fillStyle='#22211e'
          const str='ESTABLISHED'
          for(let i=0;i<str.length;i++){
            c.save()
            c.translate(w/2,427)
            c.rotate((i-5)*.081)
            type(c,str[i],0,-354,48,32,serif,.02)
            c.restore()
          }
          type(c,'1745',w/2,135,68,283,serif,.18)
        })
        decal(origin,0,4.183,.028,1.747,.812,g)
        for(let j=-3;j<=3;j++){
          box(.712*j,3.439,.054,.081,.362,.086,iron,g)
          box(.712*j,3.488,.093,.106,.223,.102,lead,g)
        }
        for(let j=-11;j<=11;j++)box(.271*j,3.007,.225,.115,.119,.141,iron,g)
        box(0,3.198,.191,w+.151,.102,.173,iron,g)
        for(const x of [-w/3,w/3]){
          const paintwork=print('sankey',327,197,(c,w,h)=>{
            c.fillStyle='#f3f0de'
            type(c,'SANKEY’S',w/2,54,44,w*.774,serif,.107)
            type(c,'THE OLD FISHMARKET',w/2,102,17,w*.908,sans,.149)
            ornament(c,w/2,146,41)
          })
          decal(paintwork,x,1.317,.084,1.535,.679,g)
        }
      }
    }
    for(const s of [-1,1]){
      const g=pivot(s*w/4,height+peak/2,-d/2,s*Math.PI/2)
      block(0,0,0,d+.56,.15,Math.hypot(half,peak)+.56,slate,3,g).rotation.x=Math.atan2(peak,half)
    }
    rod(0,height+peak,-d/2,.17,d+.5,0x83482c).rotation.x=Math.PI/2
    rod(0,height+peak+.17,.22,.079,.39,0x83482c)
    return group
  }
  if(fish) return market()

  function decal(design,x,y,z,W,H,parent=group){
    return add(...design,x,y,z,W,H,1,parent)
  }
  const glow=cached('bulb',()=>new T.MeshStandardMaterial({color:0xffe1ac,emissive:0xffc581,emissiveIntensity:2.4}))
  glow.userData.light='pendant'
  function landscape(parent,x,y,z,W,H,kind) {
    box(x,y,z,W,H,.054,kind===2?0x714028:0x292720,parent)
    box(x,y,z+.025,W-.055,H-.055,.012,polished(cream),parent)
    decal(picture(kind),x,y,z+.033,W-.124,H-.12,parent)
  }
  function bottle(parent,x,y,z,scale=1) {
    const dark=pick([0x345635,0x68371d,0x1b5148,0x202d27,0x653324])
    rod(x,y+.109*scale,z,.087*scale,.218*scale,dark,parent)
    rod(x,y+.261*scale,z,.036*scale,.116*scale,dark,parent)
    add(bead,dark,x,y+.21*scale,z,.085*scale,.082*scale,.085*scale,parent)
    rod(x,y+.098*scale,z,.089*scale,.098*scale,polished(pick([cream,0xf2dab1,0xe9d08b,0x7c3b27])),parent)
    rod(x,y+.319*scale,z,.04*scale,.029*scale,pick([brass,0xcf5830,0x796344]),parent)
  }
  function crockery(parent,x,y,z,kind){
    const mat=polished(pick([0xbb3635,0xf5d45d,0xc0d7c9,0x408082,0xf9eccd,0x4e6388]))
    if(kind===0){
      add(china,mat,x,y+.177,z,.344,1,.344,parent).rotation.x=1.37
      decal(plate(Math.floor(rng()*6)),x,y+.182,z+.028,.34,.34,parent).rotation.x=-.20
      box(x,y+.026,z,.17,.052,.097,0x4c362a,parent)
    }else if(kind===1){
      for(let j=0;j<3;j++){
        add(bowl,mat,x,y+.062+j*.069,z,.216,.118,.216,parent)
        rod(x,y+.119+j*.069,z,.219,.014,polished(cream),parent)
      }
      rod(x,y+.262,z,.195,.011,tint(cream,.35),parent)
    }else {
      box(x,y+.128,z,.189,.256,.142,mat,parent)
      decal(packet(Math.floor(rng()*6)),x,y+.128,z+.072,.188,.256,parent)
    }
  }
  function mug(g,x,y,z,mat){
    rod(x,y+.065,z,.119,.13,mat,g)
    rod(x,y+.132,z,.105,.006,0x83644b,g)
    add(handleHoop,mat,x+.067,y+.077,z,1,1,1,g)
  }
  function cameras(g,span,sill){
    const count=Math.max(2,Math.floor(span/.401))
    const price=print('camera label',86,45,c=>{
      c.fillStyle='#ffffff';c.fillRect(0,0,86,45)
      c.fillStyle='#253a67';c.fillRect(0,0,86,15)
      c.fillStyle='#f9faf8';type(c,'PANTILES',43,9,10,76)
      c.fillStyle='#312c26';type(c,'DIGITAL  •  SLR',43,31,10,75,sans)
    })
    box(0,sill+.42,-.68,span,.89,.09,0x2f3857,g)
    box(0,sill+.088,-.37,span,.186,.53,0xb8b5ad,g)
    for(let k=0;k<3;k++){
      const y=sill+.208+k*.334
      box(0,y-.028,-.36,span,.054,.493,polished(0xe0e5dc),g)
      for(let i=0;i<count;i++){
        const x=(i+.5-count/2)*span/count
        const silver=polished(0x99979a)
        const a=pivot(x,y,-.372,rng()*.52-.26,g)
        const lens=(i+k)%3===0
        if(lens){
          for(const [h,d,H,c] of [[.123,.123,.25,iron],[.031,.129,.026,silver],[.15,.126,.017,0x983e2d],[.235,.148,.063,iron]])
            rod(0,h,0,d,H,c,a)
        }else {
          box(0,.062,0,.19,.124,.114,0x25262b,a)
          box(0,.123,0,.185,.028,.109,i%2?silver:0x302e29,a)
          box(-.017,.149,0,.082,.052,.084,iron,a)
          rod(-.061,.143,.03,.043,.035,silver,a)
          for(const [z,d,L,c] of [[.11,.116,.14,0x1a1a1a],[.12,.119,.018,silver],[.182,.101,.015,0x102f47],[.19,.057,.01,polished(0x45798f)]])
            rod(.012,.064,z,d,L,c,a).rotation.x=Math.PI/2
        }
        decal(price,x,y+.027,-.097,.126,.069,g).rotation.x=-.17
      }
    }
    const prints=Math.max(1,Math.floor(span/.88))
    for(let i=0;i<prints;i++)landscape(g,(i+.5-prints/2)*span/prints,1.952,-.648,.74,.504,i%3)
  }
  function showroom(g,span,sill,right){
    const z=-.736
    const white=polished(0xf7f1dd),blue=polished(0x273e54)
    box(0,1.51,z-.50,span,3.04,.17,polished(right?0x9ca896:0xc8c0b7),g)
    for(let i=0;i<9;i++)box(0,.22+i*.335,z-.41,span,.008,.019,0x938a7d,g)
    for(let i=0;i<7;i++)box((i-3)*span/7,1.53,z-.41,.008,3,.019,0x938a7d,g)
    if(right){
      box(0,sill+.37,z-.02,1.52,.72,.61,blue,g)
      for(const x of [-.36,.36]){
        box(x,sill+.37,z+.289,.693,.658,.029,polished(0x334e62),g)
        rod(x,sill+.51,z+.324,.033,.217,brass,g).rotation.z=Math.PI/2
      }
      box(0,sill+.758,z-.01,1.63,.073,.691,white,g)
      add(bowl,white,0,sill+.86,z,.703,.17,.42,g)
      rod(0,sill+.919,z-.266,.035,.314,brass,g)
      rod(0,sill+1.079,z-.188,.035,.182,brass,g).rotation.x=Math.PI/2
      box(0,1.987,z-.361,1.091,.873,.082,glow,g)
      box(0,1.987,z-.316,1.025,.799,.035,paint(0x8896a0,.135,.76),g)
      for(const x of [-.74,.77])rod(x,2.08,z-.155,.098,.204,glow,g)
    }else {
      // Standalone navy bath with a glazed porcelain rim and floor-standing tap.
      box(0,sill-.017,z+.044,span,.061,1.188,white,g)
      add(new T.CylinderGeometry(.5,.359,1,32),blue,.28,sill+.304,z,1.903,.606,.827,g)
      add(new T.CylinderGeometry(.5,.497,1,32),white,.28,sill+.623,z,1.944,.09,.862,g)
      rod(.28,sill+.674,z,.746,.015,0xded7be,g).scale.x=2.25
      rod(.94,sill+.445,z-.35,.048,.879,brass,g)
      rod(.94,sill+.882,z-.228,.045,.277,brass,g).rotation.x=Math.PI/2
      rod(.94,sill+.837,z-.107,.049,.112,brass,g)
      const sale=print('sale',165,315,(c,w,h)=>{
        c.fillStyle='#efebdd';c.fillRect(0,0,w,h)
        c.fillStyle='#282323';type(c,'Ripples',w/2,27,26,w-15,serif,-.066)
        c.fillStyle='#ac2829'
        for(let j=0;j<4;j++)type(c,'SALE'[j],54+17*j,87+61*j,78,w-10)
      })
      decal(sale,.49-span/2,1.538,-.042,.716,1.366,g)
    }
  }
  // Pet-shop window dressings. These are scale display figures on a felt base.
  function mannequin(parent,x,y,dir,material){
    const g=pivot(x,y,-.324,dir<0?Math.PI:0,parent)
    const m=polished(material),trim=polished(dir<0?0xcf4845:0x308c77)
    add(bead,m,0,.394,0,.634,.267,.207,g)
    add(bead,m,-.169,.392,0,.288,.302,.254,g)
    add(bead,m,.239,.515,0,.184,.379,.199,g).rotation.z=-.226
    add(bead,m,.279,.693,0,.232,.192,.179,g)
    add(bead,m,.413,.668,0,.218,.105,.129,g)
    add(bead,iron,.515,.685,0,.057,.046,.059,g)
    rod(.246,.578,0,.207,.044,trim,g).rotation.z=-.249
    for(const s of [-1,1]){
      add(bead,m,.215,.721,s*.064,.093,.224,.046,g).rotation.z=.279
      add(bead,iron,.332,.713,s*.073,.037,.021,.029,g)
      for(const d of [-1,1]){
        add(bead,m,.207*d,.197,.079*s,.071,.415,.064,g).rotation.z=d<0?-.213:.046
        add(bead,m,.229*d+.022,.033,.077*s,.129,.067,.076,g)
      }
    }
    add(bead,m,-.384,.269,0,.046,.426,.053,g).rotation.z=-.516
  }
  function futons(g,span,sill) {
    const color=polished(pick([0x37536d,0x718989,0x939571,0x915445]))
    const wood=joinery(0xb38752)
    for(const x of [-.902,.902])box(x,sill+.122,-.624,.12,.249,.118,wood,g)
    box(0,sill+.211,-.626,2.08,.134,.939,wood,g)
    for(let j=0;j<3;j++){
      const x=(j-1)*.662
      box(x,sill+.368,-.579,.643,.175,.747,color,g)
      box(x,sill+.642,-.933,.646,.82,.154,color,g).rotation.x=-.17
    }
    for(const s of [-1,1])add(bead,polished(cream),s*.692,sill+.666,-.628,.579,.446,.227,g).rotation.z=-s*.29
    const ticket=print('futon',202,185,(c,w,h)=>{
      c.fillStyle='#142f63';c.fillRect(0,0,w,h)
      c.fillStyle='#fcf4e4'
      type(c,'ULTIMATE',101,51,21,154,sans,.129)
      type(c,'SALE',101,100,58,176,sans,.031)
      type(c,'FUTON COMPANY',101,145,14,168,sans,.103)
    })
    decal(ticket,span*.285,1.561,-.057,.927,.864,g)
  }
  function display(X,span,sill,packed){
    const g=pivot(X,0,0)
    const lightW=span/(Math.max(1,Math.floor(span/1.66)))
    const café=packed||cocktail||/kumquat|restaurant|cream|casa|essence|frampton/i.test(name)
    for(let i=0;i<Math.floor(span/lightW+.01);i++){
      const x=(i+.5)*lightW-span/2,y=(café?2.07:2.54)+rng()*.23
      rod(x,(y+3.17)/2,-.85,.014,3.17-y,iron,g)
      add(bowl,café?brass:lead,x,y,-.85,.216,.196,.216,g).rotation.z=Math.PI
      rod(x,y-.086,-.85,.198,.039,glow,g)
    }
    if(futon)return futons(g,span,sill)
    if(ripples)return showroom(g,span,sill,X>0)
    if(camera)return cameras(g,span,sill)
    if(kitchen||sweets||pet){
      const h=kitchen?.505:.421
      const n=Math.max(1,Math.floor(span/.439))
      for(let k=0;k<3;k++){
        const y=sill+.047+h*k
        if(pet){
          if(k===0){
            box(0,sill+.022,-.355,span,.048,.671,0x477d54,g)
            mannequin(g,-.744,sill+.049,1,0xf5ecdf)
            mannequin(g,.734,sill+.049,-1,0x322a29)
          }
          box(0,y-.032,-.712,span,.064,.353,0x916442,g)
          if(k!==2)continue
        }
        if(!pet)box(0,y-.032,-.435,span,.064,.545,0x916442,g)
        if(!pet)box(0,y-.054,-.152,span,.022,.027,0xb68a57,g)
        for(let i=0;i<n;i++){
          const x=(i+.5-n/2)*span/n
          if(sweets){
            for(const d of [-.098,.098]){
              const jar=polished(pick([0xdd4644,0xfbe783,0xf0b5c6,0x80b4a6,0xe99254,0x9dc8d4]))
              rod(x+d,y+.158,-.328,.167,.316,jar,g)
              rod(x+d,y+.302,-.328,.178,.049,brass,g)
              rod(x+d,y+.155,-.328,.17,.098,polished(cream),g)
            }
          }else if(pet){
            rod(x,y+.229,-.665,.014,.453,0x4c3322,g)
            add(handleHoop,polished(pick([0xbd612d,0xd99e49,0xe85142,0x37857e])),x,y+.168,-.566,2.99,3.84,2.5,g)
          }else if((i+k)%5===0&&k!==2){
            for(const d of [-.113,.073])mug(g,x+d,y,-.264,polished(pick([cream,0xcc3336,0x5697bb])),g)
          }else crockery(g,x,y,-.354+rng()*.082,k===2&&rng()>.21?0:1+((i+k)%2))
        }
      }
      for(let j=1;j<=Math.floor(n/3);j++){
        box((j/(Math.floor(n/3)+1)-.5)*span,sill+.741,-.62,.058,1.553,.082,0x926b43,g)
      }
      if(pet){
        const panel=print('collared',384,98,c=>{
          c.fillStyle='#245652';c.fillRect(0,0,384,98)
          c.fillStyle='#e3ba63';type(c,'COLLARED',192,54,78,360,serif,.018)
        })
        decal(panel,0,2.146,-.048,2.015,.517,g)
        for(let i=0;i<18;i++){
          const u=(i+.5)/18
          add(triangle(span*.048,.188),pick([0xdaa84a,0x71a29b,0x971c28,0xb5839b,0x53638e]),
            span*(u-.5),1.957-.736*Math.sin(Math.PI*u),-.074,1,1,1,g).rotation.z=Math.PI
        }
      }
    }else if(café){
      box(0,sill-.022,-.48,span,.068,.809,0x735435,g)
      if(cocktail||duke||/trousers|pub|tap|casa/i.test(name)){
        const count=Math.floor(span/.328)
        for(let i=0;i<count;i++){
          const x=(i+.5-count/2)*span/count
          bottle(g,x,sill+.02,-.586,rng()*.227+.81)
          if(i%3===0)bottle(g,x+.088,sill+.02,-.358,.846)
        }
        if(cocktail){
          box(0,1.523,-1.112,span,.056,.29,brass,g)
          for(let i=0;i<count;i++)bottle(g,(i+.5-count/2)*span/count,1.557,-1.067,.91)
          for(const s of [-1,1]){
            rod(s*(span*.5-.16),1.645,-1.106,.034,2.75,brass,g)
            add(flowers(.54,rng),plants,s*(span*.5-.23),2.62,-.127,.88,1.3,1,g)
          }
        }
      }else{
        const width=Math.floor(span/.687)
        for(let i=0;i<width;i++){
          const x=(i+.5-width/2)*span/width
          const mat=polished(pick([cream,0xb8d2ce,0xb75a3e]))
          add(china,mat,x,sill+.031,-.424,.228,.396,.228,g)
          mug(g,x,sill+.045,-.417,mat)
          if(i%2===0){
            add(china,polished(cream),x+.257,sill+.026,-.347,.204,.556,.204,g)
            for(let j=0;j<3;j++)add(bead,0xd9974c,x+.238+j*.034,sill+.091,-.354,.088,.095,.143,g)
          }
        }
      }
      if(span>1.35&&X<0){
        const x=.557-span/2
        box(x,sill+.379,-.199,.553,.73,.048,0x815e3e,g)
        decal(chalkboard(name),x,sill+.38,-.173,.514,.68,g)
      }
    }else if(/gallery|galleries|airey|studio|art|beumée/i.test(name)){
      const count=Math.max(1,Math.floor(span/.884))
      for(let i=0;i<count;i++){
        const x=(i+.5-count*.5)*span/count
        landscape(g,x,1.618+rng()*.256,-.738,Math.min(.966,span/count-.1),.71,i%3)
        box(x,.399,-.727,.474,.798,.377,polished(cream),g)
        add(bead,brass,x,.963,-.702,.255,.424,.194,g).rotation.z=.476
      }
    }else if(jewel||jenner||hills){
      box(0,sill+.123,-.471,span,.236,.815,polished(0xbfa778),g)
      box(0,sill+.258,-.471,span,.049,.819,polished(cream),g)
      const count=Math.max(1,Math.floor(span/(hills?.593:.384)))
      for(let i=0;i<count;i++){
        const x=(i+.5-count/2)*span/count
        const m=polished(i%2?cream:0x28302f)
        if(hills){
          const height=.366+(i%3)*.144
          box(x,sill+height/2,-.568,.476,height,.517,m,g)
          box(x+.043,sill+.294,-.142,.146,.077,.008,cream,g).rotation.x=-.217
          if(i%3===0){
            rod(x,sill+height+.157,-.49,.021,.322,brass,g)
            rod(x,sill+height+.314,-.49,.029,.263,brass,g).rotation.z=Math.PI/2
            for(const s of [-1,1]){
              add(handleHoop,polished(0xe3d6ac),x+.086*s,sill+height+.257,-.49,.851,1.28,.69,g)
              add(bead,polished(0x347175),x+.086*s,sill+height+.175,-.486,.031,.06,.031,g)
            }
          }else{
            add(bowl,m,x,sill+height+.206,-.512,.273,.397,.172,g).rotation.z=Math.PI
            add(handleHoop,brass,x,sill+height+.224,-.425,2.06,2.904,.42,g)
            add(bead,polished(i===1?0x99c8ca:0xb57462),x,sill+height+.079,-.403,.036,.061,.036,g)
          }
          continue
        }
        rod(x,sill+.329,-.31,.226,.115,m,g)
        add(bowl,m,x,sill+.503,-.327,.228,.362,.151,g).rotation.z=Math.PI
        add(handleHoop,brass,x,sill+.523,-.259,1.97,2.74,.446,g)
        add(bead,polished(chalk),x,sill+.423,-.258,.028,.046,.031,g)
      }
    }else{
      // Staggered boxes, framed samples and potted foliage vary the remaining displays.
      const count=Math.max(1,Math.floor(span/.763))
      for(let i=0;i<count;i++){
        const x=(i+.5-count/2)*span/count,y=sill+.073+rng()*.31
        box(x,y/2,-.438,span/count*.84,y,.536,pick([0x755038,0xb89f7e,0xe3d6bb]),g)
        if(i%3===1){
          add(bowl,0xad694d,x,y+.157,-.417,.331,.311,.331,g)
          add(flowers(.334,rng),plants,x,y+.342,-.417,1.05,1.68,1,g)
        }else if(i%3===0)landscape(g,x,y+.207,-.423,.529,.413,Math.floor(rng()*3))
        else for(let j=0;j<3;j++)box(x,y+.072+j*.125,-.354,.481-j*.064,.126,.307,pick([0xd7c6a1,0x687c8a,0xa06643]),g)
      }
    }
  }

  function arcadeBrand(){
    if(!arcade||!front||/buzz|la casa|pantiles news|^taw$/i.test(name))return
    // The beam and rail span a whole row. Account for its common datum where
    // a shopfront stands a few centimetres above or below its neighbours.
    const offsets={'The Ragged Trousers':-.04,'The Pantiles Café':-.028,'The Wine Rooms':-.017,'Hattons':-.005,
      'Dee Airey':.016,'Pantiles Bride':.034,'The CakeShed':.098,'Kumquat':-.03,'The Spa Galleries':.06}
    const copy=name==='The Wine Rooms'?'WR   The Wine Rooms':name==='Dee Airey'?'Dee Airey Wedding & Portrait Photography':name
    const tone=camera?0x112b69:0x30312f
    const W=Math.min(w-.31,.20*copy.length+1.82+(camera?1.5:0))
    const lettering=print('arcade'+name,Math.round(135*W),56,(c,b,h)=>{
      c.fillStyle=css(tone)
      if(cocktail||camera||/cake|kumquat/i.test(name))wordmark(c,copy,front[3],b,h)
      else type(c,/airey/i.test(name)?copy:copy.toUpperCase(),b/2,h*.54,h*.742,b*.98,serif,.096)
    })
    const y=3.766+(offsets[name]||0)
    decal(lettering,0,y,3.552,W,.211)
    if(camera){
      const panel=print('camera shield',237,188,(c,w,h)=>{
        c.fillStyle='#172748'
        c.beginPath()
        c.moveTo(0,0)
        c.quadraticCurveTo(111,22,237,0)
        c.lineTo(237,123)
        c.bezierCurveTo(237,201,0,201,0,123)
        c.fill()
        c.fillStyle='#e6e8e4'
        for(const [i,line] of ['PANTILES','CAMERA  &','BINOCULAR','CENTRE'].entries())type(c,line,w/2,38+34*i,30,w-26,serif,.035)
      })
      const shield=new T.Group()
      for(const s of [-1,1]){
        rod(s*.291,.351,0,.012,.266,iron,shield)
        decal(panel,0,0,s*.002,.858,.683,shield).rotation.y=s>0?0:Math.PI
      }
      suspend(pivot(.947,3.108,1.242,Math.PI/2),shield,.484,Math.PI/2)
    }
    if(!camera&&!/kumquat|cakeshed/i.test(name))return
    const x=camera?-2.821:/kumquat/i.test(name)?1.127:1.669
    const g=pivot(x,y+(camera?.093:0),3.56)
    const bg=camera?0x244398:store
    const plate=print('outer'+name,308,252,c=>{
      c.fillStyle=css(bg);c.fillRect(0,0,308,252)
      c.strokeStyle=css(camera?cream:ink)
      c.lineWidth=2;c.strokeRect(5,5,298,242)
      c.fillStyle=c.strokeStyle
      if(camera){
        type(c,'PANTILES',154,96,48,266,serif,.022)
        type(c,'CAMERAS',154,151,48,267,serif,.022)
      }else if(/kumquat/i.test(name)){
        c.save()
        c.translate(154,50)
        for(let i=0;i<8;i++){
          c.rotate(Math.PI/4)
          c.beginPath();c.ellipse(0,-25,6,23,.31,0,Math.PI*2);c.fill()
        }
        c.restore()
        type(c,'KUMQUAT',154,153,47,263)
      }else{
        type(c,'THE',154,61,35,250,sans)
        type(c,'CAKE',154,126,82,266,serif)
        type(c,'SHED',154,185,49,223,sans)
      }
    })
    box(0,.326,.59,.041,.043,1.214,iron,g)
    box(0,.485,.264,.034,.038,.64,iron,g).rotation.x=.57
    const panel=new T.Group()
    for(const z of [.474,1.089])rod(0,.225,z,.024,.19,iron,panel)
    box(0,-.22,.782,.058,.715,.883,bg,panel)
    for(const s of [-1,1])decal(plate,s*.031,-.22,.782,.879,.71,panel).rotation.y=s*Math.PI/2
    suspend(g,panel,.326)
  }

  function shopfront(){
    const recess=Math.min(d-.35,futon?4.615:name==='Natasha Hodges'?5.796:5.15),panel=signY-.305
    const dark=joinery(store)
    const whiteTrim=kitchen||pet||bakehouse
    const panes=bakehouse||jenner||(!front&&(clapboard||rng()>.6))
    const g=pivot(0,0,0)
    // Overlap behind the return, with the rear masonry inset by a few
    // millimetres. A shared outward face flickers on the exposed gable.
    // Swan and Woods have a second elevation facing the passage.
    // The two display rooms at the back of Woods take a shallow return.
    const windowSide=number===56||name==='The Buzz'?1:futon||name==='Natasha Hodges'?-1:0
    const returnDepth=name==='The Buzz'?3.896:futon?3.288:0
    block(-windowSide*returnDepth/2,first/2-.12,-(d+recess)/2,w-.019-returnDepth,first+.24,d-recess,wall)
    for(const s of [-1,1])if(s!==windowSide)block(s*(half-.08),first/2-.1,-recess/2,.157,first+.2,recess+.01,wall)
    // At turns in the arcade the party walls diverge behind the shop line.
    // Bridge the joint just inside the reveal so there is no sightline to sky.
    if(arcade)for(const s of [-1,1]){
      box(s*(half-.028),first*.5,-.578,.184,first+.14,.132,0x645e58)
    }
    const doorW=Math.min(w*.30,hills?1.167:pet||eggs||kitchen||jewel?1.01:cocktail?1.93:w>6?1.43:1.03)
    const centre=ripples||pet||kitchen||camera||w>6.5||rng()<.48
    const start=-half+.27,stop=half-.27
    const left=-half+doorW/2+.386
    const doorX=name==='The Wine Rooms'?left:hills?stop-doorW/2-.1:pet||eggs||jewel||number===35?left:centre?0:pick([-1,1])*left
    const packed=cocktail||eggs||/restaurant|café|coffee|tap|bar|cake|trousers|hotel|hatton|wine/i.test(name)
    const doorHeight=pet?2.51:camera||kitchen?2.44:2.36
    const sill=hills?.603:cocktail?.325:pet||kitchen||eggs?.69:ripples?.34:packed?.68:.45
    const edges=eggs?[doorX,-doorX]:[doorX]
    const glassMat=glass(pet||camera||ripples||kitchen?1:jewel?2:0)
    const jambs=[[-half+.173,.254],[half-.173,.254]]
    for(const x of edges)jambs.push([x-doorW/2,.139],[x+doorW/2,.139])
    function pilaster(x,W){
      const side=W>.2
      const column=hills&&side?joinery(iron):whiteTrim&&side?joinery(cream):dark
      const top=hills&&side?iron:whiteTrim&&side?chalk:storeEdge
      box(x,1.58,.092,W,3.16,.236,column)
      if(!eggs&&!ripples)box(x,1.58,.214,W*.57,2.13,.029,top)
      // For doors tight against a corner, share the space between the two
      // pilasters. Without the joint their bases overlap in the same plane.
      for(const [y,b,h] of [[.16,1.29,.32],[.38,1.19,.048],[2.75,1.15,.069],[2.89,1.18,.195],[3.02,1.29,.068]]){
        let lo=x-W*b*.5,hi=x+W*b*.5
        for(const jamb of jambs){
          if(jamb[0]===x)continue
          const seam=x+(jamb[0]-x)*W/(W+jamb[1])
          if(jamb[0]>x)hi=Math.min(hi,seam-.001)
          else lo=Math.max(lo,seam+.001)
        }
        if(hi>lo)box((lo+hi)*.5,y,.126,hi-lo,h,.293,h>.1?column:top)
      }
      if((kitchen||jewel)&&side){
        for(const s of [-1,1])box(x+s*.074,1.567,.233,.013,2.174,.016,kitchen?store:brass)
      }
    }
    function door(x){
      pilaster(x-doorW/2,.139)
      pilaster(x+doorW/2,.139)
      box(x,.024,.04,doorW,.048,.447,stoneGrey)
      box(x,.285,.016,doorW,.49,.14,dark)
      for(const y of [.15,.54,doorHeight,panel]) box(x,y,.092,doorW,.093,.086,storeEdge)
      face(x,(panel+.52)/2,.064,doorW,panel-.52,glassMat)
      const count=doorW>1.2?2:1
      if(count===2)box(x,1.19,.089,.094,2.33,.094,store)
      for(let j=0;j<count;j++){
        const X=x+(j+.5-count/2)*doorW/count
        box(X,.319,.105,doorW/count-.235,.222,.023,storeShadow)
        box(X,.319,.117,doorW/count-.288,.17,.023,store)
        box(X,.123,.148,doorW/count-.12,.098,.022,brass)
        if(panes){
          box(X,1.447,.085,.032,1.75,.053,store)
          for(let k=1;k<3;k++)box(X,.55+(doorHeight-.55)*k/3,.084,doorW/count-.093,.034,.046,store)
        }
      }
      const handle=x+(count===2?.127:doorW*.297)
      for(const y of [1.02,1.28])box(handle,y,.166,.038,.033,.147,brass)
      rod(handle,1.15,.234,.033,.316,brass)
      if(number&&(!eggs||x<0)){
        const txt=cocktail?'26  –  28':String(number)
        const address=print('number'+txt,112,69,(c,w,h)=>{
          c.fillStyle='#fff3cb'
          type(c,txt,w/2,h*.54,h*.829,w*.86,serif,.021)
        })
        box(x,2.707,.084,.391,.232,.021,new T.Color(store).g>.5?iron:storeShadow)
        decal(address,x,2.707,.096,.37,.218)
      }
      if(x===doorX&&(camera||pet||eggs||kitchen||/cake|airey|ripples/i.test(name))){
        const open=print('open',148,71,(c,w,h)=>{
          c.fillStyle='#fffbef';c.fillRect(0,0,w,h)
          c.strokeStyle=c.fillStyle='#222c29';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8)
          type(c,'OPEN',w/2,h*.55,37,w-17,serif,.078)
        })
        decal(open,x,1.57,.068,.224,.107).rotation.z=-.062
      }
    }
    pilaster(-half+.173,.254)
    pilaster(half-.173,.254)
    const openings=[]
    let last=start
    for(const x of edges){
      openings.push([last,x-doorW/2])
      door(x)
      last=x+doorW/2
    }
    openings.push([last,stop])
    const dressed=shopRoom(g,{name,number,seed,width:w-.32,height:3.26,depth:recess-.025,openings,windowSide})
    for(const [a,b] of openings){
      const span=b-a
      if(span<.22)continue
      const X=(a+b)/2
      const base=kitchen?joinery(cream):ripples||eggs?joinery(0x2c2725):dark
      box(X,sill/2,.012,span,sill,.184,base)
      box(X,.082,.11,span,.164,.079,hills?iron:storeShadow)
      box(X,sill,.138,span,.081,.151,storeEdge)
      box(X,sill-.061,.113,span,.028,.092,storeShadow)
      const count=pet?1:eggs||hills?2:kitchen?Math.ceil(span/1.66):ripples?2:Math.max(1,Math.round(span/(panes?.57:cocktail?1.42:1.23)))
      for(let i=0;i<count;i++){
        const step=span/count,x=a+step*(i+.5)
        if(i) {
          box(x-step/2,(panel+sill)/2,.095,.065,panel-sill,.08,dark)
          box(x-step/2,(panel+sill)/2,.145,.025,panel-sill,.048,storeEdge)
        }
        if(!pet&&!kitchen&&!ripples&&!eggs){
          box(x,sill/2+.061,.117,step-.12,sill-.245,.032,storeShadow)
          box(x,sill/2+.061,.13,step-.186,sill-.31,.033,dark)
        }
      }
      if(eggs||kitchen)for(const s of [-1,1]){
        const x=X+s*span*.299
        box(x,sill*.49,.114,.334,.25,.035,eggs?cream:0x3d4138)
        for(let k=-2;k<=2;k++)box(x,sill*.49+k*.036,.136,.278,.016,.029,eggs?stoneGrey:iron)
      }
      if(pet){
        const mosaic=print('ashby',970,98,(c,w,h)=>{
          c.fillStyle='#953f20';c.fillRect(0,0,w,h)
          c.fillStyle='#eed07d';c.fillRect(4,4,w-8,h-8)
          c.fillStyle='#93681e';c.fillRect(8,10,w-16,h-20)
          c.fillStyle='#f4dc9c';c.fillRect(11,13,w-22,h-26)
          c.fillStyle='#662815';type(c,'R. A. ASHBY',w*.5,h*.551,66,w*.77,serif,.315)
          for(let x=0;x<w;x+=12)for(let y=0;y<h;y+=12){
            c.fillStyle='rgba(109,71,33,'+rng()*.14+')';c.fillRect(x,y,11,11)
            c.fillStyle='#98652967';c.fillRect(x,y,12,1);c.fillRect(x,y,1,12)
          }
        })
        decal(mosaic,X,.389,.154,span-.121,.447)
      }
      face(X,(sill+panel)/2,.069,span,panel-sill,glassMat)
      box(X,doorHeight,.096,span,.084,.105,dark)
      box(X,doorHeight+.041,.16,span,.024,.039,storeEdge)
      if(panes)for(let i=1;i<3;i++)box(X,sill+(doorHeight-sill)*i/3,.084,span,.031,.035,dark)
      const fanlights=hills?2:Math.max(1,Math.round(span/(pet?.845:eggs?.243:cocktail?1.04:.495)))
      for(let j=1;j<fanlights;j++)box(a+j*span/fanlights,(panel+doorHeight)*.5,.093,.025,panel-doorHeight,.043,dark)
      if(pet||jewel||eggs)box(X,(panel+doorHeight)*.5,.097,span,.028,.051,dark)
      if(!dressed)display(X,span,sill,packed)
    }
    const fascia=arcade?.50:.56
    box(0,signY,.087,w-.05,fascia,.315,dark)
    const bg=front?.[2]??store
    const title=number===35?'':name
    const shift=pet?doorW*.578:0
    if(name)letter(title,bg,ink,shift,signY,.248,w-.44-2*shift,fascia-.053,front?.[3]??pick([0,0,1,2]))
    if(kitchen)for(const s of [-1,1]){
      const num=print('shop'+number,90,61,(c,w,h)=>{c.fillStyle='#fffaec';type(c,String(number),w/2,h*.54,h*.78,w*.898)})
      decal(num,s*(half-.421),signY,.25,.363,.227)
    }
    for(const [dy,z,h,b,c] of [[-.29,.114,.062,.34,storeEdge],[.291,.115,.061,.36,storeShadow],[.347,.147,.067,.424,storeEdge],[.405,.165,.059,.47,lead]])
      box(0,signY+dy,z,w-.024,h,b,c)
    block(0,3.727,-.06,w,.45,.12,wall)
    arcadeBrand()
    if (!arcade&&awning) {
      const awningColor=store===cream?0x294443:store
      const N=Math.ceil(w/.23)
      for(let i=0;i<N;i++) {
        const x=(i+.5-N/2)*(w-.2)/N,col=i%2===0?awningColor:cream
        box(x,2.64,1.047,(w-.2)/N,.034,1.806,col).rotation.x=.369
        box(x,2.225,1.89,(w-.2)/N,.212,.03,col)
      }
      for(const s of [-1,1])box(s*(half-.15),2.267,1,.03,.034,1.78,iron).rotation.x=-.079
    }
    if(hills)jewellerBracket(-half+.289)
    if(name&&!awning&&!front&&rng()<(arcade?.49:.31))hangingSign(-half+.421)
  }

  function portico(){
    // The Bath House turns around the Pharmacy and its neighbouring bar.
    // Keep the street wall intact and pull its service core back from both.
    if(bath){
      block(0,first/2-.14,-.054,w,first+.28,.108,stucco)
      block((3.07-w)/2,first/2-.14,-d*.5-.054,3.07,first+.28,d-.108,stucco)
    }else block(0,first/2-.14,-d/2,w,first+.28,d,stucco)
    block(0,first,-.144,w-.082,.185,.151,stucco)
    if(victoria)victoriaFront(group,w,H,glazing(0),sash,flowerbox)
    if(corn)cornFront(group,glazing(0),sash)
  }

  // The white return to Linden Park Rd has individual fanlight doors
  // and domestic sashes. Keep the existing furnished rooms behind them.
  function house(){
    const openings=[],recess=5.15
    block(0,first/2-.12,-(d+recess)/2,w-.019,first+.24,d-recess,wall)
    for(const s of [-1,1])block(s*(half-.08),first/2-.1,-recess/2,.157,first+.2,recess+.01,wall)
    let left=-half
    for(let i=0;i<n;i++){
      const x=(i+.5)*unit-half
      if(i===(sussex?1:2)){
        terraceDoor(group,x,sussex)
        continue
      }
      const a=x-.619,b=x+.619
      openings.push([a,b])
      block((left+a)/2,first/2-.12,-.12,a-left,first+.24,.24,wall)
      block(x,.259,-.12,b-a,1.02,.24,wall)
      block(x,3.442,-.12,b-a,1.016,.24,wall)
      sash(group,x,1.854,0,1.35,2.244,3,4,cream,true,'house')
      left=b
    }
    block((left+half)/2,first/2-.12,-.12,half-left,first+.24,.24,wall)
    for(const y of [3.337,3.418,3.455])box(0,y,.031,w,.061,.134,cream)
    shopRoom(group,{name,seed,width:w-.32,height:3.26,depth:recess-.025,openings,windowSide:0})
  }
  if(special)portico()
  else if(houses)house()
  else if(duke)tavernFront()
  else if(name==='Framptons')framptons(group)
  else if(camera||cocktail||name==='Hattons'||name==='The Wine Rooms'||name==='The Ragged Trousers')arcadeBrand()
  else if(!kitchen&&name!=='Odey’s')shopfront()

  // Nos. 70 and 72 share a tile-hung frontage above the two ground floors.
  if(name==='La Casa Vecchia')return group
  // No. 39 meets the cross roof at the back of its shallow upper storeys.
  if(jewel)d=2.035
  const spanD=d+(veranda?0:P)
  if(floors>1) {
    const line=veranda?0:P
    const elevation=block(0,(H+first)/2,(line-d)/2,w,H-first,spanD,wall,style==='brick'?2.65:2.53)
    rain(elevation.geometry,w,H-first,rise,seed,name==='Framptons')
    if(veranda) {
      block(0,5.364,P/2,w,2.828,P,stucco)
      box(0,6.819,P/2,w+.09,.073,P+.29,lead)
      for(const s of [-1,1]){
        const side=pivot(s*half,0,P/2,s*Math.PI/2)
        sash(side,0,5.37,0,P-.32,1.98,5,4,cream)
      }
    }
    if(clapboard&&!jenner) {
      for(let y=first+.07;y<H;y+=.18){
        box(0,y,line+.014,w,.014,.035,0x9a9689)
        box(0,y+.019,line+.015,w,.025,.034,0xf4f3ee)
      }
      for(const s of [-1,1]) box(s*(half-.069),(H+first)/2,line+.036,.132,H-first,.089,cream)
    }
    const rows=pet||eggs||ripples||kitchen||jewel||futon?2:clapboard||special?4:pick([2,4,4])
    const cols=pet||eggs||ripples||number===35?1:kitchen||jewel||futon?2:clapboard||special?3:pick([2,3,3])
    for(let level=1;level<floors;level++) {
      const bottom=first+(level-1)*rise
      const y=bottom+rise*.515
      const tall=level===1&&arcade
      const wh=Math.min(rise-.55,(tall?2.05:1.76)-(level>1?.18:0))
      const z=veranda&&level>1?0:P
      if(level>1&&!clapboard&&style==='stucco'){
        box(0,bottom,z+.029,w,.088,.123,cream)
        box(0,bottom-.064,z+.026,w,.032,.097,stoneGrey)
      }
      if(victoria){
        if(level>1)for(const dy of [-.114,.089])box(0,bottom+dy,.055,w,.041,.123,chalk)
        victoriaLevel(group,w,y,level,sash)
        continue
      }
      if(duke){
        for(const x of [-1.487,1.487])sash(group,x,y,.014,1.293,1.722,1,2,cream)
        continue
      }
      if(grand){
        canted(0,y,w*.701,level===3?1.919:2.147,level)
        for(const s of [-1,1]){
          const x=s*(half-.234)
          for(let k=0;k<7;k++)box(x,bottom+(k+.5)*rise/7,.067,.461-(k%2)*.097,rise/7-.042,.139,cream)
        }
        continue
      }
      if(level===1&&(pet||eggs||ripples)){
        canted(0,y,w*(pet?.632:eggs?.73:.538),rise-.712,level)
        if(ripples)for(const s of [-1,1])sash(group,s*w*.37,y,0,.904,2.104,1,2)
        continue
      }
      if(jenner){
        railing(3.859,.913,w-.12)
        const ceiling=first+rise-.083
        for(const x of [-half+.135,0,half-.135]){
          rod(x,first+rise/2,.799,.081,rise,cream)
          rod(x,ceiling-.098,.799,.151,.187,cream)
        }
        for(let i=0;i<13;i++)box(w*((i+.5)/13-.5),ceiling-.125,.739,.072,.147,.191,iron)
        box(0,ceiling,.474,w+.043,.125,1.072,lead)
        box(0,ceiling+.047,.51,w+.134,.083,1.19,iron)
        for(const x of [-1,1])sash(group,x*w*.234,y-.17,.041,w*.372,2.21,2,3,cream)
        continue
      }
      if(level===1&&veranda) {
        const count=4,U=w/count
        for(let i=0;i<count;i++){
          const x=U*(i+.5-count/2)
          sash(group,x,5.366,P,U-.145,1.98,6,4,cream)
        }
        for(let i=0;i<=count;i++){
          const x=(i/count-.5)*(w-.19)
          box(x,5.34,P+.103,.18,2.78,.294,iron)
          for(const dy of [4.14,6.51]) box(x,dy,P+.143,.237,.145,.312,coal)
        }
        box(0,6.61,P+.083,w,.339,.25,iron)
        box(0,6.82,P+.141,w+.15,.091,.363,coal)
        continue
      }
      for(let i=0;i<n;i++) {
        const x=(i+.5)*unit-half
        if(number===48){
          const french=level===1
          sash(group,x,y-(french?.196:0),.02,french?1.439:1.19,french?2.168:1.673,2,4,iron,true)
        }else if(number===33||(bakehouse&&level===1)){
          bow(x,y,unit*(number===33?.946:.717),number===33?2.17:1.843,level)
        }else if(number===37&&level===1){
          if(i===1)archway(x,y-.292,1.301,2.009,.081)
          else sash(group,x+(1-i)*.311,y,.018,.947,1.832,2,5,cream)
        }else if(level===1&&futon){
          sash(group,x,y-.234,.013,1.392,2.091,2,2,iron)
        }else if(pet&&level===2){
          sash(group,x,y,.012,1.478,1.969,1,2,cream,true,0)
          for(const dy of [-.827,-.721])box(x,y+dy,.239,1.709,.029,.041,iron)
        }else if (bay && number!==35 && level===1 && unit>=2.22) {
          const W=unit*.77,front=W*.595,run=(W-front)/2,D=.42
          const glassW=Math.hypot(run,D)
          const g=pivot(x,y,P)
          box(0,0,.207,front,wh+.158,.426,cream,g)
          sash(g,0,0,D,front,wh,3,4,cream)
          for(const s of [-1,1]){
            const wing=pivot(s*(front+run)/2,0,D/2,s*Math.atan2(D,run),g)
            sash(wing,0,0,0,glassW,wh,1,4,cream)
            box(0,wh/2+.13,.012,glassW+.18,.124,.3,lead,wing)
          }
          box(0,wh/2+.13,D/2,front+.25,.124,D+.35,lead,g)
          box(0,-wh/2-.105,D/2,front+.15,.127,D+.23,cream,g)
        } else {
          const W=corn&&i!==1?1.91:bath?1.81:Math.min(1.35,unit*.58)
          sash(group,x,y,z,W,wh,corn&&i!==1?5:cols,rows,frame)
          if(level===1&&/bella vou|söderberg|grey lady|hotel|pantiles tap/i.test(name))
            flowerbox(x,y-wh/2+.074,z+.08,W)
        }
      }
    }
    if (sideWindows) for(const s of [-1,1,0]) {
      const side=s===0?w:spanD
      const parent=pivot(s*half,0,s===0?-d:(line-d)/2,s===0?Math.PI:s*Math.PI/2)
      if(duke&&s===1){tavernSide(parent,side);continue}
      const count=name==='Framptons'&&s===1?3:Math.max(1,Math.floor(side/3.4))
      for(let level=1;level<floors;level++){
        for(let i=0;i<count;i++) {
          const x=(i+.5)*side/count-side/2
          if(name==='Framptons'&&s===1)sash(parent,x,first+(level-.5)*rise,0,1.17,1.758,2,level===1?2:3,iron)
          else sash(parent,x,first+(level-.5)*rise,0,1.04,1.5,2,2,cream,false)
        }
      }
    }
  }
  if(pet){
    box(0,3.831,.612,w,.106,1.334,lead)
    guard(group,w-.088,3.896,1.192,.552)
  }else if(bakehouse){
    box(0,3.783,.489,w,.163,.981,cream)
    guard(group,w-.081,3.857,.922,.482)
  }else if(futon){
    railing(3.861,1.62,w-.06,true)
    for(const x of [-half+.279,-w/6,w/6,half-.769]){
      rod(x,1.837,1.465,.068,3.946,cream)
      box(x,.307,1.465,.135,.788,.135,iron)
      for(const h of [.711,3.403,3.739])rod(x,h,1.465,.151,.11,cream)
    }
    box(0,3.702,1.465,w,.135,.244,lead)
  }
  else if(number===33)railing(3.878,1.201,w-.051)
  else if(number===37)railing(3.881,.867,w*.833)
  else if(balcony&&!arcade&&!victoria)railing(3.87,.815,w-.16)

  // Rainwater goods and moulded cornice. At 26–28 the veranda occupies
  // the first storey only and host roof extends just to the old building line.
  const eave=veranda?0:P
  const over=roofParapet?.06:.18
  // Let the projecting cornice return past the stucco at exposed ends.
  const endLip=name==='Framptons'?.026:duke?.014:0
  box(0,H-.13,eave+.046,w+endLip,.132,.229,cream)
  box(0,H-.045,eave+.077,w+endLip*2,.054,.282,stoneGrey)
  box(0,H+.013,eave+.086,w+endLip*3,.103,.306,cream)
  if(!roofParapet) box(0,H-.01,eave+.193,w+.08,.112,.134,iron)
  if(!clapboard&&floors>=3){
    const count=Math.round(w/.48)
    for(let i=0;i<count;i++)box(w*(i/count-.5)+.21,H-.259,eave+.06,.092,.146,.159,cream)
  }
  const downX=duke?-half+.089:half-.089
  rod(downX,(H+first)/2,eave+.086,.082,H-first+.032,iron)
  for(let i=1;i<floors;i++)rod(downX,first+(i-.66)*rise,eave+.086,.107,.107,iron)
  if(!bath&&name!=='Framptons') {
    rod(downX,1.99,.261,.071,3.97,iron)
    for(const y of [.24,1.9,3.42])rod(downX,y,.26,.092,.081,iron)
  }

  if(jewel){
    box(0,H+.291,eave-.023,w,.52,.211,cream)
    box(0,H+.57,eave-.017,w+.046,.069,.283,stoneGrey)
    box(0,H+.063,-d/2,w+.018,.146,d+.115,lead)
    return group
  }
  if(jenner){
    // A shallow flat canopy over the shop. The stepped rear elevation
    // and tall pitched roof overlooking Lower Walk are in tap.js.
    box(0,H+.046,-d/2,w+.119,.137,d+.192,lead)
    const side=pivot(half,0,-d/2,Math.PI/2)
    sash(side,0,2.04,.015,d-.39,1.979,5,2,cream)
    sash(side,0,5.409,.015,d-.53,2.343,4,2,iron)
    box(0,3.312,.047,d,.417,.116,cream,side)
    return group
  }
  if(duke){
    pubRoof()
    box(0,3.808,.083,w-.05,.461,.193,cream)
    return group
  }
  const depth=d+eave,run=depth/2
  const pitch=Math.atan2(Math.min(roofParapet?1.58:2.72,run*.58),run)
  const peak=run*Math.tan(pitch)
  const tile=style==='tile'?stone('roof_slates_03',0xca9271):slate
  if(pet){
    const A=[-half-.11,H+.089,.18],B=[half+.11,H+.089,.18]
    const C=[half+.11,H+.089,-d-.18],D=[-half-.11,H+.089,-d-.18]
    const E=[0,H+peak+.166,-run*.641],F=[0,H+peak+.166,-run*1.359]
    for(const corners of [[A,B,E],[B,C,F,E],[C,D,F],[D,A,E,F]])add(roofPanel(...corners),tile,0,0,0)
    rod(0,H+peak+.166,-run,.14,run*.748,lead).rotation.x=Math.PI/2
  }else for(const s of [-1,1]){
    const edge=s>0?eave:-d
    const g=pivot(0,H,edge,s>0?0:Math.PI)
    const slope=(run+over)/Math.cos(pitch)
    block(0,(run-over)*Math.tan(pitch)/2+.084,-(run-over)/2,w+.039,.174,slope,tile,3.1,g).rotation.x=pitch
    add(triangle(depth,peak),wall,s*(half-.012),H,eave-run).rotation.y=s*Math.PI/2
  }
  if(!pet)rod(0,H+peak+.162,eave-run,.195,w+.16,lead).rotation.z=Math.PI/2
  if(!bath) {
    const stacks=w>10.2?2:1
    for(let i=0;i<stacks;i++){
      const x=(i===0?-1:1)*(half-.684),z=eave-run+rng()*.85
      const y=H+peak+1.045+rng()*.42
      const chimney=clapboard?brick:pick([wall,brick,stucco])
      block(x,y-1.086,z,.93,2.17,.46,chimney,2.22)
      block(x,y-.132,z,1.08,.137,.595,chimney,2.22)
      box(x,y,z,1.052,.091,.575,stoneGrey)
      for(let j=-1;j<=1;j++) {
        rod(x+j*.285,y+.277,z,.172,.467,0x9f4a2b)
        rod(x+j*.285,y+.507,z,.219,.081,0x8b3925)
        rod(x+j*.285,y+.549,z,.143,.01,0x342421)
      }
    }
  }
  if (roofParapet) {
    box(0,H+.291,eave-.023,w,.52,.211,cream)
    box(0,H+.57,eave-.017,w+.046,.069,.283,stoneGrey)
  }
  if (bath) {
    const urn=new T.LatheGeometry([
      [.14,0],[.14,.047],[.087,.074],[.054,.138],[.065,.192],[.152,.22],[.201,.311],
      [.242,.557],[.222,.645],[.139,.689],[.145,.727],[.104,.744],[.06,.763],
      [.045,.807],[.071,.842],[.061,.911],[0,.996]
    ].map(([r,y])=>new T.Vector2(r,y)),14)
    for(const x of [-4.114,-1.453,1.453,4.114]){
      add(urn,cream,x,H+.604,0)
      box(x,5.697,.076,.615,2.37,.242,0xe7d9bf)
      box(x,H+.291,.067,.597,.491,.153,cream)
      for(const [y,width,h,d] of [[6.750,.64,.07,.286],[6.834,.706,.096,.342],[6.906,.809,.05,.392],[7.18,.742,.491,.326]])
        box(x,y,.109,width,h,d,cream)
    }
    box(0,7.192,.044,w,.549,.209,0xe9dbc1)
    box(0,7.53,.093,w+.062,.115,.266,cream)
    box(0,7.646,.083,w+.177,.088,.419,cream)
  }
  if(victoria)return group // Crown and scrolls are part of the frontage.
  if(pediment||corn) {
    const W=Math.min(w*.76,6.6), ht=.72
    box(0,H+.53+ht/2,eave-.03,W,ht,.318,cream)
    box(0,H+.548+ht,eave-.033,W+.13,.075,.363,cream)
    for(const s of [-1,1]) {
      box(s*(W*.5+.27),H+.712,eave-.03,.58,.236,.249,cream)
      rod(s*(W*.5+.109),H+.916,eave-.016,.242,.669,cream)
      rod(s*(W*.5+.109),H+1.235,eave-.016,.297,.093,cream)
      box(s*W*.26,H+.746+ht,eave-.027,.655,.175,.234,cream)
    }
    letter('Corn Exchange',cream,iron,0,H+.906,eave+.137,W-.48,.514,1)
    if(corn){
      box(0,H+1.463,eave-.03,2.48,.361,.375,cream)
      box(0,H+1.463,eave+.162,2.29,.286,.027,0x52665b)
      // Silhouette of the figure over the parapet.
      box(0,H+1.721,eave-.03,.689,.197,.492,cream)
      const statue=new T.LatheGeometry([[.243,0],[.156,.627],[.214,.933],[.086,1.029],[.125,1.098],[.091,1.239],[0,1.27]].map(([r,y])=>new T.Vector2(r,y)),10)
      add(statue,cream,0,H+1.812,eave-.039)
      rod(.448,H+2.495,eave-.031,.027,1.54,stoneGrey).rotation.z=-.144
      rod(.249,H+2.681,eave-.028,.112,.408,cream).rotation.z=1.26
    }
  } else if(pet || (!veranda&&!clapboard&&!roofParapet&&rng()<.44)) {
    const count=pet?1:Math.max(1,Math.floor(w/3.8))
    for(let i=0;i<count;i++)dormer(group,(i+.5-count*.5)*w/count,H+.171,eave-.49,pet)
  }
  return group
}
