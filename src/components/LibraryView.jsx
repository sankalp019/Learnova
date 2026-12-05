import { useState } from 'react'

const makeId = () => `subject-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export default function LibraryView({ subjects = [], onChange }) {
  const [subjectName, setSubjectName] = useState('')
  const [topicName, setTopicName] = useState('')
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '')

  function addSubject(event) {
    event.preventDefault()
    const name = subjectName.trim()
    if (!name || subjects.some(item => item.name.toLowerCase() === name.toLowerCase())) return
    const subject = { id: makeId(), name, topics: [], createdAt: Date.now() }
    onChange(current => [...current, subject])
    setSelectedSubjectId(subject.id)
    setSubjectName('')
  }

  function addTopic(event) {
    event.preventDefault()
    const name = topicName.trim()
    if (!name || !selectedSubjectId) return
    onChange(current => current.map(subject => {
      if (subject.id !== selectedSubjectId) return subject
      const topics = Array.isArray(subject.topics) ? subject.topics : []
      if (topics.some(topic => topic.name.toLowerCase() === name.toLowerCase())) return subject
      return { ...subject, topics: [...topics, { id: makeId(), name, createdAt: Date.now() }] }
    }))
    setTopicName('')
  }

  function removeSubject(id) {
    onChange(current => current.filter(subject => subject.id !== id))
    if (selectedSubjectId === id) setSelectedSubjectId(subjects.find(subject => subject.id !== id)?.id || '')
  }

  function removeTopic(subjectId, topicId) {
    onChange(current => current.map(subject => subject.id === subjectId
      ? { ...subject, topics: (subject.topics || []).filter(topic => topic.id !== topicId) }
      : subject))
  }

  const selectedSubject = subjects.find(subject => subject.id === selectedSubjectId)

  return (
    <div className="library-view">
      <section className="page-header">
        <div><p className="page-subtitle">A permanent home for what you're learning</p><h1>Subject library</h1></div>
        <div className="planner-summary-stat"><strong className="tabular">{subjects.length}</strong><span>subjects · {subjects.reduce((sum, subject) => sum + (subject.topics?.length || 0), 0)} topics</span></div>
      </section>
      <div className="planner-layout">
        <section className="desk-panel">
          <h2>Create a subject</h2><p className="panel-caption">Start with a course, skill or area you want to master.</p>
          <form className="library-add-form" onSubmit={addSubject}>
            <input className="form-input" value={subjectName} onChange={event => setSubjectName(event.target.value)} placeholder="e.g. Data Structures & Algorithms" maxLength={80} required />
            <button className="btn btn-primary" type="submit">Add subject</button>
          </form>
        </section>
        <section className="desk-panel">
          <h2>Add a topic</h2><p className="panel-caption">Organise each subject into smaller concepts.</p>
          <form className="library-add-form" onSubmit={addTopic}>
            <select className="form-select" value={selectedSubjectId} onChange={event => setSelectedSubjectId(event.target.value)} disabled={!subjects.length}>
              {subjects.length ? subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>) : <option value="">Add a subject first</option>}
            </select>
            <input className="form-input" value={topicName} onChange={event => setTopicName(event.target.value)} placeholder="e.g. Recursion" maxLength={80} disabled={!subjects.length} required />
            <button className="btn btn-primary" type="submit" disabled={!subjects.length}>Add topic</button>
          </form>
        </section>
      </div>
      <section className="desk-panel library-subject-list">
        <div className="section-heading-row"><h2>Your learning areas</h2><span className="section-status">Stored in this browser</span></div>
        {!subjects.length ? <div className="desk-empty"><h3>Your library starts here.</h3><p>Create subjects and add topics. You can connect them to tasks when planning your workload.</p></div> : (
          <div className="library-grid">{subjects.map(subject => (
            <article className="library-subject-card" key={subject.id}>
              <div className="library-subject-head"><div><span className="page-subtitle">SUBJECT</span><h3>{subject.name}</h3></div><button type="button" className="btn btn-ghost btn-xs" onClick={() => removeSubject(subject.id)}>Remove</button></div>
              <div className="library-topic-list">{(subject.topics || []).length ? subject.topics.map(topic => <span className="library-topic-chip" key={topic.id}>{topic.name}<button type="button" onClick={() => removeTopic(subject.id, topic.id)} aria-label={`Remove ${topic.name}`}>×</button></span>) : <span className="empty-inline">No topics yet.</span>}</div>
              <button type="button" className="btn btn-secondary btn-xs library-add-topic" onClick={() => { setSelectedSubjectId(subject.id); document.querySelector('.library-view .library-add-form input[placeholder^="e.g. Recursion"]')?.focus() }}>Add a topic</button>
            </article>
          ))}</div>
        )}
      </section>
    </div>
  )
}
