// Fast, renderer-free regression for sustained input along a wall, around
// its rounded ends and past a bollard. A stationary player can satisfy every
// clearance assertion, so require actual progress on *every* glancing step.
import assert from 'node:assert/strict'
import {navigation} from '../src/navigation.js'

const angles=[0,Math.PI/2,.053,.349,-.719,-1.305,2.494]
const boxes=angles.map((a,i)=>({x:-65+i*21,z:10,w:1.74,d:.86,c:Math.cos(a),s:Math.sin(a)}))
const posts=angles.map((a,i)=>({x:-65+i*21,z:32,r:.135}))
const route=navigation(boxes,posts)
let paths=0,count=0,minProgress=1
for(const box of boxes){
  const {s,c,x,z,w,d}=box
  function glide(start,along,normal,step,inward){
    const p={...start}
    const dx=step*(along.x-inward*normal.x),dz=step*(along.z-inward*normal.z)
    paths++
    for(let i=0;i<90;i++){
      const {x,z}=p
      route.move(p,dx,dz)
      const vx=p.x-x,vz=p.z-z
      const progress=(vx*along.x+vz*along.z)/step
      assert(progress>.869,`Lost tangent at ${x},${z} moving ${dx},${dz}`)
      assert(route.clearance(p.x,p.z)>=.235-1e-7)
      assert(Math.hypot(vx,vz)<=Math.hypot(dx,dz)+1e-7)
      minProgress=Math.min(minProgress,progress)
      count++
    }
  }
  for(const sign of [-1,1])for(const side of [-1,1]){
    const along={x:sign*c,z:-sign*s},normal={x:side*s,z:side*c}
    for(const [step,inward] of [[.052,.004/.052],[.052,.0065/.052],[.052,.012/.052],
      [.05,.019/.05],[.045,.026/.045],[.007,.01],[.033,.1],[.068,.2],[.105,.4]]){
      for(const u of [w,w-.21]){
        glide({x:x+along.x*u+normal.x*(d+.235),z:z+along.z*u+normal.z*(d+.235)},along,normal,step,inward)
      }
      glide({x:x+normal.x*.37,z:z+22+normal.z*.37},along,normal,step,inward)
    }
  }
}
console.log({paths,count,minProgress})

// The visitor can run into a pedestrian head-on, glance past their
// shoulder or step away if the people setting changed mid-stride.
const person={x:0,z:0},people=[person],p={x:-1,z:0}
route.move(p,2,0,people)
assert(Math.abs(p.x+.495)<1e-7)
route.move(p,.3,.3,people)
assert(p.z>.28&&Math.hypot(p.x,p.z)>=.495-1e-7)
person.x=p.x+.1
person.z=p.z
const start=p.x
route.move(p,-.6,0,people)
assert(Math.abs(p.x-start+.6)<1e-7)
route.move(p,1,0)
assert(p.x>person.x)
