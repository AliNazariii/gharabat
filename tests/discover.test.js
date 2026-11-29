import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

async function data(name) {
  return JSON.parse(await readFile(new URL('../public/data/' + name + '.json', import.meta.url)))
}

const [book, graph, game] = await Promise.all(['book', 'discover', 'game'].map(data))
const topics = new Map(book.sections.flatMap(section => section.topics.map(topic => [topic.id, topic])))
const nodes = new Map(graph.nodes.map(node => [node.id, node]))
const lines = new Map([...topics].map(([id, topic]) => [id, topic.text.split('\n')]))

test('all book entries and numbered concepts are represented, and every concept has source evidence', () => {
  assert.equal(nodes.size, graph.nodes.length)
  assert.equal(graph.stats.topics, topics.size)
  const concepts = [...topics.keys()].filter(id => /^(love|mystic|didactic)-\d+$/.test(id))
  assert.equal(concepts.length, 154)
  const connected = new Set(graph.edges.flatMap(edge => [edge.from, edge.to]))
  for (const id of topics.keys()) assert.equal(nodes.get(id).label, topics.get(id).title)
  for (const id of concepts) assert.ok(connected.has(id), id)
  assert.deepEqual(new Set(graph.nodes.filter(n => n.type === 'topic').map(n => n.id)), new Set(topics.keys()))
  for (const e of graph.edges) {
    assert.ok(nodes.has(e.from) && nodes.has(e.to))
    assert.ok(e.line >= 1 && e.quote, e.topicId)
    const evidence = lines.get(e.topicId).slice(e.line - 1, e.line - 1 + e.quote.split('\n').length).join('\n')
    assert.equal(evidence, e.quote)
  }
})

test('appendix links match every numbered assignment, including unnumbered lessons', () => {
  const linked = graph.edges.filter(e => e.kind === 'appendix')
  assert.equal(linked.length, book.references.flatMap(r => r.topicIds).length)
  for (const edge of linked) {
    assert.equal(nodes.get(edge.from).type, 'reference')
    assert.equal(nodes.get(edge.to).type, 'topic')
    assert.match(edge.topicId, /^appendix-part-[1-4]$/)
  }
})

test('recurrence requires two different book locations and retains their distinct credited poets', () => {
  for (const life of graph.lives) {
    assert.equal(nodes.get(life.id).type, 'verse')
    assert.ok(new Set(life.occurrences.map(o => o.topicId)).size >= 2)
    for (const o of life.occurrences) assert.ok(o.quote.startsWith(lines.get(o.topicId)[o.line - 1]))
  }
  const life = graph.lives.find(l => nodes.get(l.id).a.includes('به نزد آن که جانش'))
  assert.deepEqual(life.occurrences.map(o => [o.topicId, o.poet]), [
    ['keywords-10','سعدی'], ['mystic-05','شیخ محمود شبستری']
  ])
  assert.ok(life.occurrences.every(o => o.context))
  assert.equal(nodes.get(life.id).poet, undefined)
})

test('exercise membership and explicitly supported semantic relationships are different edge kinds', () => {
  const related = graph.edges.filter(e => e.from === 'phrase-harekat')
  assert.equal(related.length, 2)
  assert.match(nodes.get(related.find(e => e.kind === 'affinity').to).a, /رزق هر\s*چند/)
  assert.match(nodes.get(related.find(e => e.kind === 'contrast').to).a, /نرفت از پیش/)
  assert.ok(related.every(e => e.topicId === 'answers-pack-28' && e.quote.includes('تقابل')))
  assert.ok(graph.edges.every(e => !e.topicId.startsWith('questions-pack-') || e.kind === 'occurrence'))
  const fused = graph.edges.find(e => e.from === 'questions-pack-01' && e.line === 38 && e.kind === 'occurrence')
  assert.match(nodes.get(fused.to).a, /^چه اندیشه/)
  assert.match(fused.quote, /تناسب مفهومی ندارد/)
  assert.ok(graph.edges.some(e => e.kind === 'contrast' && e.topicId === 'answers-pack-30'))
  assert.ok(graph.edges.some(e => e.kind === 'reference' && e.to === 'mystic-03' && e.topicId === 'mystic-practice-answers'))
})

test('each reading lesson and each interpretation case has a usable source', () => {
  const covered = new Set(graph.unfold.map(card => card.topicId))
  const lessons = [...topics.keys()].filter(id => /^(words|sentences|keywords)-\d+$/.test(id))
  assert.equal(lessons.length, 52)
  for (const id of lessons) assert.ok(covered.has(id), id)
  for (const card of graph.unfold) {
    assert.ok(lines.get(card.topicId)[card.line - 1])
    for (const state of card.states) {
      assert.ok(state.text.trim())
      if (state.focus) assert.ok(state.text.includes(state.focus))
    }
  }
  const cases = new Map(graph.cases.map(c => [c.id,c]))
  for (const c of graph.cases) {
    const q = game.questions.find(q => q.id === c.id)
    assert.equal(c.line, q.questionLine)
    assert.equal(c.answerLine, q.answerLine)
    assert.equal(c.options.length, 4)
    assert.ok(c.analysis)
  }
  assert.match(cases.get('pack-28-03').analysis, /نه خاکساری/)
  assert.match(cases.get('pack-29-02').analysis, /۲ و ۱/)
  assert.match(cases.get('pack-29-02').analysis, /دوم و سوم/)
})
