import {plank} from './timber.js'
import {exchange} from './exchange.js'
import {coachHouse} from './coachHouse.js'
import {courtyard} from './courtyard.js'
import * as T from 'three'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {sussexArms} from './sussex.js'
import {railing,planter,bench,bollard,lamp} from './furniture.js'
import {ivory,dark,iron,lead,brass,zinc,brick,render,honey,wallTile,roofTile,blockStone,masonry,
        wallFrame,elevation,slabRoof,pitched,pipe,stack,cornice,caption,plate,artwork} from './masonry.js'
import {channel,streetName,pubBoard,lampBracket,lampPost,downlight,accessCover,drain,litterBin} from './mewsDetails.js'

function picnicTable(g,x,z,seed){
  const p=place(g,group(),x,-.38,z,seed*.008)
  // Slatted picnic sets below the Sussex Arms canopy.
  for(const side of [-1,1]){
    const t=side*.512
    for(const k of [-1,1]){
      const leg=plank(p,k*.321,.363,t,.094,.085,.829,seed+side*3+k)
      leg.rotation.order='ZXY';leg.rotation.x=-PI/2;leg.rotation.z=k*.46
      cyl(p,zinc,k*.327,.384,t+side*.084,.017,.017,.105,9).rotation.x=PI/2
      cyl(p,iron,k*.327,.384,t+side*.139,.009,.009,.013,6).rotation.x=PI/2
      plank(p,k*.061+side*.582,.456,0,.116,.054,1.467,seed+k+side*7)
    }
    plank(p,0,.378,t+side*.089,.084,.101,1.374,seed+1,PI/2)
    plank(p,0,.68,t-side*.085,.079,.089,.746,seed+4,PI/2)
  }
  plank(p,0,.394,0,.083,.084,1.131,seed+2)
  for(let j=0;j<6;j++){
    plank(p,(j-2.5)*.128,.747,0,.123,.055,1.509,seed+j)
    for(const s of [-1,1])cyl(p,lead,(j-2.5)*.128,.775,s*.427,.005,.005,.003,6)
  }
  const y=.775
  cyl(p,0x68442c,.076,y+.087,.17,.082,.112,.177,10)
  cyl(p,0x442f21,.076,y+.177,.17,.106,.106,.014,10)
  const rng=random(3115+seed)
  for(let i=0;i<21;i++){
    const d=rng()*.12,a=i*2.397
    const tip=[.076+cos(a)*d,y+.204+rng()*.146,.17+sin(a)*d]
    bar(p,0x43532d,[.076,y+.15,.17],tip,.01,4)
    mesh(p,new T.IcosahedronGeometry(.037),i%4===1?0xb93d53:0x587630,...tip).scale.set(1,.72,.54)
  }
  hit(x,z,1.44,1.56,p.rotation.y)
}
function pub(g,footprints){
  place(g,sussexArms(),-18.4,-.26,66.8,PI/2)
  const pub=[[-30.4,62.9],[-18.4,62.9],[-18.4,70.7],[-30.4,70.7]]
  const rear=[[-33.7,62.07],[-30.4,62.07],[-30.4,68.28],[-33.7,68.28]]
  footprints.push(pub,rear)
  hit(-24.4,66.8,12.02,7.866)
  hit(-32.05,65.175,3.35,6.258)
  hit(-31.7,69.01,2.592,1.468)
  hit(-17.75,66.8,1.523,2.331)
  hit(-33.53,68.559,.217,.64)
  disc(-33.37,69.34,.318)
  for(const s of [-1,1]){
    hit(-14.649,66.8+s*3.72,7.57,.136)
    hit(-11.485,66.8+s*2.317,1.19,2.776)
    hit(-15.571,66.8+s*3.32,5.806,.836)
    for(const x of [-18.086,-16.142,-14.198,-12.253])disc(x,66.78+2.917*s,.115)
    disc(-12.253,66.78+s*.879,.115)
    for(const [i,k] of [[1,2.527],[2,5.206]])picnicTable(g,-18.4+k,66.8+s*2.018,s*i)
  }
}
export function mews(g,footprints,plant){
  const p=group();p.name='Sussex Mews';g.add(p)
  pub(p,footprints)
  exchange(p,footprints)
  coachHouse(p,footprints)
  courtyard(p,plant)
}
