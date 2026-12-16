// Draw the green script, loyalty cards, window roundels and point-of-sale
// print on the existing shop atlas. No source photographs are embedded.
import {PI,box,bar,group,random} from './core.js'
import {part,timber,elm,brass,ink} from './pubJoinery.js'
import {print,type} from './camerasGraphics.js'

const green='#09663f',ivory='#fff2d4'
function round(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
export function script(c,x,y,width,col=green){
  c.save()
  c.translate(x,y);c.scale(width/266,width/266)
  c.lineWidth=10.4;c.strokeStyle=c.fillStyle=col;c.lineCap='round';c.lineJoin='round'
  c.translate(-122,-25)
  c.transform(1,0,-.243,1,9,0)
  const line=points=>{
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=6)c.bezierCurveTo(...points.slice(i,i+6))
    c.stroke()
  }
  line([36,3,12,-1,5,24,6,50,6,79,48,63,45,22,45,3,34,-1,27,9])
  line([31,37,31,68,56,56,60,44])
  line([91,24,75,9,58,28,58,47,58,71,88,54,91,27,91,16,91,8,92,1])
  line([92,1,92,46,84,75,108,48,161,20,121,11,112,31,89,74,145,65,151,43])
  line([154,22,144,80,181,60,184,22,184,68,186,95,164,94,142,88,169,70,189,64,208,54,213,36,227,21])
  line([227,21,225,32,250,60,216,60,201,57,222,44,233,54,243,62,250,56,255,51])
  line([202,6,217,0,214,19,202,20])
  c.restore()
}
export function roundel(p,x,y,z,w){
  print(p,'Odey window roundel',x,y,z,w,w,210,210,(c,W,H)=>{
    round(c,W/2,H/2,102,ivory);script(c,W/2,H*.466,162)
  })
}
export function logo(p,x,y,z,w,h,reverse=false){
  print(p,'odey script '+[w,h,reverse],x,y,z,w,h,362,148,(c,W,H)=>{
    if(!reverse){c.fillStyle=ivory;c.fillRect(0,0,W,H)}
    script(c,W*.493,H*.448,295,reverse?ivory:green)
  })
}
function buddies(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r,r)
  const pine='#3d9251'
  c.lineWidth=4;c.strokeStyle=ivory
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      c.beginPath();c.moveTo(53*s+t*13,30);c.lineTo(58*s+t*22,74)
      c.lineTo(58*s+t*22+s*18,79);c.stroke()
      c.beginPath();c.moveTo(74*s,16);c.lineTo(99*s,-16);c.stroke()
      round(c,99*s,-19,7,ivory)
    }
  }
  c.save();c.rotate(-.167)
  round(c,-41,-6,46,pine);round(c,-41,-15,44,ivory);round(c,-41,-16,11,pine)
  for(let i=0;i<16;i++){
    const v=i*.393
    round(c,-41+26*Math.cos(v),-16+26*Math.sin(v),2.23,pine)
  }
  c.restore()
  c.fillStyle=pine
  c.beginPath();c.moveTo(14,-48);c.lineTo(87,-48);c.lineTo(77,39);c.lineTo(25,39);c.closePath();c.fill()
  c.fillStyle=ivory;c.fillRect(11,-53,79,11);c.fillRect(16,-60,69,8);c.fillRect(21,-22,63,37)
  for(const s of [-1,1])round(c,50+12*s,-8,4,pine)
  c.strokeStyle=pine;c.beginPath();c.arc(50,-1,8,.2,2.94);c.stroke()
  c.restore()
}
export function odeyBoard({seed=466}={}){
  const q=group()
  q.name='Odey’s chalkboard'
  q.userData.feet=[.299,.244,-.003]
  for(const s of [-1,1]){
    const p=part(q,0,.512,0,s>0?0:PI)
    p.rotation.order='YXZ'
    p.rotation.x=-.23
    for(const t of [-1,1]){
      timber(p,elm,t*.299,0,.127,.047,1.105,.05)
      timber(p,elm,0,t*.434+.051,.127,.602,.048,.046)
      if(s>0)bar(q,brass,[t*.311,.518,-.123],[t*.311,.518,.123],.008,6)
    }
    box(p,ink,0,.054,.111,.585,.849,.034)
    print(p,'Odey A board',0,.051,.133,.542,.811,289,429,(c,w,h)=>{
      c.fillStyle='#22272a';c.fillRect(0,0,w,h)
      script(c,w/2,55,199,'#f3f3e8')
      buddies(c,144,207,.837)
      type(c,'COFFEE SHOP',w/2,310,34,ivory,w-47,'Arial','900')
      type(c,'&  BAR',w/2,350,34,ivory,w-62,'Arial','900')
      type(c,'O P E N   T I L L   L A T E',w/2,391,13,'#b5ce97',w-59,'Arial','bold')
      const r=random(seed)
      for(let k=0;k<11000;k++){
        c.fillStyle=r()<.5?'#0000000c':'#fffee414';c.fillRect(r()*w,r()*h,1.3,1.3)
      }
    })
  }
  bar(q,brass,[-.333,1.023,0],[.333,1.023,0],.018)
  return q
}
export function loyalty(g,x,y,z,a=0,back=false){
  const q=part(g,x,y,z,a)
  box(q,0xf4e6c2,0,.002,0,.057,.003,.087)
  print(q,'Odey loyalty '+back,0,.0041,0,.057,.087,106,162,(c,w,h)=>{
    c.fillStyle=ivory;c.fillRect(0,0,w,h)
    if(back){
      type(c,'C O L L E C T   9   S T A M P S',w/2,19,10,green,w-11,'Arial','bold')
      for(let i=0;i<9;i++){
        const x=21+i%3*32,y=49+Math.floor(i/3)*36
        round(c,x,y,14,green);round(c,x,y,12,ivory)
        type(c,'0'+(i+1),x,y,12,green,23)
      }
    }else{
      script(c,53,27,85);buddies(c,53,79,.346)
      type(c,'LOYALTY',w/2,124,14,green,87,'Georgia','bold')
      type(c,'C A R D',w/2,141,13,green,74,'Georgia','bold')
    }
  }).rotation.x=-PI/2
}
const drinks=[['COFFEE',['Espresso','Americano','Cortado','Flat white','Cappuccino','Latte','Mocha']],
  ['TEA',['English breakfast','Earl Grey','Peppermint','Chamomile']],
  ['FROM THE BAR',['Draught lager','Pale ale','Cider','Spritz','Gin & tonic','House wines']],
  ['TO EAT',['Breakfast bagel','Salmon & lemon','Sausage roll','Counter bakes']]]
