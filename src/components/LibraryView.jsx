import { useRef, useState } from 'react'
import { Download, Upload, Plus, LibraryBig } from 'lucide-react'

const STARTERS = [
  { name: 'Computer Science', topics: ['Programming fundamentals','Data structures','Algorithms','Databases','Operating systems','Computer networks'] },
  { name: 'Mathematics', topics: ['Algebra','Functions','Limits','Differentiation','Integration','Probability and statistics'] },
  { name: 'Physics', topics: ['Motion and forces','Work and energy','Waves','Electricity','Magnetism','Modern physics'] },
  { name: 'Chemistry', topics: ['Atomic structure','Chemical bonding','Stoichiometry','Thermodynamics','Equilibrium','Organic chemistry'] },
  { name: 'Biology', topics: ['Cell biology','Genetics','Evolution','Human physiology','Ecology','Molecular biology'] },
  { name: 'Languages', topics: ['Vocabulary','Grammar','Reading comprehension','Listening','Writing','Speaking'] },
]
const makeId = (type = 'item') => `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`
const clean = (value, max = 240) => typeof value === 'string' ? value.trim().slice(0,max) : ''

function normalizePrompt(prompt) {
  const question = clean(prompt?.question), answer = clean(prompt?.answer,1200)
  if (!question || !answer) return null
  const attempts = Array.isArray(prompt.attempts) ? prompt.attempts.slice(-20).map(a => ({
    rating: Math.max(1,Math.min(5,Math.round(Number(a?.rating)||1))),
    reviewedAt: Number.isFinite(Number(a?.reviewedAt)) ? Number(a.reviewedAt) : Date.now(),
  })) : []
  return { id:makeId('recall'), question, answer, createdAt:Number(prompt.createdAt)||Date.now(),
    nextReviewAt:prompt.nextReviewAt == null ? null : (Number.isFinite(Number(prompt.nextReviewAt)) ? Number(prompt.nextReviewAt) : null),
    lastReviewedAt:prompt.lastReviewedAt == null ? null : (Number.isFinite(Number(prompt.lastReviewedAt)) ? Number(prompt.lastReviewedAt) : null),
    reviewCount:Math.max(0,Math.floor(Number(prompt.reviewCount)||attempts.length)),
    confidenceScore:Math.max(0,Math.min(100,Math.round(Number(prompt.confidenceScore)||0))), attempts }
}
function normalizeImport(data) {
  const rows = Array.isArray(data) ? data : data?.subjects
  if (!Array.isArray(rows)) throw new Error('This is not a Learnova subject-library JSON file.')
  if (rows.length > 100) throw new Error('The file contains too many subjects (maximum 100).')
  return rows.map(row => {
    const name = clean(row?.name,80)
    if (!name) return null
    const topics = (Array.isArray(row.topics) ? row.topics : []).slice(0,300).map(topic => {
      const topicName = clean(topic?.name,80)
      if (!topicName) return null
      return { id:makeId('topic'), name:topicName, createdAt:Date.now(),
        prompts:(Array.isArray(topic.prompts)?topic.prompts:[]).map(normalizePrompt).filter(Boolean).slice(0,500) }
    }).filter(Boolean)
    return { id:makeId('subject'), name, createdAt:Date.now(), topics }
  }).filter(Boolean)
}
function mergeLibrary(current, incoming) {
  const result = current.map(subject => ({
    ...subject,
    topics: (subject.topics || []).map(topic => ({
      ...topic,
      prompts: Array.isArray(topic.prompts) ? [...topic.prompts] : [],
    })),
  }))
  for (const subject of incoming) {
    const targetIndex = result.findIndex(item => item.name.toLowerCase() === subject.name.toLowerCase())
    if (targetIndex === -1) {
      result.push(subject)
      continue
    }
    const target = result[targetIndex]
    const topics = [...target.topics]
    for (const topic of subject.topics) {
      const topicIndex = topics.findIndex(item => item.name.toLowerCase() === topic.name.toLowerCase())
      if (topicIndex === -1) {
        topics.push(topic)
        continue
      }
      const existing = topics[topicIndex]
      const known = new Set(existing.prompts.map(prompt => prompt.question.toLowerCase()))
      const additions = (topic.prompts || []).filter(prompt => !known.has(prompt.question.toLowerCase()))
      if (additions.length) {
        topics[topicIndex] = { ...existing, prompts: [...existing.prompts, ...additions] }
      }
    }
    result[targetIndex] = { ...target, topics }
  }
  return result
}

