import * as T from 'three'
import {PI,sin,cos,lerp,place,group,cyl,paint} from './core.js'
import {hattonsPoint,hattonsLevel,hattonsYaw} from './hattonsFloor.js'
import {belowReturn} from './pubFloor.js'
import {bankReturn} from './framptonsFloor.js'
import {movingVisibility} from './visibility.js'
import {CastGroup} from './performer.js'
import {cup} from './hattonsFood.js'
import {porcelain,clear} from './hattonsMaterials.js'
import {turned,ring} from './pubJoinery.js'

const smooth=T.MathUtils.smoothstep
const pulse=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))

function wine(g,red){
  // A stemless glass has the same grip as a small tumbler. Leave room
  // above the wine for the tilt, keeping the liquid surface horizontal.
  turned(g,clear,0,0,0,[[.025,0],[.032,.005],[.044,.033],[.045,.055],[.036,.104]],24)
  ring(g,paint(0xe2e0d7,.16,.38),0,.104,0,.036,.0012,24)
  const liquid=turned(g,paint(red?0x591627:0xd6b167,.18,.13),0,0,0,
    [[0,.006],[.03,.006],[.042,.034],[.043,.057],[0,.057]],24)
  liquid.geometry=liquid.geometry.clone()
  const edge=liquid.geometry.attributes.position
  let previous
  return angle=>{
    if(previous===angle)return
    previous=angle
    const slope=Math.tan(angle)
    for(let i=3;i<edge.count;i+=5)edge.setY(i,.057+edge.getZ(i)*slope)
    edge.needsUpdate=true
  }
}

function glass(g,dark){
  const amber=paint(dark?0x502412:0xb85b0e,.228,.17)
  turned(g,clear,0,0,0,[[.032,0],[.036,.009],[.038,.076],[.043,.111],[.042,.157]],20)
  const profile=[[.002,.011],[.033,.011],[.036,.073],[.041,.106],[.04,.132]]
  const beer=turned(g,amber,0,0,0,profile,20)
  const foam=cyl(g,0xffe5b8,0,.133,0,.04,.04,.009,20)
  ring(g,paint(0xefeee4,.135,.58),0,.157,0,.042,.0012,20)
  // The top of the beer stays level while the glass tips. Only the
  // last vertex on each meridian of the lathed profile needs to move.
  beer.geometry=beer.geometry.clone()
  const edge=beer.geometry.attributes.position
  foam.matrixAutoUpdate=false
  let previous
  return angle=>{
    if(angle===previous)return
    previous=angle
    const slope=Math.tan(angle)
    for(let i=profile.length-1;i<edge.count;i+=profile.length)edge.setY(i,.132+edge.getZ(i)*slope)
    edge.needsUpdate=true
    foam.matrix.makeShear(0,0,0,0,0,slope).setPosition(foam.position)
    foam.matrixWorldNeedsUpdate=true
  }
}

