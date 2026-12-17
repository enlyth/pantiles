// Linden Park Road, looking across Sussex Mews. The return elevations and
// signs are based on the April 2026 views from the junction.
import * as T from 'three'
import {bar,box,cyl,group,mesh,paint,place,PI,lerp,textureFile} from './core.js'
import {disc,ground,hit} from './ground.js'
import {masonry,stack,elevation,wallFrame,roofTile,wallTile,brick,ivory,iron,lead,pipe,slabRoof,caption,artwork} from './masonry.js'

function yardGate(g){
  // The pedestrian leaf at 11/12 meets a pair of boarded vehicle gates.
  const q=wallFrame(g,-72.35,35.7,-69.3,39.1,true)
  const base=ground(-71,37.4)
  for(const x of [0,1.31,q.len]){
    masonry(q,brick,x,base+.57,0,.338,1.35,.388)
    box(q,lead,x,base+1.262,0,.366,.07,.411)
  }
  for(const [a,b] of [[.17,1.14],[1.48,2.945],[2.99,q.len-.17]]){
    const n=Math.round((b-a)/.14)
    box(q,0x191c19,(a+b)/2,base+.537,-.035,b-a,1.235,.071)
    for(let i=0;i<n;i++){
      const x=lerp(a,b,(i+.5)/n)
      box(q,[0x302d28,0x312c27,0x3e3931,0x242625][i%4],x,base+.54,.012,(b-a)/n-.008,1.227,.037)
    }
    box(q,0x594f44,(a+b)/2,base+1.168,0,b-a,.056,.09)
  }
  caption(q,['11','12'],.669,base+.96,.04,.187,.224,'#26241f','#f4e7ce',{style:'bold',border:false})
}
export function terraceBacks(g){
  yardGate(g)
  const end=wallFrame(g,-69.27,17.71,-70.65,29.07,true)
  const rear=wallFrame(g,-70.65,29.07,-47.443,34.295,true)
  elevation(end,wallTile,-1.35,9.75,[
    [2.72,.49,1.17,1.965],[2.77,4.05,.966,1.49],[8.68,4.04,1.12,1.82],
    [8.68,7.82,.958,1.412]
  ])
  box(end,lead,end.len/2,9.727,.08,end.len+.087,.132,.281)
  masonry(end,wallTile,.123,4.15,-.179,.24,11.2,.39)
  elevation(rear,wallTile,-1.325,9.73,[
    [2.857,.236,1.397,2.096,'blind'],[2.857,4.248,1.261,1.957,'blind'],
    [4.281,4.421,.55,1.309],[2.857,7.948,1.156,1.184,'blind'],
    [4.727,7.972,.521,1.001],[6.316,7.921,1.19,1.356],
    [8.945,.337,1.139,1.815],[9.201,4.128,1.14,1.687],
    [8.383,8.016,1.059,.811],[9.478,7.954,.737,1.057],
    [12.044,4.123,1.203,1.813],[12.044,7.645,1.07,1.297],
    [14.948,7.381,1.281,1.763],[16.664,.093,1.241,1.749],[16.664,4.215,1.223,1.744],
    [18.877,7.561,1.129,1.372],[20.547,4.538,.792,1.334],[22.57,7.92,.968,1.338]
  ])
  for(const x of [.125,7.214,13.769,18.228])pipe(rear,x,-.593,9.779)
  box(rear,lead,rear.len/2,9.752,.12,rear.len+.19,.136,.274)
  slabRoof(g,roofTile,[[-70.65,29.07],[-69.27,17.71],[-68.36,17.815],
    [-69.19,27.813],[-47.28,30.1],[-47.443,34.295]],9.703,.103,.134)
  // Tall chimney breasts interrupt the horizontal courses of hanging tiles.
  stack(rear,1.463,9.291,-.87,2.385,1.166,8)
  for(const x of [10.611,15.463,21.01]){
    masonry(rear,brick,x,4.328,.098,.978,10.826,.587)
    stack(rear,x,9.61,.117,1.104,1.965,4)
  }
  for(const y of [.246,4.264]){
    const q=place(rear,group(),2.857,y,.232)
    for(const h of [.016,.565])box(q,ivory,0,h,0,1.555,.037,.04)
    for(let i=-6;i<=6;i++){
      const x=i*.123
      box(q,ivory,x,.292,0,.014,.556,.014)
      for(const s of [-1,1])bar(q,ivory,[x,.036,0],[x+s*.059,.32,0],.008,4)
    }
    for(const x of [-.766,.766])box(q,ivory,x,.564,-.113,.028,.028,.256)
  }
  // Flat-roofed projection to the side, with a small slate lean-to farther in.
  const bay=wallFrame(g,-71.746,23.025,-71.817,29.717)
  elevation(bay,brick,-1.4,2.967,[[.89,-.187,1.13,2.134,'service']])
  elevation(wallFrame(g,-71.817,29.717,-68.969,29.737),brick,-1.39,2.967,[[1.426,.175,1.338,2.209,'blind']])
  masonry(g,brick,-70.382,.793,23.064,2.882,4.324,.174)
  slabRoof(g,ivory,[[-71.746,23.025],[-71.817,29.717],[-68.969,29.737],[-68.84,23.025]],2.965,.134,.08)
  pipe(bay,bay.len-.09,-.661,3.064)
  masonry(rear,brick,6.211,1.317,.863,2.684,5.056,1.86)
  const lean=wallFrame(rear,4.78,2.03,7.64,2.03)
  elevation(lean,wallTile,-1.134,3.913,[[.77,.463,.852,1.142],[1.436,2.835,2.586,.939,'office']])
  for(const x of [4.849,7.584])masonry(rear,brick,x,1.873,1.033,.142,4.195,1.973)
  masonry(rear,roofTile,6.211,4.422,.949,3.015,.137,2.626).rotation.x=.476
  box(rear,lead,6.211,3.818,2.134,3.067,.114,.175)
}

