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
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 text-muted-foreground">{description}</p>
      <p className="mt-4 text-sm text-muted-foreground">
        Current route: <code>{routePath}</code>
      </p>
    </section>
  )
}
