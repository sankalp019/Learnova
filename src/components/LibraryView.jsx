import { useMemo, useState } from 'react'
import {
  BookOpen,
  BookPlus,
  Check,
  ChevronRight,
  Circle,
  Code2,
  FlaskConical,
  GraduationCap,
  Layers3,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useLocalStorage } from '../useLocalStorage'

const EMPTY_LIBRARY = []

const STARTER_LIBRARIES = [
  {
    name: 'Computer Science',
    description: 'Core CS foundations and systems.',
    icon: Code2,
    topics: ['Programming fundamentals', 'Data structures', 'Algorithms', 'Operating systems', 'Database systems', 'Computer networks', 'Computer architecture'],
  },
  {
    name: 'Mathematics',
    description: 'Build fluency from foundations to proofs.',
    icon: Layers3,
    topics: ['Algebra', 'Functions and graphs', 'Trigonometry', 'Calculus', 'Linear algebra', 'Probability', 'Discrete mathematics'],
  },
  {
    name: 'Physics',
    description: 'Understand the models behind the natural world.',
    icon: FlaskConical,
    topics: ['Units and measurement', 'Motion and kinematics', 'Laws of motion', 'Work and energy', 'Waves', 'Electricity and magnetism'],
  },
  {
    name: 'Engineering Foundations',
    description: 'A flexible starting point for engineering study.',
    icon: GraduationCap,
    topics: ['Engineering mathematics', 'Basic electrical engineering', 'Engineering mechanics', 'Materials science', 'Programming for engineers', 'Design thinking'],
  },
  {
    name: 'Chemistry',
    description: 'Organise the principles, reactions and applications.',
    icon: FlaskConical,
    topics: ['Atomic structure', 'Chemical bonding', 'States of matter', 'Thermodynamics', 'Equilibrium', 'Organic chemistry'],
  },
]