export function mewsSigns(g){
  const ink='#182321',white='#f0efe5'
  const pole=(x,z,h)=>{
    const q=place(g,group(),x,ground(x,z),z,-PI/2)
    cyl(q,iron,0,h/2,0,.054,.047,h,10)
    cyl(q,iron,0,.253,0,.096,.076,.527,10)
    disc(x,z,.103)
    return q
  }
  const post=pole(-72.159,47.978,3.185)
  for(const [h,str] of [[3.042,'The Pantiles'],[2.837,'Corn Exchange']]){
    box(post,iron,-.484,h,0,1.074,.181,.051)
    for(const s of [-1,1])caption(post,str,-.484,h,s*.028,1.067,.176,ink,white,{border:false}).rotation.y=s===1?0:PI
  }
  mesh(post,new T.TorusGeometry(.299,.063,6,26),iron,0,3.498,0)
  const rim=artwork(256,256,c=>{
    const title='THE PANTILES'
    c.fillStyle=ink;c.fillRect(0,0,256,256)
    c.fillStyle=white;c.font='bold 26px Georgia'
    c.textAlign='center';c.textBaseline='middle'
    c.translate(128,128)
    for(let i=0;i<title.length;i++){
      c.save();c.rotate((i-5.5)*.245)
      c.fillText(title[i],0,-104)
      c.restore()
    }
  })
  const ring=new T.RingGeometry(.241,.362,32)
  for(const s of [-1,1])mesh(post,ring,rim,0,3.498,s*.065,s===1?0:PI)
  const way=pole(-72.501,49.312,3.38)
  way.rotation.y=-PI/2-.47
  box(way,lead,0,2.99,.074,1.542,.719,.047)
  const paintSign=artwork(768,354,(c,w,h)=>{
    c.fillStyle=white;c.fillRect(0,0,w,h)
    c.strokeStyle=ink;c.lineWidth=10;c.strokeRect(6,6,w-12,h-12)
    c.fillStyle=ink;c.beginPath()
    for(const [x,y] of [[28,177],[102,26],[165,26],[91,177],[165,328],[102,328]])c.lineTo(x,y)
    c.fill()
    c.fillStyle='#27508a';c.fillRect(186,24,127,128)
    c.fillStyle=white;c.font='bold 120px Arial';c.fillText('P',207,136)
    c.fillStyle=ink;c.font='bold 80px Arial';c.fillText('Linden Park',331,119,411)
    c.fillStyle='#794530';c.fillRect(184,170,555,158)
    c.fillStyle=white;c.font='bold 76px Arial';c.fillText('The Pantiles',221,277,482)
  })
  mesh(way,new T.PlaneGeometry(1.531,.707),paintSign,0,2.99,.099)
  const pub=place(g,group(),-71.382,ground(-71.382,46.941)+.063,46.941)
  pub.rotation.y=-PI/2+.198
  for(const s of [-1,1])for(const d of [-1,1])bar(pub,lead,[s*.422,0,d*.244],[s*.422,1.239,0],.027)
  const board=box(pub,iron,0,.675,.113,.827,1.13,.058)
  board.rotation.x=-.19
  caption(pub,['The Sussex','Arms','~✦','THIS WAY ↑','~LIVE MUSIC','~QUIZ'],0,.675,.146,.825,1.129,ink,white,{style:'bold',size:.878}).rotation.x=-.19
  hit(-71.382,46.941,.904,.586,pub.rotation.y)
  // Short posts run along the parking side of the lane.
  for(let j=0;j<5;j++){
    const x=-69.762+1.966*j,z=46.471+.1*j
    const q=pole(x,z,.847)
    q.position.y+=.061
    cyl(q,iron,0,.828,0,.085,.094,.074,10)
    mesh(q,new T.SphereGeometry(.088,9,6),iron,0,.87,0)
  }
}