// Station space is centred below the seat. +Z faces the table. Members
// of a pair use the same clock, but answer, listen and drink in turn.
export function seated(station,player,{
  seat=.45,table=.76,drink='coffee',side=-1,reach=.42,across=.13,
  phase=0,partner=0,look=0,footrest=0,footDepth
}={}){
  const coffee=drink==='coffee',small=drink==='wine',female=player.female
  const vessel=group()
  station.add(vessel)
  vessel.name=coffee?'Flat white':small?'Wine':'Pint'
  const rest=new T.Vector3(side*across,table+(coffee?.006:.001),reach)
  const level=coffee?null:small?wine(vessel,!!partner):glass(vessel,!!partner)
  if(coffee){
    turned(station,porcelain,rest.x,table,reach,[[0,.003],[.05,.003],[.081,.012],[.08,.015],
      [.049,.006],[0,.006]],24)
    cup(vessel,0,0,0,porcelain,true).rotation.y=side<0?PI:0
  }
  const rim=new T.Vector3(0,coffee?.089:small?.104:.157,coffee?-.045:small?-.036:-.042)
  const hips=[0,seat+.117,-.028]
  const counter=Math.abs(look)>.75
  const feet=[[.161,player.ankle+footrest,.296],[-.162,player.ankle+footrest,.341]]
  const knees=[[.16,seat+.052,.4],[-.179,seat+.053,.395]]
  const footYaw=[.19,-.17]
  if(partner){
    feet[0][2]+=.058
    feet[1][2]-=.067
  }
  if(footDepth!==undefined||counter&&footrest){
    for(const [i,foot] of feet.entries()){
      foot[0]=i?-.12:.12
      foot[2]=(footDepth??.157)+(i===partner?.012:-.012)
    }
  }
  const point=name=>new T.Vector3(...player.point(name))
  const world=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(vessel.quaternion)
  const pace=1+.066*sin(phase)
  return seconds=>{
    const t=seconds*pace+phase
    const turn=((t+partner*12.25)%24.5+24.5)%24.5
    const breath=sin(t*1.47+partner*3.4)
    const emphasis=sin(t*3.81+partner)
    const talking=pulse(turn,.16,.61,3.34,3.76)+pulse(turn,4.04,4.25,6.49,6.91)+
      pulse(turn,8.39,8.78,11.37,11.92)
    const speech=talking*(.48+.29*sin(t*21.26)+.18*sin(t*35.77))
    const smile=pulse(turn,6.3,6.96,7.76,8.78)+pulse(turn,19.01,19.6,20.77,22.27)
    const nod=pulse(turn,12.89,13.23,14.16,14.5)+pulse(turn,21.67,22.12,22.97,23.43)
    const glance=pulse(turn,7.24,7.63,7.91,8.64)+pulse(turn,14.47,15.02,15.61,16.28)
    const sip=turn-15.92
    const lift=pulse(sip,0,1.21,2.23,3.57)
    const tip=pulse(sip,1.21,1.89,1.97,2.34)
    const contact=pulse(sip,1.08,1.26,2.24,2.51)
    const lean=(female?.176:.123)+.023*breath+.037*talking+.08*lift
    // Neighbours at the bar alternate between the taps and their
    // companion. Let the shoulders lead when turning to speak.
    const interest=counter?.64+.29*talking+.31*nod-.57*glance:1
    const aim=T.MathUtils.clamp(look*interest,-1.14,1.14)
    const turnBody=.22*aim*(1-lift)+.044*sin(.84*t+partner)
    const gaze=(aim+.066*sin(1.92*t)+(counter?0:.32*side*glance))*(1-lift)
    const tilt=(female?-.044:.085)+.026*breath+.039*talking*emphasis+
      .082*nod*(1+sin(9.06*t))+.186*glance-.111*tip
    player.pose({hips,feet,knees,footYaw,body:[lean,turnBody,.026*sin(.87*t)],
      head:[tilt-lean,gaze-turnBody,.032*smile+.035*cos(t*1.23)]})
    player.face((t+partner*4)*86/60,.16*contact,speech,.83*smile)

    // Pin the near rim to the animated lips through the tilt. Move the
    // drinking hand in cup space so it cannot slip during a sip.
    vessel.rotation.set(-.124*lift-(coffee?.23:.31)*tip,gaze*lift,0,'YXZ')
    level?.(vessel.rotation.x)
    const lips=point('MUpperLip').lerp(point('MBottomLip'),.54)
    lips.z+=.005
    const target=lips.sub(rim.clone().applyQuaternion(vessel.quaternion))
    vessel.position.lerpVectors(rest,target,lift)
    vessel.position.z+=.066*sin(PI*lift)
    const grip=.16+.26*lift
    const wrist=world(side*((coffee?.075:.061)+.019*lift),
      (coffee?.062:small?.059:.084)-.016*lift,-.084+.018*lift).add(vessel.position)
    player.arm(side,wrist.toArray(),world(-side*grip,.018+.184*lift,1).toArray(),
      world(-side,0,-grip).toArray(),[.47,.69,.67,.61,.56],
      [side*(.45+.1*lift),seat+.165,.23+.21*lift])

    // The other hand turns palm-up to make a point, then settles on
    // the table again. A small follow-through accompanies the answer.
    const gesture=pulse(turn,.92,1.66,2.29,3.16)+pulse(turn,4.07,4.72,5.64,6.45)+
      pulse(turn,9.36,9.85,10.33,11.22)
    const wave=gesture*(.83+.17*emphasis)
    const other=-side
    const hand=[other*(.145+.078*wave),table+(female?.055:.06)+.145*wave,reach-.077-.081*wave]
    const curl=lerp(.105,.319,wave)
    player.arm(other,hand,[-other*.34,.68*wave-.12,1],
      [-other*sin(gesture*2.25),-cos(gesture*2.25),0],
      [.225,curl*.55,curl,curl*1.1,curl*1.25],[other*.418,seat+.221,.089])
  }
}

