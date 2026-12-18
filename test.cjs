const assert=require('node:assert/strict')
const fs=require('node:fs')
const nodes={}
global.document={body:{},getElementById:id=>nodes[id]??={querySelector:()=>({})}}
global.window={scrollTo(){}}
global.history={pushState(){}}
global.location={hash:''}
global.localStorage={getItem:()=>null,setItem(){}}
global.fetch=()=>new Promise(()=>{})
eval(fs.readFileSync('app.js','utf8')+`
assert.equal(demo,false)
assert.deepEqual(real.map(p=>p.id),['667#swag','ノウゼン#Eren','KevinBBLSexyBoy#Loïc'])
assert.equal(rankedGame({q:420}),true)
assert.equal(rankedGame({q:440}),true)
assert.equal(rankedGame({q:450}),false)
for(let t=0;t<6;t++){go(t);assert.ok(el('body').innerHTML)}
assert.equal(Object.keys(roles).length,5)
assert.equal(breakdownGame(fake[0],fake[0].games[0]).ref.includes(fake[0].games[0]),false)
console.log('Tests OK')
`)
