import { useMutation, useQuery } from '@apollo/client'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SquarePen,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { CategoryIcon } from '@/components/category-icon'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/empty-state'
import {
  TransactionFormDialog,
  type TransactionFormItem,
} from '@/components/transaction-form-dialog'
import { TransactionTypeBadge } from '@/components/transaction-type-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tag } from '@/components/ui/tag'
import {
  CATEGORIES_QUERY,
  DASHBOARD_SUMMARY_QUERY,
  DELETE_TRANSACTION_MUTATION,
  TRANSACTIONS_QUERY,
} from '@/graphql/operations'
import { getCategoryPalette } from '@/lib/category-options'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const PAGE_SIZE = 10

export function TransactionsPage() {
  const now = new Date()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('ALL')
  const [categoryId, setCategoryId] = useState('ALL')
  const [period, setPeriod] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
  )
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<TransactionFormItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [year, month] = period.split('-').map(Number)

  const filter = useMemo(
    () => ({
      search: search.trim() || undefined,
      type: type === 'ALL' ? undefined : type,
      categoryId: categoryId === 'ALL' ? undefined : categoryId,
      month,
      year,
      page,
      pageSize: PAGE_SIZE,
    }),
    [search, type, categoryId, month, year, page],
  )

  const periodOptions = useMemo(() => {
    const base = new Date()
    const options: { value: string; label: string }[] = []
    for (let offset = 0; offset < 12; offset += 1) {
      const date = new Date(base.getFullYear(), base.getMonth() - offset, 1)
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      options.push({
        value,
        label: `${MONTH_NAMES[date.getMonth()]} / ${date.getFullYear()}`,
      })
    }
    return options
  }, [])

  const { data, previousData, loading, error } = useQuery(TRANSACTIONS_QUERY, {
    variables: { filter },
    notifyOnNetworkStatusChange: true,
  })
  const { data: categoriesData } = useQuery(CATEGORIES_QUERY)
  const [deleteTransaction] = useMutation(DELETE_TRANSACTION_MUTATION, {
    refetchQueries: [
      { query: TRANSACTIONS_QUERY, variables: { filter } },
      { query: DASHBOARD_SUMMARY_QUERY },
      { query: CATEGORIES_QUERY },
    ],
  })

  const connection = data?.transactions ?? previousData?.transactions
  const categories = categoriesData?.categories ?? []
  const deletingTransaction = connection?.items?.find(
    (tx: { id: string }) => tx.id === deletingId,
  )

  async function handleConfirmDelete() {
    if (!deletingId) return
    setDeleting(true)
    try {
      await deleteTransaction({ variables: { id: deletingId } })
      setDeletingId(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao excluir')
    } finally {
      setDeleting(false)
    }
  }

  const pages = connection
    ? Array.from({ length: connection.totalPages }, (_, index) => index + 1)
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transações</h1>
          <p className="text-sm text-gray-500">
            Gerencie todas as suas transações financeiras
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Nova transação
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <Input
          placeholder="Buscar por descrição"
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(event) => {
            setPage(1)
            setSearch(event.target.value)
          }}
        />
        <Select
          value={type}
          onValueChange={(value) => {
            setPage(1)
            setType(value)
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="INCOME">Entradas</SelectItem>
            <SelectItem value="EXPENSE">Saídas</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={categoryId}
          onValueChange={(value) => {
            setPage(1)
            setCategoryId(value)
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas</SelectItem>
            {categories.map((category: { id: string; title: string }) => (
              <SelectItem key={category.id} value={category.id}>
                {category.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={period}
          onValueChange={(value) => {
            setPage(1)
            setPeriod(value)
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            {periodOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {loading && !connection ? (
          <p className="p-6 text-sm text-gray-500">Carregando...</p>
        ) : error && !connection ? (
          <p className="m-4 rounded-lg bg-red-light px-3 py-2 text-sm text-danger">
            {error.message}
          </p>
        ) : connection?.items?.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full table-fixed text-left text-sm">
                <thead className="bg-gray-100 text-xs tracking-wide text-gray-500 uppercase">
                  <tr>
                    <th className="w-[28%] px-4 py-3 font-medium">Descrição</th>
                    <th className="w-[12%] px-4 py-3 font-medium">Data</th>
                    <th className="w-[18%] px-4 py-3 font-medium">Categoria</th>
                    <th className="w-[14%] px-4 py-3 font-medium">Tipo</th>
                    <th className="w-[16%] px-4 py-3 font-medium">Valor</th>
                    <th className="w-[12%] px-4 py-3 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {connection.items.map(
                    (tx: {
                      id: string
                      description: string
                      amount: number
                      type: 'INCOME' | 'EXPENSE'
                      date: string
                      category: {
                        id: string
                        title: string
                        color: string
                        icon: string
                      }
                    }) => {
                      const palette = getCategoryPalette(tx.category.color)
                      return (
                        <tr
                          key={tx.id}
                          className="h-16 border-t border-gray-100"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                  palette.soft,
                                )}
                              >
                                <CategoryIcon
                                  name={tx.category.icon}
                                  className="h-4 w-4"
                                />
                              </span>
                              <span className="truncate font-medium text-gray-900">
                                {tx.description}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                            {formatDate(tx.date)}
                          </td>
                          <td className="px-4 py-3">
                            <Tag
                              label={tx.category.title}
                              color={tx.category.color}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <TransactionTypeBadge type={tx.type} withLabel />
                          </td>
                          <td
                            className={cn(
                              'px-4 py-3 font-semibold whitespace-nowrap',
                              tx.type === 'INCOME'
                                ? 'text-success'
                                : 'text-gray-900',
                            )}
                          >
                            {tx.type === 'INCOME' ? '+' : '-'}{' '}
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="border border-gray-300 text-danger hover:bg-transparent"
                                onClick={() => setDeletingId(tx.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="border border-gray-300 text-gray-800 hover:bg-transparent"
                                onClick={() => {
                                  setEditing(tx)
                                  setDialogOpen(true)
                                }}
                              >
                                <SquarePen className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    },
                  )}
                  {Array.from({
                    length: Math.max(
                      0,
                      PAGE_SIZE - connection.items.length,
                    ),
                  }).map((_, index) => (
                    <tr
                      key={`empty-${index}`}
                      className="h-16 border-t border-transparent"
                      aria-hidden
                    >
                      <td className="px-4 py-3" colSpan={6}>
                        &nbsp;
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                {(connection.page - 1) * connection.pageSize + 1} a{' '}
                {Math.min(
                  connection.page * connection.pageSize,
                  connection.totalCount,
                )}{' '}
                | {connection.totalCount} resultados
              </p>
              <div className="flex items-center gap-2.5">
                <Button
                  size="icon"
                  variant="secondary"
                  disabled={connection.page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {pages.map((pageNumber) => (
                  <Button
                    key={pageNumber}
                    size="icon"
                    variant={
                      pageNumber === connection.page ? 'primary' : 'secondary'
                    }
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                ))}
                <Button
                  size="icon"
                  variant="secondary"
                  disabled={connection.page >= connection.totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-4">
            <EmptyState
              title="Nenhuma transação encontrada"
              description="Ajuste os filtros ou crie uma nova transação."
              action={
                <Button
                  onClick={() => {
                    setEditing(null)
                    setDialogOpen(true)
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Nova transação
                </Button>
              }
            />
          </div>
        )}
      </div>

      <TransactionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transaction={editing}
      />

      <ConfirmDialog
        open={Boolean(deletingId)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeletingId(null)
        }}
        title="Excluir transação?"
        description={
          deletingTransaction
            ? `Tem certeza que deseja excluir a transação “${deletingTransaction.description}”? Essa ação não pode ser desfeita.`
            : 'Tem certeza que deseja excluir esta transação? Essa ação não pode ser desfeita.'
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
