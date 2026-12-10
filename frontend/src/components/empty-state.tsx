import type { ReactNode } from 'react'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-gray-800">{title}</h3>
      {description ? (
        <p className="max-w-sm text-sm text-gray-500">{description}</p>
      ) : null}
      {action}
    </div>
  )
}