// Four-storey buff-brick block across from the Old Auction House. The old
// context footprint predates the rebuilding of this end of Linden Close.
export function lindenFlats(g,{slab,metal}){
  const base=place(g,group(),-86.833,-1.183,53.486,PI/2+.037)
  base.scale.x=.79
  const buff=new T.MeshStandardMaterial({
    map:textureFile('architecture/yellow_brick.webp'),
    normalMap:textureFile('architecture/yellow_brick_n.webp',false),
    color:0xf3e4d0,roughness:.87})
  const glass=paint(0x8fa7ad,.147,.482)
  const front=wallFrame(base,0,0,10.7,0)
  const flank=wallFrame(base,10.7,0,10.7,-15.38)
  const side=wallFrame(base,0,-15.38,0,0)
  function glazing(q,x,y,w,h,split){
    box(q,iron,x,y,.028,w+.096,h+.106,.075)
    box(q,glass,x,y,.072,w,h,.023)
    if(split){
      box(q,metal,x,y,.092,.084,h,.036)
      box(q,metal,x+split*w*.25,y+.312,.092,w/2,.064,.04)
    }else box(q,metal,x,y+.312,.091,w,.066,.039)
  }
  const openings=[
    [[4.44,3.871,-1]],
    [[1.66,1.469],[5.936,3.336,1]],
    [[4.267,3.481,-1]],
    [[1.67,1.468],[6.527,3.715,1]]
  ]
  const back=wallFrame(base,10.7,-15.38,0,-15.38)
  for(const q of [front,side,flank,back])slab(q,buff,q.len/2,5.475,-.169,q.len,14.451,.338,0,2.688)
  for(let j=0;j<4;j++){
    const y=1.793+j*3.028
    for(const [x,w,split] of openings[j])glazing(front,x,y,w,2.233,split)
    // Shallow relief in the brick panels alternates with the offset lights.
    if(j)for(const start of j===2?[.943,6.337]:[2.57,8.25]){
      for(let k=0;k<12;k++)for(let m=0;m<5;m++){
        box(front,k%3?0xc4a685:0xb79775,start+.276*m+(k%2)*.137,y-1.014+.181*k,.027,.119,.079,.07)
      }
    }
    for(const x of [2.569,7.494,12.6]){
      glazing(flank,x,y,3.11,2.434,1)
      glazing(side,x,y,2.963,2.434,-1)
      if(!j)continue
      box(flank,iron,x,y-1.267,.833,3.796,.227,1.821)
      for(let i=-4;i<=4;i++)box(flank,metal,x+.423*i,y-1.421,.833,.087,.109,1.708)
      for(const s of [-1,1]){
        box(flank,metal,x+s*1.857,y-.09,.891,.047,.056,1.704)
        for(let i=0;i<9;i++)box(flank,iron,x+s*1.819,y-.673,.188+.186*i,.03,1.01,.03)
      }
      for(const h of [-1.121,-.09])box(flank,iron,x,y+h,1.721,3.759,.056,.056)
      for(let i=-12;i<=12;i++)box(flank,iron,x+.153*i,y-.625,1.72,.027,1.02,.031)
    }
  }
  box(base,lead,5.35,12.744,-7.69,10.842,.132,15.511)
  slab(base,buff,5.35,13.893,-8,7.131,2.371,12)
  box(base,iron,5.35,15.069,-8,7.303,.136,12.17)
  const penthouse=place(base,group(),0,0,-2)
  for(const x of [3.652,7.041])glazing(penthouse,x,13.887,2.079,1.86,1)
  for(let i=0;i<=18;i++){
    const z=42.083+i*.819,y=ground(-85.15,z)
    box(g,iron,-84.91,y+1.409,z,.053,1.263,.053)
    for(const s of [-1,1])bar(g,iron,[-84.899,y+.863,z],[-84.899,y+1.97,z+s*.409],.011,5)
  }
  bar(g,iron,[-84.905,ground(-85,42)+2.028,42],[-84.905,ground(-85,57)+2.028,57],.029)
}
