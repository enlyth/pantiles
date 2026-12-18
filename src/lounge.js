// The first-floor music lounge at 70–72. The stage and bar are arranged
// from the venue's photographs. See data/architecture/lounge.md for limits.
import * as T from 'three'
import {PI,box,bar,clamp,mesh,textureFile,paint} from './core.js'
import {brick,render,masonry} from './masonry.js'
import {part,ink,brass,mahogany,elm,fumed,timber,string} from './pubJoinery.js'
import {premises,radiator,sconce} from './raggedFit.js'
import {loungeX,loungeZ,loungeLevel,loungePoint,loungeYaw} from './loungeFloor.js'
import {frontage} from './loungeFront.js'
import {stair} from './loungeStair.js'
import {pictureLight,bill} from './loungeArt.js'
import {stage} from './loungeStage.js'
import {audience} from './loungeMusic.js'
import {loungeBar} from './loungeBar.js'
import {photograph} from './camerasGraphics.js'

const plaster=render.clone()
plaster.color.set(0x907871)
const masonryRed=brick.clone()
masonryRed.color.set(0xad8185)
const blue=paint(0x354a60,.48),blind=paint(0x302e31,.466)
const floor=new T.MeshStandardMaterial({map:textureFile('sussex/wood_floor_d.webp'),
  normalMap:textureFile('sussex/wood_floor_n.webp',false),normalScale:new T.Vector2(.39,.39),
  roughnessMap:textureFile('sussex/wood_floor_rough.webp',false),roughness:.56})
