import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AccountPanel({ user, status, enabled }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage('')
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (result.error) {
      setMessage(result.error.message)
      return
    }
    if (mode === 'signup' && !result.data.session) {
      setMessage('Email confirmation is still enabled in Supabase. Disable Confirm email in Supabase Authentication settings to let accounts sign in immediately without sending confirmation emails.')
    } else {
      setOpen(false)
      setPassword('')
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    setMessage(error ? error.message : '')
    if (!error) setOpen(false)
  }

  const statusLabel = status === 'synced' ? 'Cloud synced'
    : status === 'saving' ? 'Saving…'
    : status === 'loading' ? 'Loading cloud data…'
    : status === 'error' ? 'Sync issue'
    : 'Stored on this device'

  return (
    <div className="account-control">
      <button className="account-trigger" type="button" onClick={() => setOpen(value => !value)}>
        <span className="account-avatar">{user ? user.email?.[0]?.toUpperCase() : 'G'}</span>
        <span>{user ? 'Account' : 'Guest'}</span>
      </button>
      {open && (
        <div className="account-popover">
          <div className="account-popover-head">
            <strong>{user ? user.email : 'Your Learnova account'}</strong>
            <span>{user ? statusLabel : enabled ? 'Sync your learning across devices' : 'Supabase is not configured'}</span>
          </div>
          {user ? (
            <button className="account-submit" type="button" onClick={signOut}>Sign out</button>
          ) : enabled ? (
            <form onSubmit={submit} className="account-form">
              <div className="account-mode">
                <button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setMessage('') }}>Sign in</button>
                <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setMessage('') }}>Create account</button>
              </div>
              <label>Email<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
              <label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={event => setPassword(event.target.value)} /></label>
              <button className="account-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in and sync'}</button>
            </form>
          ) : (
            <p className="account-message">Cloud accounts are unavailable until the Supabase environment is configured.</p>
          )}
          {message && <p className="account-message" role="status">{message}</p>}
          <p className="account-footnote">Guest mode remains available. Signing in uploads this browser's existing workspace to your account if it has no saved workspace yet.</p>
        </div>
      )}
      <style>{`
        .account-control{position:relative;z-index:30}
        .account-trigger{display:flex;align-items:center;gap:8px;border:1px solid var(--line,rgba(255,255,255,.12));border-radius:999px;background:transparent;color:inherit;padding:6px 11px 6px 6px;font:inherit;font-size:12px;cursor:pointer}
        .account-avatar{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(110,168,254,.18);color:var(--focus-cyan,#8bc5ff);font-weight:700}
        .account-popover{position:absolute;right:0;top:calc(100% + 10px);width:min(320px,calc(100vw - 32px));padding:16px;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:#151a23;color:#eef2f8;box-shadow:0 18px 50px rgba(0,0,0,.4)}
        .account-popover-head{display:grid;gap:5px;margin-bottom:14px;overflow-wrap:anywhere}
        .account-popover-head strong{font-size:13px}
        .account-popover-head span,.account-footnote{font-size:11px;color:#9aa5b5;line-height:1.5}
        .account-form{display:grid;gap:10px}
        .account-form label{display:grid;gap:5px;font-size:11px;color:#aeb8c7}
        .account-form input{width:100%;box-sizing:border-box;border:1px solid rgba(255,255,255,.14);border-radius:8px;background:#0e131b;color:#f5f7fb;padding:9px;font:inherit;font-size:13px}
        .account-mode{display:flex;gap:5px;padding:3px;border-radius:9px;background:#0e131b}
        .account-mode button{flex:1;border:0;border-radius:7px;background:transparent;color:#9aa5b5;padding:7px;font-size:11px;cursor:pointer}
        .account-mode button.active{background:#263448;color:#fff}
        .account-submit{width:100%;border:0;border-radius:8px;background:#6ea8fe;color:#0b1422;padding:10px;font-weight:700;cursor:pointer}
        .account-submit:disabled{opacity:.6;cursor:wait}
        .account-message{font-size:11px;color:#f2c879;line-height:1.5}
        .account-footnote{margin:12px 0 0}
      `}</style>
    </div>
  )
}