// Positions are relative to each tabletop's centre, in the room's axes.
// The guests turn to each other even where the chairs are tucked in at
// different angles. Keep bounds tight enough for the window sight lines.
export function tablePairs(parent,addPerson,pairs){
  return function pair(name,role,start,[x,z],floor,yaw,seat,table,phase,chairs,options={}){
    const root=place(parent,new CastGroup(),x,floor,z,yaw)
    root.name=name
    const bounds=new T.Box3()
    const animate=chairs.map(([u,v,angle,side=-1,height=seat],partner)=>{
      const station=place(root,group(),u,0,v,angle)
      const [a,b]=chairs[1-partner]
      const look=T.MathUtils.euclideanModulo(Math.atan2(a-u,b-v)-angle+PI,2*PI)-PI
      const player=addPerson(station,role+(start+partner))
      const pose=seated(station,player,{seat:height,table,phase,partner,look,side,
        drink:'pint',reach:.412,across:.117,...options})
      pose(0)
      station.updateWorldMatrix(true,false)
      bounds.union(new T.Box3(new T.Vector3(-.445,-.01,-.27),new T.Vector3(.445,height+1.22,.57))
        .applyMatrix4(station.matrixWorld))
      return pose
    })
    pairs.push({root,animate,bounds,slot:role+start,sussexBar:role==='sussex'||role==='regular'})
  }
}

export function customers(parent,addPerson,pairs=[]){
  const [hx,hz]=hattonsPoint(-1.879,-1.212)
  const hattons=place(parent,new CastGroup(),hx,hattonsLevel,hz,hattonsYaw)
  const sussex=place(parent,new CastGroup(),-18.4-4.961,-.318,66.8+2.762,PI/2)
  for(const cafe of [true,false]){
    const root=cafe?hattons:sussex
    root.name=cafe?'Hattons window table':'Sussex Arms regulars'
    const animate=[]
    for(const partner of [0,1]){
      const s=partner?1:-1
      const chair=cafe?place(root,group(),s*.617,0,-.04*s,-s*PI/2+.046):
        place(root,group(),s*.216,0,s*.601,.345-partner*PI)
      const player=addPerson(chair,(cafe?'coffee':'pub')+partner)
      const pose=seated(chair,player,cafe?
        {seat:.451,table:.757,reach:.409,look:.019,partner,phase:2.17}:
        {seat:partner?.475:.473,table:.762,drink:'pint',reach:.411,across:.114,partner,phase:7.3})
      pose(0)
      animate.push(pose)
    }
    pairs.push({root,animate,slot:cafe?'coffee0':'pub0',bounds:new T.Sphere(root.position.clone().add(new T.Vector3(0,.78,0)),1.31)})
  }
  const sight=movingVisibility()
  let elapsed=0
  function tick(dt,camera,time,reduced,range=Infinity){
    if(!reduced)elapsed+=dt
    const {x,z}=camera.position
    // On the return flight, the stairwell wall screens the entire bar.
    // A box enclosing a pair can otherwise straddle the stair portal.
    const upstairs=bankReturn(x,z)
    const canSee=sight(camera)
    tick.near=false
    let active=false
    for(const {root,animate,bounds,outside,sussexBar,present} of pairs){
      if(!present){root.visible=false;continue}
      const distance=bounds.distanceToPoint(camera.position)
      const pub=root===sussex||sussexBar
      // Include the reflected view from inside the pub.
      const mirror=pub&&x< -18&&x> -31&&z>62&&z<71
      root.visible=distance<(outside?56:38)*range&&!upstairs&&!(pub&&belowReturn(x,z))&&(mirror||canSee(bounds))
      if(!root.visible||reduced)continue
      for(const pose of animate)pose(elapsed)
      if(distance<(outside?22:10))tick.near=true
      active=true
    }
    return active
  }
  tick.near=false
  return tick
}