const STATUS_LABELS = {
  'not-started': 'Not started',
  learning: 'Learning',
  learned: 'Learned',
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function makeSubject(name, topics = [], description = '') {
  return {
    id: makeId(),
    name,
    description,
    createdAt: Date.now(),
    topics: topics.map(title => ({ id: makeId(), title, status: 'not-started' })),
  }
}

function getProgress(subject) {
  const total = subject.topics.length
  const learned = subject.topics.filter(topic => topic.status === 'learned').length
  return { total, learned, percent: total ? Math.round((learned / total) * 100) : 0 }
}

export default function LibraryView() {
  const [subjects, setSubjects] = useLocalStorage('startstudy-library-v1', EMPTY_LIBRARY)
  const [selectedSubjectId, setSelectedSubjectId] = useState(null)
  const [search, setSearch] = useState('')
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newTopicTitle, setNewTopicTitle] = useState('')
  const [showStarters, setShowStarters] = useState(true)
  const [error, setError] = useState('')

  const visibleSubjects = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return subjects
    return subjects.filter(subject =>
      subject.name.toLowerCase().includes(query) ||
      subject.topics.some(topic => topic.title.toLowerCase().includes(query))
    )
  }, [subjects, search])

  const selectedSubject = visibleSubjects.find(subject => subject.id === selectedSubjectId) ||
    visibleSubjects[0] || null

  function addSubject(event) {
    event.preventDefault()
    const name = newSubjectName.trim()
    if (!name) return
    if (subjects.some(subject => subject.name.toLowerCase() === name.toLowerCase())) {
      setError('A subject with that name already exists.')
      return
    }
    const subject = makeSubject(name)
    setSubjects(current => [...current, subject])
    setSelectedSubjectId(subject.id)
    setNewSubjectName('')
    setError('')
  }

  function addStarter(template) {
    if (subjects.some(subject => subject.name.toLowerCase() === template.name.toLowerCase())) {
      setError(`${template.name} is already in your library.`)
      return
    }
    const subject = makeSubject(template.name, template.topics, template.description)
    setSubjects(current => [...current, subject])
    setSelectedSubjectId(subject.id)
    setError('')
  }

  function addTopic(event) {
    event.preventDefault()
    const title = newTopicTitle.trim()
    if (!title || !selectedSubject) return
    if (selectedSubject.topics.some(topic => topic.title.toLowerCase() === title.toLowerCase())) {
      setError('That topic is already in this subject.')
      return
    }
    setSubjects(current => current.map(subject =>
      subject.id === selectedSubject.id
        ? { ...subject, topics: [...subject.topics, { id: makeId(), title, status: 'not-started' }] }
        : subject
    ))
    setNewTopicTitle('')
    setError('')
  }

  function updateTopicStatus(topicId, status) {
    setSubjects(current => current.map(subject =>
      subject.id === selectedSubject?.id
        ? { ...subject, topics: subject.topics.map(topic => topic.id === topicId ? { ...topic, status } : topic) }
        : subject
    ))
  }

  function renameSubject() {
    if (!selectedSubject) return
    const nextName = window.prompt('Rename subject', selectedSubject.name)?.trim()
    if (!nextName || nextName === selectedSubject.name) return
    if (subjects.some(subject => subject.id !== selectedSubject.id && subject.name.toLowerCase() === nextName.toLowerCase())) {
      setError('A subject with that name already exists.')
      return
    }
    setSubjects(current => current.map(subject =>
      subject.id === selectedSubject.id ? { ...subject, name: nextName } : subject
    ))
    setError('')
  }

  function renameTopic(topic) {
    const nextTitle = window.prompt('Rename topic', topic.title)?.trim()
    if (!nextTitle || nextTitle === topic.title || !selectedSubject) return
    if (selectedSubject.topics.some(item => item.id !== topic.id && item.title.toLowerCase() === nextTitle.toLowerCase())) {
      setError('That topic already exists in this subject.')
      return
    }
    setSubjects(current => current.map(subject =>
      subject.id === selectedSubject.id
        ? { ...subject, topics: subject.topics.map(item => item.id === topic.id ? { ...item, title: nextTitle } : item) }
        : subject
    ))
    setError('')
  }

  function deleteTopic(topic) {
    if (!selectedSubject || !window.confirm(`Delete “${topic.title}”?`)) return
    setSubjects(current => current.map(subject =>
      subject.id === selectedSubject.id
        ? { ...subject, topics: subject.topics.filter(item => item.id !== topic.id) }
        : subject
    ))
  }

  function deleteSubject() {
    if (!selectedSubject || !window.confirm(`Delete “${selectedSubject.name}” and all its topics?`)) return
    setSubjects(current => current.filter(subject => subject.id !== selectedSubject.id))
    setSelectedSubjectId(null)
    setError('')
  }

  const selectedProgress = selectedSubject ? getProgress(selectedSubject) : null

  return (
    <div className="library-view">
      <header className="library-page-heading">
        <div>
          <p className="library-eyebrow">YOUR LEARNING FOUNDATION</p>
          <h1>Subject library<span>.</span></h1>
          <p className="library-intro">Give everything you learn a home. Organise subjects, break them into topics, and track your own learning status.</p>
        </div>
        <div className="library-total">
          <strong>{subjects.length.toString().padStart(2, '0')}</strong>
          <span>subjects</span>
        </div>
      </header>

      <form className="library-create-form" onSubmit={addSubject}>
        <div className="library-create-copy">
          <span className="library-create-icon"><BookPlus size={18} /></span>
          <div><strong>Create a subject</strong><span>Start with a blank space and build your own structure.</span></div>
        </div>
        <label className="library-visually-hidden" htmlFor="library-subject-name">Subject name</label>
        <input
          id="library-subject-name"
          value={newSubjectName}
          onChange={event => { setNewSubjectName(event.target.value); setError('') }}
          placeholder="e.g. Data Structures & Algorithms"
          maxLength={64}
        />
        <button className="btn btn-primary" type="submit" disabled={!newSubjectName.trim()}><Plus size={15} /> Add subject</button>
      </form>

      {error && <p className="library-error" role="alert">{error}</p>}

      <div className="library-search-row">
        <label className="library-search">
          <Search size={16} />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search subjects and topics..." />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}
        </label>
        <span>{visibleSubjects.length} of {subjects.length} subjects</span>
      </div>

      <div className="library-workspace">
        <aside className="library-subject-panel">
          <div className="library-panel-heading"><span>YOUR SUBJECTS</span><span className="library-count">{subjects.length}</span></div>
          {visibleSubjects.length ? (
            <div className="library-subject-list">
              {visibleSubjects.map(subject => {
                const progress = getProgress(subject)
                return (
                  <button
                    type="button"
                    key={subject.id}
                    className={`library-subject-item ${selectedSubject?.id === subject.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedSubjectId(subject.id)}
                  >
                    <span className="library-subject-symbol"><BookOpen size={16} /></span>
                    <span className="library-subject-text"><strong>{subject.name}</strong><small>{progress.total} {progress.total === 1 ? 'topic' : 'topics'}</small></span>
                    <ChevronRight size={15} className="library-subject-chevron" />
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="library-list-empty">{search ? 'No matching subjects. Try another search.' : 'Your subjects will appear here.'}</div>
          )}
          <div className="library-sidebar-note"><span className="library-note-mark" /> Your library is saved in this browser.</div>
        </aside>

        <section className="library-detail-panel" aria-label="Subject details">
          {selectedSubject ? (
            <>
              <div className="library-detail-header">
                <div>
                  <p className="library-eyebrow">SUBJECT OVERVIEW</p>
                  <h2>{selectedSubject.name}</h2>
                  {selectedSubject.description && <p>{selectedSubject.description}</p>}
                </div>
                <div className="library-subject-actions">
                  <button type="button" className="library-icon-button" onClick={renameSubject} aria-label="Rename subject" title="Rename subject"><Pencil size={15} /></button>
                  <button type="button" className="library-icon-button is-danger" onClick={deleteSubject} aria-label="Delete subject" title="Delete subject"><Trash2 size={15} /></button>
                </div>
              </div>

              <div className="library-progress-strip">
                <div className="library-progress-copy"><strong>{selectedProgress.learned} <span>/ {selectedProgress.total}</span></strong><small>topics marked learned</small></div>
                <div className="library-progress-track"><span style={{ width: `${selectedProgress.percent}%` }} /></div>
                <strong className="library-progress-percent">{selectedProgress.percent}%</strong>
              </div>

              <div className="library-topics-heading"><div><h3>Topics</h3><span>{selectedSubject.topics.length} in this subject</span></div><span className="library-status-legend"><i /> Self-tracked progress</span></div>

              <form className="library-topic-form" onSubmit={addTopic}>
                <label className="library-visually-hidden" htmlFor="library-topic-name">New topic name</label>
                <input id="library-topic-name" value={newTopicTitle} onChange={event => { setNewTopicTitle(event.target.value); setError('') }} placeholder="Add a topic or chapter..." maxLength={90} />
                <button type="submit" className="btn btn-secondary" disabled={!newTopicTitle.trim()}><Plus size={14} /> Add topic</button>
              </form>

              {selectedSubject.topics.length ? (
                <div className="library-topic-list">
                  {selectedSubject.topics.map((topic, index) => (
                    <article className="library-topic-row" key={topic.id}>
                      <span className={`library-topic-index ${topic.status === 'learned' ? 'is-learned' : ''}`}>{topic.status === 'learned' ? <Check size={13} /> : String(index + 1).padStart(2, '0')}</span>
                      <div className="library-topic-name"><strong>{topic.title}</strong><small>{STATUS_LABELS[topic.status] || STATUS_LABELS['not-started']}</small></div>
                      <select aria-label={`Learning status for ${topic.title}`} value={topic.status} onChange={event => updateTopicStatus(topic.id, event.target.value)}>
                        <option value="not-started">Not started</option>
                        <option value="learning">Learning</option>
                        <option value="learned">Learned</option>
                      </select>
                      <button type="button" className="library-icon-button" onClick={() => renameTopic(topic)} aria-label={`Rename ${topic.title}`} title="Rename topic"><Pencil size={14} /></button>
                      <button type="button" className="library-icon-button is-danger" onClick={() => deleteTopic(topic)} aria-label={`Delete ${topic.title}`} title="Delete topic"><Trash2 size={14} /></button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="library-empty-topics"><Circle size={20} /><strong>No topics yet</strong><span>Add your first topic above to start shaping this subject.</span></div>
              )}
            </>
          ) : (
            <div className="library-empty-detail">
              <span><BookOpen size={23} /></span>
              <p className="library-eyebrow">A SPACE FOR WHAT YOU LEARN</p>
              <h2>{search ? 'Nothing found.' : 'Start with a subject.'}</h2>
              <p>{search ? 'Try a different search, or clear it to see your full library.' : 'Create a custom subject or add a ready-made structure below. Your topics will live here.'}</p>
              {search && <button type="button" className="btn btn-secondary" onClick={() => setSearch('')}>Clear search</button>}
            </div>
          )}
        </section>
      </div>

      <section className="library-starters">
        <button type="button" className="library-starters-toggle" onClick={() => setShowStarters(value => !value)} aria-expanded={showStarters}>
          <span><span className="library-eyebrow">A HEAD START</span><strong>Ready-made libraries</strong><small>Start with a useful structure, then customise it.</small></span>
          <span className="library-starters-toggle-action">{showStarters ? 'Hide' : 'Browse'} <ChevronRight size={15} /></span>
        </button>
        {showStarters && (
          <div className="library-template-grid">
            {STARTER_LIBRARIES.map(template => {
              const Icon = template.icon
              const alreadyAdded = subjects.some(subject => subject.name.toLowerCase() === template.name.toLowerCase())
              return (
                <article className="library-template-card" key={template.name}>
                  <span className="library-template-icon"><Icon size={18} /></span>
                  <div><strong>{template.name}</strong><p>{template.description}</p><small>{template.topics.length} starter topics</small></div>
                  <button type="button" className={`library-template-add ${alreadyAdded ? 'is-added' : ''}`} disabled={alreadyAdded} onClick={() => addStarter(template)}>
                    {alreadyAdded ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add library</>}
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
