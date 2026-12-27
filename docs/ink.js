// Each pair encodes one point on a 10 by 10 grid. Spaces separate strokes.
const digitShapes=[
 ['402103061839587786836140','30210306182948676663614030','201103061839586876735120'],
 ['034049','04315059','5059','4049 1979','034049 1979','044049','154059'],
 ['023060728364270979','012050627354160829475779','0220506273550879','013060725407183879'],
 ['01205062735434758677593918','007034647678592908','012050627344657678592908','0070255567791908'],
 ['400676 6069','400686 5059','000575 5059','102565 6069','400575 6369'],
 ['70100424547577592908','70100434647577592908','601014446577582909','70101434647668592908'],
 ['60220306183958777554241406','502103061839586765432405','704113051829597775542405'],
 ['007029','007029 1565','02017029','007039','007039 1565','007059 2575'],
 ['3444131120507263441607285968765434','340311305071635416082958775534','44231221406173542506182958776544','44131130507263442507182958676544'],
 ['7472602011032444747039','7461401103245474785919','64614011032454646069','7371502011032554737039','604011032454626069']
]
function sampleInk(paths,lean=0){
 const pts=paths.flat()
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const left=Math.min(...xs),top=Math.min(...ys)
 const w=Math.max(...xs)-left,h=Math.max(...ys)-top
 if(!h)return []
 const dots=[]
 for(const path of paths){
 let prev
 for(const [x,y] of path){
 const v=(y-top)/h,u=(x-left-w/2)/Math.max(w,h*.55)*.67+lean*(v-.5)
 if(prev){
 const n=Math.ceil(Math.hypot(u-prev[0],v-prev[1])*32)
 for(let k=0;k<n;k++)dots.push([prev[0]+(u-prev[0])*k/n,prev[1]+(v-prev[1])*k/n])
 }
 prev=[u,v]
 }
 }
 return Array.from({length:48},(_,k)=>dots[Math.floor(k*dots.length/48)]).filter(Boolean)
}
const inkModels=digitShapes.map(group=>group.flatMap(shape=>{
 const paths=shape.split(' ').map(s=>s.match(/../g).map(pair=>[+pair[0],+pair[1]]))
 return [-.16,0,.16].map(s=>sampleInk(paths,s))
}))
function inkDistance(a,b){
 let sum=0
 for(const [x,y] of a){
 let min=Infinity
 for(const [u,v] of b)min=Math.min(min,(x-u)**2+(y-v)**2)
 sum+=min
 }
 return sum
}
function guessDigit(paths){
 const dots=sampleInk(paths)
 if(!dots.length)return ''
 const scores=inkModels.map(group=>Math.min(...group.map(model=>inkDistance(dots,model)+inkDistance(model,dots))))
 return String(scores.indexOf(Math.min(...scores)))
}
function writeAnswer(answer){
 const dialog=document.createElement('dialog')
 dialog.className='inkDialog'
 dialog.setAttribute('aria-label','Ergebnis schreiben')
 dialog.innerHTML=`<header>Ergebnis schreiben<button aria-label="Schließen">✕</button></header>
 <p>Schreibe pro Feld eine Ziffer. Tippe auf die erkannte Zahl darunter, um sie zu ändern.</p>
 <div class="digits"></div><div class="tools"><button id="clearInk">Löschen</button><button id="commaInk">Komma</button><button class="go" id="useInk">Übernehmen</button></div>`
 document.body.append(dialog)
 const cells=[],values=answer.value.replace('.',',').split('')
 let comma=values.indexOf(',')
 if(comma>=0)values.splice(comma,1)
 if(values.length>5||values.some(v=>!/\d/.test(v))){values.length=0;comma=-1}
 function refresh(){
 cells.forEach(({button},i)=>button.textContent=(values[i]||'·')+(comma===i+1?',':''))
 use.disabled=!values.join('')||comma>=0&&!values.slice(comma).join('')
 }
 const use=dialog.querySelector('#useInk')
 for(let i=0;i<5;i++){
 const cell=document.createElement('div')
 cell.innerHTML='<canvas width="180" height="330"></canvas><button aria-label="Ziffer '+(i+1)+' ändern"></button>'
 dialog.querySelector('.digits').append(cell)
 const canvas=cell.firstChild,button=cell.lastChild,ctx=canvas.getContext('2d')
 let paths=[],active=null,last=0
 function clear(){
 paths=[];values[i]='';ctx.clearRect(0,0,180,330);refresh()
 }
 cells.push({clear,button})
 button.onclick=()=>{
 const pick=document.createElement('div')
 pick.className='inkPick'
 dialog.querySelector('.inkPick')?.remove()
 for(const digit of [...'0123456789','Löschen']){
 const b=document.createElement('button')
 b.textContent=digit
 b.onclick=()=>{clear();values[i]=digit.length===1?digit:'';refresh();pick.remove()}
 pick.append(b)
 }
 dialog.querySelector('.digits').after(pick)
 }
 function point(e){
 const r=canvas.getBoundingClientRect()
 const x=(e.clientX-r.left)*180/r.width,y=(e.clientY-r.top)*330/r.height
 paths.at(-1).push([x,y])
 ctx.lineTo(x,y);ctx.stroke()
 }
 canvas.onpointerdown=e=>{
 if(active!==null||!e.isPrimary)return
 dialog.querySelector('.inkPick')?.remove()
 if(Date.now()-last>1400)clear()
 active=e.pointerId;canvas.setPointerCapture(active)
 paths.push([]);ctx.beginPath();ctx.strokeStyle='#284f95';ctx.lineWidth=8;ctx.lineCap=ctx.lineJoin='round'
 point(e)
 }
 canvas.onpointermove=e=>{if(active===e.pointerId)point(e)}
 canvas.onpointerup=e=>{
 if(active!==e.pointerId)return
 point(e);active=null;last=Date.now()
 values[i]=guessDigit(paths);refresh()
 }
 canvas.onpointercancel=()=>{active=null;clear()}
 }
 dialog.querySelector('header button').onclick=()=>dialog.close()
 const leave=()=>dialog.close()
 window.addEventListener('hashchange',leave)
 dialog.onclose=()=>{window.removeEventListener('hashchange',leave);dialog.remove()}
 dialog.querySelector('#clearInk').onclick=()=>{comma=-1;cells.forEach(c=>c.clear());dialog.querySelector('.inkPick')?.remove()}
 dialog.querySelector('#commaInk').onclick=()=>{
 if(comma>=0)comma=-1
 else{
 if(!values.join(''))values[0]='0'
 comma=values.findLastIndex(Boolean)+1
 if(comma===5)comma=-1
 }
 refresh()
 }
 use.onclick=()=>{
 answer.value=comma<0?values.join(''):(values.slice(0,comma).join('')||'0')+','+values.slice(comma).join('')
 dialog.close()
 }
 refresh();dialog.showModal()
}
