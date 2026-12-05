// AddSessionForm.jsx – Session creation & AI Coach (breakdown + study plan)
import { useState } from 'react'
import { PlusIcon, AlertCircleIcon, ClockIcon, SparklesIcon, CheckIcon } from './Icons'
import { requestSessionBreakdown, requestStudyPlan } from './utils/coachClient'

const DURATION_OPTIONS = [5, 10, 15, 20, 25, 30, 45, 60, 90, 120]
const PLAN_BUDGET_PRESETS = [45, 90, 120, 180]

export default function AddSessionForm({ onAdd, historySummary }) {
  const [tab, setTab] = useState('single') // 'single' | 'plan'

  // Single session + breakdown state
  const [subject, setSubject] = useState('')
  const [duration, setDuration] = useState(25)
  const [subtasks, setSubtasks] = useState([])
  const [coachTip, setCoachTip] = useState('')
  const [breakingDown, setBreakingDown] = useState(false)
  const [error, setError] = useState('')

  // AI Plan state
  const [goal, setGoal] = useState('')
  const [availableMinutes, setAvailableMinutes] = useState(90)
  const [planning, setPlanning] = useState(false)
  const [planResult, setPlanResult] = useState(null)
  const [addedBlocks, setAddedBlocks] = useState({})

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = subject.trim()
    if (!trimmed) {
      setError('Please enter a subject name.')
      return
    }
    onAdd({
      subject: trimmed,
      duration: Number(duration),
      ...(subtasks.length > 0 ? { subtasks } : {}),
    })
    setSubject('')
    setDuration(25)
    setSubtasks([])
    setCoachTip('')
    setError('')
  }

  async function handleBreakdown() {
    const trimmed = subject.trim()
    if (!trimmed) {
      setError('Enter a subject first to break it down.')
      return
    }
    setBreakingDown(true)
    setError('')
    try {
      const res = await requestSessionBreakdown({
        subject: trimmed,
        targetMinutes: Number(duration),
        historySummary,
      })
      const items = (res.data?.subtasks || []).map((text, idx) => ({
        id: `sub-${Date.now().toString(36)}-${idx}`,
        text,
        done: false,
      }))
      setSubtasks(items)
      setCoachTip(res.data?.tip || '')
      if (res.data?.recommendedDuration && DURATION_OPTIONS.includes(res.data.recommendedDuration)) {
        setDuration(res.data.recommendedDuration)
      }
    } catch (err) {
      setError(err.message || 'Could not break down this topic.')
    } finally {
      setBreakingDown(false)
    }
  }

  async function handleGeneratePlan(e) {
    e.preventDefault()
    const trimmed = goal.trim()
    if (!trimmed) {
      setError('Describe what you want to accomplish.')
      return
    }
    setPlanning(true)
    setError('')
    setAddedBlocks({})
    try {
      const res = await requestStudyPlan({
        goal: trimmed,
        availableMinutes: Number(availableMinutes),
        historySummary,
      })
      setPlanResult(res.data)
    } catch (err) {
      setError(err.message || 'Could not generate a study plan.')
    } finally {
      setPlanning(false)
    }
  }

  function handleAddPlanBlock(block, idx) {
    const items = (block.subtasks || []).map((text, i) => ({
      id: `sub-${Date.now().toString(36)}-${idx}-${i}`,
      text,
      done: false,
    }))
    onAdd({
      subject: block.subject,
      duration: block.duration,
      subtasks: items,
    })
    setAddedBlocks(prev => ({ ...prev, [idx]: true }))
  }

  function handleAddAllBlocks() {
    if (!planResult?.blocks?.length) return
    planResult.blocks.forEach((block, idx) => {
      if (!addedBlocks[idx]) {
        handleAddPlanBlock(block, idx)
      }
    })
  }

  return (
    <section className="add-session-panel" aria-labelledby="add-session-heading">
      <div className="panel-header-row">
        <div>
          <h2 id="add-session-heading" className="panel-title">
            {tab === 'single' ? 'Plan a Study Session' : 'AI Study Plan'}
          </h2>
          <span className="panel-hint">
            {tab === 'single'
              ? 'Start with 25 minutes of uninterrupted focus'
              : 'Turn a goal and time budget into focused blocks'}
          </span>
        </div>

        <div className="mode-switch" role="tablist" aria-label="Session planning mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'single'}
            className={`mode-switch-btn ${tab === 'single' ? 'active' : ''}`}
            onClick={() => {
              setTab('single')
              setError('')
            }}
          >
            Quick
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'plan'}
            className={`mode-switch-btn ${tab === 'plan' ? 'active' : ''}`}
            onClick={() => {
              setTab('plan')
              setError('')
            }}
          >
            <SparklesIcon size={11} />
            <span>AI Plan</span>
          </button>
        </div>
      </div>

      {tab === 'single' ? (
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group flex-input">
              <label className="form-label" htmlFor="subject">
                Subject or Topic
              </label>
              <div className="input-wrapper">
                <input
                  id="subject"
                  className={`form-input ${error ? 'input-error' : ''}`}
                  type="text"
                  placeholder="e.g. Calculus Problem Set 3, Organic Chemistry..."
                  value={subject}
                  onChange={e => {
                    setSubject(e.target.value)
                    if (error) setError('')
                  }}
                  maxLength={80}
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="form-group flex-duration">
              <label className="form-label" htmlFor="duration">
                Duration
              </label>
              <div className="select-wrapper">
                <ClockIcon className="select-icon" size={15} />
                <select
                  id="duration"
                  className="form-select"
                  value={duration}
                  onChange={e => setDuration(Number(e.target.value))}
                >
                  {DURATION_OPTIONS.map(d => (
                    <option key={d} value={d}>
                      {d} min {d === 25 ? '(Pomodoro)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group flex-action">
              <button type="submit" className="btn btn-primary btn-add-session">
                <PlusIcon size={16} />
                <span>Add Session</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-breakdown"
                onClick={handleBreakdown}
                disabled={breakingDown}
              >
                <SparklesIcon size={12} />
                <span>{breakingDown ? 'Breaking down...' : 'Break down with AI'}</span>
              </button>
            </div>
          </div>

          <div className="form-presets">
            <span className="preset-label">Presets:</span>
            {[15, 25, 45, 60].map(mins => (
              <button
                key={mins}
                type="button"
                className={`preset-chip ${duration === mins ? 'active' : ''}`}
                onClick={() => setDuration(mins)}
              >
                {mins}m
              </button>
            ))}
          </div>

          {subtasks.length > 0 && (
            <div className="coach-preview-box">
              <div className="coach-preview-head">
                <span>
                  <SparklesIcon size={11} /> AI Breakdown ({subtasks.length} steps)
                </span>
                <button
                  type="button"
                  className="coach-clear-btn"
                  onClick={() => {
                    setSubtasks([])
                    setCoachTip('')
                  }}
                >
                  Clear
                </button>
              </div>
              <ul className="coach-preview-list">
                {subtasks.map(t => (
                  <li key={t.id}>{t.text}</li>
                ))}
              </ul>
              {coachTip && <p className="coach-preview-tip">{coachTip}</p>}
            </div>
          )}

          {error && (
            <div className="form-error" role="alert">
              <AlertCircleIcon size={14} />
              <span>{error}</span>
            </div>
          )}
        </form>
      ) : (
        <form onSubmit={handleGeneratePlan} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="coach-goal">
                Study Goal
              </label>
              <input
                id="coach-goal"
                className={`form-input ${error ? 'input-error' : ''}`}
                type="text"
                placeholder="e.g. Review Linear Algebra eigenvalues and solve 6 practice problems"
                value={goal}
                onChange={e => {
                  setGoal(e.target.value)
                  if (error) setError('')
                }}
                maxLength={240}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="coach-minutes">
                Available Time ({availableMinutes} min)
              </label>
              <div className="form-presets" style={{ marginTop: 0 }}>
                {PLAN_BUDGET_PRESETS.map(mins => (
                  <button
                    key={mins}
                    type="button"
                    className={`preset-chip ${availableMinutes === mins ? 'active' : ''}`}
                    onClick={() => setAvailableMinutes(mins)}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-add-session"
              disabled={planning}
            >
              <SparklesIcon size={13} />
              <span>{planning ? 'Generating plan...' : 'Generate Study Plan'}</span>
            </button>
          </div>

          {error && (
            <div className="form-error" role="alert">
              <AlertCircleIcon size={14} />
              <span>{error}</span>
            </div>
          )}

          {planResult && (
            <div className="coach-plan-results">
              <div className="coach-plan-summary">
                <p>{planResult.summary}</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={handleAddAllBlocks}
                >
                  Add all ({planResult.blocks.length})
                </button>
              </div>
              <div className="coach-plan-blocks">
                {planResult.blocks.map((block, idx) => {
                  const isAdded = Boolean(addedBlocks[idx])
                  return (
                    <div key={`${block.subject}-${idx}`} className="coach-plan-block">
                      <div className="coach-plan-block-head">
                        <strong>{block.subject}</strong>
                        <span className="tabular">{block.duration}m</span>
                      </div>
                      <p className="coach-plan-rationale">{block.rationale}</p>
                      <button
                        type="button"
                        className={`btn btn-xs ${isAdded ? 'btn-secondary' : 'btn-primary'}`}
                        disabled={isAdded}
                        onClick={() => handleAddPlanBlock(block, idx)}
                      >
                        {isAdded ? (
                          <>
                            <CheckIcon size={12} />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <PlusIcon size={12} />
                            <span>Add block</span>
                          </>
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </form>
      )}
    </section>
  )
}
