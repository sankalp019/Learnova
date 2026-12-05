import { useMemo, useState } from 'react'
import { buildAdaptivePlan, buildRecoveryPlan } from '../utils/adaptivePlanner'
import { getTaskRemainingMinutes, normalizeTasks, updateTaskProgress } from '../utils/learningTasks'

const TODAY = () => {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}
const makeId = () => `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export default function PlannerView({ tasks, onTasksChange, onAddSession, subjects = [] }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState('assignment')
  const [subjectId, setSubjectId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [dueDate, setDueDate] = useState(TODAY())
  const [estimatedMinutes, setEstimatedMinutes] = useState(45)
  const [priority, setPriority] = useState('normal')
  const [energyDemand, setEnergyDemand] = useState('medium')
  const [availableMinutes, setAvailableMinutes] = useState(120)
  const [energyLevel, setEnergyLevel] = useState('medium')
  const [plan, setPlan] = useState(null)
  const [showRecovery, setShowRecovery] = useState(false)
  const [planQueued, setPlanQueued] = useState(false)
  const [progressInputs, setProgressInputs] = useState({})

  const safeTasks = useMemo(() => normalizeTasks(tasks), [tasks])
  const openTasks = safeTasks.filter(task => task.status !== 'done')
  const completedTasks = safeTasks.filter(task => task.status === 'done')

  function addTask(event) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    const next = normalizeTasks([{
      id: makeId(),
      title: trimmed,
      type,
      subjectId,
      topicId,
      dueDate: dueDate || null,
      estimatedMinutes: Number(estimatedMinutes),
      remainingMinutes: Number(estimatedMinutes),
      priority,
      energyDemand,
      status: 'todo',
      createdAt: Date.now(),
    }])
    if (!next.length) return
    onTasksChange(current => [...normalizeTasks(current), ...next])
    setTitle('')
    setPlan(null)
  }

  function updateTask(id, changes) {
    onTasksChange(current => normalizeTasks(current).map(task => task.id === id ? { ...task, ...changes } : task))
    setPlan(null)
  }

  function logProgress(task) {
    const minutes = Number(progressInputs[task.id])
    if (!Number.isFinite(minutes) || minutes <= 0) return
    const updated = updateTaskProgress(task, minutes)
    if (!updated) return
    onTasksChange(current => normalizeTasks(current).map(item => item.id === task.id ? updated : item))
    setProgressInputs(current => ({ ...current, [task.id]: '' }))
    setPlan(null)
  }

  function removeTask(id) {
    onTasksChange(current => normalizeTasks(current).filter(task => task.id !== id))
    setPlan(null)
  }

  function generatePlan(recovery = false) {
    const result = (recovery ? buildRecoveryPlan : buildAdaptivePlan)({
      tasks: openTasks,
      availableMinutes: Number(availableMinutes),
      date: TODAY(),
      energyLevel,
    })
    setPlan(result)
    setPlanQueued(false)
    setShowRecovery(recovery)
  }

  function queuePlan() {
    if (!plan || planQueued) return
    plan.blocks.filter(block => block.type === 'study').forEach(block => {
      const task = safeTasks.find(item => item.id === block.taskId)
      if (!task) return
      const subject = subjects.find(item => item.id === task.subjectId)
      const topic = subject?.topics?.find(item => item.id === task.topicId)
      onAddSession({
        subject: subject?.name || task.title,
        duration: block.duration,
        subtasks: [{
          id: `task-${task.id}-block-${block.id}`,
          text: topic ? `Work on: ${topic.name} — ${task.title}` : `Work on: ${task.title}`,
          done: false,
        }],
        taskId: task.id,
      })
    })
    setPlanQueued(true)
  }

  const totalRemaining = openTasks.reduce((sum, task) => sum + getTaskRemainingMinutes(task), 0)

  return (
    <div className="planner-view">
      <section className="page-header">
        <div>
          <p className="page-subtitle">Plan around real capacity, not an ideal timetable</p>
          <h1>Your workload</h1>
        </div>
        <div className="planner-summary-stat">
          <strong className="tabular">{openTasks.length}</strong>
          <span>open tasks · {totalRemaining} min remaining</span>
        </div>
      </section>

      <div className="planner-layout">
        <section className="desk-panel planner-capture">
          <div className="panel-top-row">
            <div><h2>Add to your workload</h2><p className="panel-caption">Assignments, learning goals, practice and revision belong in one plan</p></div>
          </div>
          <form className="planner-form" onSubmit={addTask}>
            <label className="form-group">
              <span className="form-label">What do you need to work on?</span>
              <input className="form-input" value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Understand recursion and solve 3 problems" maxLength={120} required />
            </label>
            <div className="planner-form-grid">
              <label className="form-group"><span className="form-label">Work type</span>
                <select className="form-select" value={type} onChange={event => setType(event.target.value)}>
                  <option value="assignment">Assignment</option><option value="learning">Learn a topic</option><option value="practice">Skill practice</option><option value="revision">Revision</option>
                </select>
              </label>
              <label className="form-group"><span className="form-label">Subject</span><select className="form-select" value={subjectId} onChange={event => { setSubjectId(event.target.value); setTopicId('') }}><option value="">Unassigned</option>{subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
              <label className="form-group"><span className="form-label">Topic</span><select className="form-select" value={topicId} onChange={event => setTopicId(event.target.value)} disabled={!subjects.some(subject => subject.id === subjectId)}><option value="">No specific topic</option>{(subjects.find(subject => subject.id === subjectId)?.topics || []).map(topic => <option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label>
              <label className="form-group"><span className="form-label">Due date (optional)</span><input className="form-input" type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></label>
              <label className="form-group"><span className="form-label">Estimated effort</span><select className="form-select" value={estimatedMinutes} onChange={event => setEstimatedMinutes(Number(event.target.value))}>{[15,25,30,45,60,90,120,180].map(value => <option key={value} value={value}>{value} minutes</option>)}</select></label>
              <label className="form-group"><span className="form-label">Importance</span><select className="form-select" value={priority} onChange={event => setPriority(event.target.value)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
              <label className="form-group"><span className="form-label">Energy needed</span><select className="form-select" value={energyDemand} onChange={event => setEnergyDemand(event.target.value)}><option value="low">Low — light work</option><option value="medium">Medium</option><option value="high">High — deep focus</option></select></label>
            </div>
            <button className="btn btn-primary" type="submit">Add to workload</button>
          </form>
        </section>

        <section className="desk-panel planner-capacity">
          <div className="panel-top-row"><div><h2>Today's capacity</h2><p className="panel-caption">How much time and energy do you actually have?</p></div></div>
          <label className="form-group"><span className="form-label">Available time · {availableMinutes} minutes</span><input type="range" min="15" max="360" step="15" value={availableMinutes} onChange={event => { setAvailableMinutes(Number(event.target.value)); setPlan(null) }} /></label>
          <label className="form-group"><span className="form-label">Current energy</span><select className="form-select" value={energyLevel} onChange={event => { setEnergyLevel(event.target.value); setPlan(null) }}><option value="low">Low — keep it light</option><option value="medium">Medium — normal workload</option><option value="high">High — deep work is possible</option></select></label>
          <div className="planner-capacity-actions"><button type="button" className="btn btn-primary" onClick={() => generatePlan(false)} disabled={!openTasks.length}>Build my plan</button><button type="button" className="btn btn-secondary" onClick={() => generatePlan(true)} disabled={!openTasks.length}>Rebuild / recover</button></div>
          <p className="planner-footnote">The plan prioritises urgency, importance, remaining effort and energy fit. You can review it before adding sessions.</p>
        </section>
      </div>

      <section className="desk-panel planner-task-list">
        <div className="section-heading-row"><h2>Work in progress <span className="heading-count">{openTasks.length}</span></h2><span className="section-status">{completedTasks.length} completed</span></div>
        {safeTasks.length === 0 ? <div className="desk-empty"><h3>Your workload is empty.</h3><p>Add an assignment, learning goal, practice block or revision task. The planner will decide what fits today.</p></div> : (
          <div className="planner-task-items">
            {safeTasks.map(task => (
              <article className={`planner-task-row ${task.status === 'done' ? 'is-done' : ''}`} key={task.id}>
                <div className="planner-task-main"><span className={`planner-task-type type-${task.type}`}>{task.type}</span><strong>{task.title}</strong><span className="planner-task-meta">{subjects.find(subject => subject.id === task.subjectId)?.name || 'Unassigned'}{task.topicId ? ` · ${subjects.find(subject => subject.id === task.subjectId)?.topics?.find(topic => topic.id === task.topicId)?.name || 'Topic'}` : ''} · {task.remainingMinutes} min left · {task.dueDate ? `Due ${task.dueDate}` : 'No due date'} · {task.priority} priority</span></div>
                <div className="planner-task-actions">
                  {task.status !== 'done' ? <>
                    <input className="planner-progress-input" type="number" min="1" max={task.remainingMinutes} placeholder="Min" aria-label={`Minutes completed on ${task.title}`} value={progressInputs[task.id] ?? ''} onChange={event => setProgressInputs(current => ({ ...current, [task.id]: event.target.value }))} />
                    <button type="button" className="btn btn-secondary btn-xs" onClick={() => logProgress(task)}>Log time</button>
                    <button type="button" className="btn btn-secondary btn-xs" onClick={() => updateTask(task.id, { status: 'done', remainingMinutes: 0, completedAt: Date.now() })}>Mark done</button>
                  </> : <button type="button" className="btn btn-secondary btn-xs" onClick={() => updateTask(task.id, { status: 'todo', remainingMinutes: task.estimatedMinutes, completedAt: null })}>Reopen</button>}
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => removeTask(task.id)} aria-label={`Delete ${task.title}`}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {plan && <section className="desk-panel planner-results">
        <div className="panel-top-row"><div><p className="page-subtitle">{showRecovery ? 'Recovery proposal' : "Today's proposed schedule"}</p><h2>{plan.focusedMinutes} min of focused work fits</h2><p className="panel-caption">{plan.plannedMinutes} min total including {plan.breakMinutes} min break · {plan.unscheduledTaskCount} task(s) need another time slot</p></div><button type="button" className="btn btn-primary" onClick={queuePlan} disabled={planQueued || !plan.blocks.some(block => block.type === 'study')}>{planQueued ? 'Added to Today' : 'Add study blocks to Today'}</button></div>
        <div className="planner-timeline">{plan.blocks.map(block => <article className={`planner-block ${block.type === 'break' ? 'is-break' : ''}`} key={block.id}><span className="planner-block-time tabular">{block.startsAtMinute}–{block.startsAtMinute + block.duration}m</span><div><strong>{block.title}</strong><span>{block.type === 'break' ? 'Rest and reset' : `${block.duration} min · ${block.taskType}`}</span></div><span className="planner-block-duration">{block.duration}m</span></article>)}</div>
        {plan.unscheduled.length > 0 && <div className="planner-unscheduled"><strong>Not scheduled today</strong>{plan.unscheduled.map(item => <p key={item.taskId}>{item.title} · {item.remainingMinutes} min remaining</p>)}</div>}
        <p className="planner-footnote">This is a proposal, not an automatic commitment. Your existing tasks are not changed when you generate or queue this plan.</p>
      </section>}
    </div>
  )
}
