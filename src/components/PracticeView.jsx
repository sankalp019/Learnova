import { useEffect, useMemo, useState } from 'react'
import { Brain, CalendarClock, Plus } from 'lucide-react'

const makeId = () => `recall-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const REVIEW_INTERVAL_DAYS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 }

function getAllPrompts(subjects) {
  return subjects.flatMap(subject => (subject.topics || []).flatMap(topic => (
    (topic.prompts || []).map(prompt => ({
      ...prompt,
      subjectId: subject.id,
      subjectName: subject.name,
      topicId: topic.id,
      topicName: topic.name,
    }))
  )))
}

function formatDue(timestamp) {
  if (!timestamp) return 'New'
  return new Date(timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export default function PracticeView({ subjects = [], onSubjectsChange, onNavigate }) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '')
  const [topicId, setTopicId] = useState(subjects[0]?.topics?.[0]?.id || '')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [revealedId, setRevealedId] = useState(null)
  const [showAll, setShowAll] = useState(false)

  const prompts = useMemo(() => getAllPrompts(subjects), [subjects])
  const [now, setNow] = useState(0)
  useEffect(() => { setNow(Date.now()) }, [])
  const duePrompts = prompts.filter(prompt => !prompt.nextReviewAt || prompt.nextReviewAt <= now)
  const upcomingPrompts = prompts.filter(prompt => prompt.nextReviewAt && prompt.nextReviewAt > now)
  const visiblePrompts = showAll ? prompts : duePrompts

  const selectedSubject = subjects.find(subject => subject.id === subjectId)
  const availableTopics = selectedSubject?.topics || []

  function addPrompt(event) {
    event.preventDefault()
    const cleanQuestion = question.trim()
    const cleanAnswer = answer.trim()
    if (!cleanQuestion || !cleanAnswer || !subjectId || !topicId) return
    const prompt = {
      id: makeId(),
      question: cleanQuestion,
      answer: cleanAnswer,
      createdAt: Date.now(),
      nextReviewAt: null,
      lastReviewedAt: null,
      reviewCount: 0,
      confidenceScore: 0,
      attempts: [],
    }
    onSubjectsChange(current => current.map(subject => subject.id === subjectId
      ? {
          ...subject,
          topics: (subject.topics || []).map(topic => topic.id === topicId
            ? { ...topic, prompts: [...(topic.prompts || []), prompt] }
            : topic),
        }
      : subject))
    setQuestion('')
    setAnswer('')
    setShowAll(false)
  }

  function gradePrompt(prompt, rating) {
    const intervalDays = REVIEW_INTERVAL_DAYS[rating]
    const reviewedAt = Date.now()
    onSubjectsChange(current => current.map(subject => subject.id === prompt.subjectId
      ? {
          ...subject,
          topics: (subject.topics || []).map(topic => topic.id === prompt.topicId
            ? {
                ...topic,
                prompts: (topic.prompts || []).map(item => {
                  if (item.id !== prompt.id) return item
                  const reviewCount = (item.reviewCount || 0) + 1
                  const previousRating = (item.confidenceScore || 0) / 20
                  const confidenceScore = Math.round(((previousRating * (reviewCount - 1) + rating) / reviewCount) * 20)
                  return {
                    ...item,
                    reviewCount,
                    confidenceScore,
                    lastReviewedAt: reviewedAt,
                    nextReviewAt: reviewedAt + intervalDays * 86400000,
                    attempts: [...(item.attempts || []).slice(-19), { rating, reviewedAt }],
                  }
                }),
              }
            : topic),
        }
      : subject))
    setNow(reviewedAt)
    setRevealedId(null)
  }

  function removePrompt(prompt) {
    onSubjectsChange(current => current.map(subject => subject.id === prompt.subjectId
      ? {
          ...subject,
          topics: (subject.topics || []).map(topic => topic.id === prompt.topicId
            ? { ...topic, prompts: (topic.prompts || []).filter(item => item.id !== prompt.id) }
            : topic),
        }
      : subject))
    setRevealedId(null)
  }

  const reviewedPrompts = prompts.filter(prompt => prompt.reviewCount > 0)
  const averageConfidence = reviewedPrompts.length
    ? Math.round(reviewedPrompts.reduce((sum, prompt) => sum + (prompt.confidenceScore || 0), 0) / reviewedPrompts.length)
    : 0

  return (
    <div className="practice-view">
      <section className="page-header">
        <div><p className="page-subtitle">Active recall · spaced revision · knowledge gaps</p><h1>Practice what you learn.</h1></div>
        <div className="planner-summary-stat"><strong className="tabular">{duePrompts.length}</strong><span>cards due · {upcomingPrompts.length} scheduled later</span></div>
      </section>

      <section className="desk-panel practice-create-panel">
        <div className="panel-top-row"><div><h2>Create a recall card</h2><p className="panel-caption">Write a question you should be able to answer without looking at your notes.</p></div><Brain size={20} /></div>
        {!subjects.length || !subjects.some(subject => subject.topics?.length) ? (
          <div className="desk-empty"><h3>Build your subject library first.</h3><p>Add a subject and at least one topic before creating recall cards.</p><button type="button" className="btn btn-primary" onClick={() => onNavigate?.('library')}>Open subject library</button></div>
        ) : (
          <form className="practice-create-form" onSubmit={addPrompt}>
            <div className="planner-form-grid">
              <label className="form-group"><span className="form-label">Subject</span><select className="form-select" value={subjectId} onChange={event => { const nextId = event.target.value; setSubjectId(nextId); setTopicId(subjects.find(subject => subject.id === nextId)?.topics?.[0]?.id || '') }}>{subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
              <label className="form-group"><span className="form-label">Topic</span><select className="form-select" value={topicId} onChange={event => setTopicId(event.target.value)}>{availableTopics.map(topic => <option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label>
            </div>
            <label className="form-group"><span className="form-label">Recall question</span><input className="form-input" value={question} onChange={event => setQuestion(event.target.value)} placeholder="e.g. Why does binary search require sorted data?" maxLength={240} required /></label>
            <label className="form-group"><span className="form-label">Answer / key points</span><textarea className="form-input practice-answer-input" value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Write the key ideas you expect to recall..." rows={3} maxLength={1200} required /></label>
            <button type="submit" className="btn btn-primary"><Plus size={14} /> Add recall card</button>
          </form>
        )}
      </section>

      <section className="desk-panel practice-review-panel">
        <div className="section-heading-row"><div><h2>{showAll ? 'All recall cards' : 'Ready for review'} <span className="heading-count">{visiblePrompts.length}</span></h2><p className="panel-caption">{showAll ? 'Your saved questions across subjects' : 'New cards and reviews scheduled for today'}</p></div><button type="button" className="btn btn-secondary btn-xs" onClick={() => setShowAll(value => !value)}>{showAll ? 'Show due only' : 'View all cards'}</button></div>
        {!visiblePrompts.length ? (
          <div className="desk-empty"><h3>{prompts.length ? 'You are caught up.' : 'No recall cards yet.'}</h3><p>{prompts.length ? 'Your next reviews will appear here when they are due.' : 'Create a few questions from topics you are studying. You can review them here later.'}</p></div>
        ) : (
          <div className="practice-card-list">
            {visiblePrompts.map(prompt => (
              <article className="practice-recall-card" key={prompt.id}>
                <div className="practice-card-meta"><span>{prompt.subjectName} / {prompt.topicName}</span><span>{prompt.nextReviewAt && prompt.nextReviewAt > now ? `Next ${formatDue(prompt.nextReviewAt)}` : 'Due now'}</span></div>
                <h3>{prompt.question}</h3>
                {revealedId === prompt.id ? (
                  <div className="practice-answer-reveal"><p>{prompt.answer}</p><span>How well did you recall it?</span><div className="practice-rating-row">{[1,2,3,4,5].map(rating => <button type="button" key={rating} onClick={() => gradePrompt(prompt, rating)}>{rating}</button>)}</div><small>1 = couldn't recall · 5 = clear and confident</small></div>
                ) : (
                  <div className="practice-card-actions"><button type="button" className="btn btn-primary btn-xs" onClick={() => setRevealedId(prompt.id)}>Reveal answer</button><button type="button" className="btn btn-ghost btn-xs" onClick={() => removePrompt(prompt)}>Delete</button></div>
                )}
                <div className="practice-card-foot"><span>{prompt.reviewCount || 0} reviews</span><span>{prompt.confidenceScore ? `Recall confidence ${prompt.confidenceScore}%` : 'Not reviewed yet'}</span></div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="practice-stats-row">
        <article className="desk-stat-card"><span className="desk-stat-label">Saved recall cards</span><strong className="desk-stat-value tabular">{prompts.length}</strong><span className="desk-stat-note">Across your subject library</span></article>
        <article className="desk-stat-card"><span className="desk-stat-label">Reviewed cards</span><strong className="desk-stat-value tabular">{reviewedPrompts.length}</strong><span className="desk-stat-note">With at least one self-rating</span></article>
        <article className="desk-stat-card"><span className="desk-stat-label">Average recall confidence</span><strong className="desk-stat-value tabular">{averageConfidence}%</strong><span className="desk-stat-note">Based on your own 1–5 ratings, not an objective test</span></article>
      </section>
      <p className="planner-footnote"><CalendarClock size={13} /> Review intervals: 1, 2, 4, 7 or 14 days based on your self-rating. This is a simple starting schedule, not a validated forgetting model.</p>
    </div>
  )
}
