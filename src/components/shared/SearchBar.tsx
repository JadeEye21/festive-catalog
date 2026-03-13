import { Search, X } from 'lucide-react'

import { cn } from '@/lib/utils'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  onFocus?: () => void
  onBlur?: () => void
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search items...',
  className,
  disabled = false,
  onFocus,
  onBlur,
}: SearchBarProps) {
  return (
    <div
      className={cn(
        'flex h-12 items-center gap-2 rounded-xl border bg-card px-3 text-foreground shadow-sm',
        className,
      )}
    >
      <Search className="size-5 text-muted-foreground" />
      <input
        aria-label="Search items"
        className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        disabled={disabled}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        type="text"
        value={value}
      />
      {value ? (
        <button
          aria-label="Clear search"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={() => onChange('')}
          type="button"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