export function menu(g,x,y,z,a=0){
  const q=part(g,x,y,z,a)
  box(q,ink,0,.004,0,.159,.008,.219)
  print(q,'Odey table menu',0,.0085,0,.151,.211,222,310,(c,w,h)=>{
    c.fillStyle='#faebd7';c.fillRect(0,0,w,h);script(c,w/2,28,117)
    for(const [i,[name,items]] of drinks.entries()){
      const x=i<2?56:163,y=i%2===0?72:199
      type(c,name,x,y,15,green,94,'Georgia','bold')
      for(const [j,t] of items.entries())type(c,t,x,y+17+14*j,10,green,93,'Arial','bold')
    }
    type(c,'4 8   •   T H E   P A N T I L E S',w/2,h-19,8,green,w-33)
  }).rotation.x=-PI/2
}
export function specials(g,x,y,z){
  const q=part(g,x,y,z)
  box(q,ink,0,0,0,.854,1.142,.033)
  print(q,'Odey specials',0,0,.019,.792,1.083,316,431,(c,w,h)=>{
    c.fillStyle=ivory;c.fillRect(0,0,w,h)
    script(c,w/2,48,183)
    type(c,'C O F F E E   S H O P    &    B A R',w/2,95,11,green,w-38,'Arial','bold')
    c.fillStyle=green;c.fillRect(21,112,w-42,2)
    type(c,'LUNCH',w/2,146,30,green,w-49,'Georgia','bold')
    for(const [i,t] of ['Breakfast bagel','Salmon & lemon','Sausage roll'].entries())
      type(c,t,w/2,186+26*i,21,green,w-29,'Arial','bold')
    buddies(c,158,326,.742)
    c.fillStyle=green;c.fillRect(21,381,w-42,2)
    type(c,'4 8   •   T H E    P A N T I L E S',w/2,405,12,green,w-54,'Arial','bold')
  })
}
