import {DefaultLoadingManager} from 'three'
import {footprints} from './world.js'
import {streetTrees} from './trees.js'
import {terraceEdge,broadCorner,broadToe} from './grades.js'
import {PI} from './core.js'
import {venueAt,venues} from './venues.js'

// Start at pin 27 looking into the walk. The map's street view faces the church.
const nevillStreet=[99,17]
export const home=[...nevillStreet,2.53,.115]
export const places=[
  ['Bandstand',-26.43,.1,4.02,.15],
  ['Colonnade',31.8,-8.55,3.035,.045],
  ['Pantiles Clock',61.24,-2.32,2.72,.25],
  ...venues.map(v=>v.place),
  ['Lower Walk',-2.6,15.2,3.78,.21],
  ['Fish Market',28.3,2.6,-.92,.13],
  ['Duke of York',39.51,1.83,-.86,.202],
  ['Coach & Horses Passage',7.35,19.16,-1.537,.071],
  ['Sussex Mews',6.292,66.132,-2.36,.162],
  ['Sussex Arms',-4.566,66.96,3.126,.14],
  ['Beer garden',-35.973,64.03,-.92,.06],
  ['Corn Exchange',-43.01,47.06,-.066,.208],
  ['Old Auction House',-57,76.2,1.85,.106],
  ['Pink Alley',84.112,23.91,2.452,.06],
  ['Nevill Street',...nevillStreet,-.72,.14],
  ['Polar Dance',-44.62,5.75,-1.824,.067],
  ['Bath Square',83.85,4.02,-.015,.2]
]
export function locationName(x,z){
  const venue=venueAt(x,z)
  if(venue)return venue.label?.(x,z)??venue.place[0]
  if(x>90.2&&z>12)return 'Nevill Street'
  if(x>49&&x<58&&z>25.22)return 'Market Street'
  if(x>49&&z>19||x>80.5&&x<90.3&&z>12.4)return 'Pink Alley'
  if(z< -6.65&&x>70.5&&x<75.2)return 'Flat House Passage'
  if(z< -3.1&&x>84&&x<88.8)return 'Woods Passage'
  if(x>87)return 'Chalybeate Spring'
  if(x>71)return 'Bath Square'
  if(x< -41.3&&x> -73&&z>49)return 'Old Auction House'
  if(x< -74&&z>2)return 'Linden Park Road'
  if(z>10.53&&z<18.7&&x> -2.05&&x<4.94)return 'Taproom terrace'
  if(z>22.88&&x>4.85&&x<13&&z<62.3)return 'Coach & Horses Passage'
  if(z>=62&&x>12.9)return 'Frant Road'
  if(z>61.5&&z<70.4&&x< -33.7&&x> -38.1)return 'Beer garden'
  if(z>=62&&z<71.3&&x< -9.87&&x>=-37.68)return 'The Sussex Arms'
  if(z>38&&z<51&&x< -31&&x>=-42.3)return 'Corn Exchange'
  if(z>28&&x<27)return 'Sussex Mews'
  if(z>12&&x< -14)return 'Lower Walk'
  if(z>13&&x<1)return 'Corn Exchange'
  if(x>38.2&&x<50.3&&z>1.5&&z<19)return 'Duke of York'
  if(x>24&&x<44&&z>1.5&&z<19)return 'Fish Market'
  if(x< -12&&x> -44&&z>-.6)return z<terraceEdge(x)?'Bandstand':'Lower Walk'
  if(x< -18.5&&x> -22.5&&z< -8)return 'Swan Passage'
  if(x> -3&&z>1.1||x>=-12&&x<=-3&&z>=broadToe)return 'Lower Walk'
  return 'Upper Walk'
}
const $=id=>document.getElementById(id)
const outline=points=>points.map(p=>p.map(a=>a.toFixed(2)).join(',')).join(' ')
// Activities have their own numbered layer. Keep existing landmark IDs stable.
const key=i=>i<places.length?i+1:i+1-places.length
// Separate closely spaced pins at the scale of the printed plan. Only the
// symbols move. Every destination and walking line uses the actual floor.
function layoutPins(pins,here,entries){
  const visible=[]
  pins.forEach((pin,i)=>{
    if(pin.style.display!=='none')visible.push({pin,x:entries[i][1],z:entries[i][2]})
  })
  for(let n=0;n<18;n++){
    for(let i=0;i<visible.length;i++){
      const a=visible[i]
      for(let j=i+1;j<visible.length;j++){
        const b=visible[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
        if(!d){a.x-=5.4;b.x+=5.4;continue}
        if(d>=10.78)continue
        const move=(10.8-d)/d*.5
        a.x-=dx*move;a.z-=dz*move
        b.x+=dx*move;b.z+=dz*move
      }
      // Keep the current-position marker clear of the numbers, including
      // when the walk starts exactly on a landmark.
      const dx=a.x-here.x,dz=a.z-here.z,d=Math.hypot(dx,dz)
      if(d<8.4){
        a.x=here.x+(d?dx/d:0)*8.4
        a.z=here.z+(d?dz/d:1)*8.4
      }
      a.x=Math.max(-85.5,Math.min(110.5,a.x))
      a.z=Math.max(-23.5,Math.min(80.5,a.z))
    }
  }
  for(const {pin,x,z} of visible)pin.setAttribute('transform','translate('+x+' '+z+')')
}

function planSVG(entries,category){
  const blocks=footprints.map(f=>'<polygon points="'+outline(f)+'"/>').join('')
  const leaf=streetTrees.map(([,x,z,d])=>'<circle cx="'+x+'" cy="'+z+'" r="'+(1.06+d*1.4)+'"/>').join('')
  const pins=entries.map(([name,x,z],i)=>
    '<g class="pin" data-kind="'+category[i]+'" transform="translate('+x+' '+z+')" data-id="'+i+'"><title>'+name.replaceAll('&','&amp;')+'</title><circle r="5.1" fill="transparent" stroke="none"/><circle class="dot" r="4.5"/><text y="1.55">'+key(i)+'</text></g>').join('')
  return `
  <defs>
    <pattern id="watermark" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3L3 0" stroke="#e3decf" stroke-width=".36"/></pattern>
  </defs>
  <path fill="url(#watermark)" stroke="none" d="M-94-32h215V90H-94Z"/>
  <path fill="#fbf9f1" stroke="#d2cbb9" stroke-width=".4" d="M-87 -20H-71V-15 H6L7 -27 20 -27 27 -23 28 -15H52L54 -23 63 -22 74 -21 75 -15H93L103 2 116 11 112 16 110 28 88 34 68 31 56 29 56 37 50 37 50 26 10 24 14 45 11 61 20 72 28 75V79L-31 78 -38.2 75.4 -38.2 80 -87 80Z M-72 19L4 24 7 47 6 61 -30 69 -37 56 -39 41 -68 33Z"/>
  <path stroke="#dbd6c3" stroke-width="2" d="M-82 2L-81 29 -81 45 -40 45 -41 67 -28 73 -11 73 -6 71 8 69 11 76 27 76M7 19L8 33 10 39 8.5 63 8 69"/>
  <path stroke="#dbc9a2" stroke-width=".4" d="M-82-2L-40-3 6-5 43-5 70-3M-80 2L-68 10H-27.62M-26.14 10L${broadCorner} 10 -12 ${broadToe} -12-.5 71-.5 M-72 12L-12 19 -4 20 49 20"/>
  <g fill="#dfd9cb" stroke="#fffdf7" stroke-width=".55" stroke-linejoin="round">${blocks}</g>
  <g fill="#a4b099" stroke="#f2f3e9" stroke-width=".3">${leaf}</g>
  <g stroke="#b19f7a" stroke-width=".64">
    <path d="M-36 5l1 -1h6l1 1v3l-1 1h-6l-1-1Z" fill="#c1ac81"/>
    <path stroke-dasharray="1.4 1.32" d="M-79 42L-79 64 -75 72 -72 76 -42 76 -41 68M-82-1L-82 3 -80 31 -78 43 -40 45 -41 67 -30 72 -16 73 -8 70 8 68 9 49 10 44 7 19 -8 20 -64 14 -79 12M-26.88 15V-1M-8 20L-9-3 -43-1 -81-1M-73-1L-73.1-13.85 -75.2-13.8 -76.4-15.1M-9-3L49-3 70 2 94 6M28-4V18L9 20M89 8L85 14 82 27 54 22 28 19M39 2L40 15 38 20M42 3L45.44 6.22 45.6 13.59 39.8 13.43M34.75 2L34.4 9.6 34.08 14M1.76 19L1.76 16.9 4.35 14.35 6.16 14.36 6.84 14.46 7.53 15.04 9.99 14.16 12.24 14.24M4.35 14.35L3.9 12.54 3.7 10.38 2.63 9.84M-20 -4L-20.6 -14M8.55 -3L8.55 5.74 14 7.3 21 7.5M10 -3L10 -12 9 -16 9.4 -21 11 -23M17.5 -3L17.52 -14 19.29 -16 19.1 -24M23 -3L23.2 -17.7M58 -2L58.6 -10.6 59.35 -13 59.75 -16.4 58 -18.8M66 -1L68.4 -17.6M71 -4L73 -14M85 -1L87 -11M54 22L52.74 35.66M89 8L99 17 106 20 109.35 17.92 108.2 14.95 103.2 12.7M-8 70L-16 66.8 -20.3 66.8 -21.3 67.9 -27.3 68 -29.5 66.75 -31.206 66.75V69.8L-36 69.8V64"/>
  </g>
  <g class="map-text">
    <text x="-65" y="5.6">UPPER WALK</text>
    <text x="-56" y="14.4" transform="rotate(7 -56 14.4)">LOWER WALK</text>
    <text x="-74" y="40.5">SUSSEX MEWS</text>
    <text x="-37" y="77.8">SUSSEX MEWS</text>
    <text x="54" y="27.3">PINK ALLEY</text>
    <text x="-74" y="37.7" transform="rotate(-91 -74 37.7)">LINDEN PARK RD</text>
    <text x="16" y="73">FRANT RD</text>
    <text x="14.9" y="32.25" transform="rotate(90 14.9 32.25)">PASSAGE</text>
    <text x="73" y="9.2" transform="rotate(16 73 9.2)">THE SPRING</text>
  </g>
  <g transform="translate(97 59) rotate(51)" stroke="#655e50" stroke-width=".4">
    <circle r="6.9"/><path d="M0-8L2 5 0 3 -2 5Z" fill="#655e50"/>
    <text y="-9.3" transform="rotate(-51 0 -11)" text-anchor="middle" fill="#4f4d43" stroke="none" font-size="3.55">N</text>
  </g>
  <g stroke="#696653" stroke-width=".57"><path d="M71 77v1.5H91v-1.5M81 77v1.5"/></g>
  <g class="map-text"><text x="70.6" y="75.5">0</text><text x="86.4" y="75.5">20 m</text></g>
  <path id="map-route" stroke="#c26e3f" stroke-width="1.14" stroke-linecap="round" stroke-linejoin="round"/>
  ${pins}
  <g id="here" pointer-events="none"><circle fill="#d46232" stroke="#fffcf1" stroke-width=".7" r="2.58"/><path d="M-1.94-2.53L0-5.9 1.94-2.53Z" fill="#d46232" stroke="#fffcf1" stroke-width=".46"/></g>`
}

export function makePlan(camera,route,travel,{stops,tried,canVisit}){
  const svg=$('plan')
  const entries=[...places,...stops]
  const category=entries.map((place,i)=>i>=places.length?'activity':venues.find(v=>v.place===place)?.group??'street')
  svg.innerHTML=planSVG(entries,category)
  let walking=false,available=stops
  const pins=[...svg.querySelectorAll('.pin')],buttons=[]
  function start(i){travel(entries[i].slice(1,5),entries[i][0],walking)}
  function highlight(id){
    buttons.forEach((b,i)=>{
      b.classList.toggle('over',id===i)
      pins[i].classList.toggle('over',id===i)
    })
    const line=$('map-route')
    if(id==null||!walking){line.setAttribute('d','');return}
    const [name,x,z]=entries[id]
    const way=route(camera.position,{x,z})
    const points=[camera.position,...way]
    line.setAttribute('d','M'+points.map(p=>p.x+','+p.z).join('L'))
    let distance=0
    for(let k=1;k<points.length;k++)distance+=Math.hypot(points[k].x-points[k-1].x,points[k].z-points[k-1].z)
    if(distance>0)$('map-note').textContent=Math.round(distance)+' m to '+name
  }
  function clear(){
    highlight(null)
    $('map-note').textContent=!$('activities').hidden?available.filter(entry=>tried.has(entry)).length+' of '+available.length+' activities tried':
      walking?'Walk to a landmark or a point on the map':'Choose a landmark or a point on the map'
  }
  pins.forEach((p,i)=>{
    const b=document.createElement('button')
    b.dataset.kind=category[i]
    const activity=category[i]==='activity'
    if(category[i]==='pub'||category[i]==='shop'){
      b.dataset.preview=places[i][0].toLowerCase().replace(/^inside /,'').replace(/’/g,'').replace(/[^a-z0-9]+/g,'-')
    }
    const detail=activity?'<em>'+entries[i][5]+'</em>':''
    if(activity){
      b.dataset.activity=entries[i][0]
      p.addEventListener('pointerenter',()=>{
        const list=$('activities')
        const y=b.offsetTop-list.scrollTop
        if(y<0||y+b.offsetHeight>list.clientHeight)list.scrollTop=b.offsetTop-list.clientHeight/2
      })
    }
    b.innerHTML='<b>'+key(i)+'</b><span>'+entries[i][0]+detail+'</span>'
    b.onclick=()=>start(i)
    $(activity?'activities':'places').append(b);buttons.push(b)
    if(activity)p.style.display='none'
    for(const item of [b,p]){
      item.onpointerenter=()=>highlight(i)
      item.onpointerleave=clear
    }
    b.onfocus=()=>highlight(i);b.onblur=clear
  })
  const tabs=Array.from($('categories').querySelectorAll('button'))
  for(const tab of tabs)tab.onclick=()=>{
    const kind=tab.dataset.kind
    $('activities').hidden=kind!=='activity'
    $('places').hidden=kind==='activity'
    const photos=kind==='shop'||kind==='pub'
    $('places').classList.toggle('photos',photos)
    const count=category.filter(c=>c===kind).length
    $('places').classList.toggle('paired',photos&&count>=4&&count%3===1)
    for(const t of tabs)t.setAttribute('aria-pressed',String(tab===t))
    buttons.forEach((b,i)=>{
      b.hidden=kind==='all'?category[i]==='activity':category[i]!==kind||kind==='activity'&&!available.includes(entries[i])
      pins[i].style.display=b.hidden?'none':''
      if(photos&&!b.hidden&&!b.querySelector('img')){
        const img=document.createElement('img')
        img.alt='';img.src=DefaultLoadingManager.resolveURL('./guide/'+b.dataset.preview+'.webp')
        b.prepend(img)
      }
    })
    layoutPins(pins,camera.position,entries)
    clear()
  }
  function select(mode){
    walking=mode
    $('jump-mode').setAttribute('aria-pressed',String(!walking))
    $('walk-mode').setAttribute('aria-pressed',String(walking))
    clear()
  }
  $('jump-mode').onclick=()=>select(false)
  $('walk-mode').onclick=()=>select(true)
  svg.addEventListener('click',e=>{
    const pin=e.target.closest('[data-id]')
    if(pin){start(Number(pin.dataset.id));return}
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    const way=route(camera.position,{x:p.x,z:p.y})
    if(!way.length){$('map-note').textContent='Choose an open path or numbered landmark';return}
    const {x,z}=way.at(-1)
    travel([x,z,camera.rotation.y+PI/2,.05],locationName(x,z),walking,way)
  })
  select(false)
  return ()=>{
    const {x,z}=camera.position
    available=stops.filter(canVisit)
    stops.forEach((entry,j)=>{
      const i=j+places.length,done=tried.has(entry)
      buttons[i].hidden=$('activities').hidden||!available.includes(entry)
      pins[i].style.display=buttons[i].hidden?'none':''
      buttons[i].classList.toggle('tried',done)
      pins[i].classList.toggle('tried',done)
      if(done)buttons[i].setAttribute('aria-label',entry[0]+', '+entry[5]+', tried')
    })
    layoutPins(pins,camera.position,entries)
    $('here').setAttribute('transform','translate('+x+' '+z+') rotate('+(-camera.rotation.y*180/PI)+')')
    clear()
  }
}
