import {cachedWeather,fetchWeather,interval,environment,manualTimes,weatherPresets,townTime} from './live.js'
import {updateClocks} from './liveClock.js'
import {countGuests} from './population.js'
import {setShopHours} from './shopHours.js'

const pref='pantiles-environment'
export const validTime=t=>t==='live'||manualTimes.includes(t)
export const validWeather=w=>w==='live'||Object.hasOwn(weatherPresets,w)
function initial(){
  if(!window.pantilesCapture)try{
    const saved=JSON.parse(localStorage.getItem(pref))
    if(validTime(saved?.time)&&validWeather(saved?.weather))return saved
    if(localStorage.getItem('pantiles-live')==='on')return {time:'live',weather:'live'}
  }catch{}
  return {time:'day',weather:'clear'}
}
const $=id=>document.getElementById(id)

// The initial sky can be picked before building the scene. A fresh forecast
// runs alongside it and is never a prerequisite for entering the walk.
export function liveMode(){
  let selected=initial()
  let weather=cachedWeather(Date.now()),pending,retry=0,failed=false,update
  function status(clock,now){
    $('local-time').textContent=clock.label
    const timeOn=selected.time==='live',weatherOn=selected.weather==='live'
    const enabled=timeOn||weatherOn
    let detail=''
    if(weatherOn){
      if(weather){
        detail=weather.label+' · '+Math.round(weather.temperature)+'°C'
        if(failed||now-weather.time>interval*2)detail+=' · cached'
      }else detail=failed?'Unavailable':'Checking…'
    }
    $('conditions').textContent=detail
    $('weather-source').hidden=!weatherOn
    $('light').classList.toggle('live',enabled)
    $('live-badge').hidden=!enabled
    if(enabled){
      const badge=[]
      if(timeOn)badge.push(clock.label.slice(0,5))
      if(weatherOn)badge.push(weather?Math.round(weather.temperature)+'°C':'Weather')
      $('live-badge').textContent='LIVE '+badge.join(' · ')
    }
  }
  function poll(now){
    if(pending||now<retry||weather&&now-weather.time<interval||document.hidden)return
    const request=pending=new AbortController()
    const timeout=setTimeout(()=>request.abort(),8000)
    fetchWeather(request.signal).then(data=>{
      if(request!==pending)return
      weather=data
      failed=false
      retry=Date.now()+interval
    }).catch(()=>{
      if(request!==pending)return
      failed=true
      retry=Date.now()+5*60000
    }).finally(()=>{
      clearTimeout(timeout)
      if(request!==pending)return
      pending=null
      if(selected.weather==='live')update?.()
    })
  }
  function sample(now,{time,weather:mode}){
    if(mode!=='live')return environment(now,time,weatherPresets[mode])
    if(weather&&(now-weather.time>interval*4||now<weather.time-interval))weather=null
    poll(now)
    return environment(now,time,weather)
  }
  function clocks(now,scene){
    const clock=townTime(now)
    updateClocks(clock.hour,clock.minute,0,scene)
    status(clock,now)
    return clock
  }
  function schedule(now,people){
    const {hour,minute,weekday}=clocks(now)
    const local=selected.time==='live'?hour+minute/60:null
    setShopHours(local,weekday)
    if(people)people.setLivePopulation(local,weekday)
    else countGuests(local,weekday,[])
  }
  function select(next){
    const changed=selected.time!==next.time||selected.weather!==next.weather
    selected=next
    if(next.weather!=='live'){
      pending?.abort()
      pending=null
    }
    if(changed&&!window.pantilesCapture)try{
      localStorage.setItem(pref,JSON.stringify(next))
      localStorage.removeItem('pantiles-live')
    }catch{}
  }
  function start(refresh){
    update=refresh
    let timer
    function sync(){
      clearTimeout(timer)
      if(document.hidden)return
      refresh()
      timer=setTimeout(sync,60025-Date.now()%60000)
    }
    document.addEventListener('visibilitychange',sync)
    window.addEventListener('online',()=>{retry=0;sync()})
    window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
    sync()
  }
  return {get selected(){return selected},get enabled(){return selected.time==='live'||selected.weather==='live'},get weather(){return weather},sample,select,start,clocks,schedule}
}
