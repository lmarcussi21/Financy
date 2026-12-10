import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function Input({
  className,
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  id,
  disabled,
  defaultValue,
  value,
  onFocus,
  onBlur,
  onChange,
  ...props
}: InputProps) {
  const inputId = id ?? props.name
  const [focused, setFocused] = useState(false)
  const [hasValue, setHasValue] = useState(() => {
    if (value !== undefined) return String(value).length > 0
    if (defaultValue !== undefined) return String(defaultValue).length > 0
    return false
  })

  const isFilled = value !== undefined ? String(value).length > 0 : hasValue
  const helperText = error ?? hint

  return (
    <div
      className={cn('flex w-full flex-col gap-1.5 text-left')}
      data-state={
        disabled
          ? 'disabled'
          : error
            ? 'error'
            : focused
              ? 'active'
              : isFilled
                ? 'filled'
                : 'empty'
      }
    >
      {label ? (
        <label
          htmlFor={inputId}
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

      <div className="relative">
        {leftIcon ? (
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 transition-colors',
              disabled && 'text-gray-400',
              !disabled && error && 'text-danger',
              !disabled && !error && focused && 'text-brand-base',
              !disabled && !error && !focused && isFilled && 'text-gray-800',
              !disabled && !error && !focused && !isFilled && 'text-gray-400',
            )}
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          className={cn(
            'h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-500',
            'disabled:cursor-not-allowed disabled:text-gray-400 disabled:opacity-60',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            className,
          )}
          {...props}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            setHasValue(event.target.value.length > 0)
            onBlur?.(event)
          }}
          onChange={(event) => {
            setHasValue(event.target.value.length > 0)
            onChange?.(event)
          }}
        />

        {rightIcon ? (
          <span
            className={cn(
              'absolute top-1/2 right-3 -translate-y-1/2 transition-colors',
              disabled ? 'text-gray-400' : 'text-gray-500',
            )}
          >
            {rightIcon}
          </span>
        ) : null}
      </div>

      {helperText ? (
        <p
          className={cn(
            'text-xs',
            error ? 'text-danger' : 'text-gray-500',
          )}
        >
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
