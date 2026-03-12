import { Check, ChevronsUpDown } from 'lucide-react'
import { useState } from 'react'

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface ComboSelectOption {
  value: string
  label: string
}

interface ComboSelectProps {
  options: ComboSelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  searchable?: boolean
  disabled?: boolean
  className?: string
}

export function ComboSelect({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  emptyText = 'No results.',
  searchable = true,
  disabled = false,
  className,
}: ComboSelectProps) {
  const [open, setOpen] = useState(false)

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? placeholder

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-lg border bg-card px-3 text-left text-base disabled:cursor-not-allowed disabled:opacity-50',
            value ? 'text-foreground' : 'text-muted-foreground',
            className,
          )}
          disabled={disabled}
          type="button"
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent>
        <Command>
          {searchable ? <CommandInput placeholder={searchPlaceholder} /> : null}
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            {options.map((opt) => (
              <CommandItem
                key={opt.value}
                keywords={[opt.label]}
                onSelect={() => {
                  onChange(opt.value === value ? '' : opt.value)
                  setOpen(false)
                }}
                value={opt.value}
              >
                <Check
                  className={cn(
                    'size-4 shrink-0',
                    value === opt.value ? 'opacity-100' : 'opacity-0',
                  )}
                />
                {opt.label}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
