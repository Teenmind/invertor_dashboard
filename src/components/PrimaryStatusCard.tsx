import type { OverviewStatus } from '../lib/overviewStatus'

const symbols = {
  Grid: 'M12 2 5 22m7-20 7 20M7 7h10M5 12h14M9 17h6M8 12l7 5',
  Battery: 'M4 7h15v10H4zM21 10v4M12 9l-2 3h4l-2 3',
  Home: 'm2 11 10-8 10 8M5 10v11h14V10M10 21v-7h4v7',
  Source: 'M5 12h14',
}

function FlowNode({ label, active }: { label: keyof typeof symbols; active: boolean }) {
  return <div className="flex flex-col items-center gap-2">
    <div className={`grid size-14 place-items-center rounded-2xl border sm:size-16 ${active ? 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-200' : 'border-slate-200 bg-white text-slate-500 dark:border-neutral-600 dark:bg-graphite-raised dark:text-neutral-300'}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[label]} /></svg>
    </div>
    <span className="text-sm font-semibold">{label}</span>
  </div>
}

export function PrimaryStatusCard({ status }: { status: OverviewStatus }) {
  const source = status.kind === 'grid' ? 'Grid' : status.kind === 'battery' ? 'Battery' : 'Source'
  const active = source !== 'Source'
  return <section aria-label="Power flow" className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-neutral-700 dark:bg-graphite-surface">
    <div className="flow-field px-6 py-6 sm:py-8" role="img" aria-label={active ? source + ' supplies the home' : 'Power flow unconfirmed'}>
      <div className="mx-auto flex max-w-md items-start justify-center">
        <FlowNode label={source} active={active} />
        <div aria-hidden="true" className={`relative mt-7 flex-1 border-t-2 sm:mt-8 ${active ? 'border-violet-500' : 'border-dashed border-neutral-400'}`}>
          {active && <span className="absolute -right-px -top-[5px] size-2 rotate-45 border-r-2 border-t-2 border-violet-500" />}
        </div>
        <FlowNode label="Home" active={false} />
      </div>
    </div>
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 border-t border-slate-200 px-4 py-5 dark:border-neutral-700 sm:grid-cols-[auto_1fr] sm:gap-8 sm:px-7">
      <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight tabular-nums sm:text-4xl lg:text-5xl">{status.title}</h2>
      <div className="border-l border-slate-200 pl-3 text-xs leading-relaxed text-slate-600 dark:border-neutral-700 dark:text-neutral-300 sm:pl-6 sm:text-sm">
        <p>{status.detail}</p>
        {status.kind === 'battery' && <>
          <p>{status.loadW === null ? 'Recent load unavailable.' : `Recent load: ${status.loadW.toLocaleString(undefined, { maximumFractionDigits: 0 })} W.`}</p>
          {status.uncertain && <p>Estimate has additional uncertainty.</p>}
        </>}
      </div>
    </div>
  </section>
}
