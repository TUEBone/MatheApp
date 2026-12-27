function percentRun(root,menu){
 document.body.classList.add('running')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 for(const name of ['Ducken','Springen'])new Image().src='sprites/'+name+'.png'
 let frame,stopped=false
 function round(){
 const tasks=shuffle([10,20,25,50,75]).map(rate=>{
  const base=shuffle([40,60,80,120,160,200])[0]
  const correct=rate*base/100
  const others=shuffle([10,20,25,50,75].filter(r=>r!==rate)).slice(0,2)
  return {rate,base,correct,answers:shuffle([correct,...others.map(r=>r*base/100)])}
 })
 root.innerHTML=`<div class="gameHead"><a href="${menu}">‹ Spiele</a><h1>Prozentlauf</h1></div>
 <div class="runInfo"><div id="runStars"></div><strong id="challenge">Wähle links eine Karte</strong>
 <div id="runHint" role="status">Tippe eine Karte an. Emilia läuft für dich.</div></div>
 <div class="yard">
 <div class="walkway"></div>
 <div class="stack">${tasks.map((_,i)=>'<button aria-label="Karte '+(i+1)+' aufdecken"><span>?</span></button>').join('')}</div>
 <div class="chalk"><strong>Tafel</strong>${'<button disabled>–</button>'.repeat(3)}</div>
 <div class="runner"><div></div></div>
 </div>`
 const yard=root.querySelector('.yard'),hero=yard.querySelector('.runner'),sprite=hero.firstChild
 const cards=[...yard.querySelectorAll('.stack button')],answers=[...yard.querySelectorAll('.chalk button')]
 const hint=root.querySelector('#runHint'),question=root.querySelector('#challenge')
 let chain=0,bestChain=0
 let x=48,y=75,active=null,count=0,stars=0,miss=false,busy=false
 function score(){
 root.querySelector('#runStars').textContent='★'.repeat(stars)+'☆'.repeat(5-stars)+' · '+count+'/5 gelöst'
 }
 function place(){
 hero.style.left=x+'%';hero.style.top=y+'%'
 hero.style.setProperty('--scale',.82+y*.003)
 }
 function animate(duration,paint){
 return new Promise(resolve=>{
 const start=performance.now()
 function tick(now){
 if(stopped)return
 const p=reduced?1:Math.min(1,Math.max(0,(now-start)/duration))
 paint(p)
 if(p<1)frame=requestAnimationFrame(tick)
 else resolve()
 }
 frame=requestAnimationFrame(tick)
 })
 }
 async function walk(tx,ty){
 const sx=x,sy=y,dx=(tx-x)*yard.clientWidth,dy=(ty-y)*yard.clientHeight
 const dir=(Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8
 const duration=Math.max(300,Math.hypot(dx,dy)/yard.clientWidth*23)
 await animate(duration,p=>{
 x=sx+(tx-sx)*p;y=sy+(ty-sy)*p;place()
 pose(sprite,'Laufen',dir,Math.floor(p*duration/70)%16)
 })
 pose(sprite,'Laufen',4)
 }
 function action(name,dir){
 return animate(960,p=>pose(sprite,name,dir,Math.min(15,Math.floor(p*16))))
 }
 function enableCards(){cards.forEach(c=>c.disabled=c.classList.contains('solved'))}
 place();pose(sprite);score()
 cards.forEach((card,i)=>card.onclick=async()=>{
 if(busy||active)return
 busy=true;miss=false;active=tasks[i];active.card=card
 cards.forEach(c=>c.disabled=true)
 card.classList.add('picked')
 question.textContent='Karte '+(i+1)
 hint.textContent='Emilia holt die Aufgabe …'
 await walk(32,29+i*14)
 await action('Ducken',6)
 pose(sprite,'Laufen',2)
 card.firstChild.textContent=active.rate+' %'
 question.textContent=active.rate+' % von '+active.base+' = ?'
 hint.textContent='Tippe rechts auf das richtige Ergebnis.'
 answers.forEach((b,k)=>{b.textContent=active.answers[k];b.disabled=false})
 busy=false
 })
 answers.forEach((button,k)=>button.onclick=async()=>{
 if(!active||busy)return
 busy=true
 answers.forEach(b=>b.disabled=true)
 button.classList.add('chosen')
 await walk(57,44+k*18)
 button.classList.remove('chosen')
 if(active.answers[k]!==active.correct){
 chain=0
 miss=true;button.classList.add('wrong')
 button.textContent+=' ×'
 hint.textContent='Versuch es noch mal. Rechne '+active.base+' ÷ 100 × '+active.rate+'.'
 answers.forEach(b=>b.disabled=b.classList.contains('wrong'))
 busy=false;return
 }
 bestChain=Math.max(bestChain,++chain)
 button.classList.add('right')
 active.card.className='solved'
 active.card.firstChild.textContent='✓'
 count++;if(!miss)stars++
 score()
 question.textContent=active.rate+' % von '+active.base+' = '+active.correct
 hint.textContent=miss?'Geschafft!':'Auf Anhieb richtig! +1 Stern'
 await action('Springen',4)
 pose(sprite)
 if(count===5){
 const stats=JSON.parse(storage.get('percentRun')||'null')||{rounds:0,best:0,total:0}
 stats.rounds++;stats.best=Math.max(stats.best,stars);stats.total+=stars
 stats.chain=Math.max(stats.chain||0,bestChain)
 globalThis.recordStudy?.("lauf")
 storage.set('percentRun',JSON.stringify(stats))
 yard.innerHTML=`<div class="runFinish"><strong>${stars===5?'Perfekte Runde!':'Alle fünf gelöst!'}</strong>
 <div>${stars} von 5 auf Anhieb richtig</div>
 <div>Rekord ${stats.best}/5 · ${stats.total} ★ in ${stats.rounds} Runde(n)</div>
 <button class="primary">Noch einmal</button><a href="${menu}">Zur Spielauswahl</a></div>`
 yard.querySelector('button').onclick=round
 return
 }
 answers.forEach(b=>{b.className='';b.textContent='–'})
 await walk(34,58)
 active=null;busy=false;enableCards()
 question.textContent='Nächste Karte'
 hint.textContent='Wähle links ein Fragezeichen.'
 })
 }
 round()
 return ()=>{stopped=true;cancelAnimationFrame(frame);document.body.classList.remove('running')}
}

