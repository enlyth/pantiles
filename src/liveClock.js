import {Group} from 'three'

const dials=[],pending=[]

// The double-sided Pantiles clock already has a moving frame for its
// chime action. The towers only need an axle outside the masonry batch.
export function clockHands(hour,minute){
  dials.push({hour,minute})
}

export function towerHands(anchor){
  const frame=new Group()
  pending.push({matrix:anchor.matrixWorld,frame})
  return frame
}

// The town has been placed and batched before the first call. Copy each
// anchor's world transform once, without keeping the source building tree.
export function updateClocks(hour,minute,second=0,scene){
  if(scene&&pending.length){
    for(const {matrix,frame} of pending){
      frame.matrixAutoUpdate=false
      frame.matrix.copy(matrix)
      scene.add(frame)
    }
    pending.length=0
  }
  const minutes=minute+second/60
  for(const dial of dials){
    dial.hour.rotation.z=-(hour%12+minutes/60)*Math.PI/6
    dial.minute.rotation.z=-minutes*Math.PI/30
  }
}