floor.color.setRGB(1.042,1.203,1.294)
function boards({g,shades},u,U,v,V){
  const geo=new T.PlaneGeometry(U-u,V-v,Math.ceil((U-u)/.091),Math.ceil((V-v)/.09))
  geo.rotateX(-PI/2);geo.translate((u+U)/2,0,(v+V)/2)
  const {position:p,uv}=geo.attributes,rgb=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    uv.setXY(i,-z/1.952,x/1.952)
    let nearest=.81
    for(const f of shades){
      const a=x-f.x,b=z-f.z
      nearest=Math.min(nearest,Math.max(Math.abs(a*f.c-b*f.s)-f.w,Math.abs(a*f.s+b*f.c)-f.d))
    }
    const tone=.467+.536*(1-Math.exp(-7.5*clamp(nearest+.02)))
    rgb.push(tone,tone,tone)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  mesh(g,geo,floor)
  box(g,ink,(u+U)/2,-.168,(v+V)/2,U-u,.31,V-v)
}
function shutters(g,x,y,z,w,h,r){
  const p=part(g,x,y,z,r)
  box(p,blue,0,0,.01,w,h,.028)
  for(const s of [-1,1]){
    timber(p,fumed,s*w/2,0,.067,.085,h+.147,.146)
    timber(p,fumed,0,s*h/2,.067,w,.084,.148)
    bar(p,brass,[s*.295*w,-h/2,.104],[s*.295*w,h/2,.104],.005,5)
    box(p,ink,s*.411*w,0,.081,.017,h,.017)
  }
  const n=Math.ceil(h/.045)
  for(let i=0;i<n;i++)box(p,blind,0,-h/2+h*(i+.5)/n,.063,w-.061,.009,.057).rotation.x=.785
  timber(p,elm,0,-h/2-.064,.079,w+.196,.066,.172)
}
function shell(room){
  const {g,solid}=room
  masonry(g,plaster,-3.337,1.329,-6.496,.282,2.976,13.011)
  solid(-3.337,-6.496,.317,13.011)
  masonry(g,plaster,-.842,1.318,-.116,5.276,3.073,.246)
  solid(-.842,-.116,5.294,.304)
  masonry(g,masonryRed,-.796,1.328,-12.871,5.276,3.018,.23)
  solid(-.795,-12.871,5.314,.244)
  masonry(g,masonryRed,1.657,1.315,-10.589,.211,3.012,4.824)
  solid(2.501,-10.59,1.975,4.82)
  masonry(g,masonryRed,1.559,1.335,-3.394,.082,2.831,6.685)
  masonry(g,plaster,0,2.796,-6.498,7.004,.203,13.01)
  box(g,ink,2.582,1.359,-.138,1.698,3.111,.287)
  for(const [x,z,w,r] of [[-3.196,-6.5,12.871,PI/2],[1.518,-3.398,6.693,-PI/2],[1.55,-10.533,4.595,-PI/2],
    [-.836,-.239,4.909,PI]]){
    const q=part(g,x,0,z,r)
    for(const [h,H,Z,D] of [[.101,.202,.016,.052],[.218,.033,.033,.045],[2.621,.141,.027,.075],[2.557,.036,.039,.073]]){
      timber(q,fumed,0,h,Z,w,H,D)
    }
  }
  // A timber dado caps the exposed edge of the arcade deck.
  timber(g,fumed,-.841,.219,-.308,4.775,.459,.134)
  timber(g,elm,-.841,.449,-.317,4.788,.052,.168)
  shutters(g,-.943,1.583,-.242,1.182,1.689,PI)
  shutters(g,-3.195,1.437,-10.453,1.182,1.706,PI/2)
  shutters(g,-3.195,1.462,-1.633,1.375,1.686,PI/2)
  for(const x of [-2.259,.421]){
    const b=part(g,x,1.722,-.246,PI)
    photograph(b,0,0,.025,.633,.465,x<0?1:2)
    pictureLight(b,0,.394,.004)
  }
  for(const [z,id] of [[-2.114,4],[-4.317,0],[-6.136,3],[-9.137,2]]){
    const b=part(g,1.514,1.653,z,-PI/2)
    bill(b,0,0,0,.513,id);pictureLight(b,0,.527,.01)
  }
  const corner=part(g,-3.193,1.722,-3.966,PI/2)
  photograph(corner,0,0,.026,.658,.421,0)
  pictureLight(corner,0,.356,.004)
  radiator(part(g,1.517,0,-2.713,-PI/2),0,.568,1.594,.53)
  solid(1.435,-2.713,.164,1.707)
  for(const z of [-3.429,-8.516]){
    const width=4.789,x=-.839
    timber(g,fumed,x,2.608,z,width,.22,.168)
    timber(g,elm,x,2.507,z,width,.031,.182)
    for(const u of [-3.084,1.397]){
      timber(g,mahogany,u,1.272,z,.163,2.539,.172)
      solid(u,z,.179,.184)
      box(g,brass,u,2.286,z,.167,.039,.176)
      const strut=timber(g,fumed,u+(u<0?.242:-.242),2.269,z,.114,.629,.136)
      strut.rotation.z=u<0?-.778:.778
    }
  }
  for(const s of [-1,1]){
    string(g,[-.818,2.5,-.398],[-.818+s*2.192,2.496,-.398],.128)
    string(g,[-.818+s*2.192,2.496,-.398],[-.818+s*2.192,2.449,-3.441],.178)
  }
  sconce(g,1.487,2.089,-5.261,-PI/2)
  sconce(g,-3.175,2.099,-8.85,PI/2)
}
export function lounge(parent,footprints){
  footprints.push([[-8.96,1.3],[-1.5,1.3],[-1.5,0],[4.501,0],[4.501,-13],[-8.96,-13]].map(p=>loungePoint(...p)))
  const room=premises(parent,loungeX,loungeZ,7,13,loungeLevel,loungeYaw,loungePoint)
  room.g.name='The Grey Lady music lounge'
  frontage(room)
  stair(room)
  shell(room)
  stage(room)
  loungeBar(room)
  audience(room)
  boards(room,-3.332,1.643,-12.909,-.157)
  boards(room,1.643,3.424,-8.341,-6.756)
  return room.g
}
