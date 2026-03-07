interface PlaceholderScreenProps {
  title: string
  routePath: string
  description: string
}

export function PlaceholderScreen({
  title,
  routePath,
  description,
}: PlaceholderScreenProps) {
  return (
    <section className="rounded-xl border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-slate-600">{description}</p>
      <p className="mt-4 text-sm text-slate-500">
        Current route: <code>{routePath}</code>
      </p>
    </section>
  )
}
