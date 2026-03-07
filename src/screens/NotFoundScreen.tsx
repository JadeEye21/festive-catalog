import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'

export function NotFoundScreen() {
  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-foreground">Page not found</h2>
      <p className="mt-2 text-muted-foreground">
        This route does not exist yet. Return to home screen.
      </p>
      <div className="mt-5">
        <Link className={buttonVariants()} to="/">
          Go to Home
        </Link>
      </div>
    </section>
  )
}
