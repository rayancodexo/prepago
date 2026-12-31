const fs = require('node:fs')
const assert = require('node:assert/strict')
const dir = __dirname + '/../dist/cours/informatique/'
const methods = {...require('./methods-sup.cjs'), ...require('./methods-spe.cjs')}
assert.deepEqual(Object.keys(methods).sort(), fs.readdirSync(dir).filter(f=>f.endsWith('.html')).map(f=>f.slice(0,-5)).sort())
for (const [title,problem,steps] of Object.values(methods)) {
  assert(title && problem && steps.length === 3)
  for (const [name,cells,question,choices,correct,hint,why] of steps) {
    assert(name && question && hint && why && choices.length===3 && new Set(choices).size===3 && choices[correct])
    assert(cells.filter(c=>c.startsWith('*')).length===1)
  }
}
fs.writeFileSync(dir+'methodes.json', JSON.stringify(methods,null,2)+'\n')
