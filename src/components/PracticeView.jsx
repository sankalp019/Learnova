// PracticeView.jsx – Intentional Practice overview (no fabricated quizzes, scores, or mastery stats)
import { Brain, CheckCircle2, Clock, BookOpenText, Sparkles } from 'lucide-react'

const PRACTICE_PILLARS = [
  {
    title: 'Active Recall',
    description: 'Retrieve key ideas from memory without looking at notes to strengthen long-term retention.',
    icon: Brain,
  },
  {
    title: 'Concept Checks',
    description: 'Test actual understanding of core principles rather than passive familiarity.',
    icon: CheckCircle2,
  },
  {
    title: 'Spaced Repetition',
    description: 'Revisit topics at the right intervals before forgetting sets in.',
    icon: Clock,
  },
]

export default function PracticeView({ onNavigate }) {
  return (
    <div className="practice-view">
      <section className="page-header">
        <div>
          <p className="page-subtitle">Practice</p>
          <h1>Turn what you learn into what you remember.</h1>
        </div>
      </section>

      <section className="desk-panel practice-intro-panel" aria-label="Practice overview">
        <div className="practice-intro-head">
          <p className="practice-lead">
            Practice will help you test understanding, recall concepts from memory, and identify
            knowledge gaps across the subjects you study.
          </p>
          <p className="practice-status-note">Practice tools are currently in development.</p>
        </div>

        <div className="practice-pillars-grid">
          {PRACTICE_PILLARS.map(({ title, description, icon: Icon }) => (
            <article key={title} className="practice-pillar-card">
              <div className="practice-pillar-icon" aria-hidden="true">
                <Icon size={16} />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </div>

        <div className="practice-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate?.('sessions')}
          >
            <BookOpenText size={15} aria-hidden="true" />
            <span>Open Learning queue</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate?.('coach')}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Plan study blocks with Coach</span>
          </button>
        </div>
      </section>
    </div>
  )
}
