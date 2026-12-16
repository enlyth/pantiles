// Upper Walk, with +z facing the audience. The deck is 55 cm above the walk.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,PI} from './core.js'
import {hit} from './ground.js'
import {part,ink,elm,turned,ring} from './pubJoinery.js'
import {oval,pin,wire,padded} from './hattonsMaterials.js'
import {drumKit,keyboard,stand} from './loungeKit.js'

const chrome=paint(0xd7dbde,.23,.73),gold=paint(0xf6b947,.24,.64)
const ebony=paint(0x191212,.32),maple=paint(0xeab773,.38)

function upright(g){
  // A folding cradle supports the bass, with its endpin on the deck.
  for(const s of [-1,1]){
    bar(g,ink,[s*.23,.017,.15],[s*.15,.017,-.34],.016)
    bar(g,ink,[s*.15,.017,-.34],[0,.97,-.167],.014)
    wire(g,ink,[[s*.12,.24,-.30],[s*.12,.24,-.05],[s*.12,.24,.099],[s*.12,.29,.14]],.015)
  }
  bar(g,ink,[-.15,.018,-.34],[.15,.018,-.34],.017)
  const q=part(g)
  q.rotation.x=-.065
  pin(q,chrome,0,.125,0,.009,.24)
  pin(q,ebony,0,.015,0,.022,.03)

  // Mirror the two bouts and cutaway, with projecting bound edges on
  // both plates. The front panel uses the same wood scan as the kit.
  const outline=new T.Shape()
  outline.moveTo(0,.21)
  outline.bezierCurveTo(.37,.21,.40,.53,.238,.654)
  outline.bezierCurveTo(.138,.698,.149,.817,.226,.845)
  outline.bezierCurveTo(.31,1.09,.129,1.137,.059,1.307)
  outline.lineTo(0,1.307)
  const half=outline.getPoints(10)
  const body=new T.Shape([...half,...half.slice(1,-1).reverse().map(v=>new T.Vector2(-v.x,v.y))])
  const varnish=elm.clone()
  varnish.color.setRGB(4.24,3.65,1.17)
  varnish.roughness=.31
  mesh(q,new T.ExtrudeGeometry(body,{depth:.19,bevelEnabled:false}),paint(0x722d11,.32),0,0,-.095)
  const plate=new T.ExtrudeGeometry(body,{depth:.009,bevelThickness:.003,bevelSize:.008,bevelSegments:2})
  // Run the grain from the endpin to the neck.
  const uv=plate.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),-uv.getX(i))
  for(const z of [-.106,.097])mesh(q,plate,varnish,0,0,z)
  const edge=body.getPoints().map(v=>[v.x,v.y,.108])
  wire(q,maple,[...edge,edge[0]],.0026,edge.length)
  for(const s of [-1,1]){
    const f=[[.099,.805],[.13,.792],[.129,.764],[.126,.707],[.163,.583],[.14,.562],[.125,.571]]
      .map(([x,y])=>[s*x,y,.11])
    wire(q,ebony,f,.008,18)
    for(const point of [f[0],f.at(-1)])pin(q,ebony,...point,.015,.007,true)
    bar(q,maple,[s*.068,.668,.109],[s*.042,.668,.206],.013)
  }
  box(q,maple,0,.668,.211,.156,.018,.027)
  bar(q,varnish,[0,1.247,.081],[0,1.83,.058],.043)
  // The board widens towards the bridge.
  const board=new T.Shape()
  board.moveTo(-.066,.814);board.lineTo(-.027,1.802)
  board.lineTo(.027,1.802);board.lineTo(.066,.814)
  mesh(q,new T.ExtrudeGeometry(board,{depth:.027,bevelEnabled:false}),ebony,0,0,.238).rotation.x=-.09
  padded(q,varnish,0,1.884,.062,.078,.211,.08).rotation.x=-.23
  oval(q,varnish,0,2.01,.063,.062,.071,.062)
  for(const s of [-1,1]){
    oval(q,varnish,s*.054,2.01,.063,.021,.042,.041)
    for(const y of [1.835,1.924]){
      bar(q,gold,[0,y,.06],[s*.077,y,.06],.009)
      oval(q,gold,s*.08,y,.06,.013,.023,.029)
    }
  }
  bar(q,ebony,[0,.226,.095],[0,.456,.165],.026)
  padded(q,ebony,0,.433,.163,.098,.071,.036)
  for(const i of [-1.5,-.5,.5,1.5]){
    const bridge=[i*.027,.678,.227],nut=[i*.015,1.795,.111]
    bar(q,chrome,[i*.022,.456,.181],bridge,.0018,5)
    bar(q,chrome,bridge,nut,.0018,5)
    bar(q,chrome,nut,[Math.sign(i)*.038,Math.abs(i)>1?1.835:1.924,.076],.0018,5)
  }
}

