// The counter follows the transom and has a returned stone worktop.
import * as T from 'three'
import {box,cyl,mesh,bar,paint,PI} from './core.js'
import {masonry,render} from './masonry.js'
import {timber,elm,light,turned} from './pubJoinery.js'
import {print,type,label,photograph} from './camerasGraphics.js'
import {part,navy,bronze,ink,chalk,black,oak,steel,pin,pendant,padded,wire,porcelain,
  paper,porcelainGlass,stone,spot} from './hattonsMaterials.js'
import {bakery,cup} from './hattonsFood.js'

const hinge=paint(0xb89161,.413,.62),dark=paint(0x33312f,.327,.212)
const nickel=paint(0xaaa9a2,.273,.697)
function top(g,x,y,z,w,d,h){
  const a=new T.Shape(),r=.139,W=w*.5,D=d*.5
  a.moveTo(-W+r,-D)
  a.lineTo(W-r,-D);a.quadraticCurveTo(W,-D,W,-D+r)
  a.lineTo(W,D-r);a.quadraticCurveTo(W,D,W-r,D)
  a.lineTo(-W+r,D);a.quadraticCurveTo(-W,D,-W,D-r)
  a.lineTo(-W,-D+r);a.quadraticCurveTo(-W,-D,-W+r,-D)
  const edge=new T.ExtrudeGeometry(a,{curveSegments:5,bevelSegments:1,bevelSize:.006,
    bevelThickness:.006,steps:1,depth:h-.012})
  mesh(g,edge,stone,x,y+.006,z).rotation.x=-PI/2
}
function servingBar(g,solid){
  const w=4.643,d=.875,x=-.537,v=-8.316
  const q=part(g,x,0,v)
  solid(x,v,w+.178,d+.102)
  box(q,black,0,.471,0,w-.111,.942,d-.117)
  box(q,navy,0,.547,0,w,.876,d)
  for(let j=0;j<52;j++){
    const u=((j+.5)/52-.5)*(w-.019)
    box(q,j%4?navy:0x26323b,u,.546,d/2+.008,w/52-.007,.842,.023)
  }
  box(q,ink,0,.116,d/2,w+.033,.097,.084)
  box(q,navy,0,.921,d/2+.024,w+.049,.076,.056)
  box(q,ink,0,.959,0,w+.081,.021,d+.1)
  for(const a of [-1,1]){
    box(q,navy,a*w/2,.56,0,.051,.882,d+.038)
    box(q,navy,a*(w/2-.056),.558,d/2+.011,.098,.828,.077)
  }
  for(let j=0;j<5;j++){
    const u=w/5*(j-2)
    box(q,navy,u,.524,-d/2,.91,.759,.027)
    box(q,hinge,u,.831,-d/2-.025,.199,.021,.017)
  }
  top(q,0,.969,0,w+.172,d+.136,.053)
  // The swing gate keeps customer movement on the café side.
  const gate=part(g,2.364,0,-8.226)
  box(gate,navy,0,.521,0,1.107,.829,.072)
  box(gate,ink,0,.551,.039,.932,.581,.026)
  box(gate,navy,0,.55,.058,.869,.517,.022)
  timber(gate,elm,0,.937,0,1.173,.069,.115)
  for(const y of [.209,.789])box(gate,bronze,.478,y,.043,.119,.046,.024)
  for(const a of [-1,1])box(gate,navy,.56*a,.474,0,.075,.951,.129)
  box(gate,bronze,-.416,.851,.061,.126,.066,.079)
  label(gate,'STAFF ONLY',0,.642,.071,.509,.094,null,'#efe8d5','bold','Georgia')
  solid(2.366,-8.226,1.196,.217)
  const display=part(q,-.376,1.022,.04)
  bakery(display)
  const till=part(q,1.879,1.022,.048,.021)
  box(till,black,0,.016,0,.353,.031,.239)
  pin(till,nickel,0,.104,0,.029,.16)
  const monitor=part(till,0,.222,-.002,-.468)
  monitor.rotation.x=.291
  padded(monitor,0x504b47,0,0,0,.359,.251,.039)
  box(monitor,ink,0,.001,-.018,.341,.237,.011)
  box(monitor,0x8ca8ac,0,0,-.025,.319,.207,.004)
  box(monitor,0xa7a7a0,0,0,.028,.078,.099,.021)
  wire(till,ink,[[.009,.076,-.018],[.111,.028,-.069],[.128,.041,-.216],[.117,-.071,-.554]],.006)
  const card=part(q,1.615,1.072,.318,.047)
  card.rotation.x=-.829
  padded(card,black,0,0,0,.109,.182,.065)
  box(card,0x6f999d,0,.045,.034,.087,.062,.005)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    box(card,i===3?[0xc65846,0xf0aa4a,0x578850][j]:0x937f6c,(j-1)*.029,.001-i*.019,.036,.024,.014,.006)
  }
  const jar=part(q,1.284,1.021,.073)
  pin(jar,porcelainGlass,0,.072,0,.065,.144)
  label(jar,'THANK YOU',0,.083,.067,.102,.047,'#f6efdc','#323534','normal','Georgia')
  for(let j=0;j<6;j++)pin(jar,bronze,.031*(j%3-1),.148+.007*j,j%2?.018:-.019,.017,.01)
  for(const x of [-1.81,-.626,.57]){
    pendant(g,x,2.352,-8.183,0,1.43)
  }
  // A deeper, restrained light between the pendants lifts the work surface.
  light(g,-1.524,1.721,-8.208,.33)
  light(g,.447,1.812,-8.249,.304)
}
function coffeeMenu(g){
  const menu=part(g,-1.607,2.159,-10.689)
  const names=[['Espresso','2.70'],['Macchiato','2.90'],['Flat white','3.40'],
    ['Cappuccino','3.50'],['Latte','3.50'],['Americano','3.00'],['Hot chocolate','3.75'],
    ['Chai latte','3.80'],['Teas','3.00'],['English breakfast',''],['Earl Grey',''],['Peppermint','']]
  box(menu,oak,0,0,0,2.291,1.333,.044)
  box(menu,chalk,0,0,.024,2.248,1.301,.013)
  print(menu,'hattons list',0,0,.033,2.195,1.258,621,389,(c,W,H)=>{
    c.fillStyle='#f2ebde';c.fillRect(0,0,W,H)
    for(const [i,[t,cost]] of names.entries()){
      const y=27+29.75*i
      type(c,t.toUpperCase(),W*.706,y,19,'#352923',W*.39,'Georgia','bold')
      type(c,cost,W*.947,y,18,'#352923',W*.088,'Georgia','bold')
    }
  })
  for(let k=0;k<13;k++)box(menu,0xe6ca9b,0,.602-.0963*k,.044,2.177,.014,.019)
  const letters=part(g,.674,2.454,-10.689)
  label(letters,'HATTONS',.013,-.014,.016,2.175,.581,null,'#846f5a','normal','Georgia',167)
  label(letters,'HATTONS',0,0,.024,2.175,.581,null,'#312620','normal','Georgia',167)
}
function rack(g,x,y,z){
  const q=part(g,x,y,z)
  for(let j=0;j<4;j++){
    const v=.247*j
    timber(q,elm,0,v,.046,2.021,.031,.192)
    box(q,oak,0,v+.024,.142,2.011,.048,.014)
    for(let k=0;k<11;k++){
      const id=j*11+k
      if(id%18===3)continue
      const t=part(q,.178*(k-5),v+.114,.078,.09*((id%4)-2))
      t.rotation.x=-.307
      box(t,id%4===0?0xd4aa7a:paper,0,0,0,.158,.196,.033)
      photograph(t,0,.012,.018,.142,.111,id,false)
      box(t,[navy,0x7d836d,0xc66a5d,0xd7ab64][id%4],0,-.063,.018,.106,.012,.003)
    }
  }
}
function grinder(g,x){
  const q=part(g,x,0,.043)
  padded(q,black,0,.034,0,.181,.066,.311)
  pin(q,ink,0,.214,-.044,.084,.359)
  pin(q,steel,0,.39,-.044,.081,.018)
  cyl(q,0x4a2c1b,0,.443,-.044,.044,.097,.104,12)
  pin(q,porcelainGlass,0,.539,-.044,.097,.089)
  pin(q,ink,0,.59,-.044,.104,.016)
  box(q,black,0,.256,.039,.084,.11,.094)
  box(q,steel,0,.122,.077,.134,.026,.081)
  pin(q,steel,0,.209,.11,.019,.112)
}
function espresso(g,x){
  const q=part(g,x,0,.007)
  padded(q,ink,0,.053,0,.953,.106,.517)
  padded(q,steel,0,.267,-.146,.94,.453,.23)
  box(q,black,0,.273,.019,.879,.411,.087)
  box(q,steel,0,.124,.142,.909,.026,.219)
  for(let i=0;i<17;i++)box(q,dark,-.409+.051*i,.14,.139,.013,.006,.172)
  for(const a of [-1,1])padded(q,ink,a*.438,.306,.032,.099,.442,.361)
  padded(q,nickel,0,.479,.017,.968,.144,.492)
  box(q,steel,0,.442,.252,.903,.063,.035)
  box(q,black,0,.354,.071,.756,.065,.194)
  for(const j of [-1,0,1]){
    const x=.244*j
    pin(q,nickel,x,.336,.146,.063,.098)
    pin(q,steel,x,.282,.146,.069,.033)
    pin(q,black,x,.244,.192,.036,.037)
    bar(q,steel,[x,.282,.169],[x+.034,.274,.234],.014)
    bar(q,ink,[x+.034,.274,.234],[x+.067,.27,.342],.021)
    box(q,black,x,.502,.258,.174,.049,.018)
    for(let i=-2;i<=2;i++)box(q,i===1?0x8ea89b:0xc4c1b2,x+i*.029,.503,.27,.019,.022,.006)
    cup(q,x,.144,.134,porcelain)
  }
  for(const s of [-1,1]){
    pin(q,black,.412*s,.484,.262,.033,.049,true)
    wire(q,nickel,[[s*.388,.431,.233],[s*.407,.377,.29],[s*.48,.221,.269],[s*.466,.15,.257]],.009)
  }
  box(q,ink,0,.056,.262,.273,.041,.008)
  label(q,'ESPRESSO',0,.056,.268,.214,.032,null,'#f0e1cd','bold','Georgia',36)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const p=cup(q,(i-2)*.163,.641,(j-.5)*.166)
    p.rotation.x=PI
  }
}
function wine(g){
  const q=part(g,.236,.969,-10.445)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const p=part(q,i*.127-.421,0,j*.158-.055,.061*i)
    const tone=[0x454e30,0x2b3434,0x5b3a27][(i+j)%3]
    turned(p,tone,0,0,0,[[.01,0],[.039,.002],[.04,.213],[.018,.251],[.016,.346]],8)
    pin(p,0xdbc8a4,0,.117,0,.041,.097)
    pin(p,i%2?bronze:0x913b32,0,.339,0,.018,.034)
    box(p,ink,0,.128,.041,.046,.012,.003)
  }
}
function backBar(g){
  const wall=render.clone()
  wall.color.setRGB(1.556,1.451,1.321)
  masonry(g,wall,0,1.642,-10.839,5.971,3.345,.218)
  const back=part(g,-.449,0,-10.364)
  timber(back,elm,0,.452,0,4.861,.914,.624)
  for(let i=0;i<7;i++){
    const x=(i-3)*.684
    box(back,navy,x,.486,.327,.66,.789,.033)
    box(back,bronze,x,.708,.354,.117,.017,.051)
  }
  masonry(back,stone,0,.938,.012,4.948,.061,.691,.973)
  for(let j=0;j<3;j++)for(let i=0;i<13;i++){
    box(g,porcelain,-2.843+.201*i+.1*(j%2),1.024+.112*j,-10.699,.196,.108,.047)
  }
  const surface=part(back,0,.969,0)
  espresso(surface,-1.173)
  for(const dx of [-1.871,-.477])grinder(surface,dx)
  coffeeMenu(g)
  const shelf=part(g,-2.157,2.123,-10.576)
  timber(shelf,elm,0,0,0,1.389,.041,.246)
  for(let i=0;i<6;i++){
    const a=part(shelf,(i-2.5)*.202,0,-.01)
    pin(a,paper,0,.144,0,.087,.248)
    pin(a,bronze,0,.271,0,.09,.016)
    label(a,'TEA',0,.138,.089,.116,.059,i%2?'#788477':'#c69053','#fffaf1','normal','Georgia')
    turned(a,porcelainGlass,0,0,0,[[.05,-.254],[.061,-.17],[.044,-.141],
      [.008,-.103],[.005,-.035],[.041,-.029],[.041,-.021]],10)
  }
  rack(g,.674,1.241,-10.671)
  wine(g)
  const door=part(g,2.304,0,-10.623)
  box(door,navy,0,1.189,0,1.061,2.383,.133)
  box(door,chalk,0,1.151,.066,.971,2.294,.035)
  box(door,ink,0,1.584,.089,.383,.64,.017)
  box(door,0x526369,0,1.584,.101,.332,.602,.015)
  box(door,nickel,.378,.939,.097,.116,.244,.017)
  box(door,steel,.321,.949,.139,.186,.029,.029)
  box(door,nickel,0,.116,.103,.946,.21,.011)
  for(const x of [-1.81,.311,1.99]){
    pin(g,bronze,x,3.225,-9.557,.116,.058)
    pin(g,spot,x,3.19,-9.557,.086,.012)
    light(g,x,3.106,-9.557,.916)
  }
}
export function deliCounter(g,solid){
  servingBar(g,solid)
  backBar(g)
  solid(0,-10.478,6.062,3.141)
  solid(0,-8.687,6.062,.742)
}
