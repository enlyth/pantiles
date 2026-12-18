// Mixed café seating, the brick chimney breast and the window for two.
import {group,box,bar,cyl,paint,PI,sin,cos} from './core.js'
import {hattonsPoint,hattonsYaw} from './hattonsFloor.js'
import {exhibit} from './shopExhibits.js'
import {timber,mahogany,elm,turned} from './pubJoinery.js'
import {masonry} from './masonry.js'
import {print,photograph,type} from './camerasGraphics.js'
import {stockRoom} from './hattonsShop.js'
import {cup,saucer,lunch,tulips,specials} from './hattonsFood.js'
import {part,padded,oval,pin,pendant,black,ink,bronze,navy,chalk,sage,steel,porcelain,walnut,stone} from './hattonsMaterials.js'

const blue=paint(0x386176,.516),sky=paint(0x6b8790,.501)
const seat=paint(0x446066,.641),dark=paint(0x343a3c,.392,.28)
const grain=elm.clone()
grain.color.setRGB(1.885,2.716,2.803);grain.roughness=.594
function chair(g,solid,x,z,yaw,tone=blue){
  const q=part(g,x,0,z,yaw)
  solid(x,z,.487,.576,yaw)
  // Splayed legs, side stretchers, painted spindle back and a worn seat.
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const v=f===-1?.412:.958
      bar(q,tone,[s*.196,.012,-f*.209],[s*.175,v,-f*(f===1?.23:.171)],.021,6)
      pin(q,black,.196*s,.01,-.209*f,.019,.018)
    }
    bar(q,tone,[s*.188,.213,-.2],[s*.188,.213,.185],.013,6)
    box(q,tone,0,.369,s*.185,.393,.052,.037)
    box(q,tone,s*.182,.368,0,.031,.053,.368)
  }
  bar(q,tone,[-.187,.204,.131],[.187,.204,.131],.011,6)
  padded(q,tone,0,.902,-.227,.421,.107,.049).rotation.x=-.06
  box(q,tone,0,.572,-.213,.361,.041,.041)
  for(const n of [-1,0,1])bar(q,tone,[n*.081,.57,-.21],[n*.078,.864,-.222],.013,6)
  padded(q,grain,0,.425,0,.449,.053,.429)
  for(const a of [-1,1])for(const f of [-1,1])pin(q,bronze,.168*a,.45,.155*f,.005,.005)
}
function pepper(g,x,y,z){
  const q=part(g,x,y,z)
  for(const s of [-1,1]){
    const u=s*.032
    turned(q,s<0?porcelain:walnut,u,0,0,[[.001,0],[.022,.003],[.024,.013],
      [.014,.053],[.019,.079],[.017,.091]],8)
    oval(q,s<0?porcelain:walnut,u,.105,0,.022,.02,.022,true)
    pin(q,steel,u,.129,0,.005,.011)
  }
}
// On the inner face of the glass a narrow shelf carries a small arrangement.
function windowTables(g,solid){
  for(const s of [-1,1]){
    const x=s*1.879,z=-1.212
    const q=part(g,x,0,z)
    solid(x,z,.727,.768)
    pin(q,ink,0,.032,0,.293,.034)
    cyl(q,dark,0,.103,0,.141,.053,.138,12)
    pin(q,dark,0,.434,0,.046,.563)
    box(q,black,0,.689,0,.424,.059,.402)
    masonry(q,stone,0,.731,0,.718,.052,.716,1.12)
    for(const i of [-1,1])chair(g,solid,x+i*.617,z-.04*i,-i*PI/2+.046,sky)
    if(s<0){
      // Two moving cups on the window table are placed by customers.js.
      pepper(q,.046,.757,.238)
    }else{
      lunch(q,.069,.757,.004,-1.626,false)
      pepper(q,-.271,.757,.107)
    }
    timber(g,grain,x,1.165,-.176,1.981,.057,.278)
    for(const j of [-1,1]){
      box(g,ink,x+j*.641,1.056,-.076,.029,.178,.026)
      bar(g,ink,[x+j*.641,.994,-.078],[x+j*.641,1.14,-.261],.011,6)
    }
    if(s<0)tulips(g,x-.03,1.197,-.187,5,3)
    else{
      photograph(part(g,x-.334,1.342,-.165,-.21),0,0,0,.37,.287,3)
      tulips(g,x+.417,1.197,-.17,4,7)
    }
    pendant(g,x,2.31,-1.338,0,1.331)
  }
}
function refectory(g,solid){
  // Upholstered bench fitted into the wall left of the serving counter.
  box(g,navy,-2.557,.219,-4.412,.57,.425,4.376)
  box(g,ink,-2.287,.07,-4.412,.047,.13,4.349)
  box(g,blue,-2.835,.632,-4.419,.089,.842,4.401)
  solid(-2.575,-4.417,.647,4.42)
  for(let k=0;k<5;k++){
    const z=-2.667-k*.874
    padded(g,seat,-2.538,.453,z,.571,.131,.87)
    padded(g,seat,-2.741,.768,z,.161,.583,.869).rotation.z=.152
    for(const a of [-1,1])pin(g,bronze,-2.664,.746,z+.211*a,.012,.012).rotation.z=PI/2
  }
  for(const [j,z] of [-2.582,-3.819,-5.135,-6.184].entries()){
    const p=part(g,-2.597,.719,z,.056*(j-1))
    padded(p,j%2?0x96554a:0xada178,0,0,0,.185,.412,.442).rotation.z=.31
    pin(p,bronze,.104,.001,0,.016,.011).rotation.z=PI/2
  }
  const w=.891,d=1.412
  for(const [j,z] of [-3.27,-5.495].entries()){
    const x=-1.935,q=part(g,x,0,z)
    solid(x,z,w+.044,d+.046)
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        timber(q,mahogany,s*.363,.369,t*.595,.067,.738,.064)
        box(q,ink,s*.363,.024,t*.595,.072,.047,.071)
      }
      timber(q,elm,0,.647,s*.595,.727,.119,.041)
      timber(q,elm,s*.36,.635,0,.052,.124,1.178)
      chair(g,solid,-1.223,z+s*.391,-PI/2+.051*s,j===0?blue:sky)
    }
    for(let i=0;i<4;i++)timber(q,grain,(i-1.5)*w/4,.74,0,w/4-.003,.058,d,0,j+i)
    if(j===0){
      lunch(q,.086,.771,.254,1.525)
      saucer(q,.151,.771,-.381,.96)
      specials(q,-.077,.771,-.279,-1.715)
    }else{
      lunch(q,-.143,.771,-.227,-1.611,false)
      specials(q,.178,.771,.29,1.591)
      saucer(q,-.217,.771,.343,-1.417)
    }
    tulips(q,-.231,.771,.026,3,6+j)
    pepper(q,.113,.772,.012)
    pendant(g,x,2.274,z,1,1.946)
  }
  // A short picture rail, prints and the chalk lunch board.
  const wall=part(g,-2.91,0,-5.773,PI/2)
  photograph(wall,-.37,1.931,0,.653,.521,5)
  photograph(wall,-.37,2.516,0,.661,.468,4)
  photograph(wall,.363,2.157,0,.655,.612,1)
  timber(wall,elm,0,1.519,.031,1.531,.055,.131)
  const board=part(g,-2.855,2.028,-7.089,PI/2)
  timber(board,elm,0,0,0,.97,1.251,.093)
  print(board,'hattons chalk',0,0,.048,.884,1.16,337,444,(c,w,h)=>{
    c.fillStyle='#293231';c.fillRect(0,0,w,h)
    type(c,'Today’s specials',w/2,53,44,'#f0e8d6',w*.924,'Georgia','italic')
    type(c,'✦  LUNCH  ✦',w/2,114,24,'#ddc191',w*.72,'Georgia')
    for(const [i,v] of ['Minestrone','Cheese toastie','Tuna sandwich','Avocado toast'].entries()){
      type(c,v,w/2,162+i*49,34,'#fff3da',w*.859,'Georgia','italic')
    }
    type(c,'Coffee  •  Cakes',w/2,385,31,'#e5c289',w*.865,'Georgia')
    c.strokeStyle='#d8c593';c.lineWidth=2
    for(const y of [84,342]){c.beginPath();c.moveTo(49,y);c.lineTo(288,y);c.stroke()}
  })
  for(let j=0;j<2;j++)photograph(part(g,-2.914,0,-2.13,PI/2),j===1?.424:-.42,2.139,0,.756,.607,j+2)
}
function barSeat(g,solid,x,z){
  const q=part(g,x,0,z)
  solid(x,z,.432,.433)
  for(let j=0;j<4;j++){
    const a=j*PI/2+.761,b=a+PI/2
    bar(q,bronze,[.213*cos(a),.019,.213*sin(a)],[.135*cos(a),.616,.135*sin(a)],.012,7)
    pin(q,black,.212*cos(a),.012,.212*sin(a),.018,.021)
    bar(q,bronze,[.187*cos(a),.222,.187*sin(a)],[.187*cos(b),.222,.187*sin(b)],.009,6)
  }
  pin(q,black,0,.61,0,.164,.034)
  cyl(q,grain,0,.649,0,.169,.191,.055,18)
}
function clock(g,x,y,z,r,digits,hands){
  const q=part(g,x,y,z)
  cyl(q,dark,0,0,0,r,r,.091,28).rotation.x=PI/2
  cyl(q,steel,0,0,.047,r*.941,r*.941,.026,28).rotation.x=PI/2
  print(q,'hattons wall clock'+digits,0,0,.062,r*1.801,r*1.801,208,208,(c,W)=>{
    c.translate(104,104)
    c.fillStyle='#f6ecd4';c.beginPath();c.arc(0,0,102,0,2*PI);c.fill()
    for(let i=0;i<60;i++){
      const u=2*PI*i/60
      if(i%5===0&&digits)type(c,i===0?'12':String(i/5),sin(u)*74,-cos(u)*74,23,'#242622',31,'Georgia','bold')
      c.fillStyle='#443530';c.save();c.rotate(u)
      c.fillRect(-1,-99,i%5===0?3:2,i%5===0?9:4);c.restore()
    }
  })
  for(const [h,a] of [[.481,1.179+(r<.17?-1:0)],[.721,-.762]]){
    const axle=part(hands,x,y,z+.066)
    box(axle,ink,0,h*r/2,0,.011,h*r,.005)
    axle.rotation.z=a
  }
  pin(q,bronze,0,0,.071,r*.059,.01,true)
}
function coffeeBar(g,solid){
  const q=part(g,2.891,0,-4.872,-PI/2)
  const w=2.697
  solid(2.644,-4.872,.598,w+.083)
  timber(q,grain,0,.968,.231,w,.073,.516)
  for(const x of [-1.16,0,1.16]){
    box(q,black,x,.733,.023,.041,.434,.054)
    bar(q,black,[x,.536,.042],[x,.927,.432],.016,6)
  }
  for(const x of [-.858,0,.853])barSeat(g,solid,1.984,-4.872+x)
  saucer(q,.949,1.008,.237,0)
  specials(q,.573,1.008,.277,.053)
  pepper(q,.264,1.01,.081)
  tulips(q,-.573,1.009,.133,4,3)
  const hands=group()
  clock(q,-1.026,2.071,.04,.214,true,hands)
  clock(q,-.462,2.254,.047,.258,true,hands)
  clock(q,.012,2.111,.059,.151,false,hands)
  const initial=hands.children.map(a=>a.rotation.z)
  const delay=.23,turn=1.2
  exhibit(q,hands,{
    map:['Wind the clocks',...hattonsPoint(.892,-5.334),hattonsYaw,.307,'Hattons'],
    point:[-.462,2.207,.111],radius:.59,duration:turn+2*delay,
    sound({tone,noise}){
      for(let j=0;j<3;j++){
        for(let k=0;k<9;k++)noise(delay*j+.092*k,k%2?2180:1740,.046,.058)
        const hz=392*2**([0,4,7][j]/12)
        tone(delay*j+1,hz,hz,.74,.071)
      }
    },
    move(t,reverse,reduce){
      hands.children.forEach((axle,i)=>{
        const u=Math.max(0,Math.min(1,(t-delay*Math.floor(i/2))/turn))
        const phase=reduce?Number(u>.5):u*u*(3-2*u)
        axle.rotation.z=initial[i]-phase*(i%2?2*PI:PI/6)
        if(t>=turn+2*delay)initial[i]=axle.rotation.z
      })
    }
  })
  const rack=part(q,.802,1.982,.004)
  for(const a of [-1,1])box(rack,black,.495*a,0,.031,.024,1.223,.052)
  for(let j=0;j<5;j++){
    const y=(j-2)*.244
    bar(rack,black,[-.51,y+.102,.059],[.51,y+.102,.059],.009,6)
    for(let k=0;k<5;k++){
      const x=(k-2)*.192
      bar(rack,ink,[x,y+.102,.051],[x,y+.089,.164],.007,6)
      const t=part(rack,x,y+.023,.11)
      t.rotation.z=PI/2+.034*k
      cup(t,0,0,0,j===1&&k===3?sage:porcelain)
    }
  }
  pendant(g,1.954,2.418,-4.751,1,1.47)
}
export function diningRoom(g,solid){
  windowTables(g,solid)
  refectory(g,solid)
  coffeeBar(g,solid)
  stockRoom(g,solid)
}
