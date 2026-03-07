import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'

export function NotFoundScreen() {
  return (
    <section className="rounded-xl border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Page not found</h2>
      <p className="mt-2 text-slate-600">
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
