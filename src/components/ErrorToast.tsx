import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export function ErrorToast({ children }: { children: ReactNode }) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return createPortal(
    <div className="pointer-events-auto relative rounded-xl border border-amber-200 bg-amber-50 py-4 pl-5 pr-11 text-sm text-amber-950 shadow-lg dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
      <div role="alert">{children}</div>
      <button type="button" aria-label="Dismiss notification" onClick={() => setDismissed(true)}
        className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-xl hover:bg-amber-200/40">×</button>
    </div>, document.getElementById('notifications')!,
  )
}
