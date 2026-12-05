// ProgressView.jsx – Mastery & Activity workspace: real 30-day focus, consistency, streaks & AI insights
import { useMemo, useState } from 'react'
import { summarizeStudyHistory } from './utils/studyHistory'
import { buildHistorySummary, requestStudyInsights } from './utils/coachClient'
import { SparklesIcon, AlertCircleIcon, PlusIcon } from './Icons'

function formatFocusedTotal(minutes) {
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

export default function ProgressView({ sessions, today, onAddRecommended, subjects = [] }) {
  const history = useMemo(
    () => summarizeStudyHistory({
      days: 30,
      ...(today ? { overrides: { [today]: sessions } } : {}),
    }),
    [today, sessions]
  )

  const historySummary = useMemo(() => buildHistorySummary(history), [history])

  const topicRecall = useMemo(() => subjects.flatMap(subject => (
    (subject.topics || []).map(topic => {
      const prompts = topic.prompts || []
      const reviewed = prompts.filter(prompt => prompt.reviewCount > 0)
      return {
        id: topic.id,
        subject: subject.name,
        topic: topic.name,
        cards: prompts.length,
        reviewed: reviewed.length,
        confidence: reviewed.length
          ? Math.round(reviewed.reduce((sum, prompt) => sum + (prompt.confidenceScore || 0), 0) / reviewed.length)
          : null,
        due: prompts.filter(prompt => !prompt.nextReviewAt || prompt.nextReviewAt <= Date.now()).length,
      }
    })
  )), [subjects])



  const [insights, setInsights] = useState(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [insightsError, setInsightsError] = useState('')

  const maxDayMinutes = useMemo(
    () => Math.max(1, ...history.dailyActivity.map(d => d.focusedMinutes)),
    [history.dailyActivity]
  )

  const weeklyFocusedMinutes = useMemo(
    () => history.dailyActivity.slice(-7).reduce((sum, d) => sum + d.focusedMinutes, 0),
    [history.dailyActivity]
  )

  const todayFocusedMinutes = history.dailyActivity[history.dailyActivity.length - 1]?.focusedMinutes ?? 0

  async function handleFetchInsights() {
    if (loadingInsights) return
    setLoadingInsights(true)
    setInsightsError('')
    try {
      const res = await requestStudyInsights({ historySummary })
      setInsights(res.data)
    } catch (err) {
      setInsightsError(err.message || 'Could not load AI Coach insights.')
    } finally {
      setLoadingInsights(false)
    }
  }

  return (
    <div className="progress-view">
      <section className="page-header">
        <div>
          <p className="page-subtitle">Last 30 days · Study activity &amp; consistency</p>
          <h1>Mastery</h1>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleFetchInsights}
          disabled={loadingInsights}
        >
          <SparklesIcon size={13} />
          <span>{loadingInsights ? 'Analyzing history...' : insights ? 'Refresh AI Insights' : 'Get AI Insights'}</span>
        </button>
      </section>

      <div className="mastery-honest-note" role="note">
        <strong>Time logged vs. demonstrated mastery:</strong> These metrics reflect your real focused study time,
        streaks, and session completion rates. Studying for a set number of minutes does not by itself prove topic
        mastery—recall and knowledge-gap tracking will live in Practice once implemented.
      </div>

      {(insights || insightsError) && (
        <section className="desk-panel coach-insights-panel" aria-label="AI Coach Insights">
          <div className="panel-top-row">
            <div>
              <span className="coach-kicker">
                <SparklesIcon size={11} /> AI Coach Analysis
              </span>
              {insights && <h2 className="insights-headline">{insights.headline}</h2>}
            </div>
            {insights && (
              <span className="insights-duration-pill tabular">
                Recommended: {insights.recommendedDuration} min
              </span>
            )}
          </div>

          {insightsError ? (
            <div className="form-error" role="alert" style={{ marginTop: 8 }}>
              <AlertCircleIcon size={14} />
              <span>{insightsError}</span>
            </div>
          ) : (
            <>
              <ul className="insights-observations">
                {insights.observations.map((obs, idx) => (
                  <li key={idx}>{obs}</li>
                ))}
              </ul>
              <div className="insights-next-action">
                <div>
                  <span className="insights-next-label">Next action</span>
                  <p>{insights.nextAction}</p>
                </div>
                {onAddRecommended && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() =>
                      onAddRecommended({
                        subject: insights.nextAction.slice(0, 80),
                        duration: insights.recommendedDuration,
                      })
                    }
                  >
                    <PlusIcon size={12} />
                    <span>Queue {insights.recommendedDuration}m</span>
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}

      <section className="progress-metrics-grid" aria-label="Study activity statistics">
        <article className="desk-stat-card">
          <span className="desk-stat-label">Daily &amp; weekly focus</span>
          <strong className="desk-stat-value tabular">
            {formatFocusedTotal(weeklyFocusedMinutes)}
            <small>7d</small>
          </strong>
          <span className="desk-stat-note tabular">
            {formatFocusedTotal(todayFocusedMinutes)} today · {formatFocusedTotal(history.totalFocusedMinutes)} in 30d
          </span>
        </article>

        <article className="desk-stat-card">
          <span className="desk-stat-label">Current streak</span>
          <strong className="desk-stat-value tabular">
            {history.currentStreak}
            <small>{history.currentStreak === 1 ? 'day' : 'days'}</small>
          </strong>
          <span className="desk-stat-note">
            {history.currentStreak > 0 ? 'Consecutive days with a completed block' : 'Complete a session to start a streak'}
          </span>
        </article>

        <article className="desk-stat-card">
          <span className="desk-stat-label">Completion rate</span>
          <strong className="desk-stat-value tabular">{history.completionRate}%</strong>
          <span className="desk-stat-note">
            {history.totalSessions > 0
              ? `${history.completedSessions} of ${history.totalSessions} planned`
              : 'No sessions logged yet'}
          </span>
        </article>

        <article className="desk-stat-card">
          <span className="desk-stat-label">Study consistency</span>
          <strong className="desk-stat-value tabular">
            {history.activeDays}
            <small>/ {history.days}d</small>
          </strong>
          <span className="desk-stat-note">Days with at least one completed block</span>
        </article>
      </section>


      <section className="desk-panel topic-recall-panel" aria-label="Topic recall confidence">
        <div className="panel-top-row"><div><h2>Topic recall</h2><p className="panel-caption">Evidence from your own recall-card reviews, separate from time spent</p></div></div>
        {topicRecall.length === 0 || topicRecall.every(topic => topic.cards === 0) ? (
          <div className="desk-empty"><h3>No recall evidence yet.</h3><p>Create recall cards in Practice and rate how well you remember them. Topic confidence will appear here.</p></div>
        ) : (
          <div className="topic-recall-list">{topicRecall.filter(topic => topic.cards > 0).map(topic => (
            <article className="topic-recall-row" key={topic.id}>
              <div className="topic-recall-name"><strong>{topic.topic}</strong><span>{topic.subject} · {topic.reviewed}/{topic.cards} reviewed</span></div>
              <div className="topic-recall-meter"><div><span style={{ width: `${topic.confidence ?? 0}%` }} /></div><strong>{topic.confidence === null ? 'Not rated' : `${topic.confidence}%`}</strong></div>
              <span className="topic-recall-due">{topic.due} due</span>
            </article>
          ))}</div>
        )}
        <p className="planner-footnote">Recall confidence is a self-rating summary, not an independently verified mastery score.</p>
      </section>

      <section className="desk-panel" aria-label="30-day activity chart">
        <div className="panel-top-row">
          <div>
            <h2>Daily focus activity</h2>
            <p className="panel-caption">Focused minutes per day over the last 30 days</p>
          </div>
          <span className="panel-meta tabular">{formatFocusedTotal(history.totalFocusedMinutes)} total</span>
        </div>

        <div className="activity-chart" role="img" aria-label="30-day daily focused minutes bar chart">
          {history.dailyActivity.map(day => {
            const pct = day.focusedMinutes > 0
              ? Math.max(8, Math.round((day.focusedMinutes / maxDayMinutes) * 100))
              : 0
            return (
              <div
                key={day.date}
                className="activity-bar-slot"
                title={`${day.date}: ${day.focusedMinutes} min (${day.completedSessions} completed)`}
              >
                <div
                  className={`activity-bar ${day.focusedMinutes > 0 ? 'has-activity' : ''}`}
                  style={{ height: `${pct}%` }}
                />
              </div>
            )
          })}
        </div>
        <div className="activity-axis">
          <span>{history.dailyActivity[0]?.date}</span>
          <span>Today</span>
        </div>
      </section>

      <div className="progress-details-grid">
        <section className="desk-panel" aria-label="Completion by duration">
          <h2>Completion by duration</h2>
          <p className="panel-caption">Which session lengths you finish most reliably</p>

          {history.completionByDuration.length === 0 ? (
            <p className="empty-inline">Complete or plan sessions to see duration patterns.</p>
          ) : (
            <ul className="breakdown-list">
              {history.completionByDuration.map(item => (
                <li key={item.duration} className="breakdown-row">
                  <div className="breakdown-head">
                    <span className="breakdown-name">{item.duration} min</span>
                    <span className="breakdown-meta tabular">
                      {item.completedSessions}/{item.totalSessions} ({item.completionRate}%)
                    </span>
                  </div>
                  <div className="breakdown-track">
                    <div className="breakdown-fill" style={{ width: `${item.completionRate}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="desk-panel" aria-label="Time by subject">
          <h2>Time by subject</h2>
          <p className="panel-caption">Logged study time per topic (activity, not verified mastery)</p>

          {history.topSubjects.length === 0 ? (
            <p className="empty-inline">Your studied subjects will appear here as you log sessions.</p>
          ) : (
            <ul className="subject-list">
              {history.topSubjects.map(item => {
                const rate = item.totalSessions > 0
                  ? Math.round((item.completedSessions / item.totalSessions) * 100)
                  : 0
                return (
                  <li key={item.subject} className="subject-row">
                    <div className="subject-info">
                      <span className="subject-name">{item.subject}</span>
                      <span className="subject-sub">
                        {item.completedSessions} of {item.totalSessions} sessions completed ({rate}%)
                      </span>
                    </div>
                    <strong className="subject-mins tabular">{formatFocusedTotal(item.focusedMinutes)}</strong>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Honest Mastery & Recall Direction */}
      <div className="progress-details-grid" style={{ marginTop: 18 }}>
        <section className="desk-panel mastery-direction-panel" aria-label="Demonstrated recall">
          <h2>Demonstrated recall</h2>
          <p className="panel-caption">Concept-level retention verified through active practice</p>
          <p className="empty-inline">
            No recall data recorded yet. Time spent studying is tracked above; verified retention will appear once Practice checks are added.
          </p>
        </section>

        <section className="desk-panel mastery-direction-panel" aria-label="Knowledge gaps">
          <h2>Knowledge gaps</h2>
          <p className="panel-caption">Topics needing targeted follow-up</p>
          <p className="empty-inline">
            No knowledge gaps flagged yet. Use AI Insights above to review completion patterns across your study history.
          </p>
        </section>
      </div>
    </div>
  )
}
