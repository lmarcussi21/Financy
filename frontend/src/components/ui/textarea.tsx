import { useState, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  error?: string
  hint?: string
}

export function Textarea({
  className,
  label,
  error,
  hint,
  id,
  disabled,
  defaultValue,
  value,
  onFocus,
  onBlur,
  onChange,
  ...props
}: TextareaProps) {
  const textareaId = id ?? props.name
  const [focused, setFocused] = useState(false)
  const helperText = error ?? hint

  return (
    <div className="flex w-full flex-col gap-1.5 text-left">
      {label ? (
        <label
          htmlFor={textareaId}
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

      <textarea
        id={textareaId}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        className={cn(
          'min-h-24 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-500',
          'disabled:cursor-not-allowed disabled:text-gray-400 disabled:opacity-60',
          className,
        )}
        {...props}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        onChange={onChange}
      />

      {helperText ? (
        <p className={cn('text-xs', error ? 'text-danger' : 'text-gray-500')}>
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
