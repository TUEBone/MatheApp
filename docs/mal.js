function shuffle(items) {
  for (let i=items.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}

function timesHistory(){
 return JSON.parse(storage.get('times.v1')||'[]')
}
function timesReport(percent=false){
 const history=timesHistory()
 return '<div class="report">'+['minute','ballons'].map(mode=>{
 const rounds=history.filter(r=>r.mode===(percent?"percent-"+mode:mode))
 const best=rounds.reduce((n,r)=>Math.max(n,r.points),0)
 return '<details><summary>'+(mode==='minute'?'Minute':'Ballons')+' · Rekord '+best+'</summary>'+
 (rounds.length?rounds.slice(-10).reverse().map(r=>'<p>'+new Date(r.date).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})+' · '+r.points+' richtig · '+r.errors+' Fehler</p>').join(''):'Noch keine Runde')+'</details>'
 }).join('')+'</div>'
}
function timesGame(root,menu,mode,percent=false){
 const interval=percent?8000:3000
 const expression=(a,b)=>a+(percent?' % von ':' × ')+b
 const balloons=mode==='ballons'
 const head='<div class="gameHead"><a href="'+menu+'">‹ '+(percent?'Spiele':'1×1')+'</a><h1>'+(balloons?'Ballonjagd':'1-Minuten-Training')+'</h1></div>'
 let chain=0,bestChain=0
 let timer,frame,closed=false,points=0,errors=0,deck=[],a,b,result
 function drawTask(){
 if(percent){
 if(!deck.length)deck=shuffle([10,20,25,50,75].flatMap(a=>
 [20,40,60,80,100,120,160,200].map(b=>({a,b,result:a*b/100}))))
 return deck.pop()
 }
 if(!deck.length)deck=shuffle(Array.from({length:100},(_,i)=>i))
 const id=deck.pop()
 const a=1+Math.floor(id/10),b=id%10+1
 return {a,b,result:a*b}
 }
 function next(){
 ;({a,b,result}=drawTask())
 root.querySelector('.equation').textContent=expression(a,b)+' = ?'
 }
 function finish(reason){
 if(closed)return
 closed=true
 cancelAnimationFrame(frame);removeKeys()
 clearInterval(timer)
 const history=timesHistory()
 const record=history.filter(r=>r.mode===(percent?"percent-"+mode:mode)).reduce((v,r)=>Math.max(v,r.points),0)
 history.push({mode:percent?"percent-"+mode:mode,points,errors,chain:bestChain,date:Date.now()})
 storage.set('times.v1',JSON.stringify(history))
 root.innerHTML=head+'<div class="timesBox"><h2>'+(points>record?'Neuer Rekord!':'Runde beendet')+'</h2><strong class="equation">'+points+' richtig'+'</strong><p>'+(balloons?reason:'In einer Minute')+' · '+errors+' Fehler</p><button class="primary">Noch einmal</button></div>'+timesReport(percent)
 root.querySelector('.primary').onclick=render
 }
 function minute(){
 root.innerHTML=head+`<div class="timesBox"><div class="line"><strong id="seconds">60 s</strong><span id="hits">0 richtig</span></div>
 <div class="track"><div></div></div><div class="equation"></div><output id="typed">_</output>
 <div id="last" role="status">Zahl eingeben und bestätigen</div>
 <div class="keypad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>'<button>'+k+'</button>').join('')}</div></div>`
 let digits=''
 const end=performance.now()+60000
 function tick(){
 const left=end-performance.now()
 if(left<=0){finish();return false}
 $('#seconds').textContent=Math.ceil(left/1000)+' s'
 $('.timesBox .track div').style.width=left/600+'%'
 return true
 }
 function key(k){
 if(closed||!tick())return
 if(k==='⌫')digits=digits.slice(0,-1)
 else if(k==='✓'){
 if(!digits)return
 const ok=Number(digits)===result
 chain=ok?chain+1:0;bestChain=Math.max(bestChain,chain)
 if(ok)points++;else errors++
 $('#last').textContent=(ok?'✓ Richtig! ':'✗ ')+expression(a,b)+' = '+result
 $('#hits').textContent=points+' richtig · '+errors+' Fehler'
 digits='';next()
 }else if(digits.length<3)digits+=k
 $('#typed').textContent=digits||'_'
 }
 $('.keypad').onclick=e=>{if(e.target.tagName==='BUTTON')key(e.target.textContent)}
 function keyboard(e){
 if(closed||$('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
 if(/^(\d|Enter|Backspace)$/.test(e.key)){
 e.preventDefault()
 if(!e.repeat)key(({Enter:'✓',Backspace:'⌫'})[e.key]||e.key)
 }
 }
 document.addEventListener('keydown',keyboard)
 removeKeys=()=>document.removeEventListener('keydown',keyboard)
 next();timer=setInterval(tick,80)
 }
 let removeKeys=()=>{}
 function hunt(){
 root.innerHTML=head+`<div class="timesBox compact"><div class="line"><span id="stage"></span><span id="first"></span></div><div class="equation"></div><div id="advice" role="status"></div></div>
 <div class="sky"><div class="floating"></div><div class="jumper"><div></div></div></div>`
 const sky=$('.sky'),actor=$('.jumper'),sprite=actor.firstChild,rack=$('.floating')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const rows=[]
 let x=50,previous=performance.now(),nextRow=previous,distance=0,busy=false
 function activate(){
 const row=rows[0]
 if(!row){
 $('.equation').textContent='…'
 $('#advice').textContent='Gleich kommt die nächste Reihe.'
 return
 }
 $('.equation').textContent=expression(row.a,row.b)+' = ?'
 $('#advice').textContent='Tippe unten auf das richtige Ergebnis.'
 row.field.style.opacity='1'
 row.field.inert=false
 }
 const deadline=previous+120000
 function tick(){
 const now=performance.now(),left=deadline-now
 if(closed)return false
 if(left<=0){finish('Zwei Minuten vorbei');return false}
 $('#stage').textContent=Math.floor(Math.ceil(left/1000)/60)+':'+String(Math.ceil(left/1000)%60).padStart(2,'0')+' · '+errors+'/3 Fehler'
 const speed=Math.max(5000,12000-300*points)
 while(now>=nextRow){
 distance+=(nextRow-previous)/speed
 previous=nextRow
 question(distance)
 nextRow+=interval
 }
 distance+=(now-previous)/speed
 previous=now
 const height=sky.clientHeight*.86
 for(const row of rows){
 const progress=distance-row.start
 if(progress>=1-1e-10&&!row.solved&&!(busy&&row===rows[0])){
 finish('Boden erreicht');return false
 }
 const size=row.field.firstChild.offsetHeight
 const pos=size*.71+Math.min(progress,1)*(height-size*1.21-6)
 for(const el of row.field.children)if(!el.classList.contains('target'))el.style.top=(pos-el.lift*size)+'px'
 }
 return true
 }
 pose(sprite)
 function motion(ms,paint){
 const start=performance.now()
 return new Promise(resolve=>{
 function step(now){
 if(closed)return
 const p=reduced?1:Math.min(1,Math.max(0,(now-start)/ms))
 paint(p)
 if(p<1)frame=requestAnimationFrame(step)
 else resolve()
 }
 frame=requestAnimationFrame(step)
 })
 }
 function pop(el){
 el.classList.add('popped')
 el.disabled=true
 for(let i=0;i<12;i++){
 const bit=document.createElement('span')
 const angle=i*Math.PI/6
 bit.className='burst'
 bit.style.cssText='left:'+el.style.left+';top:'+el.style.top+';background:'+['#ffcc42','#fd6689','#42e6cc','#fff'][i%4]
 sky.append(bit)
 const effect=bit.animate([{transform:'scale(1)'},{transform:'translate('+Math.cos(angle)*68+'px,'+Math.sin(angle)*68+'px) rotate(240deg)',opacity:0}],{duration:reduced?1:460})
 effect.onfinish=()=>bit.remove()
 }
 }
 function question(start){
 const {a,b,result}=drawTask()
 const field=document.createElement('div')
 rack.append(field)
 const row={field,a,b,start,solved:false}
 rows.push(row)
 field.inert=true
 field.style.opacity='.55'
 if(rows.length===1)activate()
 $('#first').textContent='★ '+points
 const pool=shuffle([...new Set(percent?[5,10,15,20,25,30,40,50,60,75,80,90].map(rate=>rate*b/100):[result+a,result-a,result+b,result-b,a+b,result+1,result-1,...Array.from({length:10},(_,i)=>(i+1)*a)])].filter(v=>v>0&&v<=(percent?b:100)&&v!==result))
 const values=shuffle([result,...pool.slice(0,4)])

 const offsets=shuffle([0,.045,.095,.15,.21])
 values.forEach((v,i)=>{
 const el=document.createElement('button')
 el.className='bubble'
 el.style.maxHeight='15%'
 el.textContent=v
 el.lift=offsets[i]
 const target=11+i*19.5
 el.style.left=target+'%'
 el.style.top='0px'
 el.style.setProperty('--tone',[342,203,268,163,18,225][i])
 field.append(el)
 el.onclick=async()=>{
 if(busy||closed||el.disabled||row!==rows[0]||!tick())return
 busy=true
 const start=x,from=el.getBoundingClientRect(),box=sky.getBoundingClientRect()
 const by=from.top+from.height/2-box.top

 el.classList.add('target')
 const contact=box.height*.94-actor.offsetWidth*1.1-el.offsetHeight*.35
 const duration=Math.max(480,Math.abs(target-start)*14)
 await motion(duration,p=>{
 x=start+(target-start)*p
 actor.style.left=x+'%'
 el.style.top=(by+(contact-by)*p)/box.height*100+'%'
 pose(sprite,'Laufen',target>start?2:6,Math.floor(p*duration/70)%16)
 })
 let popped=false
 const peers=[...field.children].filter(other=>other!==el&&!other.disabled)
 await motion(960,p=>{
 pose(sprite,'Springen',4,Math.min(15,Math.floor(p*16)))
 if(!popped&&p>=.41){
 if(!tick())return
 popped=true;pop(el)
 if(v===result){
 bestChain=Math.max(bestChain,++chain)
 row.solved=true
 points++
 $('#first').textContent='★ '+points
 $('#advice').textContent='✓ '+expression(a,b)+' = '+result
 }else{
 chain=0;errors++
 if(errors===3){finish('Fehlerlimit erreicht');return}
 $('#advice').textContent='Versuch es noch einmal!'
 }
 }
 if(closed)return
 if(v===result)peers.forEach((other,k)=>{if(!other.disabled&&p>=.49+k*.09)pop(other)})
 })
 pose(sprite)
 if(errors>=3){finish('Fehlerlimit erreicht');return}
 if(closed)return
 busy=false
 if(v===result){
 field.remove()
 rows.shift()
 activate()
 }
 tick()
 }
 })
 }
 tick();timer=setInterval(tick,20)
 }
 root.innerHTML=head+'<div class="timesBox"><div class="equation">'+(balloons?'🎈':'60 s')+'</div><p>'+(balloons?'Alle '+interval/1000+' Sekunden kommt eine neue Reihe. Tippe auf das Ergebnis in der untersten Reihe. Die Runde endet nach 2 Minuten, bei 3 Fehlern oder wenn die Ballons den Boden berühren. Jede gelöste Aufgabe bringt einen Stern.':'Wie viele '+(percent?'Prozentaufgaben':'Aufgaben von 1 × 1 bis 10 × 10')+' löst du in einer Minute? Bestätige mit ✓ oder Enter.')+'</p><button class="primary">Start</button></div>'+timesReport(percent)
 root.querySelector('.primary').onclick=balloons?hunt:minute
 return ()=>{closed=true;cancelAnimationFrame(frame);clearInterval(timer);clearTimeout(timer);removeKeys()}
}


