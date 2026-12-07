import { useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { supabase } from './lib/supabase'

export default function LoginPage({ onBack, recovery = false, onPasswordUpdated }) {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  async function signInWithGoogle() {
    if (!supabase) {
      setMessage('Authentication is not configured. Please contact the site owner.')
      return
    }

    setBusy(true)
    setMessage('')
    setSuccess(false)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      })

      if (error) setMessage(error.message)
    } catch (error) {
      setMessage(error.message || 'Google sign-in could not be started. Please try again.')
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (!supabase) {
      setMessage('Authentication is not configured. Please contact the site owner.')
      return
    }
    setBusy(true)
    setMessage('')
    setSuccess(false)

    if (recovery) {
      const { error } = await supabase.auth.updateUser({ password })
      setBusy(false)
      if (error) {
        setMessage(error.message)
        return
      }
      setSuccess(true)
      setMessage('Your password has been updated. You can now continue to Learnova.')
      setPassword('')
      onPasswordUpdated?.()
      return
    }

    if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      })
      setBusy(false)
      if (error) {
        setMessage(error.message)
        return
      }
      setSuccess(true)
      setMessage('If an account exists for this email, a password reset link has been sent. Check your inbox.')
      return
    }

    const result = mode === 'signup'
      ? await supabase.auth.signUp({
          email: email.trim(),
          password,
                  })
      : await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

    setBusy(false)
    if (result.error) {
      setMessage(result.error.message)
      return
    }

    if (mode === 'signup' && !result.data.session) {
      setSuccess(true)
      setMessage('Email confirmation is still enabled in Supabase. Disable Confirm email in Supabase Authentication settings to let accounts sign in immediately without sending confirmation emails.')
      setMode('signin')
      setPassword('')
      return
    }

    setPassword('')
    // App listens to Supabase auth state and opens the workspace after a session is established.
  }

  return (
    <main className="login-page">
      <button className="login-back" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to Learnova</button>
      <section className="login-card">
        <a className="login-brand" href="/" aria-label="Learnova home"><span className="login-brand-mark">L</span> learnova</a>
        <div className="login-kicker">YOUR LEARNING SPACE</div>
        <h1>{recovery ? <>Choose a<br /><em>new password.</em></> : mode === 'forgot' ? <>Reset your<br /><em>password.</em></> : mode === 'signup' ? <>Make space<br /><em>to grow.</em></> : <>Welcome<br /><em>back.</em></>}</h1>
        <p className="login-copy">{recovery ? 'Choose a new password for your Learnova account.' : mode === 'forgot' ? 'Enter the email address linked to your account. We will send you a secure reset link.' : mode === 'signup' ? 'Create your Learnova account to keep your sessions, plans and progress connected.' : 'Sign in with your email and password to continue to your personal learning workspace.'}</p>
        <button className="google-submit" type="button" onClick={signInWithGoogle} disabled={busy}>
          <span className="google-mark" aria-hidden="true">G</span>
          {busy ? 'Connecting…' : 'Continue with Google'}
        </button>
        <div className="login-divider"><span>OR CONTINUE WITH EMAIL</span></div>
        <form className="login-form" onSubmit={submit}>
          {!recovery && <>
            <label htmlFor="learnova-email">Email address</label>
            <input id="learnova-email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={event => setEmail(event.target.value)} />
          </>}
          {(recovery || mode !== 'forgot') && <>
            {!recovery && <label htmlFor="learnova-password">Password</label>}
            <div className="login-password-wrap">
              <input id="learnova-password" type={showPassword ? 'text' : 'password'} autoComplete={recovery || mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} placeholder="At least 6 characters" required value={password} onChange={event => setPassword(event.target.value)} />
              <button type="button" className="login-show-password" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </>}
          <button className="email-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : recovery ? 'Update password' : mode === 'forgot' ? 'Send reset link' : mode === 'signup' ? 'Create account' : 'Sign in'}
            {!busy && <ArrowRight size={16} />}
          </button>
        </form>
        {message && <p className={success ? 'login-message success' : 'login-message'} role="status">{message}</p>}
        {!recovery && mode === 'signin' && <p className="login-switch"><button type="button" onClick={() => { setMode('forgot'); setMessage(''); setSuccess(false) }}>Forgot password?</button></p>}
        {!recovery && mode !== 'forgot' && <p className="login-switch">{mode === 'signup' ? 'Already have an account?' : "Don't have an account?"} <button type="button" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); setSuccess(false) }}>{mode === 'signup' ? 'Sign in' : 'Create account'}</button></p>}
        {!recovery && mode === 'forgot' && <p className="login-switch">Remembered it? <button type="button" onClick={() => { setMode('signin'); setMessage(''); setSuccess(false) }}>Back to sign in</button></p>}
        <p className="login-privacy">Your workspace is private to your account. Your study data syncs securely through Supabase.</p>
      </section>
      <style>{`
        .login-page{min-height:100vh;box-sizing:border-box;background:#202820;color:#f1efe6;display:grid;place-items:center;padding:28px;font-family:'DM Sans','Geist Variable',sans-serif;position:relative}
        .login-back{position:absolute;top:28px;left:32px;display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#c3c8ba;font:inherit;font-size:12px;cursor:pointer}
        .login-card{width:min(100%,440px);box-sizing:border-box;padding:44px 42px;background:#292f27;border:1px solid #ffffff18;box-shadow:0 24px 80px #0003}
        .login-brand{display:inline-flex;align-items:center;gap:10px;color:#f1efe6;text-decoration:none;font-size:18px;font-weight:650;letter-spacing:-.7px}
        .login-brand-mark{width:28px;height:28px;display:grid;place-items:center;border:1px solid #e38a69;color:#e38a69;font-family:Georgia,serif}
        .login-kicker{margin-top:42px;color:#c2a28f;font:9px 'DM Mono',monospace;letter-spacing:1.5px}
        .login-card h1{margin:15px 0;color:#f1efe6;font-size:clamp(38px,8vw,50px);font-weight:500;letter-spacing:-2.8px;line-height:1.03}
        .login-card h1 em{font-family:'Playfair Display',Georgia,serif;color:#e38a69;font-weight:500}
        .login-copy{margin:0 0 22px;color:#b9beb2;font-size:13px;line-height:1.8}
        .google-submit{width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;gap:12px;border:1px solid #ffffff30;background:#f1efe6;color:#252820;font:600 13px 'DM Sans',sans-serif;cursor:pointer}
        .google-submit:disabled{opacity:.65;cursor:wait}
        .google-mark{font:700 19px Arial,sans-serif;color:#4285f4}
        .login-divider{display:flex;align-items:center;gap:12px;margin:19px 0;color:#929b8c;font:9px 'DM Mono',monospace;letter-spacing:1px;white-space:nowrap}
        .login-divider:before,.login-divider:after{content:'';height:1px;flex:1;background:#ffffff20}
        .login-form{display:grid;gap:9px}
        .login-form label{margin-top:5px;color:#d4d8ce;font-size:11px}
        .login-form input{width:100%;height:46px;box-sizing:border-box;padding:0 13px;border:1px solid #ffffff24;background:#20271f;color:#f1efe6;font:13px 'DM Sans',sans-serif;outline:none}
        .login-form input:focus{border-color:#e38a69}
        .login-form input::placeholder{color:#818a7d}
        .login-password-wrap{position:relative}
        .login-password-wrap input{padding-right:44px}
        .login-show-password{position:absolute;right:8px;top:0;height:46px;width:30px;display:grid;place-items:center;border:0;background:transparent;color:#aab1a3;cursor:pointer}
        .email-submit{width:100%;margin-top:16px;min-height:49px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 16px;border:0;background:#f1efe6;color:#252820;font:600 13px 'DM Sans',sans-serif;cursor:pointer}
        .email-submit svg{margin-left:auto}
        .email-submit:disabled{opacity:.65;cursor:wait}
        .login-message{margin:14px 0 0;color:#f1b7a5;font-size:11px;line-height:1.6}
        .login-message.success{color:#b9d8a8}
        .login-switch{margin:18px 0 0;color:#b9beb2;text-align:center;font-size:11px}
        .login-switch button{border:0;background:transparent;color:#e9a187;font:600 11px inherit;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
        .login-privacy{margin:22px 0 0;padding-top:16px;border-top:1px solid #ffffff18;color:#929b8c;font-size:10px;line-height:1.6}
        @media(max-width:520px){.login-page{padding:18px}.login-back{top:18px;left:18px}.login-card{padding:34px 25px}.login-kicker{margin-top:34px}}
      `}</style>
    </main>
  )
}
