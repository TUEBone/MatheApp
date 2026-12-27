const $ = s=>document.querySelector(s)
const themes=['Cozy','Natur','Sternenwelt']
const icons={
 game:'<path d="M7 5h10q3 0 4 5l1 7q0 5-5-1l-1-1H8l-1 1q-5 6-5 1l1-7q1-5 4-5Z M6 10h4M8 8v4M16 11h.1M18 9h.1"/>',
 calc:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 11h.2M12 11h.2M16 11h.2M8 15h.2M12 15h.2M16 15v4M8 19h4"/>',
 percent:'<circle cx="6" cy="6" r="3.3"/><circle cx="18" cy="18" r="3.3"/><path d="M5 21 19 3"/>',
 cards:'<path d="M5 8 1 9l3 12 13-3"/><rect x="7" y="4" width="15" height="12" rx="2" transform="rotate(12 14 10)"/>',
 pen:'<path d="m3 21 1-5L18 2l4 4L8 20zM15 5l4 4"/>',
 next:'<path d="m9 5 7 7-7 7"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'
const storage={
 get(key){try{return localStorage.getItem('mathe.'+key)}catch{}},
 set(key,value){try{localStorage.setItem('mathe.'+key,value)}catch{}}
}
let learner=storage.get('name')||'', editing=!learner
const nav=$('nav'), panel=$('article'), welcome=$('#welcome')
nav.innerHTML=themes.map(t=>'<button>'+t+'</button>').join('')
function theme(i){
 document.body.dataset.theme=i
 Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 storage.set('theme',i)
}
Array.from(nav.children).forEach((b,i)=>b.onclick=()=>theme(i))
theme(Number(storage.get('theme'))||0)
pose($('#sprite'))

let stopGame
function render(){
 stopGame?.()
 stopGame=null
 document.body.classList.remove('gaming')
 panel.setAttribute('aria-live','polite')
 const [g,t,m]=location.hash.slice(1).split('/')
 const grade=Number(g)>=7&&Number(g)<=13?Number(g):7
 const topics=curriculum[grade]||[]
 const topic=topics[Number(t)], mode=modes[Number(m)]
 const home='#'+grade
 const back=(url,title)=>'<a class="back" href="'+url+'">‹ '+title+'</a>'
 const row=(url,key,text)=>'<a class="row" href="'+url+'"><i>'+icon(key)+'</i>'+text+icon('next')+'</a>'
 document.body.classList.toggle('inside',!!t&&!editing)
 document.body.classList.toggle('working',!!(topic&&mode&&!editing))
 if(editing){
  welcome.innerHTML='<h1>Willkommen!</h1><p>Wie heißt du?</p>'
  panel.innerHTML='<form><label for="name">Dein Vorname</label><input id="name" autocomplete="given-name" required maxlength="20" placeholder="z. B. Emilia"><button class="primary">'+(learner?'Speichern':'Los geht’s →')+'</button></form>'
  $('#name').value=learner
  $('form').onsubmit=e=>{
   e.preventDefault()
   const value=$('#name').value.trim()
   if(!value) return $('#name').focus()
   learner=value
   storage.set('name',value)
   editing=false
   render()
  }
  return
 }
 welcome.innerHTML='<h1><button id="rename" title="Name ändern"></button></h1><select aria-label="Klasse">'+Array.from({length:7},(_,i)=>'<option value="'+(7+i)+'">Klasse '+(7+i)+'</option>').join('')+'</select>'
 $('#rename').textContent='Hallo '+learner+'!'
 $('#rename').onclick=()=>{editing=true;render();$('#name').select()}
 $('select').value=grade
 $('select').onchange=e=>location.hash=e.target.value
 const choices=topics.map((item,i)=>row(home+'/'+i+(mode?'/'+m:''),item.icon,item.title)).join('')
 const shortcuts=modes.map((label,j)=>'<a href="'+home+'/'+(topic?t:'wahl')+'/'+j+'">'+icon(j?'pen':'cards')+label+'</a>').join('')
 const practice=row(home+'/mal','calc','Einmaleins')
 if(m==='0'&&(topic||t==='wahl')){
  flashcards(panel,grade,topic?t:null)
 }else if(t==='mal'){
  if(m==='minute'||m==='ballons'){
   document.body.classList.add('gaming')
   panel.setAttribute('aria-live','off')
   stopGame=timesGame(panel,home+'/mal',m)
  }else{
   panel.innerHTML=back(home,'Start')+'<h2>Kleines Einmaleins</h2>'+row(home+'/mal/minute','pen','1-Minuten-Training')+row(home+'/mal/ballons','game','Ballonjagd')+timesReport()
  }
 }else if(!topics.length){
  panel.innerHTML=practice+'<div class="paper">Für Klasse '+grade+' kommen bald neue Themen.</div>'+back('#7','Zu Klasse 7')
 }else if(topic?.icon==='percent'&&m==='spiele'){
  const menu=home+'/'+t+'/spiele', game=location.hash.split('/')[3]
  if(['minute','ballons','lauf'].includes(game)){
   document.body.classList.add('gaming')
   panel.setAttribute('aria-live','off')
   stopGame=game==='lauf'?percentRun(panel,menu):timesGame(panel,menu,game,true)
  }else{
   panel.innerHTML=back(home+'/'+t,'Prozentrechnung')+'<h2>Spiele</h2>'+row(menu+'/minute','pen','1-Minuten-Training')+row(menu+'/ballons','game','Ballonjagd')+row(menu+'/lauf','percent','Prozentlauf')+timesReport(true)
  }
 }else if(topic&&mode){
  workbook(topic,Number(t),mode,home+'/'+t)
 }else if(topic){
  panel.innerHTML=back(home,'Themen')+'<h2>'+topic.title+'</h2>'+modes.map((label,j)=>row(home+'/'+t+'/'+j,j?'pen':'cards',label)).join('')+(topic.icon==='percent'?row(home+'/'+t+'/spiele','game','Spiele'):'')+report()
 }else{
  panel.innerHTML=(mode?back(home,mode+' · Thema wählen'):'')+choices+(mode?'':practice+'<footer>'+shortcuts+'</footer>')
 }
}
window.onhashchange=render
render()

const settingsDialog = $('dialog')
$('#settings').onclick = () => {
  $('details').open = false
  settingsDialog.showModal()
}
$('#close').onclick = () => settingsDialog.close()
nav.addEventListener('click', event => {
  if (event.target.closest('button')) settingsDialog.close()
})





