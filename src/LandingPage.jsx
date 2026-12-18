import { ArrowDown, ArrowRight, Brain, Compass, Layers3, Sparkles, Target } from 'lucide-react'
import './landing.css'
import LearnovaWorld from './components/LearnovaWorld.jsx'

const zones = [
  { number: '01', title: 'Explore', copy: 'Turn a subject into a map of connected ideas.', icon: Compass },
  { number: '02', title: 'Understand', copy: 'Build clarity one concept at a time.', icon: Brain },
  { number: '03', title: 'Practise', copy: 'Retrieve, apply, and find the gaps.', icon: Layers3 },
  { number: '04', title: 'Master', copy: 'Return to what matters until it sticks.', icon: Target },
]

function Brand() {
  return <a className="ss-brand" href="#top" aria-label="Learnova home"><span className="ss-brand-mark"><i/><i/><i/></span><span>learnova</span></a>
}

export default function LandingPage({ onEnterWorkspace }) {
  return (
    <main className="ss-landing" id="top">
      <header className="ss-nav">
        <Brand />
        <nav aria-label="Main navigation"><a href="#world">The world</a><a href="#approach">The approach</a><a href="#workspace">Workspace</a></nav>
        <button className="ss-nav-cta" onClick={onEnterWorkspace}>Sign in <ArrowRight size={15}/></button>
      </header>

      <section className="ss-hero" id="world">
        <LearnovaWorld />
        <div className="ss-hero-shade" />
        <div className="ss-hero-copy">
          <div className="ss-eyebrow"><span/> A DIFFERENT WAY TO LEARN</div>
          <h1>Enter a world<br/>where ideas <em>click.</em></h1>
          <p>Learning isn't about logging more hours. Explore a subject, connect the pieces, practise what matters, and build understanding that lasts.</p>
          <div className="ss-hero-actions">
            <button className="ss-button-primary" onClick={onEnterWorkspace}>Enter Learnova <ArrowRight size={17}/></button>
            <a className="ss-button-quiet" href="#approach"><span className="ss-play"><ArrowDown size={13}/></span> Explore the world</a>
          </div>
          <div className="ss-hero-meta"><span className="ss-live"/> AN INTERACTIVE SPACE FOR DEEPER LEARNING</div>
        </div>
        <div className="ss-hero-side-note"><span>01 / 04</span><i/> A WORLD BUILT AROUND UNDERSTANDING</div>
      </section>

      <section className="ss-manifesto" id="approach">
        <div className="ss-section-kicker">THE LEARNOVA METHOD</div>
        <div className="ss-manifesto-grid">
          <h2>Don't just move through material.<br/><em>Make it yours.</em></h2>
          <p>Real learning happens when you can explain an idea, use it in a new situation, and still remember it later. Learnova gives that process a place to happen.</p>
        </div>
      </section>

      <section className="ss-method" id="workspace">
        <div className="ss-method-heading"><div><div className="ss-section-kicker">FOUR PARTS. ONE CONTINUOUS LOOP.</div><h2>Your path to<br/><em>mastery.</em></h2></div><p>Every zone has a purpose. Move at your pace, and let your progress shape what comes next.</p></div>
        <div className="ss-zones">{zones.map(({number,title,copy,icon:Icon})=><article className="ss-zone" key={number}><div className="ss-zone-top"><span>{number}</span><Icon size={20}/></div><h3>{title}</h3><p>{copy}</p><div className="ss-zone-line"/></article>)}</div>
      </section>

      <section className="ss-final-cta">
        <Sparkles size={22}/>
        <div className="ss-section-kicker">YOUR NEXT IDEA IS WAITING</div>
        <h2>Make what you learn<br/><em>stay with you.</em></h2>
        <button className="ss-button-primary" onClick={onEnterWorkspace}>Start learning <ArrowRight size={17}/></button>
        <span>One concept at a time. One step closer to mastery.</span>
      </section>
      <footer className="ss-footer"><Brand/><span>LEARN WITH INTENTION. BUILD MASTERY OVER TIME.</span><button onClick={onEnterWorkspace}>Sign in <ArrowRight size={14}/></button></footer>
    </main>
  )
}
