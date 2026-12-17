// Bentwood chairs, high stools and the dark bench seen from the stage.
// Each solid is placed with its seat. The central aisle stays continuous.
import {PI,box,bar,cyl,paint} from './core.js'
import {part,ink,steel,brass,mahogany,elm,fumed,timber,ring} from './pubJoinery.js'
import {candle,tumbler,wineGlass} from './raggedFit.js'
import {padded,wire,pin} from './hattonsMaterials.js'
import {print,type} from './camerasGraphics.js'
import {extinguisher} from './pubFurniture.js'

const ebony=paint(0x2a1b1a,.28,.152),hide=paint(0x42252c,.369,.061)
const leather=paint(0x281f22,.299,.069)
const pianoBlack=mahogany.clone()
pianoBlack.color.setRGB(.464,.466,.529);pianoBlack.roughness=.238
function bentwood({g,solid},x,z,r){
  const q=part(g,x,0,z,r)
  solid(x,z,.439,.455,r)
  for(const s of [-1,1]){
    bar(q,ebony,[s*.181,.003,.162],[s*.128,.424,.131],.017,7)
    wire(q,ebony,[[s*.151,.003,-.191],[s*.139,.193,-.159],[s*.125,.455,-.136],
      [s*.183,.68,-.187],[s*.153,.819,-.207],[s*.088,.864,-.229],[0,.872,-.236]],.017,13)
    wire(q,ebony,[[s*.061,.411,-.174],[s*.048,.619,-.181],[s*.102,.772,-.22],[0,.817,-.224]],.011,9)
  }
  ring(q,ebony,0,.231,0,.191,.01,15)
  pin(q,ebony,0,.427,0,.205,.049)
  cyl(q,leather,0,.461,0,.197,.181,.039,17)
  ring(q,brass,0,.451,0,.178,.002,17)
}
function looseSheet(p,x,z,y,r,inkwork=false){
  const q=part(p,x,y,z,r)
  box(q,0xded5bf,0,.001,0,.209,.003,.285)
  print(q,'lounge set list '+inkwork,0,.0031,0,.208,.284,152,207,(c,w,h)=>{
    c.fillStyle='#eee6d3';c.fillRect(0,0,w,h)
    const ink='#30272a'
    type(c,'the grey lady',w/2,22,18,ink,w-18,'Georgia','italic')
    type(c,inkwork?'S O U N D C H E C K':'M U S I C   L O U N G E',w/2,45,8,ink,w-21)
    const lines=inkwork?['Kit & bass','Guitars','Piano','Keys & monitor','Voices','Full band']:['Welcome','First set','Interval','Second set','Encore','Last orders']
    c.textAlign='left';c.fillStyle=ink;c.font='italic 10px Georgia'
    for(let i=0;i<lines.length;i++){
      c.fillRect(14,60+i*20,w-28,.75)
      c.fillText((i+1)+'.   '+lines[i],17,71+i*20)
    }
  }).rotation.x=-PI/2
}
function carafe(g,x,y,z){
  const q=part(g,x,y,z)
  const bottle=paint(0x222934,.167,.516)
  pin(q,bottle,0,.091,0,.041,.18)
  cyl(q,bottle,0,.198,0,.041,.018,.037,10)
  cyl(q,bottle,0,.253,0,.018,.016,.076,10)
  ring(q,brass,0,.277,0,.018,.003,10)
  pin(q,ink,0,.296,0,.019,.012)
}
function table(room,x,z,w,d,r,id){
  const q=part(room.g,x,0,z,r)
  room.solid(x,z,w,d,r)
  timber(q,pianoBlack,0,.741,0,w,.053,d,0,id)
  timber(q,fumed,0,.692,0,w-.116,.059,d-.127)
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=s*(w/2-.082),v=t*(d/2-.092)
    timber(q,mahogany,u,.336,v,.066,.658,.066)
    box(q,brass,u,.031,v,.069,.062,.069)
  }
  // The right-hand places at the banquette and stage tables are in use.
  const shift=id===0||id===3?-.284:0
  candle(q,.094+shift,.769,-.165)
  carafe(q,-.021+shift,.769,-.174)
  if(id%2)looseSheet(q,-.066+shift,.078,.769,.271)
  else tumbler(q,.163+shift,.769,.104,true)
  wineGlass(q,(id%2?.181:-.193)+shift,.769,.054,id!==1)
}
function bench({g,solid}){
  const p=part(g,-.937,0,-.634)
  const width=3.614
  solid(-.937,-.655,width,.684)
  timber(p,mahogany,0,.198,.009,width,.404,.536)
  timber(p,fumed,0,.066,-.232,width-.016,.127,.121)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.601
    padded(p,hide,x,.433,-.051,.608,.138,.571)
    padded(p,hide,x,.747,.189,.608,.806,.146).rotation.x=.132
  }
  for(const s of [-1,1]){
    const x=(width/2+.033)*s
    timber(p,fumed,x,.382,.046,.073,.742,.638)
    padded(p,leather,x,.742,.036,.103,.052,.636)
  }
}
function square(room,x,z,r=0){
  const a=part(room.g,x,0,z,r)
  room.solid(x,z,.423,.421,r)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const u=.171*s,v=.171*t
      timber(a,fumed,u,.344,v,.057,.688,.057)
      box(a,brass,u,.042,v,.058,.078,.058)
    }
    timber(a,mahogany,0,.204,s*.17,.321,.037,.035)
    timber(a,mahogany,s*.17,.246,0,.034,.039,.318)
    box(a,steel,0,.224,.171*s,.326,.007,.036)
  }
  padded(a,leather,0,.697,0,.414,.135,.413)
}
function rail(room){
  const q=part(room.g,-1.614,0,-3.447)
  room.solid(-1.614,-3.447,2.848,.51)
  timber(q,elm,0,1.073,0,2.848,.062,.486)
  timber(q,mahogany,0,1.023,0,2.72,.074,.438)
  for(const x of [-1.264,1.236]){
    timber(q,fumed,x,.498,0,.093,.994,.394)
    box(q,brass,x,.032,0,.132,.066,.419)
  }
  bar(q,brass,[-1.259,.28,.119],[1.277,.28,.119],.017)
  for(let i=0;i<4;i++)square(room,-2.586+i*.647,-3.029+(i%2)*.042,.081-i*.048)
  carafe(q,-.81,1.105,-.018)
  wineGlass(q,-.681,1.105,.034)
  looseSheet(q,-.49,.069,1.106,-.178,true)
  tumbler(q,.378,1.105,.049,true)
  candle(q,.809,1.105,.079)
}
export function audience(room){
  bench(room)
  for(const [i,x] of [-1.985,-.394].entries()){
    table(room,x,-1.343,1.183,.612,0,i)
    bentwood(room,x-.312,-1.885,.162)
    if(i)bentwood(room,x+.312,-1.809,-.162)
    else bentwood(room,x+.213,-1.964,-.069)
  }
  rail(room)
  table(room,1.001,-5.136,.634,.615,-.018,2)
  bentwood(room,.99,-4.574,2.856)
  bentwood(room,.971,-5.708,.17)
  table(room,-2.326,-9.447,1.113,.647,-.088,3)
  for(const t of [-1,1])bentwood(room,-2.659,-9.463+t*.533,-.076+(t>0?PI:0))
  bentwood(room,-2.148,-10.058,.026)
  bentwood(room,-2.125,-8.801,PI+.036)
  const e=part(room.g,1.459,0,-8.785,-PI/2)
  extinguisher(e,0,.077)
  looseSheet(room.g,-1.561,-10.731,.239,.089,true)
  room.solid(1.281,-8.785,.301,.248)
}
