function shuffle(items) {
  for (let i=items.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}

// Each numerical answer occurs exactly once, even when several tasks could yield it.
function memoryDeck(percent,count) {
  const pool=new Map()
  function add(value,face,description) {
    if (!pool.has(value)) pool.set(value,[])
    pool.get(value).push({value,face,description})
  }
  if (percent) {
    for (const rate of [10,20,25,50,75]) {
      for (let base=10;base<=200;base+=10) {
        const result=rate*base/100
        if (Number.isInteger(result)) add(result,rate+' %\nvon '+base,rate+' % von '+base)
      }
    }
  } else {
    for (let unit=1;unit<=10;unit++) {
      for (let target=2;target<=10;target++) {
        for (let start=2;start<=5;start++) {
          if (start===target) continue
          add(unit*target,start+'→'+start*unit+'\n'+target+'→?',start+' Hefte kosten '+start*unit+' €. Was kosten '+target+' Hefte?')
        }
      }
    }
  }
  const values=shuffle([...pool.keys()].filter(n=>n!==20)).slice(0,count-1)
  values.push(20)
  return shuffle(values.flatMap(value=>{
    const options=pool.get(value)
    const task=percent&&value===20?options.find(o=>o.description==='20 % von 100'):shuffle(options)[0]
    const answer=value+(percent?'':' €')
    return [task,{value,face:answer,description:answer}]
  }))
}

function memory(root,topic,parent,learner) {
  const percent=topic.icon==='percent'
  const sizes=[[5,8],[7,8],[7,9]]
  const modes=['Alleine','Gegen Computer','Zu zweit']
  let timer,mode=0,size=0
  const heading='<div class="gameHead"><a href="'+parent+'">‹ '+topic.title+'</a><h1>Memory</h1></div>'
  function options(name,labels,index) {
    return labels.map((text,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'" '+(index===i?'checked':'')+'><span>'+text+'</span></label>').join('')
  }
  function setup() {
    clearTimeout(timer)
    root.innerHTML=heading+'<form class="setup"><p>Finde zu jeder Aufgabe das passende Ergebnis.</p><div class="example">'+
      (percent?'20 % von 100 &nbsp; ↔ &nbsp; 20':'2 Hefte für 6 € · 5 Hefte für ? &nbsp; ↔ &nbsp; 15 €')+
      '</div><fieldset><legend>Spielmodus</legend>'+options('mode',modes,mode)+'</fieldset><fieldset class="sizes"><legend>Spielfeld</legend>'+
      options('size',sizes.map(([x,y])=>x+' × '+y+'<small>'+Math.floor(x*y/2)+' Paare</small>'),size)+
      '</fieldset><small id="rules"></small><button class="primary">Memory starten</button></form>'
    const form=root.querySelector('form')
    form.onchange=()=>{
      const data=new FormData(form)
      mode=Number(data.get('mode'))
      size=Number(data.get('size'))
      root.querySelector('#rules').textContent=(mode===0?'Finde alle Paare mit möglichst wenigen Versuchen.':(mode===2?'Spielt abwechselnd am selben Gerät. ':'')+'Wer ein Paar findet, ist noch einmal dran.')+(size===2?' In der Mitte siehst du die gefundenen Paare.':'')
    }
    form.onchange()
    form.onsubmit=e=>{e.preventDefault();play()}
    window.scrollTo(0,0)
  }
  function play() {
    const [cols,rows]=sizes[size], total=Math.floor(cols*rows/2)
    const deck=memoryDeck(percent,total)
    const players=[learner,mode===1?'Computer':'Spieler 2']
    const points=[0,0], seen=new Set(), found=new Set()
    let turn=0,first=null,locked=false,tries=0
    root.innerHTML=heading+'<div class="score"><div id="points"></div><div id="message" role="status"></div></div><div class="board"></div><button class="leave">Zur Spielauswahl</button>'
    const board=root.querySelector('.board'),message=root.querySelector('#message')
    board.style.setProperty('--cols',cols)
    root.querySelector('.leave').onclick=setup
    const buttons=deck.map((card,i)=>{
      if (size===2&&i===total) board.insertAdjacentHTML('beforeend','<div class="counter"></div>')
      const b=document.createElement('button')
      b.className='tile'
      b.onclick=()=>{if (!computer()) flip(i)}
      board.append(b)
      return b
    })
    function computer(){return mode===1&&turn===1}
    function cover(i) {
      const b=buttons[i]
      b.textContent=percent?'%':'↗'
      b.className='tile'
      b.setAttribute('aria-label','Karte '+(i+1))
    }
    buttons.forEach((_,i)=>cover(i))
    function score() {
      const pairs=found.size/2
      root.querySelector('#points').textContent=mode?players[0]+' '+points[0]+' · '+points[1]+' '+players[1]:pairs+' / '+total+' Paare · Versuche '+tries
      if (size===2) board.querySelector('.counter').textContent=pairs+'/'+total
    }
    function ready() {
      score()
      if (found.size===deck.length) {
        const result=!mode?'Alle Paare gefunden!':points[0]===points[1]?'Unentschieden!':players[Number(points[1]>points[0])]+' gewinnt!'
        board.innerHTML='<div class="finish"><h2></h2><button class="primary">Noch einmal</button></div>'
        board.querySelector('h2').textContent=result
        board.querySelector('button').onclick=play
        message.textContent=tries+' Versuche'
        window.scrollTo(0,0)
        return
      }
      message.textContent=mode?players[turn]+' ist dran':'Decke zwei Karten auf.'
      if (computer()) timer=setTimeout(bot,850)
    }
    function bot() {
      // Only use values of previously exposed cards.
      const known=[...seen].filter(i=>!found.has(i)&&i!==first)
      const match=known.find(i=>first===null?
        known.some(j=>i!==j&&deck[i].value===deck[j].value):deck[first].value===deck[i].value)
      const unknown=buttons.map((_,i)=>i).filter(i=>!seen.has(i))
      flip(match??shuffle(unknown.length?unknown:known)[0])
    }
    function flip(i) {
      if (locked||found.has(i)||first===i) return
      seen.add(i)
      const b=buttons[i], card=deck[i]
      b.classList.add('open')
      b.textContent=card.face
      b.setAttribute('aria-label',card.description)
      message.textContent=card.description
      if (first===null) {
        first=i
        if (computer()) timer=setTimeout(bot,1200)
        return
      }
      locked=true
      tries++
      const hit=card.value===deck[first].value
      message.textContent=deck[first].description+' · '+card.description+(hit?' ✓':' ✕')
      if (hit) {
        points[turn]++
        for (const j of [first,i]) {
          found.add(j)
          buttons[j].classList.add('pair')
        }
      }
      score()
      timer=setTimeout(()=>{
        if (hit) {
          for (const j of [first,i]) buttons[j].disabled=true
        } else {
          cover(first)
          cover(i)
          if (mode) turn=1-turn
        }
        first=null
        locked=false
        ready()
      },hit?1050:1900)
    }
    ready()
    window.scrollTo(0,0)
  }
  setup()
  return ()=>clearTimeout(timer)
}
