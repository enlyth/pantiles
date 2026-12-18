// Original, quiet jazz arrangement. Each row is a bass note, a close
// four-note keyboard voicing and the tune on selected off-beats. Blank
// phrases and longer rests leave room for the street to come through.
const bars=[
  [41,52,57,60,67,[69,72,74,72]], [38,53,60,64,69,[67,65]],
  [43,53,58,62,69,[62,65,69]],    [36,52,58,62,69,[67]],
  [41,52,57,60,67,[64,67,69]],    [45,55,60,64,71,[72,76,74]],
  [46,57,62,65,72,[72,69]],       [36,52,58,62,67,[]],
  [41,52,57,60,67,[69,72,74,72]], [38,53,60,64,69,[76,74]],
  [43,53,58,62,69,[77,74,72]],    [36,52,58,62,69,[69,67]],
  [45,55,60,64,71,[64,67,71]],    [38,54,60,63,69,[69,66]],
  [43,53,58,62,69,[65,62]],       [36,52,58,62,69,[]]
]

export const quarter=60/86
export const swingCycle=2*bars.length

// All positions and gestures are measured in quarter notes. Keyboard
// and bass durations are finger holds, not the tail of a ringing string.
// Keep the indoor arrangements on the same chart with their own voicing.
export function swingBar(bar,seconds,shift,melody,outside){
  const [low,a,b,c,d,tune]=bars[bar%bars.length]
  const notes=[]
  function add(beat,part,note,duration,level,rate=1){
    notes.push({beat,part,note,duration,level,rate})
  }
  add(0,'bass',low+shift,1.73,.295)
  if(bar%4!==3)add(2,'bass',low+shift+(low>39?-5:7),1.54,.222)
  if(outside){
    const brush=(beat,rate,level)=>add(beat,'brush',0,.56/rate/seconds,level,rate)
    brush(1,1.08,.13)
    brush(3,.93,.116)
    if(bar%4===2)brush(3.66,1.32,.068)
  }
  const comp=(chord,start,duration,level)=>chord.forEach((n,i)=>
    add(start+i*.015/seconds,'keys',n+shift,duration,level))
  comp([a,b,c,d],bar%4===1?.57:.042,1.14,.101)
  if(bar%4!==3)comp([b,d,c],bar%3?2.52:2.03,.78,.061)
  // In the second chorus the tenor rests for four bars at a time.
  if(melody&&(bar<16||bar%8>=4)){
    const rhythm=bar%2?[.07,1.56,2.06]:[.54,1,2,2.58]
    tune.forEach((n,i)=>{
      const duration=i+1<tune.length?rhythm[i+1]-rhythm[i]-.045:1.12
      add(rhythm[i],outside?'sax':'lead',n+shift,duration,outside?.107-.011*i:melody*(.166-.019*i))
    })
  }
  return notes
}

// Let the stage run before the first user gesture and through mute,
// suspension and venue changes. The audio scheduler follows this same
// monotonic clock. Only rebuild the window once per bar.
const start=performance.now()
let current,windowNotes
const beatNow=()=>(performance.now()-start)/(quarter*1000)
const solo=[[0,65],[.65,67],[1,69],[1.65,72],[2,74],[2.65,76],[3,77],
  [4,74],[4.66,72],[5,69],[5.66,67],[6,65],[6.66,62],[7,65]]
let soloBeat=-Infinity
export function requestSolo(){
  // Start on a beat beyond the audio scheduler's lookahead. The fingers
  // and the audio then follow the same two-bar substitution.
  const {beat,notes}=bandScore()
  soloBeat=Math.ceil(beat+1.1)
  // Let a held note finish before the player takes the solo.
  for(const n of notes){
    if(n.part==='sax'&&n.beat<soloBeat&&n.beat+n.duration>soloBeat)
      soloBeat=Math.ceil(n.beat+n.duration)
  }
  current=undefined
}
export function soloPlaying(){return beatNow()<soloBeat+8}
export function bandScore(){
  const beat=beatNow()
  const bar=Math.floor(beat/4)
  if(current!==bar){
    current=bar
    windowNotes=[]
    for(let i=bar-2;i<=bar+2;i++){
      const phrase=(i%swingCycle+swingCycle)%swingCycle
      for(const n of swingBar(phrase,quarter,0,1,true)){
        n.beat+=4*i
        if(n.part==='sax'&&n.beat>=soloBeat&&n.beat<soloBeat+8)continue
        windowNotes.push(n)
      }
    }
    if(beat<soloBeat+13)solo.forEach(([at,note],i)=>{
      windowNotes.push({beat:soloBeat+at,note,part:'sax',duration:(solo[i+1]?.[0]??8)-at-.04,level:.144})
    })
    windowNotes.sort((a,b)=>a.beat-b.beat)
  }
  return {beat,notes:windowNotes.filter(n=>Math.abs(n.beat-beat)<=5)}
}
