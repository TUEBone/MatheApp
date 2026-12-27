const sets=[
 [[3,2,5],[4,3,7],[6,2,9],[5,4,8],[8,3,4],[9,5,6],[12,4,7],[7,6,11],[15,3,13],[16,5,9]],
 [[25,80],[10,150],[50,46],[20,90],[5,120],[75,60],[15,240],[30,130],[12,250],[35,180]]
]
function progressData(){
 return JSON.parse(storage.get('stars')||'null')||{won:[],tries:0,right:0,run:0,best:0}
}
function report(){
 const d=progressData(), n=d.won.length
 return `<details class="report"><summary>★ ${n} / 20 · Statistik & Abzeichen</summary>
 <p>${d.tries} Antworten · ${d.tries?Math.round(d.right/d.tries*100):0} % richtig</p>
 Beste Serie · ${d.best} richtige Antworten
 ${sets.map((_,i)=>{const count=d.won.filter(k=>k.startsWith(i+'-')).length
 return '<p>'+curriculum[7][i].title+' · '+count+'/10</p>'+bar(count,10)}).join('')}
 <div class="medals">${['Start','Bronze','Silber','Gold'].map((l,i)=>{
 const goal=[1,5,10,20][i]
 return '<span class="'+(n>=goal?'won':'')+'"><b>'+(n>=goal?'★':'☆')+'</b>'+l+'<br>'+goal+' ★</span>'
 }).join('')}</div></details>`
}
function bar(n,total){return '<div class="track"><div style="width:'+100*n/total+'%"></div></div>'}
function workbook(topic,i,mode,url){
 const list=sets[i], d=progressData()
 const key=j=>i+'-'+j
 let j=Math.max(0,list.findIndex((_,k)=>!d.won.includes(key(k))))
 function show(){
 const [a,b,c]=list[j], result=i?a*b/100:b*c
 const question=i?a+' % von '+b+' €?':a+' Hefte kosten '+a*b+' €. Was kosten '+c+' Hefte?'
 const solution=i?b+' € × '+a+' ÷ 100 = '+result+' €':a*b+' € ÷ '+a+' = '+b+' € pro Heft. '+c+' × '+b+' € = '+result+' €'
 let revealed=false,done=false
 panel.innerHTML=`<a class="back" href="${url}">‹ ${topic.title}</a>
 <div class="sheet"><div class="line"><span>${mode} · ${j+1} / 10</span><span id="stars"></span></div>
 <div id="meter"></div><h2>${question}</h2>
 <div class="tools"><button id="type">Tastatur</button><button id="draw">✎ Stift</button>
 <button id="undo" aria-label="Letzten Strich entfernen">↶</button>
 <button id="toggle">Rechner</button></div>
 <div class="pad"><textarea aria-label="Rechenweg" placeholder="Dein Rechenweg …"></textarea><canvas></canvas><div class="calc" hidden></div></div>
 <div id="feedback" role="status"></div>
 <div class="tools"><input inputmode="decimal" aria-label="Ergebnis in Euro" placeholder="Ergebnis in €"><button id="hand" aria-label="Ergebnis schreiben">✎ Zahl</button><button class="go" id="check">Prüfen</button></div>
 <div class="line"><button id="prev">‹ Zurück</button><button id="help">${mode===modes[0]?'Karte umdrehen':'Lösung zeigen'}</button><button id="next">${j===9?'Abschluss':'Weiter ›'}</button></div>
 ${report()}</div>`
 function refresh(){
 const n=d.won.filter(k=>k.startsWith(i+'-')).length
 $('#stars').textContent='★ '+n+' / 10 · Serie '+d.run
 $('#meter').innerHTML=bar(n,10)
 $('.report').outerHTML=report()
 }
 refresh()
 const answer=$('.sheet input'), msg=$('#feedback')
 $("#hand").onclick=()=>writeAnswer(answer)
 $('#check').onclick=()=>{
 if(done)return
 const value=answer.value.trim().replace(',','.')
 if(!/^\d+([.]\d+)?$/.test(value)){msg.textContent='Gib einen Betrag als Zahl ein.';return}
 const ok=Number(value)===result
 if(!revealed){
 d.tries++
 globalThis.recordStudy?.("topic"+i,ok)
 d.run=ok?d.run+1:0
 d.best=Math.max(d.run,d.best)
 if(ok)d.right++
 }
 msg.textContent=ok?'Richtig!':'Noch einmal versuchen.'
 if(ok){
 done=true
 $("#hand").disabled=answer.disabled=$('#check').disabled=true
 if(!revealed&&!d.won.includes(key(j))){
 d.won.push(key(j))
 const badge={1:'Start',5:'Bronze',10:'Silber',20:'Gold'}[d.won.length]
 msg.textContent='★ Richtig! +1 Stern'+(badge?' · Abzeichen '+badge+' gewonnen!':'')
 }
 }
 storage.set('stars',JSON.stringify(d))
 refresh()
 }
 answer.onkeydown=e=>{if(e.key==='Enter')$('#check').click()}
 const help=$('#help'),label=help.textContent
 help.onclick=()=>{
 const open=help.textContent===label
 revealed=true
 msg.textContent=open?solution+(done?'':' · Zum Üben ohne Stern'):''
 help.textContent=open?'Ausblenden':label
 }
 $('#prev').disabled=j===0
 $('#prev').onclick=()=>{j--;show()}
 $('#next').onclick=()=>{
 if(j<9){j++;show();return}
 location.hash=url
 window.addEventListener('hashchange',()=>{$('.report').open=true},{once:true})
 }
 setupPad()
 }
 show()
}
function setupPad(){
 const canvas=$('.pad canvas'),ctx=canvas.getContext('2d'),notes=$('.pad textarea')
 const strokes=[]
 let active=null
 function redraw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,r=devicePixelRatio
 canvas.width=w*r;canvas.height=h*r;ctx.scale(r,r)
 ctx.lineWidth=2.4;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#285bb2'
 for(const points of strokes){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x*w,y*h)
 ctx.stroke()
 }
 }
 const observer=new ResizeObserver(redraw)
 observer.observe(canvas)
 stopGame=()=>observer.disconnect()
 function pen(on){
 canvas.style.pointerEvents=on?'auto':'none'
 notes.readOnly=on
 $('#type').setAttribute('aria-pressed',!on)
 $('#draw').setAttribute('aria-pressed',on)
 }
 pen(false)
 $('#type').onclick=()=>{pen(false);notes.focus()}
 $('#draw').onclick=()=>pen(true)
 function add(e){
 if(active!==e.pointerId)return
 const rect=canvas.getBoundingClientRect()
 strokes.at(-1).push([(e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height])
 }
 canvas.onpointerdown=e=>{
 if(active!==null)return
 active=e.pointerId;canvas.setPointerCapture(active)
 strokes.push([]);add(e);add(e);redraw()
 }
 canvas.onpointermove=e=>{
 if(active!==e.pointerId)return
 add(e)
 const points=strokes.at(-1)
 ctx.beginPath()
 for(const [x,y] of points.slice(-2))ctx.lineTo(x*canvas.clientWidth,y*canvas.clientHeight)
 ctx.stroke()
 }
 canvas.onlostpointercapture=e=>{if(active===e.pointerId)active=null}
 $('#undo').onclick=()=>{if(active===null){strokes.pop();redraw()}}
 const calc=$('.calc')
 $('#toggle').onclick=()=>calc.hidden=!calc.hidden
 calc.innerHTML='<output>0</output>'+Array.from('C⌫%÷789×456−123+0,=×').map((x,i)=>'<button>'+(i===19?'✕':x)+'</button>').join('')
 let expr='',finished=false
 calc.onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 const k=e.target.textContent
 if(k==='✕'){calc.hidden=true;return}
 if(k==='C')expr=''
 else if(k==='⌫')expr=expr.slice(0,-1)
 else if(k==='='){
 try{expr=String(calculate(expr)).replace('.',',')}
 catch{expr='';$('.calc output').textContent='Eingabe prüfen';return}
 }else{
 if(finished&&/[0-9,]/.test(k))expr=''
 expr+=k
 }
 finished=k==='='
 $('.calc output').textContent=expr||'0'
 }
}
function calculate(expr){
 let rest=expr.replaceAll(',','.').replaceAll('-','−')
 function number(){
 const match=rest.match(/^−?(?:\d+\.?\d*|\.\d+)(?:e[+−]?\d+)?%?/)
 if(!match)throw Error()
 rest=rest.slice(match[0].length)
 const raw=match[0].replaceAll('−','-')
 return raw.endsWith('%')?Number(raw.slice(0,-1))/100:Number(raw)
 }
 function term(){
 let v=number()
 while(/^[×÷]/.test(rest)){
 const op=rest[0];rest=rest.slice(1)
 v=op==='×'?v*number():v/number()
 }
 return v
 }
 let v=term()
 while(/^[+−]/.test(rest)){
 const op=rest[0];rest=rest.slice(1)
 v+=term()*(op==='+'?1:-1)
 }
 if(rest||!Number.isFinite(v))throw Error()
 return Number(v.toPrecision(13))
}


