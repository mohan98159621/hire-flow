import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BrandMark from './components/BrandMark.jsx'
import Dashboard from './Dashboard.jsx'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const currentYear = new Date().getFullYear()
const initialForm = {
  name: '',
  email: '',
  role: 'candidate',
  password: '',
  confirmPassword: '',
}
let sessionRestorePromise

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    const validationMessage = data?.errors?.map((error) => error.message).join(' ')
    throw new Error(validationMessage || data?.message || 'Something went wrong. Please try again.')
  }

  return data
}

function restoreExistingSession() {
  if (!sessionRestorePromise) {
    sessionRestorePromise = request('/api/auth/refresh', { method: 'POST' })
      .then((result) => result?.user ?? null)
      .catch(() => null)
  }

  return sessionRestorePromise
}

function FieldIcon({ type }) {
  const common = {
    className: 'size-[18px]',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  if (type === 'user') {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 20c.5-3.2 2.8-5 6.5-5s6 1.8 6.5 5" />
      </svg>
    )
  }

  if (type === 'mail') {
    return (
      <svg {...common}>
        <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
        <path d="m5 7 7 5.5L19 7" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </svg>
  )
}

function AuthField({
  label,
  name,
  type = 'text',
  icon,
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true,
  maxLength,
  suffix,
}) {
  return (
    <label className="auth-field block">
      <span className="auth-field-label mb-2 block text-[13px] font-semibold text-[#26342f]">{label}</span>
      <span className="relative flex items-center">
        <span className="pointer-events-none absolute left-4 text-[#89948d]">
          <FieldIcon type={icon} />
        </span>
        <input
          className="auth-field-input h-11 w-full rounded-xl border border-[#e1e7e2] bg-white pl-11 pr-12 text-[14px] text-[#1d2b25] outline-none transition placeholder:text-[#a3aca6] hover:border-[#c5d2c8] focus:border-[#527a57] focus:ring-4 focus:ring-[#527a57]/10"
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          maxLength={maxLength}
        />
        {suffix}
      </span>
    </label>
  )
}

function RoleChoice({ selected, onClick, title, description, icon }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`auth-role-choice flex min-h-14 flex-1 items-center gap-2 rounded-xl border px-2.5 text-left transition sm:gap-3 sm:px-3 ${
        selected
          ? 'border-[#547b58] bg-[#f3f8f0] ring-2 ring-[#547b58]/10'
          : 'border-[#e1e7e2] bg-white hover:border-[#c5d2c8]'
      }`}
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-lg sm:size-10 ${
          selected ? 'bg-[#dceecf] text-[#385d3c]' : 'bg-[#f3f5f2] text-[#78847c]'
        }`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0">
      <span className="block text-[12px] font-semibold text-[#24332c] sm:text-[13px]">{title}</span>
      <span className="mt-0.5 hidden text-[11px] leading-4 text-[#78847c] sm:block">{description}</span>
      </span>
      <span
        className={`ml-auto grid size-[17px] shrink-0 place-items-center rounded-full border ${
          selected ? 'border-[#527a57] bg-[#527a57]' : 'border-[#cbd4ce]'
        }`}
        aria-hidden="true"
      >
        {selected && <span className="size-1.5 rounded-full bg-white" />}
      </span>
    </button>
  )
}

function ShowcasePanel() {
  return (
    <aside className="relative hidden min-h-0 overflow-hidden bg-[#172e2a] px-10 py-8 text-white lg:flex lg:flex-col xl:px-14 xl:py-10">
      <div className="pointer-events-none absolute -right-24 -top-28 size-[390px] rounded-full bg-[#c4f06a]/10 blur-[1px]" />
      <div className="pointer-events-none absolute -bottom-36 -left-32 size-[420px] rounded-full border border-white/[0.08]" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 size-[320px] rounded-full border border-white/[0.08]" />

      <div className="relative flex items-center gap-3">
        <BrandMark small />
        <span className="text-[17px] font-bold tracking-[-0.04em] text-white">hireflow</span>
      </div>

      <div className="relative mt-10 max-w-[440px]">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c5ef8c]">
          <span className="size-1.5 rounded-full bg-[#c4f06a]" />
          A better way forward
        </span>
        <h2 className="mt-6 text-[36px] font-semibold leading-[1.12] tracking-[-0.045em] text-white xl:text-[43px]">
          The right next step starts with the right connection.
        </h2>
        <p className="mt-4 max-w-[380px] text-[14px] leading-6 text-[#b8c8bf]">
          A thoughtful space for people building teams and people ready for what’s next.
        </p>
      </div>

      <div className="relative mt-auto pt-12">
        <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 shadow-2xl shadow-black/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-[#b8c8bf]">Your workspace</p>
              <p className="mt-1 text-[15px] font-semibold text-white">A clear place to begin</p>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-[#c4f06a]/15 text-[#c4f06a]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="size-5"
                aria-hidden="true"
              >
                <path d="M4 19.5h16M6.5 16V9m5.5 7V4m5.5 12v-5" />
                <circle cx="6.5" cy="6" r="1" fill="currentColor" stroke="none" />
                <circle cx="17.5" cy="8" r="1" fill="currentColor" stroke="none" />
              </svg>
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/10 p-3.5">
              <span className="text-[11px] text-[#b8c8bf]">For candidates</span>
              <span className="mt-2 block text-[13px] font-medium text-white">Find your fit</span>
            </div>
            <div className="rounded-xl bg-black/10 p-3.5">
              <span className="text-[11px] text-[#b8c8bf]">For recruiters</span>
              <span className="mt-2 block text-[13px] font-medium text-white">Meet your people</span>
            </div>
          </div>
        </div>
        <p className="mt-5 text-[11px] text-[#aabbb1]">
          Built around people, not paperwork.
        </p>
      </div>
    </aside>
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signup')
  const [form, setForm] = useState(initialForm)
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    let active = true

    async function loadSession() {
      const restoredUser = await restoreExistingSession()
      if (active) setUser(restoredUser)
      if (active) setReady(true)
    }

    loadSession()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!user) return undefined

    const timer = window.setInterval(async () => {
      try {
        await request('/api/auth/refresh', { method: 'POST' })
      } catch {
        setUser(null)
        setError('Your session expired. Please sign in again.')
      }
    }, 12 * 60 * 1000)

    return () => window.clearInterval(timer)
  }, [user])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (mode === 'signup') {
      if (form.name.trim().length < 2) {
        setError('Please enter a name with at least 2 characters.')
        return
      }
      if (new TextEncoder().encode(form.password).length > 72) {
        setError('Password must be no more than 72 UTF-8 bytes.')
        return
      }
      if (form.password !== form.confirmPassword) {
        setError('Your passwords do not match.')
        return
      }
    }

    setSubmitting(true)
    try {
      const path = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login'
      const body =
        mode === 'signup'
          ? {
              name: form.name.trim(),
              email: form.email.trim(),
              role: form.role,
              password: form.password,
              confirmPassword: form.confirmPassword,
            }
          : { email: form.email.trim(), password: form.password }
      const result = await request(path, { method: 'POST', body })
      setUser(result.user)
      setForm(initialForm)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    setError('')
    try {
      await request('/api/auth/logout', { method: 'POST' })
      setUser(null)
      setMode('login')
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setShowPassword(false)
  }

  if (!ready) {
    return (
      <main className="grid h-dvh place-items-center overflow-hidden bg-[#f4f6f1]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#526258]">
          <span className="size-5 animate-spin rounded-full border-2 border-[#d6e0d4] border-t-[#527a57]" />
          Restoring your secure session…
        </div>
      </main>
    )
  }

  if (location.pathname === '/dashboard') {
    return user
      ? <Dashboard user={user} error={error} onLogout={handleLogout} />
      : <Navigate to="/" replace />
  }

  if (location.pathname !== '/' || user) {
    return <Navigate to={user ? '/dashboard' : '/'} replace />
  }

  const isSignup = mode === 'signup'

  return (
    <main className="auth-page h-dvh overflow-hidden bg-[#f4f6f1] px-3 py-3 sm:px-7 sm:py-5 lg:px-10 lg:py-6">
      <div className="mx-auto flex h-full max-w-[1180px] flex-col">
        <header className="auth-topbar mb-3 flex shrink-0 items-center justify-between px-1">
          <a href="/" className="flex items-center gap-2.5" aria-label="HireFlow home">
            <BrandMark small />
            <span className="text-[20px] font-bold tracking-[-0.055em] text-[#21372e]">
              hireflow
            </span>
          </a>
          <span className="hidden text-[12px] font-medium text-[#738078] sm:block">
            A more human way to hire
          </span>
        </header>

        <section className="auth-card flex min-h-0 flex-1 overflow-hidden rounded-[26px] border border-[#e8ece6] bg-white shadow-[0_24px_70px_-38px_rgba(27,52,39,0.3)] sm:rounded-[30px] lg:grid lg:grid-cols-[1.06fr_0.94fr]">
          <div className="auth-form-panel flex min-h-0 flex-col px-4 py-4 sm:px-10 sm:py-6 xl:px-[72px]">
            <div className="auth-form-content mx-auto flex min-h-0 w-full max-w-[420px] flex-1 flex-col justify-center">
              {user ? (
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#eff6e9] px-3 py-1.5 text-[11px] font-semibold text-[#527a57]">
                    <span className="size-1.5 rounded-full bg-[#6a9c5e]" />
                    Account ready
                  </span>
                  <h1 className="mt-6 text-[32px] font-semibold tracking-[-0.05em] text-[#1e3027] sm:text-[38px]">
                    Welcome, {user.name.split(' ')[0]}.
                  </h1>
                  <p className="mt-3 text-[14px] leading-6 text-[#748078]">
                    You’re signed in to HireFlow. Your account is set up as a{' '}
                    <span className="font-semibold capitalize text-[#385d3c]">{user.role}</span>.
                  </p>

                  <div className="mt-8 rounded-2xl border border-[#e6ebe4] bg-[#fbfcfa] p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#89948d]">
                      Your account
                    </p>
                    <p className="mt-3 text-[14px] font-semibold text-[#24332c]">{user.name}</p>
                    <p className="mt-1 text-[13px] text-[#78847c]">{user.email}</p>
                    <span className="mt-4 inline-flex rounded-full bg-[#eaf2e4] px-3 py-1 text-[11px] font-semibold capitalize text-[#456b49]">
                      {user.role}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="mt-4 rounded-xl bg-[#fff1ee] px-4 py-3 text-[13px] text-[#a84234]">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-6 h-[50px] w-full rounded-xl border border-[#dfe6df] text-[13px] font-semibold text-[#40564a] transition hover:bg-[#f5f8f4] focus:outline-none focus:ring-4 focus:ring-[#527a57]/15"
                  >
                    Sign out
                  </button>
                  <p className="mt-4 text-center text-[11px] text-[#909a93]">
                    Your session refreshes securely in the background.
                  </p>
                </div>
              ) : (
                <>
                  <div className="auth-form-heading">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#68866a]">
                      {isSignup ? 'Start your next chapter' : 'Welcome back'}
                    </p>
                    <h1 className="auth-form-title mt-3 text-[32px] font-semibold leading-tight tracking-[-0.055em] text-[#1e3027] sm:text-[38px]">
                      {isSignup ? 'Create your account' : 'Sign in to HireFlow'}
                    </h1>
                    <p className="auth-form-description mt-2 text-[14px] leading-6 text-[#7b867e]">
                      {isSignup
                        ? 'A few details and you’re ready to get started.'
                        : 'Pick up right where your next opportunity begins.'}
                    </p>
                  </div>

                  <div className="auth-mode-switch mt-4 grid grid-cols-2 rounded-xl bg-[#f3f5f1] p-1 sm:mt-5">
                    <button
                      type="button"
                      onClick={() => changeMode('signup')}
                      aria-pressed={isSignup}
                      className={`h-10 rounded-[9px] text-[13px] font-semibold transition ${
                        isSignup
                          ? 'bg-white text-[#2e4837] shadow-sm'
                          : 'text-[#7c877f] hover:text-[#43564a]'
                      }`}
                    >
                      Create account
                    </button>
                    <button
                      type="button"
                      onClick={() => changeMode('login')}
                      aria-pressed={!isSignup}
                      className={`h-10 rounded-[9px] text-[13px] font-semibold transition ${
                        !isSignup
                          ? 'bg-white text-[#2e4837] shadow-sm'
                          : 'text-[#7c877f] hover:text-[#43564a]'
                      }`}
                    >
                      Sign in
                    </button>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-5 rounded-xl border border-[#f1d5d0] bg-[#fff5f3] px-4 py-3 text-[12px] leading-5 text-[#a84234]"
                    >
                      {error}
                    </p>
                  )}

                  <form className="auth-form mt-4 space-y-2.5 sm:mt-5 sm:space-y-3" onSubmit={handleSubmit}>
                    {isSignup && (
                      <>
                        <AuthField
                          label="Full name"
                          name="name"
                          icon="user"
                          value={form.name}
                          onChange={updateField}
                          placeholder="e.g. Alex Morgan"
                          autoComplete="name"
                          maxLength={80}
                        />

                        <div>
                          <span className="mb-2 block text-[13px] font-semibold text-[#26342f]">
                            I’m here as a
                          </span>
                          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                            <RoleChoice
                              selected={form.role === 'candidate'}
                              onClick={() => setForm((current) => ({ ...current, role: 'candidate' }))}
                              title="Candidate"
                              description="Find your next role"
                              icon={
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  className="size-5"
                                  aria-hidden="true"
                                >
                                  <circle cx="12" cy="8" r="3.5" />
                                  <path d="M5.5 20c.5-3.2 2.8-5 6.5-5s6 1.8 6.5 5" />
                                </svg>
                              }
                            />
                            <RoleChoice
                              selected={form.role === 'recruiter'}
                              onClick={() => setForm((current) => ({ ...current, role: 'recruiter' }))}
                              title="Recruiter"
                              description="Build your team"
                              icon={
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="size-5"
                                  aria-hidden="true"
                                >
                                  <rect x="3.5" y="7" width="17" height="13" rx="2" />
                                  <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7m-11.5 5h17M10 12v2h4v-2" />
                                </svg>
                              }
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <AuthField
                      label="Email address"
                      name="email"
                      type="email"
                      icon="mail"
                      value={form.email}
                      onChange={updateField}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={254}
                    />

                    <AuthField
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      icon="lock"
                      value={form.password}
                      onChange={updateField}
                      placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                      autoComplete={isSignup ? 'new-password' : 'current-password'}
                      maxLength={72}
                      suffix={
                        <button
                          type="button"
                          onClick={() => setShowPassword((visible) => !visible)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 grid size-8 place-items-center rounded-lg text-[#89948d] hover:bg-[#f3f5f1] hover:text-[#3e5646] focus:outline-none focus:ring-2 focus:ring-[#527a57]/30"
                        >
                          {showPassword ? (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              className="size-[18px]"
                              aria-hidden="true"
                            >
                              <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7" />
                              <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 5 9 7-.2.8-1 2.2-2.4 3.5M6.2 6.3C3.9 7.8 2.4 10.6 2 12c.5 1.5 3.8 7 10 7 1.2 0 2.2-.2 3.2-.6" />
                            </svg>
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              className="size-[18px]"
                              aria-hidden="true"
                            >
                              <path d="M2.5 12s3.2-7 9.5-7 9.5 7 9.5 7-3.2 7-9.5 7-9.5-7-9.5-7Z" />
                              <circle cx="12" cy="12" r="2.5" />
                            </svg>
                          )}
                        </button>
                      }
                    />

                    {isSignup && (
                      <AuthField
                        label="Confirm password"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        icon="lock"
                        value={form.confirmPassword}
                        onChange={updateField}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        maxLength={72}
                      />
                    )}

                    {!isSignup && (
                      <div className="flex items-center gap-2 pt-0.5 text-[12px] text-[#758078]">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          className="size-4 text-[#68866a]"
                          aria-hidden="true"
                        >
                          <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
                          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                        </svg>
                        Secure sign-in with private cookies
                      </div>
                    )}

                    {isSignup && (
                      <p className="auth-form-terms pt-0.5 text-[11px] leading-5 text-[#8b958e]">
                        By creating an account, you agree to use HireFlow respectfully.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                    className="auth-submit group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#284b38] px-5 text-[13px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(40,75,56,0.7)] transition hover:bg-[#203d2e] focus:outline-none focus:ring-4 focus:ring-[#527a57]/25 disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <span className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                          Please wait…
                        </>
                      ) : (
                        <>
                          {isSignup ? 'Create account' : 'Sign in'}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14m-6-6 6 6-6 6" />
                          </svg>
                        </>
                      )}
                    </button>
                  </form>

                  <p className="auth-password-note mt-5 text-center text-[11px] leading-5 text-[#9aa39d]">
                    Your password is encrypted and your session stays private.
                  </p>
                </>
              )}
            </div>

            <footer className="auth-card-footer mx-auto mt-3 w-full max-w-[420px] shrink-0 text-center text-[10px] text-[#a0a9a2]">
              © {currentYear} HireFlow · Find the fit that feels right
            </footer>
          </div>

          <ShowcasePanel />
        </section>

        <p className="mt-2 hidden shrink-0 text-center text-[10px] text-[#9aa39d] sm:block">
          Made for meaningful work and better teams.
        </p>
      </div>
    </main>
  )
}

export default App
