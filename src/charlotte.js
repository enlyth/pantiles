// Charlotte’s in the Pantiles, Cadena House. All local dimensions start at
// the centre of the shopfront, with negative z running toward London Road.
import {PI,mesh,box,cyl,bar,buffers,random} from './core.js'
import {masonry} from './masonry.js'
import {part,timber,light,face,ink,steel,brass} from './pubJoinery.js'
import {charlotteX,charlotteZ,charlotteYaw,charlotteLevel,charlotteWidth,charlotteHeight,
  threshold,stair,landing,rise} from './charlotteFloor.js'
import {midnight,indigo,green,whiteLight,glow,gold,pearl,plaster,oak,tile,glass,contact,obstacle,reset} from './charlotteMaterials.js'
import {mark,fascia,welcome} from './charlotteArt.js'
import {counter} from './charlotteBar.js'
import {dining} from './charlotteDining.js'

const half=charlotteWidth/2
const h=(u,v)=>charlotteHeight(u,v)-charlotteLevel
function paving(g,x0,x1,z0,z1,m,planks=false){
  const positions=[],uv=[],shades=[],indices=[],r=random(157)
  function point(x,z,u,v,tint){
    const y=(z1===landing?rise:h(x,z))+.006
    positions.push(x,y,z);uv.push(u,v)
    const t=contact(x,z)*tint
    shades.push(t,t,t)
  }
  if(planks){
    // A herringbone field in plank units. A run along x alternates with
    // a run along z, sharing the diagonal formed by their cut ends.
    const size=.128,n=5
    for(let j=Math.floor(z0/size)-n;j<=z1/size;j++)for(let i=-9;i<=15;i++){
      for(const side of [false,true]){
        const x=(j+2*i*n+(side?2*n-1:0))*size,z=j*size
        const a=Math.max(x0,x+.0016),b=Math.min(x1,x+(side?1:n)*size-.0016)
        const l=Math.max(z0,z+.0016),d=Math.min(z1,z+(side?n:1)*size-.0016)
        if(a>=b||l>=d)continue
        const u=r(),v=r(),tint=.881+r()*.233,k=positions.length/3
        for(const [p,q] of [[a,l],[a,d],[b,d],[b,l]])
          point(p,q,u+(side?q:p)*.53,v+(side?p:q)*.49,tint)
        indices.push(k,k+1,k+2,k,k+2,k+3)
      }
    }
    const level=(z1===landing?rise:0)
    box(g,0x55392d,(x0+x1)*.5,level-.048,(z0+z1)*.5,x1-x0,.093,z1-z0)
  }else{
    const nx=Math.ceil((x1-x0)/.119),nz=Math.ceil((z1-z0)/.119)
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz,k=positions.length/3
      const spacing=m===tile?.719:1.694
      point(x,z,x/spacing,-z/spacing,1)
      if(i&&j)indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
    }
  }
  mesh(g,buffers(positions,indices,uv,null,shades),m)
}
function floors(g){
  paving(g,-4.746,.681,stair,0,tile)
  paving(g,.681,4.746,-threshold,0,oak)
  paving(g,.681,4.746,stair,-threshold,oak,true)
  paving(g,1.212,4.746,-12.743,stair,oak,true)
  paving(g,-4.746,-.375,landing+.034,stair,oak,true)
  paving(g,-4.746,1.212,-12.743,landing,oak,true)
  box(g,0x3d2922,-1.721,.436,-10.093,5.949,1.135,5.208)
  for(const [u,v,y,b,d] of [[.682,(stair-threshold)/2,.014,.017,-stair-threshold],
    [-2.583,stair,.014,3.824,.017],[.374,landing,rise+.008,1.538,.033]])
    box(g,gold,u,y,v,b,.009,d)
  // Brass threshold laid over the slope from the arcade.
  const sill=box(g,brass,0,h(0,-.091)+.013,-.091,1.925,.013,.103)
  sill.rotation.x=.099;sill.rotation.z=-.0155
  reset()
}
function door(g,s){
  const u=s*.986,y=h(u,0)
  // Leaves stand clear of the arcade and the window seats.
  const p=part(g,u,y+.062,.024,s*1.687)
  const q=part(p,-s*.472,0,0)
  obstacle(s*1.04,.495,.092,.966,-s*.116)
  for(const k of [-1,1]){
    box(q,green,k*.418,1.189,0,.111,2.378,.075)
    box(q,green,0,1.21+k*1.108,0,.864,.175,.074)
    box(q,gold,k*.359,1.233,.015,.013,2.142,.054)
    box(q,gold,0,1.238+k*1.032,.017,.723,.014,.054)
    const x=-s*.411
    for(const y of [.931,1.339])bar(q,gold,[x,y,0],[x,y,k*.119],.013)
    bar(q,brass,[x,.844,k*.113],[x,1.406,k*.113],.017,10)
    box(q,steel,0,.074,k*.043,.819,.102,.009)
  }
  face(q,glass,0,1.182,0,.74,2.161)
  box(q,green,0,.416,0,.761,.104,.071)
  for(const y of [.325,1.194,2.153])cyl(q,brass,s*.473,y,0,.016,.016,.108,8)
}
function storefront(g){
  const top=3.473,inside=1.01
  box(g,green,0,3.143,-.016,charlotteWidth,.771,.258)
  box(g,green,0,3.047,.103,charlotteWidth-.132,.402,.051)
  for(const [y,z,h,d] of [[2.684,.046,.124,.218],[2.754,.097,.043,.176],
      [2.837,.146,.059,.112],[3.276,.106,.043,.182],[3.34,.141,.079,.179],[3.442,.076,.091,.273]])
    box(g,green,0,y,z,charlotteWidth-.024,h,d)
  box(g,gold,0,2.797,.157,charlotteWidth-.053,.014,.023)
  box(g,pearl,0,2.833,-.191,.432,.175,.062)
  box(g,green,0,2.541,-.014,2.103,.211,.081)
  for(const s of [-1,1]){
    const x0=inside+.097,x1=half-.206,u=s*(x0+x1)*.5,w=x1-x0
    obstacle(s*(inside+half)*.5,0,half-inside,.265)
    box(g,green,u,.012,-.007,w+.12,.548,.181)
    box(g,pearl,u,.321,-.13,w+.046,.096,.338)
    box(g,green,u,.296,.048,w+.026,.098,.235)
    box(g,gold,u,.349,.079,w*.994,.017,.041)
    for(const x of [s*(inside+.043),s*(half-.121)]){
      const width=Math.abs(x)<2?.174:.257
      box(g,green,x,1.472,.032,width,3.416,.252)
      box(g,green,x,1.459,.173,width*.746,2.241,.045)
      for(const y of [.222,2.617,2.678])box(g,green,x,y,.052,width+.076,.073,.302)
      box(g,gold,x,1.472,.197,.021,2.105,.015)
    }
    // A full shop pane with two narrow glazed return lights above.
    face(g,glass,u,1.491,-.016,w+.037,2.318)
    for(const k of [-1,1])box(g,green,u+k*w*.5,1.456,-.013,.056,2.352,.129)
    box(g,green,u,2.366,-.021,w,.062,.143)
    for(const k of [-1,0,1])box(g,green,u+k*w*.25,2.535,-.021,.036,.293,.086)
    mark(g,u,1.633,.009,.914)
    door(g,s)
  }
  fascia(g)
  welcome(g)
}
function shell(g){
  const width=charlotteWidth
  for(const k of [-1,1]){
    masonry(g,plaster,k*(half-.087),1.761,-6.445,.174,4.213,12.883)
    obstacle(k*(half-.092),-6.415,.185,12.879)
    timber(g,pearl,k*(half-.191),.078,-6.468,.059,.186,12.713)
  }
  masonry(g,plaster,0,1.714,-12.751,width,4.306,.213)
  obstacle(0,-12.76,width,.232)
  // Dividing wall between the pale banquette and the blue staircase.
  box(g,pearl,1.213,1.767,-9.048,.181,3.688,7.452)
  obstacle(1.212,-9.06,.229,7.476)
  // Frosted privacy glazing on the rear wall is enclosed by the shell.
  box(g,indigo,-1.746,2.32,-12.571,5.834,2.627,.125)
  box(g,indigo,-4.622,2.32,-10.028,.092,2.635,5.258)
  box(g,indigo,1.095,1.784,-9.009,.088,3.652,7.31)
  for(let i=0;i<163;i++){
    const v=-5.38-.0445*i
    box(g,midnight,1.037,1.801,v,.043,3.623,.021)
  }
  for(let j=0;j<5;j++)box(g,midnight,1.085+j*.034,1.782,-5.303,.018,3.611,.042)
  // Throw a shallow white plaster beam between the public rooms. The
  // stepped rear ceiling retains 2.56 m of headroom at the upper landing.
  masonry(g,plaster,0,3.632,-3.781,width,.182,7.62)
  masonry(g,plaster,2.947,3.634,-10.056,3.75,.19,5.196)
  box(g,midnight,-1.739,3.63,-10.051,5.889,.186,5.214)
  box(g,pearl,0,3.404,-.226,width,.232,.468)
  box(g,pearl,0,3.374,-5.359,width,.337,.294)
  box(g,pearl,2.991,3.278,-8.941,3.405,.528,.357)
  for(const u of [1.389,4.528]){
    box(g,pearl,u,1.548,-8.939,.225,3.108,.345)
    obstacle(u,-8.939,.231,.351)
  }
  // Short proscenium in front of the mirror and the entrance to Eden.
  box(g,pearl,1.247,1.618,-5.363,.249,3.248,.271)
  obstacle(1.247,-5.363,.246,.276)
  box(g,indigo,-1.724,3.521,-7.504,5.592,.129,.158)
}
function stairs(g){
  const l=-.381,r=1.068,w=r-l,n=6,d=(stair-landing)/n
  for(let i=0;i<n;i++){
    const y=rise*(i+.5)/n,v=stair-(i+.5)*d
    box(g,oak,(l+r)*.5,(y-.14)/2,v,w,y+.14,d+.002)
    timber(g,oak,(l+r)*.5,y-.017,v,w+.006,.044,d+.021,0,i)
    box(g,gold,(l+r)*.5,y-.002,v+d*.5-.013,w-.014,.006,.012)
  }
  // Bookend to the terrace with a warm brass handrail and narrow pickets.
  box(g,pearl,-2.499,.824,landing-.053,4.311,1.679,.169)
  obstacle(-2.518,landing-.023,4.357,.194)
  obstacle(l-.045,(stair+landing)/2,.119,stair-landing+.205)
  const y=t=>.897+rise*t
  for(let j=0;j<=15;j++){
    const t=j/15,v=stair+(landing-stair)*t
    cyl(g,gold,l,.405+rise*t,v,.014,.014,1.003,9)
  }
  bar(g,brass,[l,y(0),stair],[l,y(1),landing],.028,12)
  for(let i=0;i<3;i++)cyl(g,gold,l,1.481,landing-i*.129,.015,.015,.913,8)
  bar(g,gold,[l,y(1),landing],[l,y(1),landing-.267],.026)
  // Tall opal bars step up the fluted wall in line with the oak treads.
  for(let i=0;i<7;i++){
    const v=-5.86-i*.483,h=1.642+Math.min(i,4)*.231
    box(g,gold,.994,h,v,.071,.634,.041)
    cyl(g,whiteLight,.92,h,v,.022,.022,.438,10)
    for(const k of [-1,1]){
      cyl(g,brass,.92,h+k*.231,v,.028,.028,.043,10)
      bar(g,brass,[.92,h+k*.231,v],[.996,h+k*.231,v],.011)
    }
    light(g,.828,h,v,.407)
  }
}
function tracks(g){
  for(const [u,z,len,n,h,power,dark] of [[-.506,-2.771,4.755,4,3.502,1.43],
    [3.961,-2.739,4.713,3,3.493,1.09],[-2.608,-10.676,3.31,3,3.493,.734,true],
    [.039,-10.393,3.583,3,3.496,.713,true]]){
    const finish=dark?ink:pearl
    box(g,finish,u,h,z,.051,.076,len)
    for(let i=0;i<n;i++){
      const v=z+len*((i+.5)/n-.5)
      const q=part(g,u,h-.081,v)
      q.rotation.z=.317*(i%2?1:-1)
      cyl(q,finish,0,0,0,.042,.042,.148,11)
      cyl(q,whiteLight,0,-.075,0,.033,.033,.006,11)
      light(q,0,-.17,0,power)
    }
  }
}
export function charlotte(parent){
  const g=part(parent,charlotteX,charlotteLevel,charlotteZ,charlotteYaw)
  g.name='Charlotte’s — Cadena House'
  shell(g)
  storefront(g)
  stairs(g)
  tracks(g)
  counter(g)
  dining(g)
  floors(g)
}
