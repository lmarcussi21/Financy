import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import {
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value

type SelectTriggerProps = ComponentProps<typeof SelectPrimitive.Trigger> & {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
}

export function SelectTrigger({
  className,
  children,
  label,
  error,
  hint,
  leftIcon,
  id,
  disabled,
  ...props
}: SelectTriggerProps) {
  const [focused, setFocused] = useState(false)
  const helperText = error ?? hint

  return (
    <div className="flex w-full flex-col gap-1.5 text-left">
      {label ? (
        <label
          htmlFor={id}
          className={cn(
            'text-sm font-medium transition-colors',
            disabled && 'text-gray-400',
            !disabled && error && 'text-danger',
            !disabled && !error && focused && 'text-brand-base',
            !disabled && !error && !focused && 'text-gray-800',
          )}
        >
          {label}
        </label>
      ) : null}

      <SelectPrimitive.Trigger
        id={id}
        disabled={disabled}
        className={cn(
          'flex h-11 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none transition',
          'data-[placeholder]:text-gray-500',
          'disabled:cursor-not-allowed disabled:text-gray-400 disabled:opacity-60',
          leftIcon && 'pl-10',
          className,
        )}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      >
        <span className="relative flex min-w-0 flex-1 items-center gap-2">
          {leftIcon ? (
            <span
              className={cn(
                'absolute left-0 transition-colors',
                disabled && 'text-gray-400',
                !disabled && error && 'text-danger',
                !disabled && !error && focused && 'text-brand-base',
                !disabled && !error && !focused && 'text-gray-400',
              )}
            >
              {leftIcon}
            </span>
          ) : null}
          <span className={cn('truncate', leftIcon && 'pl-7')}>{children}</span>
        </span>
        <SelectPrimitive.Icon>
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      {helperText ? (
        <p className={cn('text-xs', error ? 'text-danger' : 'text-gray-500')}>
          {helperText}
        </p>
      ) : null}
    </div>
  )
}

export function SelectContent({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={cn(
          'z-50 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(17,24,39,0.12)]',
          className,
        )}
        position="popper"
        sideOffset={4}
        {...props}
      >
        <SelectPrimitive.Viewport className="max-h-64 min-w-[var(--radix-select-trigger-width)] p-1.5">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        'relative flex cursor-pointer items-center rounded-lg py-2.5 pr-9 pl-3 text-sm text-gray-800 outline-none select-none',
        'data-[highlighted]:bg-gray-100 data-[state=checked]:font-medium',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5">
        <Check className="h-4 w-4 text-brand-base" strokeWidth={2.5} />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
