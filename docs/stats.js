function studyDay(time){
 const date=new Date(time)
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
}
function studyLog(){
 return JSON.parse(storage.get('learning.v1')||'null')||{days:{},modes:{}}
}
function recordStudy(mode,correct){
 const log=studyLog(),now=Date.now()
 const stats=log.modes[mode]??={count:0,right:0,run:0,best:0}
 stats.last=now
 stats.count++
 if(typeof correct==='boolean'){
 stats.right+=Number(correct)
 stats.run=correct?stats.run+1:0
 stats.best=Math.max(stats.best,stats.run)
 }
 log.days[studyDay(now)]=true
 storage.set('learning.v1',JSON.stringify(log))
}
function showStats(){
 const log=studyLog(),history=timesHistory(),ex=progressData()
 const run=JSON.parse(storage.get('percentRun')||'null')||{rounds:0,best:0,total:0}
 const days=new Set(Object.keys(log.days).map(Number))
 const today=studyDay(Date.now())
 for(const r of history)days.add(studyDay(r.date))
 let longest=0,current=0,last=0,streak=0
 for(const day of [...days].sort((a,b)=>a-b)){
 streak=day===last+1?streak+1:1
 longest=Math.max(longest,streak)
 last=day
 }
 if(last>=today-1)current=streak
 const date=t=>t?new Date(t).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'–'
 const row=(name,value)=>'<div class="statLine"><span>'+name+'</span><b>'+value+'</b></div>'
 const box=(title,body)=>'<div class="statBox"><h3>'+title+'</h3>'+body+'</div>'
 const pct=(hits,n)=>n?Math.round(hits/n*100)+' %':'–'
 const recent=mode=>log.modes[mode]||{}
 const latest=Object.values(log.modes).reduce((t,m)=>Math.max(t,m.last),history.reduce((t,r)=>Math.max(t,r.date),0))
 const week=Array.from({length:7},(_,i)=>{
 const d=today-6+i
 return '<span class="'+(days.has(d)?'activeDay':'')+'">'+['So','Mo','Di','Mi','Do','Fr','Sa'][new Date(d*86400000).getUTCDay()]+'<br>'+(days.has(d)?'✓':'·')+'</span>'
 }).join('')
 let html=box('Deine letzten 7 Tage','<div class="statWeek">'+week+'</div>'+row('Lerntage insgesamt',days.size)+row('Tage in Folge',current)+row('Längste Serie',longest+' Tage')+row('Zuletzt aktiv',date(latest)))
 for(const [mode,title] of [['minute','Einmaleins · 1 Minute'],['ballons','Einmaleins · Ballonjagd'],['percent-minute','Prozente · 1 Minute'],['percent-ballons','Prozente · Ballonjagd']]){
 const rounds=history.filter(r=>r.mode===mode)
 let best=0,hits=0,errors=0,chain=0,time=0
 for(const r of rounds){
 best=Math.max(best,r.points);hits+=r.points;errors+=r.errors
 chain=Math.max(chain,r.chain||0);time=Math.max(time,r.date)
 }
 html+=box(title,row('Runden',rounds.length)+row('Rekord',rounds.length?best:'–')+row('Ø pro Runde',rounds.length?(hits/rounds.length).toLocaleString('de-DE',{maximumFractionDigits:1}):'–')+row('Richtig / Fehler',hits+' / '+errors)+row('Trefferquote',pct(hits,hits+errors))+row('Beste richtige Serie',rounds.some(r=>r.chain!=null)?chain:'–')+row('Letzte Runde',date(time)))
 }
 html+=box('Prozentlauf',row('Runden',run.rounds)+row('Rekord',run.rounds?run.best+' / 5':'–')+row('Sterne',run.total)+row('Beste richtige Serie',run.chain??'–')+row('Letzte Runde',date(recent('lauf').last)))
 html+=box('Übungen',row('Sterne',ex.won.length+' / 20')+row('Antworten',ex.tries)+row('Trefferquote',pct(ex.right,ex.tries))+row('Richtig in Folge',ex.run)+row('Beste richtige Serie',ex.best)+curriculum[7].map((t,i)=>{
 const info=recent('topic'+i)
 return '<h4>'+t.title+'</h4>'+row('Gelöst',ex.won.filter(k=>k.startsWith(i+'-')).length+' / 10')+row('Zuletzt geübt',date(info.last))
 }).join(''))
 html+=box('Karteikarten',row('Rückseiten angesehen',recent('cards').count||0)+row('Zuletzt gelernt',date(recent('cards').last)))
 $('#statBody').innerHTML=html+'<small>Auf diesem Gerät gespeichert. Frühere Aktivitäten ohne Datum fehlen in den Tages­serien. Ein Strich bedeutet, dass noch keine Daten vorliegen.</small>'
}
const statTab=document.querySelector('#statTab')
statTab.addEventListener('toggle',()=>{if(statTab.open)showStats()})
document.querySelector('dialog').addEventListener('close',()=>statTab.open=false)
