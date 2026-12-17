// The Upper Walk café screens are loose furniture. Keep the full length
// of the colonnade and the approaches to the steps and deli unobstructed.
import * as T from 'three'
import {cyl,group,paint,place,random} from './core.js'
import {ground,hit} from './ground.js'
import {artwork,zinc,brass} from './masonry.js'
import {cafe} from './furniture.js'
import {clockTerrace} from './clockTerrace.js'
import {folded,windbreak} from './duke.js'

const navy=0x192943,silver=paint(0xb3a99a,.32,.56)
const patterns=new Map()
function banner(kind){
  if(patterns.has(kind))return patterns.get(kind)
  const wine=kind==='wine',deli=kind==='hattons'
  const fabric=artwork(760,320,(c,w,h)=>{
    const rnd=random(304)
    c.fillStyle=wine?'#b2a593':deli?'#152442':'#342e2a';c.fillRect(0,0,w,h)
    c.strokeStyle='#f6f1db42';c.lineWidth=1.2;c.setLineDash([5,4])
    for(const inset of [6,11])c.strokeRect(inset,inset,w-inset*2,h-inset*2)
    c.setLineDash([]);c.textAlign='center'
    c.strokeStyle=c.fillStyle=wine?'#211d1b':'#f8f6ef'
    function line(text,y,size,spacing,width=.91){
      c.font=size+'px Georgia, serif';c.letterSpacing=spacing+'px'
      c.fillText(text,w*.5,y,w*width)
    }
    if(deli){
      // Hand-lettered H and the two fine strokes on the crossbar.
      c.lineWidth=3
      c.beginPath()
      c.moveTo(353,65);c.bezierCurveTo(389,15,309,31,315,86)
      c.bezierCurveTo(320,125,463,64,440,32)
      c.bezierCurveTo(413,-2,393,164,434,136)
      c.bezierCurveTo(449,124,432,93,382,93)
      c.bezierCurveTo(242,93,288,208,341,119)
      c.bezierCurveTo(367,75,367,39,396,32)
      c.stroke()
      line('HATTONS',214,57,9)
      line('DELI & LIFESTYLE STORE',253,21,4)
    }else if(wine){
      line('WR',204,210,-49)
      line('The Wine Rooms',258,44,2)
    }else{
      c.font='bold 47px Arial, sans-serif';c.letterSpacing='3px'
      c.fillText('THE PANTILES CAFÉ',150,w*.79)
      c.font='bold 32px Arial, sans-serif'
      c.fillText('AND BAR',206,w*.54)
    }
    for(let i=0;i<22600;i++){
      c.fillStyle=rnd()>.5?'#ffffff0e':'#09070315'
      c.fillRect(w*rnd(),h*rnd(),rnd()*4,1)
    }
  })
  fabric.roughness=.93
  patterns.set(kind,fabric)
  return fabric
}

function screens(g,from,to,z,kind,n){
  const span=(to-from)/n,mat=banner(kind)
  for(let j=0;j<=n;j++){
    const x=from+span*j
    const p=place(g,group(),x,ground(x,z)-.004,z)
    cyl(p,zinc,0,.023,0,.164,.133,.046,16)
    cyl(p,silver,0,.068,0,.06,.028,.062,12)
    cyl(p,silver,0,.48,0,.022,.022,.84,10)
    cyl(p,silver,0,.891,0,.036,.028,.043,10)
    for(const h of [.223,.782])cyl(p,brass,0,h,0,.029,.029,.041,9)
    if(!j)continue
    const a=x-span,y=ground(a,z),dy=ground(x,z)-y
    const q=place(g,group(),x-span*.5,y+dy*.5,z)
    q.rotation.z=Math.atan2(dy,span)
    windbreak(q,-span*.5,span*.5,mat)
    // The reverse is unprinted. A second facing stops the words reading
    // backwards while walking under the colonnade.
    const reverse=q.children[0].clone()
    reverse.material=paint(kind==='wine'?0x938877:kind==='hattons'?0x17243c:0x342e29,.92).clone()
    reverse.material.side=T.BackSide
    reverse.position.z=-.006
    q.add(reverse)
  }
  hit((from+to)/2,z,to-from+.172,.155,0,false)
}

export function cafeTerrace(g,prop){
  clockTerrace(g,prop)
  screens(g,12.22,15.46,-3.334,'cafe',2)
  screens(g,16.34,19.24,-3.275,'wine',2)
  screens(g,20.46,22.34,-3.396,'hattons',1)
  screens(g,23.87,25.78,-3.442,'hattons',1)
  // Two folded umbrellas leave a clear view through to the marble counter.
  // A smaller pair of chairs sits against the front window.
  for(const [x,z,a,seed,umbrella,deli,furled] of [
    [8.89,-4.81,.18,103,true],[11.018,-4.744,1.35,107],
    [13.21,-4.82,.246,112,true],[15.136,-4.85,1.32,115],
    [17.88,-4.747,-.33,119,false,false,true],
    [21.536,-4.81,.093,123,false,true,true],[24.79,-4.907,-.114,133,true,true],
    [21.31,-9.19,.03,137,false,true]
  ]){
    const o=cafe({umbrella:!!umbrella,seed,color:x===8.89?0x187258:deli?navy:0x293449,deli,pair:x===24.79?1:undefined})
    if(furled)folded(o.children[0],paint(navy,.93),paint(0x19253b,.67))
    prop(o,x,z,.84,a)
  }
}
