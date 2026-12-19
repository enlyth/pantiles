import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {residents,guestModels} from './cast.js'
import {CastGroup,loadModel,rig} from './performer.js'
import {terraceTables} from './world.js'
import {customers,seated} from './customers.js'
import {barCustomers} from './barCustomers.js'
import {cafeCustomers} from './cafeCustomers.js'
import {diningGuests} from './diningGuests.js'
import {counterGuests} from './counterGuests.js'
import {pedestrians} from './pedestrians.js'
import {venueAt} from './venues.js'
import {countGuests} from './population.js'

// Start downloads alongside the town and sky. Bind each rig to its final
// seat or route only after the furniture and navigation are ready.
export async function loadResidents(){
  const models=new Map()
  await Promise.all(Object.keys(residents).map(async role=>{
    models.set(role,await loadModel(role))
  }))
  // Clone before posing the originals so the bind transforms stay intact.
  for(const [role,model] of Object.entries(guestModels))models.set(role,clone(models.get(model)))
  return (station,role)=>rig(station,guestModels[role]??role,models.get(role))
}

function terrace(parent,addPerson,[table,...chairs],pair){
  const root=new CastGroup()
  root.name=['Spring terrace','Hattons terrace','Bandstand terrace'][pair]
  root.position.setFromMatrixPosition(table)
  parent.add(root)
  const surface=new T.Matrix4().copy(table).invert()
  const animate=chairs.map((chair,partner)=>{
    const station=new T.Group()
    root.add(station)
    const center=new T.Vector3().setFromMatrixPosition(chair)
    station.position.copy(center).sub(root.position)
    station.rotation.y=new T.Euler().setFromRotationMatrix(chair,'YXZ').y
    const other=new T.Vector3().setFromMatrixPosition(chairs[1-partner]).sub(center)
    other.applyQuaternion(station.quaternion.clone().invert())
    const look=Math.atan2(other.x,other.z)
    const player=addPerson(station,'terrace'+(2*pair+partner))
    // Keep the saucer on the sloping tabletop while the guest sits upright.
    const side=pair===1&&partner?1:-1,across=.114,reach=.421
    const point=new T.Vector3(side*across,0,reach).applyQuaternion(station.quaternion).add(center)
    const tableHeight=.7635-point.applyMatrix4(surface).y
    const pose=seated(station,player,{seat:.459,table:tableHeight,drink:pair===2?'pint':'coffee',
      side,across,reach,partner,phase:[15.9,9.1,20.7][pair],look})
    pose(0)
    return pose
  })
  const bounds=new T.Sphere(root.position.clone().add(new T.Vector3(0,.76,0)),1.36)
  return {root,animate,bounds,outside:true,slot:'terrace'+(2*pair)}
}

export function townLife(scene,route,addPerson,onStep,cat){
  const parent=new CastGroup()
  parent.name='Customers and pedestrians'
  scene.add(parent)
  const tables=terraceTables.map((table,i)=>terrace(parent,addPerson,table,i))
  barCustomers(parent,addPerson,tables)
  cafeCustomers(parent,addPerson,tables)
  diningGuests(parent,addPerson,tables)
  counterGuests(parent,addPerson,tables)
  const seatedGuests=customers(parent,addPerson,tables)
  const walkers=pedestrians(parent,route,addPerson,onStep,cat)
  // Seat origins are fixed in their table's local space. Keep live references
  // to walkers even when the camera faces away and their rigs are culled.
  for(const table of tables){
    table.seats=table.root.children.map(seat=>seat.getWorldPosition(new T.Vector3()))
    // Some counter groups are anchored at a doorway. Locate the room
    // from an actual occupied stool rather than the group origin.
    const {x,z}=table.seats[0]
    table.venue=table.outside?table.slot:venueAt(x,z,0)
  }
  // The visitor keeps this array for the whole walk, including across
  // switches between local time and the fully populated manual presets.
  tick.bodies=[]
  tick.setLivePopulation=(hour,weekday)=>{
    walkers.setLivePopulation(hour,weekday)
    countGuests(hour,weekday,tables)
    tick.bodies.length=0
    tick.bodies.push(...walkers.positions)
    for(const table of tables)if(table.present)tick.bodies.push(...table.seats)
  }
  tick.setLivePopulation(null)
  function tick(dt,camera,time,prefs,range){
    parent.visible=prefs.people&&!prefs.alone&&!window.pantilesCapture
    const dining=parent.visible&&seatedGuests(dt,camera,time,prefs.reduce,range)
    const walking=parent.visible&&walkers(dt,camera,time,prefs.reduce,range)
    tick.near=parent.visible&&(seatedGuests.near||walkers.near)
    tick.positions=parent.visible?walkers.positions:null
    return dining||walking
  }
  return tick
}
