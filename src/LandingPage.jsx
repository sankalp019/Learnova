import { ArrowDownRight, ArrowRight, Brain, Check, ChevronRight, CircleHelp, Layers3, Play, Sparkles, Target } from 'lucide-react'
import './landing.css'

const steps = [
  { number: '01', title: 'Understand', description: 'Break a subject into clear concepts and see how the ideas connect.', icon: Layers3 },
  { number: '02', title: 'Practise', description: 'Work through focused prompts that make you retrieve, not just reread.', icon: Brain },
  { number: '03', title: 'Find the gaps', description: 'Spot what is still fuzzy so your next study session has a purpose.', icon: CircleHelp },
  { number: '04', title: 'Build mastery', description: 'Return to important ideas and check what you can still explain and apply.', icon: Target },
]

function Brand({ light = false }) {
  return (
    <a className={`ss-brand ${light ? 'ss-brand-light' : ''}`} href="#" aria-label="StartStudy home">
      <span className="ss-brand-mark"><span /><span /><span /></span>
      <span>startstudy</span>
    </a>
  )
}

function ProductPreview() {
  return (
    <div className="ss-preview-wrap" aria-label="Illustrative preview of the StartStudy learning workspace">
      <div className="ss-preview-glow" />
      <div className="ss-preview">
        <div className="ss-preview-top">
          <div className="ss-preview-brand"><span className="ss-mini-mark">s</span> startstudy <span className="ss-preview-divider">/</span> learning path</div>
          <span className="ss-preview-tag"><span /> YOUR LEARNING SPACE</span>
        </div>
        <div className="ss-preview-body">
          <aside className="ss-preview-sidebar">
            <span className="ss-sidebar-label">YOUR SPACE</span>
            <span className="ss-sidebar-item active">◈ <span>Learning path</span></span>
            <span className="ss-sidebar-item">◷ <span>Focus sessions</span></span>
            <span className="ss-sidebar-item">⌁ <span>Practice</span></span>
            <span className="ss-sidebar-item">◎ <span>Mastery</span></span>
            <div className="ss-sidebar-bottom"><span className="ss-avatar">L</span><span>Learning mode<small>One step at a time</small></span></div>
          </aside>
          <div className="ss-preview-main">
            <div className="ss-preview-eyebrow">YOUR CURRENT TOPIC <span>•</span> MATHEMATICS</div>
            <h3>Understand<br /><em>derivatives.</em></h3>
            <p className="ss-preview-intro">A concept is only yours when you can explain why it works.</p>
            <div className="ss-map">
              <div className="ss-map-line line-one" /><div className="ss-map-line line-two" /><div className="ss-map-line line-three" />
              <div className="ss-map-node node-main"><span>CORE IDEA</span><strong>Derivatives</strong><small>Rate of change</small></div>
              <div className="ss-map-node node-left"><span>FOUNDATION</span><strong>Limits</strong></div>
              <div className="ss-map-node node-right"><span>APPLY IT</span><strong>Gradients</strong></div>
              <div className="ss-map-node node-bottom"><span>NEXT CONCEPT</span><strong>Chain rule</strong></div>
            </div>
            <div className="ss-preview-bottom"><span><i /> CONCEPT MAP</span><span>Explore this topic <ArrowRight size={13} /></span></div>
          </div>
          <aside className="ss-preview-note">
            <span className="ss-note-icon"><Sparkles size={15} /></span>
            <span className="ss-note-label">A BETTER NEXT STEP</span>
            <strong>Explain it<br />without notes.</strong>
            <p>Try recalling the idea in your own words before moving on.</p>
            <div className="ss-note-action">Start a recall check <ArrowRight size={13} /></div>
          </aside>
        </div>
      </div>
      <div className="ss-float-card ss-float-top"><span className="ss-float-check"><Check size={14} /></span><span>Learn with intention<small>Not just another timer</small></span></div>
      <div className="ss-float-card ss-float-bottom"><span className="ss-float-spark">✳</span><span>Understand → Remember → Apply</span></div>
      <div className="ss-preview-caption">A glimpse of learning with StartStudy</div>
    </div>
  )
}

