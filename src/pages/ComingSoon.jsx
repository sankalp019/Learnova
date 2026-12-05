export default function ComingSoon({ title, stage, description }) {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-10 md:py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="text-sm text-muted-foreground">Coming in Stage {stage}</p>
      </header>
      <section className="flex max-w-xl flex-col gap-2 rounded-card border border-border bg-surface p-5">
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Nothing here yet, so no numbers are shown.
        </p>
      </section>
    </main>
  )
}
