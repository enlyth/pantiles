// Original prints for the Sussex. The dates and acts come from the Forum's
// archive (data/sussex/interior.md). All paper uses the pub joinery atlas.
import {PI,box,random} from './core.js'
import {art,part,label,text,fumed} from './pubJoinery.js'

const black='#161518',bone='#f6e8c7',rust='#f25532'
function disc(c,x,y,r,color){
  c.fillStyle=color
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function rays(c,x,y,n,r,color){
  c.save();c.translate(x,y);c.fillStyle=color
  for(let i=0;i<n;i++){
    c.rotate(2*PI/n)
    c.beginPath();c.moveTo(0,0);c.lineTo(r,0);c.lineTo(r,r*2.86/n);c.fill()
  }
  c.restore()
}
function skull(c){
  c.fillStyle=bone
  c.fill(new Path2D('M-24 37 L-27 23 -46 16 -42 3 Q-68 -59 0 -63 Q60 -59 44 -9 L38 6 43 16 26 22 20 37 Z'))
  c.fillStyle=black
  c.fill(new Path2D('M-35 -14 Q-42 24 -8 6 L-6 -7 Z M34 -14 Q40 17 8 6 L5 -6 Z M-6 23 L0 7 6 23 0 20 Z M8 -62 L-6 -41 6 -44 -6 -18 12 -48 -1 -45 14 -62 Z'))
  for(let i=-3;i<=3;i++){
    c.fillStyle=bone
    c.fillRect(i*6-4,32,5,14-Math.abs(i))
    c.fillStyle=black;c.fillRect(i*6+1,30,1,9)
  }
  for(let i=0;i<9;i++)c.fillRect(-44+i*1.8,-32-i*2,1,17)
}
function mic(c){
  c.save();c.rotate(.51)
  c.fillStyle=black
  c.fill(new Path2D('M-16 -31 L16 -31 8 55 4 55 4 62 -4 62 -4 55 -9 55Z'))
  c.strokeStyle=black;c.lineWidth=4
  c.stroke(new Path2D('M0 60 C3 117 93 -4 122 36'))
  disc(c,0,-48,30,black)
  for(let i=-5;i<=5;i++){
    const d=Math.sqrt(664-i*i*25)
    c.fillStyle=bone;c.fillRect(-d,i*5-49,d*2,i?2:4)
  }
  for(let i=-4;i<=4;i++){
    c.fillStyle=black;c.fillRect(i*6,-75,3,23)
  }
  c.fillStyle=bone;c.fillRect(-10,-12,3,38);c.fillRect(-8,29,2,17)
  c.restore()
}
// Fine toner voids, creases and flecks around the ripped edges of the paper.
function wear(c,w,h,r){
  for(let i=0;i<3700;i++){
    c.fillStyle=r()<.48?'#120f1752':'#fff1ce53'
    c.fillRect(r()*w,r()*h,.4+r()*2.2,.6+r()*1.6)
  }
  for(let i=0;i<88;i++){
    c.fillStyle=r()<.5?'#fff2d884':'#2d1f1b9a'
    const x=i%2?w-1:0
    c.fillRect(x,r()*h,(i%2?-1:1)*(2+r()*7),1+r()*5)
  }
  c.fillStyle='#0d0b1336';c.fillRect(0,h*.5,w,2)
  c.fillStyle='#fff6da47';c.fillRect(0,h*.5-1,w,1)
}
const bills={
  doom(c,r){
    c.fillStyle=black;c.fillRect(0,0,240,336)
    text(c,'T H E   S U S S E X   I S',120,19,18,210,bone,'Arial')
    text(c,'DOOMED IV',120,60,64,226,rust,'Georgia',900)
    for(let i=0;i<42;i++){
      const x=17+r()*206
      c.fillRect(x,78,r()*3,6+r()*25)
    }
    c.save();c.translate(120,174)
    rays(c,0,-6,42,81,rust);disc(c,0,-6,67,black);skull(c)
    c.restore()
    text(c,'ACID THRONE',120,265,33,216,bone)
    text(c,'MOLTEN SLAG  •  WRENCH  •  VVAIF',120,290,14,217,bone,'Arial')
    text(c,'30 OCT   /   FORUM BASEMENT',120,316,20,219,rust,'Arial')
  },
  clobber(c){
    c.fillStyle='#f7cb36';c.fillRect(0,0,240,336)
    rays(c,94,155,21,194,black)
    disc(c,110,163,72,bone)
    c.save();c.translate(110,170);mic(c);c.restore()
    c.save();c.translate(120,48);c.rotate(-.113)
    c.fillStyle=black;c.fillRect(-126,-38,252,73)
    text(c,'CLOBBER',0,4,72,227,bone,'Arial',1000)
    c.restore()
    c.save();c.translate(122,238);c.rotate(.057)
    c.fillStyle=rust;c.fillRect(-133,-14,264,30)
    text(c,'LONDON HARDCORE PUNK',0,1,19,210,black,'Arial')
    c.restore()
    c.fillStyle=black;c.fillRect(0,260,240,76)
    text(c,'MINDLESS  +  BULLET  +  SWEAR DOWN',120,278,14,215,bone,'Arial')
    text(c,'03 OCT    /    FORUM BASEMENT',120,310,22,220,'#ffcf38','Arial')
  },
  loose(c,r){
    const pink='#ff6696'
    c.fillStyle=pink;c.fillRect(0,0,240,336)
    text(c,'16 MAY    •    FORUM BASEMENT',120,22,17,215,black,'Arial')
    // Photocopied eye against a coarse screen of dots.
    for(let i=0;i<40;i++)for(let j=0;j<20;j++)
      disc(c,i*6,48+j*6,1.9+1.5*Math.sin(i*.29+j*.2),black)
    c.fillStyle=bone;c.fill(new Path2D('M10 112 Q104 3 230 90 Q154 188 10 112Z'))
    disc(c,102,98,44,black);disc(c,102,98,25,pink);disc(c,102,98,19,black);disc(c,89,85,9,bone)
    for(const [word,y] of [['LOOSE',187],['ARTICLES',245]]){
      for(const [i,ch] of [...word].entries()){
        const w=211/word.length
        c.save();c.translate(15+w*(i+.5),y+r()*7);c.rotate((r()-.5)*.33)
        const dark=r()>.36
        c.fillStyle=dark?black:bone;c.fillRect(-w*.51,-27,w*1.04,54)
        text(c,ch,0,4,49,w*.93,dark?bone:black,i%2?'Arial':'Georgia',900)
        c.restore()
      }
    }
    text(c,'ANGERED KENNETH  +  PLAYING ALICE',120,308,16,213,black,'Arial')
  },
  hollow(c){
    c.fillStyle='#272431';c.fillRect(0,0,240,336)
    const lime='#d3df61'
    for(let i=0;i<28;i++){
      c.strokeStyle=i%4?lime:'#b279bb'
      c.beginPath();c.ellipse(120,135,i*4,78,.14*i,0,2*PI);c.stroke()
    }
    text(c,'06 NOVEMBER   /   FREE ENTRY',120,25,17,210,bone,'Courier')
    text(c,'HOLLOW',120,239,56,223,lime,'Arial',900)
    text(c,'G R U N G E    +    P U N K',120,278,14,206,bone,'Arial')
    text(c,'THE FORUM BASEMENT',120,311,16,208,bone,'Courier')
  },
  trad(c){
    const green='#134d42'
    c.fillStyle=bone;c.fillRect(0,0,240,336)
    c.strokeStyle=green;c.lineWidth=3;c.strokeRect(9,9,222,318)
    text(c,'The Fonthill Session',120,39,24,200,green,'Georgia','italic bold')
    for(let i=0;i<18;i++){
      c.strokeStyle=i%2?'#a7612e':green
      c.beginPath();c.ellipse(120,131,72,32,i*PI/9,0,2*PI);c.stroke()
    }
    text(c,'Irish & Trad',120,226,37,196,green)
    text(c,'THE SUSSEX ARMS',120,269,20,190,green)
    text(c,'1 NOVEMBER    •    4 PM',120,299,15,186,green,'Arial')
  }
}
function gig(id){
  return art('sussex-gig-'+id,240,336,c=>{
    const r=random(814)
    bills[id](c,r)
    wear(c,240,336,r)
  })
}
export function pin(g,id,x,y,z,w,angle=0){
  const p=part(g,x,y,z)
  p.rotation.z=angle
  const h=w*1.4
  label(p,gig(id),0,0,0,w,h)
  for(const s of [-1,1]){
    const tape=box(p,0xcdb998,s*w*.387,h*.499,.002,w*.165,w*.049,.002)
    tape.rotation.z=s*.28
  }
}
// Stagger the layers to catch the edges under the low ceiling lights.
export function noticeboard(g,x,y,z,w,ids){
  const p=part(g,x,y,z)
  const k=w/1.06
  p.scale.setScalar(k)
  box(p,fumed,0,0,0,1.06,1.07,.045)
  box(p,0x423329,0,0,.022,1.018,1.029,.008)
  const slots=[[-.296,.156,.396,-.048],[.212,.188,.42,.082],[-.346,-.233,.273,-.116],
    [.298,-.201,.348,-.05],[-.046,-.129,.359,.04]]
  for(const [i,[a,b,d,r]] of slots.entries())pin(p,ids[i],a,b,.03+.004*i,d,r)
}
export function handbills(g,id,x,y,z,a){
  const p=part(g,x,y,z,a)
  box(p,0xc7b69e,0,.009,0,.15,.018,.21)
  label(p,gig(id),0,.019,0,.15,.21).rotation.x=-PI/2
  const top=part(p,-.012,.022,.015,.187)
  label(top,gig(id),0,0,0,.15,.21).rotation.x=-PI/2
}

// Small, high-contrast stickers on the newsprint and along the stair.
export function stickers(g,x,y,z,reverse=false){
  const bolt=art('diy',152,69,c=>{
    c.fillStyle=black;c.fillRect(0,0,152,69)
    c.fillStyle=rust;c.fill(new Path2D('M23 0 L2 38 21 33 8 68 46 24 24 26 47 0Z'))
    text(c,'TW DIY',95,36,45,105,bone,'Arial',900)
  })
  const cut=art('forum-basement',150,82,c=>{
    c.fillStyle=bone;c.fillRect(0,0,150,82)
    c.fillStyle=black;c.fillRect(5,4,140,46)
    text(c,'FORUM',75,28,43,130,bone,'Arial',900)
    text(c,'BASEMENT',75,66,24,136,black,'Courier')
  })
  const s=reverse?-1:1
  label(g,bolt,x,y,z,.157,.071).rotation.z=s*.154
  label(g,cut,x+.01*s,y-.069,z+.002,.12,.066).rotation.z=-s*.107
}
