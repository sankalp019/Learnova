import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { supabase } from './lib/supabase'

export default function LoginPage({ onBack }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function continueWithGoogle() {
    if (!supabase) {
      setMessage('Sign-in is not configured yet. The site owner needs to finish the Supabase setup.')
      return
    }
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) {
      setBusy(false)
      setMessage(error.message)
    }
  }

  return (
    <main className="login-page">
      <button className="login-back" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to Learnova</button>
      <section className="login-card">
        <a className="login-brand" href="/" aria-label="Learnova home"><span className="login-brand-mark">L</span> learnova</a>
        <div className="login-kicker">YOUR LEARNING SPACE</div>
        <h1>Learning starts<br /><em>with intention.</em></h1>
        <p className="login-copy">Sign in to open your workspace. Your sessions, plans and progress will stay connected to your account.</p>
        <button className="google-signin" type="button" onClick={continueWithGoogle} disabled={busy}>
          <span className="google-mark" aria-hidden="true">G</span>
          {busy ? 'Connecting to Google…' : 'Continue with Google'}
          {!busy && <ArrowRight size={16} />}
        </button>
        {message && <p className="login-message" role="alert">{message}</p>}
        <p className="login-privacy">Your workspace is private to your account. You can sign out at any time.</p>
      </section>
      <style>{`
        .login-page{min-height:100vh;box-sizing:border-box;background:#202820;color:#f1efe6;display:grid;place-items:center;padding:28px;font-family:'DM Sans','Geist Variable',sans-serif;position:relative}
        .login-back{position:absolute;top:28px;left:32px;display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#c3c8ba;font:inherit;font-size:12px;cursor:pointer}
        .login-card{width:min(100%,420px);box-sizing:border-box;padding:52px 46px;background:#292f27;border:1px solid #ffffff18;box-shadow:0 24px 80px #0003}
        .login-brand{display:inline-flex;align-items:center;gap:10px;color:#f1efe6;text-decoration:none;font-size:18px;font-weight:650;letter-spacing:-.7px}
        .login-brand-mark{width:28px;height:28px;display:grid;place-items:center;border:1px solid #e38a69;color:#e38a69;font-family:Georgia,serif}
        .login-kicker{margin-top:58px;color:#c2a28f;font:9px 'DM Mono',monospace;letter-spacing:1.5px}
        .login-card h1{margin:17px 0 15px;color:#f1efe6;font-size:clamp(38px,8vw,52px);font-weight:500;letter-spacing:-2.8px;line-height:1.03}
        .login-card h1 em{font-family:'Playfair Display',Georgia,serif;color:#e38a69;font-weight:500}
        .login-copy{margin:0;color:#b9beb2;font-size:13px;line-height:1.8}
        .google-signin{width:100%;margin-top:32px;min-height:50px;display:flex;align-items:center;justify-content:center;gap:12px;padding:0 16px;border:0;background:#f1efe6;color:#252820;font:600 13px 'DM Sans',sans-serif;cursor:pointer}
        .google-signin:disabled{opacity:.65;cursor:wait}
        .google-mark{width:20px;height:20px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#4285f4;font:bold 15px Arial}
        .google-signin svg{margin-left:auto}
        .login-message{margin:14px 0 0;color:#f1b7a5;font-size:11px;line-height:1.6}
        .login-privacy{margin:24px 0 0;padding-top:18px;border-top:1px solid #ffffff18;color:#929b8c;font-size:10px;line-height:1.6}
        @media(max-width:520px){.login-page{padding:18px}.login-back{top:18px;left:18px}.login-card{padding:38px 26px}.login-kicker{margin-top:46px}}
      `}</style>
    </main>
  )
}
