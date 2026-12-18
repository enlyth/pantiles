// 70–72 The Pantiles. Street elevations in lounge metres, heights above
// the survey datum. See data/architecture/lounge.md for the two sightlines.
import * as T from 'three'
import {box,bar,cyl,paint,PI,sin} from './core.js'
import {masonry,render,roofTile,pitched,stack,wallFrame,elevation,pipe} from './masonry.js'
import {ink,part,timber,fumed,brass,steel} from './pubJoinery.js'
import {shopRoom} from './shopRooms.js'
import {windowGlass,doorHandle} from './raggedFit.js'
import {wire} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {bill,logo} from './loungeArt.js'
import {loungeLevel as top,threshold} from './loungeFloor.js'
import {festoon} from './arcade.js'

const tileRed=roofTile.clone()
tileRed.color.setRGB(2.14,.821,.481)
const black=paint(0x242425,.385),white=paint(0xf9f4e7,.52)
const lamp=new T.MeshStandardMaterial({color:0xded8c2,emissive:0x755738,roughness:.34})
lamp.userData.light='lantern'

// The same small piano-key mark appears on both fascias, on the projecting
// blade and inside the first-floor windows.
function mark(g,x,y,z,size){
  print(g,'Grey Lady window mark',x,y,z,size,size,256,256,(c,w,h)=>{
    c.fillStyle='#faf9f3';c.fillRect(0,0,w,h)
    c.fillStyle='#27272a';c.fillRect(0,33,116,191)
    c.fillStyle='#faf9f3'
    for(let j=0;j<5;j++)c.fillRect(18+j*21,204,4,20)
    c.fillStyle='#27272a'
    c.beginPath();c.moveTo(116,108);c.quadraticCurveTo(169,47,253,67)
    c.quadraticCurveTo(167,87,159,137);c.lineTo(116,181);c.fill()
    type(c,'t h e   g r e y   l a d y',128,19,22,'#85858b',224)
    type(c,'m u s i c    l o u n g e',128,241,16,'#242427',229)
  })
}
function bracket(g){
  const p=part(g,-1.376,6.118,3.477)
  box(p,black,0,.099,.044,.111,.81,.097)
  bar(p,black,[0,.182,.056],[0,.182,1.263],.028)
  for(const s of [0,.294,.588]){
    wire(p,black,[[0,.193,.126+s],[0,.318,.229+s],[0,.382,.353+s],
      [0,.308,.408+s],[0,.269,.335+s],[0,.295,.312+s]],.017)
  }
  wire(p,black,[[0,.185,.946],[0,.23,1.24],[0,.84,1.45],[0,.815,1.713],[0,.545,1.76]],.025,22)
  for(const d of [.449,1.127])bar(p,black,[0,.17,d],[0,-.106,d],.011)
  box(p,white,0,-.514,.788,.069,.872,.869)
  for(const s of [-1,1])mark(part(p,s*.036,-.514,.788,s*PI/2),0,0,0,.844)
  const lantern=part(p,0,.237,1.76)
  cyl(lantern,lamp,0,0,0,.214,.214,.501,6)
  for(const y of [-.261,-.205,.248])cyl(lantern,black,0,y,0,.234,.234,.032,6)
  cyl(lantern,black,0,.304,0,.249,.048,.092,6)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    box(lantern,black,.216*sin(a),0,.216*Math.cos(a),.027,.525,.024,a)
  }
}
function fascia(a,west){
  const w=a.len
  box(a,white,w/2,5.786,.073,w,.398,.177)
  box(a,black,w/2,5.989,.163,w,.042,.121)
  box(a,black,w/2,5.57,.081,w,.049,.204)
  const fg='#211f20'
  if(west){
    label(a,'La Casa Vecchia',w*.5,5.82,.175,3.21,.309,null,fg,'italic','Georgia')
    label(a,'m e d i t e r r a n e a n   r e s t a u r a n t',w*.5,5.658,.175,2.06,.104,null,fg,'italic','Georgia')
  }else label(a,'Restaurant and Bar',w*.517,5.766,.175,3.24,.331,null,fg,'normal','Arial')
  for(const [y,line] of [[5.835,'01892'],[5.689,'544 700']])label(a,line,.76,y,.175,.712,.16,null,fg,'normal')
  mark(a,w-.759,5.79,.175,.364)
  label(a,west?'72':'70',w-.144,5.686,.175,.179,.134,null,fg,'normal')
  festoon(a,0,w,6.021,.243,13,.063)
}
function upperBay(q){
  // No. 72 is set back behind No. 70. Only the eastern bay overhangs
  // the arcade. Its exposed west cheek returns to the tile skirt.
  const west=wallFrame(q,-7,1.3,-1.5,1.3),east=wallFrame(q,-1.5,3.45,4.501,3.45)
  const cheek=wallFrame(q,-1.5,1.3,-1.5,3.45)
  const end=wallFrame(q,-8.96,1.3,-7,1.3)
  const pane=(a,windows,h,m=tileRed)=>{
    elevation(a,m,5.965,h,windows.map(([x,y,w,b,n])=>[x,y,w,b,'carpet','',n, n===1?2:4]),{scale:3.62,jamb:black})
    for(const [x,y,w,b] of windows){
      for(const s of [-1,1]){
        box(a,black,x+s*w*.5,y+b*.5,.013,.076,b+.089,.082)
        box(a,black,x,y+b*.5+s*b*.5,.009,w+.124,.065,.079)
      }
      box(a,black,x,y-.059,.056,w+.177,.072,.23)
    }
    bar(a,black,[-.027,h,.086],[a.len+.027,h,.086],.069)
  }
  pane(end,[[1.04,6.26,.908,1.712,1]],8.056,render)
  masonry(end,render,.98,7.06,-.897,1.96,2.211,1.275)
  masonry(end,render,.98,8.037,-.642,1.96,.115,1.321)
  pane(west,[[2.318,6.476,1.187,1.821,1],[2.589,9.026,1.252,1.499,4]],10.778)
  pane(east,[[3.032,6.567,1.703,2.153,4],[3.049,9.374,1.34,1.713,4]],11.278)
  for(const [x,y,w] of [[2.318,7.876,.389],[2.318,6.951,.19]])mark(west,x,y,-.051,w)
  mark(east,2.819,7.883,-.051,.193)
  for(const y of [6.694,6.924])bar(east,black,[2.119,y,.078],[3.946,y,.078],.017)
  pane(cheek,[],11.278)
  pipe(east,.273,5.956,11.25,.136)
  pipe(cheek,.183,2.13,10.765,.089)
  // Avoid filling the first-floor audience area or the rising stair.
  masonry(q,render,-5.247,8.365,-6.054,3.51,4.831,13.912)
  masonry(q,tileRed,-6.992,9.458,-.668,.046,2.609,3.936,3.62)
  masonry(q,render,-7.777,5.05,-6.613,1.565,5.848,12.949)
  masonry(q,tileRed,-7.761,9.413,-7.893,1.586,2.679,10.342,3.62)
  masonry(q,roofTile,-7.903,10.746,-7.897,1.988,.12,10.47)
  masonry(q,render,-5.242,3.757,-9.24,3.512,4.435,7.566)
  masonry(q,render,-2.503,8.371,.492,2.036,4.817,.99)
  masonry(q,render,1.506,8.613,1.579,5.992,5.322,3.039)
  masonry(q,render,-2.5,9.856,-6.496,2.005,1.848,13.021)
  masonry(q,render,1.502,10.073,-6.506,6,2.398,13.019)
  masonry(q,render,4.012,5.709,-6.5,.98,7.241,13)
  masonry(q,render,-.963,3.784,-9.284,5.074,4.322,7.461)
  masonry(q,render,-2.49,3.811,-5.397,2.01,4.042,.266)
  pitched(q,-7,1.348,-1.5,1.348,10.833,14.348,2.097,tileRed)
  pitched(q,-1.5,3.475,4.501,3.475,11.326,16.475,2.117)
  stack(q,-1.583,11.037,1.203,.607,1.404,1)
  for(const [x,w] of [[.807,1.614],[4.26,2.48]]){
    masonry(west,tileRed,x,6.269,.184,w,.094,.835,3.62).rotation.x=.893
  }
  masonry(west,tileRed,2.317,6.158,.269,1.407,.096,.617,3.62).rotation.x=.777
  box(east,white,3,5.775,-1.689,6.002,.408,3.617)
  fascia(west,true)
  fascia(east,false)
  bracket(q)
}
function diningWindow(e,x,w,number){
  const pane=part(e,x,1.929,.014)
  windowGlass(pane,0,0,0,w,2.193)
  for(const s of [-1,1]){
    box(pane,black,0,s*1.096,.042,w+.127,.113,.188)
    box(pane,black,w*.5*s,0,.053,.098,2.201,.174)
    box(pane,ink,0,s*1.023,.053,w,.029,.099)
  }
  timber(pane,fumed,0,-1.183,.082,w+.172,.084,.312)
  masonry(e,render,x,.301,-.109,w+.102,1.056,.281)
  box(e,black,x,.018,.054,w+.088,.247,.082)
  // Rails for the menu at 72 and two columns of gig posters at 70.
  if(number===72){
    const u=-w*.266
    for(const s of [-1,1])bar(pane,steel,[u+s*.198,-1,-.049],[u+s*.198,1,-.049],.004,5)
    print(pane,'La Casa menu',u,-.119,-.04,.367,1.451,191,758,(c,W,H)=>{
      for(let i=0;i<3;i++){
        const y=252*i
        c.fillStyle='#f6f1e3';c.fillRect(0,y,W,241)
        type(c,'La Casa Vecchia',W/2,y+27,21,'#312422',161,'Georgia','italic')
        for(let j=0;j<14;j++)for(const t of [0,1])c.fillRect(14+t*89,y+55+j*12,51+(j*13)%27,2)
      }
    })
  }else{
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
      bill(pane,w/2-.576+i*.269,.534-j*.384,-.039,.249,(i+j*2)%6,true)
    }
  }
}
// Cast street name on the white return. Draw the eleven blackletter glyphs
// at the proportions of the enamel panel, independent of installed fonts.
function streetPlate(e){
  const q=part(e,-7.91,3.189,.062)
  const iron=paint(0x1d2120,.43,.28)
  box(q,iron,0,0,0,1.662,.321,.066)
  for(const s of [-1,1]){
    box(q,iron,0,s*.132,.032,1.62,.061,.034)
    box(q,iron,s*.796,0,.033,.071,.292,.034)
    const tip=box(q,iron,s*.815,0,0,.163,.163,.057)
    tip.rotation.z=PI/4
    for(const d of [-1,1]){
      cyl(q,iron,s*.794,d*.13,.011,.047,.047,.079,12).rotation.x=PI/2
      cyl(q,steel,s*.794,d*.13,.052,.012,.012,.008,8).rotation.x=PI/2
    }
  }
  print(q,'The Pantiles street plate',0,0,.035,1.525,.208,1374,186,(c,w,h)=>{
    c.fillStyle='#eeeadd';c.fillRect(0,0,w,h)
    c.scale(3,3);c.translate(54,11)
    const letters=[
      [0,'M1 8Q4 0 15 2Q25 5 32 1Q29 9 24 8V36Q30 34 34 27Q31 42 16 41C-4 40 -5 15 15 9L16 10Q0 20 11 34L14 32V14L20 9V29L12 35Q16 39 22 37V8Q8 4 1 8'],
      [42,'M1 4L11 0V19L19 13L26 18V34Q26 43 16 47Q20 43 20 36V21L16 18L11 21V36L7 41L2 37L4 35V7Z'],
      [77,'M3 20L15 13L23 22L9 30V34L15 37L23 33L14 41L3 36ZM9 18V28L17 23L11 16Z'],
      [128,'M1 6L8 1L15 5V1H17V6L25 1L34 6V27L25 33L17 30V46H15V30L12 29V39L5 44L6 29L1 31L0 29L6 26V17L1 19V16L6 13V7ZM12 6V25L15 24V7ZM17 8V24L27 28V9L22 6Z'],
      [171,'M3 17L13 13L23 17V34L27 37L22 41L17 36L9 41L2 36V29L13 23L17 25V20L8 17L12 23ZM8 28V34L12 37L17 34V27L12 25Z'],
      [207,'M0 17L6 13L11 18L19 13L26 18V34L29 37L23 41L19 37V21L16 18L11 20V36L6 41L2 37L4 35V20Z'],
      [244,'M5 14V9L12 4V14H20L18 17H12V34L16 37L21 34L13 41L5 36V17H1V14Z'],
      [272,'M3 6L8 1L13 6L8 11ZM0 17L7 13L11 17V34L15 37L10 41L4 37V20Z'],
      [295,'M1 4L11 0V34L15 37L10 41L4 37V7Z']
    ]
    letters.push([316,letters[2][1]],[346,'M3 19L14 13Q20 16 25 13L17 23L24 27V35L13 41Q7 38 1 41L10 30L3 26ZM9 17V24L13 26L20 18L14 19ZM13 28L6 36L17 37V31Z'])
    c.scale(.945,.965)
    for(const [x,path] of letters){
      c.save();c.translate(x,0)
      const letter=new Path2D(path)
      c.fillStyle='#39372d';c.fill(letter,'evenodd')
      c.lineWidth=.66;c.strokeStyle='#514f40';c.stroke(letter)
      c.restore()
    }
  })
}
// Both dining rooms share a floor and an opening through the party wall.
// Convert its position to the local depth of each offset shop window.
const passageZ=-2.83,passageWidth=1.22,passageHeight=2.31
function diningRoom(q,number,x,z,width,depth,ceiling,openings){
  const r=part(q,x,threshold,z)
  shopRoom(r,{name:'La Casa Vecchia',number,seed:number,width,height:ceiling-threshold,
    depth,openings,passage:{side:number===72?1:-1,z:passageZ-z,width:passageWidth,height:passageHeight}})
}
function diningPassage(q){
  const p=part(q,-1.507,threshold,passageZ)
  const w=passageWidth,h=passageHeight
  // The threshold and head bridge the reveal between the two plaster faces.
  timber(p,fumed,0,-.026,0,.175,.059,w)
  timber(p,fumed,0,h,0,.17,.133,w+.155)
  for(const s of [-1,1]){
    timber(p,fumed,0,h/2,s*w/2,.162,h,.115)
    box(p,white,0,h/2,s*(w/2+.058),.104,h,.034)
    box(p,brass,0,.006,s*(w/2-.071),.172,.006,.013)
  }
}
function restaurantDoor(e){
  // A glazed leaf with a separate fanlight. Keep the blind behind the
  // glass and leave the entrance aisle clear for an inward swing.
  const d=part(e,-6.267,threshold-e.position.y,0)
  box(d,black,0,-.167,.128,1.142,.183,.477)
  timber(d,fumed,0,-.044,.025,1.081,.088,.323)
  box(d,brass,0,.003,.167,.954,.006,.032)
  for(const s of [-1,1]){
    box(d,black,.497*s,1.403,-.037,.099,2.838,.208)
    box(d,black,.505*s,1.402,.075,.114,2.811,.037)
  }
  for(const y of [2.269,2.77])box(d,black,0,y,-.031,.991,.115,.192)
  windowGlass(d,0,2.522,-.024,.912,.409)
  label(d,'La Casa Vecchia',0,2.502,.013,.822,.123,null,'#f3e4c5','italic','Georgia')
  const leaf=part(d,0,0,-.007)
  box(leaf,black,0,.477,0,.894,.936,.077)
  for(const s of [-1,1]){
    box(leaf,black,.408*s,1.562,0,.079,1.3,.076)
    for(const face of [-1,1]){
      box(leaf,fumed,.193*s,.449,face*.044,.34,.624,.034)
      box(leaf,ink,.193*s,.449,face*.062,.284,.564,.022)
    }
    doorHandle(part(leaf,0,0,0,s>0?0:PI),s*.377,.878,.039)
  }
  box(leaf,black,0,2.16,0,.806,.097,.08)
  windowGlass(leaf,0,1.527,.01,.757,1.183)
  for(let j=0;j<23;j++)box(leaf,0x594d42,0,.986+j*.05,-.057,.752,.013,.052).rotation.x=.51
  for(const y of [.217,1.059,1.956])cyl(leaf,brass,-.446,y,-.059,.015,.015,.134,8)
  box(d,ink,0,.009,-.624,.891,.015,.79)
}
function restaurant(q,solid){
  const e=part(q,0,2.074,1.3)
  diningRoom(q,72,-4.251,1.193,5.46,6.4,5.454,[[-1.29,2.36]])
  diningRoom(q,70,.016,-.116,3.017,4.78,5.534,[[-1.4,1.4]])
  diningPassage(q)
  masonry(e,render,-7.882,1.721,-.66,2.161,4.341,1.36)
  const blade=part(e,-8.982,3.672,-.347,-PI/2)
  bar(blade,black,[0,.472,0],[0,.472,1.033],.017)
  box(blade,white,0,.016,.594,.056,.869,.87)
  for(const s of [-1,1]){
    const face=part(blade,.029*s,.016,.594,PI*s/2)
    mark(face,0,.086,.009,.633)
    label(face,'the grey lady',0,-.311,.009,.731,.166,null,'#262426','italic','Georgia')
  }
  masonry(e,render,-4.241,3.291,-.128,5.485,.548,.321)
  for(const [x,w] of [[-5.654,.237],[-1.697,.396]]){
    masonry(e,render,x,1.638,-.109,w,3.81,.281)
  }
  diningWindow(e,-3.723,3.63,72)
  // White return, street plate and black panelled door with venetian blind.
  streetPlate(e)
  for(let i=0;i<9;i++)box(e,0xbab8b1,-7.902,.312+i*.312,.049,2.083,.012,.01)
  restaurantDoor(e)
  solid(-5.23,1.342,7.46,.29)
  solid(-6.231,1.51,1.226,.238)
  solid(-6.219,-6.42,5.521,13.073)
  solid(-6.224,.647,5.537,1.307)
  solid(-8.874,.653,.205,1.314)
  // Short return into the recessed doorway beside the music bills.
  masonry(q,render,-1.428,3.859,.617,.167,3.81,1.381)
  solid(-1.481,.655,.287,1.322)
}
function entrance(q,solid){
  const e=part(q,0,threshold,0)
  diningWindow(e,.075,2.841,70)
  masonry(e,render,1.503,3.244,-.119,5.992,.485,.329)
  for(const [x,w] of [[1.667,.337],[3.862,1.284]]){
    masonry(e,render,x,1.541,-.109,w,3.782,.273)
    box(e,ink,x,.074,.052,w+.019,.204,.081)
  }
  for(const x of [1.873,3.248])box(e,black,x,1.516,.002,.103,3.027,.269)
  box(e,black,2.563,2.878,.014,1.346,.589,.202)
  logo(e,2.563,2.877,.118,1.324,.423)
  // The door stands open against the inside of the east jamb.
  const leaf=part(e,3.267,0,-.645,-PI/2)
  box(leaf,black,0,.399,0,1.279,.798,.081)
  for(const x of [-.602,-.201,.201,.602])box(leaf,black,x,1.688,0,.071,1.817,.079)
  for(const y of [.818,1.39,1.963,2.54])box(leaf,black,0,y,0,1.28,.058,.079)
  windowGlass(leaf,0,1.69,0,1.212,1.706)
  box(leaf,brass,0,.678,.053,.354,.086,.027)
  doorHandle(leaf,-.546,1.048,.059)
  label(e,'70',3.516,1.618,.044,.188,.166,'#18191a','#eee4bd','bold','Georgia')
  solid(.193,.053,3.459,.347)
  solid(3.855,.053,1.301,.347)
  solid(3.999,-6.501,1.009,13)
  for(const x of [-1.356,4.354]){
    box(q,white,x,3.829,3.342,.308,3.576,.343)
    box(q,black,x,2.266,3.342,.336,.34,.369)
    solid(x,3.342,.342,.378)
  }
}
export function frontage({g,solid}){
  const q=part(g,0,-top,0)
  upperBay(q)
  restaurant(q,solid)
  entrance(q,solid)
}
