// Hinged openings at the two public entrances to No. 17, and at No. 19.
// Doors are already held open for service. Keep handles and door leaves
// inside the jamb clearances. Dimensions use the local façade coordinates.
import * as T from 'three'
import {box,cyl,bar,PI,paint} from './core.js'
import {part,art,label,text,light,face,brass,ink,cast} from './pubJoinery.js'
import {hit,disc} from './ground.js'

export const clearPane=new T.MeshStandardMaterial({
  color:0x748380,roughness:.092,metalness:.504,envMapIntensity:1.37,
  transparent:true,depthWrite:false,opacity:.208,side:T.DoubleSide
})
clearPane.forceSinglePass=true

// Record furniture and door posts while setting them out. Resolve their
// world positions once the building is attached to its surveyed frontage.
export function stop(g,x,z,w,d,angle=0){
  const a=g.userData.innStops??=[]
  a.push({x,z,w,d,angle})
}
export function innBounds(building){
  building.updateWorldMatrix(true,true)
  building.traverse(g=>{
    if(!g.userData.innStops)return
    const t=g.matrixWorld.elements
    const a=Math.atan2(t[8],t[10]),sx=Math.hypot(t[0],t[2]),sz=Math.hypot(t[8],t[10])
    for(const {x,z,w,d,angle} of g.userData.innStops){
      const X=t[0]*x+t[8]*z+t[12],Z=t[2]*x+t[10]*z+t[14]
      if(d===undefined)disc(X,Z,w*Math.max(sx,sz))
      else hit(X,Z,w*sx,d*sz,a+angle,false)
    }
  })
}

const exitLight=new T.MeshStandardMaterial({color:0x008f44,emissive:0x00ac39,emissiveIntensity:1.32})
exitLight.userData.indoorLamp=true
function exitSign(g){
  const p=part(g,0,2.48,-.207,PI)
  box(p,cast,0,0,0,.431,.217,.109)
  box(p,exitLight,0,0,.055,.394,.183,.017)
  const chalk=paint(0xfffeed,.52)
  cyl(p,chalk,-.112,.046,.072,.015,.015,.006,8).rotation.x=PI/2
  for(const [x,y,X,Y] of [[-.121,.014,-.15,-.026],[-.12,.013,-.082,-.009],[-.082,-.009,-.064,.019],
    [-.112,.026,-.127,-.022],[-.127,-.022,-.154,-.057],[-.121,-.011,-.078,-.059],
    [-.024,.063,-.024,-.061],[.088,-.056,.088,.057],[.044,.013,.088,.057],[.132,.013,.088,.057]]){
    bar(p,chalk,[x,y,.071],[X,Y,.071],.009,5)
  }
  light(p,0,-.089,.125,.081)
}
function mat(p,w,fish){
  const tile=art('entrance/'+fish,328,157,(c,w,h)=>{
    c.fillStyle=fish?'#263236':'#4f4436';c.fillRect(0,0,w,h)
    c.strokeStyle=fish?'#ad9b68':'#c5b28e'
    c.lineWidth=2;c.strokeRect(11,9,w-22,h-18)
    text(c,fish?'SANKEY’S':'THE DUKE OF YORK',w/2,65,fish?32:22,w-55,'#ddc8a1')
    text(c,fish?'THE OLD FISH MARKET':'•   FULLER’S   •',w/2,99,13,w-81,'#d1b788')
    for(let i=0;i<80;i++){
      c.fillStyle=i%2?'#1710155f':'#91705e40'
      c.fillRect(0,i*2,w,1)
    }
  })
  const depth=fish?.58:.737
  box(p,ink,0,.048,-.46,w,.017,depth)
  label(p,tile,0,.059,-.46,w-.022,depth-.019).rotation.x=-PI/2
}

export function opening(parent,x,w,trim,fish=false){
  const g=part(parent,x,0,0)
  const jamb=fish?.183:.107,h=fish?2.974:2.921
  const clear=w-2*jamb,leaf=clear*.495
  for(const s of [-1,1]){
    const u=s*(w-jamb)*.5
    box(g,trim,u,1.46,-.008,jamb,2.923,.246)
    stop(g,u,0,jamb+.017,.313)
    box(g,trim,s*(clear*.5+.039),1.181,.113,.077,2.36,.088)
    box(g,brass,u,.167,.134,jamb-.031,.237,.021)
    const p=part(g,s*(clear*.5-.049),0,.021,-s*(fish?1.614:1.538))
    const a=-s*leaf*.5,low=fish?.736:.899
    box(p,trim,a,(low+.066)/2,0,leaf,low-.066,.087)
    for(const t of [-1,1]){
      box(p,trim,a+t*(leaf-.093)/2,(2.312+low)/2,0,.093,2.312-low,.086)
      box(p,trim,a,.481,t*.044,leaf-.122,.545,.031)
      box(p,0x192024,a,.481,t*.061,leaf-.202,.451,.016)
      box(p,brass,a,.125,t*.047,leaf-.027,.078,.013)
      const z=t*.097
      for(const dy of [-.109,.109])bar(p,brass,[-s*(leaf-.072),1.146+dy,t*.042],
        [-s*(leaf-.072),1.146+dy,z],.013,6)
      cyl(p,brass,-s*(leaf-.072),1.146,z,.017,.018,.243,8)
    }
    for(const y of [.304,1.101,2.04])cyl(p,brass,0,y,.039,.018,.018,.093,7)
    box(p,trim,a,2.293,0,leaf,.11,.094)
    face(p,clearPane,a,(2.238+low)/2,0,leaf-.176,2.242-low)
    stop(p,a,0,leaf+.028,.147)
  }
  box(g,trim,0,h-.104,-.019,w,.212,.208)
  box(g,trim,0,2.38,-.011,clear+.009,.082,.163)
  face(g,clearPane,0,(h+2.213)/2,.029,clear+.006,h-2.607)
  box(g,brass,0,.044,.143,clear+.026,.019,.053)
  if(!fish)exitSign(g)
  mat(g,clear-.071,fish)
}
