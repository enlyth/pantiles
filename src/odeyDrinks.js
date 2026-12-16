// A two-group espresso machine and grinder behind the till, draught
// taps and a row of syrup pumps on the window ledge.
import {PI,box,cyl,bar} from './core.js'
import {part,turned,ring,ink,brass,steel} from './pubJoinery.js'
import {pin,wire,padded,filament} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {black,nickel,bone,glass,shelfGlass} from './odeyFit.js'
import {roundel} from './odeyPrint.js'

function demitasse(q,x,y,z,r=0){
  const p=part(q,x,y,z,r)
  turned(p,bone,0,0,0,[[.046,0],[.045,.022],[.036,.052],[.025,.059],[.023,.065],[.002,.065]],10)
  ring(p,bone,.049,.032,0,.015,.0035,8).rotation.x=PI/2
}
function pressureGauge(q){
  pin(q,ink,0,.359,.285,.043,.017,true)
  pin(q,steel,0,.359,.296,.038,.007,true)
  print(q,'Odey gauge',0,.359,.301,.067,.067,90,90,(c,w,h)=>{
    c.fillStyle='#f1ecd4'
    c.beginPath();c.arc(45,45,45,0,2*PI);c.fill()
    for(let i=0;i<=24;i++){
      c.save();c.translate(45,45);c.rotate(-2.35+i*.196)
      c.fillStyle=i>19?'#be3924':'#231f17';c.fillRect(-1,-43,2,i%3===0?9:5);c.restore()
    }
    type(c,'BAR',45,61,11,'#24221a',37,'Arial','bold')
    c.beginPath();c.moveTo(41,43);c.lineTo(71,23);c.lineTo(49,47);c.closePath()
    c.fillStyle='#b93624';c.fill()
  })
}
function groupHead(q,s){
  const x=s*.141
  pin(q,black,x,.281,.186,.068,.055)
  pin(q,steel,x,.251,.186,.063,.021)
  pin(q,nickel,x,.235,.186,.044,.022)
  bar(q,steel,[x-.012,.226,.186],[x+.012,.226,.186],.009,7)
  for(const t of [-1,1])pin(q,steel,x+t*.012,.218,.186,.006,.017)
  bar(q,steel,[x,.251,.21],[x+.011*s,.241,.291],.011,9)
  bar(q,black,[x+.011*s,.241,.286],[x+.042*s,.224,.408],.018,9)
  for(let j=-1;j<=1;j++){
    const u=x+.037*j
    pin(q,0xcb5734,u,.373,.285,.015,.014,true)
    pin(q,filament,u,.373,.293,.013,.003,true)
    pin(q,ink,u,.373,.293,.012,.006,true)
    pin(q,steel,u,.373,.297,.007,.004,true)
    pin(q,black,u,.336,.286,.003,.012,true)
  }
  const b=s*.329
  pin(q,steel,b,.369,.292,.032,.035,true)
  pin(q,ink,b,.369,.323,.028,.055,true)
  pin(q,nickel,b,.369,.353,.011,.004,true)
  wire(q,steel,[[b,.314,.198],[b,.264,.205],[b+s*.051,.231,.318],[b+s*.052,.153,.356]],.0063,8)
  pin(q,ink,b+s*.052,.153,.356,.009,.032)
}
function pitcher(q,x,y,z){
  turned(q,nickel,x,y,z,[[.001,0],[.047,.003],[.049,.01],[.047,.077],[.039,.117],[.038,.116]],12)
  wire(q,steel,[[x-.044,y+.1,z],[x-.072,y+.096,z],[x-.072,y+.052,z],[x-.044,y+.03,z]],.006,6)
}
function machine(g){
  const q=part(g,.465,.928,-2.136)
  for(const s of [-1,1]){
    for(const t of [-1,1])pin(q,ink,s*.294,.024,t*.183,.027,.048)
    box(q,black,s*.359,.221,-.086,.041,.343,.358)
    box(q,nickel,s*.363,.285,.039,.039,.227,.238)
    groupHead(q,s)
  }
  box(q,ink,0,.07,0,.752,.092,.545)
  box(q,nickel,0,.119,.083,.759,.017,.414)
  box(q,nickel,0,.202,.007,.696,.241,.092)
  box(q,glass,0,.213,.056,.645,.153,.013)
  for(let i=0;i<9;i++)box(q,ink,0,.13,.086+i*.021,.707,.005,.009)
  label(q,'LA MARZOCCO',0,.079,.275,.195,.032,'#982f2d','#fff6e7','bold italic')
  padded(q,nickel,0,.354,.021,.786,.123,.519)
  box(q,black,0,.417,.01,.757,.014,.478)
  pressureGauge(q)
  for(const s of [-1,1]){
    bar(q,steel,[s*.374,.418,-.216],[s*.374,.498,-.216],.004)
    bar(q,steel,[s*.374,.498,-.216],[s*.374,.498,.195],.005)
    bar(q,steel,[s*.374,.498,.195],[s*.374,.418,.195],.004)
  }
  for(let k=0;k<2;k++)for(let i=0;i<6;i++){
    const x=(i-2.5)*.121
    demitasse(q,x,.424,.168-.151*k,i*1.758)
    if(!k&&i!==4)demitasse(q,x+.009,.488,.16,-.335+i*.295)
  }
  pitcher(q,-.462,0,.207);pitcher(q,-.584,0,.152)
}
function grinder(g){
  const q=part(g,1.093,.928,-2.147)
  box(q,black,0,.018,0,.224,.036,.399)
  box(q,nickel,0,.04,.114,.191,.011,.147)
  padded(q,ink,0,.212,-.044,.198,.399,.222)
  padded(q,black,0,.312,.082,.208,.191,.139)
  label(q,' 18.0 ',0,.34,.155,.091,.037,'#1e2023','#b6e2ed','bold','Courier')
  for(const s of [-1,1])pin(q,nickel,s*.065,.334,.155,.011,.019,true)
  pin(q,nickel,0,.209,.108,.028,.047)
  pin(q,black,0,.178,.108,.023,.027)
  for(const s of [-1,1])bar(q,steel,[s*.038,.097,.036],[s*.044,.097,.166],.006,6)
  pin(q,steel,0,.414,0,.09,.045)
  turned(q,shelfGlass,0,.432,0,[[.061,.001],[.106,.177],[.106,.283]],14)
  cyl(q,0x3a241c,0,.532,0,.056,.102,.194,14)
  pin(q,black,0,.721,0,.111,.025)
}
function taps(q){
  // Here +z points towards the pavement.
  box(q,nickel,0,.012,0,.623,.023,.202)
  for(let i=-2;i<=2;i++)box(q,ink,0,.024,i*.033,.566,.003,.016)
  pin(q,steel,0,.191,-.077,.039,.364)
  pin(q,ink,0,.044,-.077,.055,.039)
  bar(q,steel,[-.244,.357,-.077],[.244,.357,-.077],.038,12)
  for(const [i,name] of ['PILSNER','PALE ALE','CIDER'].entries()){
    const x=(i-1)*.176
    pin(q,nickel,x,.353,-.088,.035,.148,true)
    pin(q,ink,x,.353,-.003,.061,.022,true)
    pin(q,brass,x,.353,.012,.057,.011,true)
    pin(q,[0x23855d,0xc44035,0xe0c654][i],x,.353,.02,.052,.009,true)
    label(q,name,x,.353,.026,.086,.022,'#f8ebc1','#18372e')
    bar(q,nickel,[x,.365,-.14],[x,.478,-.108],.009)
    bar(q,black,[x,.46,-.113],[x,.568,-.093],.017)
    wire(q,nickel,[[x,.348,-.151],[x,.332,-.183],[x,.292,-.196]],.009,5)
  }
}
function ledge(q){
  const rail=part(q,1.617,1.116,-1.147,PI/2)
  taps(rail)
  for(let i=0;i<3;i++){
    const x=-.789+i*.137
    for(let j=0;j<15-i*4;j++)pin(rail,bone,x,.014+j*.018,.019,.066,.016)
  }
  for(let k=0;k<3;k++){
    const x=.392+.127*k
    for(let i=0;i<=k;i++)demitasse(rail,x,.064*i,.022,1.151+i*.339)
  }
  for(let i=0;i<6;i++){
    const x=.791+i*.094
    const liquor=[0xc9a86b,0x71513d,0xc88b4e,0x94492d,0xc4a55a,0x633826][i]
    turned(rail,liquor,x,0,.021,[[.039,0],[.039,.19],[.032,.211],[.014,.238],[.014,.282]],9)
    pin(rail,bone,x,.116,.021,.041,.123)
    const labelText=['VANILLE','NOISETTE','CARAMEL','CHOCOLAT','AMARETTO','GINGER'][i]
    label(rail,labelText,x,.111,.064,.056,.022,'#fff0db','#743322','bold','Georgia')
    pin(rail,bone,x,.285,.021,.018,.033)
    pin(rail,bone,x,.312,.021,.006,.031)
    box(rail,bone,x+.019,.327,.021,.058,.011,.018)
  }
  for(let i=0;i<3;i++){
    const x=.287+i*.077
    turned(rail,nickel,x,0,.152,[[.022,0],[.031,.111],[.029,.112],[.021,.022]],9)
  }
  for(let k=0;k<2;k++){
    cyl(rail,bone,-.434,.057+.091*k,.017,.041,.052,.114,12)
    ring(rail,bone,-.434,.116+.091*k,.017,.052,.002,12)
  }
  roundel(rail,-.434,.061,.066,.048)
}
export function drinks(q){
  machine(q)
  grinder(q)
  ledge(q)
}
