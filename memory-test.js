const assert = require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {memoryDeck}=require('node:vm').runInNewContext(readFileSync('docs/memory.js','utf8')+';({memoryDeck})')
for (const percent of [true,false]) for (const n of [20,28,31]) for(let r=0;r<50;r++){
  const deck=memoryDeck(percent,n)
  assert.equal(deck.length,n*2)
  assert.equal(new Set(deck.map(c=>c.value)).size,n)
  for(const card of deck){
    const nums=card.face.match(/\d+/g).map(Number)
    const [a,b,c]=nums
    assert.equal(card.value,nums.length===1?a:percent?a*b/100:b/a*c)
    const pair=deck.filter(t=>t.value===card.value)
    assert.equal(pair.length,2)
    assert.equal(pair.filter(t=>t.face.includes('\n')).length,1)
  }
}
