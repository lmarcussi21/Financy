import { useQuery } from '@apollo/client'
import { ArrowDownCircle, ArrowUpCircle, Plus, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CategoryIcon } from '@/components/category-icon'
import { EmptyState } from '@/components/empty-state'
import { TransactionFormDialog } from '@/components/transaction-form-dialog'
import { TransactionTypeBadge } from '@/components/transaction-type-badge'
import { Button } from '@/components/ui/button'
import { Tag } from '@/components/ui/tag'
import { DASHBOARD_SUMMARY_QUERY } from '@/graphql/operations'
import { getCategoryPalette } from '@/lib/category-options'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

type Tx = {
  id: string
  description: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  date: string
  category: { id: string; title: string; color: string; icon: string }
}

export function DashboardPage() {
  const { data, loading, error } = useQuery(DASHBOARD_SUMMARY_QUERY)
  const [dialogOpen, setDialogOpen] = useState(false)
  const summary = data?.dashboardSummary

  if (loading && !summary) {
    return <p className="text-sm text-gray-500">Carregando dashboard...</p>
  }

  if (error) {
    return (
      <p className="rounded-lg bg-red-light px-3 py-2 text-sm text-danger">
        {error.message}
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[1.35fr_1fr_1fr]">
        <SummaryCard
          label="Saldo Total"
          value={formatCurrency(summary?.balance ?? 0)}
          icon={<Wallet className="h-5 w-5" />}
          iconClassName="text-purple-base"
        />
        <SummaryCard
          label="Receitas do Mês"
          value={formatCurrency(summary?.monthlyIncome ?? 0)}
          icon={<ArrowUpCircle className="h-5 w-5" />}
          iconClassName="text-success"
        />
        <SummaryCard
          label="Despesas do Mês"
          value={formatCurrency(summary?.monthlyExpense ?? 0)}
          icon={<ArrowDownCircle className="h-5 w-5" />}
          iconClassName="text-danger"
        />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.7fr_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Transações recentes
            </h2>
            <Link
              to="/transactions"
              className="text-sm font-medium text-brand-base hover:underline"
            >
              Ver todas &gt;
            </Link>
          </div>

          {summary?.recentTransactions?.length ? (
            <ul className="divide-y divide-gray-100">
              {summary.recentTransactions.map((tx: Tx) => {
                const palette = getCategoryPalette(tx.category.color)
                return (
                  <li
                    key={tx.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                        palette.soft,
                      )}
                    >
                      <CategoryIcon
                        name={tx.category.icon}
                        className="h-4 w-4"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {tx.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(tx.date)}
                      </p>
                    </div>
                    <Tag label={tx.category.title} color={tx.category.color} />
                    <div className="flex min-w-[120px] items-center justify-end gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {tx.type === 'INCOME' ? '+' : '-'}{' '}
                        {formatCurrency(tx.amount)}
                      </span>
                      <TransactionTypeBadge type={tx.type} />
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              title="Nenhuma transação ainda"
              description="Comece registrando sua primeira entrada ou saída."
            />
          )}

          <div className="mt-5 flex justify-center">
            <Button variant="link" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Nova transação
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Categorias
            </h2>
            <Link
              to="/categories"
              className="text-sm font-medium text-brand-base hover:underline"
            >
              Gerenciar &gt;
            </Link>
          </div>

          {summary?.categoryBreakdown?.length ? (
            <ul className="space-y-4">
              {summary.categoryBreakdown.map(
                (item: {
                  total: number
                  count: number
                  category: { id: string; title: string; color: string }
                }) => (
                  <li
                    key={item.category.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <Tag
                      label={item.category.title}
                      color={item.category.color}
                    />
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">
                        {item.count} {item.count === 1 ? 'item' : 'itens'}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(item.total)}
                      </span>
                    </div>
                  </li>
                ),
              )}
            </ul>
          ) : (
            <EmptyState
              title="Sem despesas no mês"
              description="As categorias com gastos aparecerão aqui."
            />
          )}
        </section>
      </div>

      <TransactionFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon,
  iconClassName,
}: {
  label: string
  value: string
  icon: ReactNode
  iconClassName?: string
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <span className={cn('inline-flex shrink-0', iconClassName)}>{icon}</span>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}