export default function LibraryView({ subjects = [], onChange }) {
  const [subjectName,setSubjectName] = useState('')
  const [topicName,setTopicName] = useState('')
  const [selectedSubjectId,setSelectedSubjectId] = useState(subjects[0]?.id || '')
  const [starter,setStarter] = useState(STARTERS[0].name)
  const [status,setStatus] = useState('')
  const fileRef = useRef(null)

  function addSubject(event) {
    event.preventDefault()
    const name = subjectName.trim()
    if (!name || subjects.some(s => s.name.toLowerCase() === name.toLowerCase())) return
    const subject = { id:makeId('subject'), name, topics:[], createdAt:Date.now() }
    onChange(current => [...current,subject]); setSelectedSubjectId(subject.id); setSubjectName('')
  }
  function addTopic(event) {
    event.preventDefault()
    const name = topicName.trim()
    if (!name || !selectedSubjectId) return
    onChange(current => current.map(s => s.id !== selectedSubjectId ? s : {
      ...s, topics:(s.topics||[]).some(t => t.name.toLowerCase() === name.toLowerCase())
        ? s.topics : [...(s.topics||[]),{id:makeId('topic'),name,createdAt:Date.now(),prompts:[]}]
    }))
    setTopicName('')
  }
  function addStarter() {
    const template = STARTERS.find(s => s.name === starter)
    const existing = subjects.find(s => s.name.toLowerCase() === template.name.toLowerCase())
    const id = existing?.id || makeId('subject')
    onChange(current => {
      const match = current.find(s => s.name.toLowerCase() === template.name.toLowerCase())
      if (!match) return [...current,{id,name:template.name,createdAt:Date.now(),topics:template.topics.map(name=>({id:makeId('topic'),name,createdAt:Date.now(),prompts:[]}))}]
      const known = new Set((match.topics||[]).map(t=>t.name.toLowerCase()))
      return current.map(s=>s.id!==match.id?s:{...s,topics:[...(s.topics||[]),...template.topics.filter(n=>!known.has(n.toLowerCase())).map(name=>({id:makeId('topic'),name,createdAt:Date.now(),prompts:[]}))]})
    })
    setSelectedSubjectId(id); setStatus(`${template.name} starter topics added.`)
  }
  function exportLibrary() {
    const data = { format:'learnova-subject-library', version:1, exportedAt:new Date().toISOString(), subjects }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    const link = document.createElement('a'); link.href=url
    link.download=`learnova-library-${new Date().toISOString().slice(0,10)}.json`
    document.body.appendChild(link); link.click(); link.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),1000)
    setStatus('Your subject library was exported.')
  }
  async function importLibrary(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      if (file.size > 5*1024*1024) throw new Error('Choose a JSON file smaller than 5 MB.')
      const incoming = normalizeImport(JSON.parse(await file.text()))
      if (!incoming.length) throw new Error('No valid subjects were found in this file.')
      onChange(current=>mergeLibrary(current,incoming))
      setStatus(`Imported ${incoming.length} subject(s). Existing subjects and topics were preserved.`)
    } catch (error) { setStatus(error.message || 'Could not import this file.') }
    finally { event.target.value='' }
  }
  function removeSubject(id) {
    onChange(current=>current.filter(s=>s.id!==id))
    if (selectedSubjectId===id) setSelectedSubjectId(subjects.find(s=>s.id!==id)?.id||'')
  }
  function removeTopic(subjectId,topicId) {
    onChange(current=>current.map(s=>s.id===subjectId?{...s,topics:(s.topics||[]).filter(t=>t.id!==topicId)}:s))
  }
  const topicCount=subjects.reduce((n,s)=>n+(s.topics?.length||0),0)
  const cardCount=subjects.reduce((n,s)=>n+(s.topics||[]).reduce((m,t)=>m+(t.prompts?.length||0),0),0)

  return <div className="library-view">
    <section className="page-header">
      <div><p className="page-subtitle">A permanent home for what you're learning</p><h1>Subject library</h1></div>
      <div className="planner-summary-stat"><strong className="tabular">{subjects.length}</strong><span>subjects · {topicCount} topics · {cardCount} recall cards</span></div>
    </section>
    <section className="desk-panel library-tools-panel">
      <div className="library-tools-heading"><div><h2>Start with a structure</h2><p className="panel-caption">Use a curated starter set or bring your own library. Everything remains editable.</p></div><LibraryBig size={20}/></div>
      <div className="library-starter-row">
        <label className="form-group"><span className="form-label">Starter library</span><select className="form-select" value={starter} onChange={e=>setStarter(e.target.value)}>{STARTERS.map(s=><option key={s.name} value={s.name}>{s.name} · {s.topics.length} topics</option>)}</select></label>
        <button type="button" className="btn btn-secondary" onClick={addStarter}><Plus size={14}/> Add starter set</button>
      </div>
      <div className="library-data-actions">
        <button type="button" className="btn btn-secondary" onClick={exportLibrary} disabled={!subjects.length}><Download size={14}/> Export library</button>
        <button type="button" className="btn btn-secondary" onClick={()=>fileRef.current?.click()}><Upload size={14}/> Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={importLibrary} hidden/>
      </div>
      {status && <p className="library-import-status" role="status">{status}</p>}
    </section>
    <div className="planner-layout">
      <section className="desk-panel"><h2>Create a subject</h2><p className="panel-caption">Start with a course, skill or area you want to master.</p>
        <form className="library-add-form" onSubmit={addSubject}><input className="form-input" value={subjectName} onChange={e=>setSubjectName(e.target.value)} placeholder="e.g. Data Structures & Algorithms" maxLength={80} required/><button className="btn btn-primary" type="submit">Add subject</button></form>
      </section>
      <section className="desk-panel"><h2>Add a topic</h2><p className="panel-caption">Organise each subject into smaller concepts.</p>
        <form className="library-add-form" onSubmit={addTopic}>
          <select className="form-select" value={selectedSubjectId} onChange={e=>setSelectedSubjectId(e.target.value)} disabled={!subjects.length}>{subjects.length?subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>):<option value="">Add a subject first</option>}</select>
          <input className="form-input" value={topicName} onChange={e=>setTopicName(e.target.value)} placeholder="e.g. Recursion" maxLength={80} disabled={!subjects.length} required/>
          <button className="btn btn-primary" type="submit" disabled={!subjects.length}>Add topic</button>
        </form>
      </section>
    </div>
    <section className="desk-panel library-subject-list">
      <div className="section-heading-row"><h2>Your learning areas</h2><span className="section-status">Stored in this browser</span></div>
      {!subjects.length?<div className="desk-empty"><h3>Your library starts here.</h3><p>Add a starter set or create subjects and topics. Link them to tasks in your workload.</p></div>:<div className="library-grid">{subjects.map(subject=><article className="library-subject-card" key={subject.id}>
        <div className="library-subject-head"><div><span className="page-subtitle">SUBJECT</span><h3>{subject.name}</h3></div><button type="button" className="btn btn-ghost btn-xs" onClick={()=>removeSubject(subject.id)}>Remove</button></div>
        <div className="library-topic-list">{(subject.topics||[]).length?subject.topics.map(topic=><span className="library-topic-chip" key={topic.id}>{topic.name}<button type="button" onClick={()=>removeTopic(subject.id,topic.id)} aria-label={`Remove ${topic.name}`}>×</button></span>):<span className="empty-inline">No topics yet.</span>}</div>
        <button type="button" className="btn btn-secondary btn-xs library-add-topic" onClick={()=>{setSelectedSubjectId(subject.id);document.querySelector('.library-view .library-add-form input[placeholder^="e.g. Recursion"]')?.focus()}}>Add a topic</button>
      </article>)}</div>}
    </section>
  </div>
}
