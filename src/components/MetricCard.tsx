interface Reading {
  label: string
  value: number | null | undefined
  unit: string
}

export function MetricCard({ title, readings }: { title: string; readings: Reading[] }) {
  return <section className="overflow-hidden rounded-xl border border-slate-300 bg-white dark:border-neutral-700 dark:bg-graphite-surface">
    <h2 className="border-b border-slate-300 bg-slate-50 px-5 py-2.5 text-base font-semibold dark:border-neutral-700 dark:bg-graphite-raised">{title}</h2>
    <dl className="my-4 grid grid-cols-2 divide-x divide-[#8692a2] dark:divide-neutral-600">
      {readings.map(({ label, value, unit }) => <div key={label} className="flex min-w-0 flex-col justify-between gap-1.5 px-4">
        <dt className="text-sm text-slate-500 dark:text-neutral-400">{label}</dt>
        <dd className="text-2xl font-semibold leading-tight tracking-tight tabular-nums">{value == null ? <span aria-label="Unavailable">&mdash;</span> : <>
          {value.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-sm font-medium text-slate-600 dark:text-neutral-300">{unit}</span>
        </>}</dd>
      </div>)}
    </dl>
  </section>
}
