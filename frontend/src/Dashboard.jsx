import BrandMark from './components/BrandMark.jsx'

const roleLabels = {
  admin: 'Administrator',
  candidate: 'Candidate',
  recruiter: 'Recruiter',
}

function Dashboard({ user, error, onLogout }) {
  const firstName = user.name.split(' ')[0]
  const roleLabel = roleLabels[user.role] || user.role
  const workspaceCopy = {
    admin: 'Your admin workspace is ready. Platform controls will appear here as they are built.',
    candidate: 'Your candidate workspace is ready. Job discovery and applications will appear here as they are built.',
    recruiter: 'Your recruiter workspace is ready. Job posts and applicant review will appear here as they are built.',
  }

  return (
    <main className="h-dvh overflow-hidden bg-[#f4f6f1] p-3 sm:p-5 lg:p-6">
      <div className="mx-auto flex h-full max-w-[1320px] gap-4">
        <aside className="hidden w-[220px] shrink-0 flex-col rounded-[24px] bg-[#19332b] p-5 text-white lg:flex">
          <div className="flex items-center gap-2.5">
            <BrandMark small />
            <span className="text-[17px] font-bold tracking-[-0.04em]">hireflow</span>
          </div>

          <p className="mb-2 mt-10 px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#91a99a]">
            Workspace
          </p>
          <div
            aria-current="page"
            className="flex h-10 items-center gap-3 rounded-xl bg-white/[0.1] px-3 text-[12px] font-semibold text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="size-[17px] text-[#c4f06a]"
              aria-hidden="true"
            >
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            Overview
          </div>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.06] p-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#c4f06a] text-[12px] font-bold text-[#19332b]">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-semibold">{user.name}</span>
                <span className="mt-0.5 block truncate text-[10px] capitalize text-[#afc1b6]">
                  {roleLabel}
                </span>
              </span>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col rounded-[22px] border border-[#e8ece6] bg-white p-4 shadow-[0_20px_60px_-40px_rgba(27,52,39,0.25)] sm:rounded-[26px] sm:p-6 lg:p-7">
          <header className="flex shrink-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
              <BrandMark small />
              <span className="text-[16px] font-bold tracking-[-0.04em] text-[#21372e]">
                hireflow
              </span>
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#87948b]">
                Workspace / Overview
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#33483a]">Your dashboard</p>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2.5">
              <span className="hidden max-w-[180px] truncate text-[12px] font-medium text-[#68766d] sm:inline">
                {user.email}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="h-9 rounded-lg border border-[#dfe6df] px-3 text-[11px] font-semibold text-[#40564a] transition hover:bg-[#f5f8f4] focus:outline-none focus:ring-4 focus:ring-[#527a57]/15 sm:px-4 sm:text-[12px]"
              >
                Sign out
              </button>
            </div>
          </header>

          {error && (
            <p role="alert" className="mt-3 shrink-0 rounded-lg bg-[#fff1ee] px-3 py-2 text-[11px] text-[#a84234]">
              {error}
            </p>
          )}

          <div className="mt-4 grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-3">
            <article className="relative col-span-2 flex min-h-0 flex-col justify-between overflow-hidden rounded-2xl bg-[#edf4e8] p-4 sm:p-6">
              <div className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full bg-[#c4f06a]/25" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d9e7d0] bg-white/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#58765a] sm:text-[10px]">
                  <span className="size-1.5 rounded-full bg-[#71995f]" />
                  {roleLabel} workspace
                </span>
                <h1 className="mt-3 text-[21px] font-semibold leading-tight tracking-[-0.045em] text-[#1e3027] sm:mt-4 sm:text-[28px]">
                  Good to have you here, {firstName}.
                </h1>
                <p className="mt-2 max-w-[580px] text-[11px] leading-5 text-[#68796c] sm:text-[13px] sm:leading-6">
                  {workspaceCopy[user.role] || 'Your HireFlow workspace is ready.'}
                </p>
              </div>
              <p className="relative mt-3 text-[10px] font-medium text-[#607663] sm:text-[11px]">
                One place for your next step.
              </p>
            </article>

            <article className="flex min-h-0 flex-col justify-between rounded-2xl border border-[#e8ece6] bg-white p-3.5 sm:p-5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#89948d] sm:text-[10px]">
                  Account
                </p>
                <p className="mt-2 truncate text-[12px] font-semibold text-[#2b3d32] sm:text-[14px]">
                  {user.name}
                </p>
                <p className="mt-1 truncate text-[10px] text-[#7d8981] sm:text-[12px]">
                  {user.email}
                </p>
              </div>
              <span className="mt-2 inline-flex w-fit rounded-full bg-[#eff5ea] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#547452] sm:text-[10px]">
                {roleLabel}
              </span>
            </article>

            <article className="flex min-h-0 flex-col justify-between rounded-2xl border border-[#e8ece6] bg-[#fbfcfa] p-3.5 sm:p-5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#89948d] sm:text-[10px]">
                  Session
                </p>
                <p className="mt-2 text-[12px] font-semibold text-[#2b3d32] sm:text-[14px]">
                  Secure and active
                </p>
                <p className="mt-1 text-[10px] leading-4 text-[#7d8981] sm:text-[12px] sm:leading-5">
                  Your sign-in is protected with private cookies.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#547452] sm:text-[10px]">
                <span className="size-1.5 rounded-full bg-[#78a269]" />
                Signed in
              </span>
            </article>
          </div>

          <footer className="mt-3 shrink-0 text-[9px] text-[#9aa39d] sm:text-[10px]">
            HireFlow · Find the fit that feels right
          </footer>
        </section>
      </div>
    </main>
  )
}

export default Dashboard
