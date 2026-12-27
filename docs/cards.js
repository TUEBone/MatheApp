function flashcards(root,grade,topicId){
 const base='#'+grade+'/'+(topicId??'wahl')+'/0'
 const back='#'+grade+(topicId===null?'':'/'+topicId)
 const key='mathe.cards.'+grade
 const side=(text='')=>({text,lines:[]})
 const folders=JSON.parse(localStorage.getItem(key)||'null')||
  (curriculum[grade]||[]).map(t=>({name:t.title,cards:[[side(t.question),side(t.answer+'\n\n'+t.hint)]]}))
 const [,,,folderId,index,action]=location.hash.slice(1).split('/')
 const folder=folders[folderId],card=folder?.cards[index]
 const folderURL=base+'/'+folderId
 const edit=folder&&(index==='neu'||(card&&action==='edit'))
 const large=!!(edit||card)
 document.body.classList.toggle('working',large)
 const link=(url,title)=>'<a class="back" href="'+url+'">‹ '+title+'</a>'
 function save(url){
 try{localStorage.setItem(key,JSON.stringify(folders))}
 catch{alert('Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.');return false}
 location.hash=url
 return true
 }
 function list(items,label,url,subtitle){
 items.forEach((item,i)=>{
 const line=document.createElement('a')
 line.href=url+'/'+i
 line.className='fcItem'
 line.innerHTML='<span></span><small></small><b>›</b>'
 line.firstChild.textContent=label(item,i)
 line.children[1].textContent=subtitle(item,i)
 root.append(line)
 })
 }
 if(!folder){
 root.innerHTML=link(back,topicId===null?'Start':'Thema')+'<h2>Karteikarten</h2><button class="primary" id="createFolder">+ Ordner anlegen</button><form hidden id="folderForm"><label for="folderName">Ordnername</label><input id="folderName" required maxlength="60" placeholder="z. B. Brüche"><button class="primary">Anlegen</button></form>'
 $('#createFolder').onclick=()=>{$('#folderForm').hidden=false;$('#folderName').focus()}
 $('#folderForm').onsubmit=e=>{
 e.preventDefault()
 const name=$('#folderName').value.trim()
 if(!name)return
 folders.push({name,cards:[]})
 if(!save(base+'/'+(folders.length-1)))folders.pop()
 }
 list(folders,f=>f.name,base,f=>f.cards.length===1?'1 Karte':f.cards.length+' Karten')
 if(topicId!==null&&root.querySelectorAll('.fcItem')[topicId])root.insertBefore(root.querySelectorAll('.fcItem')[topicId],root.querySelector('.fcItem'))
 return
 }
 if(!large){
 root.innerHTML=link(base,'Alle Ordner')+'<h2></h2><a class="primary fcNew" href="'+folderURL+'/neu">+ Karte erstellen</a>'
 $('article h2').textContent=folder.name
 list(folder.cards,(c,i)=>c[0].text||'Handschrift · '+(i+1),folderURL,(_,i)=>'Karte '+(i+1))
 root.querySelectorAll('.fcItem').forEach((line,i)=>{
 const pencil=document.createElement('a')
 pencil.href=line.getAttribute('href')+'/edit'
 pencil.className='fcEdit'
 pencil.textContent='✎ Bearbeiten'
 pencil.setAttribute('aria-label','Karte '+(i+1)+' bearbeiten')
 const wrap=document.createElement('div')
 wrap.className='fcPair'
 line.replaceWith(wrap);wrap.append(line,pencil)
 })
 return
 }
 let page=0
 const data=edit?(card?structuredClone(card):[side(),side()]):card
 const pos=Number(index)
 root.innerHTML=link(folderURL,'Zum Ordner')+`<div class="sheet fcSheet">
 <div class="line"><strong id="fcTitle"></strong><span id="fcSide"></span></div>
 ${edit?'<div class="tools"><button id="fcSwitch"></button><button id="fcText">Tastatur</button><button id="fcPen">✎ Stift</button><button id="fcUndo" aria-label="Letzten Strich entfernen">↶</button></div>':''}
 <div class="fcSpace"><div class="fcPaper"></div></div>
 ${edit?'<div class="line"><a href="'+folderURL+'">Abbrechen</a><button class="go" id="fcSave">Speichern</button></div><small role="status"></small>':
 '<div class="line"><button id="fcPrev">‹ Zurück</button><button class="go" id="fcFlip">Umdrehen</button><button id="fcNext">Weiter ›</button></div>'}
 </div>`
 const paper=$('.fcPaper')
 $('#fcTitle').textContent=edit?(card?'Karte bearbeiten':'Neue Karte'):'Karte '+(pos+1)+' / '+folder.cards.length
 let pen=false
 function show(){
 const face=data[page],label=page?'Rückseite':'Vorderseite'
 $('#fcSide').textContent=label
 paper.innerHTML=(edit?'<textarea maxlength="1200"></textarea>':'<div class="fcRead"></div>')+'<svg viewBox="0 0 600 480"></svg>'
 const text=paper.firstChild,svg=paper.lastChild
 function stroke(points){
 const path=document.createElementNS('http://www.w3.org/2000/svg','polyline')
 path.setAttribute('points',points.join(' '))
 svg.append(path)
 return path
 }
 face.lines.forEach(stroke)
 if(!edit){
 text.textContent=face.text
 paper.classList.toggle('withInk',!!face.lines.length)
 text.style.fontSize=face.text.length>120?'3.5cqw':face.text.length>45?'5cqw':'7cqw'
 return
 }
 text.value=face.text
 text.placeholder=label+' schreiben …'
 text.setAttribute('aria-label',label)
 text.oninput=()=>face.text=text.value
 $('#fcSwitch').textContent=page?'Zur Vorderseite':'Zur Rückseite'
 function tool(on){
 pen=on
 svg.style.pointerEvents=on?'auto':'none'
 text.readOnly=on
 $('#fcPen').setAttribute('aria-pressed',on)
 $('#fcText').setAttribute('aria-pressed',!on)
 }
 tool(pen)
 $('#fcText').onclick=()=>{tool(false);text.focus()}
 $('#fcPen').onclick=()=>tool(true)
 let active=null,path,points
 function add(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 points.push(Math.round(p.x)+','+Math.round(p.y))
 path.setAttribute('points',points.join(' '))
 }
 svg.onpointerdown=e=>{
 if(active!==null)return
 active=e.pointerId;svg.setPointerCapture(active)
 points=[];face.lines.push(points);path=stroke(points);add(e);add(e)
 }
 svg.onpointermove=e=>{if(e.pointerId===active)add(e)}
 svg.onlostpointercapture=()=>active=null
 $('#fcUndo').onclick=()=>{if(active===null){face.lines.pop();svg.lastChild?.remove()}}
 }
 function flip(){
 page=1-page;show()
 if(!edit&&page===1)globalThis.recordStudy?.("cards")
 if(!edit&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 paper.animate([{transform:'perspective(900px) rotateY(-85deg)'},{transform:'none'}],{duration:280,easing:'ease-out'})
 }
 if(edit){
 $('#fcSwitch').onclick=flip
 $('#fcSave').onclick=()=>{
 const missing=data.findIndex(f=>!f.text.trim()&&!f.lines.length)
 if(missing>=0){
 page=missing;show();$('.fcSheet small').textContent='Bitte beide Seiten ausfüllen.';return
 }
 const id=card?pos:folder.cards.length
 folder.cards[id]=data
 if(!save(folderURL+'/'+id)){if(card)folder.cards[id]=card;else folder.cards.pop()}
 }
 }else{
 paper.onclick=flip
 $('#fcFlip').onclick=flip
 $('#fcPrev').disabled=pos===0
 $('#fcNext').disabled=pos===folder.cards.length-1
 $('#fcPrev').onclick=()=>location.hash=folderURL+'/'+(pos-1)
 $('#fcNext').onclick=()=>location.hash=folderURL+'/'+(pos+1)
 }
 show()
}

