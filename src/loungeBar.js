// Service counter to the left of the upper room. +z is the audience side
// of the bar, +x runs towards the stage.
import {PI,box,bar,cyl,random,paint} from './core.js'
import {part,ink,brass,cast,mahogany,elm,fumed,timber,ring,light,lamp,turned} from './pubJoinery.js'
import {candle,tumbler,wineGlass,mirror,glass} from './raggedFit.js'
import {padded,oval,pin,filament} from './hattonsMaterials.js'
import {print,type,label} from './camerasGraphics.js'
import {bottle} from './pubFurniture.js'
import {frame} from './raggedArt.js'

const cherry=paint(0x732836,.494),brassware=paint(0xe2ba72,.263,.728)
const zinc=paint(0x848c91,.215,.786)
const counter=elm.clone()
counter.color.setRGB(1.757,2.133,1.731);counter.roughness=.193
function casing(g){
  const span=3.68
  box(g,ink,0,.502,-.236,span,.987,.428)
  for(let i=0;i<31;i++)timber(g,mahogany,(i-15)*.117,.51,-.016,.114,.869,.034,0,i)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.71
    timber(g,fumed,x,.516,.024,.068,.918,.05,0,i)
    timber(g,elm,x,.831,.059,.086,.134,.063)
    box(g,brass,x,.774,.068,.089,.016,.054)
    bar(g,brassware,[x,.105,.072],[x,.156,.164],.016)
    pin(g,brass,x,.156,.162,.023,.041).rotation.z=PI/2
  }
  bar(g,brassware,[-1.827,.157,.164],[1.821,.157,.164],.016)
  timber(g,elm,0,.947,.026,span,.083,.084)
  timber(g,fumed,0,.093,.031,span,.152,.094)
  timber(g,counter,0,1.037,-.19,span+.076,.084,.633)
  timber(g,mahogany,0,1.034,.123,span+.08,.045,.044)
  box(g,brassware,0,1.006,.137,span+.074,.01,.009)
  for(const s of [-1,1]){
    const a=part(g,s*1.785,0,-.86,s*PI/2)
    timber(a,mahogany,0,.511,0,1.169,.949,.067)
    for(let j=0;j<3;j++)timber(a,elm,(j-1)*.47,.514,.033,.081,.904,.039)
    timber(a,fumed,0,.095,.025,1.156,.126,.072)
    timber(a,counter,-s*.116,1.037,-.205,.928,.082,.564)
  }
}
function shelf(q,r){
  box(q,ink,0,.455,-1.291,3.26,.912,.338)
  timber(q,elm,0,.914,-1.238,3.361,.071,.492)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.529
    box(q,i<3?zinc:fumed,x,.478,-1.116,.519,.774,.028)
    box(q,i<3?ink:mahogany,x,.476,-1.094,.437,.697,.012)
    box(q,brassware,x+.15,.488,-1.075,.024,.214,.028)
  }
  timber(q,mahogany,0,1.725,-1.432,3.413,1.732,.078)
  for(const x of [-1.625,-.749,.749,1.625]){
    timber(q,fumed,x,1.692,-1.258,.076,1.523,.316)
    box(q,brassware,x,1.694,-1.096,.037,1.399,.016)
  }
  timber(q,elm,0,2.439,-1.244,3.42,.134,.397)
  timber(q,fumed,0,2.52,-1.236,3.507,.064,.467)
  box(q,brass,0,2.513,-.994,3.428,.011,.017)
  for(const s of [-1,1]){
    const x=1.187*s
    box(q,mirror,x,1.688,-1.384,.797,1.448,.027)
    for(let i=0;i<4;i++){
      const y=.977+i*.344
      timber(q,counter,x,y,-1.213,.806,.039,.306)
      box(q,brassware,x,y-.012,-1.043,.787,.021,.033)
      bar(q,brass,[x-.401,y+.086,-1.062],[x+.401,y+.086,-1.062],.006,6)
      if(i>0){
        box(q,lamp,x,y-.024,-1.169,.68,.005,.033)
        light(q,x,y-.116,-1.024,.19)
      }
      for(let j=0;j<5;j++){
        const X=x+(j-2)*.132+(r()-.5)*.029
        bottle(q,X,y+.02,-1.196+r()*.063,i*7+j+(s>0?3:1),r)
      }
    }
  }
  frame(q,0,1.87,1.349,.942).position.z=-1.323
  print(q,'lounge drinks board',0,1.87,-1.283,1.241,.841,560,381,(c,w,h)=>{
    const chalk='#e2ddc7',gold='#eabb7c'
    c.fillStyle='#262526';c.fillRect(0,0,w,h)
    c.strokeStyle=gold;c.strokeRect(10,10,w-20,h-20)
    type(c,'the grey lady',w/2,49,45,chalk,361,'Georgia','italic')
    type(c,'H O U S E     D R I N K S',w/2,92,12,gold,203,'Arial','bold')
    const list=[['Classics','Dry Martini','Whisky Sour','Negroni','Old Fashioned'],['Long drinks','Dark & Stormy','Kent Garden','Gin & Tonic','Lemon Pressé']]
    for(let i=0;i<2;i++)for(let j=0;j<5;j++)type(c,list[i][j],147+266*i,j?156+j*38:137,j?22:31,j?chalk:gold,232,'Georgia',j?'normal':'italic')
    type(c,'W I N E S     B Y     T H E     G L A S S',w/2,343,13,chalk,379,'Arial','bold')
  })
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(.277+i*.105)
      wineGlass(q,x,.95,-1.236,false,true)
    }
  }
  box(q,lamp,0,2.363,-1.169,1.171,.017,.044)
  light(q,0,2.241,-1.075,.563)
}
function taps(q){
  const p=part(q,.361,1.081,-.182)
  box(p,cast,0,.006,-.02,.806,.013,.296)
  for(let i=0;i<24;i++)box(p,zinc,(i-11.5)*.03,.015,-.074,.016,.009,.143)
  for(const s of [-1,1]){
    const x=s*.244
    turned(p,brassware,x,.019,.041,[[.069,0],[.065,.026],[.041,.049],
      [.027,.062],[.027,.326],[.037,.336],[.037,.363]],12)
    ring(p,zinc,x,.325,.041,.032,.004,12)
    oval(p,brassware,x,.375,.041,.051)
  }
  bar(p,brassware,[-.324,.376,.041],[.324,.376,.041],.043,13)
  for(let i=0;i<3;i++){
    const x=(i-1)*.178
    bar(p,zinc,[x,.369,.041],[x,.362,-.087],.021)
    bar(p,zinc,[x,.376,-.074],[x,.296,-.129],.014)
    bar(p,brass,[x,.375,-.012],[x,.488,-.048],.014)
    oval(p,ink,x,.544,-.056,.026,.073,.026)
    pin(p,brass,x,.39,.095,.074,.043,true)
    pin(p,[cherry,ink,zinc][i],x,.39,.121,.063,.011,true)
    label(p,['KENT','PALE','LAGER'][i],x,.388,.128,.111,.044,
      ['#732836','#16191b','#848c91'][i],'#fff5d9','bold','Georgia',51)
  }
}
function terminal(g){
  const p=part(g,-1.02,1.084,-.199,.313)
  box(p,ink,0,.017,0,.268,.027,.212)
  bar(p,zinc,[0,.02,.011],[0,.166,-.038],.033)
  const t=part(p,0,.184,0)
  t.rotation.x=-.291
  padded(t,ink,0,0,0,.334,.214,.041)
  label(t,'the grey lady',0,0,.023,.282,.158,'#241e22','#d8b688','italic','Georgia')
  const card=part(g,-.784,1.126,-.018,.268)
  card.rotation.x=-1.287
  padded(card,ink,0,0,0,.097,.191,.044)
  box(card,glass,0,.031,.022,.079,.079,.009)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    box(card,i===2&&j===3?0x56a565:zinc,(i-1)*.022,-.025-j*.018,.024,.018,.012,.006)
  }
}
export function loungeBar(room){
  const q=part(room.g,-1.727,0,-6.421,PI/2),r=random(122)
  room.solid(-2.32,-6.421,1.661,3.81)
  casing(q)
  shelf(q,r)
  taps(q)
  terminal(q)
  // Stacked saucers, ice bucket, strainer and a partly used citrus tray.
  const well=part(q,1.464,1.081,-.208,-.196)
  turned(well,zinc,0,0,0,[[.056,0],[.067,.014],[.084,.142],[.081,.145],[.068,.053]],13)
  ring(well,brass,0,.145,0,.083,.003,14)
  for(let j=0;j<8;j++)padded(well,glass,.043*Math.cos(j*2),.131+(j%3)*.009,.043*Math.sin(j*2),.032,.03,.032)
  bar(well,brass,[-.038,.093,0],[.038,.217,.012],.005)
  for(let j=0;j<5;j++)pin(well,0xe0c297,-.204,.005+j*.006,.028,.051,.004)
  pin(well,ink,-.204,.033,.028,.043,.003)
  const tray=part(q,-.359,1.079,-.221,.081)
  box(tray,ink,0,.023,0,.181,.044,.111)
  for(let j=0;j<3;j++)oval(tray,j===2?0x789739:0xe4aa3e,(j-1)*.054,.048,.004,.029,.03,.039,true)
  for(const [i,x] of [-1.441,-.614,.938,1.647].entries()){
    const z=i%2?-.18:-.068
    if(!i)candle(q,x,1.08,z,true)
    else if(i===1)bottle(q,x,1.083,z,7,r)
    else tumbler(q,x,1.079,z,true)
  }
  for(const x of [-1.154,.052,1.223]){
    const a=part(q,x,x===.052?2.151:1.981,-.356)
    const drop=2.695-a.position.y
    bar(a,ink,[0,.003,0],[0,drop,0],.006)
    cyl(a,brassware,0,drop-.019,0,.056,.071,.047,10)
    turned(a,brassware,0,0,0,[[.151,0],[.146,.036],[.118,.116],[.077,.153],[.031,.167],[.031,.226]],14)
    ring(a,ink,0,.004,0,.154,.005,18)
    oval(a,filament,0,.017,0,.054,.061,.055)
    light(a,0,-.113,0,.786)
  }
}
