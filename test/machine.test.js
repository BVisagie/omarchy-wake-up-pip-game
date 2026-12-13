import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boards,stock,placement,fresh} from '../src/boards.js'
import {solutions,arrange,run} from './examples.js'
import {blank,validLayout,restore} from '../src/save.js'
for(const example of solutions){
  const [n,event,...pieces]=example
  test(n+' / '+event,()=>{
    const b=boards[n-1]
    assert.ok(validLayout(b,arrange(example),false,{}))
    const {events,outcome}=run(example)
    assert.equal(outcome,event)
    for(let i=0;i<100;i++)assert.deepEqual(run(example).events,events)
    assert.equal(run([n]).outcome,'miss')
    if(n===8||n===12)assert.equal(run([n,event,...pieces.slice(1)]).outcome,'miss')
    if(n<=4){
      for(const phase of [.2,.45,.6,.79,.999])assert.equal(run(example,phase).outcome,event)
      for(const [j,p] of pieces.entries()){
        const wins=new Set()
        for(const x of [-32,0,32])for(const y of [-32,0,32]){
          const z=structuredClone(example)
          const pos=placement(b,[],p[0],p[1]+x,p[2]+y)
          if(!pos)continue
          z[j+2].splice(1,2,...pos)
          if(run(z).outcome===event)wins.add(pos.join())
        }
        assert.ok(wins.size>=3)
      }
    }
  })
}
test('saved answers, sandbox stock and bad input',()=>{
  const data=blank()
  for(const t of solutions)(data.wins[t[0]]??={})[t[1]]=arrange(t)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(data))),data)
  const tray=stock(boards[0],fresh(boards[0]),true,data.wins)
  assert.equal(tray.find(p=>p.kind==='mirror').count,0)
  assert.equal(tray.find(p=>p.kind==='rail').count,4)
  assert.equal(stock(boards[0],Array(12).fill({kind:'rail'}),true,data.wins).some(v=>v.count),false)
  data.wins[1].tickle[0].x=0
  assert.throws(()=>restore(data))
})