export default function LandingPage({ onEnterWorkspace }) {
  return (
    <main className="ss-landing">
      <div className="ss-grain" aria-hidden="true" />
      <header className="ss-nav">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#approach">The approach</a>
          <a href="#workspace">The workspace</a>
        </nav>
        <a className="ss-nav-cta" href="#today" onClick={(event) => { event.preventDefault(); onEnterWorkspace() }}>Open workspace <ArrowRight size={15} /></a>
      </header>

      <section className="ss-hero">
        <div className="ss-hero-copy">
          <div className="ss-eyebrow"><span className="ss-eyebrow-dot" /> A MORE THOUGHTFUL WAY TO LEARN</div>
          <h1>Make what<br />you learn <span className="ss-highlight">stick.</span></h1>
          <p className="ss-hero-description">Move beyond hours at a desk. Build understanding, practise what matters, and come back to ideas until you truly know them.</p>
          <div className="ss-hero-actions">
            <a className="ss-button-primary" href="#today" onClick={(event) => { event.preventDefault(); onEnterWorkspace() }}>Start learning <ArrowRight size={17} /></a>
            <a className="ss-button-quiet" href="#approach"><span className="ss-play"><Play size={11} fill="currentColor" /></span> See how it works</a>
          </div>
          <div className="ss-hero-footnote"><span className="ss-footnote-mark">✳</span> No complicated setup. Start with what you want to learn.</div>
        </div>
        <ProductPreview />
        <div className="ss-hero-index"><span>01</span> / A DIFFERENT KIND OF STUDY SPACE</div>
      </section>

      <section className="ss-manifesto" id="approach">
        <div className="ss-section-kicker">THE POINT ISN'T MORE TIME</div>
        <div className="ss-manifesto-grid">
          <h2>Studying is an activity.<br /><em>Learning is the outcome.</em></h2>
          <div className="ss-manifesto-copy"><p>It's easy to measure minutes. It's harder—and much more useful—to know what you understand, what you can recall, and where you're still guessing.</p><p>StartStudy is being built around that difference.</p><a href="#workspace" className="ss-text-link">Explore the approach <ArrowDownRight size={16} /></a></div>
        </div>
      </section>

      <section className="ss-method" id="workspace">
        <div className="ss-method-heading">
          <div><div className="ss-section-kicker">A LOOP THAT MOVES YOU FORWARD</div><h2>From first look<br />to real <em>understanding.</em></h2></div>
          <p>Every step should make the next one clearer. Not busier.</p>
        </div>
        <div className="ss-steps">
          {steps.map(({ number, title, description, icon: Icon }) => (
            <article className="ss-step" key={number}>
              <div className="ss-step-top"><span>{number}</span><Icon size={21} strokeWidth={1.6} /></div>
              <h3>{title}</h3><p>{description}</p>
              <div className="ss-step-rule" />
            </article>
          ))}
        </div>
      </section>

      <section className="ss-focus-band">
        <div className="ss-focus-orbit orbit-one" /><div className="ss-focus-orbit orbit-two" />
        <div className="ss-focus-copy"><div className="ss-section-kicker">FOCUS HAS A PLACE HERE, TOO</div><h2>Less friction.<br /><em>More follow-through.</em></h2><p>When it's time to work, get a calm space to focus. Keep your sessions intentional, your next step visible, and distractions out of the way.</p><a className="ss-button-light" href="#today" onClick={(event) => { event.preventDefault(); onEnterWorkspace() }}>Enter your workspace <ArrowRight size={16} /></a></div>
        <div className="ss-focus-graphic" aria-hidden="true"><div className="ss-focus-ring ring-a" /><div className="ss-focus-ring ring-b" /><div className="ss-focus-center"><span>ONE THING</span><strong>at a time.</strong><i><Play size={13} fill="currentColor" /></i></div><span className="ss-focus-label label-a">UNDERSTAND</span><span className="ss-focus-label label-b">PRACTISE</span><span className="ss-focus-label label-c">REMEMBER</span></div>
      </section>

      <section className="ss-final-cta">
        <div className="ss-section-kicker">YOUR NEXT IDEA IS WAITING</div>
        <h2>Don't just cover it.<br /><em>Know it.</em></h2>
        <a className="ss-button-primary" href="#today" onClick={(event) => { event.preventDefault(); onEnterWorkspace() }}>Start with StartStudy <ArrowRight size={17} /></a>
        <span className="ss-final-note">A better relationship with learning starts one concept at a time.</span>
      </section>

      <footer className="ss-footer"><Brand light /><span>LEARN WITH INTENTION. BUILD MASTERY OVER TIME.</span><a href="#today" onClick={(event) => { event.preventDefault(); onEnterWorkspace() }}>Open workspace <ChevronRight size={14} /></a></footer>
    </main>
  )
}
