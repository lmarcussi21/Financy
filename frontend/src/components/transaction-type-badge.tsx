import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TransactionTypeBadge({
  type,
  withLabel = false,
  className,
}: {
  type: 'INCOME' | 'EXPENSE'
  withLabel?: boolean
  className?: string
}) {
  const isIncome = type === 'INCOME'
  const Icon = isIncome ? ArrowUpCircle : ArrowDownCircle

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Icon
        className={cn(
          'h-5 w-5',
          isIncome ? 'text-success' : 'text-danger',
        )}
      />
      {withLabel ? (
        <span
          className={cn(
            'text-sm font-medium',
            isIncome ? 'text-success' : 'text-danger',
          )}
        >
          {isIncome ? 'Entrada' : 'Saída'}
        </span>
      ) : null}
    </span>
  )
}
