import { ShoppingBag } from 'lucide-react'

import { EmptyState, PageHeader } from '@/components/shared'

export function OrdersScreen() {
  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="Orders"
        subtitle="Manage customer orders and fulfillment."
      />

      <EmptyState
        icon={<ShoppingBag className="size-8" />}
        title="Coming Soon"
        description="Order management will be available in a future update."
      />
    </section>
  )
}
