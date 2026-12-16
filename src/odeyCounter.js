// All the counter details are set out looking towards the east wall,
// so the shop window is to the right and the service return to the left.
import {PI,box,cyl,bar,paint,random} from './core.js'
import {part,ink,timber,turned,steel,light} from './pubJoinery.js'
import {pin,wire,filament} from './hattonsMaterials.js'
import {wineGlass} from './raggedFit.js'
import {bottle} from './pubFurniture.js'
import {label} from './camerasGraphics.js'
import {pine,broadBoard,wax,spruce,green,bone,nickel,paper,glass,shelfGlass,black} from './odeyFit.js'
import {loyalty,logo} from './odeyPrint.js'
import {casework} from './odeyBakes.js'
import {drinks} from './odeyDrinks.js'

const tile=[0x0d4738,0x155440,0x113f32,0x145044,0x1b493b].map(c=>paint(c,.186,.111))
const shades=[0xffe2bb,0xf6c581,0xa55732,0x624029,0x412a24]
const tea=shades.map(c=>paint(c,.537))
function jar(g,x,y,z,id=0){
  pin(g,glass,x,y+.006,z,.057,.012)
  pin(g,tea[id],x,y+.069,z,.053,.117)
  turned(g,shelfGlass,x,y,z,[[.057,.009],[.057,.129],[.047,.149],[.043,.167]],10)
  pin(g,glass,x,y+.172,z,.052,.017)
  pin(g,nickel,x,y+.157,z,.049,.009)
  box(g,nickel,x,y+.148,z+.055,.024,.041,.009)
}
function backbar(q){
  const r=random(5885)
  box(q,spruce,-.03,.456,-2.212,2.771,.909,.615)
  for(let i=0;i<5;i++){
    const x=-1.123+i*.542
    box(q,wax,x,.435,-1.892,.533,.778,.033)
    box(q,ink,x,.768,-1.859,.156,.023,.037)
  }
  timber(q,pine,-.032,.906,-2.185,2.82,.044,.718)
  box(q,bone,-.773,1.243,-2.507,1.315,.653,.023)
  for(let k=0;k<8;k++){
    const even=k%2===0
    for(let j=0;j<(even?8:9);j++){
      const half=!even&&(j===0||j===8)
      const x=-.773+.164*(j-(even?3.5:4))+(half?(j===0?.041:-.041):0)
      box(q,tile[Math.floor(r()*tile.length)],x,.973+k*.08,-2.49,half?.078:.16,.076,.021)
    }
  }
  box(q,nickel,-.783,1.566,-2.486,1.335,.018,.052)
  // A pair of pale shelves with chunky timber brackets, as in the
  // photograph taken across the till.
  for(const x of [-1.177,-.687,-.214,.277,.846,1.233]){
    timber(q,pine,x,2.033,-2.492,.033,.807,.071)
    for(const y of [1.967,2.375]){
      timber(q,pine,x,y-.037,-2.407,.033,.049,.164)
      bar(q,pine,[x,y-.156,-2.491],[x,y-.032,-2.366],.021,5)
    }
  }
  for(const y of [1.967,2.375])timber(q,pine,0,y-.012,-2.387,2.762,.024,.286)
  for(let k=0;k<19;k++){
    const x=-1.238+k*.1364+(r()-.5)*.018
    const z=-2.336-r()*.049
    bottle(q,x,2.375,z,k,r)
    if(k%4!==3)pin(q,k%3===1?steel:ink,x,2.638+.008*(k%3),z,.006,.151)
  }
  for(let k=0;k<14;k++){
    const x=-1.176+.18*k
    if(k===4||k===9){
      for(let i=0;i<4;i++)pin(q,bone,x,1.981+i*.024,-2.349,.075,.023)
    }else jar(q,x,1.967,-2.363,Math.floor(r()*tea.length))
  }
  for(const x of [-.961,-.467,.047,.568,1.05]){
    for(const z of [-2.404,-2.341])bar(q,steel,[x-.173,1.926,z],[x+.173,1.926,z],.007)
    for(const s of [-1,1])for(const z of [-2.404,-2.341])
      bar(q,steel,[x+s*.175,1.925,z],[x+s*.175,1.948,z],.006)
    for(const u of [-.119,0,.119]){
      const p=part(q,x+u,1.938,-2.372)
      p.rotation.x=PI
      wineGlass(p,0,0,0,false,true)
    }
  }
  // A small undercounter wash station and a rinsing tap.
  box(q,nickel,-.877,.933,-2.156,.487,.011,.395)
  box(q,glass,-.877,.94,-2.156,.453,.004,.357)
  wire(q,nickel,[[-.884,.916,-2.412],[-.884,1.248,-2.412],[-.884,1.259,-2.262],[-.884,1.176,-2.234]],.012,10)
  for(const s of [-1,1]){
    pin(q,nickel,-.884+s*.066,.96,-2.389,.024,.067)
    pin(q,black,-.884+s*.066,.999,-2.389,.03,.019)
  }
  // Compact dome camera high in the corner.
  pin(q,bone,1.128,3.111,-2.333,.091,.086)
  turned(q,black,1.128,3.076,-2.333,[[.006,-.083],[.05,-.068],[.077,-.033],[.076,.001]],10)
}
function coldDrinks(p){
  const q=part(p,-2.041,0,-2.168)
  box(q,black,0,1.015,-.335,.886,2.006,.048)
  for(const s of [-1,1]){
    box(q,black,s*.424,1.009,0,.04,2.017,.711)
    box(q,nickel,s*.417,1.014,.356,.033,2.019,.014)
    box(q,filament,s*.389,1.051,.288,.011,1.776,.019)
  }
  for(const [y,h] of [[.093,.163],[1.969,.167]])box(q,ink,0,y,0,.863,h,.713)
  for(let i=0;i<4;i++)box(q,black,0,.064+.029*i,.361,.749,.021,.021)
  label(q,'POLAR',0,1.977,.359,.153,.048,null,'#d7ebed','bold italic')
  box(q,shelfGlass,0,1.04,.332,.819,1.734,.007)
  box(q,black,.367,1.07,.383,.022,.423,.048)
  pin(q,green,-.308,1.963,.358,.009,.011,true)
  const r=random(432),cans=[0x9d3331,0xe7dbb9,0x418c7d,0xd39642,0x98a860,0x3c4453]
  for(let k=0;k<6;k++){
    const y=.193+k*.283
    box(q,glass,0,y,-.011,.802,.016,.588)
    box(q,nickel,0,y,.289,.801,.027,.016)
    if(k===0){
      for(let i=0;i<5;i++){
        const x=(i-2)*.141
        box(q,bone,x,y+.099,.104,.122,.181,.112)
        cyl(q,bone,x,y+.205,.104,.075,.031,.039,6)
        pin(q,i<3?0x4d8243:0x2b6289,x,y+.231,.104,.029,.013)
        label(q,'MILK',x,y+.109,.163,.077,.068,'#c5e4d8','#246151','bold')
      }
    }else for(let i=0;i<8;i++){
      const x=(i-3.5)*.0962
      if(k%2)bottle(q,x,y+.009,.178,(i>>1)+k,r,true)
      else{
        const n=(Math.floor(i/2)+k)%cans.length
        cyl(q,cans[n],x,y+.088,.155,.038,.038,.154,9)
        pin(q,nickel,x,y+.168,.155,.037,.008)
        label(q,['SODA','TONIC','LIME','GIN','ALE','ZERO'][n],x,y+.091,.195,.056,.039,null,n===1?'#392a17':'#fdf0dc')
      }
    }
  }
  light(q,0,1.095,.443,.235)
}
function joinery(g){
  box(g,ink,0,.482,-.198,2.621,.957,.558)
  for(let i=0;i<3;i++)broadBoard(g,0,.181+.309*i,.087,2.523,.291,.058,i+2)
  for(const s of [-1,1]){
    box(g,black,s*1.277,.487,.102,.062,.965,.043)
    for(let j=0;j<4;j++)pin(g,ink,s*1.277,.032+.291*j,.127,.009,.007,true)
  }
  box(g,ink,0,.942,.109,2.612,.051,.044)
  timber(g,wax,0,.993,-.195,2.693,.056,.706)
  // End panel and the swinging half gate beside the cooler.
  const p=part(g,-1.293,0,-1.112,-PI/2)
  box(p,spruce,0,.47,-.008,2.449,.927,.103)
  for(const s of [-1,1])timber(p,wax,s*1.186,.498,0,.119,.983,.165)
  for(let j=0;j<14;j++)broadBoard(p,(j-6.5)*.1635,.484,.046,.156,.889,.029,j)
  timber(p,wax,0,.988,.009,2.505,.051,.157)
  for(const x of [-.476,.351]){
    box(p,black,x,.466,.081,.04,.886,.041)
    for(const y of [.224,.761]){
      box(p,ink,x,y,.101,.171,.058,.012)
      for(const t of [-1,1])pin(p,nickel,x+.065*t,y,.11,.008,.011,true)
    }
  }
  box(p,black,-.062,.557,.067,.449,.15,.024)
  label(p,'STAFF  ONLY',-.062,.557,.082,.423,.128,'#1c3329','#eee8d1','bold','Georgia')
}
function pointOfSale(g){
  const q=part(g,.478,1.021,-.082,.069)
  box(q,ink,0,.009,-.053,.227,.018,.194)
  box(q,black,0,.099,-.069,.071,.168,.054)
  box(q,black,0,.143,-.042,.079,.037,.192)
  box(q,black,0,.013,.07,.203,.024,.072)
  const face=part(q,0,.139,.059)
  face.rotation.x=-.294
  box(face,black,0,0,0,.258,.229,.043)
  box(face,ink,0,0,.023,.243,.199,.007)
  logo(face,0,-.003,.027,.218,.115)
  const terminal=part(q,0,.179,-.121,PI)
  terminal.rotation.x=-.25
  box(terminal,black,0,0,0,.253,.201,.028)
  box(terminal,glass,0,0,.016,.229,.171,.007)
  wire(q,ink,[[0,.049,-.088],[0,.028,-.231],[.043,.009,-.342],[.064,-.12,-.476]],.003,6)
  loyalty(g,.683,1.021,.056,.103)
  loyalty(g,.771,1.021,.047,-.163,true)
  // Stand a second row of the cards upright in a shallow holder.
  box(g,pine,.712,1.031,-.057,.169,.02,.067)
  for(const s of [-1,1]){
    const c=part(g,.712+s*.039,1.079,-.061)
    c.rotation.x=1.317
    loyalty(c,0,0,0,0,s<0)
  }
}
function baskets(q){
  const p=part(q,1.037,1.021,-.162)
  box(p,tea[2],0,.094,0,.387,.154,.265)
  for(let i=0;i<9;i++){
    const y=.022+i*.018
    for(const s of [-1,1]){
      box(p,tea[1],0,y,s*.137,.414,.011,.012)
      box(p,tea[1],s*.201,y,0,.012,.011,.266)
    }
  }
  for(let i=0;i<14;i++)box(p,tea[2],(i-6.5)*.029,.096,.145,.012,.177,.01)
  for(let k=0;k<16;k++){
    const straw=box(p,paper,(k-7.5)*.0175,.162,.01,.014,.077,.213)
    straw.rotation.set(.397,.033,k*.014)
  }
  for(let j=0;j<2;j++){
    const x=.902+j*.142
    pin(p,glass,x-1.037,.044,.222,.054,.089)
    for(let k=0;k<6;k++){
      const stick=box(p,k%3?pine:paper,x-1.037+(k-2.5)*.012,.114,.218+.013*(k%2),.008,.117,.004)
      stick.rotation.z=(2.5-k)*.073
    }
  }
}
function service(q){
  // The stack of dark trays, folded napkins and card reader sit between
  // the glass case and the basket of brown paper sleeves.
  const p=part(q,-.239,1.021,-.282)
  box(p,pine,0,.038,0,.297,.078,.185)
  for(let i=0;i<8;i++){
    const n=box(p,paper,0,.097,.011*(i-3.5),.204,.104,.008)
    n.rotation.x=-.46+i*.16
  }
  for(let i=0;i<4;i++){
    turned(q,black,.094,1.021+.011*i,-.094,
      [[.001,.001],[.139,.001],[.161,.014],[.159,.021],[.155,.02],[.132,.008],[.001,.008]],24)
  }
}
export function counter({g,solid}){
  // q.x points out towards the colonnade and q.z to the customer.
  const q=part(g,.503,0,-1.959,-PI/2)
  solid(1.733,-1.856,2.792,3.387)
  solid(2.668,-4.009,.797,.922)
  joinery(q)
  casework(q)
  pointOfSale(q)
  service(q)
  baskets(q)
  backbar(q)
  coldDrinks(q)
  drinks(q)
}
