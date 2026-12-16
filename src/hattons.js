// Hattons, 38 The Pantiles. See data/architecture/hattons.md for the survey.
import * as T from 'three'
import {group,place,box,mesh,bar,paint,textureFile,clamp,PI,sin,cos} from './core.js'
import {upper,hit} from './ground.js'
import {masonry,render,brick,plate} from './masonry.js'
import {print,label} from './camerasGraphics.js'
import {part,navy,bronze,ink,paintwork,chalk,black,clear,pin} from './hattonsMaterials.js'
import {hattonsX,hattonsZ,hattonsYaw,hattonsLevel,hattonsWidth,hattonsPoint,threshold} from './hattonsFloor.js'
import {diningRoom} from './hattonsDining.js'
import {deliCounter} from './hattonsCounter.js'

const half=hattonsWidth/2,brass=paint(0xdda95b,.38,.72)
const boards=new T.MeshStandardMaterial({map:textureFile('sussex/wood_floor_d.webp'),
  normalMap:textureFile('sussex/wood_floor_n.webp',false),normalScale:new T.Vector2(.42,.42),
  color:0xfff7e7,roughnessMap:textureFile('sussex/wood_floor_rough.webp',false),roughness:.726})
boards.color.multiplyScalar(1.424)
const front=clear.clone()
front.color.set(0x667476);front.opacity=.174
function floor(g,feet){
  const depth=11.965,w=6.092
  const geo=new T.PlaneGeometry(w,depth,68,123)
  geo.rotateX(-PI/2);geo.translate(0,0,-depth/2)
  const {position:p,uv}=geo.attributes,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    uv.setXY(i,x/2.163,-z/2.163)
    if(z>-threshold){
      const y=upper(hattonsPoint(x,z)[0])-hattonsLevel
      p.setY(i,y*(1+z/threshold)+.004)
    }
    let near=.68
    for(const f of feet){
      const u=x-f.x,v=z-f.z
      const d=Math.max(Math.abs(u*f.c-v*f.s)-f.w,Math.abs(u*f.s+v*f.c)-f.d)
      if(d<near)near=d
    }
    const shade=.49+.517*(1-Math.exp(-6.4*clamp(near+.02)))
    colors.push(shade,shade,shade)
  }
  geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,geo,boards)
  box(g,0x4f453c,0,-.409,-5.98,w,.62,11.91)
  box(g,black,0,.006,-1.025,1.527,.016,.722)
  box(g,0x89745a,0,.016,-1.025,1.463,.008,.659)
  for(let j=-12;j<=12;j++)box(g,0x675844,0,.021,-1.025+j*.025,1.422,.004,.012)
  // The brass sill follows the same slight incline as the boards.
  const sill=box(g,brass,0,-.024,-.176,1.307,.016,.126)
  sill.rotation.set(.061,0,-.0031)
  for(const dx of [-.55,0,.55])pin(g,black,dx,-.014-.0031*dx,-.177,.006,.003)
}
function walls(g,solid){
  const lime=render.clone()
  lime.color.setRGB(1.29,1.219,1.108)
  for(const sign of [-1,1]){
    const x=sign*(half-.094)
    masonry(g,lime,x,1.661,-6.066,.193,4.518,11.868)
    solid(x,-6.035,.197,11.934)
    box(g,paintwork,sign*2.931,.097,-6.138,.08,.193,11.577)
    for(const [y,d,h] of [[.173,.069,.057],[.214,.044,.025],[2.948,.039,.051],
      [3.147,.082,.094],[3.202,.146,.048],[3.237,.202,.057]]){
      box(g,paintwork,sign*(2.961-d/2),y,-5.996,d,h,11.791)
    }
  }
  // A section of the original red brick pier breaks up the banquette.
  masonry(g,brick,-2.916,1.539,-4.217,.149,3.106,1.378,1.832)
  box(g,paintwork,-2.928,1.616,-3.482,.098,3.219,.088)
  box(g,paintwork,-2.928,1.616,-4.952,.098,3.219,.088)
  masonry(g,lime,0,1.653,-11.911,6.121,4.535,.181)
  solid(0,-11.915,6.217,.19)
  box(g,paintwork,0,.122,-11.783,5.971,.244,.075)
  box(g,paintwork,0,3.121,-11.768,5.975,.088,.089)
  box(g,chalk,0,3.592,-6.012,6.241,.664,11.967)
  box(g,paintwork,0,3.535,-.109,hattonsWidth,.779,.251)
  box(g,paintwork,0,3.305,.034,6.281,.339,.089)
  for(const [y,w,h] of [[3.162,.157,.061],[3.226,.134,.039],[3.397,.209,.049],[3.475,.231,.068]]){
    box(g,paintwork,0,y,.024,6.29,h,w)
  }
  for(const z of [-2.34,-5.475,-8.678]){
    box(g,paintwork,0,3.201,z,5.962,.125,.152)
    box(g,chalk,0,3.139,z,5.936,.02,.181)
  }
}
// Looping white H on the upper pane. The bars of obscured glass along
// the lower stripe carry the shop name facing the arcade.
function logo(g,x){
  print(g,'hattons monogram',x,1.644,.037,1.033,.754,378,269,(c)=>{
    c.strokeStyle='#fff7e6';c.lineJoin='round';c.lineCap='round'
    function flourish(w,...lines){
      c.lineWidth=w;c.beginPath();c.moveTo(...lines.shift())
      for(const p of lines)c.bezierCurveTo(...p)
      c.stroke()
    }
    flourish(4,[191,57],[170,13,86,50,110,95],[130,130,253,119,315,75],
      [367,33,300,6,262,60],[202,144,249,246,321,213])
    flourish(10,[187,57],[158,111,160,210,102,226])
    flourish(8,[259,69],[227,117,230,193,257,213])
    flourish(4,[104,225],[40,255,7,190,56,166],[83,154,108,166,126,177])
  })
  box(g,0xbcbeb5,x,.879,-.001,2.104,.527,.027)
  label(g,'H A T T O N S',x,.923,.021,1.433,.192,null,'#242632','normal','Georgia',72)
  label(g,'ROYAL TUNBRIDGE WELLS',x,.767,.021,1.206,.109,null,'#252531','normal','Georgia',57)
}
function shopFront(g,solid){
  for(const s of [-1,1]){
    const x=s*1.812
    // Stallboards, sash bars and clerestory above each display.
    box(g,paintwork,x,.037,-.039,2.293,.683,.258)
    solid(x,-.004,2.275,.329)
    box(g,paintwork,x,.152,.092,2.094,.306,.019)
    box(g,0x72736c,x,.041,.101,2.158,.033,.047)
    for(const [y,w,h,m] of [[.33,.213,.071,paintwork],[.391,.203,.055,chalk],
      [.431,.154,.039,navy],[2.596,.134,.073,paintwork],[3.092,.184,.109,paintwork]]){
      box(g,m,x,y,-.001,2.168,h,w)
    }
    for(const u of [s*.691,s*2.931]){
      const full=Math.abs(u)>2
      const w=full?.235:.116
      box(g,paintwork,u,1.502,-.008,w,3.289,.244)
      box(g,chalk,u,1.596,.114,w*.62,2.883,.026)
      for(const [y,h] of [[.17,.338],[.382,.067],[3.041,.066],[3.129,.055]]){
        box(g,paintwork,u,y,.037,w+.041,h,.238)
      }
      if(!full)solid(u,-.061,.123,.348)
    }
    box(g,navy,s*3.073,1.529,-.057,.161,3.651,.307)
    solid(s*3.052,-.21,.174,.559)
    plate(g,front,x,1.527,-.012,2.162,2.218)
    plate(g,front,x,2.864,-.025,2.219,.531)
    box(g,paintwork,x,2.855,-.001,.046,.501,.119)
    logo(g,x)
  }
  box(g,paintwork,0,2.528,-.067,1.35,.188,.234)
  box(g,navy,0,2.444,-.082,1.285,.028,.16)
  plate(g,front,0,2.855,-.043,1.292,.49)
  box(g,ink,0,2.851,-.012,.303,.206,.037)
  label(g,'38',0,2.85,.009,.234,.154,null,'#fff5e3','bold','Georgia')
  // The door leaf and brass handle are folded inwards clear of the walk.
  const q=part(g,.631,0,-.787,-PI/2)
  solid(.604,-.791,1.327,.197,-PI/2)
  for(const s of [-1,1])box(q,paintwork,s*.586,1.207,0,.106,2.422,.062)
  for(const [y,h] of [[.193,.406],[1.166,.088],[2.351,.136]])box(q,paintwork,0,y,0,1.115,h,.062)
  for(const [y,h] of [[.763,.739],[1.749,1.08]])plate(q,front,0,y,0,1.082,h)
  box(q,brass,0,.078,.044,1.082,.098,.017)
  for(const y of [.96,1.247])bar(q,brass,[-.574,y,.025],[-.574,y,.102],.016)
  bar(q,brass,[-.574,.932,.102],[-.574,1.278,.102],.018)
  for(const y of [.421,1.396,2.224])pin(q,bronze,.634,y,-.029,.014,.124)
  box(q,bronze,.293,2.348,.062,.292,.091,.053)
  bar(g,bronze,[.546,2.376,-.52],[.279,2.411,-.298],.014)
  bar(g,bronze,[.279,2.411,-.298],[.407,2.453,-.13],.013)
  label(g,'OPEN',0,2.531,.054,.362,.109,null,'#1d2836','bold','Georgia')
}
export function hattons(g){
  const q=place(g,group(),hattonsX,hattonsLevel,hattonsZ,hattonsYaw),feet=[]
  const solid=(x,z,w,d,r=0)=>{
    hit(...hattonsPoint(x,z),w,d,hattonsYaw+r,false)
    feet.push({x,z,w:w/2,d:d/2,c:cos(r),s:sin(r)})
  }
  walls(q,solid)
  shopFront(q,solid)
  diningRoom(q,solid)
  deliCounter(q,solid)
  floor(q,feet)
  return q
}