function tenor(g){
  // Tenor sax on a short tripod, with a recurved neck and upturned bell.
  stand(g,0,-.112,.603,.238,ink)
  for(const s of [-1,1]){
    wire(g,ink,[[0,.593,-.112],[s*.054,.593,-.031],[s*.054,.593,.05]],.009)
    bar(g,ink,[0,.246,-.112],[s*.063,.211,.117],.01)
  }
  cyl(g,gold,0,.577,0,.05,.015,.657,18)
  wire(g,gold,[[0,.253,0],[0,.19,.021],[0,.154,.092],[0,.186,.164],[0,.253,.194]],.053,22)
  const bell=part(g,0,.24,.19)
  bell.rotation.x=.44
  turned(bell,gold,0,0,0,[[.053,0],[.055,.166],[.063,.224],[.077,.265],[.101,.29],
    [.101,.296],[.076,.273],[.059,.224],[.051,.166],[.049,0]],28)
  ring(bell,gold,0,.293,0,.103,.004,28)
  pin(bell,0x482409,0,.167,0,.052,.004)
  wire(g,gold,[[0,.905,0],[0,.944,-.023],[0,.973,-.135],[0,1.024,-.18],[0,1.038,-.243]],.015,18)
  bar(g,ebony,[0,1.038,-.237],[0,1.025,-.331],.014)
  for(const s of [-1,1]){
    bar(g,gold,[s*.061,.23,.031],[s*.031,.834,.031],.005)
    for(let i=0;i<4;i++){
      const y=.269+i*.061
      oval(bell,gold,s*.052,y-.24,0,.013,.034,.034)
    }
  }
  for(let i=0;i<10;i++){
    const y=.296+.055*i,x=(i%2?1:-1)*(.053-.003*i)
    bar(g,gold,[x,y,.03],[0,y,.056],.005)
    pin(g,gold,0,y,.043,.022,.031,true)
    pin(g,0xfff6d6,0,y,.061,.011,.006,true)
  }
}

function vocal(g){
  // Ribbed chrome grille, swivel yoke and weighted round base.
  cyl(g,ink,0,.021,0,.158,.134,.042,24)
  pin(g,chrome,0,.742,0,.012,1.42)
  for(const y of [.082,.886,1.41])pin(g,ink,0,y,0,.019,.054)
  const head=part(g,0,1.536,0)
  head.rotation.x=.16
  padded(head,chrome,0,0,0,.106,.162,.086)
  for(const s of [-1,1]){
    bar(g,chrome,[0,1.43,0],[s*.065,1.465,0],.008)
    bar(g,chrome,[s*.065,1.465,0],[s*.065,1.536,0],.008)
    oval(head,ink,s*.061,0,0,.014)
    for(let i=-4;i<=4;i++)box(head,ink,s*.028,i*.014,0,.041,.008,.088)
  }
  wire(g,ink,[[0,1.46,-.026],[0,1.38,-.087],[0,1.273,-.017],[0,.083,-.018],
    [.068,.012,-.138],[.29,.006,-.12],[.38,.006,-.283],[.194,.006,-.365],
    [.134,.006,-.195],[.361,.006,-.231],[.247,.006,-.65],[-.189,.006,-1.36]],.005,46)
}

// Centre, yaw and footprint on the deck, shared by the scenery, contact
// shadows and walking bounds. Keep the approach from the stairs clear.
const stations={
  kit:[0,-1.435,0,2.49,1.846],
  keys:[-2.46,-.603,.79,1.403,1.08],
  bass:[2.37,-.098,-.62,.72,.63],
  horn:[-.98,.788,1.02,.55,.6],
  mic:[.91,.673,-.27,.32,.32]
}

export function shadeDeck(c){
  c.save()
  c.translate(512,512)
  c.scale(1024/7.8,-1024/5.3)
  for(const [x,z,yaw,w,d] of Object.values(stations)){
    c.save()
    c.translate(x,z)
    c.rotate(-yaw)
    c.scale(w*.88,d*.88)
    const shade=c.createRadialGradient(0,0,0,0,0,1)
    shade.addColorStop(0,'#100b095c')
    shade.addColorStop(1,'#100b0900')
    c.fillStyle=shade
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  c.restore()
}

export function outdoorSet(stage){
  const deck=part(stage,0,.55,0)
  function station([x,z,yaw,w,d]){
    const p=deck.localToWorld(new T.Vector3(x,0,z))
    hit(p.x,p.z,w,d,stage.rotation.y+yaw,false)
    return part(deck,x,0,z,yaw)
  }
  const riser=station(stations.kit)
  box(riser,0x262629,0,.146,0,2.46,.292,1.82)
  box(riser,ink,0,.307,0,2.49,.03,1.846)
  drumKit(part(riser,0,.322,0),0,0,0)
  keyboard(station(stations.keys),0,.319,0)
  upright(station(stations.bass))
  tenor(station(stations.horn))
  vocal(station(stations.mic))
}
