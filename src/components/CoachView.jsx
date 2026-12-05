// CoachView.jsx – Dedicated AI Coach workspace (plan, breakdown, insights via /api/coach)
import { useState } from 'react'
import { AlertCircle, Check, ListChecks, Plus, Sparkles, TrendingUp } from 'lucide-react'
import {
  requestSessionBreakdown,
  requestStudyInsights,
  requestStudyPlan,
} from '../utils/coachClient'

const PLAN_PRESETS = [45, 90, 120, 180]
const DURATION_OPTIONS = [15, 25, 45, 60, 90]

export default function CoachView({ historySummary, onAddSession, onNavigate }) {
  const [activeMode, setActiveMode] = useState('plan') // 'plan' | 'breakdown' | 'insights'

  // Plan mode state
  const [goal, setGoal] = useState('')
  const [availableMinutes, setAvailableMinutes] = useState(90)
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState('')
  const [planData, setPlanData] = useState(null)
  const [addedBlocks, setAddedBlocks] = useState({})

  // Breakdown mode state
  const [subject, setSubject] = useState('')
  const [targetMinutes, setTargetMinutes] = useState(25)
  const [breakdownLoading, setBreakdownLoading] = useState(false)
  const [breakdownError, setBreakdownError] = useState('')
  const [breakdownData, setBreakdownData] = useState(null)
  const [breakdownAdded, setBreakdownAdded] = useState(false)

  // Insights mode state
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [insightsError, setInsightsError] = useState('')
  const [insightsData, setInsightsData] = useState(null)
  const [insightQueued, setInsightQueued] = useState(false)

  async function handlePlanSubmit(e) {
    e.preventDefault()
    const trimmed = goal.trim()
    if (!trimmed) {
      setPlanError('Describe your study goal first.')
      return
    }
    setPlanLoading(true)
    setPlanError('')
    setAddedBlocks({})
    try {
      const res = await requestStudyPlan({
        goal: trimmed,
        availableMinutes: Number(availableMinutes),
        historySummary,
      })
      setPlanData(res.data)
    } catch (err) {
      setPlanError(err.message || 'Could not generate a study plan.')
    } finally {
      setPlanLoading(false)
    }
  }

  function handleQueueBlock(block, idx) {
    const subtasks = (block.subtasks || []).map((text, i) => ({
      id: `sub-${Date.now().toString(36)}-${idx}-${i}`,
      text,
      done: false,
    }))
    onAddSession({
      subject: block.subject,
      duration: block.duration,
      subtasks,
    })
    setAddedBlocks(prev => ({ ...prev, [idx]: true }))
  }

  function handleQueueAllBlocks() {
    if (!planData?.blocks?.length) return
    planData.blocks.forEach((block, idx) => {
      if (!addedBlocks[idx]) handleQueueBlock(block, idx)
    })
  }

  async function handleBreakdownSubmit(e) {
    e.preventDefault()
    const trimmed = subject.trim()
    if (!trimmed) {
      setBreakdownError('Enter a subject or topic to break down.')
      return
    }
    setBreakdownLoading(true)
    setBreakdownError('')
    setBreakdownAdded(false)
    try {
      const res = await requestSessionBreakdown({
        subject: trimmed,
        targetMinutes: Number(targetMinutes),
        historySummary,
      })
      setBreakdownData(res.data)
    } catch (err) {
      setBreakdownError(err.message || 'Could not break down this topic.')
    } finally {
      setBreakdownLoading(false)
    }
  }

  function handleQueueBreakdown() {
    if (!breakdownData) return
    const subtasks = (breakdownData.subtasks || []).map((text, idx) => ({
      id: `sub-${Date.now().toString(36)}-${idx}`,
      text,
      done: false,
    }))
    onAddSession({
      subject: breakdownData.subject || subject.trim(),
      duration: breakdownData.recommendedDuration || Number(targetMinutes),
      subtasks,
    })
    setBreakdownAdded(true)
  }

  async function handleFetchInsights() {
    setInsightsLoading(true)
    setInsightsError('')
    setInsightQueued(false)
    try {
      const res = await requestStudyInsights({ historySummary })
      setInsightsData(res.data)
    } catch (err) {
      setInsightsError(err.message || 'Could not analyze your study history.')
    } finally {
      setInsightsLoading(false)
    }
  }

  function handleQueueInsightAction() {
    if (!insightsData) return
    onAddSession({
      subject: insightsData.nextAction.slice(0, 80),
      duration: insightsData.recommendedDuration || 25,
    })
    setInsightQueued(true)
  }

  return (
    <div className="coach-view">
      <section className="page-header">
        <div>
          <p className="page-subtitle">Structured AI planning, topic breakdown &amp; 30-day analysis</p>
          <h1>Coach</h1>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="AI Coach modes">
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'plan'}
            className={`filter-tab ${activeMode === 'plan' ? 'active' : ''}`}
            onClick={() => setActiveMode('plan')}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Study Plan</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'breakdown'}
            className={`filter-tab ${activeMode === 'breakdown' ? 'active' : ''}`}
            onClick={() => setActiveMode('breakdown')}
          >
            <ListChecks size={14} aria-hidden="true" />
            <span>Breakdown</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'insights'}
            className={`filter-tab ${activeMode === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveMode('insights')}
          >
            <TrendingUp size={14} aria-hidden="true" />
            <span>Insights</span>
          </button>
        </div>
      </section>

      {activeMode === 'plan' && (
        <section className="desk-panel" aria-label="AI study plan">
          <div className="panel-top-row">
            <div>
              <h2>AI Study Plan</h2>
              <p className="panel-caption">
                Turn a goal and time budget into realistic study blocks, then queue them directly into Today.
              </p>
            </div>
          </div>

          <form onSubmit={handlePlanSubmit} className="coach-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="coach-view-goal">
                What do you want to accomplish?
              </label>
              <input
                id="coach-view-goal"
                type="text"
                className={`form-input ${planError ? 'input-error' : ''}`}
                placeholder="e.g. Master Binary Trees traversal and solve 4 medium problems"
                value={goal}
                onChange={e => {
                  setGoal(e.target.value)
                  if (planError) setPlanError('')
                }}
                maxLength={240}
              />
            </div>

            <div className="coach-form-row">
              <div className="form-group">
                <span className="form-label">Available time ({availableMinutes} min)</span>
                <div className="form-presets" style={{ marginTop: 0 }}>
                  {PLAN_PRESETS.map(mins => (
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

              <button type="submit" className="btn btn-primary" disabled={planLoading}>
                <Sparkles size={14} aria-hidden="true" />
                <span>{planLoading ? 'Generating plan...' : 'Generate Study Plan'}</span>
              </button>
            </div>

            {planError && (
              <div className="form-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{planError}</span>
              </div>
            )}
          </form>

          {planData && (
            <div className="coach-plan-results">
              <div className="coach-plan-summary">
                <p>{planData.summary}</p>
                <div className="coach-plan-summary-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={handleQueueAllBlocks}
                  >
                    <Plus size={12} aria-hidden="true" />
                    <span>Queue all ({planData.blocks.length})</span>
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => onNavigate('sessions')}
                    >
                      View in Learning
                    </button>
                  )}
                </div>
              </div>

              <div className="coach-plan-blocks">
                {planData.blocks.map((block, idx) => {
                  const isAdded = Boolean(addedBlocks[idx])
                  return (
                    <article key={`${block.subject}-${idx}`} className="coach-plan-block">
                      <div className="coach-plan-block-head">
                        <strong>{block.subject}</strong>
                        <span className="tabular">{block.duration}m</span>
                      </div>
                      <p className="coach-plan-rationale">{block.rationale}</p>
                      {Array.isArray(block.subtasks) && block.subtasks.length > 0 && (
                        <ul className="coach-preview-list" style={{ marginBottom: 10 }}>
                          {block.subtasks.map((task, tIdx) => (
                            <li key={tIdx}>{task}</li>
                          ))}
                        </ul>
                      )}
                      <button
                        type="button"
                        className={`btn btn-xs ${isAdded ? 'btn-secondary' : 'btn-primary'}`}
                        disabled={isAdded}
                        onClick={() => handleQueueBlock(block, idx)}
                      >
                        {isAdded ? <Check size={12} /> : <Plus size={12} />}
                        <span>{isAdded ? 'Queued' : 'Queue session'}</span>
                      </button>
                    </article>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {activeMode === 'breakdown' && (
        <section className="desk-panel" aria-label="Topic breakdown">
          <div className="panel-top-row">
            <div>
              <h2>Topic Breakdown</h2>
              <p className="panel-caption">
                Split a broad topic into 2–5 concrete subtasks before you start your timer.
              </p>
            </div>
          </div>

          <form onSubmit={handleBreakdownSubmit} className="coach-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="coach-view-subject">
                Subject or Topic
              </label>
              <input
                id="coach-view-subject"
                type="text"
                className={`form-input ${breakdownError ? 'input-error' : ''}`}
                placeholder="e.g. Dynamic Programming memoization"
                value={subject}
                onChange={e => {
                  setSubject(e.target.value)
                  if (breakdownError) setBreakdownError('')
                }}
                maxLength={120}
              />
            </div>

            <div className="coach-form-row">
              <div className="form-group">
                <span className="form-label">Target duration ({targetMinutes} min)</span>
                <div className="form-presets" style={{ marginTop: 0 }}>
                  {DURATION_OPTIONS.map(mins => (
                    <button
                      key={mins}
                      type="button"
                      className={`preset-chip ${targetMinutes === mins ? 'active' : ''}`}
                      onClick={() => setTargetMinutes(mins)}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={breakdownLoading}>
                <ListChecks size={14} aria-hidden="true" />
                <span>{breakdownLoading ? 'Breaking down...' : 'Break Down Topic'}</span>
              </button>
            </div>

            {breakdownError && (
              <div className="form-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{breakdownError}</span>
              </div>
            )}
          </form>

          {breakdownData && (
            <div className="coach-preview-box" style={{ marginTop: 18 }}>
              <div className="coach-preview-head">
                <span>
                  {breakdownData.subject} · Recommended {breakdownData.recommendedDuration}m
                </span>
                <button
                  type="button"
                  className={`btn btn-xs ${breakdownAdded ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={breakdownAdded}
                  onClick={handleQueueBreakdown}
                >
                  {breakdownAdded ? <Check size={12} /> : <Plus size={12} />}
                  <span>{breakdownAdded ? 'Queued' : 'Queue with steps'}</span>
                </button>
              </div>
              <ul className="coach-preview-list">
                {breakdownData.subtasks.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
              {breakdownData.tip && <p className="coach-preview-tip">{breakdownData.tip}</p>}
            </div>
          )}
        </section>
      )}

      {activeMode === 'insights' && (
        <section className="desk-panel" aria-label="30-day study insights">
          <div className="panel-top-row">
            <div>
              <h2>30-Day Study Insights</h2>
              <p className="panel-caption">
                Analyze your real local study history for completion patterns and a focused next step.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleFetchInsights}
              disabled={insightsLoading}
            >
              <TrendingUp size={14} aria-hidden="true" />
              <span>{insightsLoading ? 'Analyzing...' : insightsData ? 'Refresh Insights' : 'Analyze 30-Day History'}</span>
            </button>
          </div>

          {insightsError && (
            <div className="form-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{insightsError}</span>
            </div>
          )}

          {!insightsData && !insightsError && !insightsLoading && (
            <div className="desk-empty" style={{ marginTop: 12 }}>
              <h3>Ready to review your last 30 days</h3>
              <p>
                Currently tracking {historySummary?.totalSessions ?? 0} sessions and{' '}
                {historySummary?.totalFocusedMinutes ?? 0} focused minutes. Click &ldquo;Analyze 30-Day History&rdquo; to get coaching.
              </p>
            </div>
          )}

          {insightsData && (
            <div className="coach-insights-body" style={{ marginTop: 14 }}>
              <div className="panel-top-row">
                <h3 className="insights-headline">{insightsData.headline}</h3>
                <span className="insights-duration-pill tabular">
                  Recommended: {insightsData.recommendedDuration} min
                </span>
              </div>
              <ul className="insights-observations">
                {insightsData.observations.map((obs, idx) => (
                  <li key={idx}>{obs}</li>
                ))}
              </ul>
              <div className="insights-next-action">
                <div>
                  <span className="insights-next-label">Next action</span>
                  <p>{insightsData.nextAction}</p>
                </div>
                <button
                  type="button"
                  className={`btn btn-xs ${insightQueued ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={insightQueued}
                  onClick={handleQueueInsightAction}
                >
                  {insightQueued ? <Check size={12} /> : <Plus size={12} />}
                  <span>{insightQueued ? 'Queued' : `Queue ${insightsData.recommendedDuration}m`}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
